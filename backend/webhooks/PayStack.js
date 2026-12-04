

const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

const markOrderPaid = async (data) => {
    const order = await Order.findOne({ paymentReference: data.reference });
    if (!order) return;
    if (order.paymentStatus === 'succeeded') return; // idempotency guard

    // Paystack returns data.amount in kobo; convert order.totalAmount (Naira) to kobo
    const expectedAmountInKobo = Math.round(order.totalAmount * 100);

    console.log('PAYSTACK AMOUNT (kobo):', data.amount, 'DB EXPECTED (kobo):', Math.round(order.totalAmount * 100), 'RAW DB totalAmount:', order.totalAmount);
    if (data.amount !== expectedAmountInKobo) {
        order.paymentStatus = 'failed';
        await order.save();
        return;
    }

    order.paymentStatus = 'succeeded';
    order.status = 'paid';
    order.paidAt = new Date();
    await order.save();

    // Reduce stock atomically
    for (const item of order.items) {
        await Product.updateOne(
            { _id: item.product, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } }
        );
    }

    // Clear user's cart
    await Cart.updateOne({ user: order.user }, { $set: { items: [] } });
};

module.exports.markOrderPaid = markOrderPaid;

module.exports.paystackWebhook = async (req, res) => {
    const hash = crypto
        .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
        .update(req.rawBody)
        .digest('hex');

    if (hash !== req.headers['x-paystack-signature']) {
        return res.sendStatus(401);
    }

    const event = req.body;
    if (event.event === 'charge.success') {
        await markOrderPaid(event.data);
    }
    res.sendStatus(200);
};