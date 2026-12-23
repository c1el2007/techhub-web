// Trang đọc 1 tin tức
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { formatDate, getErrorMessage } from "../utils";

function NewsDetail() {
  const { id } = useParams(); // địa chỉ /news/5 thì id là 5
  const [news, setNews] = useState(null);
  const [message, setMessage] = useState("Đang tải...");

  useEffect(() => {
    axios
      .get(`/api/news/${id}`)
      .then((res) => setNews(res.data))
      .catch((err) => setMessage(getErrorMessage(err)));
  }, [id]);

  // Chưa tải xong hoặc bị lỗi thì chỉ hiện thông báo
  if (!news) return <p className="container py-5">{message}</p>;

  return (
    <div className="container article py-4">
      <h1 className="h2 fw-bold">{news.title}</h1>
      <p className="text-secondary">
        {formatDate(news.created_at)} - {news.author}
      </p>
      <img src={news.image} alt={news.title} className="img-fluid rounded-4 mb-4" />
      <p className="lead">{news.summary}</p>

      {/* Mỗi dòng của nội dung là 1 đoạn, dòng bắt đầu bằng "## " là tiêu đề nhỏ */}
      {news.content.split("\n").map((line, index) =>
        line.startsWith("## ") ? (
          <h2 key={index} className="h5 fw-bold mt-4">
            {line.slice(3)}
          </h2>
        ) : (
          <p key={index}>{line}</p>
        ),
      )}
    </div>
  );
}

export default NewsDetail;
