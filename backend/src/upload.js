import { Router } from 'express'
import multer from 'multer'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkRole } from './auth.js'
import { HttpError } from './crud.js'

export const UPLOAD_DIR = fileURLToPath(new URL('../uploads', import.meta.url))
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

// Đuôi file do máy chủ đặt theo loại ảnh, không dùng tên người dùng gửi lên
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }
const BAD_FILE = 'Chỉ nhận ảnh JPG, PNG, WEBP, GIF tối đa 2 MB'

const receive = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => cb(null, Object.hasOwn(EXT, file.mimetype)),
}).single('image')

const router = Router()

// Upload luôn cần đăng nhập (admin/editor), kể cả khi AUTH_REQUIRED=false
router.post('/', (req, res, next) => {
  checkRole(req, ['admin', 'editor'])
  receive(req, res, (err) => {
    if (err || !req.file) return next(new HttpError(400, BAD_FILE))
    res.status(201).json({ url: `/uploads/${req.file.filename}` })
  })
})

export default router
