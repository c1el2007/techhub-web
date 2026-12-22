import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Không tìm thấy trang')

  return (
    <div className="container text-center py-5 my-4">
      <p className="not-found-code mb-2">404</p>
      <h1 className="h3 fw-bold mb-2">Không tìm thấy trang yêu cầu</h1>
      <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: 440 }}>
        Đường dẫn bạn truy cập có thể đã bị thay đổi hoặc không còn tồn tại trên hệ thống.
      </p>
      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link to="/" className="btn btn-primary">
          <i className="bi bi-house-door me-2" aria-hidden="true" />
          Về trang chủ
        </Link>
        <Link to="/products" className="btn btn-outline-primary">
          Xem sản phẩm
        </Link>
        <Link to="/news" className="btn btn-outline-secondary">
          Đọc tin tức
        </Link>
      </div>
    </div>
  )
}
