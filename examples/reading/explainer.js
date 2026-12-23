// The reading pipeline's own example: every feature once. `./check.sh` builds it; the tests
// build it too.
import { codeIndex, KOTLIN, PYTHON } from '../../src/markdown/index.js';

const home = (/** @type {string} */ where) => new URL(where, import.meta.url);

export default /** @type {import('../../src/types.js').Explainer} */ ({
  title: 'Explainer kit',
  content: home('content/'),
  pages: ['overview', 'code'],
  asides: ['history'],
  glossary: 'words',
  terms: { tab: 'one page of the file, chosen from the bar on top.' },
  labels: { overview: 'Overview' },
  demos: home('demos.js'),
  files: {
    'manifest.json': home('tree/manifest.json'),
    'areas.csv': home('tree/areas.csv'),
    'shapes.py': home('src/python/shapes.py'),
  },
  trees: { run: home('tree/tree.toml') },
  diagrams: { build: { file: home('diagrams/build.svg'), caption: 'Pages and demos in, one file out.' } },
  // The system is its own checkout, which the lab ignores; its example files are meant to be read.
  publicCheckouts: [home('../../')],
  code: [codeIndex(PYTHON, [home('src/python/')], home('.')), codeIndex(KOTLIN, [home('src/kotlin/')], home('.'))],
});
