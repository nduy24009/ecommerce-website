const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  productId: Number,
  userName: String,
  rating: Number,
  comment: String,
  date: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Review", reviewSchema);
