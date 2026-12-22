// Backend giả lập chạy ngay trong trình duyệt khi VITE_USE_MOCK=true.
// Phản hồi đầy đủ hợp đồng API REST cho cả Frontend (tìm kiếm, lọc giá, tồn kho, phân trang) lẫn Admin (CRUD).
import { AxiosError } from 'axios'
import { removeVietnameseTones } from '../utils/format'
import { categories as seedCategories, news as seedNews, products as seedProducts } from './mockData'

const db = {
  categories: seedCategories.map((c) => ({ ...c })),
  products: seedProducts.map((p) => ({ ...p })),
  news: seedNews.map((n) => ({ ...n })),
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function respond(config, status, data) {
  const response = { data, status, statusText: String(status), headers: {}, config, request: {} }
  if (status >= 200 && status < 300) return response
  throw new AxiosError(data?.message || 'Request failed', AxiosError.ERR_BAD_REQUEST, config, null, response)
}

function paginate(items, query) {
  const limit = Math.max(1, Number(query.limit) || 10)
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(Math.max(1, Number(query.page) || 1), totalPages)
  return {
    data: items.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, totalPages },
  }
}

const matches = (text, keyword) => removeVietnameseTones(text).includes(removeVietnameseTones(keyword))

const decorateProduct = (p) => ({
  ...p,
  category_name: db.categories.find((c) => c.id === Number(p.category_id))?.name ?? '',
})

const decorateNews = (n) => ({
  ...n,
  category_name: db.categories.find((c) => c.id === Number(n.category_id))?.name ?? '',
})

const byNewest = (a, b) => new Date(b.created_at) - new Date(a.created_at)

function listProducts(query) {
  let items = db.products
    .filter((p) => query.includeHidden === 'true' || p.status !== 'hidden')
    .map(decorateProduct)

  if (query.search) {
    items = items.filter((p) => matches(`${p.name} ${p.brand} ${p.category_name} ${p.short_desc}`, query.search))
  }
  if (query.categoryId) items = items.filter((p) => Number(p.category_id) === Number(query.categoryId))
  if (query.minPrice) items = items.filter((p) => Number(p.price) >= Number(query.minPrice))
  if (query.maxPrice) items = items.filter((p) => Number(p.price) <= Number(query.maxPrice))
  if (query.inStock === 'true' || query.inStock === true) items = items.filter((p) => Number(p.stock) > 0)
  if (query.featured === 'true' || query.featured === true) items = items.filter((p) => p.featured)

  if (query.sort === 'price_asc') items.sort((a, b) => a.price - b.price)
  else if (query.sort === 'price_desc') items.sort((a, b) => b.price - a.price)
  else if (query.sort === 'rating') items.sort((a, b) => b.rating - a.rating)
  else items.sort(byNewest)

  return paginate(items, query)
}

function listNews(query) {
  let items = db.news
    .filter((n) => query.includeDraft === 'true' || n.status !== 'draft')
    .map(decorateNews)

  if (query.search) {
    items = items.filter((n) => matches(`${n.title} ${n.summary} ${n.author} ${n.category_name}`, query.search))
  }
  if (query.categoryId) items = items.filter((n) => Number(n.category_id) === Number(query.categoryId))
  if (query.sort === 'popular') items.sort((a, b) => (b.views || 0) - (a.views || 0))
  else items.sort(byNewest)

  return paginate(items, query)
}

function parseBody(config) {
  if (!config.data) return {}
  return typeof config.data === 'string' ? JSON.parse(config.data) : config.data
}

function crud(config, table, id, method, decorate = (x) => x) {
  const rows = db[table]
  const index = rows.findIndex((row) => row.id === id)
  const body = parseBody(config)

  if (method === 'post' && id === null) {
    const newRow = {
      ...body,
      id: Math.max(0, ...rows.map((r) => r.id)) + 1,
      created_at: new Date().toISOString(),
    }
    if (newRow.price !== undefined) newRow.price = Number(newRow.price)
    if (newRow.category_id !== undefined) newRow.category_id = Number(newRow.category_id)
    if (newRow.categoryId !== undefined) newRow.category_id = Number(newRow.categoryId)
    rows.push(newRow)
    return respond(config, 201, decorate(newRow))
  }
  if (index === -1) return respond(config, 404, { message: 'Không tìm thấy dữ liệu yêu cầu.' })
  if (method === 'get') {
    const item = rows[index]
    if ((table === 'products' && item.status === 'hidden') || (table === 'news' && item.status === 'draft')) {
      return respond(config, 404, { message: 'Nội dung hiện không công khai.' })
    }
    return respond(config, 200, decorate(item))
  }
  if (method === 'put') {
    rows[index] = { ...rows[index], ...body, id }
    if (body.price !== undefined) rows[index].price = Number(body.price)
    if (body.category_id !== undefined) rows[index].category_id = Number(body.category_id)
    if (body.categoryId !== undefined) rows[index].category_id = Number(body.categoryId)
    return respond(config, 200, decorate(rows[index]))
  }
  if (method === 'delete') {
    rows.splice(index, 1)
    return respond(config, 200, { message: 'Đã xóa thành công.' })
  }
  return respond(config, 405, { message: 'Phương thức không được hỗ trợ.' })
}

export default async function mockAdapter(config) {
  await delay(220) // giả lập độ trễ mạng nhẹ để hiển thị trạng thái loading skeleton

  const method = (config.method || 'get').toLowerCase()
  const query = config.params || {}
  const [resource, rawId] = (config.url || '').replace(/^\/+|\/+$/g, '').split('/')
  const id = rawId === undefined ? null : Number(rawId)

  if (resource === 'health' && method === 'get') {
    return respond(config, 200, { status: 'ok', mode: 'mock' })
  }
  if (resource === 'products') {
    if (method === 'get' && id === null) return respond(config, 200, listProducts(query))
    return crud(config, 'products', id, method, decorateProduct)
  }
  if (resource === 'news') {
    if (method === 'get' && id === null) return respond(config, 200, listNews(query))
    return crud(config, 'news', id, method, decorateNews)
  }
  if (resource === 'categories') {
    if (method === 'get' && id === null) {
      const list = query.type ? db.categories.filter((c) => c.type === query.type) : db.categories
      return respond(config, 200, list)
    }
    return crud(config, 'categories', id, method)
  }
  return respond(config, 404, { message: `Không tìm thấy đường dẫn API: ${config.url}` })
}
