// API tin tức: xem, thêm, sửa, xóa
import express from "express";
import db from "../db.js";
import { requireLogin } from "../auth.js";

const router = express.Router();

// Kiểm tra dữ liệu gửi lên. Trả về câu báo lỗi, không có lỗi thì trả về ""
function checkNews(news = {}) {
  if (!news.title || news.title.trim() === "") return "Chưa nhập tiêu đề";
  if (!news.content || news.content.trim() === "") return "Chưa nhập nội dung";
  return "";
}

// Xem danh sách: GET /api/news
router.get("/", async (req, res) => {
  const [news] = await db.query("SELECT * FROM news ORDER BY id DESC");
  res.json(news);
});

// Xem 1 tin: GET /api/news/5
router.get("/:id", async (req, res) => {
  const [news] = await db.query("SELECT * FROM news WHERE id = ?", [req.params.id]);
  if (news.length === 0) {
    return res.status(404).json({ message: "Không tìm thấy tin tức" });
  }
  res.json(news[0]);
});

// Thêm: POST /api/news
router.post("/", requireLogin, async (req, res) => {
  const error = checkNews(req.body);
  if (error) return res.status(400).json({ message: error });

  const { title, author, image, summary, content } = req.body;
  await db.query(
    "INSERT INTO news (title, author, image, summary, content) VALUES (?, ?, ?, ?, ?)",
    [title, author, image, summary, content],
  );
  res.status(201).json({ message: "Đã thêm tin tức" });
});

// Sửa: PUT /api/news/5
router.put("/:id", requireLogin, async (req, res) => {
  const error = checkNews(req.body);
  if (error) return res.status(400).json({ message: error });

  const { title, author, image, summary, content } = req.body;
  const [result] = await db.query(
    "UPDATE news SET title = ?, author = ?, image = ?, summary = ?, content = ? WHERE id = ?",
    [title, author, image, summary, content, req.params.id],
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy tin tức" });
  }
  res.json({ message: "Đã sửa tin tức" });
});

// Xóa: DELETE /api/news/5
router.delete("/:id", requireLogin, async (req, res) => {
  const [result] = await db.query("DELETE FROM news WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy tin tức" });
  }
  res.json({ message: "Đã xóa tin tức" });
});

export default router;
