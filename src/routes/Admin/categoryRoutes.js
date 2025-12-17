const express = require("express");
const router = express.Router();

// Import the controller
const categoryController = require("../../controllers/Admin/categoryController");

// --- DEBUGGING STEP: Add this line to see what is undefined ---
console.log("Loaded Controller Functions:", categoryController);

// Destructure AFTER confirming they exist
const {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  bulkDeleteCategories,
} = categoryController;

const adminAuthMiddleware = require("../../middlewares/Admin/authMiddleware");
const upload = require("../../middlewares/uploadMiddleware");

router.use(adminAuthMiddleware);

// --- ROUTES ---
router.post("/", upload.single("thumbnail"), createCategory);

// This is likely Line 15 where it crashes:
router.get("/", getCategories);

router.get("/:id", getCategoryById);
router.put("/:id", upload.single("thumbnail"), updateCategory);
router.delete("/:id", deleteCategory);
router.post("/bulk-delete", upload.none(), bulkDeleteCategories);

module.exports = router;
