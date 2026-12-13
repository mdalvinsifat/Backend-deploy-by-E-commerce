const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    name: { type: String, required: [true, "Name is required"], trim: true },
    image: { type: String, required: [true, "Image is required"] },
    description: { type: String, required: [true, "Description is required"] },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    oldPrice: { type: Number, min: 0, default: 0 },
    quantity: { type: Number, required: [true, "Quantity is required"], min: 0, default: 0 },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    fabrics: { type: String, trim: true },
    brand: { type: String, trim: true },
  },
  { timestamps: true }
);

productSchema.index({ title: "text", name: "text", brand: "text" });

module.exports = mongoose.model("Product", productSchema);
