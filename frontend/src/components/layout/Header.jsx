import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import productApi from '../../api/productApi'
import { CONTACT, SITE_NAME } from '../../config'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'
import SafeImage from '../SafeImage'

const menu = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/products', label: 'Sản phẩm' },
  { to: '/news', label: 'Tin tức' },
  { to: '/compare', label: 'So sánh' },
  { to: '/contact', label: 'Giới thiệu & Liên hệ' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggest, setShowSuggest] = useState(false)
  const searchBoxRef = useRef(null)
  const navigate = useNavigate()

  const { theme, toggleTheme, savedProductIds, savedNewsIds, compareIds, setAdvisorOpen } = useStore()
  const totalSaved = savedProductIds.length + savedNewsIds.length

  const close = () => {
    setOpen(false)
    setShowSuggest(false)
  }

  // Gợi ý tìm kiếm tức thì khi người dùng gõ từ khóa
  useEffect(() => {
    const q = keyword.trim()
    if (q.length < 2) return undefined
    let active = true
    const timer = setTimeout(() => {
      productApi
        .getAll({ search: q, limit: 4 })
        .then((res) => {
          if (active) setSuggestions(res.items ?? [])
        })
        .catch(() => {
          if (active) setSuggestions([])
        })
    }, 180)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [keyword])

  const visibleSuggestions = keyword.trim().length >= 2 ? suggestions : []

  // Đóng dropdown gợi ý khi bấm ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggest(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = keyword.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
    setShowSuggest(false)
    setOpen(false)
  }

  return (
    <>
      {/* Thanh thông báo ưu đãi đầu trang */}
      <div className="announcement-bar d-none d-md-block">
        <div className="container d-flex align-items-center justify-content-between py-1 small">
          <div className="d-flex align-items-center gap-3">
            <span>
              <i className="bi bi-truck me-1" aria-hidden="true" />
              Miễn phí giao hỏa tốc 2 giờ nội thành đơn từ 500.000 ₫
            </span>
            <span className="opacity-50">|</span>
            <span>
              <i className="bi bi-shield-check me-1" aria-hidden="true" />
              Đổi mới 1-đổi-1 trong 30 ngày
            </span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="announcement-link">
              <i className="bi bi-telephone me-1" aria-hidden="true" />
              Hotline: {CONTACT.phone}
            </a>
            <Link to="/admin" className="announcement-link">
              <i className="bi bi-speedometer2 me-1" aria-hidden="true" />
              Trang quản trị
            </Link>
          </div>
        </div>
      </div>

      <header className="site-header sticky-top">
        <nav className="navbar navbar-expand-lg" aria-label="Menu chính">
          <div className="container">
            <Link to="/" className="navbar-brand d-flex align-items-center gap-2 me-lg-4" onClick={close}>
              <span className="brand-logo">
                <i className="bi bi-cpu-fill" aria-hidden="true" />
              </span>
              <span className="d-flex flex-column lh-1">
                <span className="brand-name">{SITE_NAME}</span>
                <span className="brand-sub d-none d-sm-block">Tech Store & News</span>
              </span>
            </Link>

            {/* Các nút tiện ích trên di động */}
            <div className="d-flex align-items-center gap-1 d-lg-none">
              <button
                type="button"
                className="icon-action-btn"
                aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                onClick={toggleTheme}
              >
                <i className={`bi ${theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-stars-fill'}`} aria-hidden="true" />
              </button>
              <Link to="/saved" className="icon-action-btn position-relative" aria-label="Danh sách đã lưu" onClick={close}>
                <i className="bi bi-heart" aria-hidden="true" />
                {totalSaved > 0 && <span className="action-badge">{totalSaved}</span>}
              </Link>
              <button
                className="navbar-toggler ms-1"
                type="button"
                aria-controls="main-menu"
                aria-expanded={open}
                aria-label="Mở menu"
                onClick={() => setOpen(!open)}
              >
                <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} fs-4`} aria-hidden="true" />
              </button>
            </div>

            <div id="main-menu" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
              <ul className="navbar-nav me-lg-auto mb-3 mb-lg-0 gap-lg-1">
                {menu.map((item) => (
                  <li className="nav-item" key={item.to}>
                    <NavLink to={item.to} end={item.end} className="nav-link" onClick={close}>
                      {item.label}
                      {item.to === '/compare' && compareIds.length > 0 && (
                        <span className="badge rounded-pill text-bg-primary ms-1">{compareIds.length}</span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* Tìm kiếm có gợi ý trực tiếp */}
              <div className="header-search-wrap position-relative mb-3 mb-lg-0 me-lg-2" ref={searchBoxRef}>
                <form className="header-search d-flex" role="search" onSubmit={handleSearch}>
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Tìm laptop, điện thoại, tai nghe..."
                    aria-label="Tìm sản phẩm"
                    value={keyword}
                    onFocus={() => setShowSuggest(true)}
                    onChange={(e) => {
                      setKeyword(e.target.value)
                      setShowSuggest(true)
                    }}
                  />
                  <button className="btn btn-primary" type="submit" aria-label="Tìm kiếm">
                    <i className="bi bi-search" aria-hidden="true" />
                  </button>
                </form>

                {showSuggest && keyword.trim().length >= 2 && (
                  <div className="search-suggest shadow-lg">
                    {visibleSuggestions.length === 0 ? (
                      <div className="p-3 small text-secondary text-center">
                        Nhấn Enter để tìm “<strong>{keyword.trim()}</strong>”
                      </div>
                    ) : (
                      <>
                        {visibleSuggestions.map((p) => (
                          <Link
                            key={p.id}
                            to={`/products/${p.id}`}
                            className="search-suggest-item"
                            onClick={() => {
                              setShowSuggest(false)
                              setKeyword('')
                              close()
                            }}
                          >
                            <span className="suggest-thumb">
                              <SafeImage src={p.imageUrl} alt={p.name} className="w-100 h-100" icon="bi-box-seam" />
                            </span>
                            <span className="min-w-0 flex-grow-1">
                              <span className="d-block fw-semibold text-truncate suggest-name">{p.name}</span>
                              <span className="small text-secondary">{p.categoryName}</span>
                            </span>
                            <span className="suggest-price text-nowrap">{formatPrice(p.price)}</span>
                          </Link>
                        ))}
                        <button
                          type="button"
                          className="btn btn-link btn-sm w-100 text-decoration-none py-2 border-top"
                          onClick={handleSearch}
                        >
                          Xem tất cả kết quả cho “{keyword.trim()}”
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Tiện ích bên phải trên Desktop */}
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-soft-primary btn-sm d-flex align-items-center gap-1 fw-semibold text-nowrap"
                  onClick={() => {
                    setAdvisorOpen(true)
                    close()
                  }}
                >
                  <i className="bi bi-stars" aria-hidden="true" />
                  <span>Gợi ý máy</span>
                </button>

                <Link
                  to="/saved"
                  className="icon-action-btn position-relative d-none d-lg-inline-flex"
                  title="Đã lưu"
                  aria-label="Danh sách đã lưu"
                  onClick={close}
                >
                  <i className="bi bi-heart" aria-hidden="true" />
                  {totalSaved > 0 && <span className="action-badge">{totalSaved}</span>}
                </Link>

                <button
                  type="button"
                  className="icon-action-btn d-none d-lg-inline-flex"
                  title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
                  aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                  onClick={toggleTheme}
                >
                  <i className={`bi ${theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-stars-fill'}`} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  )
}
