-- TechHub - Đề tài 10, Nhóm 2, Trường Đại học Thăng Long
-- Chạy file này 1 lần để tạo cơ sở dữ liệu và dữ liệu mẫu.
-- CHÚ Ý: chạy lại thì dữ liệu trong techhub_basic sẽ trở về như ban đầu.

SET NAMES utf8mb4; -- để không bị lỗi chữ tiếng Việt

DROP DATABASE IF EXISTS techhub_basic;
CREATE DATABASE techhub_basic CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE techhub_basic;

-- Danh mục sản phẩm
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- Sản phẩm, mỗi sản phẩm thuộc 1 danh mục (category_id)
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  price BIGINT NOT NULL,
  image VARCHAR(500),
  description TEXT,
  specs TEXT, -- thông số kỹ thuật, mỗi dòng 1 thông số
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Tin tức
CREATE TABLE news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(100),
  image VARCHAR(500),
  summary VARCHAR(500),
  content TEXT, -- dòng bắt đầu bằng "## " là tiêu đề nhỏ
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tài khoản quản trị (không lưu mật khẩu thật, chỉ lưu mật khẩu đã băm)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL
);

-- ===== Dữ liệu mẫu =====

INSERT INTO categories (id, name) VALUES
(1, 'Điện thoại & Tablet'),
(2, 'Laptop'),
(3, 'Âm thanh'),
(4, 'Phụ kiện'),
(5, 'Thiết bị thông minh');

INSERT INTO products (category_id, name, price, image, description, specs, created_at) VALUES
(3, 'Loa bluetooth BoomBox Mini', 1290000, '/images/products/loa-boombox-mini.jpg',
'BoomBox Mini gói gọn công suất 20W ấn tượng cùng màng rung thụ động kép trong thiết kế trụ vải dệt bền bỉ. Chuẩn kháng nước IPX7 giúp bạn yên tâm mang theo trong các chuyến dã ngoại, cắm trại hay tiệc bể bơi.

Tính năng True Wireless Stereo cho phép ghép đôi hai loa BoomBox Mini để tạo hiệu ứng âm thanh vòm tách kênh trái phải cực sống động.',
'Công suất: 20 W RMS
Thời lượng pin: 12 giờ (âm lượng 50%)
Kháng nước: Chuẩn IPX7
Kết nối: Bluetooth 5.3, ghép đôi TWS 2 loa
Cổng sạc: USB-C 5V/2A
Trọng lượng: 420 g',
'2026-11-10'),

(5, 'Camera an ninh SafeEye 2K', 890000, '/images/products/camera-safeeye-2k.jpg',
'SafeEye 2K giúp bạn an tâm quan sát căn hộ, cửa hàng hay theo dõi thú cưng từ xa ngay trên điện thoại. Cảm biến 3 MP quay chuẩn 2K sắc nét kết hợp thuật toán AI nhận diện dáng người giúp giảm cảnh báo giả.

Camera xoay 360 độ không điểm mù, tích hợp micro và loa đàm thoại 2 chiều rõ ràng, hỗ trợ lưu trữ thẻ nhớ microSD lên đến 256 GB hoặc đám mây mã hóa.',
'Độ phân giải: 2K QHD (2304 × 1296), chuẩn nén H.265
Góc quay: Ngang 360°, dọc 115°
Tầm nhìn đêm: Hồng ngoại thông minh 10 m
Âm thanh: Đàm thoại 2 chiều khử nhiễu
Lưu trữ: Thẻ microSD tối đa 256 GB / Cloud
Kết nối: Wi-Fi băng tần kép 2.4 / 5 GHz',
'2026-11-15'),

(4, 'Chuột không dây SwiftClick M2', 590000, '/images/products/chuot-swiftclick-m2.jpg',
'SwiftClick M2 được thiết kế theo đường cong công thái học tự nhiên giúp hạn chế mỏi cổ tay khi làm việc 8 tiếng mỗi ngày. Công tắc bấm Silent gần như không phát ra âm thanh, rất phù hợp cho thư viện, phòng họp và không gian văn phòng yên tĩnh.

Một lần sạc đầy qua cổng USB-C cho thời lượng sử dụng đến 70 ngày và hỗ trợ kết nối kép Bluetooth + đầu thu 2.4 GHz.',
'Cảm biến: Quang học 800 – 4.000 DPI
Nút bấm: 6 nút (Silent click giảm ồn)
Kết nối: Bluetooth 5.2 + USB Receiver 2.4 GHz
Pin: Pin sạc 500 mAh (~70 ngày dùng)
Tương thích: Windows, macOS, iPadOS, Linux
Trọng lượng: 89 g',
'2026-11-22'),

(2, 'Laptop NovaBook Pro 16', 32490000, '/images/products/laptop-novabook-pro-16.jpg',
'NovaBook Pro 16 là cỗ máy trạm di động mạnh mẽ dành cho kỹ sư phần mềm, nhà thiết kế 3D và biên tập viên video. Sở hữu 32 GB RAM tốc độ cao cùng card đồ họa rời và hệ thống tản nhiệt buồng hơi hai quạt, máy duy trì hiệu năng ổn định trong nhiều giờ render liên tục.

Màn hình 16 inch 120 Hz không gian rộng rãi giúp chia đôi cửa sổ IDE và tài liệu vô cùng thoải mái.',
'Màn hình: 16.0" IPS 2.5K (2560 × 1600), 120 Hz
Vi xử lý: 14 nhân 20 luồng + GPU rời 8 GB
RAM / Bộ nhớ: 32 GB DDR5 / 1 TB NVMe Gen4
Pin & Sạc: 90 Wh, sạc nhanh 140W USB-C
Kết nối: Thunderbolt 4, HDMI 2.1, SD UHS-II, Wi-Fi 7
Trọng lượng: 1,95 kg',
'2026-11-25'),

(4, 'Sạc nhanh Anker 65W GaN', 790000, '/images/products/sac-nhanh-anker-65w.jpg',
'Củ sạc Anker 65W ứng dụng vật liệu bán dẫn GaN giúp thu nhỏ kích thước hơn 50% so với sạc laptop truyền thống mà vẫn đạt hiệu suất chuyển đổi cao và ít tỏa nhiệt. Với 2 cổng USB-C và 1 cổng USB-A, bạn chỉ cần mang duy nhất một củ sạc cho cả laptop, điện thoại và tai nghe.

Hệ thống ActiveShield 2.0 đo nhiệt độ hàng triệu lần mỗi ngày nhằm bảo vệ an toàn tuyệt đối cho pin thiết bị của bạn.',
'Công suất tối đa: 65 W (Power Delivery 3.0 / PPS)
Số cổng sạc: 2× USB-C + 1× USB-A
Công nghệ: GaN II + ActiveShield 2.0
An toàn: Chống quá nhiệt, quá áp, ngắn mạch
Kích thước: 38 × 32 × 66 mm
Trọng lượng: 132 g',
'2026-11-27'),

(1, 'Máy tính bảng NovaTab 11', 9990000, '/images/products/may-tinh-bang-novatab-11.jpg',
'NovaTab 11 là người bạn đồng hành lý tưởng cho sinh viên ghi chú bài giảng PDF, đọc sách điện tử và học online. Màn hình 11 inch độ phân giải 2K đạt chứng nhận giảm ánh sáng xanh TÜV Rheinland giúp bảo vệ mắt khi sử dụng lâu.

Máy hỗ trợ kết nối bút cảm ứng từ tính và bàn phím rời, đi kèm hệ thống 4 loa nổi sống động cho trải nghiệm giải trí trọn vẹn.',
'Màn hình: 11.0" IPS 2K (2000 × 1200), 90 Hz
Vi xử lý: 8 nhân hiệu năng cao
RAM / Bộ nhớ: 8 GB / 128 GB (hỗ trợ thẻ nhớ 1 TB)
Pin & Sạc: 8.400 mAh, sạc nhanh 33W USB-C
Kết nối: Wi-Fi 6, Bluetooth 5.3, chân Pogo bàn phím
Trọng lượng: 465 g',
'2026-12-02'),

(4, 'Bàn phím cơ KeyMaster K87', 1690000, '/images/products/ban-phim-keymaster-k87.jpg',
'KeyMaster K87 là mẫu bàn phím cơ TKL được cộng đồng lập trình viên và game thủ yêu thích nhờ cảm giác gõ đầm tay, cấu trúc gasket-mount tiêu âm êm ái và keycap PBT chống bóng mồ hôi.

Hỗ trợ mạch hot-swap 5-pin cho phép tự do thay switch không cần hàn, cùng 3 chế độ kết nối linh hoạt: dây USB-C, đầu thu 2.4 GHz độ trễ thấp và Bluetooth 5.1 chuyển nhanh 3 thiết bị.',
'Layout: 87 phím (Tenkeyless — TKL)
Switch: Linear pre-lubed, hỗ trợ Hot-swap 5-pin
Keycap: PBT Double-shot bền màu, chống bóng
Kết nối: USB-C / Wireless 2.4 GHz / Bluetooth 5.1
Pin: 4.000 mAh (dùng đến 200 giờ tắt LED)
Tương thích: Windows, macOS, Linux',
'2026-12-05'),

(2, 'ASUS Zenbook 14 OLED', 22990000, '/images/products/asus-zenbook-14-oled.jpg',
'ASUS Zenbook 14 OLED mang lại chất lượng hiển thị xuất sắc với tấm nền Lumina OLED 3K 120 Hz đạt chuẩn Pantone Validated và độ phủ màu 100% DCI-P3. Thân máy kim loại mỏng 14,9 mm, nặng chỉ 1,2 kg nhưng đạt chuẩn độ bền quân đội MIL-STD-810H.

Viên pin dung lượng lớn 75 Wh giúp bạn tự tin làm việc trọn vẹn từ sáng đến tối mà không cần mang theo bộ sạc.',
'Màn hình: 14.0" Lumina OLED 3K (2880 × 1800), 120 Hz
Vi xử lý: Intel Core Ultra 5 (Tích hợp NPU AI)
RAM / Bộ nhớ: 16 GB LPDDR5X / 512 GB SSD
Pin & Sạc: 75 Wh — khoảng 15 giờ, sạc nhanh 65W
Kết nối: 2× Thunderbolt 4, USB-A, HDMI 2.1, Wi-Fi 6E
Trọng lượng: 1,20 kg',
'2026-12-08'),

(1, 'Điện thoại Nova X1', 12990000, '/images/products/dien-thoai-nova-x1.jpg',
'Nova X1 mang những trải nghiệm cao cấp xuống phân khúc tầm trung với thân máy khung nhôm nguyên khối đạt chuẩn kháng nước bụi IP68. Màn hình AMOLED 6,7 inch 120 Hz hiển thị sắc nét, mượt mà khi lướt web và xem phim.

Camera chính 50 MP chống rung quang học OIS kết hợp viên pin 5.000 mAh và củ sạc nhanh 65W đi kèm trong hộp giúp nạp đầy 70% pin chỉ sau 25 phút.',
'Màn hình: 6.7" AMOLED FHD+, 120 Hz, HDR10+
Vi xử lý: 8 nhân 4 nm tối ưu hiệu năng & pin
RAM / Bộ nhớ: 12 GB / 256 GB
Pin & Sạc: 5.000 mAh, sạc nhanh 65W
Kết nối: 5G, Wi-Fi 6, NFC, Bluetooth 5.3
Trọng lượng: 188 g',
'2026-12-09'),

(5, 'Đồng hồ thông minh FitPulse 3', 3490000, '/images/products/dong-ho-fitpulse-3.jpg',
'FitPulse 3 kết hợp thiết kế mặt tròn nhôm thanh lịch với bộ cảm biến sức khỏe toàn diện 24/7: đo nhịp tim, nồng độ oxy máu SpO2, mức độ căng thẳng và phân tích giai đoạn giấc ngủ. Hơn 100 chế độ tập luyện cùng GPS băng tần kép giúp ghi lại quãng đường chạy bộ chính xác không cần mang điện thoại.

Màn hình AMOLED sáng rõ ngoài trời và thời lượng pin lên đến 10 ngày giúp bạn quên đi nỗi lo sạc hằng đêm.',
'Màn hình: 1.43" AMOLED (466 × 466), 1.000 nit
Cảm biến: Nhịp tim quang học, SpO2, Gia tốc, GPS
Thời lượng pin: Tối đa 10 ngày (thông thường)
Kháng nước: 5 ATM (bơi lội hồ bơi)
Kết nối: Bluetooth 5.3 (tương thích iOS & Android)
Trọng lượng: 34 g (chưa tính dây)',
'2026-12-10'),

(3, 'Sony WH-1000XM6', 8490000, '/images/products/sony-wh-1000xm6.jpg',
'Sony WH-1000XM6 nâng chuẩn chống ồn chủ động lên tầm cao mới nhờ hệ thống 8 micro thu âm môi trường và bộ xử lý QN thế hệ mới. Đệm tai da mềm thoáng khí cùng trọng lượng siêu nhẹ giúp bạn đeo làm việc tập trung hoặc bay đường dài suốt nhiều giờ mà không đau tai.

Hỗ trợ kết nối đa điểm đồng thời 2 thiết bị và chuẩn âm thanh Hi-Res Audio Wireless LDAC giàu chi tiết.',
'Kiểu dáng: Chụp tai (Over-ear), gập gọn
Chống ồn: ANC thích ứng 8 micro + Xuyên âm thông minh
Thời lượng pin: 30 giờ (ANC bật) / 40 giờ (ANC tắt)
Kết nối: Bluetooth 5.4, LDAC, AAC, Jack 3.5 mm
Trọng lượng: 250 g
Tính năng khác: Speak-to-Chat, Multipoint 2 thiết bị',
'2026-12-11'),

(2, 'Laptop NovaBook Air 14', 18990000, '/images/products/laptop-novabook-air-14.jpg',
'Laptop NovaBook Air 14 thế hệ mới được tối ưu riêng cho sinh viên và nhân viên văn phòng cần một chiếc máy gọn nhẹ nhưng vẫn đầy đủ cổng kết nối. Thân vỏ hợp kim magie-nhôm chỉ nặng 1,3 kg, mỏng 14 mm nhưng vẫn trang bị đủ USB-C, USB-A và HDMI tiêu chuẩn.

Màn hình 14 inch độ phân giải 2.8K chống chói độ sáng 400 nit giúp đọc mã nguồn và bảng tính rõ nét suốt ngày dài mà không mỏi mắt.',
'Màn hình: 14.0" IPS 2.8K (2880 × 1800), 90 Hz
Vi xử lý: 8 nhân 16 luồng, xung nhịp 4.9 GHz
RAM / Bộ nhớ: 16 GB LPDDR5 / 512 GB NVMe Gen4
Pin & Sạc: 65 Wh — khoảng 12 giờ, sạc nhanh 65W
Kết nối: Wi-Fi 6E, 2× USB-C, 2× USB-A, HDMI
Trọng lượng: 1,30 kg',
'2026-12-12'),

(3, 'AirPods Pro 2', 5790000, '/images/products/airpods-pro-2.jpg',
'AirPods Pro 2 (USB-C) trang bị chip H2 mạnh mẽ cho khả năng khử tiếng ồn chủ động ấn tượng và chế độ Âm thanh Thích ứng tự động cân bằng theo môi trường. Thiết kế công thái học siêu nhẹ đi kèm 4 kích cỡ đệm tai silicone giúp đeo chắc chắn khi di chuyển hay tập luyện.

Hộp sạc MagSafe cổng USB-C đạt chuẩn kháng bụi nước IP54 và tích hợp chip U1 tìm kiếm chính xác qua Find My.',
'Kiểu dáng: Nhét tai True Wireless (In-ear)
Chống ồn: ANC chủ động + Xuyên âm thích ứng
Thời lượng pin: 6 giờ tai nghe / 30 giờ kèm hộp sạc
Kết nối: Bluetooth 5.3, USB-C, MagSafe
Kháng nước: IP54 (tai nghe và hộp sạc)
Trọng lượng: 5,3 g mỗi bên tai',
'2026-12-13'),

(2, 'MacBook Air M4 13 inch', 26990000, '/images/products/macbook-air-m4.jpg',
'MacBook Air M4 13 inch kết hợp hoàn hảo giữa tính di động 1,24 kg và hiệu năng vượt trội cho sinh viên CNTT, lập trình viên và người làm nội dung. Thiết kế nhôm nguyên khối không quạt giúp máy vận hành im lặng tuyệt đối ngay cả khi chạy Docker, VS Code và hàng chục tab trình duyệt.

Màn hình Liquid Retina 13,6 inch hỗ trợ 1 tỷ màu cùng hệ thống 4 loa Spatial Audio mang lại trải nghiệm làm việc và giải trí đỉnh cao ở mọi nơi.',
'Màn hình: 13.6" Liquid Retina (2560 × 1664), 500 nit
Vi xử lý: Apple M4 (10-core CPU, 8-core GPU)
RAM / Bộ nhớ: 16 GB Unified / 256 GB SSD
Pin & Sạc: 53.8 Wh — tối đa 18 giờ, MagSafe 3
Kết nối: 2× Thunderbolt 4, Wi-Fi 6E, Jack 3.5 mm
Trọng lượng: 1,24 kg',
'2026-12-14'),

(1, 'Samsung Galaxy S25 Ultra', 27490000, '/images/products/galaxy-s25-ultra.jpg',
'Galaxy S25 Ultra là chiếc smartphone toàn diện cho công việc và sáng tạo với bút S Pen độ trễ siêu thấp tích hợp ngay trong thân máy Titan. Màn hình Dynamic AMOLED 2X 6,9 inch phủ lớp chống chói thế hệ mới giúp đọc tài liệu ngoài trời cực kỳ dễ chịu.

Cảm biến chính 200 MP kết hợp bộ công cụ Galaxy AI hỗ trợ dịch trực tiếp, tóm tắt ghi chú và chỉnh sửa ảnh chuyên nghiệp chỉ với một chạm.',
'Màn hình: 6.9" Dynamic AMOLED 2X, QHD+, 120 Hz
Vi xử lý: Snapdragon 8 Elite for Galaxy
RAM / Bộ nhớ: 12 GB / 256 GB UFS 4.0
Pin & Sạc: 5.000 mAh, sạc nhanh 45W
Kết nối: 5G, Wi-Fi 7, Bluetooth 5.4, S Pen
Trọng lượng: 218 g',
'2026-12-16'),

(1, 'iPhone 16 Pro 256GB', 28990000, '/images/products/iphone-16-pro.jpg',
'iPhone 16 Pro sở hữu khung viền Titan siêu nhẹ cùng màn hình Super Retina XDR 6,3 inch viền siêu mỏng tần số quét ProMotion 120 Hz. Sức mạnh từ chip A18 Pro tiến trình 3 nm giúp xử lý mượt mà tác vụ AI, dựng video ProRes và chơi game đồ họa cao.

Cụm 3 camera Pro gồm cảm biến chính 48 MP Fusion, góc siêu rộng 48 MP và ống kính tele 5x quang học mang lại độ chi tiết sắc nét cả trong điều kiện thiếu sáng.',
'Màn hình: 6.3" OLED Super Retina XDR, 120 Hz
Vi xử lý: Apple A18 Pro (3 nm)
RAM / Bộ nhớ: 8 GB / 256 GB NVMe
Pin & Sạc: Xem video 27 giờ, sạc nhanh 25W MagSafe
Kết nối: 5G, Wi-Fi 7, Bluetooth 5.3, USB-C
Trọng lượng: 199 g',
'2026-12-18');

INSERT INTO news (title, author, image, summary, content, created_at) VALUES
('Chính sách đổi mới 1-đổi-1 trong 30 ngày và bảo hành chính hãng', 'Ban biên tập TechHub', '/images/news/chinh-sach-bao-hanh.jpg',
'Minh bạch quy trình kiểm tra, đổi mới 30 ngày đầu không mất phí và bảo hành chính hãng 12–24 tháng cho mọi sản phẩm.',
'Mua thiết bị công nghệ không chỉ dừng lại ở lúc thanh toán mà còn là sự đồng hành trong suốt quá trình sử dụng. TechHub xây dựng chính sách hậu mãi rõ ràng, dễ hiểu và đặt quyền lợi khách hàng lên hàng đầu.

## Đổi mới 1-đổi-1 trong 30 ngày đầu
Trong vòng 30 ngày kể từ ngày nhận hàng, nếu thiết bị phát sinh lỗi phần cứng từ nhà sản xuất, TechHub cam kết đổi ngay sản phẩm mới nguyên hộp cùng model mà không phát sinh bất kỳ chi phí nào.

## Bảo hành nhanh chóng & minh bạch
Sau thời gian đổi mới, sản phẩm tiếp tục hưởng bảo hành chính hãng từ 12 đến 24 tháng tùy dòng máy. Thời gian tiếp nhận và xử lý trung bình từ 3 đến 5 ngày làm việc; khách hàng được hỗ trợ mượn thiết bị dự phòng đối với dòng laptop phục vụ học tập.',
'2026-10-30'),

('Bàn phím cơ và bàn phím thường: Lập trình viên nên chọn loại nào?', 'Nguyễn Quang An', '/images/news/ban-phim-co-va-thuong.jpg',
'Phân tích cảm giác gõ, độ bền, tiếng ồn và chi phí giữa bàn phím cơ hot-swap với bàn phím màng truyền thống.',
'Với sinh viên công nghệ và lập trình viên phải gõ hàng nghìn dòng mã mỗi tuần, bàn phím là công cụ trực tiếp ảnh hưởng đến sự thoải mái và năng suất làm việc.

## Ưu điểm của bàn phím cơ hiện đại
Mỗi phím trên bàn phím cơ có công tắc (switch) cơ học độc lập cho phản hồi rõ ràng, hành trình phím đồng đều và độ bền lên đến 50–80 triệu lần nhấn. Những mẫu có mạch hot-swap như KeyMaster K87 còn cho phép bạn thay switch êm (Silent Linear) nếu làm việc trong văn phòng đông người.

## Khi nào bàn phím thường vẫn hợp lý?
Bàn phím màng hoặc phím cắt kéo mỏng nhẹ có lợi thế là gọn, giá mềm và gần như không phát ra tiếng động, phù hợp nếu bạn thường xuyên di chuyển và cần nhét vừa balo nhỏ.

## Gợi ý layout chuẩn cho người viết code
Layout TKL (87 phím) giữ nguyên cụm phím mũi tên, Home/End, Delete và hàng F1–F12 rất cần thiết cho debug mà vẫn gọn hơn 20% so với bàn phím full-size.',
'2026-11-05'),

('Đồng hồ thông minh nào phù hợp cho người mới bắt đầu tập luyện?', 'Lê Thu Hà', '/images/news/chon-dong-ho-thong-minh.jpg',
'Gợi ý 4 tiêu chí thực tế giúp người mới mua smartwatch không bị lãng phí: thời lượng pin, màn hình ngoài trời, GPS và cảm biến.',
'Thị trường đồng hồ thông minh hiện nay rất đa dạng từ vài trăm nghìn đến hàng chục triệu đồng. Nếu đây là chiếc smartwatch đầu tiên của bạn, hãy tập trung vào những giá trị cốt lõi dùng mỗi ngày.

## Thời lượng pin tối thiểu 7 ngày
Rất nhiều người mới bỏ xó đồng hồ sau một tháng chỉ vì mệt mỏi phải sạc pin mỗi tối. Những mẫu có pin 7–10 ngày như FitPulse 3 cho phép bạn đeo liên tục cả khi ngủ để theo dõi chất lượng giấc ngủ đầy đủ.

## Màn hình AMOLED và GPS độc lập
Nếu bạn hay chạy bộ buổi sáng hoặc đạp xe công viên, màn hình AMOLED độ sáng cao giúp xem nhịp tim, tốc độ ngay dưới ánh nắng mà không cần che tay. GPS tích hợp giúp bạn để điện thoại ở nhà cho nhẹ người.',
'2026-11-12'),

('Miễn phí giao hàng hỏa tốc 2 giờ nội thành cho đơn từ 500.000 đ', 'Ban biên tập TechHub', '/images/news/giao-hang-hoa-toc.jpg',
'Đặt hàng trước 19h mỗi ngày để nhận thiết bị trong vòng 2 giờ tại khu vực nội thành, đồng kiểm trước khi thanh toán.',
'Hiểu rằng khi cần gấp một củ sạc laptop, chuột mới hay món quà công nghệ, bạn không muốn chờ đợi nhiều ngày, TechHub chính thức nâng cấp dịch vụ giao hàng hỏa tốc nội thành.

## Phạm vi áp dụng và thời gian giao
Tất cả đơn hàng từ 500.000 ₫ trở lên trong khu vực nội thành Hà Nội và TP. Hồ Chí Minh đều được miễn phí vận chuyển và giao trong khung 2 giờ kể từ khi xác nhận. Với đơn hàng ngoại tỉnh, TechHub hỗ trợ chuyển phát nhanh 1–3 ngày qua đối tác uy tín.

## Quyền lợi đồng kiểm an tâm
Khách hàng được mở hộp kiểm tra ngoại quan sản phẩm, số serial và đầy đủ phụ kiện trước khi ký nhận hoặc thanh toán. Nếu phát hiện lỗi kỹ thuật ngay khi nhận hàng, nhân viên sẽ hỗ trợ đổi mới tức thì.',
'2026-11-20'),

('Cách chọn tai nghe chống ồn phù hợp cho học tập và làm việc', 'Trần Minh Khoa', '/images/news/chon-tai-nghe-chong-on.jpg',
'Nên chọn tai nghe nhét tai true wireless gọn nhẹ hay tai nghe chụp tai chống ồn sâu? So sánh chi tiết theo từng nhu cầu.',
'Một chiếc tai nghe tốt giúp bạn tách biệt khỏi tiếng ồn quán cà phê, phòng làm việc mở hay ký túc xá để tập trung tối đa. Tuy nhiên, không có mẫu tai nghe nào hoàn hảo cho tất cả mọi người.

## Khi nào nên chọn tai nghe nhét tai (In-ear True Wireless)?
Nếu bạn thường xuyên di chuyển, chạy bộ, hoặc cần cất gọn vào túi quần, các mẫu như AirPods Pro 2 là lựa chọn số một. Chúng không gây nóng tai vào mùa hè, có khả năng kháng mồ hôi và đủ tiện lợi để họp trực tuyến ngắn.

## Khi nào nên chọn tai nghe chụp tai (Over-ear)?
Tai nghe chụp tai như Sony WH-1000XM6 mang lại hiệu quả cách âm thụ động lẫn chủ động vượt trội, âm trường rộng và thời lượng pin 30–40 giờ liên tục. Đây là trợ thủ tuyệt vời khi bạn cần tập trung viết báo cáo, lập trình nhiều giờ hoặc đi máy bay.

## 3 tiêu chí không thể bỏ qua khi thử tai nghe
Hãy chú ý độ êm của đệm tai sau 30 phút đeo, chất lượng micro lọc gió khi gọi điện và tính năng kết nối đa điểm (Multipoint) để chuyển nhanh giữa laptop và điện thoại.',
'2026-11-28'),

('5 cách kéo dài thời lượng pin laptop và điện thoại hiệu quả', 'Lê Thu Hà', '/images/news/meo-tiet-kiem-pin.jpg',
'Vài thiết lập đơn giản giúp tăng thêm 1–2 giờ sử dụng mỗi ngày và giữ sức khỏe pin bền lâu suốt nhiều năm.',
'Pin lithium-ion sẽ xuống cấp nhanh hơn nếu thường xuyên hoạt động ở nhiệt độ cao hoặc bị xả cạn về 0%. Chỉ cần thay đổi 5 thói quen nhỏ dưới đây, bạn sẽ thấy sự khác biệt rõ rệt.

## 1. Tối ưu độ sáng và bật chế độ tối (Dark Mode)
Màn hình là linh kiện tiêu thụ nhiều điện năng nhất. Trên các thiết bị dùng tấm nền OLED/AMOLED như Zenbook 14 OLED hay Galaxy S25 Ultra, bật giao diện tối giúp giảm đáng kể mức tiêu hao pin.

## 2. Duy trì mức pin trong ngưỡng 20% – 80%
Hầu hết laptop và smartphone đời mới đều có tùy chọn "Giới hạn sạc 80%" trong phần Cài đặt pin. Bật tính năng này khi bạn thường xuyên cắm sạc cố định tại bàn làm việc.

## 3. Kiểm soát ứng dụng chạy nền & định vị
Tắt quyền làm mới nền cho những ứng dụng mạng xã hội ít dùng và chỉ cho phép truy cập GPS "Khi dùng ứng dụng".

## 4. Dùng củ sạc chuẩn công nghệ GaN
Bộ sạc chất lượng như Anker 65W GaN điều tiết điện áp và nhiệt độ ổn định hơn nhiều so với sạc trôi nổi, tránh gây phồng hoặc chai pin sớm.

## 5. Tránh vừa sạc vừa chạy tác vụ quá nóng
Nhiệt độ trên 40°C là kẻ thù lớn nhất của tuổi thọ pin. Hãy đặt laptop trên mặt bàn phẳng thoáng khí thay vì trên đệm hoặc chăn.',
'2026-12-06'),

('Ra mắt NovaBook Air 14 thế hệ mới: Màn hình 2.8K, nhẹ 1,3 kg', 'Nguyễn Quang An', '/images/news/ra-mat-novabook-air-14.jpg',
'Phiên bản 2026 nhẹ hơn 100g, pin kéo dài thêm 2 giờ và giữ trọn vẹn các cổng kết nối USB-A, USB-C, HDMI.',
'NovaBook Air 14 thế hệ mới chính thức lên kệ tại TechHub với nhiều nâng cấp thiết thực xuất phát từ phản hồi của sinh viên và người dùng văn phòng.

## Thiết kế mỏng 14 mm nhưng không cắt giảm cổng kết nối
Khác với nhiều mẫu ultrabook buộc người dùng phải mang theo cổng chuyển rườm rà, NovaBook Air 14 vẫn bố trí đầy đủ 2 cổng USB-C hỗ trợ sạc PD, 2 cổng USB-A truyền thống và 1 cổng HDMI 2.1 để cắm thẳng máy chiếu trên lớp thuyết trình.

## Tấm nền 2.8K 90 Hz sắc nét
Màn hình 14 inch tỷ lệ 16:10 hiển thị thêm nhiều dòng văn bản và mã nguồn hơn so với tỷ lệ 16:9 cũ. Độ sáng đạt 400 nit cùng lớp phủ chống lóa giúp nhìn rõ kể cả khi ngồi sát cửa sổ.

## Giá bán và bảo hành
Máy được phân phối chính hãng với giá niêm yết 20.990.000 ₫ (ưu đãi ra mắt còn 18.990.000 ₫) kèm chế độ bảo hành 24 tháng.',
'2026-12-10'),

('Đánh giá MacBook Air M4 13 inch cho sinh viên CNTT năm 2026', 'Nguyễn Hoàng Nam', '/images/news/macbook-air-sinh-vien.jpg',
'RAM mặc định nâng lên 16GB, máy chạy mát không quạt và pin đủ dùng trọn vẹn 2 ngày lên giảng đường.',
'Trước đây, rào cản lớn nhất khi sinh viên công nghệ thông tin cân nhắc MacBook Air là mức RAM 8 GB khá chật chội. Với thế hệ MacBook Air M4 mới, Apple đã nâng cấu hình tiêu chuẩn lên 16 GB RAM, biến chiếc máy này thành lựa chọn cực kỳ thuyết phục.

## Hiệu năng lập trình web, mobile và Docker
Thử nghiệm thực tế chạy đồng thời VS Code, Vite dev server, MySQL local qua Docker và 20 tab Chrome, máy phản hồi tức thì và gần như không hề giảm xung. Vì không có quạt tản nhiệt, bạn có thể ngồi code trong thư viện hoàn toàn yên tĩnh.

## Pin 18 giờ và sự gọn nhẹ
Với trọng lượng chỉ 1,24 kg, việc mang máy từ nhà tới trường, đi học nhóm ở quán cà phê rồi làm bài tập lớn buổi tối trở nên nhẹ nhàng hơn bao giờ hết. Đa số sinh viên có thể để củ sạc ở nhà trong những ngày chỉ học lý thuyết.

## Lưu ý nhỏ trước khi chọn mua
Nếu bạn học chuyên sâu về lập trình đồ họa 3D hoặc chạy máy ảo Windows nặng, hãy cân nhắc nâng cấp dung lượng SSD lên 512 GB hoặc tham khảo thêm NovaBook Pro 16 có card đồ họa rời.',
'2026-12-14'),

('TechHub ưu đãi cuối năm đến 30% cho Laptop, Điện thoại & Phụ kiện', 'Ban biên tập TechHub', '/images/news/uu-dai-cuoi-nam.jpg',
'Từ 15/12 đến hết 31/12/2026, hàng loạt sản phẩm công nghệ chính hãng tại TechHub giảm từ 10% đến 30% cùng quà tặng hấp dẫn.',
'Khép lại năm 2026 sôi động, TechHub triển khai chương trình ưu đãi lớn nhất năm áp dụng đồng thời tại showroom và trên hệ thống website chính thức.

## Những mức giảm đáng chú ý nhất
Trong đợt này, Laptop NovaBook Air 14 được giảm thẳng 2.000.000 ₫ chỉ còn 18.990.000 ₫ — lựa chọn sáng giá cho sinh viên chuẩn bị kỳ học mới. Bộ đôi flagship iPhone 16 Pro 256GB và Galaxy S25 Ultra cùng nhận mức trợ giá 2.500.000 ₫ kèm gói bảo hành 1 đổi 1 trong 30 ngày.

## Quà tặng kèm đơn hàng từ 3 triệu đồng
Khách hàng đặt mua đơn hàng từ 3.000.000 ₫ trở lên sẽ được tặng thêm chuột không dây công thái học SwiftClick M2 hoặc phiếu mua phụ kiện trị giá 300.000 ₫. Số lượng quà tặng có giới hạn theo từng ngày.

## Hỗ trợ sinh viên & trả góp 0%
Sinh viên mang theo thẻ sinh viên khi mua laptop hoặc máy tính bảng sẽ được giảm thêm 300.000 ₫ và hỗ trợ cài đặt phần mềm học tập hoàn toàn miễn phí.',
'2026-12-16'),

('Galaxy S25 Ultra sau 3 tháng sử dụng: Pin và camera có thực sự vượt trội?', 'Trần Minh Khoa', '/images/news/galaxy-s25-review.jpg',
'Trải nghiệm thực tế 90 ngày với Galaxy S25 Ultra: màn hình chống chói gây nghiện, pin vẫn là điểm mạnh nhất và S Pen hữu ích bất ngờ.',
'Sau hơn ba tháng sử dụng Samsung Galaxy S25 Ultra làm máy chính cho cả công việc văn phòng lẫn chụp ảnh sự kiện, điều khiến tôi ấn tượng nhất không phải là thông số điểm chuẩn mà là sự ổn định đáng tin cậy mỗi ngày.

## Màn hình chống phản chiếu tạo khác biệt rõ rệt
Lớp kính chống chói thế hệ mới giúp màn hình 6,9 inch gần như không bị bóng gương dưới ánh đèn trần hay nắng gắt ngoài trời. Khi đọc tài liệu PDF hoặc chỉnh sửa bảng tính trên xe buýt, bạn không cần đẩy độ sáng tối đa, nhờ đó gián tiếp tiết kiệm thêm pin.

## Pin 5.000 mAh và nhiệt độ vận hành
Với cường độ dùng hỗn hợp 5G, họp trực tuyến, chụp ảnh và ghi chú bằng S Pen, máy dễ dàng trụ hết 1,5 ngày với hơn 7 giờ bật màn hình. Con chip tối ưu tiến trình mới giúp máy chỉ ấm nhẹ khi quay video 4K kéo dài.

## Camera 200 MP và Galaxy AI thực dụng
Cụm camera zoom 5x cho chất lượng ảnh chân dung và chụp sân khấu sắc nét, dải tương phản rộng. Các tính năng như tóm tắt bản ghi âm cuộc họp hay khoanh tròn để tìm kiếm thực sự tiết kiệm thời gian thay vì chỉ là mánh quảng cáo.',
'2026-12-19');

-- Tài khoản đăng nhập trang quản trị: admin@techhub.vn / admin123
INSERT INTO users (full_name, email, password_hash) VALUES
('Quản trị viên', 'admin@techhub.vn', '$2b$10$X8cThZpV7XtsPT.rSqNxPOn4emgtGnr/P3E38yAjCljPUygm6U7Um');
