// The client build: one `ds.css` and one `ds.js` into dist/. The components entry exists only so
// Vite reaches every component's scoped style; its JavaScript is dropped, since a rendered page
// runs no Svelte.
import fs from 'node:fs';
import path from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const STYLE_ENTRY = 'components';

/** @returns {import('vite').Plugin} */
function dropStyleEntry() {
  return {
    name: 'ds:drop-style-entry',
    // After the write, not in generateBundle: the merged stylesheet is emitted against this
    // chunk, and deleting the chunk earlier takes ds.css with it.
    writeBundle(options) {
      fs.rmSync(path.join(options.dir ?? 'dist', `${STYLE_ENTRY}.js`), { force: true });
    },
  };
}

export default defineConfig({
  plugins: [svelte(), dropStyleEntry()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    minify: false,
    lib: {
      entry: { ds: 'src/client/index.js', [STYLE_ENTRY]: 'src/components/index.js' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
      cssFileName: 'ds',
    },
  },
});
