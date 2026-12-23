export default function showError(err, notify) {
  const message = err?.userMessage || 'Có lỗi xảy ra. Vui lòng thử lại.'
  if (typeof notify === 'function') notify(message, 'danger')
  else alert(message)
}
