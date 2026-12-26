const mongoose = require("mongoose");
const Address = require("./Address");
const { Schema } = mongoose;

const orderSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  items: [
    {
      product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
      name: String,
      price: Number,
      quantity: Number,
      image: String,
    },
  ],
  totalAmount: Number,
  status: {
    type: String,
    enum: ["processing", "paid", "shipped", "delivered", "cancelled"],
    default: "processing",
  },
  shippingAddress: Address,
  paymentStatus: {
    type: String,
    enum: ["pending", "succeeded", "failed", "cancelled", "refunded"],
    default: "pending",
  },
  paymentReference: { type: String, unique: true, sparse: true },
  paidAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  authorizationUrl: String,
});

module.exports = mongoose.model("Order", orderSchema);
