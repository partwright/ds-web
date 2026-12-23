// A small highlighter, so the system's syntax colours have something to paint. Port of
// highlight.py. Deliberately not a parser: it recognises the six roles the themes define, and a
// seventh distinction would have nowhere to go. A project that runs highlight.js or Prism keeps
// doing that; the Code component styles both libraries' class names to the same six roles.

/** @typedef {'comment' | 'string' | 'number' | 'keyword' | 'name' | 'punct'} Role */

export const ROLES = Object.freeze(['comment', 'string', 'number', 'keyword', 'name', 'punct']);

// Only what the language owns: a standard-library name is not a keyword.
/** @type {Record<string, string>} */
const KEYWORDS = {
  python: `and as assert async await break class continue def del elif else except finally
        for from global if import in is lambda nonlocal not or pass raise return try while with
        yield None True False self`,
  javascript: `async await break case catch class const continue debugger default delete do
        else export extends finally for function if import in instanceof let new of return static
        super switch this throw try typeof var void while with yield null true false undefined`,
  shell: `if then elif else fi for while do done case esac function return exit export local
        readonly set unset shift source trap eval exec`,
  toml: `true false inf nan`,
  go: `break case chan const continue default defer else fallthrough for func go goto if
        import interface map package range return select struct switch type var true false nil
        iota`,
};

/** @type {Record<string, string>} */
const COMMENT = {
  python: '#[^\\n]*',
  javascript: '//[^\\n]*|/\\*[\\s\\S]*?\\*/',
  shell: '#[^\\n]*',
  toml: '#[^\\n]*',
  go: '//[^\\n]*|/\\*[\\s\\S]*?\\*/',
};
/** @type {Record<string, string>} */
const STRING = {
  python:
    '[rbfu]{0,2}("""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')',
  javascript: '`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'',
  shell: '"(?:\\\\.|[^"\\\\])*"|\'[^\']*\'',
  toml: '"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\])*"|\'[^\']*\'',
  // A raw string in backquotes, an interpreted one, and a rune.
  go: '`[^`]*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'',
};
const NUMBER = '\\b0[xXbBoO][0-9a-fA-F_]+\\b|\\b\\d[\\d_]*(?:\\.\\d[\\d_]*)?(?:[eE][+-]?\\d+)?\\b';
const NAME = '\\b[A-Za-z_][\\w-]*\\b';
const PUNCT = '[{}()\\[\\].,;:+\\-*/%=<>!&|^~?@#$]';

/** @type {Record<string, string>} */
export const ALIASES = Object.freeze({
  py: 'python',
  js: 'javascript',
  ts: 'javascript',
  typescript: 'javascript',
  jsx: 'javascript',
  bash: 'shell',
  sh: 'shell',
  zsh: 'shell',
  console: 'shell',
  golang: 'go',
  htm: 'html',
  xml: 'html',
  svg: 'html',
});

/**
 * Python's html.escape: the five characters, in its order.
 * @param {string} text
 */
export function escape(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * @param {Role} kind
 * @param {string} text
 */
function span(kind, text) {
  return text ? `<span class="ds-hl--${kind}">${escape(text)}</span>` : '';
}

/**
 * Python's `pattern.match(source, pos)`: anchored at `i`. The regex carries the sticky flag.
 * @param {RegExp} re
 * @param {string} source
 * @param {number} i
 */
function at(re, source, i) {
  re.lastIndex = i;
  return re.exec(source);
}

// CSS and HTML are not keyword languages: what a word is depends on where it stands, so each
// gets a scanner tracking that position. Selectors and tags are keywords, properties and
// attributes names.

const CSS_COMMENT = /\/\*[\s\S]*?(?:\*\/|$)/y;
const CSS_STRING = /"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?/y;
const CSS_SPACE = /\s+/y;
const CSS_AT = /@[\w-]+/y;
const CSS_SELECTOR = /[^{};/\s](?:[^{};/]*[^{};/\s])?/y;
const CSS_PROPERTY = /-{0,2}[A-Za-z_][\w-]*/y;
const CSS_NUMBER = /#[0-9a-fA-F]{3,8}\b|-?(?:\d+\.?\d*|\.\d+)(?:[A-Za-z]+|%)?/y;
const CSS_FUNCTION = /-{0,2}[A-Za-z_][\w-]*(?=\()/y;
const CSS_IMPORTANT = /!\s*important/y;
const CSS_WORD = /-{0,2}[A-Za-z_][\w-]*/y;
// An at-rule whose block holds rules rather than declarations.
const CSS_GROUPS = new Set([
  '@media',
  '@supports',
  '@container',
  '@layer',
  '@scope',
  '@keyframes',
  '@starting-style',
  '@document',
]);

/** @param {string} source */
function css(source) {
  /** @type {string[]} */
  const out = [];
  /** @type {boolean[]} per open block: does it hold declarations? */
  const stack = [];
  let group = false; // the at-rule prelude being read opens a block of rules
  let value = false; // inside a declaration, after its colon
  let i = 0;
  while (i < source.length) {
    const declarations = stack.length > 0 && stack[stack.length - 1];
    const c = source[i];
    let m = at(CSS_SPACE, source, i) || at(CSS_COMMENT, source, i);
    if (m) {
      const text = m[0];
      out.push(text.startsWith('/*') ? span('comment', text) : escape(text));
    } else if ((m = at(CSS_STRING, source, i))) {
      out.push(span('string', m[0]));
    } else if (c === '{' || c === '}') {
      if (c === '{') stack.push(!group);
      else if (stack.length) stack.pop();
      group = value = false;
      out.push(span('punct', c));
      m = null;
    } else if ((m = at(CSS_AT, source, i))) {
      group = CSS_GROUPS.has(m[0]);
      out.push(span('keyword', m[0]));
    } else if (c === ';') {
      value = group = false;
      out.push(span('punct', c));
      m = null;
    } else if (declarations && !value) {
      if (c === ':') {
        value = true;
        out.push(span('punct', c));
        m = null;
      } else if ((m = at(CSS_PROPERTY, source, i))) {
        out.push(span('name', m[0]));
      } else {
        out.push(escape(c));
      }
    } else if (declarations || group) {
      // A value, or the condition of a group at-rule: numbers, calls, marks.
      if ((m = at(CSS_IMPORTANT, source, i))) out.push(span('keyword', m[0]));
      else if ((m = at(CSS_NUMBER, source, i))) out.push(span('number', m[0]));
      else if ((m = at(CSS_FUNCTION, source, i))) out.push(span('name', m[0]));
      else if ((m = at(CSS_WORD, source, i))) out.push(escape(m[0]));
      else out.push('(),:/*+-=<>'.includes(c) ? span('punct', c) : escape(c));
    } else if ((m = at(CSS_SELECTOR, source, i))) {
      out.push(span('keyword', m[0]));
    } else {
      out.push(escape(c));
    }
    i = m ? i + m[0].length : i + 1;
  }
  return out.join('');
}

const HTML_TAG = /<(\/?)([A-Za-z][\w:-]*)/y;
const HTML_SPACE = /\s+/y;
const HTML_ATTR = /[^\s"'>/=]+/y;
const HTML_VALUE = /"[^"]*"?|'[^']*'?|[^\s>]+/y;
// Elements whose content is another language, handed to that language's scanner.
/** @type {Record<string, string>} */
const HTML_EMBEDDED = { style: 'css', script: 'javascript' };

/** @param {string} source */
function html(source) {
  /** @type {string[]} */
  const out = [];
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('<!--', i)) {
      let end = source.indexOf('-->', i);
      end = end < 0 ? source.length : end + 3;
      out.push(span('comment', source.slice(i, end)));
      i = end;
      continue;
    }
    if (source.startsWith('<!', i)) {
      let end = source.indexOf('>', i);
      end = end < 0 ? source.length : end + 1;
      out.push(span('keyword', source.slice(i, end)));
      i = end;
      continue;
    }
    const tag = at(HTML_TAG, source, i);
    if (!tag) {
      let end = source.indexOf('<', i + 1);
      end = end < 0 ? source.length : end;
      out.push(escape(source.slice(i, end)));
      i = end;
      continue;
    }
    out.push(span('punct', '<' + tag[1]) + span('keyword', tag[2]));
    i += tag[0].length;
    while (i < source.length && source[i] !== '>') {
      let m;
      if ((m = at(HTML_SPACE, source, i))) {
        out.push(m[0]);
      } else if (source[i] === '/' || source[i] === '=') {
        m = null;
        out.push(span('punct', source[i]));
      } else if (source[i - 1] === '=' || source[i] === '"' || source[i] === "'") {
        m = /** @type {RegExpExecArray} */ (at(HTML_VALUE, source, i));
        out.push(span('string', m[0]));
      } else {
        m = /** @type {RegExpExecArray} */ (at(HTML_ATTR, source, i));
        out.push(span('name', m[0]));
      }
      i = m ? i + m[0].length : i + 1;
    }
    if (i < source.length) {
      out.push(span('punct', '>'));
      i += 1;
    }
    const embedded = HTML_EMBEDDED[tag[2].toLowerCase()];
    if (embedded && !tag[1]) {
      const close = new RegExp(`</${tag[2]}\\s*>`, 'ig');
      close.lastIndex = i;
      const found = close.exec(source);
      const end = found ? found.index : source.length;
      out.push(highlight(source.slice(i, end), embedded));
      i = end;
    }
  }
  return out.join('');
}

/** @type {Record<string, (source: string) => string>} */
const SCANNERS = { css, html };

/** @returns {string[]} every language name, sorted */
export function languages() {
  return [...new Set([...Object.keys(KEYWORDS), ...Object.keys(SCANNERS)])].sort();
}

/**
 * The source as HTML, escaped, with six kinds of span in it. An unknown language is not an
 * error: it falls through to numbers and punctuation only, because half a highlight beats a
 * traceback in the middle of a page build.
 * @param {string} source
 * @param {string} language
 * @returns {string}
 */
export function highlight(source, language) {
  language = ALIASES[language] ?? language;
  if (language in SCANNERS) return SCANNERS[language](source);
  const keywords = new Set((KEYWORDS[language] ?? '').split(/\s+/).filter(Boolean));

  const parts = [];
  if (language in COMMENT) parts.push(`(?<comment>${COMMENT[language]})`);
  if (language in STRING) parts.push(`(?<string>${STRING[language]})`);
  parts.push(`(?<number>${NUMBER})`, `(?<name>${NAME})`, `(?<punct>${PUNCT})`);
  const pattern = new RegExp(parts.join('|'), 'g');

  const out = [];
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    out.push(escape(source.slice(cursor, match.index)));
    cursor = match.index + match[0].length;
    const groups = /** @type {Record<string, string | undefined>} */ (match.groups);
    let kind = /** @type {Role} */ (ROLES.find((role) => groups[role] !== undefined));
    const text = escape(match[0]);
    if (kind === 'name') {
      if (keywords.has(match[0])) kind = 'keyword';
      else if (source[cursor] !== '(') {
        out.push(text);
        continue;
      }
    }
    out.push(`<span class="ds-hl--${kind}">${text}</span>`);
  }
  out.push(escape(source.slice(cursor)));
  return out.join('');
}

/**
 * The whole element, ready to drop into a page.
 * @param {string} source
 * @param {string} language
 */
export function block(source, language) {
  return `<pre class="ds-code" data-language="${escape(language)}"><code>${highlight(source, language)}</code></pre>`;
}
