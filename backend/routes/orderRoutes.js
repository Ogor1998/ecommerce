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
} = require("../controllers/Orders");
const { isLoggedIn } = require("../middleware/auth");
const { isAdmin } = require("../middleware/middleware");
const router = express.Router({ mergeParams: true });

//Admin Order
router.get("/admin/all-orders", isLoggedIn, isAdmin, catchAsync(allOrders));
router.get("/success/:reference", isLoggedIn, catchAsync(verifyOrder));
router.get("/all-orders", isLoggedIn, catchAsync(userOrders));
router.post(
  "/bulk/status",
  isLoggedIn,
  isAdmin,
  catchAsync(updateBulkOrderStatus),
);
router.post(
  "/bulk/all-status",
  isLoggedIn,
  isAdmin,
  catchAsync(updateBulkAllOrderStatus),
);
router.post(
  "/:orderId/status",
  isLoggedIn,
  isAdmin,
  catchAsync(updateOrderStatus),
);
router.post("/checkout", isLoggedIn, catchAsync(checkout));

// router.post('/success', catchAsync(verifyOrder))

module.exports = router;
