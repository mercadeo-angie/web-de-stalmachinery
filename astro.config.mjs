import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  outDir: './.astro/site-shell',
  vite: {
    plugins: [tailwindcss()],
  },
});
