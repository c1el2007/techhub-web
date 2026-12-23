// Thanh menu ở đầu trang
import { Link, NavLink } from "react-router-dom";
import axios from "axios";

function Header({ user, setUser }) {
  function handleLogout() {
    axios.post("/api/logout").then(() => setUser(null));
  }

  return (
    <header className="bg-white border-bottom">
      <div className="container d-flex flex-wrap align-items-center gap-3 py-2">
        <Link to="/" className="fs-5 fw-bold text-dark text-decoration-none">
          <img src="/favicon.svg" alt="" width="32" /> TechHub
        </Link>

        {/* Trên điện thoại: menu chiếm cả dòng thứ hai. Màn hình lớn: nằm cạnh logo */}
        <nav className="nav nav-underline col-12 col-sm-auto order-last order-sm-0">
          <NavLink to="/products" className="nav-link">
            Sản phẩm
          </NavLink>
          <NavLink to="/news" className="nav-link">
            Tin tức
          </NavLink>
          {user && (
            <NavLink to="/admin" className="nav-link">
              Quản trị
            </NavLink>
          )}
        </nav>

        {user ? (
          <button className="btn btn-outline-secondary btn-sm ms-auto" onClick={handleLogout}>
            Đăng xuất
          </button>
        ) : (
          <Link to="/admin" className="btn btn-outline-primary btn-sm ms-auto">
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
