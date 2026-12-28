const crypto = require("crypto");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

const markOrderPaid = async (data) => {
  const order = await Order.findOne({ paymentReference: data.reference });
  if (!order) return;
  if (order.paymentStatus === "succeeded") return; // idempotency guard

  // Paystack returns data.amount in kobo; convert order.totalAmount (Naira) to kobo
  const expectedAmountInKobo = Math.round(order.totalAmount * 100);

  if (data.amount !== expectedAmountInKobo || data.currency !== "NGN") {
    console.log("Payment mismatch", {
      ref: data.reference,
      got: data.totalAmount,
      expected: data.expectedAmountInKobo,
    });
    await Order.updateOne(
      { _id: order._id, paymentStatus: { $ne: "succeeded" } },
      { $set: { paymentStatus: "failed" } },
    );

    return;
  }
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: { $ne: "succeeded" } },
    {
      $set: { paymentStatus: "succeeded", status: "paid", paidAt: new Date() },
    },
    { returnDocument: "after" },
  );

  if (!claimed) return;

  // Reduce stock atomically
  for (const item of claimed.items) {
    const result = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
    );

    if (result.modifiedCount === 0) {
      console.error("Oversold item on order", claimed._id, item.product);
    }
  }
  // Clear user's cart
  await Cart.updateOne({ user: claimed.user }, { $set: { items: [] } });
};

module.exports.markOrderPaid = markOrderPaid;

module.exports.paystackWebhook = async (req, res) => {
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(req.rawBody)
    .digest("hex");

  if (hash !== req.headers["x-paystack-signature"]) {
    return res.sendStatus(401);
  }

  const event = req.body;
  if (event.event === "charge.success") {
    await markOrderPaid(event.data);
  }
  res.sendStatus(200);
};
