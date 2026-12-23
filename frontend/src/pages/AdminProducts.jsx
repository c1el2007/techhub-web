// Quản lý sản phẩm: xem, thêm, sửa, xóa
import { useEffect, useState } from "react";
import axios from "axios";
import AdminMenu from "../components/AdminMenu";
import { formatPrice, getErrorMessage } from "../utils";

const emptyForm = { name: "", category_id: "", price: "", image: "", description: "", specs: "" };

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null); // dữ liệu đang nhập, null là form đang đóng
  const [message, setMessage] = useState(""); // câu báo thành công

  useEffect(() => {
    loadProducts();
    axios.get("/api/categories").then((res) => setCategories(res.data));
  }, []);

  async function loadProducts() {
    try {
      const res = await axios.get("/api/products");
      setProducts(res.data);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  // Bấm "Thêm" thì form trống, bấm "Sửa" thì form có sẵn dữ liệu cũ
  function openForm(data) {
    setForm(data);
    setMessage("");
    window.scrollTo(0, 0);
  }

  // Gõ vào ô nào thì cập nhật đúng trường đó, dựa vào name của ô
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // form có id là đang sửa, không có id là thêm mới
      const res = form.id
        ? await axios.put(`/api/products/${form.id}`, form)
        : await axios.post("/api/products", form);
      setMessage(res.data.message);
      setForm(null);
      window.scrollTo(0, 0);
      loadProducts();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  async function handleDelete(product) {
    if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) return;
    try {
      const res = await axios.delete(`/api/products/${product.id}`);
      setMessage(res.data.message);
      loadProducts();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  return (
    <div className="container py-4">
      <AdminMenu />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 fw-bold mb-0">Quản lý sản phẩm</h1>
        <button className="btn btn-primary" onClick={() => openForm(emptyForm)}>
          Thêm mới
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {form && (
        <form className="card card-body mb-4" onSubmit={handleSubmit}>
          <h2 className="h5">{form.id ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
          <div className="row g-3">
            <label className="col-md-6">
              Tên sản phẩm
              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-md-3">
              Danh mục
              <select
                className="form-select"
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
              >
                <option value="">Chọn danh mục</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="col-md-3">
              Giá (đồng)
              <input
                type="number"
                min="1"
                className="form-control"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-12">
              Đường dẫn ảnh
              <input
                className="form-control"
                name="image"
                placeholder="/images/products/ten-anh.jpg hoặc https://..."
                value={form.image}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-md-6">
              Mô tả
              <textarea
                className="form-control"
                rows="6"
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </label>
            <label className="col-md-6">
              Thông số (mỗi dòng 1 thông số)
              <textarea
                className="form-control"
                rows="6"
                name="specs"
                value={form.specs}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className="mt-3">
            <button className="btn btn-primary me-2">Lưu</button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setForm(null)}
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <img src={product.image} alt="" className="table-image" />
                </td>
                <td>{product.name}</td>
                <td>{product.category_name}</td>
                <td className="text-nowrap">{formatPrice(product.price)}</td>
                <td className="text-end text-nowrap">
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => openForm(product)}
                  >
                    Sửa
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(product)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;
