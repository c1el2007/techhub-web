// Trang sản phẩm: tìm theo tên, lọc theo danh mục, chia trang
import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import { getErrorMessage } from "../utils";

const PAGE_SIZE = 8; // số sản phẩm mỗi trang

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("Đang tải...");

  // Mở trang: tải danh mục để cho vào ô chọn
  useEffect(() => {
    axios.get("/api/categories").then((res) => setCategories(res.data));
  }, []);

  // Mở trang hoặc đổi danh mục: tải lại sản phẩm
  useEffect(() => {
    loadProducts();
  }, [categoryId]);

  async function loadProducts() {
    try {
      const res = await axios.get("/api/products", {
        params: { search: search, category_id: categoryId },
      });
      setProducts(res.data);
      setPage(1);
      setMessage(res.data.length === 0 ? "Không tìm thấy sản phẩm nào." : "");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  function handleSearch(e) {
    e.preventDefault(); // không cho trình duyệt tải lại cả trang
    loadProducts();
  }

  // Cắt lấy sản phẩm của trang đang xem. Trang 1: 0-7, trang 2: 8-15...
  const start = (page - 1) * PAGE_SIZE;
  const productsOfPage = products.slice(start, start + PAGE_SIZE);

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-3">Sản phẩm</h1>

      <form className="row g-2 mb-4" onSubmit={handleSearch}>
        <div className="col-md-4">
          <select
            className="form-select"
            aria-label="Danh mục"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col">
          <input
            className="form-control"
            placeholder="Tìm theo tên sản phẩm"
            aria-label="Tìm theo tên sản phẩm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-auto">
          <button className="btn btn-primary">Tìm</button>
        </div>
      </form>

      {message && <p>{message}</p>}

      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
        {productsOfPage.map((product) => (
          <div className="col" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <Pagination total={products.length} pageSize={PAGE_SIZE} page={page} setPage={setPage} />
    </div>
  );
}

export default Products;
