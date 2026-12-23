import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Khi chạy thử: địa chỉ bắt đầu bằng /api được chuyển sang backend
    proxy: { "/api": "http://localhost:5000" },
  },
});
