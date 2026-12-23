// Ô hiển thị 1 tin tức, dùng ở trang chủ và trang tin tức
import { Link } from "react-router-dom";
import { formatDate } from "../utils";

function NewsCard({ news }) {
  return (
    <div className="col">
      <div className="card h-100 shadow-sm">
        <img src={news.image} alt={news.title} className="card-img-top news-image" />
        <div className="card-body">
          <p className="small text-secondary mb-1">{formatDate(news.created_at)}</p>
          <Link to={`/news/${news.id}`} className="card-link stretched-link">
            {news.title}
          </Link>
          <p className="small text-secondary mt-1 mb-0">{news.summary}</p>
        </div>
      </div>
    </div>
  );
}

export default NewsCard;
