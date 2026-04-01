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
      container.innerHTML = '<p class="text-center text-muted col-12">Hiện chưa có sản phẩm nổi bật.</p>';
      return;
    }
    featured.forEach((product) => {
      container.innerHTML += createProductCard(product);
    });
  } catch (error) {
    console.error("Lỗi load sản phẩm:", error);
    container.innerHTML = '<p class="text-center text-danger col-12">Không thể tải sản phẩm. Vui lòng kiểm tra backend.</p>';
  }
}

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
    container.innerHTML = '<p class="text-center text-danger col-12">Không thể tải sản phẩm. Vui lòng kiểm tra backend.</p>';
  }
}

function applyFilters() {
  const searchTerm = document.getElementById("search-input")?.value.toLowerCase().trim() || "";
  const categoryFilter = document.getElementById("filter-category")?.value || "";
  const priceFilter = document.getElementById("filter-price")?.value || "";

  let filtered = window.allProducts || [];

  if (categoryFilter) {
    filtered = filtered.filter((p) => p.category === categoryFilter);
  }
  if (searchTerm) {
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(searchTerm) || (p.description && p.description.toLowerCase().includes(searchTerm))
    );
  }
  if (priceFilter) {
    if (priceFilter === "low") filtered = filtered.filter((p) => p.price < 500000);
    if (priceFilter === "mid") filtered = filtered.filter((p) => p.price >= 500000 && p.price <= 1000000);
    if (priceFilter === "high") filtered = filtered.filter((p) => p.price > 1000000);
  }

  const container = document.getElementById("product-list");
  const noResults = document.getElementById("no-results");
  renderProducts(filtered, container, noResults);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("search-input")?.addEventListener("input", applyFilters);
  document.getElementById("filter-category")?.addEventListener("change", applyFilters);
  document.getElementById("filter-price")?.addEventListener("change", applyFilters);
  document.getElementById("reset-filter")?.addEventListener("click", () => {
    if(document.getElementById("search-input")) document.getElementById("search-input").value = "";
    if(document.getElementById("filter-category")) document.getElementById("filter-category").value = "";
    if(document.getElementById("filter-price")) document.getElementById("filter-price").value = "";
    applyFilters();
  });
});

async function loadProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");
  if (!productId) {
    if(document.getElementById("product-name")) document.getElementById("product-name").textContent = "Không tìm thấy sản phẩm";
    return;
  }
  try {
    const response = await fetch(`${apiBaseUrl}/products/${productId}`);
    if (!response.ok) throw new Error("Sản phẩm không tồn tại");
    const product = await response.json();

    document.getElementById("product-name-breadcrumb").textContent = product.name;
    document.getElementById("product-name").textContent = product.name;
    document.getElementById("product-id").textContent = product.id;
    document.getElementById("product-price").textContent = formatPrice(product.price);
    document.getElementById("product-description").textContent = product.description || "Sản phẩm cao cấp từ Luna.";
    document.getElementById("product-main-image").src = product.image;
    document.getElementById("product-main-image").alt = product.name;

    const sizeSection = document.getElementById("size-fit-section");
    const specialSection = document.getElementById("special-section");
    const materialContent = document.getElementById("material-content");
    const sizeContent = document.getElementById("size-content");
    const specialContent = document.getElementById("special-content");

    if (product.details) {
      materialContent.innerHTML = `
        <strong>Chất liệu:</strong> ${product.details.material || "Không có thông tin"}<br>
        <strong>Hướng dẫn chăm sóc:</strong> ${product.details.care || "Giặt nhẹ nhàng, tránh hóa chất mạnh"}
      `;
      if (["Quần áo", "Giày dép"].includes(product.category) && product.details.sizeChart) {
        sizeSection.style.display = "block";
        sizeContent.innerHTML = `
          <strong>Bảng kích cỡ:</strong> ${product.details.sizeChart}<br>
          ${product.details.fit ? `<strong>Phù hợp dáng:</strong> ${product.details.fit}` : ""}
        `;
      } else {
        sizeSection.style.display = "none";
      }

      if (product.details.heelHeight || product.details.warranty || product.details.length || product.details.dimensions) {
        specialSection.style.display = "block";
        let specialHtml = "";
        if (product.details.heelHeight) specialHtml += `<strong>Chiều cao gót:</strong> ${product.details.heelHeight}<br>`;
        if (product.details.warranty) specialHtml += `<strong>Bảo hành:</strong> ${product.details.warranty}<br>`;
        if (product.details.length) specialHtml += `<strong>Chiều dài:</strong> ${product.details.length}<br>`;
        if (product.details.dimensions) specialHtml += `<strong>Kích thước:</strong> ${product.details.dimensions}<br>`;
        specialContent.innerHTML = specialHtml || "Thông số đặc biệt từ nhà sản xuất.";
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
    if(document.getElementById("product-name")) document.getElementById("product-name").textContent = "Lỗi tải sản phẩm";
    if(document.getElementById("product-description")) document.getElementById("product-description").textContent = "Vui lòng quay lại trang sản phẩm và thử lại.";
  }
}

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
