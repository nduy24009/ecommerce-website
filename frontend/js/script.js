// script.js - Luna Fashion
const apiBaseUrl = "http://localhost:3000/api"; // Địa chỉ backend (giữ nguyên khi dev)
function protectAdminRoute() {
  const user = JSON.parse(localStorage.getItem("user"));

  const currentPath = window.location.pathname;

  // ✅ Chuyển hướng nếu đã đăng nhập mà lại vào trang login/register
  if (user) {
    if (
      currentPath.includes("login.html") ||
      currentPath.includes("register.html")
    ) {
      if (user.role === "admin") {
        window.location.replace("admin/dashboard.html");
      } else {
        window.location.replace("index.html");
      }
      return;
    }
  }

  // ❌ USER thường hoặc chưa đăng nhập vào admin → đá ra
  if (currentPath.includes("/admin/")) {
    if (!user || user.role !== "admin") {
      alert("Bạn không có quyền truy cập!");
      window.location.replace("../login.html");
    }
  }
}
// Hàm format giá tiền Việt Nam
function formatPrice(price) {
  return price.toLocaleString("vi-VN") + " ₫";
}

// Hàm tạo HTML cho một card sản phẩm
function createProductCard(product) {
  return `
        <div class="col-md-4 col-sm-6 mb-4">
            <div class="card h-100">
                <img src="${product.image}" class="card-img-top" alt="${product.name}" style="height: 280px; object-fit: cover;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text text-muted flex-grow-1">${product.description || "Sản phẩm thời trang nữ tính Luna"}</p>
                    <p class="card-text fw-bold text-primary fs-5">${formatPrice(product.price)}</p>
                    <div class="mt-auto d-flex gap-2">
                        <a href="product-detail.html?id=${product.id}" class="btn btn-outline-primary btn-sm flex-grow-1">
                            Xem chi tiết
                        </a>
                        <button class="btn btn-primary btn-sm" onclick="addToCart(${product.id})">
                            <i class="bi bi-bag-plus"></i> Thêm
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Load sản phẩm nổi bật cho trang chủ (chỉ lấy 6 sản phẩm đầu)
async function loadFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;

  try {
    const response = await fetch(`${apiBaseUrl}/products`);
    if (!response.ok) throw new Error("Không tải được sản phẩm");

    const products = await response.json();

    const featured = products.slice(0, 6);

    container.innerHTML = "";

    if (featured.length === 0) {
      container.innerHTML =
        '<p class="text-center text-muted col-12">Hiện chưa có sản phẩm nổi bật.</p>';
      return;
    }

    featured.forEach((product) => {
      container.innerHTML += createProductCard(product);
    });
  } catch (error) {
    console.error("Lỗi load sản phẩm:", error);
    container.innerHTML =
      '<p class="text-center text-danger col-12">Không thể tải sản phẩm. Vui lòng kiểm tra backend.</p>';
  }
}

// Chức năng thêm vào giỏ hàng
async function addToCart(productId) {
  try {
    const response = await fetch(`${apiBaseUrl}/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productId }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Không thể thêm vào giỏ");
    }

    const data = await response.json();
    alert(data.message || "Đã thêm sản phẩm vào giỏ hàng!");
  } catch (error) {
    console.error("Lỗi thêm giỏ hàng:", error);
    alert("Có lỗi xảy ra: " + error.message);
  }
}

// Load toàn bộ sản phẩm cho trang products.html
async function loadAllProducts() {
  const container = document.getElementById("product-list");
  const noResults = document.getElementById("no-results");
  if (!container) return;

  try {
    const response = await fetch(`${apiBaseUrl}/products`);
    if (!response.ok) throw new Error("Không tải được sản phẩm");

    let products = await response.json();
    window.allProducts = products;

    renderProducts(products, container, noResults);
  } catch (error) {
    console.error("Lỗi load sản phẩm:", error);
    container.innerHTML =
      '<p class="text-center text-danger col-12">Không thể tải sản phẩm. Vui lòng kiểm tra backend.</p>';
  }
}

// Hàm render sản phẩm
function renderProducts(products, container, noResults) {
  container.innerHTML = "";

  if (products.length === 0) {
    noResults.classList.remove("d-none");
    return;
  }

  noResults.classList.add("d-none");

  products.forEach((product) => {
    container.innerHTML += createProductCard(product);
  });
}

// Filter & Search logic (hỗ trợ category, search, price)
function applyFilters() {
  const searchTerm =
    document.getElementById("search-input")?.value.toLowerCase().trim() || "";
  const categoryFilter =
    document.getElementById("filter-category")?.value || "";
  const priceFilter = document.getElementById("filter-price")?.value || "";

  let filtered = window.allProducts || [];

  if (categoryFilter) {
    filtered = filtered.filter((p) => p.category === categoryFilter);
  }

  if (searchTerm) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm) ||
        (p.description && p.description.toLowerCase().includes(searchTerm)),
    );
  }

  if (priceFilter) {
    if (priceFilter === "low")
      filtered = filtered.filter((p) => p.price < 500000);
    if (priceFilter === "mid")
      filtered = filtered.filter(
        (p) => p.price >= 500000 && p.price <= 1000000,
      );
    if (priceFilter === "high")
      filtered = filtered.filter((p) => p.price > 1000000);
  }

  const container = document.getElementById("product-list");
  const noResults = document.getElementById("no-results");
  renderProducts(filtered, container, noResults);
}

// Event listeners cho filter
document
  .getElementById("search-input")
  ?.addEventListener("input", applyFilters);
document
  .getElementById("filter-category")
  ?.addEventListener("change", applyFilters);
document
  .getElementById("filter-price")
  ?.addEventListener("change", applyFilters);
document.getElementById("reset-filter")?.addEventListener("click", () => {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-category").value = "";
  document.getElementById("filter-price").value = "";
  applyFilters();
});

// Chạy khi trang products load
if (document.getElementById("product-list")) {
  loadAllProducts();
}

// Load chi tiết sản phẩm + đánh giá
async function loadProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");

  if (!productId) {
    document.getElementById("product-name").textContent =
      "Không tìm thấy sản phẩm";
    return;
  }

  try {
    const response = await fetch(`${apiBaseUrl}/products/${productId}`);
    if (!response.ok) throw new Error("Sản phẩm không tồn tại");

    const product = await response.json();

    // Cập nhật thông tin cơ bản
    document.getElementById("product-name-breadcrumb").textContent =
      product.name;
    document.getElementById("product-name").textContent = product.name;
    document.getElementById("product-id").textContent = product.id;
    document.getElementById("product-price").textContent = formatPrice(
      product.price,
    );
    document.getElementById("product-description").textContent =
      product.description || "Sản phẩm cao cấp từ Luna.";

    document.getElementById("product-main-image").src = product.image;
    document.getElementById("product-main-image").alt = product.name;

    // Render chi tiết đặc thù theo category
    const sizeSection = document.getElementById("size-fit-section");
    const specialSection = document.getElementById("special-section");
    const materialContent = document.getElementById("material-content");
    const sizeContent = document.getElementById("size-content");
    const specialContent = document.getElementById("special-content");

    if (product.details) {
      // Chất liệu & chăm sóc (luôn hiển thị nếu có)
      materialContent.innerHTML = `
        <strong>Chất liệu:</strong> ${product.details.material || "Không có thông tin"}<br>
        <strong>Hướng dẫn chăm sóc:</strong> ${product.details.care || "Giặt nhẹ nhàng, tránh hóa chất mạnh"}
      `;

      // Size & Fit (cho Quần áo & Giày dép)
      if (
        ["Quần áo", "Giày dép"].includes(product.category) &&
        product.details.sizeChart
      ) {
        sizeSection.style.display = "block";
        sizeContent.innerHTML = `
          <strong>Bảng kích cỡ:</strong> ${product.details.sizeChart}<br>
          ${product.details.fit ? `<strong>Phù hợp dáng:</strong> ${product.details.fit}` : ""}
        `;
      } else {
        sizeSection.style.display = "none";
      }

      // Đặc biệt (heelHeight cho giày, warranty cho trang sức, v.v.)
      if (
        product.details.heelHeight ||
        product.details.warranty ||
        product.details.length ||
        product.details.dimensions
      ) {
        specialSection.style.display = "block";
        let specialHtml = "";
        if (product.details.heelHeight)
          specialHtml += `<strong>Chiều cao gót:</strong> ${product.details.heelHeight}<br>`;
        if (product.details.warranty)
          specialHtml += `<strong>Bảo hành:</strong> ${product.details.warranty}<br>`;
        if (product.details.length)
          specialHtml += `<strong>Chiều dài:</strong> ${product.details.length}<br>`;
        if (product.details.dimensions)
          specialHtml += `<strong>Kích thước:</strong> ${product.details.dimensions}<br>`;
        specialContent.innerHTML =
          specialHtml || "Thông số đặc biệt từ nhà sản xuất.";
      } else {
        specialSection.style.display = "none";
      }
    } else {
      materialContent.innerHTML = "Thông tin chi tiết đang được cập nhật.";
      sizeSection.style.display = "none";
      specialSection.style.display = "none";
    }
  } catch (error) {
    console.error("Lỗi load chi tiết:", error);
    document.getElementById("product-name").textContent = "Lỗi tải sản phẩm";
    document.getElementById("product-description").textContent =
      "Vui lòng quay lại trang sản phẩm và thử lại.";
  }
}

// Thêm vào giỏ từ trang chi tiết
function addToCartFromDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get("id"));
  if (productId) {
    addToCart(productId);
  }
}

// Load sản phẩm liên quan
async function loadRelatedProducts() {
  const container = document.getElementById("related-products");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const currentId = parseInt(urlParams.get("id"));

  try {
    const response = await fetch(`${apiBaseUrl}/products`);
    const allProducts = await response.json();

    const related = allProducts.filter((p) => p.id !== currentId).slice(0, 4);

    container.innerHTML = "";
    related.forEach((product) => {
      container.innerHTML += createProductCard(product);
    });
  } catch (error) {
    console.error("Lỗi load liên quan:", error);
  }
}

// Load giỏ hàng
async function loadCart() {
  const itemsContainer = document.getElementById("cart-items");
  const emptyCart = document.getElementById("empty-cart");
  const subtotalEl = document.getElementById("subtotal");
  const totalEl = document.getElementById("total");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (!itemsContainer) return;

  try {
    const response = await fetch(`${apiBaseUrl}/cart`);
    if (!response.ok) throw new Error("Không tải được giỏ hàng");

    const cart = await response.json();

    itemsContainer.innerHTML = "";
    let subtotal = 0;

    if (cart.length === 0) {
      emptyCart.classList.remove("d-none");
      checkoutBtn.disabled = true;
      subtotalEl.textContent = "0 ₫";
      totalEl.textContent = "0 ₫";
      return;
    }

    emptyCart.classList.add("d-none");
    checkoutBtn.disabled = false;

    cart.forEach((product, index) => {
      const itemTotal = product.price * 1;
      subtotal += itemTotal;

      const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="${product.image}" alt="${product.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;" class="me-3">
                            <div>
                                <h6 class="mb-0">${product.name}</h6>
                                <small class="text-muted">Mã: ${product.id}</small>
                            </div>
                        </div>
                    </td>
                    <td>${formatPrice(product.price)}</td>
                    <td>1</td>
                    <td class="fw-bold">${formatPrice(itemTotal)}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="removeFromCart(${index})">
                            <i class="bi bi-trash"></i> Xóa
                        </button>
                    </td>
                </tr>
            `;
      itemsContainer.innerHTML += row;
    });

    subtotalEl.textContent = formatPrice(subtotal);
    totalEl.textContent = formatPrice(subtotal);
  } catch (error) {
    console.error("Lỗi load giỏ:", error);
    itemsContainer.innerHTML =
      '<tr><td colspan="5" class="text-center text-danger py-5">Không thể tải giỏ hàng. Vui lòng thử lại.</td></tr>';
  }
}

// Xóa sản phẩm khỏi giỏ
async function removeFromCart(index) {
  if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;

  try {
    const response = await fetch(`${apiBaseUrl}/cart/${index}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error("Xóa thất bại");

    const data = await response.json();
    alert(data.message || "Đã xóa sản phẩm!");
    loadCart();
  } catch (error) {
    console.error("Lỗi xóa:", error);
    alert("Có lỗi xảy ra khi xóa sản phẩm.");
  }
}

// Thanh toán QR
const RECEIVER_BANK_CODE = "970436"; // Vietcombank
const RECEIVER_ACCOUNT_NO = "1234567890"; // Thay bằng số TK thật của bạn
const RECEIVER_NAME = "LUNA FASHION";

document.getElementById("checkout-btn")?.addEventListener("click", async () => {
  try {
    const totalText = document.getElementById("total").textContent;
    const totalAmount = parseInt(totalText.replace(/[^0-9]/g, "")) || 0;

    if (totalAmount <= 0) {
      alert("Giỏ hàng trống hoặc tổng tiền không hợp lệ!");
      return;
    }

    const orderId = "LH" + Math.floor(Math.random() * 1000000);
    const note = `Thanh toan don hang Luna #${orderId}`;

    const qrUrl = `https://img.vietqr.io/image/${RECEIVER_BANK_CODE}-${RECEIVER_ACCOUNT_NO}-compact.png?amount=${totalAmount}&addInfo=${encodeURIComponent(note)}&accountName=${encodeURIComponent(RECEIVER_NAME)}`;

    document.getElementById("qr-amount-display").textContent =
      formatPrice(totalAmount);
    document.getElementById("qr-note-display").textContent = note;
    document.getElementById("qr-image").src = qrUrl;
    document.getElementById("qr-image").onerror = () => {
      document.getElementById("qr-image").src =
        "https://via.placeholder.com/300?text=QR+Error+-+Kiem+tra+thong+tin+TK";
    };

    const qrModal = new bootstrap.Modal(document.getElementById("qrModal"));
    qrModal.show();
  } catch (error) {
    console.error("Lỗi tạo QR:", error);
    alert(
      "Có lỗi khi tạo mã QR. Vui lòng kiểm tra thông tin tài khoản nhận tiền.",
    );
  }
});

// === CHECK LOGIN STATUS ===
function checkAuth() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const loginBtn = document.querySelector('a[href="login.html"]');

  if (token && user) {
    if (loginBtn) {
      // 🎯 Nếu là ADMIN
      if (user.role === "admin") {
        loginBtn.outerHTML = `
          <div class="dropdown">
            <a class="btn btn-outline-light dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
              <i class="bi bi-shield-lock"></i> Admin: ${user.name}
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <a class="dropdown-item" href="/admin/dashboard.html">
                  <i class="bi bi-speedometer2"></i> Admin Dashboard
                </a>
              </li>
              <li>
                <a class="dropdown-item" href="#" onclick="logout()">
                  <i class="bi bi-box-arrow-right"></i> Đăng xuất
                </a>
              </li>
            </ul>
          </div>
        `;
      }

      // 👤 USER THƯỜNG
      else {
        loginBtn.outerHTML = `
          <div class="dropdown">
            <a class="btn btn-outline-light dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
              <i class="bi bi-person"></i> Xin chào, ${user.name}
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <a class="dropdown-item" href="profile.html">
                  <i class="bi bi-person-circle"></i> Hồ sơ
                </a>
              </li>
              <li>
                <a class="dropdown-item" href="orders.html">
                  <i class="bi bi-bag"></i> Đơn hàng
                </a>
              </li>
              <li>
                <a class="dropdown-item" href="#" onclick="logout()">
                  <i class="bi bi-box-arrow-right"></i> Đăng xuất
                </a>
              </li>
            </ul>
          </div>
        `;
      }
    }
  }
}

// Xử lý form đăng ký
document
  .getElementById("register-form")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) {
      alert("Mật khẩu xác nhận không khớp!");
      return;
    }

    if (password.length < 6) {
      alert("Mật khẩu phải ít nhất 6 ký tự!");
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Đăng ký thất bại");
      }

      alert("Đăng ký thành công! Bạn có thể đăng nhập ngay.");
      window.location.href = "login.html";
    } catch (error) {
      alert(error.message);
    }
  });

// Xử lý form đăng nhập
document.getElementById("login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${apiBaseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Đăng nhập thất bại");
    }

    // ✅ Lưu token và user
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    alert("Đăng nhập thành công!");

    // 🎯 FIX QUAN TRỌNG Ở ĐÂY
    if (data.user.role === "admin") {
      window.location.href = "admin/dashboard.html";
    } else {
      window.location.href = "index.html";
    }
  } catch (error) {
    alert(error.message);
  }
});

// Bảo vệ thêm giỏ hàng (yêu cầu login)
const originalAddToCart = addToCart;
addToCart = async (productId) => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
    window.location.href = "login.html";
    return;
  }
  await originalAddToCart(productId);
};

// Optional: Tự động ẩn popup sau 10s nếu không tương tác
setTimeout(() => {
  if (chatPopup.classList.contains("show")) {
    chatPopup.classList.remove("show");
    chatPopup.style.display = "none";
  }
}, 10000);

// Demo lịch sử đơn đã bị xóa, dùng loadOrders thay thế

// Kiểm tra trạng thái đăng nhập và cập nhật navbar
function checkAuthAndUpdateNavbar() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const userSection = document.getElementById("user-section");

  if (!userSection) return; // Nếu trang không có phần user-section thì bỏ qua

  if (token && user) {
    // Đã đăng nhập → hiển thị dropdown
    userSection.innerHTML = `
            <div class="dropdown">
                <a class="btn btn-outline-light dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="bi bi-person-circle me-1"></i> Xin chào, ${user.name}
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="profile.html"><i class="bi bi-person-badge me-2"></i>Hồ sơ cá nhân</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</a></li>
                </ul>
            </div>
        `;
  } else {
    // Chưa đăng nhập → hiển thị nút Đăng nhập
    userSection.innerHTML = `
            <a href="login.html" class="btn btn-outline-light">
                <i class="bi bi-person"></i> Đăng nhập
            </a>
        `;
  }
}

// Hàm đăng xuất
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  alert("Đã đăng xuất thành công!");
  window.location.href = "index.html";
}

// Nếu đang ở trang profile, load thông tin
if (document.getElementById("user-name")) {
  loadProfile();
}

// Các hàm load khác giữ nguyên...
// Load thông tin profile (cập nhật để hiển thị phone và address)
function loadProfile() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  if (!token || !user) {
    alert("Vui lòng đăng nhập để xem hồ sơ!");
    window.location.href = "login.html";
    return;
  }

  document.getElementById("user-name").textContent = user.name;
  document.getElementById("user-email").textContent = user.email;
  document.getElementById("profile-name").textContent = user.name;
  document.getElementById("profile-email").textContent = user.email;
  document.getElementById("profile-phone").textContent =
    user.phone || "Chưa cập nhật";
  document.getElementById("profile-date").textContent =
    new Date().toLocaleDateString("vi-VN");
  document.getElementById("default-address").textContent =
    user.address ||
    "Chưa có địa chỉ. Vui lòng cập nhật để nhận hàng nhanh hơn!";

  // Load vào form chỉnh sửa
  document.getElementById("edit-name").value = user.name || "";
  document.getElementById("edit-phone").value = user.phone || "";
  document.getElementById("edit-address").value = user.address || "";

  // Load lịch sử đơn hàng từ DB
  const tbody = document.getElementById("order-history");
  if (tbody) {
    fetch(`${apiBaseUrl}/orders/${user.email}`).then(r => r.json()).then(orders => {
      tbody.innerHTML = "";
      orders.forEach((order) => {
        tbody.innerHTML += `
            <tr>
                <td>${order.orderId}</td>
                <td>${order.date}</td>
                <td>${formatPrice(order.total)}</td>
                <td><span class="badge bg-${order.status === "Đã giao" ? "success" : "warning"}">${order.status}</span></td>
                <td><a href="#" class="text-primary small">Chi tiết</a></td>
            </tr>
        `;
      });
    });
  }
}

// Xử lý form chỉnh sửa
document
  .getElementById("edit-profile-form")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Vui lòng đăng nhập lại!");
      return;
    }

    const name = document.getElementById("edit-name").value.trim();
    const phone = document.getElementById("edit-phone").value.trim();
    const address = document.getElementById("edit-address").value.trim();

    if (!name) {
      alert("Họ và tên không được để trống!");
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/update-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          name,
          phone,
          address,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cập nhật thất bại");
      }

      // Cập nhật localStorage
      const updatedUser = { ...user, name, phone, address };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Cập nhật hồ sơ thành công!");
      location.reload(); // Reload để hiển thị mới
    } catch (error) {
      alert("Có lỗi: " + error.message);
    }
  });

// Gọi loadProfile khi trang profile load
if (document.getElementById("user-name")) {
  loadProfile();
}
// ====================== PHẦN ĐÁNH GIÁ SẢN PHẨM ======================

let currentRating = 0;

// Chọn sao
document.querySelectorAll(".star").forEach((star) => {
  star.addEventListener("click", () => {
    currentRating = parseInt(star.dataset.value);
    document.querySelectorAll(".star").forEach((s) => {
      s.style.color = s.dataset.value <= currentRating ? "#ffc107" : "#ddd";
    });
  });
});

// Load reviews
async function loadReviews(productId) {
  try {
    const res = await fetch(`${apiBaseUrl}/reviews/${productId}`);
    const reviews = await res.json();

    const container = document.getElementById("reviews-list");
    container.innerHTML = "";

    if (reviews.length === 0) {
      container.innerHTML =
        '<p class="text-muted">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>';
      return;
    }

    let totalStars = 0;
    reviews.forEach((review) => {
      totalStars += review.rating;
      container.innerHTML += `
                <div class="border-bottom pb-3 mb-3">
                    <div class="d-flex justify-content-between">
                        <strong>${review.userName}</strong>
                        <small class="text-muted">${review.date}</small>
                    </div>
                    <div>${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</div>
                    <p class="mb-0 mt-2">${review.comment}</p>
                </div>
            `;
    });

    // Hiển thị đánh giá trung bình
    const avg = reviews.length ? (totalStars / reviews.length).toFixed(1) : 0;
    document.getElementById("average-rating").innerHTML = `
            <h5>Đánh giá trung bình: <span class="text-warning">${avg} ★</span> (${reviews.length} đánh giá)</h5>
        `;
  } catch (e) {
    console.error(e);
  }
}

// Gửi review
document
  .getElementById("review-form")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Bạn phải đăng nhập để đánh giá sản phẩm!");
      window.location.href = "login.html";
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get("id");
    const comment = document.getElementById("review-comment").value.trim();

    if (!currentRating || !comment) {
      alert("Vui lòng chọn số sao và viết nhận xét!");
      return;
    }

    try {
      const res = await fetch(`${apiBaseUrl}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: parseInt(productId),
          rating: currentRating,
          comment: comment,
          userName: JSON.parse(localStorage.getItem("user")).name,
        }),
      });

      const data = await res.json();
      alert(data.message || "Đánh giá thành công!");

      // Reset form và load lại reviews
      document.getElementById("review-comment").value = "";
      currentRating = 0;
      document
        .querySelectorAll(".star")
        .forEach((s) => (s.style.color = "#ddd"));
      loadReviews(productId);
    } catch (error) {
      console.error("Lỗi load chi tiết:", error);
      document.getElementById("product-name").textContent = "Lỗi tải sản phẩm";
    }
  });
// ====================== XỬ LÝ THANH TOÁN QR ======================
document.addEventListener("DOMContentLoaded", function () {
  const confirmBtn = document.getElementById("confirm-payment-btn");

  if (confirmBtn) {
    confirmBtn.addEventListener("click", async function () {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) { alert("Vui lòng đăng nhập!"); return; }

      try {
        const cartRes = await fetch(`${apiBaseUrl}/cart`);
        const cartItems = await cartRes.json();
        
        const totalText = document.getElementById("total").textContent;
        const totalAmount = parseInt(totalText.replace(/[^0-9]/g, "")) || 0;
        const orderId = "LH" + Math.floor(Math.random() * 1000000);

        await fetch(`${apiBaseUrl}/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userEmail: user.email,
            userName: user.name,
            items: cartItems,
            total: totalAmount,
            orderId: orderId
          })
        });

        alert("✅ Thanh toán thành công!\nCảm ơn bạn đã mua hàng tại Luna.");

        const modal = bootstrap.Modal.getInstance(document.getElementById("qrModal"));
        if (modal) modal.hide();

        setTimeout(() => {
          window.location.href = "orders.html";
        }, 800);
      } catch (err) {
        console.error("Lỗi:", err);
      }
    });
  }
});
// ====================== TRANG ĐƠN HÀNG CỦA TÔI ======================
async function loadOrders() {
  const tbody = document.getElementById("orders-list");
  const noOrders = document.getElementById("no-orders");

  if (!tbody) return;
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;

  try {
    const res = await fetch(`${apiBaseUrl}/orders/${user.email}`);
    const orders = await res.json();

    tbody.innerHTML = "";

    if (orders.length === 0) {
      noOrders.classList.remove("d-none");
      return;
    }

    noOrders.classList.add("d-none");

    orders.forEach((order) => {
      let itemsName = order.items.map(i => i.name).join(", ");
      tbody.innerHTML += `
            <tr>
                <td><strong>${order.orderId}</strong></td>
                <td>${order.date}</td>
                <td>${itemsName}</td>
                <td>${formatPrice(order.total)}</td>
                <td><span class="badge bg-${order.status === "Đã giao" ? "success" : "warning"}">${order.status}</span></td>
                <td><a href="#" class="text-primary small">Chi tiết</a></td>
            </tr>
        `;
    });
  } catch(err) {
    console.error(err);
  }
}

// Gọi loadOrders khi ở trang orders.html
if (document.getElementById("orders-list")) {
  loadOrders();
}
document.addEventListener("DOMContentLoaded", () => {
  // 🔐 BẢO VỆ ROUTE (QUAN TRỌNG NHẤT)
  protectAdminRoute();

  // 👤 Kiểm tra đăng nhập + navbar
  checkAuth();
  checkAuthAndUpdateNavbar();

  // 🏠 Trang chủ
  loadFeaturedProducts();

  // 📦 Trang sản phẩm
  if (document.getElementById("product-list")) {
    loadAllProducts();
  }

  // 📄 Trang chi tiết sản phẩm
  if (document.getElementById("product-main-image")) {
    loadProductDetail();
    loadRelatedProducts();

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get("id");
    if (productId) loadReviews(productId);
  }

  // 🛒 Giỏ hàng
  if (document.getElementById("cart-items")) {
    loadCart();
  }

  // 👤 Profile
  if (document.getElementById("user-name")) {
    loadProfile();
  }

  // 📦 Đơn hàng
  if (document.getElementById("orders-list")) {
    loadOrders();
  }

  // 💬 Chat popup
  const chatToggle = document.getElementById("chat-toggle");
  const chatPopup = document.getElementById("chat-popup");
  const chatClose = document.getElementById("chat-close");

  if (chatToggle && chatPopup && chatClose) {
    chatToggle.addEventListener("click", () => {
      chatPopup.classList.toggle("show");
      chatPopup.style.display = chatPopup.classList.contains("show")
        ? "block"
        : "none";
    });

    chatClose.addEventListener("click", () => {
      chatPopup.classList.remove("show");
      chatPopup.style.display = "none";
    });

    setTimeout(() => {
      if (chatPopup.classList.contains("show")) {
        chatPopup.classList.remove("show");
        chatPopup.style.display = "none";
      }
    }, 10000);
  }
});
