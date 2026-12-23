// Flat config: the system's own JavaScript and Svelte, typed by JSDoc. Consumers run `ds lint`,
// not this.
import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'node_modules/', 'tests/golden/'] },
  js.configs.recommended,
  jsdoc.configs['flat/recommended'],
  ...svelte.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      // Types are the point; prose on every parameter is not.
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/require-property-description': 'off',
      'jsdoc/tag-lines': 'off',
      'jsdoc/require-jsdoc': ['warn', { publicOnly: true }],
      'jsdoc/no-undefined-types': 'off',
    },
  },
  {
    files: ['**/*.svelte'],
    rules: {
      // A runes component declares its props with JSDoc on `$props()`, not with a function doc.
      'jsdoc/require-jsdoc': 'off',
    },
  },
];
