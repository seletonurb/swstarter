import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: '127.0.0.1',
    strictPort: true,
    hmr: {
      host: '127.0.0.1',
      port: 3000
    },
    proxy: {
      '/api': 'http://localhost:8080'
    }
  },
  preview: {
    port: 3000,
    host: '127.0.0.1',
    hmr: {
      host: '127.0.0.1',
      port: 3000
    },
    proxy: {
      '/api': 'http://localhost:8080'
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  define: {
    'process.env': {}
  }
});
