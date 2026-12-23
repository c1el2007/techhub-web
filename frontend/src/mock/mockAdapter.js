// Backend giả lập chạy ngay trong trình duyệt khi VITE_USE_MOCK=true (npm run dev:mock).
// Phản hồi đầy đủ hợp đồng API REST cho cả Frontend (tìm kiếm, lọc giá, tồn kho, phân trang)
// lẫn Trang Quản trị (đăng nhập, phân quyền, ?all=1, CRUD 4 bảng, tải ảnh).
import { AxiosError } from 'axios'
import { removeVietnameseTones } from '../utils/format'
import {
  categories as seedCategories,
  news as seedNews,
  products as seedProducts,
  users as seedUsers,
} from './mockData'

const db = {
  users: seedUsers.map((u) => ({ ...u })),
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
const withoutPassword = ({ password: _password, ...user }) => user

const decorateProduct = (p) => {
  const catId = Number(p.category_id ?? p.categoryId)
  return {
    ...p,
    category_id: catId,
    category_name: db.categories.find((c) => c.id === catId)?.name ?? '',
  }
}

const decorateNews = (n) => {
  const catId = Number(n.category_id ?? n.categoryId)
  return {
    ...n,
    category_id: catId,
    category_name: db.categories.find((c) => c.id === catId)?.name ?? '',
  }
}

const byNewest = (a, b) => new Date(b.created_at || b.createdAt || 0) - new Date(a.created_at || a.createdAt || 0) || b.id - a.id

function listProducts(query, staff) {
  let items = db.products.map(decorateProduct)
  if (!(staff && query.all)) items = items.filter((p) => p.status !== 'hidden')

  if (query.search) {
    items = items.filter((p) =>
      matches(`${p.name} ${p.brand || ''} ${p.category_name} ${p.short_desc || ''} ${p.description || ''}`, query.search),
    )
  }
  if (query.categoryId) items = items.filter((p) => Number(p.category_id) === Number(query.categoryId))
  if (query.minPrice) items = items.filter((p) => Number(p.price) >= Number(query.minPrice))
  if (query.maxPrice) items = items.filter((p) => Number(p.price) <= Number(query.maxPrice))
  if (query.inStock === 'true' || query.inStock === true) items = items.filter((p) => Number(p.stock) > 0)
  if (query.featured === 'true' || query.featured === true) items = items.filter((p) => p.featured)

  if (query.sort === 'price_asc') items.sort((a, b) => a.price - b.price || b.id - a.id)
  else if (query.sort === 'price_desc') items.sort((a, b) => b.price - a.price || b.id - a.id)
  else if (query.sort === 'rating') items.sort((a, b) => (b.rating || 0) - (a.rating || 0) || b.id - a.id)
  else items.sort(byNewest)

  return query.page || query.limit ? paginate(items, query) : items
}

function listNews(query, staff) {
  let items = db.news.map(decorateNews)
  if (!(staff && query.all)) items = items.filter((n) => n.status !== 'draft')

  if (query.search) {
    items = items.filter((n) => matches(`${n.title} ${n.summary || ''} ${n.author || ''} ${n.category_name}`, query.search))
  }
  if (query.categoryId) items = items.filter((n) => Number(n.category_id) === Number(query.categoryId))
  if (query.sort === 'popular') items.sort((a, b) => (b.views || 0) - (a.views || 0) || b.id - a.id)
  else items.sort(byNewest)

  return query.page || query.limit ? paginate(items, query) : items
}

function listSimple(rows, query, fields) {
  let items = [...rows]
  if (query.type) items = items.filter((x) => x.type === query.type)
  if (query.search) items = items.filter((x) => matches(fields.map((f) => x[f] ?? '').join(' '), query.search))
  return query.page || query.limit ? paginate(items, query) : items
}

function parseBody(config) {
  if (!config.data) return {}
  return typeof config.data === 'string' ? JSON.parse(config.data) : config.data
}

function currentUser(config) {
  const auth = String(config.headers?.Authorization || config.headers?.authorization || '')
  const id = Number(auth.split('mock.')[1])
  return db.users.find((u) => u.id === id)
}

function login(config) {
  const { email, password } = parseBody(config)
  const user = db.users.find((u) => u.email === email && u.password === password)
  if (!user) return respond(config, 401, { message: 'Sai email hoặc mật khẩu.' })
  if (user.role === 'user') return respond(config, 403, { message: 'Tài khoản không có quyền quản trị.' })
  return respond(config, 200, { user: { ...withoutPassword(user), token: `mock.${user.id}` } })
}

function upload(config) {
  const file = config.data?.get?.('image')
  if (!file) return respond(config, 400, { message: 'Chỉ nhận ảnh JPG, PNG, WEBP, GIF tối đa 2 MB.' })
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(respond(config, 201, { url: reader.result }))
    reader.readAsDataURL(file)
  })
}

function normalizeWriteFields(table, body, creating = false) {
  const patch = { ...body }
  if (patch.price !== undefined) patch.price = Number(patch.price)
  if (patch.stock !== undefined) patch.stock = Number(patch.stock)
  if (patch.categoryId !== undefined) patch.category_id = Number(patch.categoryId)
  else if (patch.category_id !== undefined) patch.category_id = Number(patch.category_id)
  if (patch.image !== undefined) patch.image_url = patch.image
  else if (patch.imageUrl !== undefined) patch.image_url = patch.imageUrl
  if (patch.shortDesc !== undefined) patch.short_desc = patch.shortDesc
  if (table === 'users' && !creating && !patch.password) delete patch.password
  if (creating && table === 'products' && !patch.status) patch.status = 'active'
  if (creating && table === 'news' && !patch.status) patch.status = 'draft'
  return patch
}

function crud(config, table, id, method, decorate = (x) => x, staff = false) {
  const rows = db[table]
  const index = rows.findIndex((row) => row.id === id)
  const body = parseBody(config)

  if (method === 'post' && id === null) {
    const patch = normalizeWriteFields(table, body, true)
    const newRow = {
      ...patch,
      id: Math.max(0, ...rows.map((r) => r.id)) + 1,
      created_at: new Date().toISOString().slice(0, 10),
    }
    rows.unshift(newRow)
    return respond(config, 201, decorate(newRow))
  }
  if (index === -1) return respond(config, 404, { message: 'Không tìm thấy dữ liệu yêu cầu.' })
  if (method === 'get') {
    const item = rows[index]
    const showAll = staff && Boolean(config.params?.all)
    if (!showAll && ((table === 'products' && item.status === 'hidden') || (table === 'news' && item.status === 'draft'))) {
      return respond(config, 404, { message: 'Không tìm thấy dữ liệu yêu cầu.' })
    }
    return respond(config, 200, decorate(item))
  }
  if (method === 'put') {
    const patch = normalizeWriteFields(table, body, false)
    rows[index] = { ...rows[index], ...patch, id }
    return respond(config, 200, decorate(rows[index]))
  }
  if (method === 'delete') {
    if (table === 'categories') {
      const used =
        db.products.some((p) => Number(p.category_id) === id) || db.news.some((n) => Number(n.category_id) === id)
      if (used) return respond(config, 409, { message: 'Danh mục đang có sản phẩm/tin tức, không thể xóa.' })
    }
    rows.splice(index, 1)
    return respond(config, 200, { message: 'Đã xóa thành công.' })
  }
  return respond(config, 405, { message: 'Phương thức không được hỗ trợ.' })
}

export default async function mockAdapter(config) {
  await delay(180)

  const method = (config.method || 'get').toLowerCase()
  const query = config.params || {}
  const [resource, rawId] = (config.url || '').replace(/^\/+|\/+$/g, '').split('/')
  const id = rawId === undefined ? null : Number(rawId)

  if (resource === 'health' && method === 'get') {
    return respond(config, 200, { status: 'ok', mode: 'mock' })
  }
  if (resource === 'auth') return login(config)

  const user = currentUser(config)
  const staff = user?.role === 'admin' || user?.role === 'editor'

  if ((method !== 'get' || resource === 'users' || (method === 'get' && query.all)) && !user) {
    return respond(config, 401, { message: 'Vui lòng đăng nhập lại.' })
  }
  if ((method !== 'get' && !staff) || (resource === 'users' && user.role !== 'admin') || (query.all && !staff)) {
    return respond(config, 403, { message: 'Bạn không có quyền thực hiện thao tác này.' })
  }

  if (resource === 'upload') return upload(config)
  if (resource === 'products') {
    if (method === 'get' && id === null) return respond(config, 200, listProducts(query, staff))
    return crud(config, 'products', id, method, decorateProduct, staff)
  }
  if (resource === 'news') {
    if (method === 'get' && id === null) return respond(config, 200, listNews(query, staff))
    return crud(config, 'news', id, method, decorateNews, staff)
  }
  if (resource === 'categories') {
    if (method === 'get' && id === null) return respond(config, 200, listSimple(db.categories, query, ['name', 'description']))
    return crud(config, 'categories', id, method, (x) => x, staff)
  }
  if (resource === 'users') {
    if (method === 'get' && id === null) {
      const result = listSimple(db.users, query, ['fullName', 'username', 'email'])
      return respond(
        config,
        200,
        Array.isArray(result) ? result.map(withoutPassword) : { ...result, data: result.data.map(withoutPassword) },
      )
    }
    return crud(config, 'users', id, method, withoutPassword, staff)
  }
  return respond(config, 404, { message: `Không tìm thấy đường dẫn API: ${config.url}` })
}
