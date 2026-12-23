// Đổi mật khẩu trang quản trị. Cách dùng: node change-password.js mat_khau_moi
import bcrypt from "bcryptjs";
import db from "./db.js";

const password = process.argv[2]; // chữ gõ sau tên file

if (!password || password.length < 8) {
  console.log("Hãy gõ: node change-password.js mat_khau_moi (ít nhất 8 ký tự)");
} else {
  const hash = await bcrypt.hash(password, 10);
  await db.query("UPDATE users SET password_hash = ? WHERE id = 1", [hash]);
  console.log("Đã đổi mật khẩu");
}

process.exit();
