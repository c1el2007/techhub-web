# Backend + CSDL TechHub (phần của Phạm Văn Anh Tài)

## Chạy local (Node 20+, MySQL 8)
    mysql -u root -p < database/schema.sql     # xóa và tạo lại bảng
    mysql -u root -p < database/seed.sql
    mysql -u root -p -e "CREATE USER 'techhub'@'localhost' IDENTIFIED BY 'doi_mat_khau_nay'; CREATE USER 'techhub'@'127.0.0.1' IDENTIFIED BY 'doi_mat_khau_nay'; GRANT ALL ON techhub.* TO 'techhub'@'localhost'; GRANT ALL ON techhub.* TO 'techhub'@'127.0.0.1';"
    cd backend
    cp .env.example .env      # sửa mật khẩu, JWT_SECRET
    npm install
    npm run dev               # http://localhost:5000/api/health
    npm test                  # chỉ chạy trên CSDL thử

Tài khoản mẫu: admin@techhub.vn / admin123 (đổi trước khi deploy).

## Nối giao diện (file .env.development.local của từng app)
    Admin:       VITE_USE_MOCK=false   VITE_API_URL=http://localhost:5000/api
    Người dùng:  VITE_USE_MOCK=false   VITE_API_URL=/api   VITE_PROXY_TARGET=http://localhost:5000

## Bảng API (tiền tố /api)
| Method | Đường dẫn | Ghi chú |
|---|---|---|
| GET | /health | Kiểm tra server + CSDL |
| POST | /auth/login | {email, password} -> {user} (có token) |
| GET | /products, /news, /categories, /users | Không có page/limit: mảng; có: {data, pagination} |
| GET | /{bảng}/:id | Chi tiết |
| POST | /{bảng} | 201; lỗi dữ liệu 400 |
| PUT | /{bảng}/:id | Chỉ cập nhật trường được gửi |
| DELETE | /{bảng}/:id | Danh mục đang dùng: 409 |

Bộ lọc: search, categoryId, sort, minPrice, maxPrice, inStock; type (danh mục).

## Bảo vệ API trước khi deploy
Mặc định AUTH_REQUIRED=false: **ai cũng thêm/sửa/xóa được**. Nhờ Thanh thêm vào admin `src/api.js`, sau đó đặt AUTH_REQUIRED=true:

    api.interceptors.request.use((config) => {
      const token = JSON.parse(localStorage.getItem("user"))?.token;
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

Kể cả khi bật, GET sản phẩm/tin tức không phân trang vẫn trả cả bản ẩn/nháp.

## Đưa lên EC2
    mysql ... < database/schema.sql và seed.sql (chỉ lần đầu)
    cd backend && npm ci --omit=dev && cp .env.example .env   # sửa .env
    sudo npm i -g pm2 && pm2 start src/server.js --name techhub-api && pm2 save && pm2 startup
Nginx dùng khối `location /api/` trong nginx.conf của frontend. Không mở cổng 5000, 3306 ra ngoài.

## ERD
```mermaid
erDiagram
  categories ||--o{ products : "có"
  categories ||--o{ news : "có"
  categories { int id PK
    string name
    enum type }
  products { int id PK
    int category_id FK
    string name
    bigint price
    int stock
    enum status }
  news { int id PK
    int category_id FK
    string title
    enum status }
  users { int id PK
    string email UK
    string password_hash
    enum role }
```
