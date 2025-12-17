const mongoose = require("mongoose");

const subCategorySchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    // --- NEW: Section for Subcategory ---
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique names within a category
subCategorySchema.index({ category: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("SubCategory", subCategorySchema);
