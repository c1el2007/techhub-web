# Deploy lên AWS EC2 với Nginx

Người dùng mở trang web thì Nginx nhận trước. Nginx trả về giao diện React, còn địa chỉ `/api/...` thì chuyển cho backend Node.js ở cổng 5000.

## 1. Tạo máy chủ

Trên AWS, tạo một máy EC2 dùng **Ubuntu 24.04**. Ở phần Security Group chỉ mở 2 cổng:

- `22` để bạn đăng nhập vào máy, chọn "My IP"
- `80` để mọi người xem web

Không mở cổng 5000 và 3306.

## 2. Cài phần mềm

Đăng nhập vào máy chủ bằng SSH rồi chạy:

```bash
sudo apt update
sudo apt install -y nginx mysql-server git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

PM2 giúp backend chạy nền và tự chạy lại khi bị lỗi.

## 3. Đưa code lên

Đẩy code lên GitHub trước. Trong repo, các thư mục `backend`, `frontend`, `database`, `deploy` phải nằm ngay ngoài cùng.

Sau đó trên máy chủ chạy (thay link repo của nhóm):

```bash
sudo mkdir -p /var/www/techhub
sudo chown $USER /var/www/techhub
git clone -b don-gian https://github.com/c1el2007/techhub-web.git /var/www/techhub
cd /var/www/techhub
```

## 4. Tạo cơ sở dữ liệu

Thay `MAT_KHAU_DB` bằng mật khẩu bạn tự đặt:

```bash
sudo mysql < database/techhub.sql
sudo mysql -e "CREATE USER 'techhub_basic'@'localhost' IDENTIFIED BY 'MAT_KHAU_DB'"
sudo mysql -e "GRANT ALL ON techhub_basic.* TO 'techhub_basic'@'localhost'"
```

## 5. Chạy backend

```bash
cd /var/www/techhub/backend
npm install
cp .env.example .env
nano .env
```

Trong `.env`, sửa 3 dòng sau rồi lưu lại:

```
DB_USER=techhub_basic
DB_PASSWORD=MAT_KHAU_DB
SESSION_SECRET=một chuỗi dài bất kỳ
```

Đổi mật khẩu trang quản trị, vì ai xem README cũng biết mật khẩu mẫu:

```bash
node change-password.js MAT_KHAU_QUAN_TRI_MOI
```

Chạy backend:

```bash
pm2 start server.js --name techhub
pm2 save
pm2 startup
```

Lệnh `pm2 startup` in ra một dòng lệnh, hãy chép dòng đó và chạy để backend tự bật khi máy chủ khởi động lại.

Kiểm tra: `curl http://localhost:5000/api/categories` phải hiện danh sách danh mục.

## 6. Build giao diện và cấu hình Nginx

```bash
cd /var/www/techhub/frontend
npm install
npm run build

sudo cp ../deploy/nginx.conf /etc/nginx/sites-available/default
sudo nginx -t
sudo systemctl reload nginx
```

Nếu `npm run build` bị dừng giữa chừng vì máy chủ thiếu RAM, hãy build trên máy mình rồi chép thư mục `dist` lên.

## 7. Kiểm tra

Mở `http://IP_CUA_MAY_CHU` trên trình duyệt và thử:

- Trang chủ có sản phẩm, tin tức và ảnh
- Mở một sản phẩm rồi bấm F5, trang không bị lỗi 404
- Đăng nhập bằng mật khẩu mới, thêm một sản phẩm rồi xóa đi

## Lưu ý

- Trang đang chạy bằng `http`, nên đừng dùng mật khẩu mà bạn đang dùng ở nơi khác.
- Chấm bài xong nhớ xóa máy EC2 để không phát sinh phí.
- Khi sửa code: chạy `git pull`, sau đó `pm2 restart techhub` nếu sửa backend, hoặc `npm run build` nếu sửa giao diện.
