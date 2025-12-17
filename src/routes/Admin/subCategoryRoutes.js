const express = require("express");
const router = express.Router();
const {
  createSubCategory,
  getSubCategories,
  updateSubCategory,
  deleteSubCategory,
  bulkDeleteSubCategories,
} = require("../../controllers/Admin/subCategoryController");
const adminAuthMiddleware = require("../../middlewares/Admin/authMiddleware");
const upload = require("../../middlewares/uploadMiddleware");

// --- PUBLIC ROUTES (No Token Required) ---
router.get("/", getSubCategories);

// --- PROTECTED ROUTES (Token Required) ---
router.post(
  "/",
  adminAuthMiddleware,
  upload.single("thumbnail"),
  createSubCategory
);
router.put(
  "/:id",
  adminAuthMiddleware,
  upload.single("thumbnail"),
  updateSubCategory
);
router.delete("/:id", adminAuthMiddleware, deleteSubCategory);
router.post(
  "/bulk-delete",
  adminAuthMiddleware,
  upload.none(),
  bulkDeleteSubCategories
);

module.exports = router;
