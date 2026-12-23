# TechHub - bản đơn giản

Website giới thiệu sản phẩm và tin tức công nghệ. Bài tập lớn môn Công nghệ Web, Đề tài 10, Nhóm 2, Trường Đại học Thăng Long.

```
Trình duyệt (React + Bootstrap)  ->  Backend (Node.js + Express)  ->  MySQL
```

**Người xem:** trang chủ, danh sách sản phẩm (tìm theo tên, lọc danh mục, chia trang), chi tiết sản phẩm, danh sách tin, đọc tin.

**Quản trị (cần đăng nhập):** xem, thêm, sửa, xóa sản phẩm, tin tức và danh mục.

## Chạy trên máy

Cần cài trước: Node.js 22 và MySQL 8 (kèm MySQL Workbench).

**Bước 1. Tạo cơ sở dữ liệu.** Mở MySQL Workbench, chọn File > Open SQL Script, mở `database/techhub.sql` rồi bấm nút tia sét để chạy.

**Bước 2. Chạy backend.** Mở Command Prompt tại thư mục dự án:

```
cd backend
npm install
copy .env.example .env
```

Mở file `.env`, điền mật khẩu MySQL của bạn vào `DB_PASSWORD`, lưu lại rồi chạy:

```
npm run dev
```

Thấy dòng "Đã kết nối MySQL" là được. Giữ nguyên cửa sổ này.

**Bước 3. Chạy giao diện.** Mở thêm một Command Prompt nữa tại thư mục dự án:

```
cd frontend
npm install
npm run dev
```

Mở địa chỉ hiện ở dòng "Local", thường là http://localhost:5173. Tài khoản quản trị: `admin@techhub.vn` / `admin123`.

### Lỗi hay gặp

| Thấy báo | Cách sửa |
| --- | --- |
| CHƯA kết nối được MySQL: Access denied | Sai mật khẩu trong `.env`, hoặc chưa tạo file `.env` |
| CHƯA kết nối được MySQL: Unknown database | Chưa chạy file `techhub.sql` ở bước 1 |
| CHƯA kết nối được MySQL: connect ECONNREFUSED | MySQL chưa bật |
| EADDRINUSE ... 5000 | Backend đang chạy ở cửa sổ khác, hãy tắt cửa sổ đó |
| Trang web báo "Không kết nối được tới máy chủ" | Backend chưa chạy |
| running scripts is disabled on this system | PowerShell chặn npm, hãy dùng Command Prompt |

Sửa file `.env` xong phải tắt backend (Ctrl + C) rồi chạy lại.

## Mỗi file làm gì

```
database/techhub.sql      4 bảng: categories, products, news, users và dữ liệu mẫu

backend/
  server.js               File chạy đầu tiên, nối các API lại với nhau
  db.js                   Kết nối MySQL
  auth.js                 Đăng nhập, đăng xuất, chặn người chưa đăng nhập
  routes/categories.js    API danh mục (ngắn nhất, nên đọc trước)
  routes/products.js      API sản phẩm, có tìm kiếm và lọc
  routes/news.js          API tin tức
  change-password.js      Đổi mật khẩu quản trị
  .env                    Mật khẩu MySQL trên máy bạn, không đưa lên GitHub

frontend/src/
  main.jsx                File chạy đầu tiên của giao diện
  App.jsx                 Địa chỉ nào hiện trang nào, và giữ thông tin đăng nhập
  utils.js                Định dạng giá, ngày, câu báo lỗi
  style.css               Phần giao diện mà Bootstrap không có sẵn
  components/             Các mảnh dùng lại: Header, Footer, ProductCard, NewsCard...
  pages/                  Mỗi file là một trang
frontend/public/images/   Ảnh sản phẩm và tin tức

deploy/                   Cấu hình Nginx và hướng dẫn deploy lên AWS
```

## Bấm "Lưu" một sản phẩm thì chuyện gì xảy ra

1. `AdminProducts.jsx`: hàm `handleSubmit` gửi dữ liệu trong form bằng `axios.post("/api/products", form)`.
2. Vite (khi chạy trên máy) hoặc Nginx (khi deploy) thấy `/api` thì chuyển sang backend ở cổng 5000.
3. `server.js` thấy `/api/products` nên gọi `routes/products.js`.
4. `requireLogin` trong `auth.js` kiểm tra đã đăng nhập chưa. Chưa thì trả lỗi 401 và dừng.
5. `checkProduct` kiểm tra tên, danh mục, giá. Sai thì trả lỗi 400 và dừng.
6. `db.query` chạy câu `INSERT`. Dữ liệu được đưa vào chỗ dấu `?` chứ không nối chuỗi, để tránh SQL injection.
7. Backend trả về "Đã thêm sản phẩm". Trang quản trị hiện câu này, đóng form và tải lại bảng.

Sửa và xóa đi theo đúng đường này, chỉ khác `put` / `UPDATE` và `delete` / `DELETE`. Tin tức và danh mục cũng vậy.

## Các API

| Địa chỉ | Việc | Cần đăng nhập |
| --- | --- | --- |
| `GET /api/products` | Danh sách sản phẩm, có thể thêm `?search=laptop&category_id=2` | |
| `GET /api/products/5` | Một sản phẩm | |
| `POST /api/products` | Thêm | Có |
| `PUT /api/products/5` | Sửa | Có |
| `DELETE /api/products/5` | Xóa | Có |
| `/api/news` | Giống `/api/products`, không có tìm kiếm | Như trên |
| `/api/categories` | Giống `/api/products`, không có xem một mục và tìm kiếm | Như trên |
| `POST /api/login` | Đăng nhập, gửi `email` và `password` | |
| `POST /api/logout` | Đăng xuất | |
| `GET /api/me` | Ai đang đăng nhập, chưa đăng nhập thì trả `null` | |

Mã trả về: 200 thành công, 201 đã thêm, 400 dữ liệu sai, 401 chưa đăng nhập, 404 không tìm thấy, 500 lỗi máy chủ.

## Thứ tự nên tự gõ lại

Đề bài yêu cầu sinh viên tự làm, nên mỗi người hãy tự gõ lại phần của mình. Làm xong bước nào thì chạy thử bước đó:

1. `techhub.sql`: tạo bảng, thử vài câu `SELECT`
2. `db.js`, `server.js`, `routes/categories.js`: thử bằng Postman (lúc này tạm bỏ `requireLogin`)
3. `routes/products.js`, `routes/news.js`
4. `main.jsx`, `App.jsx`, `Header.jsx`, `Footer.jsx`: có khung trang và menu
5. `ProductCard.jsx`, `Products.jsx`, `ProductDetail.jsx`, rồi làm tương tự cho tin tức và trang chủ
6. `auth.js`, `Login.jsx`: thêm đăng nhập, thêm lại `requireLogin`
7. `AdminCategories.jsx`, rồi `AdminProducts.jsx` và `AdminNews.jsx`
8. Deploy

Chia phần theo bảng phân công của nhóm:

| Thành viên | Phần nắm chính |
| --- | --- |
| Phạm Văn Anh Tài | `database/`, `server.js`, `db.js`, `routes/` |
| Nguyễn Quang An | Trang người xem: `Header`, `Footer`, `ProductCard`, `NewsCard`, `Home`, `Products`, `ProductDetail`, `News`, `NewsDetail`, `main.jsx`, `utils.js`, `style.css` |
| Đàm Văn Thanh | Trang quản trị: `AdminMenu`, `AdminCategories`, `AdminProducts`, `AdminNews` |
| Vũ Duy Phước | Đăng nhập (`auth.js`, `change-password.js`, `Login`, `App`), chia trang (`Pagination`), tìm kiếm (trong `Products.jsx` và `routes/products.js`), `deploy/` |

## Khác gì bản ở nhánh main

- Đã bỏ: so sánh sản phẩm, lưu yêu thích, gợi ý máy, xem nhanh, đánh giá, giao diện tối, trang liên hệ, danh mục tin tức, quản lý người dùng, tải ảnh từ máy, dữ liệu giả (mock), Docker.
- Đăng nhập dùng session thay cho JWT. Trang quản trị dùng Bootstrap thường thay cho Reactstrap.
- Cơ sở dữ liệu tên là `techhub_basic`, nên không đụng tới dữ liệu `techhub` của bản cũ.
