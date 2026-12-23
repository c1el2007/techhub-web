// Thanh menu ở đầu trang
import { Link, NavLink, useNavigate } from "react-router-dom";
import axios from "axios";

function Header({ user, setUser }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await axios.post("/api/logout");
    setUser(null);
    navigate("/");
  }

  return (
    <header className="bg-white border-bottom sticky-md-top">
      <div className="container d-flex flex-wrap align-items-center column-gap-3 py-2">
        <Link to="/" className="logo">
          <img src="/favicon.svg" alt="" width="32" /> TechHub
        </Link>

        {/* NavLink tự thêm class "active" khi đang ở đúng trang đó */}
        <nav className="menu nav nav-underline">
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
          <>
            <span className="d-none d-md-inline">Xin chào, {user.full_name}</span>
            <button className="btn btn-outline-secondary btn-sm" onClick={handleLogout}>
              Đăng xuất
            </button>
          </>
        ) : (
          <Link to="/admin" className="btn btn-outline-primary btn-sm">
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
