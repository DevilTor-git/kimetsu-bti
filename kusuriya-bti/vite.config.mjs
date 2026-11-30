import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base 用相对路径，构建产物可以直接丢到任何静态托管的子目录
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 5176,
    open: false,
  },
});
