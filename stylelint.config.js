// The binding style rules: tokens only. Every colour, face and size comes from a `--ds-*`
// token; the only literals are breakpoints, 0, 1, percentages, text measures in ch/em and
// aspect ratios. An exception needs a disable comment with its reason beside it.
import face, { RULE as FACE } from './src/lint/face.js';

export default {
  plugins: [face],
  overrides: [{ files: ['**/*.svelte'], customSyntax: 'postcss-html' }],
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'hwb',
      'lab',
      'lch',
      'oklab',
      'oklch',
      'color',
      'color-mix',
      'linear-gradient',
      'radial-gradient',
      'conic-gradient',
      'repeating-linear-gradient',
      'repeating-radial-gradient',
      'repeating-conic-gradient',
    ],
    'property-disallowed-list': ['box-shadow'],
    'declaration-property-value-disallowed-list': {
      '/^border/': ['/\\bdotted\\b/'],
    },
    [FACE]: true,
    'declaration-property-value-allowed-list': {
      'font-size': ['/^var\\(--ds-(size|label-size)/', '/^calc\\(var\\(--ds-/', 'inherit'],
      font: ['inherit'],
    },
    'unit-disallowed-list': [
      ['px'],
      {
        ignoreProperties: { px: ['outline-offset'] },
        ignoreMediaFeatureNames: { px: ['/width/', '/height/'] },
      },
    ],
  },
};
