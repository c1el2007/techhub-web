import { Link, NavLink } from 'react-router-dom'
import { Col } from 'reactstrap'

const navLinks = [
  { path: '/admin/dashboard', display: 'Tổng quan', icon: 'ri-dashboard-line' },
  { path: '/admin/products', display: 'Sản phẩm', icon: 'ri-shopping-bag-3-line' },
  { path: '/admin/news', display: 'Tin tức', icon: 'ri-article-line' },
  { path: '/admin/categories', display: 'Danh mục', icon: 'ri-folder-3-line' },
  { path: '/admin/users', display: 'Người dùng', icon: 'ri-group-line' },
]

export default function SideBar({ user, onLogout }) {
  return (
    <Col lg="3" xl="2" className="sidebar">
      <Link to="/admin/dashboard" className="logo">
        <span>T</span> TechHub
      </Link>

      <ul className="menu">
        {navLinks
          .filter((link) => link.path !== '/admin/users' || user.role === 'admin')
          .map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) => (isActive ? 'nav__link active__link' : 'nav__link')}
              >
                <i className={link.icon} aria-hidden="true" /> {link.display}
              </NavLink>
            </li>
          ))}
      </ul>

      <Link to="/" className="sidebar__storefront">
        <i className="ri-store-2-line" aria-hidden="true" />
        <span>Về trang bán hàng</span>
      </Link>

      <div className="sidebar__user">
        <i className="ri-user-3-line" aria-hidden="true" />
        <span className="text-truncate">{user.full_name || user.fullName}</span>
        <button type="button" onClick={onLogout} title="Đăng xuất" aria-label="Đăng xuất">
          <i className="ri-logout-box-r-line" aria-hidden="true" />
        </button>
      </div>
    </Col>
  )
}
