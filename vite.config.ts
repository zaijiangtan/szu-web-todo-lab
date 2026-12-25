import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 注意：server.proxy 仅在 Vite 本地开发服务器（npm run dev）生效。
// 生产环境构建为静态文件后，需由 Nginx / Vercel / CDN 等反向代理转发 /api 请求。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
