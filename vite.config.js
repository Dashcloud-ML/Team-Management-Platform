import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Vite = our build tool. Fast dev server + optimized production builds.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // "@" alias -> import from '@/store/authStore' instead of '../../store/authStore'
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
