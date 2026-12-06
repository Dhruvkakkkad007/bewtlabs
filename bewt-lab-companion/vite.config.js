import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const modulePath = id.replaceAll('\\', '/');
          if (/\/node_modules\/(react-syntax-highlighter|refractor)\//.test(modulePath)) return 'syntax-vendor';
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(modulePath)) return 'react-vendor';
          if (modulePath.includes('/node_modules/')) return 'library-vendor';
          return undefined;
        },
      },
    },
  },
});
