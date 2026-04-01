const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

router.post("/", async (req, res) => {
  try {
    const { userEmail, userName, items, total, orderId } = req.body;
    const newOrder = new Order({ userEmail, userName, items, total, orderId });
    await newOrder.save();
    res.json({ message: "Tạo đơn hàng thành công", order: newOrder });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.get("/:email", async (req, res) => {
  try {
    const orders = await Order.find({ userEmail: req.params.email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
