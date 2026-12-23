// For a consumer's own tests, run from the consumer's directory:
//   node vendor/design-system/node_modules/.bin/vitest run --config vendor/design-system/vitest.consumer.config.js --dir tests
// Rooted at the caller, so the system's tests stay out; the Svelte plugin is here because the
// pipeline a consumer's test imports reaches the components.
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';
import options from './svelte.config.js';

export default defineConfig({
  root: process.cwd(),
  plugins: [svelte({ configFile: false, ...options })],
  test: { include: ['**/*.test.js'], exclude: ['**/node_modules/**', '**/vendor/**', '**/dist/**'] },
});
