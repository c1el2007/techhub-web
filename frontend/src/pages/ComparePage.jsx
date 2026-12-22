import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import productApi from '../api/productApi'
import PageHeader from '../components/PageHeader'
import SafeImage from '../components/SafeImage'
import { EmptyState, Loading } from '../components/StatusMessages'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'
import { formatPrice } from '../utils/format'

export default function ComparePage() {
  usePageTitle('So sánh sản phẩm')
  const { compareIds, toggleCompare, clearCompare } = useStore()
  const [onlyDiff, setOnlyDiff] = useState(false)

  const { data: catalogData } = useFetch(() => productApi.getAll({ limit: 50 }), [])
  const catalog = catalogData?.items ?? []

  const { data: selectedData, loading: loadingSelected } = useFetch(
    () => Promise.all(compareIds.map((id) => productApi.getById(id).catch(() => null))).then((l) => l.filter(Boolean)),
    [compareIds],
    { enabled: compareIds.length > 0 },
  )
  const selectedProducts = useMemo(() => (compareIds.length > 0 ? selectedData ?? [] : []), [compareIds.length, selectedData])

  const allSpecKeys = useMemo(() => {
    const keys = new Set()
    selectedProducts.forEach((p) => {
      if (p.specs) Object.keys(p.specs).forEach((k) => keys.add(k))
    })
    return Array.from(keys)
  }, [selectedProducts])

  const visibleSpecKeys = useMemo(() => {
    if (!onlyDiff || selectedProducts.length < 2) return allSpecKeys
    return allSpecKeys.filter((k) => {
      const vals = selectedProducts.map((p) => p.specs?.[k] ?? '—')
      return new Set(vals).size > 1
    })
  }, [allSpecKeys, onlyDiff, selectedProducts])

  const lowestPrice = selectedProducts.length > 0 ? Math.min(...selectedProducts.map((p) => p.price)) : null
  const availableToAdd = catalog.filter((p) => !compareIds.includes(p.id))

  return (
    <>
      <PageHeader
        title="So sánh thiết bị"
        subtitle="Đặt tối đa 3 sản phẩm cạnh nhau để đối chiếu giá bán, tồn kho và từng thông số kỹ thuật"
        breadcrumbs={[{ label: 'So sánh' }]}
        actions={
          compareIds.length > 0 && (
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={clearCompare}>
              <i className="bi bi-trash me-1" aria-hidden="true" />
              Xóa bảng so sánh
            </button>
          )
        }
      />

      <div className="container mt-4">
        {/* Thanh thêm nhanh sản phẩm vào bảng so sánh */}
        {compareIds.length < 3 && availableToAdd.length > 0 && (
          <div className="filter-panel mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-plus-circle-fill text-primary fs-5" aria-hidden="true" />
              <span className="fw-semibold">Thêm nhanh sản phẩm để so sánh ({compareIds.length}/3):</span>
            </div>
            <select
              className="form-select"
              style={{ maxWidth: 360 }}
              aria-label="Chọn sản phẩm thêm vào so sánh"
              value=""
              onChange={(e) => {
                const chosen = availableToAdd.find((p) => String(p.id) === e.target.value)
                if (chosen) toggleCompare(chosen.id, chosen.name)
              }}
            >
              <option value="">-- Chọn sản phẩm từ danh mục --</option>
              {availableToAdd.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatPrice(p.price)}
                </option>
              ))}
            </select>
          </div>
        )}

        {loadingSelected ? (
          <Loading text="Đang tải thông số so sánh..." />
        ) : selectedProducts.length === 0 ? (
          <EmptyState
            icon="bi-layout-split"
            title="Chưa có sản phẩm nào trong bảng so sánh"
            text="Hãy chọn sản phẩm từ menu phía trên hoặc bấm biểu tượng so sánh trên các thẻ sản phẩm."
          >
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Link to="/products" className="btn btn-primary">Khám phá sản phẩm</Link>
              {catalog.length >= 2 && (
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => {
                    toggleCompare(catalog[0].id, catalog[0].name)
                    toggleCompare(catalog[1].id, catalog[1].name)
                  }}
                >
                  Thử so sánh 2 mẫu nổi bật
                </button>
              )}
            </div>
          </EmptyState>
        ) : (
          <>
            {selectedProducts.length >= 2 && (
              <div className="d-flex justify-content-end mb-3">
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="onlyDiffSwitch"
                    checked={onlyDiff}
                    onChange={(e) => setOnlyDiff(e.target.checked)}
                  />
                  <label className="form-check-label small fw-semibold" htmlFor="onlyDiffSwitch">
                    Chỉ hiển thị thông số khác nhau
                  </label>
                </div>
              </div>
            )}

            <div className="table-responsive compare-table-wrap">
              <table className="table compare-table align-middle mb-0">
                <thead>
                  <tr>
                    <th style={{ width: '22%', minWidth: 160 }}>Tiêu chí</th>
                    {selectedProducts.map((p) => (
                      <th key={p.id} style={{ minWidth: 230 }}>
                        <div className="compare-col-head">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary compare-remove-btn"
                            aria-label={`Xóa ${p.name}`}
                            onClick={() => toggleCompare(p.id, p.name)}
                          >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                          </button>
                          <Link to={`/products/${p.id}`} className="ratio ratio-4x3 rounded-3 overflow-hidden d-block mb-2 bg-light">
                            <SafeImage src={p.imageUrl} alt={p.name} className="w-100 h-100" icon="bi-box-seam" />
                          </Link>
                          <span className="category-tag mb-1">{p.categoryName}</span>
                          <Link to={`/products/${p.id}`} className="d-block fw-bold text-decoration-none compare-title mb-1">
                            {p.name}
                          </Link>
                          <div className="price">{formatPrice(p.price)}</div>
                          {p.price === lowestPrice && selectedProducts.length > 1 && (
                            <span className="badge rounded-pill text-bg-success mt-1">Giá tốt nhất</span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Thương hiệu</th>
                    {selectedProducts.map((p) => (
                      <td key={p.id}>{p.brand}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>Đánh giá</th>
                    {selectedProducts.map((p) => (
                      <td key={p.id}>
                        <i className="bi bi-star-fill text-warning me-1" aria-hidden="true" />
                        <strong>{p.rating.toFixed(1)}</strong> ({p.reviewCount} lượt)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>Tình trạng kho</th>
                    {selectedProducts.map((p) => (
                      <td key={p.id}>
                        <span className={`stock-pill ${p.stock === 0 ? 'out' : 'in'}`}>
                          {p.stock === 0 ? 'Tạm hết hàng' : `Còn ${p.stock} sản phẩm`}
                        </span>
                      </td>
                    ))}
                  </tr>
                  {visibleSpecKeys.map((specKey) => (
                    <tr key={specKey}>
                      <th>{specKey}</th>
                      {selectedProducts.map((p) => (
                        <td key={p.id}>{p.specs?.[specKey] ?? <span className="text-secondary">—</span>}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th>Bảo hành</th>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="small">{p.warranty}</td>
                    ))}
                  </tr>
                  <tr>
                    <th />
                    {selectedProducts.map((p) => (
                      <td key={p.id}>
                        <Link to={`/products/${p.id}`} className="btn btn-primary btn-sm w-100 fw-semibold">
                          Xem chi tiết
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  )
}
