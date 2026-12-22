function buildPageList(page, totalPages) {
  const pages = []
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }
  return pages
}

export default function Pagination({ page, totalPages, total, limit, onChange }) {
  if (!totalPages || totalPages <= 1) return null

  const pages = buildPageList(page, totalPages)
  const start = total && limit ? (page - 1) * limit + 1 : null
  const end = total && limit ? Math.min(page * limit, total) : null

  return (
    <nav className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 mt-5" aria-label="Phân trang">
      {start && end && total ? (
        <p className="small text-secondary mb-0">
          Hiển thị <strong>{start}–{end}</strong> trên tổng số <strong>{total}</strong> kết quả
        </p>
      ) : (
        <span />
      )}

      <ul className="pagination mb-0">
        <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Trang trước"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
        </li>

        {pages.map((item, index) =>
          item === '...' ? (
            <li className="page-item disabled" key={`ellipsis-${index}`}>
              <span className="page-link">…</span>
            </li>
          ) : (
            <li className={`page-item ${item === page ? 'active' : ''}`} key={item}>
              <button
                type="button"
                className="page-link"
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onChange(item)}
              >
                {item}
              </button>
            </li>
          ),
        )}

        <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Trang sau"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  )
}
