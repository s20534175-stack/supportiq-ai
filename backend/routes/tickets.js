const express = require("express");
const { parse } = require("csv-parse/sync");
const Ticket = require("../models/Ticket");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { analyzeTicket } = require("../utils/groqClient");
const { mapWithConcurrency } = require("../utils/concurrency");

const router = express.Router();

// All ticket routes require a logged-in user
router.use(protect);

// POST /api/tickets/upload
// Accepts a CSV with headers: subject, description, customerName, customerEmail (status optional)
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No CSV file uploaded (field name must be 'file')" });
    }

    const csvText = req.file.buffer.toString("utf-8");

    let records;
    try {
      records = parse(csvText, {
        columns: (header) => header.map((h) => h.trim().toLowerCase()),
        skip_empty_lines: true,
        trim: true,
      });
    } catch (parseErr) {
      return res.status(400).json({ message: `Could not parse CSV: ${parseErr.message}` });
    }

    if (records.length === 0) {
      return res.status(400).json({ message: "CSV file has no data rows" });
    }
    if (records.length > 500) {
      return res.status(400).json({ message: "Max 500 rows per upload. Please split your file." });
    }

    const firstRow = records[0];
    if (!("subject" in firstRow) || !("description" in firstRow)) {
      return res.status(400).json({
        message: "CSV must include 'subject' and 'description' columns",
      });
    }

    // Run AI classification with limited concurrency so we don't blow past Groq rate limits
    const analyzed = await mapWithConcurrency(records, 5, async (row) => {
      const subject = row.subject || "Untitled ticket";
      const description = row.description || "";
      const ai = await analyzeTicket(subject, description);

      return {
        user: req.user._id,
        customerName: row.customername || row.customer_name || "Unknown",
        customerEmail: row.customeremail || row.customer_email || "",
        subject,
        description,
        status: ["open", "pending", "resolved", "closed"].includes((row.status || "").toLowerCase())
          ? row.status.toLowerCase()
          : "open",
        sentiment: ai.sentiment,
        category: ai.category,
        priority: ai.priority,
        aiSummary: ai.summary,
        aiError: ai.aiError,
        sourceFile: req.file.originalname,
      };
    });

    const inserted = await Ticket.insertMany(analyzed);

    res.status(201).json({
      message: `${inserted.length} tickets uploaded and analyzed`,
      count: inserted.length,
      aiFailures: inserted.filter((t) => t.aiError).length,
    });
  } catch (err) {
    console.error("Upload error:", err.message);
    res.status(500).json({ message: "Server error while processing upload" });
  }
});

// GET /api/tickets - list with search, filters, and pagination
router.get("/", async (req, res) => {
  try {
    const {
      search,
      category,
      priority,
      sentiment,
      status,
      page = 1,
      limit = 20,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const filter = { user: req.user._id };

    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (sentiment) filter.sentiment = sentiment;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { subject: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { customerName: { $regex: search, $options: "i" } },
        { customerEmail: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const sortDir = order === "asc" ? 1 : -1;

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .sort({ [sortBy]: sortDir })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Ticket.countDocuments(filter),
    ]);

    res.json({
      tickets,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    console.error("List tickets error:", err.message);
    res.status(500).json({ message: "Server error while fetching tickets" });
  }
});

// GET /api/tickets/export - CSV export of the user's tickets (respects same filters as list)
router.get("/export", async (req, res) => {
  try {
    const { search, category, priority, sentiment, status } = req.query;
    const { stringify } = require("csv-stringify/sync");

    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (sentiment) filter.sentiment = sentiment;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { subject: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { customerName: { $regex: search, $options: "i" } },
      ];
    }

    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });

    const rows = tickets.map((t) => ({
      id: t._id.toString(),
      subject: t.subject,
      description: t.description,
      customerName: t.customerName,
      customerEmail: t.customerEmail,
      status: t.status,
      sentiment: t.sentiment,
      category: t.category,
      priority: t.priority,
      aiSummary: t.aiSummary,
      createdAt: t.createdAt.toISOString(),
    }));

    const csv = stringify(rows, { header: true });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=supportiq-tickets-export.csv");
    res.send(csv);
  } catch (err) {
    console.error("Export error:", err.message);
    res.status(500).json({ message: "Server error while exporting tickets" });
  }
});

// GET /api/tickets/:id
router.get("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user._id });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json({ ticket });
  } catch (err) {
    res.status(400).json({ message: "Invalid ticket id" });
  }
});

// DELETE /api/tickets/:id
router.delete("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json({ message: "Ticket deleted", id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: "Invalid ticket id" });
  }
});

module.exports = router;
