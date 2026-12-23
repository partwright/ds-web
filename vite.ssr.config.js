// The server build: src/render/ssr.js and everything it reaches into dist/ssr/render.js, which
// `ds render` and a consumer import. Dependencies stay external and load from node_modules.
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [svelte()],
  build: {
    ssr: 'src/render/ssr.js',
    outDir: 'dist/ssr',
    emptyOutDir: true,
    minify: false,
    rollupOptions: { output: { entryFileNames: 'render.js' } },
  },
});
