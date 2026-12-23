// Đăng nhập, đăng xuất và chặn người chưa đăng nhập
import bcrypt from "bcryptjs";
import db from "./db.js";

// POST /api/login
export async function login(req, res) {
  const { email = "", password = "" } = req.body || {};

  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = users[0];

  // So mật khẩu vừa nhập với mật khẩu đã băm trong cơ sở dữ liệu
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: "Sai email hoặc mật khẩu" });
  }

  // Ghi nhớ người này đã đăng nhập
  req.session.user = { id: user.id, full_name: user.full_name };
  res.json(req.session.user);
}

// POST /api/logout
export function logout(req, res) {
  req.session.destroy(() => res.json({ message: "Đã đăng xuất" }));
}

// GET /api/me: trả về người đang đăng nhập, chưa đăng nhập thì trả về null
export function me(req, res) {
  res.json(req.session.user || null);
}

// Đặt trước các API thêm, sửa, xóa: chưa đăng nhập thì dừng lại ở đây
export function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Bạn chưa đăng nhập hoặc đã hết phiên. Hãy tải lại trang để đăng nhập.",
    });
  }
  next();
}
