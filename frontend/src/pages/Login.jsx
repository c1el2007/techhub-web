// Form đăng nhập vào trang quản trị
import { useState } from "react";
import axios from "axios";
import { getErrorMessage } from "../utils";

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await axios.post("/api/login", { email: email, password: password });
      setUser(res.data); // App thấy có user thì tự hiện trang quản trị
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="container py-5">
      <form className="login-form card card-body shadow-sm" onSubmit={handleSubmit}>
        <h1 className="h4 fw-bold mb-3">Đăng nhập quản trị</h1>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <label className="mb-3">
          Email
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="mb-3">
          Mật khẩu
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn btn-primary">Đăng nhập</button>
      </form>
    </div>
  );
}

export default Login;
