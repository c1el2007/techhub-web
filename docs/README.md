# Tài liệu Backend & REST API TechHub

> **Phụ trách chính:** Phạm Văn Anh Tài (Backend + MySQL 8) & Vũ Duy Phước (Tích hợp JWT, `?all=1`, Upload ảnh Multer)

## 1. Chạy cục bộ (Node 20+, MySQL 8)

```bash
mysql -u root -p < database/schema.sql     # xóa và tạo lại 4 bảng
mysql -u root -p < database/seed.sql       # nạp dữ liệu mẫu (đã chuẩn hóa DATE cho MySQL 8 Strict Mode)
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'techhub'@'localhost' IDENTIFIED BY 'doi_mat_khau_nay'; CREATE USER IF NOT EXISTS 'techhub'@'127.0.0.1' IDENTIFIED BY 'doi_mat_khau_nay'; GRANT ALL PRIVILEGES ON techhub.* TO 'techhub'@'localhost'; GRANT ALL PRIVILEGES ON techhub.* TO 'techhub'@'127.0.0.1'; FLUSH PRIVILEGES;"

cd backend
cp .env.example .env      # sửa DB_PASSWORD và JWT_SECRET
npm install
npm run dev               # http://localhost:5000/api/health
npm test                  # chỉ chạy trên CSDL thử/local
```

Tài khoản mẫu trong `seed.sql` (đổi mật khẩu trước khi deploy public):
- `admin@techhub.vn` / `admin123` (vai trò `admin` — toàn quyền kể cả quản lý người dùng)
- `khoa.tm@techhub.vn`, `ha.lt@techhub.vn` (vai trò `editor` — quản lý sản phẩm, tin tức, danh mục, tải ảnh)

## 2. Kết nối Frontend & Admin tích hợp

Giao diện người dùng và trang Quản trị (`/admin/*`) đã được gộp chung vào `frontend/`.
Vite dev server tự động chuyển tiếp cả `/api` và `/uploads` sang `VITE_PROXY_TARGET` (mặc định `http://localhost:5000`).

## 3. Bảng REST API (tiền tố `/api`)

| Method | Đường dẫn | Quyền (`AUTH_REQUIRED=true`) | Ghi chú |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Công khai | Kiểm tra server + kết nối MySQL |
| `POST` | `/api/auth/login` | Công khai | `{ email, password }` → `{ user: { ..., token } }` (JWT 8h) |
| `POST` | `/api/upload` | **Luôn cần** `admin`/`editor` | `multipart/form-data` field `image` (JPG/PNG/WEBP/GIF ≤ 2 MB) → `{ url: "/uploads/..." }` |
| `GET` | `/uploads/:filename` | Công khai | Phục vụ tệp ảnh đã tải lên từ `backend/uploads/` |
| `GET` | `/api/products`, `/api/news` | Công khai (thêm `?all=1` cần `admin`/`editor`) | Mặc định chỉ trả `active`/`published`; có `page`/`limit` trả `{ data, pagination }` |
| `GET` | `/api/products/:id`, `/api/news/:id` | Công khai (ẩn `hidden`/`draft` trừ khi có `?all=1`) | Chi tiết 1 bản ghi |
| `GET` | `/api/categories` | Công khai | Lọc `?type=product\|news`, tìm kiếm `?search=`, phân trang `?page=&limit=` |
| `GET` | `/api/users` | `admin` | Tìm kiếm `?search=`, phân trang `?page=&limit=`; không bao giờ trả `password_hash` |
| `POST / PUT / DELETE` | `/api/{products\|news\|categories}` | `admin`, `editor` | Tạo (`201`), cập nhật từng phần (`200`), xóa (`200`; danh mục đang dùng: `409`) |
| `POST / PUT / DELETE` | `/api/users` | `admin` | Quản lý tài khoản, tự băm mật khẩu bằng `bcryptjs` |

**Bộ lọc hỗ trợ:** `search`, `categoryId`, `sort` (`price_asc`, `price_desc`, `rating`, `popular`), `minPrice`, `maxPrice`, `inStock=true`, `type` (danh mục), `all=1` (xem cả bản ẩn/nháp cho trang Quản trị).

## 4. Bảo mật & Triển khai

- Mặc định trong `backend/.env.example`, `AUTH_REQUIRED=true`: toàn bộ thao tác ghi dữ liệu, `GET /api/users` và `?all=1` đều yêu cầu header `Authorization: Bearer <token>`.
- API `/api/upload` luôn yêu cầu JWT hợp lệ (`admin`/`editor`) kể cả khi `AUTH_REQUIRED=false`.
- Xem chi tiết triển khai AWS EC2 + Nginx + PM2 tại [DEPLOY_AWS_EC2.md](DEPLOY_AWS_EC2.md) và báo cáo CSDL tại [DATABASE_REPORT.md](DATABASE_REPORT.md).

## 5. Sơ đồ ERD tổng quan

```mermaid
erDiagram
  categories ||--o{ products : "có"
  categories ||--o{ news : "có"
  categories {
    int id PK
    string name
    enum type
  }
  products {
    int id PK
    int category_id FK
    string name
    bigint price
    int stock
    enum status
  }
  news {
    int id PK
    int category_id FK
    string title
    enum status
  }
  users {
    int id PK
    string email UK
    string password_hash
    enum role
  }
```
