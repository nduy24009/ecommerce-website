const express = require("express");
const router = express.Router();
const { products } = require("../data");

let cart = [];

router.get("/", (req, res) => res.json(cart));

router.post("/", (req, res) => {
  const { productId } = req.body;
  const product = products.find((p) => p.id === productId);
  if (product) {
    cart.push(product);
    res.json({ message: "Đã thêm vào giỏ", cart });
  } else {
    res.status(404).json({ message: "Sản phẩm không tồn tại" });
  }
});

router.delete("/:index", (req, res) => {
  const index = parseInt(req.params.index);
  if (index >= 0 && index < cart.length) {
    cart.splice(index, 1);
    res.json({ message: "Đã xóa", cart });
  } else {
    res.status(404).json({ message: "Không tìm thấy" });
  }
});

module.exports = router;
