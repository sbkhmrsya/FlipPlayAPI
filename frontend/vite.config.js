import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/frontend/',
  plugins: [tailwindcss()],
  build: {
    outDir: '../public/frontend',
    emptyOutDir: true,
  },
});
