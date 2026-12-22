import { useSearchParams } from 'react-router-dom'
import categoryApi from '../api/categoryApi'
import newsApi from '../api/newsApi'
import NewsCard, { NewsCardSkeleton } from '../components/NewsCard'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import { EmptyState, ErrorMessage } from '../components/StatusMessages'
import { PAGE_SIZE } from '../config'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'

export default function NewsListPage() {
  usePageTitle('Tin tức công nghệ')

  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = Number(searchParams.get('page')) || 1

  const { data, loading, error, reload } = useFetch(
    () => newsApi.getAll({ search, categoryId, sort, page, limit: PAGE_SIZE.news }),
    [search, categoryId, sort, page],
  )
  const { data: newsCategories } = useFetch(() => categoryApi.getAll({ type: 'news' }), [])

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([k, v]) => {
      if (!v) next.delete(k)
      else next.set(k, String(v))
    })
    if (!('page' in changes)) next.delete('page')
    if (next.get('sort') === 'newest') next.delete('sort')
    setSearchParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') || '').trim()
    updateParams({ search: q })
  }

  const items = data?.items ?? []
  const pagination = data?.pagination
  const showLeadBanner = !search && !categoryId && page === 1 && items.length > 0
  const leadArticle = showLeadBanner ? items[0] : null
  const listArticles = showLeadBanner ? items.slice(1) : items

  return (
    <>
      <PageHeader
        title="Tin tức & Đánh giá"
        subtitle="Cập nhật xu hướng công nghệ, trải nghiệm sản phẩm thực tế, thủ thuật hay và ưu đãi mới nhất"
        breadcrumbs={[{ label: 'Tin tức' }]}
      />

      <div className="container mt-4">
        {/* Thanh lọc chuyên mục + tìm kiếm + sắp xếp */}
        <div className="filter-panel mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-lg-6">
              <form role="search" onSubmit={handleSearch} key={search}>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search" aria-hidden="true" />
                  </span>
                  <input
                    type="search"
                    name="q"
                    className="form-control"
                    placeholder="Tìm tiêu đề bài viết, tác giả..."
                    aria-label="Tìm bài viết"
                    defaultValue={search}
                  />
                  <button type="submit" className="btn btn-primary px-3">
                    Tìm
                  </button>
                </div>
              </form>
            </div>

            <div className="col-lg-6 d-flex flex-wrap align-items-center justify-content-lg-end gap-2">
              <span className="small text-secondary fw-semibold">Sắp xếp:</span>
              <button
                type="button"
                className={`filter-pill filter-pill-sm ${sort === 'newest' ? 'active' : ''}`}
                onClick={() => updateParams({ sort: 'newest' })}
              >
                Mới nhất
              </button>
              <button
                type="button"
                className={`filter-pill filter-pill-sm ${sort === 'popular' ? 'active' : ''}`}
                onClick={() => updateParams({ sort: 'popular' })}
              >
                Xem nhiều nhất
              </button>
            </div>
          </div>

          {(newsCategories ?? []).length > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-2 pt-3 mt-3 border-top">
              <span className="small text-secondary fw-semibold me-1">Chuyên mục:</span>
              <button
                type="button"
                className={`filter-pill filter-pill-sm ${categoryId === '' ? 'active' : ''}`}
                onClick={() => updateParams({ categoryId: '' })}
              >
                Tất cả bài viết
              </button>
              {(newsCategories ?? []).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-pill filter-pill-sm ${categoryId === String(cat.id) ? 'active' : ''}`}
                  onClick={() => updateParams({ categoryId: String(cat.id) })}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nội dung danh sách tin */}
        {error ? (
          <ErrorMessage error={error} onRetry={reload} />
        ) : loading ? (
          <div className="d-grid gap-4">
            {Array.from({ length: 3 }, (_, i) => (
              <NewsCardSkeleton variant="horizontal" key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon="bi-newspaper"
            title="Không tìm thấy bài viết phù hợp"
            text="Hãy thử từ khóa khác hoặc chuyển sang chuyên mục khác."
          >
            {(search || categoryId) && (
              <button type="button" className="btn btn-primary" onClick={() => setSearchParams({})}>
                Xem tất cả bài viết
              </button>
            )}
          </EmptyState>
        ) : (
          <div className="d-grid gap-4">
            {leadArticle && <NewsCard item={leadArticle} variant="featured" />}
            {listArticles.map((n) => (
              <NewsCard key={n.id} item={n} variant="horizontal" />
            ))}
          </div>
        )}

        {!loading && !error && pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onChange={(p) => updateParams({ page: p })}
          />
        )}
      </div>
    </>
  )
}
