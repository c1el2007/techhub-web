import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Col, Container, Row } from 'reactstrap'
import 'remixicon/fonts/remixicon.css'
import './admin.css'
import { SESSION_EXPIRED, clearSession, getSession, saveSession } from '../auth/session'
import { useStore } from '../context/StoreContext'
import usePageTitle from '../hooks/usePageTitle'
import SideBar from './components/SideBar'
import Categories from './pages/Categories'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import News from './pages/News'
import Products from './pages/Products'
import Users from './pages/Users'

export default function AdminApp() {
  usePageTitle('Quản trị TechHub')
  const { theme, notify } = useStore()
  const [session, setSession] = useState(getSession)

  // Giữ giao diện Admin ở chế độ sáng ổn định (kể cả portaled Modal), tự khôi phục theme người dùng khi thoát /admin
  useEffect(() => {
    document.documentElement.dataset.bsTheme = 'light'
    return () => {
      document.documentElement.dataset.bsTheme = theme
    }
  }, [theme])

  useEffect(() => {
    const onExpired = () => {
      setSession(null)
      notify('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'warning')
    }
    window.addEventListener(SESSION_EXPIRED, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired)
  }, [notify])

  const handleLogin = (next) => {
    saveSession(next)
    setSession(next)
    notify(`Xin chào ${next.user.fullName || next.user.full_name || next.user.username}!`, 'success')
  }

  const handleLogout = () => {
    clearSession()
    setSession(null)
    notify('Đã đăng xuất khỏi trang quản trị.', 'info')
  }

  if (!session) {
    return (
      <div className="admin" data-bs-theme="light">
        <Login onLogin={handleLogin} />
      </div>
    )
  }

  const { user } = session
  return (
    <div className="admin" data-bs-theme="light">
      <Container fluid>
        <Row>
          <SideBar user={user} onLogout={handleLogout} />
          <Col lg="9" xl="10" className="content">
            <Routes>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard isAdmin={user.role === 'admin'} />} />
              <Route path="products" element={<Products />} />
              <Route path="news" element={<News />} />
              <Route path="categories" element={<Categories />} />
              {user.role === 'admin' && <Route path="users" element={<Users currentUserId={user.id} />} />}
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Routes>
          </Col>
        </Row>
      </Container>
    </div>
  )
}
