// Trang tin tức: danh sách tin, chia trang
import { useEffect, useState } from "react";
import axios from "axios";
import NewsCard from "../components/NewsCard";
import Pagination from "../components/Pagination";
import { getErrorMessage } from "../utils";

const PAGE_SIZE = 6; // số tin mỗi trang

function News() {
  const [news, setNews] = useState([]);
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("Đang tải...");

  useEffect(() => {
    loadNews();
  }, []);

  async function loadNews() {
    try {
      const res = await axios.get("/api/news");
      setNews(res.data);
      setMessage(res.data.length === 0 ? "Chưa có tin tức nào." : "");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  // Cắt lấy tin của trang đang xem
  const start = (page - 1) * PAGE_SIZE;
  const newsOfPage = news.slice(start, start + PAGE_SIZE);

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-3">Tin tức</h1>

      {message && <p>{message}</p>}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
        {newsOfPage.map((item) => (
          <div className="col" key={item.id}>
            <NewsCard news={item} />
          </div>
        ))}
      </div>

      <Pagination total={news.length} pageSize={PAGE_SIZE} page={page} setPage={setPage} />
    </div>
  );
}

export default News;
