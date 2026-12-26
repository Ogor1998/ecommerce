require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { markOrderPaid } = require("../webhooks/PayStack");

(async () => {
  await mongoose.connect(process.env.DB_URL);

  const product = await Product.create({
    name: "RACE TEST PRODUCT",
    slug: `race-test-${Date.now()}`,
    price: 1000,
    stock: 10,
    category: "test",
  });

  const reference = `TEST-${Date.now()}`;
  const order = await Order.create({
    user: new mongoose.Types.ObjectId(),
    items: [
      { product: product._id, name: product.name, price: 1000, quantity: 2 },
    ],
    totalAmount: 2000,
    status: "processing",
    paymentStatus: "pending",
    paymentReference: reference,
  });

  const payload = { reference, amount: 200000, currency: "NGN" };

  // Fire both at the same moment, like the webhook + verifyOrder
  await Promise.all([markOrderPaid(payload), markOrderPaid(payload)]);

  const after = await Product.findById(product._id);
  console.log(`Stock started at 10, bought 2. Now: ${after.stock}`);
  console.log(
    after.stock === 8
      ? "PASS: decremented once"
      : "FAIL: decremented more than once",
  );

  await Order.deleteOne({ _id: order._id });
  await Product.deleteOne({ _id: product._id });
  await mongoose.disconnect();
})();
