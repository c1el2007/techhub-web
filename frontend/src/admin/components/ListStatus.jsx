// Dòng thông báo dưới bảng: đang tải, lỗi hoặc chưa có dữ liệu
export default function ListStatus({ list }) {
  let text = ''
  if (list.loading) text = 'Đang tải...'
  else if (list.error) text = list.error.userMessage
  else if (list.items.length === 0) text = 'Không có kết quả.'
  return text ? <p className="text-center text-muted py-3 m-0">{text}</p> : null
}
