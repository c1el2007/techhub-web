import { Link } from 'react-router-dom'

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions = null }) {
  return (
    <section className="page-header py-4">
      <div className="container">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Đường dẫn trang">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item">
                <Link to="/">
                  <i className="bi bi-house-door me-1" aria-hidden="true" />
                  Trang chủ
                </Link>
              </li>
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1
                return (
                  <li
                    key={`${crumb.label}-${index}`}
                    className={`breadcrumb-item ${isLast ? 'active' : ''}`}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {crumb.to && !isLast ? <Link to={crumb.to}>{crumb.label}</Link> : crumb.label}
                  </li>
                )
              })}
            </ol>
          </nav>
        )}

        {(title || actions) && (
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
            <div>
              {title && <h1 className="page-title mb-1">{title}</h1>}
              {subtitle && <p className="page-subtitle mb-0">{subtitle}</p>}
            </div>
            {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  )
}
