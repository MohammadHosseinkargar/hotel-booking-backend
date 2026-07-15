const stripe = process.env.STRIPE_SECRET_KEY ? require("stripe")(process.env.STRIPE_SECRET_KEY) : null;
const Reservation = require("../models/Reservation");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

exports.createIntent = catchAsync(async (req, res) => {
  if (!stripe) throw new AppError("Payments not configured", 500);
  const r = await Reservation.findById(req.params.reservationId);
  if (!r) throw new AppError("Not found", 404);
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(r.totalPrice * 100),
    currency: "usd",
    metadata: { reservationId: String(r._id), userId: String(req.user._id) },
  });
  r.paymentIntentId = intent.id;
  await r.save();
  res.json({ clientSecret: intent.client_secret });
});

exports.webhook = catchAsync(async (req, res) => {
  if (!stripe) return res.status(200).end();
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) { return res.status(400).send(`Webhook Error: ${e.message}`); }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    await Reservation.findOneAndUpdate(
      { paymentIntentId: intent.id },
      { paymentStatus: "paid", status: "confirmed" }
    );
  }
  res.json({ received: true });
});
