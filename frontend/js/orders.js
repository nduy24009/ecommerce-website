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
