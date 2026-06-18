const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      default: "Unknown",
      trim: true,
    },
    customerEmail: {
      type: String,
      default: "",
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "pending", "resolved", "closed"],
      default: "open",
    },

    // AI-generated fields
    sentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
      default: "Neutral",
    },
    category: {
      type: String,
      enum: [
        "Billing",
        "Technical",
        "Account",
        "Product",
        "Shipping",
        "General",
      ],
      default: "General",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      default: "Medium",
    },
    aiSummary: {
      type: String,
      default: "",
    },
    aiError: {
      type: Boolean,
      default: false,
    },

    sourceFile: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

ticketSchema.index({ subject: "text", description: "text", customerName: "text" });

module.exports = mongoose.model("Ticket", ticketSchema);
