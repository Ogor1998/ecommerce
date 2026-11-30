const crypto = require('crypto')
const Order = require('../models/Order')


module.exports.paystackWebhook = async (req, res) => {
    const hash = crypto
        .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
        .update(req.rawBody)
        .digest('hex')
    if (hash !== req.headers['x-paystack-signature']) {
        return res.sendStatus(401)
    }

    const event = req.body
    if (event.event === 'charge.success') {
        await markOrderPaid(event.data)
    }
    res.sendStatus(200)    // always answer 200 quickly, or Paystack keeps retrying
}

async function markOrderPaid(data) {
    const order = await Order.findOne({ paymentReference: data.reference })
    if (!order) return
    if (order.paymentStatus === 'succeeded') return          // already processed (webhooks can repeat)
    if (data.amount !== order.totalAmount) {                 // amount check
        order.paymentStatus = 'failed'
        await order.save()
        return
    }

    order.paymentStatus = 'succeeded'
    order.status = 'paid'
    order.paidAt = new Date()
    await order.save()

    // reduce stock atomically so two buyers can't take the last item
    for (const i of order.items) {
        await Product.updateOne(
            { _id: i.product, stock: { $gte: i.quantity } },
            { $inc: { stock: -i.quantity } }
        )
    }
    await Cart.updateOne({ user: order.user }, { $set: { items: [] } })
}