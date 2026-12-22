import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import productApi from '../api/productApi'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import SafeImage from '../components/SafeImage'
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessages'
import { CONTACT } from '../config'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'
import { initialReviews } from '../mock/mockData'
import { formatDate, formatPrice, toParagraphs } from '../utils/format'

function loadReviews(productId) {
  try {
    const raw = localStorage.getItem(`techhub_reviews_${productId}`)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore
  }
  return initialReviews[Number(productId)] ?? []
}

export default function ProductDetailPage() {
  const { id } = useParams()
  return <ProductDetailContent key={id} id={id} />
}

function ProductDetailContent({ id }) {
  const {
    savedProductIds,
    toggleSavedProduct,
    compareIds,
    toggleCompare,
    recentProductIds,
    recordViewedProduct,
    notify,
  } = useStore()

  const { data: product, loading, error, reload } = useFetch(() => productApi.getById(id), [id])
  const { data: related } = useFetch(
    () => productApi.getAll({ categoryId: product.categoryId, limit: 5 }),
    [product?.categoryId, id],
    { enabled: Boolean(product?.categoryId) },
  )

  const otherRecentIds = recentProductIds.filter((rid) => String(rid) !== String(id)).slice(0, 4)
  const { data: recentData } = useFetch(
    () => Promise.all(otherRecentIds.map((rid) => productApi.getById(rid).catch(() => null))).then((l) => l.filter(Boolean)),
    [otherRecentIds],
    { enabled: otherRecentIds.length > 0 },
  )
  const recentItems = otherRecentIds.length > 0 ? recentData ?? [] : []

  const [activeTab, setActiveTab] = useState('description')
  const [consultOpen, setConsultOpen] = useState(false)
  const [consultForm, setConsultForm] = useState({ name: '', phone: '', note: '' })
  const [reviews, setReviews] = useState(() => loadReviews(id))
  const [reviewForm, setReviewForm] = useState({ author: '', rating: 5, comment: '' })

  usePageTitle(product?.name ?? 'Chi tiết sản phẩm')

  useEffect(() => {
    if (product?.id) recordViewedProduct(product.id)
  }, [product?.id, recordViewedProduct])

  if (loading) return <Loading text="Đang tải chi tiết sản phẩm..." />

  if (error?.status === 404) {
    return (
      <div className="container">
        <EmptyState
          icon="bi-box-seam"
          title="Không tìm thấy sản phẩm"
          text="Sản phẩm có thể đã bị ẩn, đã xóa hoặc đường dẫn không chính xác."
        >
          <Link to="/products" className="btn btn-primary">Quay lại danh sách sản phẩm</Link>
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

  if (!product) return null

  const relatedItems = (related?.items ?? []).filter((p) => String(p.id) !== String(id)).slice(0, 4)
  const isSaved = savedProductIds.includes(product.id)
  const isCompared = compareIds.includes(product.id)
  const outOfStock = product.stock === 0
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    notify('Đã sao chép đường dẫn sản phẩm!', 'success')
  }

  const handleConsultSubmit = (e) => {
    e.preventDefault()
    notify(`Đã gửi yêu cầu tư vấn ${product.name}. TechHub sẽ gọi lại trong 15 phút!`, 'success')
    setConsultForm({ name: '', phone: '', note: '' })
    setConsultOpen(false)
  }

  const handleAddReview = (e) => {
    e.preventDefault()
    if (!reviewForm.author.trim() || !reviewForm.comment.trim()) return
    const nextReview = {
      id: `r-${Date.now()}`,
      author: reviewForm.author.trim(),
      rating: Number(reviewForm.rating),
      date: new Date().toISOString().slice(0, 10),
      comment: reviewForm.comment.trim(),
    }
    const updated = [nextReview, ...reviews]
    setReviews(updated)
    try {
      localStorage.setItem(`techhub_reviews_${product.id}`, JSON.stringify(updated))
    } catch {
      // ignore
    }
    setReviewForm({ author: '', rating: 5, comment: '' })
    notify('Cảm ơn bạn đã gửi đánh giá sản phẩm!', 'success')
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Sản phẩm', to: '/products' },
          ...(product.categoryName
            ? [{ label: product.categoryName, to: `/products?categoryId=${product.categoryId}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="container mt-4">
        <div className="row g-4 g-lg-5">
          {/* Cột ảnh */}
          <div className="col-lg-6">
            <div className="detail-gallery sticky-lg-top" style={{ top: 96 }}>
              <div className="detail-image ratio ratio-4x3 position-relative">
                <SafeImage src={product.imageUrl} alt={product.name} className="w-100 h-100" icon="bi-box-seam" />
                {discountPct > 0 && <span className="discount-pill discount-pill-lg">Giảm {discountPct}%</span>}
              </div>

              <div className="row g-2 mt-3 text-center small">
                <div className="col-4">
                  <div className="detail-perk-box">
                    <i className="bi bi-patch-check text-primary fs-5 d-block mb-1" aria-hidden="true" />
                    100% Chính hãng
                  </div>
                </div>
                <div className="col-4">
                  <div className="detail-perk-box">
                    <i className="bi bi-arrow-repeat text-primary fs-5 d-block mb-1" aria-hidden="true" />
                    1 đổi 1 30 ngày
                  </div>
                </div>
                <div className="col-4">
                  <div className="detail-perk-box">
                    <i className="bi bi-truck text-primary fs-5 d-block mb-1" aria-hidden="true" />
                    Giao nhanh 2 giờ
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cột thông tin chính */}
          <div className="col-lg-6">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              {product.categoryName && (
                <Link to={`/products?categoryId=${product.categoryId}`} className="category-tag">
                  {product.categoryName}
                </Link>
              )}
              <span className="badge text-bg-light border text-secondary">{product.brand}</span>
              <span className={`stock-pill ${outOfStock ? 'out' : 'in'}`}>
                <i className={`bi ${outOfStock ? 'bi-x-circle' : 'bi-check-circle-fill'} me-1`} aria-hidden="true" />
                {outOfStock ? 'Tạm hết hàng' : `Còn hàng (${product.stock})`}
              </span>
            </div>

            <h1 className="detail-title mb-2">{product.name}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 small text-secondary mb-3">
              <span>
                <i className="bi bi-star-fill text-warning me-1" aria-hidden="true" />
                <strong className="text-body">{product.rating.toFixed(1)}</strong> ({product.reviewCount + reviews.length}{' '}
                đánh giá)
              </span>
              <span>·</span>
              <span>Mã SP: <strong className="text-body">TH{String(product.id).padStart(4, '0')}</strong></span>
              {product.createdAt && (
                <>
                  <span>·</span>
                  <span>Cập nhật: {formatDate(product.createdAt)}</span>
                </>
              )}
            </div>

            <div className="detail-price-box mb-4">
              <div className="d-flex flex-wrap align-items-baseline gap-3">
                <span className="detail-price mb-0">{formatPrice(product.price)}</span>
                {product.originalPrice && (
                  <span className="price-old fs-5">{formatPrice(product.originalPrice)}</span>
                )}
              </div>
              <p className="small text-secondary mb-0 mt-1">
                Giá đã bao gồm VAT · Hỗ trợ trả góp 0% qua thẻ tín dụng
              </p>
            </div>

            {product.highlights?.length > 0 && (
              <div className="detail-meta mb-4">
                <h2 className="h6 fw-bold mb-2">Điểm nổi bật</h2>
                <ul className="list-unstyled mb-0">
                  {product.highlights.map((item) => (
                    <li key={item}>
                      <i className="bi bi-check-circle-fill me-2" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="d-flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                className="btn btn-primary btn-lg flex-grow-1 fw-semibold"
                onClick={() => setConsultOpen(true)}
              >
                <i className="bi bi-chat-dots me-2" aria-hidden="true" />
                {outOfStock ? 'Đăng ký nhận tin khi có hàng' : 'Đặt giữ hàng / Tư vấn ngay'}
              </button>
              <a
                href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}
                className="btn btn-outline-primary btn-lg fw-semibold"
              >
                <i className="bi bi-telephone me-2" aria-hidden="true" />
                {CONTACT.phone}
              </a>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${isCompared ? 'btn-dark' : 'btn-outline-secondary'}`}
                onClick={() => toggleCompare(product.id, product.name)}
              >
                <i className="bi bi-layout-split me-1" aria-hidden="true" />
                {isCompared ? 'Đã thêm so sánh' : 'So sánh sản phẩm'}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${isSaved ? 'btn-danger' : 'btn-outline-secondary'}`}
                onClick={() => toggleSavedProduct(product.id, product.name)}
              >
                <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'} me-1`} aria-hidden="true" />
                {isSaved ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCopyLink}>
                <i className="bi bi-share me-1" aria-hidden="true" />
                Chia sẻ
              </button>
            </div>
          </div>
        </div>

        {/* Tabs chi tiết: Mô tả | Thông số | Bảo hành | Đánh giá */}
        <section className="detail-tabs-card mt-5">
          <ul className="nav nav-pills detail-nav-pills mb-4" role="tablist">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'description' ? 'active' : ''}`}
                onClick={() => setActiveTab('description')}
              >
                Mô tả chi tiết
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'specs' ? 'active' : ''}`}
                onClick={() => setActiveTab('specs')}
              >
                Thông số kỹ thuật
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'warranty' ? 'active' : ''}`}
                onClick={() => setActiveTab('warranty')}
              >
                Bảo hành & Giao hàng
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Đánh giá ({reviews.length})
              </button>
            </li>
          </ul>

          {activeTab === 'description' && (
            <div className="detail-description">
              {toParagraphs(product.description).map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {activeTab === 'specs' && (
            product.specs ? (
              <div className="table-responsive">
                <table className="table table-striped align-middle mb-0 specs-table">
                  <tbody>
                    {Object.entries(product.specs).map(([k, v]) => (
                      <tr key={k}>
                        <th scope="row" style={{ width: '32%' }}>{k}</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-secondary mb-0">Thông số chi tiết đang được cập nhật từ nhà sản xuất.</p>
            )
          )}

          {activeTab === 'warranty' && (
            <div className="row g-3">
              <div className="col-md-6">
                <div className="p-3 rounded-3 border h-100">
                  <h3 className="h6 fw-bold mb-2">
                    <i className="bi bi-shield-check text-primary me-2" aria-hidden="true" />
                    Chính sách bảo hành
                  </h3>
                  <p className="small text-secondary mb-0">{product.warranty}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="p-3 rounded-3 border h-100">
                  <h3 className="h6 fw-bold mb-2">
                    <i className="bi bi-truck text-primary me-2" aria-hidden="true" />
                    Giao hàng & Đồng kiểm
                  </h3>
                  <p className="small text-secondary mb-0">
                    Miễn phí giao hỏa tốc 2 giờ nội thành cho đơn từ 500.000 ₫. Khách hàng được mở hộp kiểm tra ngoại
                    quan và số serial trước khi thanh toán.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="row g-4">
              <div className="col-lg-7">
                {reviews.length === 0 ? (
                  <p className="text-secondary">Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét sản phẩm này!</p>
                ) : (
                  <div className="d-grid gap-3">
                    {reviews.map((r) => (
                      <div key={r.id} className="review-item">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <strong>{r.author}</strong>
                          <span className="small text-secondary">{formatDate(r.date)}</span>
                        </div>
                        <div className="text-warning small mb-2">
                          {'★'.repeat(r.rating)}
                          {'☆'.repeat(5 - r.rating)}
                        </div>
                        <p className="mb-0 small text-secondary">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="col-lg-5">
                <form className="p-3 rounded-3 border" onSubmit={handleAddReview}>
                  <h3 className="h6 fw-bold mb-3">Viết đánh giá của bạn</h3>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold" htmlFor="rv-author">Họ tên</label>
                    <input
                      id="rv-author"
                      className="form-control form-control-sm"
                      required
                      placeholder="VD: Nguyễn Quang An"
                      value={reviewForm.author}
                      onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold" htmlFor="rv-rating">Mức đánh giá</label>
                    <select
                      id="rv-rating"
                      className="form-select form-select-sm"
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                    >
                      <option value={5}>5 sao — Rất hài lòng</option>
                      <option value={4}>4 sao — Hài lòng</option>
                      <option value={3}>3 sao — Bình thường</option>
                      <option value={2}>2 sao — Chưa tốt</option>
                      <option value={1}>1 sao — Không hài lòng</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold" htmlFor="rv-comment">Nhận xét</label>
                    <textarea
                      id="rv-comment"
                      className="form-control form-control-sm"
                      rows={3}
                      required
                      placeholder="Chia sẻ trải nghiệm thực tế của bạn..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm w-100 fw-semibold">
                    Gửi đánh giá
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>

        {/* Sản phẩm liên quan */}
        {relatedItems.length > 0 && (
          <section className="mt-5">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Cùng danh mục</span>
                <h2 className="section-title">Sản phẩm liên quan</h2>
              </div>
              <Link to={`/products?categoryId=${product.categoryId}`} className="section-link">
                Xem thêm <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
            <div className="row g-4">
              {relatedItems.map((p) => (
                <div className="col-6 col-lg-3" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Đã xem gần đây */}
        {recentItems.length > 0 && (
          <section className="mt-5">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Lịch sử duyệt</span>
                <h2 className="section-title">Sản phẩm bạn vừa xem</h2>
              </div>
            </div>
            <div className="row g-4">
              {recentItems.map((p) => (
                <div className="col-6 col-lg-3" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modal đặt giữ hàng / tư vấn */}
      {consultOpen && (
        <div
          className="custom-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consult-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConsultOpen(false)
          }}
        >
          <div className="custom-modal-card shadow-lg">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 id="consult-title" className="h5 fw-bold mb-1">Đăng ký tư vấn & Đặt giữ hàng</h2>
                <p className="small text-secondary mb-0">{product.name} — {formatPrice(product.price)}</p>
              </div>
              <button type="button" className="btn-close" aria-label="Đóng" onClick={() => setConsultOpen(false)} />
            </div>

            <form onSubmit={handleConsultSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="c-name">Họ và tên *</label>
                <input
                  id="c-name"
                  className="form-control"
                  required
                  placeholder="Nhập họ tên của bạn"
                  value={consultForm.name}
                  onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="c-phone">Số điện thoại *</label>
                <input
                  id="c-phone"
                  type="tel"
                  className="form-control"
                  required
                  placeholder="VD: 0912 345 678"
                  value={consultForm.phone}
                  onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                />
              </div>
              <div className="mb-4">
                <label className="form-label small fw-semibold" htmlFor="c-note">Ghi chú nhu cầu</label>
                <textarea
                  id="c-note"
                  rows={3}
                  className="form-control"
                  placeholder="VD: Muốn nhận máy tại showroom Tây Sơn hoặc tư vấn trả góp sinh viên..."
                  value={consultForm.note}
                  onChange={(e) => setConsultForm({ ...consultForm, note: e.target.value })}
                />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setConsultOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary fw-semibold">
                  Gửi yêu cầu ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
