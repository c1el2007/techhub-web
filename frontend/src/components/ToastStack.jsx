import { useStore } from '../context/StoreContext'

const iconMap = {
  success: 'bi-check-circle-fill text-success',
  warning: 'bi-exclamation-triangle-fill text-warning',
  danger: 'bi-x-circle-fill text-danger',
  info: 'bi-info-circle-fill text-primary',
}

export default function ToastStack() {
  const { toasts, dismissToast } = useStore()
  if (toasts.length === 0) return null

  return (
    <div className="toast-stack" role="region" aria-label="Thông báo">
      {toasts.map((t) => (
        <div key={t.id} className="toast-item shadow-lg" role="status">
          <i className={`bi ${iconMap[t.variant] ?? iconMap.info}`} aria-hidden="true" />
          <span className="toast-message">{t.message}</span>
          <button
            type="button"
            className="btn-close btn-close-sm ms-auto"
            aria-label="Đóng thông báo"
            onClick={() => dismissToast(t.id)}
          />
        </div>
      ))}
    </div>
  )
}
