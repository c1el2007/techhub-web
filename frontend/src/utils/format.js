const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

// 18990000 -> "18.990.000 ₫"
export function formatPrice(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 'Liên hệ'
  return priceFormatter.format(number)
}

// "2026-12-15T08:00:00" -> "15/12/2026"
export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return dateFormatter.format(date)
}

// 1450 -> "1,5 nghìn"
export function formatViews(value) {
  const num = Number(value)
  if (!Number.isFinite(num) || num <= 0) return '120'
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace('.', ',')}N`
  return String(num)
}

// Bỏ dấu tiếng Việt để hỗ trợ tìm kiếm không dấu: "Điện thoại" -> "dien thoai"
export function removeVietnameseTones(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

// Tách nội dung bài viết thành mảng các đoạn văn
export function toParagraphs(text = '') {
  return String(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

// Ước lượng thời gian đọc (tối thiểu 2 phút)
export function estimateReadTime(text = '') {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length
  return Math.max(2, Math.ceil(words / 180))
}
