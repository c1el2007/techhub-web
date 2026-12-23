// API sản phẩm: xem, tìm kiếm, thêm, sửa, xóa
import express from "express";
import db from "../db.js";
import { requireLogin } from "../auth.js";

const router = express.Router();

// Kiểm tra dữ liệu gửi lên. Trả về câu báo lỗi, không có lỗi thì trả về ""
function checkProduct(product = {}) {
  if (!product.name || product.name.trim() === "") return "Chưa nhập tên sản phẩm";
  if (!product.category_id) return "Chưa chọn danh mục";
  if (!(product.price > 0)) return "Giá phải lớn hơn 0";
  return "";
}

// Xem danh sách: GET /api/products
// Tìm theo tên và lọc theo danh mục: GET /api/products?search=laptop&category_id=2
router.get("/", async (req, res) => {
  const { search = "", category_id = "" } = req.query;

  // Đổi "đ" thành "d" để gõ "dien thoai" vẫn tìm ra "Điện thoại"
  const keyword = search.toLowerCase().replaceAll("đ", "d");

  let sql = `SELECT products.*, categories.name AS category_name
             FROM products JOIN categories ON products.category_id = categories.id
             WHERE REPLACE(LOWER(products.name), 'đ', 'd') LIKE ?`;
  const values = [`%${keyword}%`];

  if (category_id !== "") {
    sql += " AND products.category_id = ?";
    values.push(category_id);
  }
  sql += " ORDER BY products.id DESC";

  const [products] = await db.query(sql, values);
  res.json(products);
});

// Xem 1 sản phẩm: GET /api/products/5
router.get("/:id", async (req, res) => {
  const [products] = await db.query(
    `SELECT products.*, categories.name AS category_name
     FROM products JOIN categories ON products.category_id = categories.id
     WHERE products.id = ?`,
    [req.params.id],
  );
  if (products.length === 0) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(products[0]);
});

// Thêm: POST /api/products
router.post("/", requireLogin, async (req, res) => {
  const error = checkProduct(req.body);
  if (error) return res.status(400).json({ message: error });

  const { name, category_id, price, image, description, specs } = req.body;
  await db.query(
    `INSERT INTO products (name, category_id, price, image, description, specs)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, category_id, price, image, description, specs],
  );
  res.status(201).json({ message: "Đã thêm sản phẩm" });
});

// Sửa: PUT /api/products/5
router.put("/:id", requireLogin, async (req, res) => {
  const error = checkProduct(req.body);
  if (error) return res.status(400).json({ message: error });

  const { name, category_id, price, image, description, specs } = req.body;
  const [result] = await db.query(
    `UPDATE products
     SET name = ?, category_id = ?, price = ?, image = ?, description = ?, specs = ?
     WHERE id = ?`,
    [name, category_id, price, image, description, specs, req.params.id],
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json({ message: "Đã sửa sản phẩm" });
});

// Xóa: DELETE /api/products/5
router.delete("/:id", requireLogin, async (req, res) => {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json({ message: "Đã xóa sản phẩm" });
});

export default router;
