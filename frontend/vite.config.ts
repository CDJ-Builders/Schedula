import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiTarget = process.env.VITE_API_PROXY_TARGET || 'http://localhost:3000';

function adminHistoryFallback(): Plugin {
  return {
    name: 'schedula-admin-dev-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '';
        const pathname = url.split('?')[0] || '';
        if (
          pathname === '/admin' ||
          (pathname.startsWith('/admin/') && !path.posix.extname(pathname))
        ) {
          req.url = '/admin/index.html';
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '';
        const pathname = url.split('?')[0] || '';
        if (pathname.startsWith('/api')) {
          next();
          return;
        }
        if (
          pathname === '/admin' ||
          (pathname.startsWith('/admin/') && !path.posix.extname(pathname))
        ) {
          req.url = '/admin/index.html';
        } else if (pathname !== '/' && !path.posix.extname(pathname)) {
          req.url = '/app.html';
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), adminHistoryFallback()],
  server: {
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin/index.html'),
      },
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@tanstack/react-query')) {
            return 'query';
          }
          if (id.includes('node_modules/wink-eng-lite-web-model')) {
            return 'wink-model';
          }
          return undefined;
        },
      },
    },
  },
});
