let currentRating = 0;

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".star").forEach((star) => {
    star.addEventListener("click", () => {
      currentRating = parseInt(star.dataset.value);
      document.querySelectorAll(".star").forEach((s) => {
        s.style.color = s.dataset.value <= currentRating ? "#ffc107" : "#ddd";
      });
    });
  });

  document.getElementById("review-form")?.addEventListener("submit", async (e) => {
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

      document.getElementById("review-comment").value = "";
      currentRating = 0;
      document.querySelectorAll(".star").forEach((s) => (s.style.color = "#ddd"));
      loadReviews(productId);
    } catch (error) {
      console.error("Lỗi:", error);
      alert("Lỗi khi gửi đánh giá.");
    }
  });
});

async function loadReviews(productId) {
  try {
    const res = await fetch(`${apiBaseUrl}/reviews/${productId}`);
    const reviews = await res.json();

    const container = document.getElementById("reviews-list");
    container.innerHTML = "";

    if (reviews.length === 0) {
      container.innerHTML = '<p class="text-muted">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>';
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

    const avg = reviews.length ? (totalStars / reviews.length).toFixed(1) : 0;
    document.getElementById("average-rating").innerHTML = `
            <h5>Đánh giá trung bình: <span class="text-warning">${avg} ★</span> (${reviews.length} đánh giá)</h5>
        `;
  } catch (e) {
    console.error(e);
  }
}
