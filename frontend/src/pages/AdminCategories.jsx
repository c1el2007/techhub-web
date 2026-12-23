// Quản lý danh mục: xem, thêm, sửa, xóa
// Đây là trang quản trị ngắn nhất, nên đọc trang này trước AdminProducts và AdminNews
import { useEffect, useState } from "react";
import axios from "axios";
import AdminMenu from "../components/AdminMenu";
import { getErrorMessage } from "../utils";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null); // dữ liệu đang nhập, null là form đang đóng
  const [message, setMessage] = useState(""); // câu báo thành công

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const res = await axios.get("/api/categories");
      setCategories(res.data);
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

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // form có id là đang sửa, không có id là thêm mới
      const res = form.id
        ? await axios.put(`/api/categories/${form.id}`, form)
        : await axios.post("/api/categories", form);
      setMessage(res.data.message);
      setForm(null);
      window.scrollTo(0, 0);
      loadCategories();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  async function handleDelete(category) {
    if (!confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) return;
    try {
      const res = await axios.delete(`/api/categories/${category.id}`);
      setMessage(res.data.message);
      loadCategories();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  return (
    <div className="container py-4">
      <AdminMenu />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 fw-bold mb-0">Quản lý danh mục</h1>
        <button className="btn btn-primary" onClick={() => openForm({ name: "" })}>
          Thêm mới
        </button>
      </div>

      {/* message && ...: chỉ hiện khi message có chữ */}
      {message && <div className="alert alert-success">{message}</div>}

      {/* form && ...: chỉ hiện khi form đang mở (khác null) */}
      {form && (
        <form className="card card-body mb-4" onSubmit={handleSubmit}>
          <h2 className="h5">{form.id ? "Sửa danh mục" : "Thêm danh mục"}</h2>
          <label className="mb-3">
            Tên danh mục
            <input
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <div>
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
              <th>Tên danh mục</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {/* map: mỗi danh mục trong mảng thành 1 dòng <tr> của bảng */}
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td className="text-end text-nowrap">
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => openForm(category)}
                  >
                    Sửa
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(category)}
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

export default AdminCategories;
