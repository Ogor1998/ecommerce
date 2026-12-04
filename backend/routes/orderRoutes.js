const express = require('express');

const { catchAsync } = require('../utils/catchAsync');
const { checkout, verifyOrder, userOrders } = require('../controllers/Orders');
const { isLoggedIn } = require('../middleware/auth');
const router = express.Router({ mergeParams: true });

router.get('/success/:reference', isLoggedIn, catchAsync(verifyOrder))
router.get('/all-orders', isLoggedIn, catchAsync(userOrders))
router.post('/checkout', isLoggedIn, catchAsync(checkout))
// router.post('/success', catchAsync(verifyOrder))





module.exports = router;