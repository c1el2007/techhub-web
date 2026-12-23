# TechHub — Website Giới Thiệu Sản Phẩm & Tin Tức Công Nghệ

> **Học phần:** Công nghệ Web — Trường Đại học Thăng Long (TLU)  
> **Đề tài 10 — Nhóm 2:** Website giới thiệu sản phẩm & tin tức công nghệ (React 19 + Vite + Bootstrap 5 + Reactstrap + Node.js/Express 5 + Multer + JWT + MySQL 8)

## Phân công & Tích hợp đầy đủ 4 thành viên nhóm 2

| Thành viên | Phần phụ trách đã tích hợp trong repository | Thư mục / Tệp chính |
| --- | --- | --- |
| **Nguyễn Quang An** | Giao diện người dùng (Trang chủ, Sản phẩm, Tin tức, So sánh, Gợi ý thông minh, Đã lưu, Dark Mode, bộ 27 ảnh), tầng Axios & chuẩn hóa API, ghép tài liệu | `frontend/src/pages/`, `frontend/src/components/`, `frontend/public/images/` |
| **Phạm Văn Anh Tài** | Backend REST API (Express 5 + `mysql2` + `bcryptjs` + JWT), thiết kế CSDL MySQL 8 (`schema.sql`, `seed.sql`), kiểm thử API & Postman Collection | `backend/src/`, `database/`, `docs/` |
| **Đàm Văn Thanh** | Giao diện Quản trị (Đăng nhập, Tổng quan, CRUD Sản phẩm, Tin tức, Danh mục, Người dùng) | `frontend/src/admin/pages/`, `frontend/src/admin/components/SideBar.jsx`, `admin.css` |
| **Vũ Duy Phước** | Tích hợp Admin vào `/admin/*`, phân quyền JWT (`auth.js`, `?all=1`), tải ảnh (`upload.js` + `ImageUpload.jsx`), tìm kiếm & phân trang Admin, kiểm thử & hướng dẫn deploy AWS EC2/Nginx | `backend/src/auth.js`, `backend/src/upload.js`, `frontend/src/admin/`, `frontend/src/auth/`, `docs/DEPLOY_AWS_EC2.md` |

---

## Cấu trúc thư mục dự án

```text
techhub-web/
├── frontend/                     # Ứng dụng React 19 + Vite (gộp cả trang Người dùng & /admin)
│   ├── public/images/            # 27 ảnh sản phẩm, tin tức & hero (khớp 100% database/seed.sql)
│   ├── src/
│   │   ├── pages/                # Giao diện người dùng (/, /products, /news, /compare, /saved, /contact)
│   │   ├── admin/                # Giao diện Quản trị lazy-load (/admin/dashboard, products, news, categories, users)
│   │   ├── api/                  # axiosClient (tự gắn JWT + auto logout 401), productApi, newsApi, categoryApi, userApi, authApi, uploadApi
│   │   ├── auth/                 # session.js quản lý phiên đăng nhập
│   │   └── mock/                 # Dữ liệu mẫu & mockAdapter đầy đủ cho chế độ npm run dev:mock
│   ├── e2e/ui_test.py            # Kiểm thử tự động Desktop + Mobile + Admin bằng Playwright
│   ├── nginx.conf                # Cấu hình Nginx AWS EC2 (/, /api/, /uploads/)
│   └── Dockerfile
├── backend/                      # REST API Node.js + Express 5 + MySQL 8
│   ├── src/                      # app.js, server.js, db.js, auth.js, upload.js, crud.js, resources.js
│   ├── test/api.test.js          # Kiểm thử tích hợp API (node --test)
│   ├── .env.example
│   └── Dockerfile
├── database/                     # Cơ sở dữ liệu MySQL 8
│   ├── schema.sql                # 4 bảng: categories, products, news, users
│   └── seed.sql                  # 9 danh mục, 17 sản phẩm, 11 tin tức, 3 tài khoản mẫu
├── docs/                         # Tài liệu BTL & kiểm thử
│   ├── README.md                 # Tài liệu API & ERD
│   ├── DATABASE_REPORT.md        # Báo cáo thiết kế & triển khai CSDL (Chương 2)
│   ├── DEPLOY_AWS_EC2.md         # Hướng dẫn triển khai AWS EC2 + Nginx + PM2 & Test Cases (Chương 5)
│   └── TechHub.postman_collection.json
├── deploy/nginx.docker.conf      # Cấu hình Nginx riêng cho Docker Compose
├── scripts/dev.mjs               # Chạy song song Backend (:5000) + Frontend (:5173)
├── docker-compose.yml            # Chạy toàn bộ stack (MySQL 8 + API + Nginx) bằng 1 lệnh
└── package.json                  # Script tiện ích cấp gốc
```

---

## Hướng dẫn cài đặt & chạy cục bộ

### Yêu cầu môi trường
- **Node.js 20+** (khuyến nghị Node 22 LTS) và **npm 10+**
- **MySQL 8.0+** (hoặc dùng Docker Desktop ở Cách 3)

### Cách 1: Chạy Full-stack (MySQL 8 + Backend + Frontend + Admin)

**Bước 1 — Khởi tạo CSDL MySQL:**
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'techhub'@'localhost' IDENTIFIED BY 'doi_mat_khau_nay'; CREATE USER IF NOT EXISTS 'techhub'@'127.0.0.1' IDENTIFIED BY 'doi_mat_khau_nay'; GRANT ALL PRIVILEGES ON techhub.* TO 'techhub'@'localhost'; GRANT ALL PRIVILEGES ON techhub.* TO 'techhub'@'127.0.0.1'; FLUSH PRIVILEGES;"
```

**Bước 2 — Cấu hình biến môi trường Backend:**
```bash
# macOS / Linux
cp backend/.env.example backend/.env

# Windows PowerShell
Copy-Item backend\.env.example backend\.env
```
Mở `backend/.env`, điền `DB_PASSWORD` khớp với bước 1 và đổi `JWT_SECRET` thành chuỗi bí mật của bạn (`AUTH_REQUIRED=true` đã bật mặc định để bảo vệ API ghi và upload ảnh).

**Bước 3 — Cài đặt thư viện & chạy đồng thời Backend + Frontend:**
```bash
npm run install:all
npm run dev
```
- **Trang người dùng:** `http://localhost:5173`
- **Trang quản trị (Admin):** `http://localhost:5173/admin` (đăng nhập mẫu: `admin@techhub.vn` / `admin123`)
- **Kiểm tra sức khỏe API:** `http://localhost:5000/api/health` → `{"status":"ok"}`

---

### Cách 2: Chạy nhanh giao diện bằng Mock Data (chưa cần cài MySQL)

Toàn bộ trang người dùng **và** trang Quản trị `/admin` (đăng nhập, tìm kiếm, phân trang, CRUD, upload ảnh giả lập) đều hoạt động ở chế độ Mock:
```bash
npm --prefix frontend install
npm run dev:mock
```
Mở `http://localhost:5173` (người dùng) hoặc `http://localhost:5173/admin` (`admin@techhub.vn` / `admin123` hoặc `khoa.tm@techhub.vn` / `editor123`).

---

### Cách 3: Chạy toàn bộ hệ thống bằng Docker (1 lệnh duy nhất)

```bash
docker compose up --build
```
Docker tự khởi tạo MySQL 8 + nạp sẵn `schema.sql` và `seed.sql`, bật Backend API (`:5000`, lưu ảnh upload bền vững trong volume `backend_uploads`) và Nginx Frontend + Admin tại `http://localhost:8080`.

---

## Kiểm tra chất lượng & Kiểm thử

```bash
# Kiểm tra cú pháp & lint mã nguồn Frontend + Admin (oxlint)
npm run lint

# Build bản production (tách riêng chunk lazy-load cho /admin)
npm run build

# Chạy bộ test API Backend (chỉ chạy trên CSDL thử/local)
npm run test:backend
```

## Tài liệu chi tiết trong thư mục `docs/`
- [docs/README.md](docs/README.md) — Đặc tả REST API, bảo mật JWT, tải ảnh & ERD
- [docs/DATABASE_REPORT.md](docs/DATABASE_REPORT.md) — Báo cáo thiết kế & triển khai CSDL MySQL 8
- [docs/DEPLOY_AWS_EC2.md](docs/DEPLOY_AWS_EC2.md) — Hướng dẫn triển khai AWS EC2 + Nginx + PM2 & bảng Test Cases
- [docs/TechHub.postman_collection.json](docs/TechHub.postman_collection.json) — Bộ kiểm thử Postman (tự lưu `{{token}}` sau khi đăng nhập)
