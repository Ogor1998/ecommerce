const { default: mongoose } = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");

const allowedStatuses = [
  "all",
  "repeat_buyers",
  "highend_spenders",
  "no_orders",
  "suspneded",
];

const SORTS = {
  spent_desc: { totalSpent: -1, createdAt: -1 },
  spent_asc: { totalSpent: 1, createdAt: -1 },
  recent_order: { lastOrderAt: -1, createdAt: -1 },
  orders_desc: { ordersCount: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name_asc: { firstname: 1, lastname: 1 },
};

module.exports.customerStats = async (req, res) => {
  try {
    const { q } = req.query;
    const status = allowedStatuses.includes(req.query.status)
      ? req.query.status
      : "all";

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const sort = SORTS[req.query.sort] || SORTS.spent_desc;

    // 1. Single unified User filter (removed duplicate `userFilter` & invalid `filter.status`)
    const filter = { role: "customer" };

    if (status === "suspneded") {
      filter.isSuspended = true;
    }

    if (q && q.trim() !== "") {
      const safeQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeQuery, "i");

      filter.$or = [
        { firstname: regex },
        { lastname: regex },
        { email: regex },
        { phone_number: regex },
      ];
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const HIGH_SPENDER_THRESHOLD = 100000;
    const postLookupMatch = {};

    if (status === "repeat_buyers") {
      postLookupMatch.ordersCount = { $gte: 2 };
    } else if (status === "highend_spenders") {
      postLookupMatch.totalSpent = { $gte: HIGH_SPENDER_THRESHOLD };
    } else if (status === "no_orders") {
      postLookupMatch.ordersCount = 0;
    }

    // 2. Removed redundant `User.countDocuments(filter)` since `$facet` returns `totalCount`
    const [
      userResult,
      customerCount,
      recentOrderCount,
      recentSignUpsCount,
      revenueStats,
    ] = await Promise.all([
      User.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: "orders",
            let: { userId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$user", "$$userId"] },
                  status: { $ne: "cancelled" },
                  $or: [{ status: "paid" }, { paymentStatus: "succeeded" }],
                },
              },
            ],
            as: "validOrders",
          },
        },
        {
          $addFields: {
            totalSpent: { $sum: "$validOrders.totalAmount" },
            ordersCount: { $size: "$validOrders" },
            lastOrderAt: { $max: "$validOrders.createdAt" },
            avgOrderValue: { $avg: "$validOrders.totalAmount" },
          },
        },
        { $match: postLookupMatch },
        { $project: { password: 0, validOrders: 0 } },
        {
          $facet: {
            users: [
              { $sort: { ...sort, _id: -1 } },
              { $skip: skip },
              { $limit: limit },
            ],
            totalCount: [{ $count: "count" }],
          },
        },
        // 3. Removed duplicate $project, $sort, $skip, $limit that were outside $facet
      ]),

      User.countDocuments({ role: "customer" }),
      Order.countDocuments({
        createdAt: { $gte: sevenDaysAgo },
        status: { $ne: "cancelled" },
      }),
      User.countDocuments({
        role: "customer",
        createdAt: { $gte: sevenDaysAgo },
      }),
      Order.aggregate([
        {
          $match: {
            user: { $ne: null },
            status: { $ne: "cancelled" },
            $or: [{ status: "paid" }, { paymentStatus: "succeeded" }],
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            ordersCount: { $sum: 1 },
            lastOrderAt: { $max: "$createdAt" },
          },
        },
      ]),
    ]);

    // 4. Unpacked `users` and `filteredTotal` from the `$facet` output
    const users = userResult[0]?.users || [];
    const filteredTotal = userResult[0]?.totalCount[0]?.count || 0;

    const totalSpent = revenueStats[0]?.totalRevenue || 0;
    const totalOrder = revenueStats[0]?.ordersCount || 0;
    // 5. Restored optional chaining `?.` to prevent TypeError when no orders exist
    const lastOrder = revenueStats[0]?.lastOrderAt || null;
    // const avgOrder = revenueStats[0]?.avgOrderValue || null;

    // console.log("this is the average order", avgOrder);

    res.status(200).json({
      users,
      metrics: {
        customerCount,
        recentOrderCount,
        recentSignUpsCount,
        totalSpent,
        totalOrder,
        lastOrder,
        // avgOrder,
      },
      total: filteredTotal,
      totalPages: Math.ceil(filteredTotal / limit),
      pagination: { hasMore: skip + users.length < filteredTotal },
    });
  } catch (err) {
    console.error("Failed to load customer stats error:", err);
    res.status(500).json({
      message: "Failed to load customer stats.",
      error: err.message,
    });
  }
};

module.exports.customerRecentOrders = async (req, res) => {
  const { id } = req.params;

  const validId = mongoose.Types.ObjectId.isValid(id);
  if (!validId) {
    return res.status(400).json({
      message: "This is not a valid id",
    });
  }
  const orders = await Order.find({ user: id })
    .select("paymentStatus paymentReference items totalAmount createdAt")
    .limit(5)
    .sort("-createdAt");
  if (!orders) {
    return res.json({
      message: "No orders yet",
    });
  }

  res.json(orders);
};
