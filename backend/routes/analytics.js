const express = require("express");
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// GET /api/analytics - returns aggregated counts for dashboard charts
router.get("/", async (req, res) => {
  try {
    const userId = req.user._id;

    const [sentimentAgg, categoryAgg, priorityAgg, statusAgg, timelineAgg, totals] =
      await Promise.all([
        Ticket.aggregate([
          { $match: { user: userId } },
          { $group: { _id: "$sentiment", count: { $sum: 1 } } },
        ]),
        Ticket.aggregate([
          { $match: { user: userId } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
        ]),
        Ticket.aggregate([
          { $match: { user: userId } },
          { $group: { _id: "$priority", count: { $sum: 1 } } },
        ]),
        Ticket.aggregate([
          { $match: { user: userId } },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        Ticket.aggregate([
          { $match: { user: userId } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 30 },
        ]),
        Ticket.countDocuments({ user: userId }),
      ]);

    const toMap = (agg) =>
      agg.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {});

    const urgentCount = priorityAgg.find((p) => p._id === "Urgent")?.count || 0;
    const negativeCount = sentimentAgg.find((s) => s._id === "Negative")?.count || 0;

    res.json({
      totalTickets: totals,
      urgentCount,
      negativeCount,
      sentiment: toMap(sentimentAgg),
      category: toMap(categoryAgg),
      priority: toMap(priorityAgg),
      status: toMap(statusAgg),
      timeline: timelineAgg.map((t) => ({ date: t._id, count: t.count })),
    });
  } catch (err) {
    console.error("Analytics error:", err.message);
    res.status(500).json({ message: "Server error while computing analytics" });
  }
});

module.exports = router;
