import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

// Многостраничный сайт: каждая страница — отдельная точка входа сборки.
const page = name => resolve(import.meta.dirname, name);

export default defineConfig({
  plugins: [
    ViteImageOptimizer({
      webp: { quality: 80 },
      jpg: { quality: 80 },
      png: { quality: 80 },
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        catalog: page('catalog.html'),
        quiz: page('quiz.html'),
        plant: page('plant.html'),
        care: page('care.html'),
        cart: page('cart.html'),
        favorites: page('favorites.html'),
        login: page('login.html'),
        account: page('account.html'),
      },
    },
  },
});
