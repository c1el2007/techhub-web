import jwt from 'jsonwebtoken'
import { HttpError } from './crud.js'

// Đọc JWT từ header Authorization, ném lỗi nếu thiếu, hết hạn hoặc sai quyền
export function checkRole(req, roles) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()
  let user
  try {
    if (!token || !process.env.JWT_SECRET) throw new Error('missing')
    user = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new HttpError(401, 'Vui lòng đăng nhập lại')
  }
  if (!roles.includes(user.role)) throw new HttpError(403, 'Không đủ quyền')
  return user
}
