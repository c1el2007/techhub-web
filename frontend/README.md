# TechHub Frontend — Website Giới Thiệu Sản Phẩm & Tin Tức (Đề tài 10 – Nhóm 2)

Giao diện người dùng hoàn chỉnh cho **Đề tài 10 – Nhóm 2 (Học phần Công nghệ Web — TLU)**, xây dựng bằng **React 19 (Vite) + Bootstrap 5 + Bootstrap Icons + React Router v7 + Axios**.

- **Phụ trách Frontend:** Nguyễn Quang An
- **Phân công nhóm:**
  - Nguyễn Quang An: Giao diện người dùng (React + Bootstrap 5), nối API Axios, kiểm thử UI, hỗ trợ build & Chương 3 tài liệu
  - Phạm Văn Anh Tài: Backend REST API (Node.js/Express hoặc Spring Boot) + CSDL MySQL
  - Đàm Văn Thanh: Giao diện Quản trị (`admin-product-news`)
  - Vũ Duy Phước: Phân tích yêu cầu (BA), chức năng bổ sung, tích hợp & deploy AWS EC2 + Nginx

---

## Điểm nổi bật & nâng cấp so với phiên bản trước

1. **Hợp nhất đầy đủ dữ liệu sẵn có của nhóm**: Kết hợp danh mục & sản phẩm từ cả `nova-store-frontend` và `admin-product-news` (16 sản phẩm công khai + 1 bản ghi ẩn kiểm chứng lọc trạng thái `hidden`, 10 bài viết đã đăng + 1 bản nháp kiểm chứng lọc `draft`, 9 danh mục phân loại `product` / `news`).
2. **Tương thích hai chiều với Backend & Admin**: Tầng chuẩn hóa `src/api/normalize.js` tự động xử lý cả `snake_case` (`image_url`, `category_id`, `created_at`) lẫn `camelCase` (`image`, `categoryId`, `createdAt`), hỗ trợ cả phản hồi có phân trang `{ data, pagination }`, Spring Boot `Page` và mảng JSON thuần (tự động lọc/phân trang phía client khi cần).
3. **Bộ ảnh sản phẩm & ảnh bìa tin tức đồng bộ**: 27 ảnh studio/editorial riêng cho Hero, 16 sản phẩm và 10 bài viết, tối ưu nhẹ (~1,4 MB tổng dung lượng) và chạy hoàn toàn offline không lỗi ảnh.
4. **Tính năng người dùng hoàn chỉnh & mở rộng**:
   - **Trang chủ (`/`)**: Hero showcase hiện đại, thanh cam kết dịch vụ, danh mục sản phẩm, lọc nhanh sản phẩm nổi bật theo tab danh mục, banner Trợ lý gợi ý thông minh, cụm tin tức tiêu điểm.
   - **Danh sách sản phẩm (`/products`)**: Tìm kiếm không dấu tiếng Việt + gợi ý trực tiếp trên Header, lọc danh mục, lọc khoảng giá, công tắc "Chỉ hiện còn hàng", sắp xếp (mới nhất, giá tăng/giảm, đánh giá cao), chuyển đổi chế độ **Lưới / Danh sách**, đồng bộ tham số URL, phân trang và **Xem nhanh (Quick View)**.
   - **Chi tiết sản phẩm (`/products/:id`)**: Trạng thái tồn kho (`stock`), bảng thông số kỹ thuật, 4 tab (Mô tả / Thông số / Bảo hành / Đánh giá cho phép gửi nhận xét mới), modal **Đặt giữ hàng / Tư vấn**, chia sẻ liên kết, sản phẩm liên quan và **Sản phẩm vừa xem**.
   - **Tin tức & Chi tiết bài viết (`/news`, `/news/:id`)**: Lọc theo chuyên mục tin (`Tin công nghệ`, `Đánh giá`, `Thủ thuật`, `Ưu đãi & Chính sách`), sắp xếp mới nhất / xem nhiều, thanh tiến độ đọc ở đầu trang, điều chỉnh cỡ chữ (`A-` / `A+`), ước lượng thời gian đọc, lưu bài viết và **liên kết chéo tới sản phẩm được nhắc trong bài**.
   - **So sánh thiết bị (`/compare`)**: Đặt tối đa 3 sản phẩm cạnh nhau kèm thanh so sánh nổi cuối màn hình, đánh dấu giá tốt nhất và công tắc **Chỉ hiện thông số khác nhau**.
   - **Trợ lý gợi ý thiết bị thông minh (Smart Advisor)**: Chọn nhu cầu, ngân sách, tiêu chí ưu tiên để hệ thống chấm điểm tương thích (%) và đề xuất Top 3 thiết bị còn hàng phù hợp nhất.
   - **Danh sách đã lưu (`/saved`)**, **Giới thiệu & Liên hệ (`/contact`)** (kèm FAQ & form liên hệ), **Chế độ Sáng / Tối (Light & Dark Mode)** lưu bền vững trên `localStorage`, và **Cổng kết nối Admin (`/admin`)**.
5. **Sẵn sàng triển khai**: Tích hợp sẵn `nginx.conf` (reverse proxy `/api` + `try_files` cho React Router) và `Dockerfile` multi-stage.

---

## Cài đặt & Chạy thử ở máy cá nhân

Yêu cầu: **Node.js 20/22+** và **npm 10+**.

```bash
cd frontend
npm install

# Chạy kết nối trực tiếp Backend thật tại http://localhost:5000 (mặc định)
npm run dev

# Hoặc chạy độc lập bằng dữ liệu mẫu (chưa cần bật MySQL/Backend)
npm run dev:mock
```

Mở trình duyệt tại `http://localhost:5173`.
Mặc định trong `.env.development`, biến `VITE_USE_MOCK=false` sẽ chuyển tiếp mọi yêu cầu `/api/...` qua Vite proxy tới `http://localhost:5000`. Khi dùng `npm run dev:mock`, Vite nạp `.env.mock` (`VITE_USE_MOCK=true`) để dùng dữ liệu mẫu trong `src/mock/`.

---

## Kết nối với Backend thật (Node.js/Express hoặc Spring Boot + MySQL)

1. Khởi chạy Backend (mặc định Node.js/Express cổng `5000` hoặc Spring Boot cổng `8080`).
2. Tạo file `.env.development.local` (không commit lên Git):

```env
VITE_USE_MOCK=false
VITE_PROXY_TARGET=http://localhost:5000
VITE_API_URL=/api
VITE_ADMIN_URL=http://localhost:3000
```

3. Chạy lại `npm run dev`. Vite sẽ tự chuyển tiếp mọi request `/api/...` sang Backend mà không gặp lỗi CORS.

---

## Hợp đồng REST API dùng chung

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `GET` | `/api/categories?type=product\|news` | Danh sách danh mục (hỗ trợ cả có/không có cột `type`) |
| `GET` | `/api/products?search=&categoryId=&sort=&minPrice=&maxPrice=&inStock=&page=&limit=` | Trả `{ data, pagination }` hoặc mảng `[...]` |
| `GET` | `/api/products/:id` | Chi tiết 1 sản phẩm |
| `POST / PUT / DELETE` | `/api/products`, `/api/products/:id` | CRUD cho trang Admin |
| `GET` | `/api/news?search=&categoryId=&sort=&page=&limit=` | Trả `{ data, pagination }` hoặc mảng `[...]` |
| `GET` | `/api/news/:id` | Chi tiết 1 bài viết |
| `POST / PUT / DELETE` | `/api/news`, `/api/news/:id`, `/api/categories`, `/api/categories/:id` | CRUD cho trang Admin |

---

## Build & Triển khai (AWS EC2 + Nginx hoặc Docker)

### Cách 1: Build tĩnh triển khai lên Nginx

```bash
npm run build
```

Sao chép thư mục `dist/` lên `/usr/share/nginx/html` (hoặc `/var/www/techhub/dist`) và sử dụng cấu hình mẫu trong file `nginx.conf`.

### Cách 2: Đóng gói & chạy bằng Docker

```bash
docker build -t techhub-frontend .
docker run -d -p 80:80 --name techhub-web techhub-frontend
```

---

## Kiểm tra chất lượng mã & Kiểm thử giao diện

```bash
# Kiểm tra cú pháp và chất lượng code React
npm run lint

# Kiểm tra bản build production
npm run build

# Chạy kiểm thử tự động giao diện Desktop + Mobile (cần Python + Playwright)
python e2e/ui_test.py http://localhost:5173 e2e/screenshots
```
