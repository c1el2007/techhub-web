# Hướng Dẫn Triển Khai AWS EC2 + Nginx + PM2 + MySQL & Kịch Bản Kiểm Thử

> **Đề tài 10 — Nhóm 2 (CNWeb TLU)** — Tổng hợp hướng dẫn deploy và bộ ca kiểm thử toàn hệ thống.

---

## Phần A. Triển khai lên AWS EC2 (Ubuntu 24.04 LTS)

### 1. Cấu hình Security Group trên AWS EC2
- Mở cổng `22` (SSH — giới hạn IP máy bạn), `80` (HTTP), `443` (HTTPS nếu gắn tên miền/SSL).
- **Không mở** cổng `5000` (Express API) và `3306` (MySQL) ra Internet.

### 2. Cài đặt môi trường trên Ubuntu
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server git curl

# Cài Node.js 22 LTS + PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 3. Nạp CSDL MySQL 8 (chỉ chạy lần đầu)
```bash
git clone https://github.com/c1el2007/techhub-web.git /var/www/techhub
cd /var/www/techhub

sudo mysql < database/schema.sql
sudo mysql < database/seed.sql
sudo mysql -e "CREATE USER IF NOT EXISTS 'techhub'@'127.0.0.1' IDENTIFIED BY 'THAY_MAT_KHAU_MANH'; GRANT ALL PRIVILEGES ON techhub.* TO 'techhub'@'127.0.0.1'; FLUSH PRIVILEGES;"
```

### 4. Khởi chạy Backend bằng PM2
```bash
cd /var/www/techhub/backend
npm ci --omit=dev
cp .env.example .env
nano .env
# Sửa: DB_PASSWORD, JWT_SECRET (chuỗi ngẫu nhiên dài), AUTH_REQUIRED=true
# CORS_ORIGIN=http://<EC2_PUBLIC_IP>

pm2 start src/server.js --name techhub-api
pm2 save
pm2 startup
curl http://127.0.0.1:5000/api/health   # kỳ vọng: {"status":"ok"}
```

### 5. Build Frontend (bao gồm cả `/admin`) và cấu hình Nginx
```bash
cd /var/www/techhub/frontend
npm ci
npm run build

sudo mkdir -p /usr/share/nginx/html
sudo rm -rf /usr/share/nginx/html/*
sudo cp -r dist/* /usr/share/nginx/html/
sudo cp nginx.conf /etc/nginx/sites-available/techhub
sudo ln -sf /etc/nginx/sites-available/techhub /etc/nginx/sites-enabled/techhub
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

> File `frontend/nginx.conf` đã cấu hình sẵn `client_max_body_size 5m`, reverse proxy `/api/` và `/uploads/` sang `http://127.0.0.1:5000`, và `try_files $uri $uri/ /index.html` cho React Router (`/products/:id`, `/news/:id`, `/admin/*`).

---

## Phần B. Bảng kịch bản kiểm thử toàn hệ thống

| Mã TC | Phân hệ | Kịch bản kiểm thử | Kết quả mong đợi |
| --- | --- | --- | --- |
| TC-01 | Storefront | Mở `/`, kiểm tra danh mục, sản phẩm nổi bật, tin tức | Hiển thị 5 danh mục SP, 8 SP nổi bật, 4 tin mới, 0 ảnh lỗi |
| TC-02 | Storefront | Vào `/products`, lọc danh mục, mức giá, `Chỉ hiện còn hàng`, sắp xếp `price_asc` | Trả đúng sản phẩm `active`, ẩn SP `#17` (`hidden`), giữ bộ lọc khi F5 |
| TC-03 | Storefront | Mở `/products/1`, chuyển tab Thông số / Đánh giá, thêm vào So sánh | Hiển thị đủ thông số JSON, gửi đánh giá mới, so sánh tại `/compare` |
| TC-04 | Storefront | Mở `/news` và `/news/1`, kiểm tra sản phẩm nhắc trong bài | Hiển thị 10 bài `published`, ẩn bài `#11` (`draft`), link tới SP liên quan |
| TC-05 | Auth/RBAC | Vào `/admin`, đăng nhập sai mật khẩu → đăng nhập `admin@techhub.vn` | Sai báo lỗi `401`; đúng lưu JWT và chuyển sang `/admin/dashboard` |
| TC-06 | Auth/RBAC | Đăng nhập tài khoản vai trò `editor` | Ẩn mục `Người dùng`, không gọi được `/api/users` (`403`) |
| TC-07 | Admin CRUD | Thêm sản phẩm mới kèm upload ảnh (`POST /api/upload`), sửa và xóa có hộp xác nhận | Ảnh hiển thị tại `/uploads/...`, hiện toast thành công, phản ánh ngay ở `/` |
| TC-08 | Admin CRUD | Xóa danh mục đang chứa sản phẩm (VD: `Điện thoại & Tablet`) | Backend trả `409 Conflict`, hiển thị thông báo không thể xóa |
| TC-09 | Security | Gọi `GET /api/products/17` và `POST /api/products` không có JWT (`AUTH_REQUIRED=true`) | Trả `404` cho bản ghi ẩn và `401` cho yêu cầu ghi không có token |
| TC-10 | Responsive | Kiểm tra màn hình Mobile `390×844` trên các trang chính | Không tràn ngang (`scrollWidth <= clientWidth`), menu thu gọn mượt |
