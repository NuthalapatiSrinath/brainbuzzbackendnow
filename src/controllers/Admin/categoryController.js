const Category = require("../../models/Course/Category");
const cloudinary = require("../../config/cloudinary");

const slugify = (text) =>
  text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const uploadToCloudinary = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, isActive, section } = req.body;
    const targetSection = section || "ALL"; // Default to ALL if missing

    if (!name) return res.status(400).json({ message: "Name is required" });

    const slug = slugify(name);

    // --- UPDATED CHECK: Check for duplicate ONLY in the same section ---
    const existing = await Category.findOne({ slug, section: targetSection });
    if (existing) {
      return res.status(400).json({
        message: `Category '${name}' already exists in ${targetSection} section.`,
      });
    }

    let thumbnailUrl;
    if (req.file && req.file.buffer) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "brainbuzz/categories/thumbnails"
      );
      thumbnailUrl = uploadResult.secure_url;
    }

    const category = await Category.create({
      name,
      slug,
      description,
      isActive: isActive === "true" || isActive === true,
      thumbnailUrl,
      section: targetSection,
    });

    return res
      .status(201)
      .json({ message: "Category created", data: category });
  } catch (error) {
    // Handle Mongoose duplicate key error specifically
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Category already exists in this section." });
    }
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const { section, isActive } = req.query;
    let filter = {};

    if (section) {
      // Get categories for THIS section OR Global ones
      filter.$or = [{ section: section }, { section: "ALL" }];
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const categories = await Category.find(filter);
    return res.status(200).json({ data: categories });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });
    return res.status(200).json({ data: category });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive, section } = req.body;
    const updates = {};

    // Retrieve current category to know the section if not provided
    const currentCategory = await Category.findById(id);
    if (!currentCategory)
      return res.status(404).json({ message: "Category not found" });

    const targetSection = section || currentCategory.section;

    if (description !== undefined) updates.description = description;
    if (isActive !== undefined)
      updates.isActive = isActive === "true" || isActive === true;
    if (section) updates.section = section;

    if (name) {
      const slug = slugify(name);

      // --- UPDATED CHECK: Check duplicate in target section excluding self ---
      const existing = await Category.findOne({
        slug,
        section: targetSection,
        _id: { $ne: id },
      });

      if (existing) {
        return res.status(400).json({
          message: `Category '${name}' already exists in ${targetSection}.`,
        });
      }
      updates.name = name;
      updates.slug = slug;
    }

    if (req.file && req.file.buffer) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "brainbuzz/categories/thumbnails"
      );
      updates.thumbnailUrl = uploadResult.secure_url;
    }

    const category = await Category.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    return res
      .status(200)
      .json({ message: "Category updated", data: category });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Category name already taken in this section." });
    }
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });
    return res.status(200).json({ message: "Category deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.bulkDeleteCategories = async (req, res) => {
  try {
    let { ids } = req.body;
    if (typeof ids === "string") {
      try {
        ids = JSON.parse(ids);
      } catch (e) {
        ids = [ids];
      }
    }
    if (!ids || !ids.length)
      return res.status(400).json({ message: "No IDs provided" });
    const result = await Category.deleteMany({ _id: { $in: ids } });
    return res
      .status(200)
      .json({ message: "Categories deleted", count: result.deletedCount });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
