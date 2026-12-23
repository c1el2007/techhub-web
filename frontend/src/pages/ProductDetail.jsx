// Trang chi tiết 1 sản phẩm
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { formatPrice, getErrorMessage } from "../utils";

function ProductDetail() {
  const { id } = useParams(); // địa chỉ /products/5 thì id là 5
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState("Đang tải...");

  useEffect(() => {
    axios
      .get(`/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setMessage(getErrorMessage(err)));
  }, [id]);

  // Chưa tải xong hoặc bị lỗi thì chỉ hiện thông báo
  if (!product) return <p className="container py-5">{message}</p>;

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-md-6">
          <img src={product.image} alt={product.name} className="img-fluid rounded-4" />
        </div>
        <div className="col-md-6">
          <p className="text-secondary mb-1">{product.category_name}</p>
          <h1 className="h2 fw-bold">{product.name}</h1>
          <p className="price fs-3">{formatPrice(product.price)}</p>
          <p className="keep-lines">{product.description}</p>
        </div>
      </div>

      <h2 className="h4 fw-bold mt-4">Thông số kỹ thuật</h2>
      <p className="card card-body keep-lines">{product.specs || "Chưa có thông số."}</p>
    </div>
  );
}

export default ProductDetail;
