// Kết nối tới MySQL. Tên đăng nhập, mật khẩu nằm trong file .env
import "dotenv/config";
import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: true, // MySQL 8 cần dòng này thì mới cho đăng nhập
});

// Thử kết nối ngay khi chạy để biết sớm nếu sai mật khẩu hoặc chưa bật MySQL
db.query("SELECT 1 FROM users")
  .then(() => console.log("Đã kết nối MySQL"))
  .catch((err) => console.log("CHƯA kết nối được MySQL:", err.message));

export default db;
