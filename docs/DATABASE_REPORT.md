# Báo Cáo Thiết Kế & Triển Khai Cơ Sở Dữ Liệu — TechHub

- **Học phần:** Công nghệ Web — Trường Đại học Thăng Long (TLU)
- **Đề tài 10 — Nhóm 2:** Website giới thiệu sản phẩm & tin tức công nghệ (**TechHub**)
- **Hệ quản trị CSDL:** MySQL 8 (`utf8mb4` / `utf8mb4_unicode_ci`)
- **Phụ trách CSDL & Backend:** Phạm Văn Anh Tài — **Tích hợp & Tổng hợp:** Vũ Duy Phước, Nguyễn Quang An
- **Mã nguồn:** [`database/schema.sql`](../database/schema.sql), [`database/seed.sql`](../database/seed.sql), [`backend/src/resources.js`](../backend/src/resources.js), [`backend/src/crud.js`](../backend/src/crud.js)

---

## 1. Tổng quan thiết kế

CSDL `techhub` gồm **4 bảng quan hệ** (`categories`, `products`, `news`, `users`), kết hợp mô hình quan hệ chuẩn (khóa ngoại, ràng buộc duy nhất, `ENUM`) với cột `JSON` của MySQL 8 để lưu thông số kỹ thuật động (`specs`, `highlights`, `tags`, `related_product_ids`).

- **Hỗ trợ đầy đủ tiếng Việt:** Sử dụng `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`.
- **Phân tách dữ liệu công khai và nội bộ:** `products.status` (`active` / `hidden`) và `news.status` (`published` / `draft`). Trang người dùng mặc định chỉ thấy dữ liệu công khai; trang Quản trị (`/admin`) truyền `?all=1` kèm JWT hợp lệ (`admin`/`editor`) để xem toàn bộ.
- **Tương thích MySQL 8 Strict Mode:** Toàn bộ ngày tạo (`created_at`) lưu đúng định dạng `DATE` (`YYYY-MM-DD`).

---

## 2. Sơ đồ thực thể – liên kết (ERD)

```mermaid
erDiagram
    categories ||--o{ products : "phan loai san pham"
    categories ||--o{ news : "phan loai tin tuc"

    categories {
        INT id PK
        VARCHAR name "NOT NULL, UK(name,type)"
        ENUM type "product | news"
        VARCHAR description
        VARCHAR icon
    }

    products {
        INT id PK
        INT category_id FK
        VARCHAR name
        VARCHAR brand
        BIGINT price
        BIGINT original_price "NULL"
        INT stock
        ENUM status "active | hidden"
        VARCHAR image
        VARCHAR short_desc
        TEXT description
        DECIMAL rating
        INT review_count
        VARCHAR badge
        BOOLEAN featured
        VARCHAR warranty
        JSON specs
        JSON highlights
        JSON tags
        DATE created_at
    }

    news {
        INT id PK
        INT category_id FK
        VARCHAR title
        VARCHAR author
        VARCHAR summary
        MEDIUMTEXT content
        VARCHAR image
        ENUM status "published | draft"
        INT views
        INT read_minutes "NULL"
        BOOLEAN featured
        JSON tags
        JSON related_product_ids
        DATE created_at
    }

    users {
        INT id PK
        VARCHAR full_name
        VARCHAR username UK
        VARCHAR email UK
        VARCHAR password_hash
        ENUM role "admin | editor | user"
    }
```

---

## 3. Đặc tả chi tiết 4 bảng

### 3.1. `categories`
| Cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | — | Mã danh mục |
| `name` | `VARCHAR(100)` | `NOT NULL, UK(name, type)` | — | Tên danh mục |
| `type` | `ENUM('product','news')` | `NOT NULL, UK(name, type)` | `'product'` | Loại danh mục |
| `description` | `VARCHAR(255)` | `NOT NULL` | `''` | Mô tả ngắn |
| `icon` | `VARCHAR(50)` | `NOT NULL` | `''` | Lớp biểu tượng Bootstrap Icons |

### 3.2. `products`
| Cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | — | Mã sản phẩm |
| `category_id` | `INT` | `NOT NULL, FK → categories(id)` | — | Mã danh mục sản phẩm |
| `name` | `VARCHAR(200)` | `NOT NULL` | — | Tên sản phẩm |
| `brand` | `VARCHAR(80)` | `NOT NULL` | `'TechHub'` | Thương hiệu |
| `price` | `BIGINT` | `NOT NULL` | — | Giá bán (VNĐ) |
| `original_price` | `BIGINT` | `NULL` | `NULL` | Giá gốc trước giảm |
| `stock` | `INT` | `NOT NULL` | `0` | Tồn kho |
| `status` | `ENUM('active','hidden')` | `NOT NULL` | `'active'` | Trạng thái hiển thị |
| `image` | `VARCHAR(500)` | `NOT NULL` | `''` | Đường dẫn ảnh (`/images/...` hoặc `/uploads/...`) |
| `short_desc` | `VARCHAR(500)` | `NOT NULL` | `''` | Tóm tắt ngắn |
| `description` | `TEXT` | `NULL` | `NULL` | Mô tả chi tiết |
| `rating` | `DECIMAL(2,1)` | `NOT NULL` | `5.0` | Điểm đánh giá (chỉ đọc qua API CRUD) |
| `review_count` | `INT` | `NOT NULL` | `0` | Số lượt đánh giá (chỉ đọc) |
| `badge` | `VARCHAR(50)` | `NOT NULL` | `''` | Nhãn nổi bật |
| `featured` | `BOOLEAN` | `NOT NULL` | `FALSE` | Sản phẩm nổi bật |
| `warranty` | `VARCHAR(255)` | `NOT NULL` | `'Bảo hành chính hãng 12 tháng'` | Chính sách bảo hành |
| `specs` | `JSON` | `NULL` | `NULL` | Thông số kỹ thuật dạng key-value |
| `highlights` | `JSON` | `NULL` | `NULL` | Danh sách điểm nổi bật |
| `tags` | `JSON` | `NULL` | `NULL` | Thẻ phục vụ Trợ lý gợi ý thông minh |
| `created_at` | `DATE` | `NOT NULL` | `(CURRENT_DATE)` | Ngày tạo (`YYYY-MM-DD`) |

### 3.3. `news`
| Cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | — | Mã bài viết |
| `category_id` | `INT` | `NOT NULL, FK → categories(id)` | — | Mã chuyên mục tin tức |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Tiêu đề |
| `author` | `VARCHAR(100)` | `NOT NULL` | `'Ban biên tập TechHub'` | Tác giả |
| `summary` | `VARCHAR(600)` | `NOT NULL` | `''` | Tóm tắt mở đầu |
| `content` | `MEDIUMTEXT` | `NULL` | `NULL` | Nội dung bài viết |
| `image` | `VARCHAR(500)` | `NOT NULL` | `''` | Ảnh bìa bài viết |
| `status` | `ENUM('published','draft')` | `NOT NULL` | `'draft'` | Trạng thái đăng bài |
| `views` | `INT` | `NOT NULL` | `0` | Lượt xem (chỉ đọc) |
| `read_minutes` | `INT` | `NULL` | `NULL` | Thời gian đọc ước tính (phút) |
| `featured` | `BOOLEAN` | `NOT NULL` | `FALSE` | Tin tiêu điểm |
| `tags` | `JSON` | `NULL` | `NULL` | Từ khóa bài viết |
| `related_product_ids` | `JSON` | `NULL` | `NULL` | Mảng `id` sản phẩm liên quan |
| `created_at` | `DATE` | `NOT NULL` | `(CURRENT_DATE)` | Ngày đăng (`YYYY-MM-DD`) |

### 3.4. `users`
| Cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | — | Mã người dùng |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | — | Họ và tên |
| `username` | `VARCHAR(50)` | `NOT NULL, UNIQUE` | — | Tên đăng nhập |
| `email` | `VARCHAR(150)` | `NOT NULL, UNIQUE` | — | Email |
| `password_hash` | `VARCHAR(100)` | `NOT NULL` | — | Mật khẩu băm `bcrypt` (cost 10), không trả ra API |
| `role` | `ENUM('admin','editor','user')` | `NOT NULL` | `'user'` | Vai trò phân quyền |

---

## 4. Thống kê dữ liệu mẫu (`database/seed.sql`)

| Bảng | Số bản ghi | Chi tiết |
| --- | ---: | --- |
| `categories` | **9** | 5 danh mục sản phẩm + 4 chuyên mục tin tức |
| `products` | **17** | 16 sản phẩm `active` (590.000 ₫ – 32.490.000 ₫, có 1 mẫu hết hàng `stock = 0`) + 1 sản phẩm `hidden` |
| `news` | **11** | 10 bài viết `published` + 1 bài `draft` |
| `users` | **3** | 1 `admin` (`admin@techhub.vn` / `admin123`) + 2 `editor` (`khoa.tm@techhub.vn`, `ha.lt@techhub.vn`) |

---

## 5. Ràng buộc, bảo mật & tối ưu

- **Chống SQL Injection:** 100% câu truy vấn dùng Prepared Statement (`?`) qua `mysql2/promise`.
- **Toàn vẹn tham chiếu:** Không cho xóa danh mục đang có sản phẩm/tin tức (`409 Conflict`), không cho gán sai `categories.type` (`400 Bad Request`), không cho đổi loại danh mục đang dùng (`409 Conflict`).
- **Quyền tối thiểu:** Ứng dụng kết nối bằng tài khoản `techhub` chỉ có quyền trên `techhub.*`, không dùng `root`.
- **Đề xuất mở rộng:** Bổ sung composite index `(status, category_id, price)` cho `products` và `(status, category_id, created_at)` cho `news` khi dữ liệu tăng trưởng; thiết lập `mysqldump` sao lưu định kỳ trên EC2.
