import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import categoryApi from '../api/categoryApi'
import productApi from '../api/productApi'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { EmptyState, ErrorMessage } from '../components/StatusMessages'
import { PAGE_SIZE } from '../config'
import { useStore } from '../context/StoreContext'
import useFetch from '../hooks/useFetch'
import usePageTitle from '../hooks/usePageTitle'

const sortOptions = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
]

const pricePresets = [
  { id: '', label: 'Tất cả mức giá', min: '', max: '' },
  { id: 'under-2m', label: 'Dưới 2 triệu', min: '', max: '2000000' },
  { id: '2m-10m', label: '2 – 10 triệu', min: '2000000', max: '10000000' },
  { id: '10m-25m', label: '10 – 25 triệu', min: '10000000', max: '25000000' },
  { id: 'over-25m', label: 'Trên 25 triệu', min: '25000000', max: '' },
]

export default function ProductListPage() {
  usePageTitle('Sản phẩm')
  const { setAdvisorOpen } = useStore()
  const [viewMode, setViewMode] = useState('grid')

  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const sort = searchParams.get('sort') || 'newest'
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const inStock = searchParams.get('inStock') === 'true'
  const page = Number(searchParams.get('page')) || 1

  const { data, loading, error, reload } = useFetch(
    () =>
      productApi.getAll({
        search,
        categoryId,
        sort,
        minPrice,
        maxPrice,
        inStock: inStock ? 'true' : '',
        page,
        limit: PAGE_SIZE.products,
      }),
    [search, categoryId, sort, minPrice, maxPrice, inStock, page],
  )
  const { data: categories } = useFetch(() => categoryApi.getAll({ type: 'product' }), [])

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === false) next.delete(key)
      else next.set(key, String(value))
    })
    if (!('page' in changes)) next.delete('page')
    if (next.get('sort') === 'newest') next.delete('sort')
    setSearchParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const keyword = String(new FormData(e.currentTarget).get('q') || '').trim()
    updateParams({ search: keyword })
  }

  const activePreset =
    pricePresets.find((p) => p.min === minPrice && p.max === maxPrice)?.id ?? (minPrice || maxPrice ? 'custom' : '')

  const items = data?.items ?? []
  const pagination = data?.pagination
  const hasFilter = Boolean(search || categoryId || minPrice || maxPrice || inStock)
  const currentCategory = (categories ?? []).find((c) => String(c.id) === categoryId)

  return (
    <>
      <PageHeader
        title={currentCategory ? currentCategory.name : 'Tất cả sản phẩm'}
        subtitle={
          error
            ? ''
            : pagination
              ? `${pagination.total} thiết bị chính hãng được tìm thấy`
              : 'Đang tải danh sách sản phẩm...'
        }
        breadcrumbs={
          currentCategory
            ? [{ label: 'Sản phẩm', to: '/products' }, { label: currentCategory.name }]
            : [{ label: 'Sản phẩm' }]
        }
        actions={
          <button
            type="button"
            className="btn btn-soft-primary fw-semibold"
            onClick={() => setAdvisorOpen(true)}
          >
            <i className="bi bi-stars me-1" aria-hidden="true" />
            Trợ lý gợi ý máy
          </button>
        }
      />

      <div className="container mt-4">
        {/* Thanh lọc nâng cao */}
        <div className="filter-panel mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-lg-5">
              <form role="search" onSubmit={handleSearch} key={search}>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search" aria-hidden="true" />
                  </span>
                  <input
                    type="search"
                    name="q"
                    className="form-control"
                    placeholder="Tìm tên sản phẩm, thương hiệu..."
                    aria-label="Tìm theo tên sản phẩm"
                    defaultValue={search}
                  />
                  <button type="submit" className="btn btn-primary px-3">
                    Tìm
                  </button>
                </div>
              </form>
            </div>

            <div className="col-12 col-sm-6 col-md-4 col-lg-3">
              <select
                className="form-select"
                aria-label="Lọc theo danh mục"
                value={categoryId}
                onChange={(e) => updateParams({ categoryId: e.target.value })}
              >
                <option value="">Tất cả danh mục</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-6 col-md-4 col-lg-2">
              <select
                className="form-select"
                aria-label="Sắp xếp"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4 col-lg-2 d-flex align-items-center justify-content-md-end gap-2">
              <div className="btn-group" role="group" aria-label="Chế độ hiển thị">
                <button
                  type="button"
                  className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('grid')}
                  title="Dạng lưới"
                  aria-label="Hiển thị dạng lưới"
                >
                  <i className="bi bi-grid-fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('list')}
                  title="Dạng danh sách"
                  aria-label="Hiển thị dạng danh sách"
                >
                  <i className="bi bi-list-ul" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Hàng lọc thứ 2: Khoảng giá & Tồn kho */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 mt-3 border-top">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="small text-secondary fw-semibold me-1">Mức giá:</span>
              {pricePresets.map((preset) => (
                <button
                  key={preset.id || 'all'}
                  type="button"
                  className={`filter-pill filter-pill-sm ${activePreset === preset.id ? 'active' : ''}`}
                  onClick={() => updateParams({ minPrice: preset.min, maxPrice: preset.max })}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="form-check form-switch mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="inStockSwitch"
                  checked={inStock}
                  onChange={(e) => updateParams({ inStock: e.target.checked ? 'true' : '' })}
                />
                <label className="form-check-label small fw-medium" htmlFor="inStockSwitch">
                  Chỉ hiện còn hàng
                </label>
              </div>

              {hasFilter && (
                <button
                  type="button"
                  className="btn btn-link btn-sm text-danger text-decoration-none p-0 fw-semibold"
                  onClick={() => setSearchParams({})}
                >
                  <i className="bi bi-x-circle me-1" aria-hidden="true" />
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tag bộ lọc đang bật */}
        {search && (
          <p className="mb-3 text-secondary small">
            Đang hiển thị kết quả cho từ khóa <strong className="text-body">“{search}”</strong>
          </p>
        )}

        {/* Danh sách sản phẩm */}
        {error ? (
          <ErrorMessage error={error} onRetry={reload} />
        ) : loading ? (
          <div className="row g-4">
            {Array.from({ length: PAGE_SIZE.products }, (_, i) => (
              <div className="col-6 col-md-4 col-xl-3" key={i}>
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon="bi-box-seam"
            title="Không tìm thấy sản phẩm phù hợp"
            text={hasFilter ? 'Thử thay đổi từ khóa, khoảng giá hoặc chọn danh mục khác.' : 'Hiện chưa có sản phẩm nào.'}
          >
            {hasFilter && (
              <button type="button" className="btn btn-primary" onClick={() => setSearchParams({})}>
                Xem tất cả sản phẩm
              </button>
            )}
          </EmptyState>
        ) : viewMode === 'list' ? (
          <div className="d-grid gap-3">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} variant="list" />
            ))}
          </div>
        ) : (
          <div className="row g-4">
            {items.map((p) => (
              <div className="col-6 col-md-4 col-xl-3" key={p.id}>
                <ProductCard product={p} />
              </div>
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
