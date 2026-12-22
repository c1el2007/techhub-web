import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import ScrollToTop from './components/ScrollToTop'
import { StoreProvider } from './context/StoreContext'
import AboutContactPage from './pages/AboutContactPage'
import AdminPage from './pages/admin/AdminPage'
import ComparePage from './pages/ComparePage'
import HomePage from './pages/HomePage'
import NewsDetailPage from './pages/NewsDetailPage'
import NewsListPage from './pages/NewsListPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductListPage from './pages/ProductListPage'
import SavedPage from './pages/SavedPage'

const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Các trang giao diện người dùng (dùng chung Header + Footer + Tiện ích) */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/contact" element={<AboutContactPage />} />
            <Route path="/about" element={<AboutContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Route dành riêng cho trang quản trị (Chương 4) */}
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </Router>
    </StoreProvider>
  )
}
