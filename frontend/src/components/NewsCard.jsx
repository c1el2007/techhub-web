// Ô hiển thị 1 tin tức, dùng ở trang chủ và trang tin tức
import { Link } from "react-router-dom";
import { formatDate } from "../utils";

function NewsCard({ news }) {
  return (
    <div className="card h-100 shadow-sm">
      <img src={news.image} alt={news.title} className="card-img-top news-image" />
      <div className="card-body">
        <p className="small text-secondary mb-1">{formatDate(news.created_at)}</p>
        <h3 className="h6">
          <Link to={`/news/${news.id}`} className="stretched-link card-link">
            {news.title}
          </Link>
        </h3>
        <p className="small text-secondary mb-0">{news.summary}</p>
      </div>
    </div>
  );
}

export default NewsCard;
