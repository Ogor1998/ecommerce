const Cart = require("../models/Cart");
const Order = require("../models/Order");
const User = require("../models/User");
const crypto = require("crypto");
const AppError = require("../utils/AppError");
const { markOrderPaid, paystackWebhook } = require("../webhooks/PayStack");
const Product = require("../models/Product");
const { buildContinuousSeries } = require("../utils/buildContinuousSeries");
const mongoose = require("mongoose");

module.exports.checkout = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.userId }).populate(
    "items.product",
  );
  const user = await User.findById(req.user.userId);

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty",
    });
  }
  const reference = `ORD-${crypto.randomBytes(8).toString("hex")}`;

  const items = cart.items.map((i) => {
    if (!i.product || !i.product.isActive || i.product.stock < i.quantity) {
      throw new AppError(
        `${i.product?.name || "An item in your cart"} is not available`,
        409,
      );
    }
    return {
      product: i.product._id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      image: i.product.images?.[0],
    };
  });
  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  console.log("this is total amount", totalAmount);

  const defaultAddress =
    user.shippingAddress.find((a) => a.main) || user.shippingAddress[0];

  if (!defaultAddress) {
    return res.status(404).json({
      message: "Setup a default address first",
    });
  }

  const cutoff = new Date(Date.now() - 60 * 60 * 1000);

  // 1. Reuse an open, recent order for the same user and total
  const existing = await Order.findOne({
    user: user._id,
    paymentStatus: "pending",
    totalAmount,
    createdAt: { $gte: cutoff },
    authorizationUrl: { $exists: true },
  });

  if (existing) {
    return res.json({
      authorizationUrl: existing.authorizationUrl,
      reference: existing.paymentReference,
    });
  }

  // 2. Otherwise create a new order
  const order = await Order.create({
    user: user._id,
    items,
    totalAmount,
    status: "processing",
    shippingAddress: defaultAddress,
    paymentReference: reference,
    paymentStatus: "pending",
  });
  const amountInKobo = Math.round(totalAmount * 100);
  let data;
  try {
    const resp = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: user.email,
        amount: amountInKobo, // kobo
        reference,
        callback_url: `${process.env.CLIENT_URL}/orders/success`,
        metadata: { orderId: order._id },
      }),
    });
    data = await resp.json();
    if (!resp.ok || !data.status)
      throw new Error(data.message || "Paystack error");
  } catch (err) {
    order.paymentStatus = "failed";
    await order.save();
    throw new AppError("Could not start payment, please try again", 502);
  }
  order.authorizationUrl = data.data.authorization_url;
  await order.save();

  res.json({ authorizationUrl: data.data.authorization_url, reference });
};

module.exports.verifyOrder = async (req, res) => {
  const order = await Order.findOne({
    paymentReference: req.params.reference,
    user: req.user.userId,
  }).populate("items.product", "name slug images");
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.paymentStatus !== "succeeded") {
    const r = await fetch(
      `https://api.paystack.co/transaction/verify/${order.paymentReference}`,
      {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
      },
    );

    const data = await r.json();

    if (!data.status || data.data.status !== "success") {
      return res.status(400).json({
        message: data.data?.gateway_response || "Payment was not successful",
        order,
      });
    }
    await markOrderPaid(data.data);
  }
  res.json(await Order.findById(order._id));
};

module.exports.userOrders = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 6, 50); // cap it
  const skip = (page - 1) * limit;
  const { q, status } = req.query;
  const filter = { user: req.user.userId };
  if (q && q.trim() !== "") {
    // Escape special regex characters to prevent ReDoS / syntax errors
    const safeQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safeQuery, "i");

    filter.$or = [{ paymentReference: regex }, { "items.name": regex }];
  }

  const allowedStatuses = [
    "paid",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  if (status && status !== "all" && allowedStatuses.includes(status)) {
    filter.status = status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .populate("items.product", "name slug images category"),

    Order.countDocuments(filter),
  ]);
  res.json({
    orders,
    total,
    totalPages: Math.ceil(total / limit),
    pagination: { hasMore: skip + orders.length < total },
  });
};

module.exports.allOrders = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const { q, status } = req.query;
    const filter = {};

    if (q && q.trim() !== "") {
      const safeQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeQuery, "i");
      const matchingUsers = await User.find({
        $or: [{ firstname: regex }, { lastname: regex }, { email: regex }],
      })
        .select("_id")
        .lean();

      const matchingUserIds = matchingUsers.map((u) => u._id);

      filter.$or = [
        { paymentReference: regex },
        { "items.name": regex },
        { user: { $in: matchingUserIds } },
      ];
    }

    const allowedStatuses = [
      "paid",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "unpaid",
    ];

    if (status === "unpaid") {
      filter.paymentStatus = { $in: ["pending", "failed", "cancelled"] };
    } else {
      filter.paymentStatus = { $in: ["succeeded", "refunded"] };
      if (status && status !== "all" && allowedStatuses.includes(status)) {
        filter.status = status;
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "firstname lastname email")
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      orders,
      total,
      totalPages: Math.ceil(total / limit),
      pagination: { hasMore: skip + orders.length < total },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error fetching orders" });
  }
};

module.exports.getOverviewStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build createdAt filter when a date preset is selected (omitted for "All Time")
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    console.log({
      firstdata: startDate,
      seconddate: endDate,
    });

    const paidMatch = {
      ...dateFilter,
      paymentStatus: { $in: ["paid", "succeeded"] },
    };

    const [
      revenueAgg,
      rawRevenueSeries,
      totalOrders,
      ordersShipped,
      ordersRefunded,
      ordersToFulfill,
      lowStock,
      lowStockItems,
      totalCustomers,
      newCustomers,
      recentOrders,
      suspendedCustomers,
      failedPayments,
    ] = await Promise.all([
      Order.aggregate([
        { $match: paidMatch },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            avgOrderValue: { $avg: "$totalAmount" },
            paidOrdersCount: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: paidMatch },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Africa/Lagos",
              },
            },
            revenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            revenue: 1,
          },
        },
      ]),
      Order.countDocuments({
        ...dateFilter,
        paymentStatus: { $in: ["succeeded", "refunded"] },
      }),
      Order.countDocuments({
        ...dateFilter,
        paymentStatus: { $in: ["succeeded", "refunded"] },
        status: "shipped",
      }),
      Order.countDocuments({
        ...dateFilter,
        status: { $in: ["refunded", "cancelled"] },
        paymentStatus: { $in: ["succeeded", "refunded"] },
      }),
      Order.countDocuments({
        ...dateFilter,
        paymentStatus: "succeeded",
        status: "paid",
      }),
      // Current inventory snapshot (not date-filtered)
      Product.countDocuments({ stock: { $gt: 0, $lt: 10 } }),
      Product.find({ stock: { $gt: 0, $lt: 10 } })
        .sort({ _id: 1 })
        .limit(5),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "customer", ...dateFilter }),
      Order.find({ ...dateFilter, paymentStatus: "succeeded" })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "firstname lastname email")
        .lean(),

      User.countDocuments({ isSuspended: true }),
      Order.countDocuments({ paymentStatus: "failed" }),
    ]);

    const summary = revenueAgg[0] || {
      totalRevenue: 0,
      avgOrderValue: 0,
      paidOrdersCount: 0,
    };
    const revenueSeries = buildContinuousSeries(
      rawRevenueSeries,
      startDate,
      endDate,
    );

    const suspendedUsers = suspendedCustomers || 0;

    console.log("this is summary", revenueAgg);
    res.status(200).json({
      numbers: {
        orderTotal: summary.totalRevenue,
        avgOrder: Math.round(summary.avgOrderValue || 0),
        paidOrdersCount: summary.paidOrdersCount,
        totalOrders,
        ordersShipped,
        ordersRefunded,
        ordersToFulfill,
        lowStock,
        totalCustomers,
        newCustomers,
        suspendedUsers,
        failedPayments,
      },
      lowStockItems,
      revenueSeries,
      recentOrders,
    });
  } catch (error) {
    console.error("Error fetching overview stats:", error);
    res.status(500).json({ message: "Server error fetching overview stats" });
  }
};
module.exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  const allowedStatuses = [
    "paid",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(401).json({
      message: "Status not allowed",
    });
  }

  const { orderId } = req.params;
  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  if (order.paymentStatus !== "succeeded") {
    return res.status(409).json({
      message: "Order not paid yet",
    });
  }

  order.status = status;
  await order.save();

  //   console.log(order);
  res.json({
    message: `You updated the order ${order.paymentReference} status to ${status}`,
    order,
  });
};

module.exports.updateBulkOrderStatusAsShipped = async (req, res) => {
  const { selectedIds } = req.body;

  if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
    return res
      .status(400)
      .json({ message: "selectedIds must be a non-empty array." });
  }

  const orders = await Order.updateMany(
    { _id: { $in: selectedIds } },
    { $set: { status: "shipped" } },
  );

  if (orders.matchedCount === 0) {
    return res.status(404).json({ message: "No matching orders found." });
  }

  res.status(200).json({
    message: `Successfully updated ${orders.modifiedCount} order(s) to shipped.`,
    modifiedCount: orders.modifiedCount,
  });
};
module.exports.updateBulkAllOrderStatus = async (req, res) => {
  try {
    const { selectedIds, status } = req.body;

    const ALLOWED_STATUSES = [
      "paid",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status: ${status}` });
    }

    if (!Array.isArray(selectedIds) || selectedIds.length === 0)
      return res
        .status(400)
        .json({ message: "selectedIds must be a non-empty array." });
    const validIds = selectedIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(id),
    );
    if (validIds.length !== selectedIds.length)
      return res
        .status(400)
        .json({ message: "One or more order IDs are invalid." });

    const result = await Order.updateMany(
      { _id: { $in: validIds } },
      { $set: { status: status } },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "No matching orders found." });
    }

    res.status(200).json({
      message: `Successfully updated ${result.modifiedCount} order(s) to ${status}.`,
      modifiedCount: result.modifiedCount,
    });
  } catch {
    res.status(500).json({
      message: "Failed to update order statuses.",
    });
  }
};
