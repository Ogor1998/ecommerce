const Order = require("../models/Order");

const expireUnpaidOrders = async () => {
  try {
    const result = await Order.updateMany(
      {
        paymentStatus: "pending",
        createdAt: { $lt: new Date(Date.now() - 60 * 60 * 1000) },
      },
      { $set: { paymentStatus: "cancelled", status: "cancelled" } },
    );
    if (result.modifiedCount) {
      console.log(`Expired ${result.modifiedCount} unpaid order(s)`);
    }
  } catch (err) {
    console.error("expireUnpaidOrders failed:", err.message);
  }
};

module.exports.startOrderExpiry = () => {
  expireUnpaidOrders(); // run once on startup
  setInterval(expireUnpaidOrders, 15 * 60 * 1000).unref(); // then every 15 minutes
};
