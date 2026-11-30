const Cart = require('../models/Cart');
const Order = require('../models/Order');
const User = require('../models/User');



module.exports.createOrder = async (req, res) => {
    const cart = await Cart.find({ username: req.user.username });
    const user = await User.find({ username: req.user.username });
    if (!cart) {
        return res.status(401).json({
            message: 'You need to add items to your cart first.'
        })
    }
    if (!user) {
        return res.status(401).json({
            message: 'User not found'
        })
    }
    const total = cart?.reduce((sum, item) => {
        const price = item.product?.price || 0;
        const quantity = item.quantity || 0;
        return sum + price * quantity;
    }, 0);

    const defaultAddress = user?.shippingAddress?.find(add => add.main === true)

    if (!defaultAddress) {
        return res.status(404).json({
            message: 'Setup a default address first'
        })
    }

    const order = new Order({
        user: req.user.userId,
        items: [...cart],
        totalAmount: total,
        status: 'pending',
        shippingAddress: defaultAddress,
        paymentStatus: 'pending',
        paymentReference: ''
    })


}
