// Trang chủ: 4 sản phẩm mới nhất và 3 tin mới nhất
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import NewsCard from "../components/NewsCard";
import { getErrorMessage } from "../utils";

function Home() {
  const [products, setProducts] = useState([]);
  const [news, setNews] = useState([]);
  const [message, setMessage] = useState("Đang tải...");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const productRes = await axios.get("/api/products");
      const newsRes = await axios.get("/api/news");
      setProducts(productRes.data);
      setNews(newsRes.data);
      setMessage("");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  return (
    <>
      <section className="hero">
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-md-6">
              <h1 className="fw-bold">Đồ công nghệ cho học tập và làm việc</h1>
              <p className="lead">
                Xem giá và thông số của điện thoại, laptop, phụ kiện, và đọc tin công nghệ mới.
              </p>
              <Link to="/products" className="btn btn-primary btn-lg">
                Xem sản phẩm
              </Link>
            </div>
            <div className="col-md-6">
              <img
                src="/images/hero-showcase.jpg"
                alt="Laptop, điện thoại, tai nghe và đồng hồ"
                className="img-fluid rounded-4"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {message && <p className="mt-5">{message}</p>}

        <div className="d-flex justify-content-between align-items-center mt-5 mb-3">
          <h2 className="h4 fw-bold mb-0">Sản phẩm mới</h2>
          <Link to="/products">Xem tất cả</Link>
        </div>
        <div className="row row-cols-2 row-cols-lg-4 g-3">
          {products.slice(0, 4).map((product) => (
            <div className="col" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center mt-5 mb-3">
          <h2 className="h4 fw-bold mb-0">Tin tức mới</h2>
          <Link to="/news">Xem tất cả</Link>
        </div>
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {news.slice(0, 3).map((item) => (
            <div className="col" key={item.id}>
              <NewsCard news={item} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default Home;
