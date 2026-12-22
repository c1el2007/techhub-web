import { Link } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import categoryApi from '../../api/categoryApi'
import newsApi from '../../api/newsApi'
import productApi from '../../api/productApi'
import { ADMIN_URL, API_BASE_URL, USE_MOCK } from '../../config'
import useFetch from '../../hooks/useFetch'
import usePageTitle from '../../hooks/usePageTitle'

/**
 * Cổng kết nối sang module Quản trị (Chương 4 — phụ trách: Đàm Văn Thanh).
 * Hiển thị trạng thái kết nối API thực tế qua Axios và hợp đồng endpoint dùng chung giữa Frontend & Admin.
 */
export default function AdminPage() {
  usePageTitle('Cổng quản trị (Admin Gateway)')

  const healthQuery = useFetch(() => axiosClient.get('/health').then((res) => res.data), [])
  const productsQuery = useFetch(() => productApi.getAll({ limit: 1 }), [])
  const newsQuery = useFetch(() => newsApi.getAll({ limit: 1 }), [])
  const categoriesQuery = useFetch(() => categoryApi.getAll(), [])

  const isExternalAdmin = ADMIN_URL.startsWith('http')
  const backendHealthy = healthQuery.data?.status === 'ok'

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-5 bg-body-tertiary">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="info-card shadow-sm">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 mb-4 border-bottom">
            <div>
              <span className="badge rounded-pill text-bg-primary mb-2">Chương 4 · Tích hợp Quản trị</span>
              <h1 className="h3 fw-bold mb-1">Trang quản trị TechHub Admin</h1>
              <p className="small text-secondary mb-0">
                Khu vực CRUD Sản phẩm, Tin tức, Danh mục & Người dùng (phụ trách: Đàm Văn Thanh).
              </p>
            </div>
            <Link to="/" className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-arrow-left me-1" aria-hidden="true" />
              Về trang người dùng
            </Link>
          </div>

          {/* Trạng thái API trực tiếp */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center">
                <span className="small text-secondary d-block">Trạng thái API</span>
                <strong
                  className={
                    USE_MOCK
                      ? 'text-warning'
                      : healthQuery.loading
                        ? 'text-secondary'
                        : backendHealthy
                          ? 'text-success'
                          : 'text-danger'
                  }
                >
                  {USE_MOCK
                    ? 'Mock nội bộ'
                    : healthQuery.loading
                      ? 'Đang kiểm tra…'
                      : backendHealthy
                        ? 'Backend + MySQL OK'
                        : 'Chưa kết nối API'}
                </strong>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center">
                <span className="small text-secondary d-block">Sản phẩm công khai</span>
                <strong className="fs-5">{productsQuery.loading ? '…' : productsQuery.data?.pagination?.total ?? 0}</strong>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center">
                <span className="small text-secondary d-block">Bài viết đã đăng</span>
                <strong className="fs-5">{newsQuery.loading ? '…' : newsQuery.data?.pagination?.total ?? 0}</strong>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center">
                <span className="small text-secondary d-block">Tổng danh mục</span>
                <strong className="fs-5">{categoriesQuery.loading ? '…' : categoriesQuery.data?.length ?? 0}</strong>
              </div>
            </div>
          </div>

          <div className="alert alert-info border-0 small mb-4">
            <i className="bi bi-info-circle-fill me-2" aria-hidden="true" />
            Base URL hiện tại: <code>{API_BASE_URL}</code>. Khi ghép module <code>admin-product-news</code> vào dự án
            chung, chỉ cần thay component này bằng bộ route con <code>/admin/products</code>, <code>/admin/news</code>,{' '}
            <code>/admin/categories</code> hoặc mở trực tiếp ứng dụng Admin đang chạy riêng.
          </div>

          <div className="d-flex flex-wrap gap-2">
            {isExternalAdmin && (
              <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="btn btn-primary fw-semibold">
                <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
                Mở TechHub Admin ({ADMIN_URL})
              </a>
            )}
            <Link to="/products" className="btn btn-outline-primary">
              Xem danh sách sản phẩm
            </Link>
            <Link to="/news" className="btn btn-outline-secondary">
              Xem chuyên trang tin tức
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
