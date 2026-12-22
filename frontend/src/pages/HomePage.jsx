import { useState } from 'react'
import { Link } from 'react-router-dom'
import categoryApi from '../api/categoryApi'
import newsApi from '../api/newsApi'
import productApi from '../api/productApi'
import NewsCard, { NewsCardSkeleton } from '../components/NewsCard'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { ErrorMessage } from '../components/StatusMessages'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'

const trustPillars = [
  { icon: 'bi-truck', title: 'Giao hỏa tốc 2 giờ', text: 'Miễn phí nội thành cho đơn từ 500.000 ₫' },
  { icon: 'bi-shield-check', title: 'Đổi mới 30 ngày', text: '1 đổi 1 nếu lỗi nhà sản xuất, bảo hành 12–24 tháng' },
  { icon: 'bi-layout-split', title: 'So sánh trực quan', text: 'Đối chiếu chi tiết thông số đến 3 thiết bị cùng lúc' },
  { icon: 'bi-headset', title: 'Tư vấn chuyên sâu', text: 'Đội ngũ kỹ thuật hỗ trợ miễn phí 8h – 21h30' },
]

const defaultCatIcons = {
  1: 'bi-phone',
  2: 'bi-laptop',
  3: 'bi-headphones',
  4: 'bi-keyboard',
  5: 'bi-smartwatch',
}

export default function HomePage() {
  usePageTitle('')
  const { setAdvisorOpen } = useStore()
  const [selectedCat, setSelectedCat] = useState('')

  const categoriesQuery = useFetch(() => categoryApi.getAll({ type: 'product' }), [])
  const productsQuery = useFetch(
    () => productApi.getAll({ categoryId: selectedCat, sort: 'newest', limit: 8 }),
    [selectedCat],
  )
  const newsQuery = useFetch(() => newsApi.getAll({ limit: 4 }), [])

  const categories = categoriesQuery.data ?? []
  const newsItems = newsQuery.data?.items ?? []
  const heroNews = newsItems[0]
  const sideNews = newsItems.slice(1, 4)

  return (
    <>
      {/* 1. Editorial Hero Showcase */}
      <section className="hero-editorial">
        <div className="container py-5">
          <div className="row align-items-center g-4 g-lg-5 py-lg-3">
            <div className="col-lg-6">
              <span className="hero-pill">
                <span className="hero-pill-dot" aria-hidden="true" />
                Bộ sưu tập công nghệ cuối năm 2026 · Ưu đãi đến 30%
              </span>
              <h1 className="hero-title mt-3 mb-3">
                Chọn đúng thiết bị cho <span className="hero-highlight">học tập & sáng tạo</span>
              </h1>
              <p className="hero-lead mb-4">
                Khám phá laptop, smartphone flagship, thiết bị âm thanh và phụ kiện chính hãng được tuyển chọn kỹ lưỡng.
                So sánh thông số minh bạch và cập nhật bài đánh giá thực tế mỗi tuần.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/products" className="btn btn-primary btn-lg px-4 fw-semibold">
                  Khám phá sản phẩm
                  <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="btn btn-hero-glass btn-lg px-4 fw-semibold"
                  onClick={() => setAdvisorOpen(true)}
                >
                  <i className="bi bi-stars me-2" aria-hidden="true" />
                  Gợi ý máy phù hợp
                </button>
              </div>

              <div className="hero-metrics d-flex flex-wrap gap-4 mt-4 pt-3">
                <div>
                  <strong className="d-block fs-4 text-white">16+</strong>
                  <span className="small text-white-50">Thiết bị tuyển chọn</span>
                </div>
                <div className="hero-metric-divider" aria-hidden="true" />
                <div>
                  <strong className="d-block fs-4 text-white">100%</strong>
                  <span className="small text-white-50">Chính hãng VAT</span>
                </div>
                <div className="hero-metric-divider" aria-hidden="true" />
                <div>
                  <strong className="d-block fs-4 text-white">4.9 ★</strong>
                  <span className="small text-white-50">Đánh giá hài lòng</span>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-visual-frame">
                <img
                  src={`${import.meta.env.BASE_URL}images/hero-showcase.jpg`}
                  alt="Bộ sưu tập thiết bị công nghệ TechHub"
                  className="w-100 h-100 object-fit-cover"
                />
                <div className="hero-floating-stat">
                  <i className="bi bi-lightning-charge-fill text-warning fs-5" aria-hidden="true" />
                  <div>
                    <strong className="d-block small text-white">Ưu đãi sinh viên</strong>
                    <span className="text-white-50" style={{ fontSize: '0.75rem' }}>Giảm thêm 300.000 ₫</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Cam kết dịch vụ */}
      <section className="container trust-strip">
        <div className="row g-3">
          {trustPillars.map((item) => (
            <div className="col-6 col-lg-3" key={item.title}>
              <div className="trust-card h-100">
                <span className="trust-icon">
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="h6 fw-bold mb-1">{item.title}</h2>
                  <p className="mb-0 small text-secondary">{item.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Danh mục nổi bật */}
      <section className="container mt-5 pt-2">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Danh mục sản phẩm</span>
            <h2 className="section-title">Khám phá theo nhóm thiết bị</h2>
          </div>
          <Link to="/products" className="section-link">
            Tất cả sản phẩm <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {categoriesQuery.error ? (
          <ErrorMessage error={categoriesQuery.error} onRetry={categoriesQuery.reload} />
        ) : (
          <div className="row g-3">
            {categories.map((c) => (
              <div className="col-6 col-md-4 col-lg" key={c.id}>
                <Link to={`/products?categoryId=${c.id}`} className="category-card h-100">
                  <span className="category-icon-wrap">
                    <i className={`bi ${c.icon || defaultCatIcons[c.id] || 'bi-grid'}`} aria-hidden="true" />
                  </span>
                  <span className="fw-bold">{c.name}</span>
                  {c.description && <span className="small text-secondary line-clamp-2">{c.description}</span>}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Sản phẩm mới & lọc nhanh theo danh mục */}
      <section className="container mt-5 pt-2">
        <div className="section-heading flex-wrap">
          <div>
            <span className="section-kicker">Cửa hàng công nghệ</span>
            <h2 className="section-title">Sản phẩm nổi bật</h2>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`filter-pill ${selectedCat === '' ? 'active' : ''}`}
              onClick={() => setSelectedCat('')}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-pill ${selectedCat === String(c.id) ? 'active' : ''}`}
                onClick={() => setSelectedCat(String(c.id))}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {productsQuery.error ? (
          <ErrorMessage error={productsQuery.error} onRetry={productsQuery.reload} />
        ) : (
          <div className="row g-4">
            {productsQuery.loading
              ? Array.from({ length: 8 }, (_, i) => (
                  <div className="col-6 col-md-4 col-xl-3" key={i}>
                    <ProductCardSkeleton />
                  </div>
                ))
              : productsQuery.data?.items.map((p) => (
                  <div className="col-6 col-md-4 col-xl-3" key={p.id}>
                    <ProductCard product={p} />
                  </div>
                ))}
          </div>
        )}

        <div className="text-center mt-4">
          <Link
            to={selectedCat ? `/products?categoryId=${selectedCat}` : '/products'}
            className="btn btn-outline-primary px-4 fw-semibold"
          >
            Xem toàn bộ danh mục sản phẩm
            <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 5. Banner công cụ thông minh: Trợ lý & So sánh */}
      <section className="container mt-5 pt-2">
        <div className="advisor-banner">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge rounded-pill text-bg-light text-primary fw-semibold mb-2">
                <i className="bi bi-stars me-1" aria-hidden="true" />
                Tiện ích độc quyền TechHub
              </span>
              <h2 className="h3 fw-bold text-white mb-2">Phân vân chưa biết chọn thiết bị nào?</h2>
              <p className="text-white-50 mb-0">
                Thử ngay Trợ lý gợi ý thông minh theo ngân sách và ngành học, hoặc đặt tối đa 3 sản phẩm cạnh nhau để
                so sánh từng thông số kỹ thuật.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                className="btn btn-light fw-semibold"
                onClick={() => setAdvisorOpen(true)}
              >
                <i className="bi bi-magic me-2" aria-hidden="true" />
                Mở trợ lý gợi ý
              </button>
              <Link to="/compare" className="btn btn-outline-light fw-semibold">
                <i className="bi bi-layout-split me-2" aria-hidden="true" />
                So sánh ngay
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Tin tức & Đánh giá mới nhất */}
      <section className="container mt-5 pt-2">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Tạp chí TechHub</span>
            <h2 className="section-title">Tin tức & Đánh giá mới nhất</h2>
          </div>
          <Link to="/news" className="section-link">
            Xem tất cả tin <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {newsQuery.error ? (
          <ErrorMessage error={newsQuery.error} onRetry={newsQuery.reload} />
        ) : newsQuery.loading ? (
          <div className="row g-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div className="col-12 col-md-4" key={i}>
                <NewsCardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <div className="d-grid gap-4">
            {heroNews && <NewsCard item={heroNews} variant="featured" />}
            {sideNews.length > 0 && (
              <div className="row g-4">
                {sideNews.map((n) => (
                  <div className="col-12 col-md-4" key={n.id}>
                    <NewsCard item={n} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  )
}
