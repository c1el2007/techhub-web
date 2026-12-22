import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import SafeImage from './SafeImage'

export default function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    savedProductIds,
    toggleSavedProduct,
    compareIds,
    toggleCompare,
  } = useStore()

  useEffect(() => {
    if (!product) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setQuickViewProduct(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [product, setQuickViewProduct])

  if (!product) return null

  const isSaved = savedProductIds.includes(product.id)
  const isCompared = compareIds.includes(product.id)
  const outOfStock = product.stock === 0

  return (
    <div
      className="custom-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setQuickViewProduct(null)
      }}
    >
      <div className="custom-modal-card custom-modal-lg shadow-lg">
        <button
          type="button"
          className="btn-close modal-close-corner"
          aria-label="Đóng xem nhanh"
          onClick={() => setQuickViewProduct(null)}
        />

        <div className="row g-4 align-items-center">
          <div className="col-md-6">
            <div className="detail-image ratio ratio-4x3">
              <SafeImage src={product.imageUrl} alt={product.name} className="w-100 h-100" icon="bi-box-seam" />
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              {product.categoryName && <span className="category-tag">{product.categoryName}</span>}
              <span className={`stock-pill ${outOfStock ? 'out' : 'in'}`}>
                {outOfStock ? 'Tạm hết hàng' : `Còn ${product.stock} sản phẩm`}
              </span>
            </div>

            <h2 id="quick-view-title" className="h4 fw-bold mb-2">{product.name}</h2>

            <div className="d-flex align-items-baseline gap-2 mb-3">
              <span className="price fs-4">{formatPrice(product.price)}</span>
              {product.originalPrice && <span className="price-old">{formatPrice(product.originalPrice)}</span>}
            </div>

            <p className="text-secondary small mb-3">{product.shortDesc || product.description}</p>

            {product.highlights?.length > 0 && (
              <ul className="list-unstyled small mb-4 quick-highlights">
                {product.highlights.slice(0, 3).map((hl) => (
                  <li key={hl} className="mb-1">
                    <i className="bi bi-check2-circle text-primary me-2" aria-hidden="true" />
                    {hl}
                  </li>
                ))}
              </ul>
            )}

            <div className="d-flex flex-wrap gap-2">
              <Link
                to={`/products/${product.id}`}
                className="btn btn-primary flex-grow-1"
                onClick={() => setQuickViewProduct(null)}
              >
                Xem chi tiết đầy đủ
              </Link>
              <button
                type="button"
                className={`btn ${isCompared ? 'btn-dark' : 'btn-outline-secondary'}`}
                onClick={() => toggleCompare(product.id, product.name)}
                title="So sánh"
              >
                <i className="bi bi-layout-split" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`btn ${isSaved ? 'btn-danger' : 'btn-outline-secondary'}`}
                onClick={() => toggleSavedProduct(product.id, product.name)}
                title="Lưu yêu thích"
              >
                <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
