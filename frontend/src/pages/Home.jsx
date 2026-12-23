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
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("/api/products")
      .then((res) => setProducts(res.data))
      .catch((err) => setMessage(getErrorMessage(err)));
    axios
      .get("/api/news")
      .then((res) => setNews(res.data))
      .catch((err) => setMessage(getErrorMessage(err)));
  }, []);

  return (
    <>
      <section className="navy">
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-md-6">
              <h1 className="fw-bold">Đồ công nghệ cho học tập và làm việc</h1>
              <p className="lead">Xem giá, thông số sản phẩm và đọc tin công nghệ.</p>
              <Link to="/products" className="btn btn-primary btn-lg">
                Xem sản phẩm
              </Link>
            </div>
            <div className="col-md-6">
              <img src="/images/hero-showcase.jpg" alt="" className="img-fluid rounded-4" />
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {message && <p className="mt-5">{message}</p>}

        <h2 className="h4 fw-bold mt-5 mb-3">Sản phẩm mới</h2>
        <div className="row row-cols-2 row-cols-lg-4 g-3">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <h2 className="h4 fw-bold mt-5 mb-3">Tin tức mới</h2>
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {news.slice(0, 3).map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </div>
      </div>
    </>
  );
}

export default Home;
