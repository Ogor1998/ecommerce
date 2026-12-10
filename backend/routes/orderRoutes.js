const express = require("express");

const { catchAsync } = require("../utils/catchAsync");
const {
  checkout,
  verifyOrder,
  userOrders,
  allOrders,
  updateOrderStatus,
  updateBulkOrderStatus,
  updateBulkAllOrderStatus,
  getOverviewStats,
} = require("../controllers/Orders");
const { isLoggedIn } = require("../middleware/auth");
const { isAdmin } = require("../middleware/middleware");
const router = express.Router({ mergeParams: true });

//Admin Order

router.get("/success/:reference", isLoggedIn, catchAsync(verifyOrder));
router.get("/all-orders", isLoggedIn, catchAsync(userOrders));

router.post("/checkout", isLoggedIn, catchAsync(checkout));

// router.post('/success', catchAsync(verifyOrder))

module.exports = router;
