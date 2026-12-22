import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { CONTACT, SITE_NAME, TEAM_INFO } from '../config'
import { useStore } from '../context/StoreContext'
import usePageTitle from '../hooks/usePageTitle'

const faqs = [
  {
    q: 'Sản phẩm tại TechHub có bảo hành chính hãng không?',
    a: 'Tất cả sản phẩm đều là hàng chính hãng có hóa đơn VAT, được đổi mới 1-đổi-1 trong 30 ngày đầu nếu phát sinh lỗi từ nhà sản xuất và bảo hành 12–24 tháng.',
  },
  {
    q: 'Làm sao để chạy Frontend với Backend MySQL thật hoặc chạy thử bằng dữ liệu mẫu?',
    a: 'Mặc định lệnh npm run dev sẽ nối trực tiếp tới Backend Express + MySQL tại http://localhost:5000 qua Vite proxy /api. Nếu muốn chạy giao diện độc lập khi chưa cài MySQL, chỉ cần chạy npm run dev:mock.',
  },
  {
    q: 'Frontend có tương thích với trang Admin (admin-product-news) của nhóm không?',
    a: 'Có. Tầng chuẩn hóa src/api/normalize.js tự động đọc cả định dạng snake_case lẫn camelCase, hỗ trợ cột type của danh mục, tồn kho (stock), trạng thái (active/hidden, published/draft) và tác giả bài viết.',
  },
]

export default function AboutContactPage() {
  usePageTitle('Giới thiệu & Liên hệ')
  const { notify } = useStore()
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Tư vấn chọn sản phẩm', message: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    notify(`Cảm ơn ${form.name}! Yêu cầu của bạn đã được ghi nhận.`, 'success')
    setForm({ name: '', email: '', phone: '', topic: 'Tư vấn chọn sản phẩm', message: '' })
  }

  return (
    <>
      <PageHeader
        title={`Giới thiệu ${SITE_NAME} & Liên hệ`}
        subtitle={`${TEAM_INFO.topic} — ${TEAM_INFO.course}`}
        breadcrumbs={[{ label: 'Giới thiệu & Liên hệ' }]}
      />

      <div className="container mt-4">
        {/* Thông tin dự án & phân công nhóm */}
        <section className="info-card mb-4">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <span className="section-kicker">Về dự án BTL CNWEB</span>
              <h2 className="h3 fw-bold mt-1 mb-3">Website giới thiệu sản phẩm & tin tức công nghệ</h2>
              <p className="text-secondary">
                Ứng dụng Frontend được xây dựng theo kiến trúc thành phần hiện đại bằng{' '}
                <strong>ReactJS (Vite) + Bootstrap 5 + React Router + Axios</strong>, kết nối liền mạch với Backend
                REST API (Node.js/Express hoặc Spring Boot) và CSDL MySQL, sẵn sàng đóng gói Docker & triển khai qua
                Nginx trên AWS EC2.
              </p>
              <div className="d-flex flex-wrap gap-2 mt-3">
                <span className="badge rounded-pill text-bg-primary px-3 py-2">React 19 + Vite</span>
                <span className="badge rounded-pill text-bg-secondary px-3 py-2">Bootstrap 5</span>
                <span className="badge rounded-pill text-bg-secondary px-3 py-2">Axios REST API</span>
                <span className="badge rounded-pill text-bg-secondary px-3 py-2">Responsive & Dark Mode</span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="row g-2">
                {TEAM_INFO.members.map((m) => (
                  <div className="col-sm-6" key={m.name}>
                    <div className={`member-card h-100 ${m.name === TEAM_INFO.frontendAuthor ? 'highlight' : ''}`}>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <i className="bi bi-person-badge text-primary" aria-hidden="true" />
                        <strong className="small">{m.name}</strong>
                      </div>
                      <p className="small text-secondary mb-0">{m.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Form liên hệ & thông tin showroom */}
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="info-card h-100">
              <h2 className="h5 fw-bold mb-3">Thông tin showroom & hỗ trợ</h2>
              <ul className="list-unstyled d-grid gap-3 mb-4">
                <li className="d-flex gap-3">
                  <span className="contact-icon"><i className="bi bi-geo-alt-fill" aria-hidden="true" /></span>
                  <div>
                    <strong className="d-block small">Địa chỉ showroom</strong>
                    <span className="small text-secondary">{CONTACT.address}</span>
                  </div>
                </li>
                <li className="d-flex gap-3">
                  <span className="contact-icon"><i className="bi bi-telephone-fill" aria-hidden="true" /></span>
                  <div>
                    <strong className="d-block small">Tổng đài tư vấn</strong>
                    <span className="small text-secondary">{CONTACT.phone} · {CONTACT.hotlineDisplay}</span>
                  </div>
                </li>
                <li className="d-flex gap-3">
                  <span className="contact-icon"><i className="bi bi-envelope-fill" aria-hidden="true" /></span>
                  <div>
                    <strong className="d-block small">Email hỗ trợ</strong>
                    <span className="small text-secondary">{CONTACT.email}</span>
                  </div>
                </li>
                <li className="d-flex gap-3">
                  <span className="contact-icon"><i className="bi bi-clock-fill" aria-hidden="true" /></span>
                  <div>
                    <strong className="d-block small">Giờ mở cửa</strong>
                    <span className="small text-secondary">{CONTACT.hours}</span>
                  </div>
                </li>
              </ul>

              <h3 className="h6 fw-bold mb-2">Câu hỏi thường gặp</h3>
              <div className="d-grid gap-2">
                {faqs.map((item, idx) => (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-toggle"
                      aria-expanded={openFaq === idx}
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <i className={`bi ${openFaq === idx ? 'bi-chevron-up' : 'bi-chevron-down'}`} aria-hidden="true" />
                    </button>
                    {openFaq === idx && <p className="small text-secondary px-3 pb-3 mb-0">{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="info-card h-100">
              <h2 className="h5 fw-bold mb-1">Gửi yêu cầu tư vấn / Liên hệ</h2>
              <p className="small text-secondary mb-4">
                Để lại thông tin sản phẩm bạn quan tâm, đội ngũ kỹ thuật của {SITE_NAME} sẽ phản hồi trong vòng 15 phút.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="ct-name">Họ và tên *</label>
                    <input
                      id="ct-name"
                      className="form-control"
                      required
                      placeholder="VD: Nguyễn Quang An"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="ct-phone">Số điện thoại *</label>
                    <input
                      id="ct-phone"
                      type="tel"
                      className="form-control"
                      required
                      placeholder="0912 345 678"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="ct-email">Email</label>
                    <input
                      id="ct-email"
                      type="email"
                      className="form-control"
                      placeholder="ban@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="ct-topic">Chủ đề</label>
                    <select
                      id="ct-topic"
                      className="form-select"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option>Tư vấn chọn sản phẩm</option>
                      <option>Báo giá sinh viên / doanh nghiệp</option>
                      <option>Hỗ trợ bảo hành & đổi mới</option>
                      <option>Góp ý về website</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold" htmlFor="ct-msg">Nội dung *</label>
                    <textarea
                      id="ct-msg"
                      rows={5}
                      className="form-control"
                      required
                      placeholder="Mô tả nhu cầu học tập, làm việc hoặc mã sản phẩm bạn cần hỗ trợ..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-primary px-4 fw-semibold">
                      <i className="bi bi-send me-2" aria-hidden="true" />
                      Gửi yêu cầu
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
