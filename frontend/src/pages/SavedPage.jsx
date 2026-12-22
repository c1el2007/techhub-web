import { useState } from 'react'
import { Link } from 'react-router-dom'
import newsApi from '../api/newsApi'
import productApi from '../api/productApi'
import NewsCard from '../components/NewsCard'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import { EmptyState, Loading } from '../components/StatusMessages'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'

export default function SavedPage() {
  usePageTitle('Danh sách đã lưu')
  const { savedProductIds, savedNewsIds } = useStore()
  const [tab, setTab] = useState('products')

  const { data, loading } = useFetch(
    () =>
      Promise.all([
        Promise.all(savedProductIds.map((id) => productApi.getById(id).catch(() => null))),
        Promise.all(savedNewsIds.map((id) => newsApi.getById(id).catch(() => null))),
      ]).then(([prods, news]) => ({
        products: prods.filter(Boolean),
        articles: news.filter(Boolean),
      })),
    [savedProductIds, savedNewsIds],
  )

  const products = data?.products ?? []
  const articles = data?.articles ?? []

  return (
    <>
      <PageHeader
        title="Danh sách đã lưu"
        subtitle="Các thiết bị yêu thích và bài viết đánh dấu để xem lại nhanh (lưu tự động trên trình duyệt)"
        breadcrumbs={[{ label: 'Đã lưu' }]}
      />

      <div className="container mt-4">
        <ul className="nav nav-pills detail-nav-pills mb-4">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${tab === 'products' ? 'active' : ''}`}
              onClick={() => setTab('products')}
            >
              <i className="bi bi-heart me-1" aria-hidden="true" />
              Sản phẩm ({products.length})
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${tab === 'news' ? 'active' : ''}`}
              onClick={() => setTab('news')}
            >
              <i className="bi bi-bookmark me-1" aria-hidden="true" />
              Bài viết ({articles.length})
            </button>
          </li>
        </ul>

        {loading ? (
          <Loading text="Đang tải danh sách đã lưu..." />
        ) : tab === 'products' ? (
          products.length === 0 ? (
            <EmptyState
              icon="bi-heart"
              title="Chưa có sản phẩm yêu thích nào"
              text="Bấm vào biểu tượng trái tim trên bất kỳ sản phẩm nào để lưu vào danh sách theo dõi."
            >
              <Link to="/products" className="btn btn-primary">Khám phá sản phẩm</Link>
            </EmptyState>
          ) : (
            <div className="row g-4">
              {products.map((p) => (
                <div className="col-6 col-md-4 col-xl-3" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )
        ) : articles.length === 0 ? (
          <EmptyState
            icon="bi-bookmark"
            title="Chưa có bài viết đã lưu"
            text="Nhấn nút Lưu trên các bài viết tin tức hoặc đánh giá để đọc lại khi cần."
          >
            <Link to="/news" className="btn btn-primary">Đọc tin công nghệ</Link>
          </EmptyState>
        ) : (
          <div className="d-grid gap-4">
            {articles.map((n) => (
              <NewsCard key={n.id} item={n} variant="horizontal" />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
