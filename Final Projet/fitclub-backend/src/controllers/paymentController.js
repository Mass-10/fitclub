const crypto = require('crypto');
const Booking = require('../models/Booking');
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const processPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod, phoneNumber } = req.body;

    if (!bookingId || !paymentMethod) {
      return res.status(400).json({ message: 'bookingId et paymentMethod sont requis' });
    }

    if (!['wave', 'orange_money', 'card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Methode de paiement invalide' });
    }

    if ((paymentMethod === 'wave' || paymentMethod === 'orange_money') && !phoneNumber) {
      return res.status(400).json({ message: 'Le numero de telephone est requis pour ce mode de paiement' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Reservation introuvable' });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Acces refuse' });
    }

    if (booking.paymentStatus === 'completed') {
      return res.json({
        payment: { id: booking.paymentId, status: booking.paymentStatus },
      });
    }

    if (paymentMethod === 'card') {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'eur',
            product_data: { name: 'Reservation Fitclub - ' + booking.subscriptionType },
            unit_amount: Math.round(booking.amount * 100),
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: process.env.CLIENT_URL.split(',')[0] + '/payment-success?bookingId=' + booking._id,
        cancel_url: process.env.CLIENT_URL.split(',')[0] + '/payment-cancelled?bookingId=' + booking._id,
        metadata: { bookingId: booking._id.toString() },
      });

      booking.paymentMethod = paymentMethod;
      booking.paymentId = session.id;
      await booking.save();

      return res.json({
       payment: { id: session.id, status: booking.paymentStatus, redirectUrl: session.url },
      });
    }

    const paymentId = 'PAY-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex');

    booking.paymentMethod = paymentMethod;
    booking.paymentId = paymentId;
    booking.paymentStatus = 'completed';
    await booking.save();

    res.json({
      payment: { id: paymentId, status: booking.paymentStatus },
    });
  } catch (error) {
    next(error);
  }
};

const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send('Webhook Error: ' + err.message);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata.bookingId;
    await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'completed' });
  }

  res.json({ received: true });
};

const getPaymentStatus = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ paymentId: req.params.id });
    if (!booking) {
      return res.status(404).json({ message: 'Paiement introuvable' });
    }

    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Acces refuse' });
    }

    res.json({
      status: booking.paymentStatus,
      bookingId: booking._id.toString(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { processPayment, stripeWebhook, getPaymentStatus };