const express = require("express");
const app = express();
const port = 3000;

// Import db & models for seed
const connectDB = require("./config/db");
const Product = require("./models/Product");
const Review = require("./models/Review");
const { products, reviews } = require("./data");

app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, role");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

app.use(express.static("../frontend"));

// Kết nối MongoDB
connectDB();

// Tự động migrate dữ liệu mẫu
async function seedData() {
  const pCount = await Product.countDocuments();
  if (pCount === 0) {
    console.log("Tiến hành nạp dữ liệu sản phẩm mẫu...");
    await Product.insertMany(products);
    console.log("Đã nạp xong sản phẩm mẫu!");
  }

  const rCount = await Review.countDocuments();
  if (rCount === 0 && reviews && reviews.length > 0) {
    console.log("Tiến hành nạp dữ liệu đánh giá mẫu...");
    await Review.insertMany(reviews);
    console.log("Đã nạp xong đánh giá mẫu!");
  }
}
seedData();

// Sử dụng routers
app.use("/api/products", require("./routes/products"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api", require("./routes/auth")); // /api/register, /api/login, /api/update-profile
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/admin", require("./routes/admin"));

app.listen(port, () => {
  console.log(`Backend chạy tại http://localhost:${port}`);
});
