// Trang chi tiết 1 sản phẩm
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { formatPrice, getErrorMessage } from "../utils";

function ProductDetail() {
  const { id } = useParams(); // địa chỉ /products/5 thì id là 5
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState("Đang tải...");

  useEffect(() => {
    loadProduct();
  }, [id]);

  async function loadProduct() {
    try {
      const res = await axios.get(`/api/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  // Chưa tải xong hoặc bị lỗi thì chỉ hiện thông báo
  if (!product) return <p className="container py-5">{message}</p>;

  // Thông số lưu thành nhiều dòng, tách ra để hiện từng dòng
  const specs = (product.specs || "").split("\n").filter((line) => line !== "");

  return (
    <div className="container py-4">
      <p>
        <Link to="/products">← Tất cả sản phẩm</Link>
      </p>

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

      {specs.length > 0 && (
        <>
          <h2 className="h4 fw-bold mt-5">Thông số kỹ thuật</h2>
          <ul className="list-group">
            {specs.map((line, index) => (
              <li key={index} className="list-group-item">
                {line}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default ProductDetail;
