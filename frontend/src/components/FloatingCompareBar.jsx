import { Link, useLocation } from 'react-router-dom'
import productApi from '../api/productApi'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import SafeImage from './SafeImage'

export default function FloatingCompareBar() {
  const { compareIds, toggleCompare, clearCompare } = useStore()
  const { pathname } = useLocation()

  const { data } = useFetch(
    () => Promise.all(compareIds.map((id) => productApi.getById(id).catch(() => null))).then((r) => r.filter(Boolean)),
    [compareIds],
    { enabled: compareIds.length > 0 && pathname !== '/compare' },
  )

  if (compareIds.length === 0 || pathname === '/compare') return null

  const items = data ?? []

  return (
    <div className="compare-float-bar shadow-lg" role="region" aria-label="Thanh so sánh sản phẩm">
      <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3 py-2">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="small fw-bold text-nowrap me-1">
            <i className="bi bi-layout-split text-primary me-1" aria-hidden="true" />
            So sánh ({compareIds.length}/3):
          </span>
          {items.map((item) => (
            <span key={item.id} className="compare-chip">
              <span className="compare-chip-img">
                <SafeImage src={item.imageUrl} alt={item.name} className="w-100 h-100" icon="bi-box-seam" />
              </span>
              <span className="compare-chip-name">{item.name}</span>
              <button
                type="button"
                className="compare-chip-remove"
                aria-label={`Bỏ ${item.name}`}
                onClick={() => toggleCompare(item.id, item.name)}
              >
                <i className="bi bi-x" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>

        <div className="d-flex align-items-center gap-2 ms-auto">
          <button type="button" className="btn btn-sm btn-link text-secondary text-decoration-none" onClick={clearCompare}>
            Xóa hết
          </button>
          <Link to="/compare" className="btn btn-sm btn-primary fw-semibold">
            So sánh ngay <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
