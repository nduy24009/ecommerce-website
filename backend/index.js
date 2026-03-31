const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 3000;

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

// ====================== KẾT NỐI MONGODB ======================
mongoose
  .connect("mongodb://localhost:27017/luna_shop")
  .then(() => console.log("✅ Kết nối MongoDB thành công!"))
  .catch((err) => console.error("❌ Kết nối MongoDB thất bại:", err));
// ====================== SCHEMA ======================

// Schema User
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,
  address: String,
  role: { type: String, default: "user" },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);

// Schema Review
const reviewSchema = new mongoose.Schema({
  productId: Number,
  userName: String,
  rating: Number,
  comment: String,
  date: String,
  createdAt: { type: Date, default: Date.now },
});

const Review = mongoose.model("Review", reviewSchema);

// Schema Product
const productSchema = new mongoose.Schema({
  id: Number,
  name: String,
  price: Number,
  description: String,
  image: String,
  category: String,
  details: Object,
  createdAt: { type: Date, default: Date.now }
});
const Product = mongoose.model("Product", productSchema);

// Schema Order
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
const Order = mongoose.model("Order", orderSchema);

// ====================== TỰ ĐỘNG MIGRATE SẢN PHẨM ======================
const { products, reviews } = require("./data");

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

// ====================== API SẢN PHẨM ======================
app.get("/api/products", async (req, res) => {
  try {
    const allProducts = await Product.find().sort({ id: 1 });
    res.json(allProducts);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});
app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: parseInt(req.params.id) });
    if (product) res.json(product);
    else res.status(404).json({ message: "Sản phẩm không tồn tại" });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// ====================== GIỎ HÀNG (giữ nguyên memory) ======================
let cart = [];
app.get("/api/cart", (req, res) => res.json(cart));
app.post("/api/cart", (req, res) => {
  const { productId } = req.body;
  const product = products.find((p) => p.id === productId);
  if (product) {
    cart.push(product);
    res.json({ message: "Đã thêm vào giỏ", cart });
  } else {
    res.status(404).json({ message: "Sản phẩm không tồn tại" });
  }
});
app.delete("/api/cart/:index", (req, res) => {
  const index = parseInt(req.params.index);
  if (index >= 0 && index < cart.length) {
    cart.splice(index, 1);
    res.json({ message: "Đã xóa", cart });
  } else {
    res.status(404).json({ message: "Không tìm thấy" });
  }
});

// ====================== ĐĂNG KÝ & ĐĂNG NHẬP ======================
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng điền đầy đủ thông tin" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ message: "Email đã tồn tại" });

    const newUser = new User({ name, email, password });
    await newUser.save();

    res.json({
      message: "Đăng ký thành công",
      user: { name, email, role: "user" },
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user)
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });

    res.json({
      message: "Đăng nhập thành công",
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        role: user.role || "user",
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

// ====================== CẬP NHẬT HỒ SƠ ======================
app.post("/api/update-profile", async (req, res) => {
  try {
    const { email, name, phone, address } = req.body;
    if (!email) return res.status(400).json({ message: "Email là bắt buộc" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng" });

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.address = address || user.address;

    await user.save();

    res.json({
      message: "Cập nhật hồ sơ thành công",
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role || "user",
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

// ====================== ĐÁNH GIÁ SẢN PHẨM ======================
app.get("/api/reviews/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({
      productId: parseInt(req.params.productId),
    }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/api/reviews", async (req, res) => {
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
    res.json({
      message: "Đánh giá thành công! Cảm ơn bạn.",
      review: newReview,
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lưu đánh giá" });
  }
});

// ====================== API ĐƠN HÀNG (USER) ======================
app.post("/api/orders", async (req, res) => {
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

app.get("/api/orders/:email", async (req, res) => {
  try {
    const orders = await Order.find({ userEmail: req.params.email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// ====================== API ADMIN ======================
const adminCheck = async (req, res, next) => {
  const role = req.headers.role;
  if (role !== "admin") return res.status(403).json({ message: "Không có quyền" });
  next();
};

app.get("/api/admin/users", adminCheck, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/api/admin/users", adminCheck, async (req, res) => {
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

app.delete("/api/admin/users/:id", adminCheck, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa user" });
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/api/admin/products", adminCheck, async (req, res) => {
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

app.delete("/api/admin/products/:id", adminCheck, async (req, res) => {
  try {
    await Product.findOneAndDelete({ id: parseInt(req.params.id) });
    res.json({ message: "Đã xóa sản phẩm" });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.put("/api/admin/products/:id", adminCheck, async (req, res) => {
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

app.get("/api/admin/orders", adminCheck, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch(err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.listen(port, () => {
  console.log(`Backend chạy tại http://localhost:${port}`);
});
