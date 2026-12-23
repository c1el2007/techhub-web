// File chạy đầu tiên: khởi động server và nối các API lại với nhau
import "dotenv/config";
import express from "express";
import session from "express-session";
import { login, logout, me } from "./auth.js";
import categories from "./routes/categories.js";
import products from "./routes/products.js";
import news from "./routes/news.js";

const app = express();

// Đọc dữ liệu JSON mà trình duyệt gửi lên
app.use(express.json());

// Ghi nhớ ai đã đăng nhập, giữ trong 8 giờ
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 8 * 60 * 60 * 1000 },
  }),
);

app.post("/api/login", login);
app.post("/api/logout", logout);
app.get("/api/me", me);
app.use("/api/categories", categories);
app.use("/api/products", products);
app.use("/api/news", news);

// Lỗi xảy ra ở API nào cũng chạy vào đây
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === "ER_DATA_TOO_LONG") {
    return res.status(400).json({ message: "Có ô nhập quá dài, hãy rút ngắn lại" });
  }
  res.status(err.status || 500).json({ message: "Máy chủ bị lỗi, vui lòng thử lại sau" });
});

app.listen(5000, (err) => {
  if (err) throw err; // ví dụ: cổng 5000 đang bị chương trình khác dùng
  console.log("Backend chạy tại http://localhost:5000");
});
