// What an explainer definition imports: plain JavaScript only, since `ds render` loads the
// definition in Node before the renderer, which carries the pipeline itself
// (src/markdown/pipeline.js).
export { ContentError } from './errors.js';
export { WORDS } from './define.js';
export { codeIndex } from '../highlight/code.js';
export { PYTHON } from '../highlight/python.js';
export { KOTLIN } from '../highlight/kotlin.js';
export { INTER } from '../fonts/index.js';
