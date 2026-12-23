// Ô hiển thị 1 sản phẩm, dùng ở trang chủ và trang sản phẩm
import { Link } from "react-router-dom";
import { formatPrice } from "../utils";

function ProductCard({ product }) {
  return (
    <div className="card h-100 shadow-sm">
      <img src={product.image} alt={product.name} className="card-img-top product-image" />
      <div className="card-body d-flex flex-column">
        <p className="small text-secondary mb-1">{product.category_name}</p>
        <h3 className="h6">
          {/* stretched-link: bấm vào chỗ nào trong ô cũng mở trang chi tiết */}
          <Link to={`/products/${product.id}`} className="stretched-link card-link">
            {product.name}
          </Link>
        </h3>
        <p className="price mt-auto mb-0">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
}

export default ProductCard;
