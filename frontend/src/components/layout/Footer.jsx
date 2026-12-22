import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONTACT, SITE_NAME, TEAM_INFO } from '../../config'
import { useStore } from '../../context/StoreContext'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const [email, setEmail] = useState('')
  const { notify } = useStore()

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    notify(`Đã đăng ký nhận bản tin công nghệ cho ${email.trim()}`, 'success')
    setEmail('')
  }

  return (
    <footer className="site-footer mt-5">
      <div className="container py-5">
        <div className="row g-4 g-lg-5">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="brand-logo">
                <i className="bi bi-cpu-fill" aria-hidden="true" />
              </span>
              <span className="brand-name text-white">{SITE_NAME}</span>
            </div>
            <p className="footer-text mb-3">
              Hệ thống giới thiệu thiết bị công nghệ chính hãng, công cụ so sánh thông số trực quan và chuyên trang tin
              tức, đánh giá sản phẩm cập nhật hằng ngày.
            </p>
            <div className="footer-project-badge">
              <i className="bi bi-mortarboard-fill me-2 text-info" aria-hidden="true" />
              <span>{TEAM_INFO.topic}</span>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h2 className="footer-title">Khám phá</h2>
            <ul className="list-unstyled footer-links mb-0">
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/products">Sản phẩm</Link></li>
              <li><Link to="/news">Tin tức</Link></li>
              <li><Link to="/compare">So sánh thiết bị</Link></li>
              <li><Link to="/saved">Đã lưu</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h2 className="footer-title">Danh mục</h2>
            <ul className="list-unstyled footer-links mb-0">
              <li><Link to="/products?categoryId=1">Điện thoại & Tablet</Link></li>
              <li><Link to="/products?categoryId=2">Laptop</Link></li>
              <li><Link to="/products?categoryId=3">Âm thanh</Link></li>
              <li><Link to="/products?categoryId=4">Phụ kiện</Link></li>
              <li><Link to="/products?categoryId=5">Thiết bị thông minh</Link></li>
            </ul>
          </div>

          <div className="col-md-4 col-lg-4">
            <h2 className="footer-title">Liên hệ & Bản tin</h2>
            <ul className="list-unstyled footer-text small mb-3">
              <li className="mb-2">
                <i className="bi bi-geo-alt me-2 text-info" aria-hidden="true" />
                {CONTACT.address}
              </li>
              <li className="mb-2">
                <i className="bi bi-telephone me-2 text-info" aria-hidden="true" />
                Hotline: {CONTACT.phone} ({CONTACT.hotlineDisplay})
              </li>
              <li className="mb-2">
                <i className="bi bi-envelope me-2 text-info" aria-hidden="true" />
                {CONTACT.email}
              </li>
              <li>
                <i className="bi bi-clock me-2 text-info" aria-hidden="true" />
                {CONTACT.hours}
              </li>
            </ul>

            <form className="d-flex gap-2" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                className="form-control form-control-sm footer-input"
                placeholder="Email nhận tin ưu đãi..."
                aria-label="Email nhận bản tin"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm text-nowrap">
                Đăng ký
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container py-3 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 small">
          <span>
            © {YEAR} {SITE_NAME} · Phụ trách Frontend: <strong className="text-white">{TEAM_INFO.frontendAuthor}</strong>
          </span>
          <div className="d-flex align-items-center gap-3">
            <Link to="/contact" className="footer-bottom-link">Giới thiệu & Liên hệ</Link>
            <Link to="/admin" className="footer-bottom-link">Cổng Quản trị</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
