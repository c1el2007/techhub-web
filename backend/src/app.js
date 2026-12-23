import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { checkRole } from './auth.js'
import upload, { UPLOAD_DIR } from './upload.js'
import db from './db.js'
import crud, { HttpError } from './crud.js'
import resources from './resources.js'

const app = express()
const secret = process.env.JWT_SECRET
const authRequired = process.env.AUTH_REQUIRED === 'true'
if (authRequired && !secret) throw new Error('Thiếu JWT_SECRET')

const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173,http://localhost:4173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)
app.use(cors({ origin: corsOrigins }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', async (req, res) => {
  await db.query('SELECT 1')
  res.json({ status: 'ok' })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Nhập email và mật khẩu')
  const [[u]] = await db.query('SELECT * FROM users WHERE email = ?', [email])
  if (!u || !(await bcrypt.compare(password, u.password_hash))) throw new HttpError(401, 'Sai email hoặc mật khẩu')
  if (u.role === 'user') throw new HttpError(403, 'Tài khoản không có quyền quản trị')
  const token = secret ? jwt.sign({ id: u.id, role: u.role }, secret, { expiresIn: '8h' }) : undefined
  res.json({ user: { id: u.id, fullName: u.full_name, username: u.username, email: u.email, role: u.role, token } })
})

// AUTH_REQUIRED=true: ghi dữ liệu cần admin/editor, mục người dùng chỉ admin
const guard = name => (req, res, next) => {
  if (!authRequired || (req.method === 'GET' && name !== 'users')) return next()
  checkRole(req, name === 'users' ? ['admin'] : ['admin', 'editor'])
  next()
}

// Trang Admin gọi kèm ?all=1: chỉ admin/editor mới được xem bản ẩn, bản nháp
const staffView = (req, res, next) => {
  if (req.method === 'GET' && req.query.all) {
    if (authRequired) checkRole(req, ['admin', 'editor'])
    req.showAll = true
  }
  next()
}

app.use('/api/upload', upload)
app.use('/uploads', express.static(UPLOAD_DIR))

for (const [name, cfg] of Object.entries(resources)) app.use(`/api/${name}`, guard(name), staffView, crud(name, cfg))

app.use((req, res) => res.status(404).json({ message: 'API không tồn tại' }))

const dbErrors = {
  ER_DUP_ENTRY: [409, 'Dữ liệu bị trùng (tên, email hoặc tên đăng nhập)'],
  ER_ROW_IS_REFERENCED_2: [409, 'Danh mục đang có sản phẩm/tin tức, không thể xóa'],
}
app.use((err, req, res, next) => {
  let [status, message] = dbErrors[err.code] ?? [err.status || 500, err.message]
  if (err.type === 'entity.parse.failed') message = 'JSON không hợp lệ'
  if (status >= 500) { console.error(err); message = 'Lỗi máy chủ' }
  res.status(status).json({ message })
})

export default app
