document.addEventListener("DOMContentLoaded", () => {
  // 🔐 BẢO VỆ ROUTE
  protectAdminRoute();

  // 👤 Kiểm tra đăng nhập + navbar
  checkAuth();
  checkAuthAndUpdateNavbar();

  // 🏠 Trang chủ
  if (document.getElementById("featured-products")) {
    loadFeaturedProducts();
  }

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
      chatPopup.style.display = chatPopup.classList.contains("show") ? "block" : "none";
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
