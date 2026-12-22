export function Loading({ text = 'Đang tải dữ liệu...' }) {
  return (
    <div className="text-center py-5 my-4" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <p className="text-secondary mt-3 mb-0">{text}</p>
    </div>
  )
}

export function ErrorMessage({ error, onRetry }) {
  const message = error?.userMessage || 'Không thể tải dữ liệu. Vui lòng thử lại.'
  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 my-4 rounded-4 border-0 shadow-sm" role="alert">
      <div className="d-flex align-items-center gap-2">
        <i className="bi bi-exclamation-triangle-fill fs-5" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-danger flex-shrink-0" onClick={onRetry}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Thử lại
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon = 'bi-inbox', title, text, children }) {
  return (
    <div className="empty-state text-center py-5 px-3 my-3">
      <div className="empty-state-icon mx-auto mb-3">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h2 className="h5 fw-bold mb-2">{title}</h2>
      {text && <p className="text-secondary mb-3 mx-auto" style={{ maxWidth: 420 }}>{text}</p>}
      {children}
    </div>
  )
}
