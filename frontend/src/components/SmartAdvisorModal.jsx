import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import productApi from '../api/productApi'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import SafeImage from './SafeImage'

const GOALS = [
  { id: 'hoc-tap', label: 'Học tập & Sinh viên', icon: 'bi-mortarboard', tags: ['sinh-vien', 'hoc-tap', 'van-phong', 'gia-tot'] },
  { id: 'lap-trinh', label: 'Lập trình & Đồ họa', icon: 'bi-code-slash', tags: ['lap-trinh', 'thiet-ke', 'do-hoa', 'cao-cap'] },
  { id: 'giai-tri', label: 'Âm thanh & Giải trí', icon: 'bi-headphones', tags: ['am-thanh', 'chong-on', 'giai-tri', 'di-dong'] },
  { id: 'nang-cap', label: 'Phụ kiện & Sức khỏe', icon: 'bi-smartwatch', tags: ['phu-kien', 'suc-khoe', 'nha-thong-minh', 'the-thao'] },
]

const BUDGETS = [
  { id: 'all', label: 'Mọi mức giá', min: 0, max: Infinity },
  { id: 'under-5', label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { id: '5-20', label: '5 – 20 triệu', min: 5000000, max: 20000000 },
  { id: 'over-20', label: 'Trên 20 triệu', min: 20000000, max: Infinity },
]

const PRIORITIES = [
  { id: 'balanced', label: 'Cân bằng hiệu năng / giá' },
  { id: 'portability', label: 'Gọn nhẹ, pin lâu' },
  { id: 'premium', label: 'Cao cấp, trải nghiệm hàng đầu' },
]

export default function SmartAdvisorModal() {
  const { advisorOpen, setAdvisorOpen } = useStore()
  const [goal, setGoal] = useState('hoc-tap')
  const [budget, setBudget] = useState('all')
  const [priority, setPriority] = useState('balanced')
  const [catalog, setCatalog] = useState([])

  useEffect(() => {
    if (!advisorOpen || catalog.length > 0) return
    productApi
      .getAll({ limit: 50 })
      .then((res) => setCatalog(res.items ?? []))
      .catch(() => {})
  }, [advisorOpen, catalog.length])

  useEffect(() => {
    if (!advisorOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setAdvisorOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [advisorOpen, setAdvisorOpen])

  const recommendations = useMemo(() => {
    const goalObj = GOALS.find((g) => g.id === goal) ?? GOALS[0]
    const budgetObj = BUDGETS.find((b) => b.id === budget) ?? BUDGETS[0]

    return catalog
      .filter((p) => p.stock > 0)
      .map((p) => {
        let score = 55
        const productTags = p.tags ?? []
        const matchedTags = goalObj.tags.filter((t) => productTags.includes(t))
        score += matchedTags.length * 14

        const inBudget = p.price >= budgetObj.min && p.price <= budgetObj.max
        if (inBudget) score += 16
        else score -= 22

        if (priority === 'portability' && (productTags.includes('mong-nhe') || productTags.includes('pin-trau') || productTags.includes('nho-gon'))) {
          score += 12
        }
        if (priority === 'premium' && (productTags.includes('flagship') || productTags.includes('cao-cap') || p.price >= 20000000)) {
          score += 12
        }
        if (priority === 'balanced' && (productTags.includes('gia-tot') || p.originalPrice)) {
          score += 10
        }
        score += Math.round((p.rating - 4.5) * 10)
        return { product: p, score: Math.min(99, Math.max(42, score)), inBudget }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
  }, [catalog, goal, budget, priority])

  if (!advisorOpen) return null

  return (
    <div
      className="custom-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="advisor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAdvisorOpen(false)
      }}
    >
      <div className="custom-modal-card custom-modal-lg shadow-lg">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div>
            <span className="badge rounded-pill text-bg-primary mb-2">
              <i className="bi bi-stars me-1" aria-hidden="true" />
              Trợ lý gợi ý thông minh
            </span>
            <h2 id="advisor-title" className="h4 fw-bold mb-1">Tìm thiết bị phù hợp trong 10 giây</h2>
            <p className="small text-secondary mb-0">
              Chọn nhu cầu và ngân sách — hệ thống tự động chấm điểm tương thích theo thông số & danh mục.
            </p>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Đóng trợ lý"
            onClick={() => setAdvisorOpen(false)}
          />
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12">
            <label className="form-label small fw-semibold text-uppercase text-secondary">1. Nhu cầu chính</label>
            <div className="row g-2">
              {GOALS.map((g) => (
                <div className="col-6 col-md-3" key={g.id}>
                  <button
                    type="button"
                    className={`advisor-choice w-100 ${goal === g.id ? 'active' : ''}`}
                    onClick={() => setGoal(g.id)}
                  >
                    <i className={`bi ${g.icon} fs-5 mb-1 d-block`} aria-hidden="true" />
                    <span className="small fw-semibold">{g.label}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-uppercase text-secondary">2. Ngân sách dự kiến</label>
            <div className="d-flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`btn btn-sm ${budget === b.id ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setBudget(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-uppercase text-secondary">3. Tiêu chí ưu tiên</label>
            <div className="d-flex flex-wrap gap-2">
              {PRIORITIES.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  className={`btn btn-sm ${priority === pr.id ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setPriority(pr.id)}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-top pt-3">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h3 className="h6 fw-bold mb-0">Top 3 gợi ý phù hợp nhất</h3>
            <span className="small text-secondary">Chỉ đề xuất sản phẩm đang còn hàng</span>
          </div>

          <div className="row g-3">
            {recommendations.map(({ product, score }) => (
              <div className="col-md-4" key={product.id}>
                <Link
                  to={`/products/${product.id}`}
                  className="advisor-result-card text-decoration-none d-flex flex-column h-100"
                  onClick={() => setAdvisorOpen(false)}
                >
                  <div className="position-relative ratio ratio-4x3 rounded-3 overflow-hidden mb-2 bg-light">
                    <SafeImage src={product.imageUrl} alt={product.name} className="w-100 h-100" icon="bi-box-seam" />
                    <span className="match-badge">{score}% phù hợp</span>
                  </div>
                  <span className="small text-primary fw-semibold">{product.categoryName}</span>
                  <strong className="advisor-prod-name mb-1">{product.name}</strong>
                  <span className="price small mt-auto">{formatPrice(product.price)}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
