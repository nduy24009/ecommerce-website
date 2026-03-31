const apiBaseUrl = "http://localhost:3000/api";
const user = JSON.parse(localStorage.getItem("user"));

// 🚫 CHẶN KHÔNG PHẢI ADMIN
if (!user || user.role !== "admin") {
  alert("Bạn không có quyền!");
  window.location.href = "../index.html";
}

// CHUYỂN TRANG
function goPage(page) {
  window.location.href = page;
}

// LOGOUT
function logout() {
  localStorage.removeItem("user");
  window.location.href = "../login.html";
}

// ======================
// DASHBOARD
// ======================
async function loadDashboard() {
  const res = await fetch(`${apiBaseUrl}/admin/users`, {
    headers: { role: user.role },
  });

  const data = await res.json();

  document.getElementById("totalUsers").innerText = data.length;
}

// ======================
// USERS
// ======================
async function loadUsers() {
  const res = await fetch(`${apiBaseUrl}/admin/users`, {
    headers: { role: user.role },
  });

  const users = await res.json();

  const table = document.getElementById("userTable");
  if (!table) return;

  table.innerHTML = "";

  users.forEach((u) => {
    table.innerHTML += `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>
          <button onclick="deleteUser('${u._id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

// DELETE
async function deleteUser(id) {
  await fetch(`${apiBaseUrl}/admin/users/${id}`, {
    method: "DELETE",
    headers: { role: user.role },
  });

  loadUsers();
}

// AUTO LOAD
if (document.getElementById("totalUsers")) loadDashboard();
if (document.getElementById("userTable")) loadUsers();
if (document.getElementById("productTable")) loadProducts();
if (document.getElementById("orderTable")) loadOrders();

// ======================
// ADD USER
// ======================
document.getElementById("addUserForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("uName").value;
  const email = document.getElementById("uEmail").value;
  const password = document.getElementById("uPassword").value;
  const role = document.getElementById("uRole").value;

  const res = await fetch(`${apiBaseUrl}/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", role: user.role },
    body: JSON.stringify({ name, email, password, role }),
  });
  if (res.ok) {
    alert("Thêm user thành công");
    document.getElementById("addUserForm").reset();
    loadUsers();
  } else {
    alert("Thất bại rùi");
  }
});

// ======================
// PRODUCTS
// ======================
async function loadProducts() {
  const res = await fetch(`${apiBaseUrl}/products`);
  const products = await res.json();
  const table = document.getElementById("productTable");
  if (!table) return;
  table.innerHTML = "";
  products.forEach((p) => {
    table.innerHTML += `
      <tr>
        <td>${p.id}</td>
        <td><img src="${p.image}" width="50" height="50" style="object-fit:cover"></td>
        <td>${p.name}</td>
        <td>${p.price.toLocaleString("vi-VN")} ₫</td>
        <td>${p.category}</td>
      </tr>
    `;
  });
}

document.getElementById("addProductForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("pName").value;
  const price = document.getElementById("pPrice").value;
  const category = document.getElementById("pCategory").value;
  const image = document.getElementById("pImage").value;
  const description = document.getElementById("pDesc").value;

  const res = await fetch(`${apiBaseUrl}/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", role: user.role },
    body: JSON.stringify({ name, price, category, image, description }),
  });
  if (res.ok) {
    alert("Thêm sản phẩm thành công!");
    document.getElementById("addProductForm").reset();
    loadProducts();
  } else {
    alert("Thêm thất bại");
  }
});

// ======================
// ORDERS
// ======================
async function loadOrders() {
  const res = await fetch(`${apiBaseUrl}/admin/orders`, {
    headers: { role: user.role }
  });
  const orders = await res.json();
  const table = document.getElementById("orderTable");
  if (!table) return;
  table.innerHTML = "";
  orders.forEach((o) => {
    let itemsHtml = o.items.map(i => `${i.name} (x1)`).join("<br>");
    table.innerHTML += `
      <tr>
        <td>${o.orderId}</td>
        <td>${o.userName}<br><small>${o.userEmail}</small></td>
        <td>${itemsHtml}</td>
        <td><b>${o.total.toLocaleString("vi-VN")} ₫</b></td>
        <td>${o.date}</td>
        <td><span style="color: green">${o.status}</span></td>
      </tr>
    `;
  });
}
