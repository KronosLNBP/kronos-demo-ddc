// Webhook de Stripe → Firestore.
// Activa o desactiva Premium en users/{uid} cuando Stripe confirma un pago o cancela una suscripción.
//
// Despliegue (requiere el plan Blaze de Firebase):
//   firebase functions:secrets:set STRIPE_SECRET_KEY        (sk_test_... o sk_live_...)
//   firebase functions:secrets:set STRIPE_WEBHOOK_SECRET    (whsec_...)
//   firebase deploy --only functions
// Después, en Stripe → Developers → Webhooks, agrega la URL de la función con los eventos:
//   checkout.session.completed, customer.subscription.deleted
// También acredita $10 MXN de saldo a favor (customer balance de Stripe) a quien invitó a un alumno que se suscribe.
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const Stripe = require('stripe');

admin.initializeApp();
const db = admin.firestore();
const STRIPE_SECRET_KEY = defineSecret('STRIPE_SECRET_KEY');
const STRIPE_WEBHOOK_SECRET = defineSecret('STRIPE_WEBHOOK_SECRET');

// Montos en centavos de MXN: deben coincidir con los precios de los enlaces de pago.
const PLANES = { 19900: { plan: 'mensual', dias: 30 }, 159900: { plan: 'anual', dias: 365 } };
// Programa "Invita a un amigo": descuento para quien invitó, en centavos de MXN.
const DESCUENTO_REFERIDO = 1000; // $10 MXN
const codigoDe = (uid) => 'KR' + String(uid).slice(0, 6).toUpperCase();

// La primera vez que paga un alumno invitado, se acredita el descuento a quien lo invitó:
// saldo a favor en Stripe (se descuenta solo en su siguiente cobro) y registro en Firestore.
async function acreditarReferido(stripe, uid) {
  const yo = await db.doc(`users/${uid}`).get();
  const d = yo.exists ? yo.data() : {};
  const codigo = d.referidoPor;
  if (!codigo || d.referidoAcreditado || codigo === codigoDe(uid)) return;
  const qs = await db.collection('users').where('codigoReferido', '==', codigo).get();
  const quien = qs.docs.find((x) => codigoDe(x.id) === codigo && x.id !== uid); // el código debe corresponder a su uid
  await db.doc(`users/${uid}`).set({ referidoAcreditado: true }, { merge: true });
  if (!quien) return;
  const r = quien.data();
  let aplicado = false;
  if (r.stripeCustomerId) {
    try {
      await stripe.customers.createBalanceTransaction(r.stripeCustomerId, {
        amount: -DESCUENTO_REFERIDO, currency: 'mxn', description: `Descuento por invitar a un amigo (${uid.slice(0, 6)})`,
      });
      aplicado = true;
    } catch (err) { console.error('No se pudo aplicar el saldo en Stripe:', err.message); }
  }
  await quien.ref.set({
    referidosSuscritos: admin.firestore.FieldValue.increment(1),
    saldoReferidos: admin.firestore.FieldValue.increment(DESCUENTO_REFERIDO / 100),
    ...(aplicado ? {} : { saldoReferidosPendiente: admin.firestore.FieldValue.increment(DESCUENTO_REFERIDO / 100) }),
  }, { merge: true });
  await db.doc(`referidos/${uid}`).set({ codigo, estado: 'suscrito', acreditado: aplicado, fechaSuscripcion: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
}

// Si alguien tenía descuentos pendientes (invitó amigos antes de tener cuenta en Stripe), se aplican al pagar.
async function aplicarPendiente(stripe, uid, customer) {
  const s = await db.doc(`users/${uid}`).get();
  const pend = (s.exists && s.data().saldoReferidosPendiente) || 0;
  if (!pend || !customer) return;
  await stripe.customers.createBalanceTransaction(customer, { amount: -Math.round(pend * 100), currency: 'mxn', description: 'Descuentos acumulados por invitar amigos' });
  await s.ref.set({ saldoReferidosPendiente: 0 }, { merge: true });
}

exports.stripeWebhook = onRequest({ secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET], region: 'us-central1' }, async (req, res) => {
  const stripe = Stripe(STRIPE_SECRET_KEY.value());
  let event;
  try {
    // Verifica que el aviso venga de Stripe (firma del webhook).
    event = stripe.webhooks.constructEvent(req.rawBody, req.headers['stripe-signature'], STRIPE_WEBHOOK_SECRET.value());
  } catch (err) {
    console.error('Firma inválida:', err.message);
    return res.status(400).send('Firma inválida');
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      const uid = s.client_reference_id; // planes.html lo agrega al enlace de pago
      if (!uid || s.payment_status !== 'paid') return res.json({ ignorado: true });
      const info = PLANES[s.amount_total] || { plan: 'mensual', dias: 30 };
      const exp = new Date(); exp.setDate(exp.getDate() + info.dias);
      await db.doc(`users/${uid}`).set({
        isPremium: true,
        tipoPlan: info.plan,
        fechaExpiracion: admin.firestore.Timestamp.fromDate(exp),
        stripeCustomerId: s.customer || null,
        ultimoPago: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      try { await acreditarReferido(stripe, uid); } catch (err) { console.error('Referido:', err); }
      try { await aplicarPendiente(stripe, uid, s.customer); } catch (err) { console.error('Saldo pendiente:', err); }
    }

    if (event.type === 'customer.subscription.deleted') {
      const customer = event.data.object.customer;
      const qs = await db.collection('users').where('stripeCustomerId', '==', customer).get();
      await Promise.all(qs.docs.map((d) => d.ref.set({ isPremium: false }, { merge: true })));
    }
    res.json({ recibido: true });
  } catch (err) {
    console.error('Error al actualizar Firestore:', err);
    res.status(500).send('Error interno');
  }
});
