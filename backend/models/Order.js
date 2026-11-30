const mongoose = require('mongoose');
const Address = require('./Address');
const { Schema } = mongoose;



const orderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    items: [{
        product: {
            type: Schema.Types.ObjectId,
            ref: 'Product'
        },
        name: String,
        price: Number,
        quantity: Number,
        image: String,

    }],
    totalAmount: Number,
    status: {
        type: String,
        enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    shippingAddress: Address,
    paymentStatus: {
        type: String,
        enum: ["processing", "succeeded", "failed", "cancelled", "refunded"],
        default: 'processing'
    },
    paymentReference: { type: String, unique: true, sparse: true },
    paidAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Order', orderSchema)