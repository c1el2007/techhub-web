// Trang tin tức: hiện tất cả các tin
import { useEffect, useState } from "react";
import axios from "axios";
import NewsCard from "../components/NewsCard";
import { getErrorMessage } from "../utils";

function News() {
  const [news, setNews] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("/api/news")
      .then((res) => setNews(res.data))
      .catch((err) => setMessage(getErrorMessage(err)));
  }, []);

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-3">Tin tức</h1>
      {message && <p>{message}</p>}
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
        {news.map((item) => (
          <NewsCard key={item.id} news={item} />
        ))}
      </div>
    </div>
  );
}

export default News;
