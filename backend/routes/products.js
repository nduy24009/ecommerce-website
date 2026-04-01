const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

router.get("/", async (req, res) => {
  try {
    const allProducts = await Product.find().sort({ id: 1 });
    res.json(allProducts);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: parseInt(req.params.id) });
    if (product) res.json(product);
    else res.status(404).json({ message: "Sản phẩm không tồn tại" });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
