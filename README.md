# TechHub — Website Giới Thiệu Sản Phẩm & Tin Tức Công Nghệ

> **Học phần:** Công nghệ Web — Trường Đại học Thủy lợi (TLU)  
> **Đề tài 10 — Nhóm 2:** Website giới thiệu sản phẩm & tin tức công nghệ (React 19 + Vite + Bootstrap 5 + Node.js/Express + MySQL 8)

## Phân công thành viên nhóm 2

| Thành viên | Vai trò chính | Thư mục / Phạm vi |
| --- | --- | --- |
| **Nguyễn Quang An** | Frontend người dùng (React + Bootstrap 5 + Axios), kiểm thử UI & ghép tài liệu | `frontend/` |
| **Phạm Văn Anh Tài** | Backend REST API (Node.js/Express) & thiết kế CSDL MySQL 8 | `backend/`, `database/`, `docs/` |
| **Đàm Văn Thanh** | Giao diện Quản trị (Admin CRUD Sản phẩm, Tin tức, Danh mục, Người dùng) | Tích hợp vào `/admin` hoặc thư mục `admin/` (cổng `3000`) |
| **Vũ Duy Phước** | Phân tích yêu cầu (BA), chức năng bổ sung, tích hợp, kiểm thử & deploy AWS EC2 + Nginx | Tích hợp toàn hệ thống, `deploy/`, Nginx + PM2 |

---

## Cấu trúc thư mục dự án

```text
techhub-web/
├── frontend/                  # Giao diện người dùng (React 19 + Vite + Bootstrap 5)
│   ├── public/images/         # 27 ảnh sản phẩm, tin tức và hero (khớp 100% seed.sql)
│   ├── src/                   # Components, Pages, API client (Axios + normalize), Mock fallback
│   ├── nginx.conf             # Cấu hình Nginx cho AWS EC2 (proxy /api/ -> 127.0.0.1:5000)
│   └── Dockerfile
├── backend/                   # REST API (Node.js + Express 5 + mysql2 + JWT + bcryptjs)
│   ├── src/                   # app.js, server.js, db.js, crud.js, resources.js
│   ├── test/api.test.js       # Bộ kiểm thử tích hợp API (node --test)
│   ├── .env.example
│   └── Dockerfile
├── database/                  # Cơ sở dữ liệu MySQL 8
│   ├── schema.sql             # 4 bảng: categories, products, news, users
│   └── seed.sql               # 9 danh mục, 17 sản phẩm, 11 tin tức, 3 tài khoản mẫu
├── docs/                      # Tài liệu kỹ thuật Backend & kiểm thử API
│   ├── README.md              # Tài liệu chi tiết Backend, ERD, bảo mật JWT & EC2
│   └── TechHub.postman_collection.json
├── deploy/nginx.docker.conf   # Cấu hình Nginx cho Docker Compose
├── scripts/dev.mjs            # Chạy song song Backend (5000) + Frontend (5173)
├── docker-compose.yml         # Chạy toàn bộ stack (MySQL + API + Web) bằng 1 lệnh
└── package.json               # Các lệnh tiện ích dùng chung cho cả nhóm
```

---

## Hướng dẫn cài đặt & chạy cục bộ

### Yêu cầu môi trường
- **Node.js 20+** (khuyến nghị Node 22 LTS) và **npm 10+**
- **MySQL 8.0+** (hoặc dùng Docker Desktop ở Cách 3)

### Cách 1: Chạy Full-stack (MySQL 8 + Backend + Frontend)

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
Mở `backend/.env` và cập nhật `DB_PASSWORD`, `JWT_SECRET` khớp với tài khoản MySQL bạn vừa tạo.

**Bước 3 — Cài đặt thư viện cho cả Backend & Frontend:**
```bash
npm run install:all
```

**Bước 4 — Chạy đồng thời Backend (cổng `5000`) và Frontend (cổng `5173`):**
```bash
npm run dev
```
- Giao diện người dùng: `http://localhost:5173` (Vite tự proxy `/api/*` sang `http://localhost:5000`)
- Kiểm tra sức khỏe API: `http://localhost:5000/api/health` → `{"status":"ok"}`
- Cổng Admin Gateway: `http://localhost:5173/admin`

> Hoặc chạy từng phần ở 2 terminal riêng: `npm run dev:backend` và `npm run dev:frontend`.

---

### Cách 2: Chạy nhanh Frontend bằng dữ liệu mẫu (chưa cần cài MySQL)

Dành cho thành viên chỉ chỉnh sửa giao diện UI:
```bash
npm --prefix frontend install
npm run dev:mock
```
Mở `http://localhost:5173` — Frontend sẽ đọc `.env.mock` (`VITE_USE_MOCK=true`) và chạy hoàn toàn bằng dữ liệu mẫu đồng bộ sẵn trong `frontend/src/mock/`.

---

### Cách 3: Chạy toàn bộ hệ thống bằng Docker (1 lệnh duy nhất)

Nếu máy đã cài **Docker Desktop**:
```bash
docker compose up --build
```
Docker tự động khởi tạo MySQL 8, nạp sẵn `database/schema.sql` + `database/seed.sql`, bật Express API tại `http://localhost:5000/api/health` và Nginx Frontend tại `http://localhost:8080`.

---

## Tài khoản mẫu & Danh sách API

- **Tài khoản quản trị mẫu** (đổi mật khẩu trước khi deploy public): `admin@techhub.vn` / `admin123`
- **Postman Collection:** Import file `docs/TechHub.postman_collection.json` vào Postman để thử toàn bộ API.

| Method | Đường dẫn | Mô tả |
| --- | --- | --- |
| `GET` | `/api/health` | Kiểm tra kết nối Backend & MySQL |
| `POST` | `/api/auth/login` | Đăng nhập quản trị (`{ email, password }` → `{ user }` kèm JWT `token`) |
| `GET` | `/api/categories?type=product\|news` | Lấy danh sách danh mục |
| `GET` | `/api/products?search=&categoryId=&sort=&minPrice=&maxPrice=&inStock=&page=&limit=` | Danh sách sản phẩm (có `page`/`limit` tự lọc `status='active'` & trả `{ data, pagination }`; không có thì trả mảng cho Admin) |
| `GET` | `/api/news?search=&categoryId=&sort=&page=&limit=` | Danh sách tin tức (có `page`/`limit` tự lọc `status='published'`) |
| `GET` | `/api/{products\|news\|categories\|users}/:id` | Chi tiết 1 bản ghi |
| `POST / PUT / DELETE` | `/api/{products\|news\|categories\|users}` | CRUD quản trị (bật `AUTH_REQUIRED=true` trước khi deploy public) |

Xem chi tiết kiến trúc Backend, ERD và hướng dẫn bảo vệ JWT tại [`docs/README.md`](docs/README.md).

---

## Kiểm tra chất lượng & Kiểm thử

```bash
# Kiểm tra cú pháp & lint mã nguồn Frontend (oxlint)
npm run lint

# Build bản production cho Frontend
npm run build

# Chạy bộ test API Backend (lưu ý: chỉ chạy trên CSDL thử/local)
npm run test:backend
```

---

## Triển khai lên AWS EC2 (Nginx + PM2 + MySQL)

1. **CSDL:** Nạp `database/schema.sql` và `database/seed.sql` lên MySQL trên server (chỉ chạy lần đầu).
2. **Backend:**
   ```bash
   cd backend
   npm ci --omit=dev
   cp .env.example .env   # điền mật khẩu mạnh, JWT_SECRET và đặt AUTH_REQUIRED=true
   pm2 start src/server.js --name techhub-api
   pm2 save && pm2 startup
   ```
3. **Frontend & Nginx:**
   ```bash
   cd frontend
   npm ci && npm run build
   ```
   Sao chép `frontend/dist/` lên thư mục web của Nginx và dùng cấu hình mẫu trong `frontend/nginx.conf` (chuyển tiếp `/api/` sang `127.0.0.1:5000` và `try_files` cho React Router). Không mở công khai cổng `5000` và `3306` trên Security Group.

---

## Quy trình làm việc nhóm trên GitHub

1. **Cập nhật code mới nhất trước khi làm việc:**
   ```bash
   git checkout main
   git pull origin main
   ```
2. **Tạo nhánh riêng cho từng tính năng / thành viên:**
   ```bash
   git checkout -b feat/ten-chuc-nang
   ```
3. **Không bao giờ commit file chứa mật khẩu:** File `backend/.env` và `frontend/.env.*.local` đã được chặn trong `.gitignore`. Khi thêm biến mới, chỉ cập nhật `.env.example`.
4. **Kiểm tra trước khi tạo Pull Request:** Chạy `npm run lint` và `npm run build` để đảm bảo không lỗi biên dịch.
5. **Tích hợp thêm giao diện Admin (`admin-product-news`):** Có thể đặt vào thư mục `admin/` ở cấp gốc (chạy cổng `3000`, đã có sẵn trong `CORS_ORIGIN` của Backend và `VITE_ADMIN_URL` của Frontend).
