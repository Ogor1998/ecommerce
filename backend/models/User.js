const mongoose = require("mongoose");
const { Schema } = mongoose;
const Address = require("./Address");

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    phone_number: String,
    password: String,
    firstname: String,
    lastname: String,
    image: String,
    description: String,
    isSuspended: {
      type: Boolean,
      default: false,
    },
    shippingAddress: [Address],
    saved: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
