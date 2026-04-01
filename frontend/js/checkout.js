const RECEIVER_BANK_CODE = "970436"; // Vietcombank
const RECEIVER_ACCOUNT_NO = "1234567890"; // Thay bằng số TK thật của bạn
const RECEIVER_NAME = "LUNA FASHION";

document.addEventListener("DOMContentLoaded", () => {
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

      document.getElementById("qr-amount-display").textContent = formatPrice(totalAmount);
      document.getElementById("qr-note-display").textContent = note;
      document.getElementById("qr-image").src = qrUrl;
      document.getElementById("qr-image").onerror = () => {
        document.getElementById("qr-image").src = "https://via.placeholder.com/300?text=QR+Error+-+Kiem+tra+thong+tin+TK";
      };

      const qrModal = new bootstrap.Modal(document.getElementById("qrModal"));
      qrModal.show();
    } catch (error) {
      console.error("Lỗi tạo QR:", error);
      alert("Có lỗi khi tạo mã QR. Vui lòng kiểm tra thông tin tài khoản nhận tiền.");
    }
  });

  document.getElementById("confirm-payment-btn")?.addEventListener("click", async function () {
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
});
