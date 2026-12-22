import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import newsApi from '../api/newsApi'
import productApi from '../api/productApi'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import SafeImage from '../components/SafeImage'
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessages'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'
import { formatDate, formatViews, toParagraphs } from '../utils/format'

export default function NewsDetailPage() {
  const { id } = useParams()
  const { savedNewsIds, toggleSavedNews, notify } = useStore()
  const [fontScale, setFontScale] = useState(1)
  const [progress, setProgress] = useState(0)

  const { data: article, loading, error, reload } = useFetch(() => newsApi.getById(id), [id])
  const { data: latest } = useFetch(() => newsApi.getAll({ limit: 6 }), [])
  const otherNews = (latest?.items ?? []).filter((n) => String(n.id) !== String(id)).slice(0, 4)

  const mentionedIds = article?.relatedProductIds ?? []
  const { data: mentionedData } = useFetch(
    () =>
      Promise.all(mentionedIds.slice(0, 3).map((pid) => productApi.getById(pid).catch(() => null))).then((l) =>
        l.filter(Boolean),
      ),
    [mentionedIds],
    { enabled: mentionedIds.length > 0 },
  )
  const mentionedProducts = mentionedIds.length > 0 ? mentionedData ?? [] : []

  usePageTitle(article?.title ?? 'Tin tức')

  // Thanh tiến độ đọc ở đầu trang
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const total = el.scrollHeight - el.clientHeight
      setProgress(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (loading) return <Loading text="Đang tải bài viết..." />

  if (error?.status === 404) {
    return (
      <div className="container">
        <EmptyState
          icon="bi-newspaper"
          title="Không tìm thấy bài viết"
          text="Bài viết có thể đang là bản nháp, đã bị xóa hoặc đường dẫn không đúng."
        >
          <Link to="/news" className="btn btn-primary">Quay lại chuyên trang tin tức</Link>
        </EmptyState>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <ErrorMessage error={error} onRetry={reload} />
      </div>
    )
  }

  if (!article) return null

  const isSaved = savedNewsIds.includes(article.id)
  const paragraphs = toParagraphs(article.content)

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    notify('Đã sao chép liên kết bài viết!', 'success')
  }

  return (
    <>
      <div className="reading-progress" style={{ width: `${progress}%` }} aria-hidden="true" />

      <PageHeader
        breadcrumbs={[
          { label: 'Tin tức', to: '/news' },
          ...(article.categoryName
            ? [{ label: article.categoryName, to: `/news?categoryId=${article.categoryId}` }]
            : []),
          { label: article.title },
        ]}
      />

      <div className="container mt-4">
        <div className="row g-4 g-lg-5">
          <article className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex flex-wrap align-items-center gap-2">
                {article.categoryName && (
                  <Link to={`/news?categoryId=${article.categoryId}`} className="category-tag">
                    {article.categoryName}
                  </Link>
                )}
                <span className="small text-secondary">
                  <i className="bi bi-clock me-1" aria-hidden="true" />
                  {article.readMinutes} phút đọc
                </span>
                <span className="small text-secondary">
                  <i className="bi bi-eye me-1" aria-hidden="true" />
                  {formatViews(article.views)} lượt xem
                </span>
              </div>

              {/* Điều chỉnh cỡ chữ + Lưu + Chia sẻ */}
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  title="Thu nhỏ cỡ chữ"
                  onClick={() => setFontScale((s) => Math.max(0.9, Number((s - 0.1).toFixed(1))))}
                >
                  A-
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  title="Tăng cỡ chữ"
                  onClick={() => setFontScale((s) => Math.min(1.3, Number((s + 0.1).toFixed(1))))}
                >
                  A+
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${isSaved ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => toggleSavedNews(article.id, article.title)}
                >
                  <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-1`} aria-hidden="true" />
                  {isSaved ? 'Đã lưu' : 'Lưu'}
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleShare}>
                  <i className="bi bi-share" aria-hidden="true" />
                </button>
              </div>
            </div>

            <h1 className="article-title mb-3">{article.title}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 small text-secondary mb-4">
              <span>
                <i className="bi bi-person-circle me-1 text-primary" aria-hidden="true" />
                Tác giả: <strong className="text-body">{article.author}</strong>
              </span>
              <span>·</span>
              <span>
                <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                {formatDate(article.createdAt)}
              </span>
            </div>

            <div className="article-image ratio ratio-16x9 mb-4">
              <SafeImage src={article.imageUrl} alt={article.title} className="w-100 h-100" icon="bi-newspaper" />
            </div>

            {article.summary && <p className="article-summary mb-4">{article.summary}</p>}

            <div className="article-content" style={{ fontSize: `${fontScale}rem` }}>
              {paragraphs.map((block, index) => {
                if (block.startsWith('## ')) {
                  const [headingLine, ...restLines] = block.split('\n')
                  return (
                    <div key={index} className="mb-3">
                      <h2 className="h4 fw-bold mt-4 mb-2">{headingLine.replace(/^##\s+/, '')}</h2>
                      {restLines.length > 0 && <p>{restLines.join(' ')}</p>}
                    </div>
                  )
                }
                return <p key={index}>{block}</p>
              })}
            </div>

            {article.tags?.length > 0 && (
              <div className="d-flex flex-wrap align-items-center gap-2 mt-4 pt-3 border-top">
                <span className="small text-secondary fw-semibold">Từ khóa:</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/news?search=${encodeURIComponent(tag)}`}
                    className="badge rounded-pill text-bg-light border text-secondary text-decoration-none px-3 py-2"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-4">
              <Link to="/news" className="btn btn-outline-secondary">
                <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                Quay lại danh sách tin tức
              </Link>
            </div>

            {/* Sản phẩm được nhắc đến trong bài */}
            {mentionedProducts.length > 0 && (
              <section className="mt-5 pt-4 border-top">
                <h2 className="h5 fw-bold mb-3">
                  <i className="bi bi-bag-check text-primary me-2" aria-hidden="true" />
                  Sản phẩm liên quan trong bài viết
                </h2>
                <div className="row g-3">
                  {mentionedProducts.map((p) => (
                    <div className="col-6 col-md-4" key={p.id}>
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="col-lg-4">
            <div className="sidebar-box">
              <h2 className="h6 text-uppercase fw-bold mb-3">Bài viết khác</h2>
              <ul className="list-unstyled mb-0">
                {otherNews.map((n) => (
                  <li key={n.id} className="sidebar-item">
                    <Link to={`/news/${n.id}`} className="d-flex gap-3 text-decoration-none">
                      <span className="sidebar-thumb">
                        <SafeImage src={n.imageUrl} alt={n.title} className="w-100 h-100" icon="bi-newspaper" />
                      </span>
                      <span className="min-w-0">
                        <span className="sidebar-title line-clamp-2">{n.title}</span>
                        <span className="news-date small">{formatDate(n.createdAt)} · {n.readMinutes} phút</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
