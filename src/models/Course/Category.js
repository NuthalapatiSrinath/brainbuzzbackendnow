const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      // REMOVED "unique: true" from here
    },
    slug: {
      type: String,
      trim: true,
      // REMOVED "unique: true" from here
    },
    section: {
      type: String,
      enum: [
        "ALL",
        "ONLINE_COURSE",
        "DAILY_QUIZ",
        "CURRENT_AFFAIRS",
        "PUBLICATION",
        "TEST_SERIES",
        "E_BOOK",
        "LIVE_CLASS",
      ],
      default: "ALL",
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// --- NEW RULE: Name + Section must be unique together ---
// This allows "UPSC" in 'ONLINE_COURSE' and "UPSC" in 'DAILY_QUIZ'
categorySchema.index({ name: 1, section: 1 }, { unique: true });
categorySchema.index({ slug: 1, section: 1 }, { unique: true });

module.exports = mongoose.model("Category", categorySchema);
