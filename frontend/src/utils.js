// Các hàm nhỏ dùng chung cho nhiều trang

// 28990000 -> "28.990.000 đ"
export function formatPrice(price) {
  return Number(price).toLocaleString("vi-VN") + " đ";
}

// "2026-12-18T00:00:00.000Z" -> "18/12/2026"
export function formatDate(date) {
  return new Date(date).toLocaleDateString("vi-VN");
}

// Lấy câu báo lỗi mà server gửi về, không có thì dùng câu chung
export function getErrorMessage(err) {
  return err.response?.data?.message || "Không kết nối được tới máy chủ, vui lòng thử lại sau.";
}
