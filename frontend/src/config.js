// Cấu hình trung tâm của Frontend (đọc từ biến môi trường .env.*)
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:3000'

export const SITE_NAME = 'TechHub'
export const SITE_TAGLINE = 'Thiết bị công nghệ chính hãng & Tin tức công nghệ'

export const PAGE_SIZE = {
  products: 8,
  news: 6,
}

export const CONTACT = {
  phone: '1900 6868',
  hotlineDisplay: '024 3852 2201',
  email: 'lienhe@techhub.vn',
  address: '175 Tây Sơn, Đống Đa, Hà Nội',
  hours: '08:00 – 21:30 (Tất cả các ngày trong tuần)',
}

export const TEAM_INFO = {
  course: 'Công nghệ Web — Trường Đại học Thủy lợi (TLU)',
  topic: 'Đề tài 10 — Nhóm 2: Website giới thiệu sản phẩm & tin tức',
  frontendAuthor: 'Nguyễn Quang An',
  members: [
    { name: 'Nguyễn Quang An', role: 'Frontend người dùng (React + Bootstrap 5) & Ghép tài liệu' },
    { name: 'Phạm Văn Anh Tài', role: 'Backend API (Node.js/Express) & CSDL MySQL' },
    { name: 'Đàm Văn Thanh', role: 'Giao diện Quản trị (Admin CRUD)' },
    { name: 'Vũ Duy Phước', role: 'Phân tích (BA), Tích hợp, Kiểm thử & Deploy AWS/Nginx' },
  ],
}
