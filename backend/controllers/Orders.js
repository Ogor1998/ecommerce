const Cart = require('../models/Cart');
const Order = require('../models/Order');
const User = require('../models/User');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { markOrderPaid } = require('../webhooks/PayStack')



module.exports.checkout = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user.userId }).populate('items.product');
    const user = await User.findById(req.user.userId);


    if (!cart || cart.items.length === 0) {
        return res.status(400).json({
            message: 'Your cart is empty'
        });
    }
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

    const amountInKobo = Math.round(totalAmount * 100);
    const resp = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: user.email,
            amount: amountInKobo,                      // kobo
            reference,
            callback_url: `${process.env.CLIENT_URL}/orders/success`,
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
    const order = await Order.findOne({ paymentReference: req.params.reference, user: req.user.userId }).populate('items.product', 'name slug images');
    if (!order) return res.status(404).json({ message: 'Order not found' })

    if (order.paymentStatus !== 'succeeded') {
        const r = await fetch(`https://api.paystack.co/transaction/verify/${order.paymentReference}`, {
            headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
        })

        const data = await r.json()

        if (!data.status || data.data.status !== 'success') {
            return res.status(400).json({
                message: data.data?.gateway_response || 'Payment was not successful',
                order,
            });
        }
        await markOrderPaid(data.data)
    }
    res.json(await Order.findById(order._id))
}


module.exports.userOrders = async (req, res) => {
    const { status } = req.query;
    const filter = { user: req.user.userId };
    const allowedStatuses = ['paid', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (status && status !== 'all' && allowedStatuses.includes(status)) {
        filter.status = status
    }
    const order = await Order.find(filter)
        .populate('items.product', 'name slug images category')
        .sort({ createdAt: -1 });
    if (!order) return res.status(404).json({ message: 'Order not found' })
    console.log(order)
    res.json(order)
}


// module.exports.userOrders = async (req, res) => {
//     try {
//         const { status } = req.query;
//         const allowedStatuses = ['paid', 'processing', 'shipped', 'delivered'];

//         // 1. Always scope the query to the authenticated user
//         const filter = { user: req.user._id };

//         // 2. Apply status filter only if a valid specific status is passed
//         if (status && status !== 'all' && allowedStatuses.includes(status)) {
//             filter.status = status;
//         }

//         // 3. Query orders and sort by newest first
//         const orders = await Order.find(filter)
//             .populate('items.product', 'name slug images')
//             .sort({ createdAt: -1 });

//         // 4. Return the array (returning [] is standard REST practice when no orders exist)
//         res.status(200).json(orders);
//     } catch (error) {
//         res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
//     }
// };
