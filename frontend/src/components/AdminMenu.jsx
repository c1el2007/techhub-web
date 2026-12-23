// Menu con của trang quản trị
import { NavLink } from "react-router-dom";

function AdminMenu() {
  return (
    <nav className="nav nav-tabs mb-4">
      <NavLink to="/admin/products" className="nav-link">
        Sản phẩm
      </NavLink>
      <NavLink to="/admin/news" className="nav-link">
        Tin tức
      </NavLink>
      <NavLink to="/admin/categories" className="nav-link">
        Danh mục
      </NavLink>
    </nav>
  );
}

export default AdminMenu;
