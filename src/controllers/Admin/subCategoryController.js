const SubCategory = require("../../models/Course/SubCategory");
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

exports.createSubCategory = async (req, res) => {
  try {
    const { category, name, description, isActive, section } = req.body;
    if (!category || !name)
      return res.status(400).json({ message: "Category and Name required" });

    const parent = await Category.findById(category);
    if (!parent)
      return res.status(400).json({ message: "Invalid Category ID" });

    const slug = slugify(name);
    const existing = await SubCategory.findOne({ category, slug });
    if (existing)
      return res.status(400).json({ message: "SubCategory already exists" });

    let thumbnailUrl;
    if (req.file && req.file.buffer) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "brainbuzz/subcategories/thumbnails"
      );
      thumbnailUrl = uploadResult.secure_url;
    }

    const subCategory = await SubCategory.create({
      category,
      name,
      slug,
      description,
      isActive: isActive === "true" || isActive === true,
      section: section || "ALL",
      thumbnailUrl,
    });

    return res
      .status(201)
      .json({ message: "SubCategory created", data: subCategory });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// [UPDATED] Handles Public (Active Only) & Admin (All)
exports.getSubCategories = async (req, res) => {
  try {
    const { category, section, isActive } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (section) filter.$or = [{ section: section }, { section: "ALL" }];

    // Filter by Active Status (For User Site)
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const subCategories = await SubCategory.find(filter).populate(
      "category",
      "name slug"
    );
    return res.status(200).json({ data: subCategories });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, name, description, isActive, section } = req.body;
    const updates = {};

    if (description !== undefined) updates.description = description;
    if (isActive !== undefined)
      updates.isActive = isActive === "true" || isActive === true;
    if (section) updates.section = section;
    if (category) updates.category = category;
    if (name) {
      updates.name = name;
      updates.slug = slugify(name);
    }

    if (req.file && req.file.buffer) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "brainbuzz/subcategories/thumbnails"
      );
      updates.thumbnailUrl = uploadResult.secure_url;
    }

    const subCategory = await SubCategory.findByIdAndUpdate(id, updates, {
      new: true,
    }).populate("category", "name slug");
    if (!subCategory)
      return res.status(404).json({ message: "SubCategory not found" });

    return res
      .status(200)
      .json({ message: "SubCategory updated", data: subCategory });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.deleteSubCategory = async (req, res) => {
  try {
    const sub = await SubCategory.findByIdAndDelete(req.params.id);
    if (!sub) return res.status(404).json({ message: "SubCategory not found" });
    return res.status(200).json({ message: "SubCategory deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.bulkDeleteSubCategories = async (req, res) => {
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

    const result = await SubCategory.deleteMany({ _id: { $in: ids } });
    return res
      .status(200)
      .json({ message: "SubCategories deleted", count: result.deletedCount });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
