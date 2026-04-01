async function addToCart(productId) {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
    window.location.href = "login.html";
    return;
  }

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

function addToCartFromDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get("id"));
  if (productId) {
    addToCart(productId);
  }
}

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
    itemsContainer.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-5">Không thể tải giỏ hàng. Vui lòng thử lại.</td></tr>';
  }
}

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
