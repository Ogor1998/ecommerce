const express = require("express");
const { isLoggedIn } = require("../middleware/auth");
const { isAdmin } = require("../middleware/middleware");
const router = express.Router({ mergeParams: true });
const { catchAsync } = require("../utils/catchAsync");

const {
  allOrders,
  updateOrderStatus,
  updateBulkOrderStatus,
  updateBulkAllOrderStatus,
  getOverviewStats,
} = require("../controllers/Orders");
const { customerStats } = require("../controllers/Customers");

router.get("/all-orders", isLoggedIn, isAdmin, catchAsync(allOrders));
router.get("/overview", isLoggedIn, isAdmin, catchAsync(getOverviewStats));
router.get("/customers", isLoggedIn, isAdmin, catchAsync(customerStats));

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
router.post(
  "/bulk/status",
  isLoggedIn,
  isAdmin,
  catchAsync(updateBulkOrderStatus),
);

module.exports = router;
