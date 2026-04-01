function protectAdminRoute() {
  const user = JSON.parse(localStorage.getItem("user"));
  const currentPath = window.location.pathname;

  if (user) {
    if (currentPath.includes("login.html") || currentPath.includes("register.html")) {
      if (user.role === "admin") {
        window.location.replace("admin/dashboard.html");
      } else {
        window.location.replace("index.html");
      }
      return;
    }
  }

  if (currentPath.includes("/admin/")) {
    if (!user || user.role !== "admin") {
      alert("Bạn không có quyền truy cập!");
      window.location.replace("../login.html");
    }
  }
}

function checkAuth() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const loginBtn = document.querySelector('a[href="login.html"]');

  if (token && user && loginBtn) {
    if (user.role === "admin") {
      loginBtn.outerHTML = `
        <div class="dropdown">
          <a class="btn btn-outline-light dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
            <i class="bi bi-shield-lock"></i> Admin: ${user.name}
          </a>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><a class="dropdown-item" href="/admin/dashboard.html"><i class="bi bi-speedometer2"></i> Admin Dashboard</a></li>
            <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right"></i> Đăng xuất</a></li>
          </ul>
        </div>
      `;
    } else {
      loginBtn.outerHTML = `
        <div class="dropdown">
          <a class="btn btn-outline-light dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
            <i class="bi bi-person"></i> Xin chào, ${user.name}
          </a>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><a class="dropdown-item" href="profile.html"><i class="bi bi-person-circle"></i> Hồ sơ</a></li>
            <li><a class="dropdown-item" href="orders.html"><i class="bi bi-bag"></i> Đơn hàng</a></li>
            <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right"></i> Đăng xuất</a></li>
          </ul>
        </div>
      `;
    }
  }
}

function checkAuthAndUpdateNavbar() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const userSection = document.getElementById("user-section");

  if (!userSection) return; 

  if (token && user) {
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
    userSection.innerHTML = `
      <a href="login.html" class="btn btn-outline-light">
          <i class="bi bi-person"></i> Đăng nhập
      </a>
    `;
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  alert("Đã đăng xuất thành công!");
  window.location.href = "index.html";
}

function loadProfile() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  if (!token || !user) {
    alert("Vui lòng đăng nhập để xem hồ sơ!");
    window.location.href = "login.html";
    return;
  }

  const els = {
    "user-name": user.name,
    "user-email": user.email,
    "profile-name": user.name,
    "profile-email": user.email,
    "profile-phone": user.phone || "Chưa cập nhật",
    "profile-date": new Date().toLocaleDateString("vi-VN"),
    "default-address": user.address || "Chưa có địa chỉ. Vui lòng cập nhật để nhận hàng nhanh hơn!",
  };

  for(let id in els) {
    if(document.getElementById(id)) document.getElementById(id).textContent = els[id];
  }

  if(document.getElementById("edit-name")) document.getElementById("edit-name").value = user.name || "";
  if(document.getElementById("edit-phone")) document.getElementById("edit-phone").value = user.phone || "";
  if(document.getElementById("edit-address")) document.getElementById("edit-address").value = user.address || "";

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

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("register-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) return alert("Mật khẩu xác nhận không khớp!");
    if (password.length < 6) return alert("Mật khẩu phải ít nhất 6 ký tự!");

    try {
      const response = await fetch(`${apiBaseUrl}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Đăng ký thất bại");
      alert("Đăng ký thành công! Bạn có thể đăng nhập ngay.");
      window.location.href = "login.html";
    } catch (error) { alert(error.message); }
  });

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
      if (!response.ok) throw new Error(data.message || "Đăng nhập thất bại");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("Đăng nhập thành công!");
      if (data.user.role === "admin") window.location.href = "admin/dashboard.html";
      else window.location.href = "index.html";
    } catch (error) { alert(error.message); }
  });

  document.getElementById("edit-profile-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return alert("Vui lòng đăng nhập lại!");

    const name = document.getElementById("edit-name").value.trim();
    const phone = document.getElementById("edit-phone").value.trim();
    const address = document.getElementById("edit-address").value.trim();

    if (!name) return alert("Họ và tên không được để trống!");

    try {
      const response = await fetch(`${apiBaseUrl}/update-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, name, phone, address }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Cập nhật thất bại");
      localStorage.setItem("user", JSON.stringify({ ...user, name, phone, address }));
      alert("Cập nhật hồ sơ thành công!");
      location.reload();
    } catch (error) { alert("Có lỗi: " + error.message); }
  });
});
