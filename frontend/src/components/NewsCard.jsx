import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatDate, formatViews } from '../utils/format'
import SafeImage from './SafeImage'

// variant: 'vertical' | 'horizontal' | 'featured'
export default function NewsCard({ item, variant = 'vertical' }) {
  const { savedNewsIds, toggleSavedNews } = useStore()
  const isSaved = savedNewsIds.includes(item.id)

  if (variant === 'featured') {
    return (
      <article className="card news-card news-card-featured overflow-hidden">
        <div className="row g-0 align-items-stretch">
          <div className="col-lg-7">
            <Link to={`/news/${item.id}`} className="news-thumb ratio ratio-16x9 h-100">
              <SafeImage src={item.imageUrl} alt={item.title} className="w-100 h-100" icon="bi-newspaper" />
            </Link>
          </div>
          <div className="col-lg-5 d-flex">
            <div className="card-body p-4 p-xl-5 d-flex flex-column justify-content-center">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="badge rounded-pill text-bg-primary">Tiêu điểm</span>
                {item.categoryName && <span className="category-tag">{item.categoryName}</span>}
              </div>
              <h2 className="news-title h3 fw-bold mb-3">
                <Link to={`/news/${item.id}`}>{item.title}</Link>
              </h2>
              <p className="news-summary mb-4">{item.summary}</p>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-auto pt-3 border-top small text-secondary">
                <span className="d-flex align-items-center gap-3">
                  <span><i className="bi bi-person me-1" aria-hidden="true" />{item.author}</span>
                  <span><i className="bi bi-calendar3 me-1" aria-hidden="true" />{formatDate(item.createdAt)}</span>
                  <span><i className="bi bi-clock me-1" aria-hidden="true" />{item.readMinutes} phút đọc</span>
                </span>
                <Link to={`/news/${item.id}`} className="read-more text-decoration-none">
                  Đọc ngay <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    )
  }

  const horizontal = variant === 'horizontal'

  return (
    <article className={`card news-card h-100 ${horizontal ? 'news-card-horizontal' : ''}`}>
      <div className={horizontal ? 'row g-0 h-100' : ''}>
        <div className={`${horizontal ? 'col-sm-5 col-lg-4' : ''} position-relative`}>
          <Link to={`/news/${item.id}`} className="news-thumb ratio ratio-16x9" tabIndex={-1}>
            <SafeImage src={item.imageUrl} alt={item.title} className="w-100 h-100" icon="bi-newspaper" />
          </Link>
          <button
            type="button"
            className={`card-icon-btn news-bookmark-btn ${isSaved ? 'active-heart' : ''}`}
            aria-label={isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
            title={isSaved ? 'Bỏ lưu' : 'Lưu đọc sau'}
            onClick={() => toggleSavedNews(item.id, item.title)}
          >
            <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true" />
          </button>
        </div>

        <div className={horizontal ? 'col-sm-7 col-lg-8 d-flex flex-column' : 'd-flex flex-column flex-grow-1'}>
          <div className="card-body d-flex flex-column h-100">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              {item.categoryName && <span className="category-tag">{item.categoryName}</span>}
              <span className="news-meta-dot">
                <i className="bi bi-clock me-1" aria-hidden="true" />
                {item.readMinutes} phút đọc
              </span>
            </div>

            <h3 className={`news-title mb-2 ${horizontal ? 'h5' : 'h6'}`}>
              <Link to={`/news/${item.id}`}>{item.title}</Link>
            </h3>

            <p className="news-summary line-clamp-2 mb-3">{item.summary}</p>

            <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between gap-2 small text-secondary">
              <div className="d-flex align-items-center gap-2 text-truncate">
                <span><i className="bi bi-calendar3 me-1" aria-hidden="true" />{formatDate(item.createdAt)}</span>
                <span className="d-none d-sm-inline">·</span>
                <span className="d-none d-sm-inline text-truncate">{item.author}</span>
              </div>
              {horizontal ? (
                <Link to={`/news/${item.id}`} className="read-more text-decoration-none text-nowrap">
                  Đọc tiếp <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              ) : (
                <span className="text-nowrap">
                  <i className="bi bi-eye me-1" aria-hidden="true" />
                  {formatViews(item.views)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function NewsCardSkeleton({ variant = 'vertical' }) {
  const horizontal = variant === 'horizontal'
  return (
    <div className={`card news-card h-100 ${horizontal ? 'news-card-horizontal' : ''}`} aria-hidden="true">
      <div className={horizontal ? 'row g-0 h-100' : ''}>
        <div className={horizontal ? 'col-sm-5 col-lg-4' : ''}>
          <div className="ratio ratio-16x9 placeholder-glow">
            <span className="placeholder w-100 h-100" />
          </div>
        </div>
        <div className={horizontal ? 'col-sm-7 col-lg-8' : ''}>
          <div className="card-body placeholder-glow">
            <span className="placeholder col-3 mb-3 rounded-pill" />
            <span className="placeholder col-11 mb-2 rounded" />
            <span className="placeholder col-8 mb-3 rounded" />
            <span className="placeholder col-12 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}
