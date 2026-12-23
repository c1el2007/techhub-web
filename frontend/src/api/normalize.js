import { estimateReadTime, removeVietnameseTones } from '../utils/format'

/**
 * Chuẩn hóa dữ liệu giữa Frontend, Admin (admin-product-news) và Backend (Node.js/MySQL hoặc Spring Boot).
 * Hỗ trợ đồng thời cả snake_case (image_url, category_id, created_at) và camelCase (image, categoryId, createdAt).
 */
function pick(obj, ...keys) {
  if (!obj) return undefined
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key]
  }
  return undefined
}

export function normalizeCategory(c) {
  if (!c) return null
  return {
    id: Number(c.id),
    name: c.name ?? '',
    type: c.type ?? 'product', // tương thích Admin: 'product' | 'news'
    description: c.description ?? '',
    icon: c.icon ?? '',
  }
}

export function normalizeProduct(p) {
  if (!p) return null
  const price = Number(p.price ?? 0)
  const originalPriceRaw = pick(p, 'original_price', 'originalPrice')
  const originalPrice = originalPriceRaw ? Number(originalPriceRaw) : null
  const stockRaw = pick(p, 'stock', 'quantity')

  return {
    id: Number(p.id),
    name: p.name ?? '',
    brand: p.brand ?? 'TechHub',
    price,
    originalPrice: originalPrice && originalPrice > price ? originalPrice : null,
    description: p.description ?? '',
    shortDesc: pick(p, 'short_desc', 'shortDesc') ?? '',
    imageUrl: pick(p, 'image_url', 'imageUrl', 'image') ?? '',
    categoryId: Number(pick(p, 'category_id', 'categoryId') ?? p.category?.id ?? 0) || null,
    categoryName: pick(p, 'category_name', 'categoryName') ?? p.category?.name ?? '',
    stock: stockRaw !== undefined ? Number(stockRaw) : 10,
    status: p.status ?? 'active', // 'active' | 'hidden'
    rating: Number(p.rating ?? 4.8),
    reviewCount: Number(pick(p, 'review_count', 'reviewCount') ?? 12),
    badge: p.badge ?? '',
    featured: Boolean(p.featured),
    specs: p.specs && typeof p.specs === 'object' ? p.specs : null,
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    tags: Array.isArray(p.tags) ? p.tags : [],
    warranty: p.warranty ?? 'Bảo hành chính hãng 12 tháng, 1 đổi 1 trong 30 ngày',
    createdAt: pick(p, 'created_at', 'createdAt') ?? null,
  }
}

export function normalizeNews(n) {
  if (!n) return null
  const content = n.content ?? ''
  return {
    id: Number(n.id),
    title: n.title ?? '',
    summary: n.summary ?? '',
    content,
    imageUrl: pick(n, 'image_url', 'imageUrl', 'image') ?? '',
    categoryId: Number(pick(n, 'category_id', 'categoryId') ?? n.category?.id ?? 0) || null,
    categoryName: pick(n, 'category_name', 'categoryName') ?? n.category?.name ?? '',
    author: n.author ?? 'Ban biên tập TechHub',
    status: n.status ?? 'published', // 'published' | 'draft'
    views: Number(n.views ?? 240),
    readMinutes: Number(pick(n, 'read_minutes', 'readMinutes')) || estimateReadTime(content || n.summary),
    featured: Boolean(n.featured),
    tags: Array.isArray(n.tags) ? n.tags : [],
    relatedProductIds: Array.isArray(pick(n, 'related_product_ids', 'relatedProductIds'))
      ? pick(n, 'related_product_ids', 'relatedProductIds')
      : [],
    createdAt: pick(n, 'created_at', 'createdAt') ?? null,
  }
}

export function normalizeUser(u) {
  if (!u) return null
  return {
    id: Number(u.id),
    fullName: pick(u, 'full_name', 'fullName') ?? '',
    username: u.username ?? '',
    email: u.email ?? '',
    role: u.role ?? 'user',
  }
}

export function unwrapItem(body) {
  if (body && typeof body === 'object' && body.data && !Array.isArray(body.data)) {
    return body.data
  }
  return body
}

/**
 * Chuẩn hóa kết quả danh sách từ nhiều kiểu Backend khác nhau:
 * 1. Hợp đồng chuẩn: { data: [...], pagination: { page, limit, total, totalPages } }
 * 2. Spring Boot Page: { content: [...], totalElements, totalPages, number, size }
 * 3. Mảng thuần (kiểu admin-product-news): [...] -> tự động lọc, sắp xếp và phân trang phía client!
 */
export function normalizeList(body, normalizeItem, params = {}, clientFilterFn = null) {
  if (Array.isArray(body)) {
    let items = body.map(normalizeItem).filter(Boolean)
    if (clientFilterFn) items = clientFilterFn(items, params)

    const limit = Math.max(1, Number(params.limit) || items.length || 1)
    const total = items.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const page = Math.min(Math.max(1, Number(params.page) || 1), totalPages)
    const sliced = params.limit ? items.slice((page - 1) * limit, page * limit) : items

    return {
      items: sliced,
      pagination: { page, limit, total, totalPages },
    }
  }

  const rawItems = body?.data ?? body?.items ?? body?.content ?? []
  const p = body?.pagination ?? {}
  const total = Number(p.total ?? body?.total ?? body?.totalElements ?? rawItems.length)
  const limit = Number(p.limit ?? body?.limit ?? body?.size ?? params.limit ?? (rawItems.length || 1))
  const page = Number(
    p.page ?? body?.page ?? (body?.number !== undefined ? body.number + 1 : params.page ?? 1),
  )
  const totalPages = Number(p.totalPages ?? body?.totalPages ?? Math.max(1, Math.ceil(total / limit)))

  return {
    items: rawItems.map(normalizeItem).filter(Boolean),
    pagination: { page, limit, total, totalPages },
  }
}

// Lọc & sắp xếp dự phòng cho trường hợp Backend trả về mảng thuần chưa phân trang
export function clientFilterProducts(items, query = {}) {
  let list = items.filter((p) => p.status !== 'hidden')
  if (query.search) {
    const kw = removeVietnameseTones(query.search)
    list = list.filter((p) =>
      removeVietnameseTones(`${p.name} ${p.brand} ${p.categoryName} ${p.description}`).includes(kw),
    )
  }
  if (query.categoryId) list = list.filter((p) => String(p.categoryId) === String(query.categoryId))
  if (query.minPrice) list = list.filter((p) => p.price >= Number(query.minPrice))
  if (query.maxPrice) list = list.filter((p) => p.price <= Number(query.maxPrice))
  if (query.inStock === 'true' || query.inStock === true) list = list.filter((p) => p.stock > 0)

  if (query.sort === 'price_asc') list.sort((a, b) => a.price - b.price)
  else if (query.sort === 'price_desc') list.sort((a, b) => b.price - a.price)
  else if (query.sort === 'rating') list.sort((a, b) => b.rating - a.rating)
  else list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  return list
}

export function clientFilterNews(items, query = {}) {
  let list = items.filter((n) => n.status !== 'draft')
  if (query.search) {
    const kw = removeVietnameseTones(query.search)
    list = list.filter((n) =>
      removeVietnameseTones(`${n.title} ${n.summary} ${n.author} ${n.categoryName}`).includes(kw),
    )
  }
  if (query.categoryId) list = list.filter((n) => String(n.categoryId) === String(query.categoryId))
  if (query.sort === 'popular') list.sort((a, b) => b.views - a.views)
  else list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  return list
}

export function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
}
