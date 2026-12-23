import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from './db.js'

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const fail = (message, status = 400) => { throw new HttpError(status, message) }

// Kiểm tra + chuyển dữ liệu client thành { cột: giá trị }
function validate(fields, body = {}, creating) {
  const data = {}
  for (const [key, [col, type, opt]] of Object.entries(fields)) {
    let v = body[key]
    if (type === 'readonly') continue
    if (v === undefined) {
      if (creating && opt.required) fail(`Thiếu trường ${key}`)
      continue
    }
    if (v === null || (v === '' && type === 'int')) {
      if (opt.required) fail(`Thiếu trường ${key}`)
      if (opt.nullable) data[col] = null
      continue
    }
    if (type === 'text') {
      if (typeof v !== 'string') fail(`${key} phải là chuỗi`)
      v = v.trim()
      if (opt.required && !v) fail(`${key} không được để trống`)
      if (v.length > opt.max) fail(`${key} tối đa ${opt.max} ký tự`)
      if (opt.email && !/^\S+@\S+\.\S+$/.test(v)) fail('Email không hợp lệ')
    } else if (type === 'int') {
      v = Number(v)
      if (!Number.isSafeInteger(v) || v < (opt.min ?? 0)) fail(`${key} phải là số nguyên từ ${opt.min ?? 0}`)
    } else if (type === 'enum') {
      if (!opt.values.includes(v)) fail(`${key} chỉ nhận: ${opt.values.join(', ')}`)
    } else if (type === 'bool') v = v === true || v === 1 || v === 'true'
    else v = JSON.stringify(v)
    data[col] = v
  }
  return data
}

export default function crud(table, cfg) {
  const router = Router()
  const select = [
    't.id',
    ...Object.entries(cfg.fields).map(([k, [col]]) => `t.${col} AS \`${k}\``),
    ...(cfg.categoryType ? ['c.name AS categoryName', "DATE_FORMAT(t.created_at,'%Y-%m-%d') AS createdAt"] : []),
  ].join(', ')
  const from = `FROM ${table} t` + (cfg.categoryType ? ' LEFT JOIN categories c ON c.id = t.category_id' : '')

  // Đổi kiểu cho đúng JSON (BOOLEAN là 0/1, DECIMAL là chuỗi...)
  const format = row => {
    for (const [k, [, type]] of Object.entries(cfg.fields)) {
      if (type === 'json' && typeof row[k] === 'string') row[k] = JSON.parse(row[k])
      if (type === 'bool') row[k] = Boolean(row[k])
    }
    if ('rating' in row) row.rating = Number(row.rating)
    return row
  }
  const idOf = req => /^\d+$/.test(req.params.id) ? Number(req.params.id) : fail('id không hợp lệ')
  const findOne = async id => {
    const [rows] = await db.query(`SELECT ${select} ${from} WHERE t.id = ?`, [id])
    return rows[0] ? format(rows[0]) : fail('Không tìm thấy dữ liệu', 404)
  }

  async function prepare(body, creating, id) {
    const data = validate(cfg.fields, body, creating)
    if (cfg.categoryType && data.category_id) {
      const [c] = await db.query('SELECT 1 FROM categories WHERE id = ? AND type = ?', [data.category_id, cfg.categoryType])
      if (!c.length) fail('Danh mục không tồn tại hoặc sai loại')
    }
    if (table === 'categories' && !creating && data.type) {
      const [[used]] = await db.query(
        'SELECT (SELECT COUNT(*) FROM products WHERE category_id = ?) p, (SELECT COUNT(*) FROM news WHERE category_id = ?) n', [id, id])
      if ((data.type === 'news' && used.p) || (data.type === 'product' && used.n)) fail('Danh mục đang được dùng, không đổi loại được', 409)
    }
    if (table === 'users') {
      const pw = body?.password
      if (creating && !pw) fail('Thiếu mật khẩu')
      if (pw) {
        if (typeof pw !== 'string' || pw.length < 6) fail('Mật khẩu tối thiểu 6 ký tự')
        data.password_hash = await bcrypt.hash(pw, 10)
      }
    }
    return data
  }

  router.get('/', async (req, res) => {
    const q = req.query
    const where = [], params = []
    const add = (sql, ...v) => { where.push(sql); params.push(...v) }
    const paged = Boolean(q.page || q.limit)
    if (table === 'categories' && q.type) add('t.type = ?', String(q.type))
    if (cfg.public && !req.showAll) add('t.status = ?', cfg.public) // trang người dùng: bỏ hidden/draft
    if (cfg.search && q.search) add(`(${cfg.search.map(c => `${c} LIKE ?`).join(' OR ')})`, ...cfg.search.map(() => `%${q.search}%`))
    if (cfg.categoryType && q.categoryId) add('t.category_id = ?', Number(q.categoryId) || 0)
    if (table === 'products') {
      if (q.minPrice) add('t.price >= ?', Number(q.minPrice) || 0)
      if (q.maxPrice) add('t.price <= ?', Number(q.maxPrice) || 0)
      if (q.inStock === 'true') add('t.stock > 0')
    }
    const filter = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const order = cfg.sorts && Object.hasOwn(cfg.sorts, q.sort) ? `${cfg.sorts[q.sort]}, t.id DESC` : cfg.order
    const sql = `SELECT ${select} ${from} ${filter} ORDER BY ${order}`

    // Không có page/limit -> mảng thuần (trang Admin)
    if (!paged) {
      const [rows] = await db.query(sql, params)
      return res.json(rows.map(format))
    }
    const limit = Math.min(100, Math.max(1, parseInt(q.limit) || 10))
    const [[{ total }]] = await db.query(`SELECT COUNT(*) total ${from} ${filter}`, params)
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const page = Math.min(totalPages, Math.max(1, parseInt(q.page) || 1))
    const [rows] = await db.query(`${sql} LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit])
    res.json({ data: rows.map(format), pagination: { page, limit, total, totalPages } })
  })

  router.get('/:id', async (req, res) => {
    const item = await findOne(idOf(req))
    if (cfg.public && !req.showAll && item.status !== cfg.public) fail('Không tìm thấy dữ liệu', 404)
    res.json(item)
  })

  router.post('/', async (req, res) => {
    const data = await prepare(req.body, true)
    const [r] = await db.query(`INSERT INTO ${table} SET ?`, [data])
    res.status(201).json(await findOne(r.insertId))
  })

  router.put('/:id', async (req, res) => {
    const id = idOf(req)
    await findOne(id)
    const data = await prepare(req.body, false, id)
    if (Object.keys(data).length) await db.query(`UPDATE ${table} SET ? WHERE id = ?`, [data, id])
    res.json(await findOne(id))
  })

  router.delete('/:id', async (req, res) => {
    const [r] = await db.query(`DELETE FROM ${table} WHERE id = ?`, [idOf(req)])
    if (!r.affectedRows) fail('Không tìm thấy dữ liệu', 404)
    res.json({ message: 'Đã xóa' })
  })

  return router
}
