const Cart = require('../models/Cart');
const Order = require('../models/Order');
const User = require('../models/User');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { markOrderPaid } = require('../webhooks/PayStack')



module.exports.checkout = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user.userId }).populate('items.product');
    const user = await User.findById(req.user.userId);
    if (!cart && !cart.length === 0) {
        return res.status(400).json({
            message: 'Your cart is empty'
        })
    }
    console.log('USER:', Array.isArray(user), user)
    const reference = `ORD-${crypto.randomBytes(8).toString('hex')}`

    const items = cart.items.map(i => {
        if (!i.product.isActive || i.product.stock < i.quantity) {
            throw new AppError(`${i.product.name} is not available`, 409)
        }
        return {
            product: i.product._id,
            name: i.product.name,
            price: i.product.price,
            quantity: i.quantity,
            image: i.product.images?.[0],
        }
    })
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    console.log('this is total amount', totalAmount)

    const defaultAddress =
        user.shippingAddress.find(a => a.main) || user.shippingAddress[0]

    if (!defaultAddress) {
        return res.status(404).json({
            message: 'Setup a default address first'
        })
    }

    const order = await Order.create({
        user: user._id,
        items: items,
        totalAmount: totalAmount,
        status: 'pending',
        shippingAddress: defaultAddress,
        paymentReference: reference,
        paymentStatus: 'processing',

    })


    const resp = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: user.email,
            amount: Math.round(totalAmount),                      // kobo
            reference,
            callback_url: `${process.env.CLIENT_URL}/order/success`,
            metadata: { orderId: order._id },
        }),
    })
    const data = await resp.json()
    if (!data.status) {
        order.paymentStatus = 'failed'
        await order.save()
        throw new AppError(data.message || 'Could not start payment', 502)
    }
    res.json({ authorizationUrl: data.data.authorization_url, reference })

}


module.exports.verifyOrder = async (req, res) => {
    const order = await Order.findOne({ paymentReference: req.params.reference, user: req.user.userId })
    if (!order) return res.status(404).json({ message: 'Order not found' })

    if (order.paymentStatus !== 'succeeded') {
        const r = await fetch(`https://api.paystack.co/transaction/verify/${order.paymentReference}`, {
            headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
        })
        const data = await r.json()
        if (data.status && data.data.status === 'success') await markOrderPaid(data.data)
    }
    res.json(await Order.findById(order._id))
}
