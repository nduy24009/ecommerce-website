const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: String,
  userEmail: String,
  userName: String,
  items: Array,
  total: Number,
  status: { type: String, default: "Đang xử lý" },
  date: { type: String, default: () => new Date().toLocaleDateString("vi-VN") },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);
