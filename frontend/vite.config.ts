import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Gọi /api từ giao diện sẽ chuyển tới Spring Boot, không vướng CORS khi chạy dev
    proxy: { '/api': 'http://localhost:8080' },
    // Trang Kết quả dùng ảnh mẫu trong docs/visual_guides
    fs: { allow: ['.', '../docs/visual_guides'] },
  },
})
