const express = require("express");
const router = express.Router();
const User = require("../models/User");

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: "Email đã tồn tại" });

    const newUser = new User({ name, email, password });
    await newUser.save();

    res.json({ message: "Đăng ký thành công", user: { name, email, role: "user" } });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });

    res.json({
      message: "Đăng nhập thành công",
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        role: user.role || "user",
      },
      token: "fake-jwt-token"
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.post("/update-profile", async (req, res) => {
  try {
    const { email, name, phone, address } = req.body;
    if (!email) return res.status(400).json({ message: "Email là bắt buộc" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.address = address || user.address;

    await user.save();

    res.json({
      message: "Cập nhật hồ sơ thành công",
      user: { name: user.name, email: user.email, phone: user.phone, address: user.address, role: user.role || "user" },
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
