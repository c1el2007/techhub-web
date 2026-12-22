import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import SafeImage from './SafeImage'

export default function ProductCard({ product, variant = 'grid' }) {
  const { savedProductIds, toggleSavedProduct, compareIds, toggleCompare, setQuickViewProduct } = useStore()
  const isSaved = savedProductIds.includes(product.id)
  const isCompared = compareIds.includes(product.id)
  const outOfStock = product.stock === 0
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0

  if (variant === 'list') {
    return (
      <article className="card product-card product-card-list">
        <div className="row g-0 align-items-center">
          <div className="col-sm-4 col-md-3 position-relative">
            <Link to={`/products/${product.id}`} className="product-thumb ratio ratio-4x3">
              <SafeImage src={product.imageUrl} alt={product.name} className="w-100 h-100" icon="bi-box-seam" />
            </Link>
            {discountPct > 0 && <span className="discount-pill">-{discountPct}%</span>}
          </div>

          <div className="col-sm-8 col-md-9">
            <div className="card-body d-flex flex-column flex-md-row justify-content-between gap-3">
              <div className="flex-grow-1">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  {product.categoryName && <span className="category-tag">{product.categoryName}</span>}
                  {product.badge && <span className="feature-tag">{product.badge}</span>}
                  <span className={`stock-pill ${outOfStock ? 'out' : 'in'}`}>
                    <i className={`bi ${outOfStock ? 'bi-x-circle' : 'bi-check-circle-fill'} me-1`} aria-hidden="true" />
                    {outOfStock ? 'Tạm hết hàng' : `Còn ${product.stock} sp`}
                  </span>
                </div>
                <h3 className="product-name h5 mb-2">
                  <Link to={`/products/${product.id}`}>{product.name}</Link>
                </h3>
                <p className="text-secondary small mb-2 line-clamp-2">{product.shortDesc || product.description}</p>
                <div className="d-flex align-items-center gap-2 small text-secondary">
                  <span className="rating-chip">
                    <i className="bi bi-star-fill text-warning me-1" aria-hidden="true" />
                    {product.rating.toFixed(1)}
                  </span>
                  <span>({product.reviewCount} đánh giá)</span>
                  <span>·</span>
                  <span>{product.brand}</span>
                </div>
              </div>

              <div className="d-flex flex-md-column align-items-center align-items-md-end justify-content-between gap-2 flex-shrink-0">
                <div className="text-md-end">
                  <div className="price fs-5">{formatPrice(product.price)}</div>
                  {product.originalPrice && (
                    <div className="price-old">{formatPrice(product.originalPrice)}</div>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className={`btn btn-sm ${isCompared ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => toggleCompare(product.id, product.name)}
                    title="So sánh sản phẩm"
                  >
                    <i className="bi bi-layout-split me-1" aria-hidden="true" />
                    {isCompared ? 'Đang so sánh' : 'So sánh'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${isSaved ? 'btn-danger' : 'btn-outline-secondary'}`}
                    onClick={() => toggleSavedProduct(product.id, product.name)}
                    aria-label="Lưu sản phẩm"
                  >
                    <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
                  </button>
                  <Link to={`/products/${product.id}`} className="btn btn-sm btn-primary">
                    Chi tiết
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="card product-card h-100">
      <div className="position-relative product-media">
        <Link to={`/products/${product.id}`} className="product-thumb ratio ratio-4x3" tabIndex={-1}>
          <SafeImage src={product.imageUrl} alt={product.name} className="w-100 h-100" icon="bi-box-seam" />
        </Link>

        {/* Nhãn góc trái: giảm giá / nổi bật / hết hàng */}
        <div className="product-badges">
          {outOfStock ? (
            <span className="status-pill status-pill-dark">Hết hàng</span>
          ) : discountPct > 0 ? (
            <span className="discount-pill">-{discountPct}%</span>
          ) : product.badge ? (
            <span className="status-pill status-pill-primary">{product.badge}</span>
          ) : null}
        </div>

        {/* Nút thao tác nhanh góc phải */}
        <div className="product-quick-actions">
          <button
            type="button"
            className={`card-icon-btn ${isSaved ? 'active-heart' : ''}`}
            aria-label={isSaved ? 'Bỏ lưu sản phẩm' : 'Lưu sản phẩm'}
            title={isSaved ? 'Bỏ lưu' : 'Lưu yêu thích'}
            onClick={() => toggleSavedProduct(product.id, product.name)}
          >
            <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`card-icon-btn ${isCompared ? 'active-compare' : ''}`}
            aria-label="Thêm vào so sánh"
            title={isCompared ? 'Đang trong bảng so sánh' : 'So sánh thông số'}
            onClick={() => toggleCompare(product.id, product.name)}
          >
            <i className="bi bi-layout-split" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="card-icon-btn"
            aria-label="Xem nhanh"
            title="Xem nhanh sản phẩm"
            onClick={() => setQuickViewProduct(product)}
          >
            <i className="bi bi-eye" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          {product.categoryName ? <span className="category-tag">{product.categoryName}</span> : <span />}
          <span className="rating-mini">
            <i className="bi bi-star-fill text-warning me-1" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="product-name h6 mb-2">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        {product.shortDesc && (
          <p className="product-excerpt small text-secondary line-clamp-2 mb-3">{product.shortDesc}</p>
        )}

        <div className="mt-auto pt-2 border-top product-footer-row d-flex align-items-end justify-content-between gap-2">
          <div>
            <p className="price mb-0">{formatPrice(product.price)}</p>
            {product.originalPrice && <span className="price-old">{formatPrice(product.originalPrice)}</span>}
          </div>
          <Link to={`/products/${product.id}`} className="btn btn-sm btn-soft-primary fw-semibold">
            Xem <i className="bi bi-arrow-right-short" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="card product-card h-100" aria-hidden="true">
      <div className="ratio ratio-4x3 placeholder-glow">
        <span className="placeholder w-100 h-100" />
      </div>
      <div className="card-body placeholder-glow">
        <span className="placeholder col-4 mb-2 rounded-pill" />
        <span className="placeholder col-11 mb-2 rounded" />
        <span className="placeholder col-8 mb-3 rounded" />
        <span className="placeholder col-5 rounded" />
      </div>
    </div>
  )
}
