const mongoose = require("mongoose");
const Product = require("./Product");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Error response helper (validation, duplicate SKU)
const handleError = (res, err) => {
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "SKU already exists" });
  }
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  return res.status(500).json({ success: false, message: err.message });
};

// CREATE  -> POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    handleError(res, err);
  }
};

// READ ALL -> GET /api/products?page=1&limit=10&search=shirt&brand=Nike&sort=-price
exports.getProducts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const { search, brand, fabrics, minPrice, maxPrice, sort } = req.query;

    const filter = {};
    if (search) filter.$text = { $search: search };
    if (brand) filter.brand = new RegExp(`^${brand}$`, "i");
    if (fabrics) filter.fabrics = new RegExp(`^${fabrics}$`, "i");
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sort ? sort.split(",").join(" ") : "-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      count: products.length,
      data: products,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// READ ONE -> GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    handleError(res, err);
  }
};

// UPDATE -> PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE -> DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    handleError(res, err);
  }
};
