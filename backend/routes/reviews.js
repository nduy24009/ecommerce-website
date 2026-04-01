const express = require("express");
const router = express.Router();
const Review = require("../models/Review");

router.get("/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ productId: parseInt(req.params.productId) }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { productId, rating, comment, userName } = req.body;
    if (!productId || !rating || !comment) {
      return res.status(400).json({ message: "Thiếu thông tin đánh giá" });
    }

    const newReview = new Review({
      productId: parseInt(productId),
      userName: userName || "Khách hàng",
      rating: parseInt(rating),
      comment,
      date: new Date().toISOString().split("T")[0],
    });

    await newReview.save();
    res.json({ message: "Đánh giá thành công! Cảm ơn bạn.", review: newReview });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lưu đánh giá" });
  }
});

module.exports = router;
