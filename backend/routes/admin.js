const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { adminCheck } = require("../middleware/authMiddleware");

// Áp dụng middleware adminCheck cho toàn bộ route admin
router.use(adminCheck);

router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.post("/users", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Thiếu thông tin" });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email đã tồn tại" });
    const newUser = new User({ name, email, password, role: role || "user" });
    await newUser.save();
    res.json({ message: "Tạo thành công", user: newUser });
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa user" });
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const { name, price, description, image, category } = req.body;
    const lastProduct = await Product.findOne().sort({ id: -1 });
    const nextId = lastProduct ? lastProduct.id + 1 : 1;

    const newProduct = new Product({
      id: nextId,
      name,
      price: parseInt(price) || 0,
      description,
      image: image || "/images/vay-body.jpg",
      category: category || "Khác",
    });
    await newProduct.save();
    res.json({ message: "Thêm sản phẩm thành công", product: newProduct });
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    await Product.findOneAndDelete({ id: parseInt(req.params.id) });
    res.json({ message: "Đã xóa sản phẩm" });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const { name, price, description, image, category } = req.body;
    const product = await Product.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      { name, price: parseInt(price) || 0, description, image, category },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    res.json({ message: "Đã cập nhật sản phẩm", product });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
