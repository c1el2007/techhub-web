// Quản lý tin tức: xem, thêm, sửa, xóa
import { useEffect, useState } from "react";
import axios from "axios";
import AdminMenu from "../components/AdminMenu";
import { formatDate, getErrorMessage } from "../utils";

const emptyForm = { title: "", author: "", image: "", summary: "", content: "" };

function AdminNews() {
  const [news, setNews] = useState([]);
  const [form, setForm] = useState(null); // dữ liệu đang nhập, null là form đang đóng
  const [message, setMessage] = useState(""); // câu báo thành công

  useEffect(() => {
    loadNews();
  }, []);

  async function loadNews() {
    try {
      const res = await axios.get("/api/news");
      setNews(res.data);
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
        ? await axios.put(`/api/news/${form.id}`, form)
        : await axios.post("/api/news", form);
      setMessage(res.data.message);
      setForm(null);
      window.scrollTo(0, 0);
      loadNews();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Bạn có chắc muốn xóa tin "${item.title}"?`)) return;
    try {
      const res = await axios.delete(`/api/news/${item.id}`);
      setMessage(res.data.message);
      loadNews();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  return (
    <div className="container py-4">
      <AdminMenu />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 fw-bold mb-0">Quản lý tin tức</h1>
        <button className="btn btn-primary" onClick={() => openForm(emptyForm)}>
          Thêm mới
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {form && (
        <form className="card card-body mb-4" onSubmit={handleSubmit}>
          <h2 className="h5">{form.id ? "Sửa tin tức" : "Thêm tin tức"}</h2>
          <div className="row g-3">
            <label className="col-md-8">
              Tiêu đề
              <input
                className="form-control"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-md-4">
              Tác giả
              <input
                className="form-control"
                name="author"
                value={form.author}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-12">
              Đường dẫn ảnh
              <input
                className="form-control"
                name="image"
                placeholder="/images/news/ten-anh.jpg hoặc https://..."
                value={form.image}
                onChange={handleChange}
                required
              />
            </label>
            <label className="col-12">
              Tóm tắt
              <textarea
                className="form-control"
                rows="2"
                name="summary"
                value={form.summary}
                onChange={handleChange}
              />
            </label>
            <label className="col-12">
              Nội dung (dòng bắt đầu bằng ## là tiêu đề nhỏ)
              <textarea
                className="form-control"
                rows="10"
                name="content"
                value={form.content}
                onChange={handleChange}
                required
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
              <th>Tiêu đề</th>
              <th>Tác giả</th>
              <th>Ngày đăng</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {news.map((item) => (
              <tr key={item.id}>
                <td>
                  <img src={item.image} alt="" className="table-image" />
                </td>
                <td>{item.title}</td>
                <td>{item.author}</td>
                <td>{formatDate(item.created_at)}</td>
                <td className="text-end text-nowrap">
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => openForm(item)}
                  >
                    Sửa
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(item)}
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

export default AdminNews;
