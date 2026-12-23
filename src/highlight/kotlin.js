// Kotlin for code links. Port of explainer-kit's kotlin.py: a lexer, not a parser. It knows
// comments (nested), strings with templates, char literals and braces, which is enough to find
// declarations by the keyword before them and to keep a `class` in a string from counting. Its
// limits are in docs/reading.md.
import { KIND } from './code.js';

/** @typedef {import('./code.js').Token} Token */
/** @typedef {import('./code.js').Language} Language */

export const KEYWORDS = new Set(
  `as break class continue do else false for fun if in interface is null object package
  return super this throw true try typealias typeof val var when while import private public
  internal protected override open abstract data sealed enum companion suspend inline const
  lateinit by init constructor where catch finally out vararg reified annotation operator infix
  tailrec external value crossinline noinline actual expect`.split(/\s+/),
);
const TYPES = new Set(['class', 'interface', 'object']);
const MEMBERS = new Set(['fun', 'val', 'var', 'typealias']);
const SPACE = /\s+/y;
const NUMBER = /0[xXbB][0-9a-fA-F_]+[uUL]*|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?[fFuUL]*/y;
const IDENT = /[A-Za-z_]\w*|`[^`\n]+`/y;
const IDENT_WHOLE = /^(?:[A-Za-z_]\w*|`[^`\n]+`)$/;
const ANNOTATION = /@(?:[A-Za-z_]\w*:)?[A-Za-z_][\w.]*/y;
const CHAR = /'(?:\\.|[^'\\\n])+'/y;
const NAMED_ARG = /\s*=(?!=)/y;
/** @type {Record<string, number>} */
const NESTING = { '{': 1, '(': 1, '}': -1, ')': -1 };

/**
 * Python's `pattern.match(source, pos)`.
 * @param {RegExp} re sticky
 * @param {string} source
 * @param {number} i
 */
function at(re, source, i) {
  re.lastIndex = i;
  return re.exec(source);
}

/**
 * Kotlin nests block comments, so `/* /* *\/ *\/` is one.
 * @param {string} src
 * @param {number} i
 */
function blockCommentEnd(src, i) {
  let depth = 0;
  while (i < src.length) {
    if (src.startsWith('/*', i)) {
      depth++;
      i += 2;
    } else if (src.startsWith('*/', i)) {
      depth--;
      i += 2;
      if (depth === 0) return i;
    } else i++;
  }
  return i;
}

/**
 * From an opening quote to past the closing one; a `${...}` template may hold strings.
 * @param {string} src
 * @param {number} i
 * @returns {number}
 */
function stringEnd(src, i) {
  const raw = src.startsWith('"""', i);
  const quote = raw ? '"""' : '"';
  i += quote.length;
  while (i < src.length) {
    if (!raw && src[i] === '\\') i += 2;
    else if (src.startsWith('${', i)) i = templateEnd(src, i + 2);
    else if (src.startsWith(quote, i)) {
      // A raw string may end in more quotes than three; the last three close it.
      let end = i + quote.length;
      while (raw && src.startsWith('"', end)) end++;
      return end;
    } else if (!raw && src[i] === '\n') return i;
    else i++;
  }
  return i;
}

/**
 * @param {string} src
 * @param {number} i
 * @returns {number}
 */
function templateEnd(src, i) {
  let depth = 1;
  while (i < src.length && depth) {
    if (src[i] === '"') {
      i = stringEnd(src, i);
      continue;
    }
    depth += src[i] === '{' ? 1 : src[i] === '}' ? -1 : 0;
    i++;
  }
  return i;
}

/**
 * Each token with its offset.
 * @param {string} code
 * @yields {[Token, number]}
 */
function* lex(code) {
  let i = 0;
  let afterDot = false;
  while (i < code.length) {
    const c = code[i];
    let m = at(SPACE, code, i);
    if (m) {
      yield /** @type {[Token, number]} */ ([{ kind: KIND.PLAIN, text: m[0] }, i]);
      i += m[0].length;
      continue;
    }
    /** @type {Token} */
    let token;
    if (code.startsWith('//', i)) {
      const end = code.indexOf('\n', i);
      token = { kind: KIND.COMMENT, text: code.slice(i, end < 0 ? code.length : end) };
    } else if (code.startsWith('/*', i)) {
      token = { kind: KIND.COMMENT, text: code.slice(i, blockCommentEnd(code, i)) };
    } else if (c === '"') {
      token = { kind: KIND.STRING, text: code.slice(i, stringEnd(code, i)) };
    } else if ((m = at(CHAR, code, i))) {
      token = { kind: KIND.STRING, text: m[0] };
    } else if ((m = at(ANNOTATION, code, i))) {
      token = { kind: KIND.NAME, text: m[0] };
    } else if ((m = at(IDENT, code, i))) {
      const word = m[0];
      let kind;
      if (KEYWORDS.has(word)) kind = KIND.KEYWORD;
      else if (afterDot || at(NAMED_ARG, code, i + word.length)) kind = KIND.PLAIN;
      else kind = KIND.IDENT;
      token = { kind, text: word };
    } else if ((m = at(NUMBER, code, i))) {
      token = { kind: KIND.NUMBER, text: m[0] };
    } else {
      token = { kind: KIND.PUNCT, text: c };
    }
    yield /** @type {[Token, number]} */ ([token, i]);
    // A name after `.`, `?.` or `::` is a member: it has no single definition to open.
    afterDot = token.text === '.' || (token.text === ':' && code.startsWith('::', i - 1));
    i += token.text.length;
  }
}

/**
 * @param {string} code
 * @yields {Token}
 */
function* tokens(code) {
  for (const [token] of lex(code)) yield token;
}

/** @param {Token} token */
const blank = (token) => token.kind === KIND.COMMENT || (token.kind === KIND.PLAIN && /^\s+$/.test(token.text));

/** @param {Token} token */
const isName = (token) => (token.kind === KIND.IDENT || token.kind === KIND.PLAIN) && IDENT_WHOLE.test(token.text);

/**
 * @param {Array<[Token, number]>} code
 * @param {number} i
 */
function pastAngles(code, i) {
  if (code[i][0].text !== '<') return i;
  let depth = 0;
  // The sentinel's empty text ends an unclosed bracket.
  while (code[i][0].text) {
    depth += code[i][0].text === '<' ? 1 : code[i][0].text === '>' ? -1 : 0;
    i++;
    if (depth === 0) break;
  }
  return i;
}

/**
 * The name after `fun`/`val`: past type parameters and an extension's receiver, so the last
 * name of the dotted chain.
 * @param {Array<[Token, number]>} code
 * @param {number} i
 * @returns {[string, number] | null}
 */
function declared(code, i) {
  i = pastAngles(code, i);
  while (isName(code[i][0])) {
    const after = pastAngles(code, i + 1);
    if (code[after][0].text !== '.') return [code[i][0].text, code[i][1]];
    i = after + 1;
  }
  return null;
}

/**
 * @param {string} source
 * @param {number} offset
 */
const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

/**
 * Classes, interfaces and objects at any depth; functions, properties and type aliases at the
 * top level only, where a name means one thing.
 * @param {string} source
 * @yields {[string, number]}
 */
function* definitions(source) {
  /** @type {Array<[Token, number]>} */
  const code = [...lex(source)].filter(([t]) => !blank(t));
  code.push([{ kind: KIND.PLAIN, text: '' }, source.length]);
  // Braces and parentheses: a constructor's `val` is a member, not a top-level property.
  let depth = 0;
  for (let i = 0; i < code.length - 1; i++) {
    const [token] = code[i];
    if (token.kind === KIND.PUNCT) depth += NESTING[token.text] ?? 0;
    else if (token.kind !== KIND.KEYWORD) continue;
    else if (TYPES.has(token.text)) {
      // `Foo::class` is a reference; `object :` and `companion object {` name nothing.
      const [name, offset] = code[i + 1];
      // Python's code[i - 1] at 0 is the sentinel, whose text is empty.
      const before = i > 0 ? code[i - 1][0].text : '';
      if (before !== ':' && name.kind === KIND.IDENT) yield /** @type {[string, number]} */ ([name.text, lineOf(source, offset)]);
    } else if (depth === 0 && MEMBERS.has(token.text)) {
      const found = declared(code, i + 1);
      if (found) yield /** @type {[string, number]} */ ([found[0], lineOf(source, found[1])]);
    }
  }
}

/** @type {Language} */
export const KOTLIN = Object.freeze({ fence: 'kotlin', suffixes: ['.kt', '.kts'], tokens, definitions });
