const express = require('express');
const { paystackWebhook } = require('../webhooks/PayStack');
const { catchAsync } = require('../utils/catchAsync');
const { checkout, verifyOrder } = require('../controllers/Orders');
const { isLoggedIn } = require('../middleware/auth');
const router = express.Router({ mergeParams: true });

router.post('/checkout', isLoggedIn, catchAsync(checkout))
router.post('/success', catchAsync(verifyOrder))
router.post('/webhooks/paystack', express.raw({ type: 'application/json' }), catchAsync(paystackWebhook))





module.exports = router;