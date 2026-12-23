// API danh mục: xem, thêm, sửa, xóa
import express from "express";
import db from "../db.js";
import { requireLogin } from "../auth.js";

const router = express.Router();

// Kiểm tra dữ liệu gửi lên. Trả về câu báo lỗi, không có lỗi thì trả về ""
function checkCategory(category = {}) {
  if (!category.name || category.name.trim() === "") return "Chưa nhập tên danh mục";
  return "";
}

// Xem tất cả: GET /api/categories
router.get("/", async (req, res) => {
  const [categories] = await db.query("SELECT * FROM categories ORDER BY id");
  res.json(categories);
});

// Thêm: POST /api/categories
router.post("/", requireLogin, async (req, res) => {
  const error = checkCategory(req.body);
  if (error) return res.status(400).json({ message: error });

  await db.query("INSERT INTO categories (name) VALUES (?)", [req.body.name]);
  res.status(201).json({ message: "Đã thêm danh mục" });
});

// Sửa: PUT /api/categories/5
router.put("/:id", requireLogin, async (req, res) => {
  const error = checkCategory(req.body);
  if (error) return res.status(400).json({ message: error });

  const [result] = await db.query("UPDATE categories SET name = ? WHERE id = ?", [
    req.body.name,
    req.params.id,
  ]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy danh mục" });
  }
  res.json({ message: "Đã sửa danh mục" });
});

// Xóa: DELETE /api/categories/5
router.delete("/:id", requireLogin, async (req, res) => {
  // Danh mục còn sản phẩm thì không cho xóa
  const [products] = await db.query("SELECT id FROM products WHERE category_id = ?", [
    req.params.id,
  ]);
  if (products.length > 0) {
    return res.status(400).json({
      message: `Danh mục này đang có ${products.length} sản phẩm nên không xóa được`,
    });
  }

  const [result] = await db.query("DELETE FROM categories WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy danh mục" });
  }
  res.json({ message: "Đã xóa danh mục" });
});

export default router;
