// Khung của cả website: Header, nội dung trang, Footer
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import axios from "axios";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import Login from "./pages/Login";
import AdminProducts from "./pages/AdminProducts";
import AdminNews from "./pages/AdminNews";
import AdminCategories from "./pages/AdminCategories";

function App() {
  const [user, setUser] = useState(null); // người đang đăng nhập, null là chưa đăng nhập
  const [checking, setChecking] = useState(true); // đang hỏi server xem đã đăng nhập chưa
  const { pathname } = useLocation(); // địa chỉ trang hiện tại, ví dụ /products

  // Mở website: hỏi server xem đã đăng nhập từ trước chưa
  useEffect(() => {
    axios
      .get("/api/me")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  // Chuyển sang trang khác thì cuộn lên đầu trang
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Trang quản trị: chưa đăng nhập thì hiện form đăng nhập thay cho trang đó
  function adminPage(page) {
    if (checking) return <p className="container py-5">Đang tải...</p>;
    if (!user) return <Login setUser={setUser} />;
    return page;
  }

  // min-vh-100 và flex-grow-1: trang ngắn thì Footer vẫn nằm sát đáy màn hình
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header user={user} setUser={setUser} />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:id" element={<NewsDetail />} />

          <Route path="/admin" element={<Navigate to="/admin/products" replace />} />
          <Route path="/admin/products" element={adminPage(<AdminProducts />)} />
          <Route path="/admin/news" element={adminPage(<AdminNews />)} />
          <Route path="/admin/categories" element={adminPage(<AdminCategories />)} />

          <Route path="*" element={<p className="container py-5">Không tìm thấy trang này.</p>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
