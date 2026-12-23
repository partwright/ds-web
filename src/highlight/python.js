// Python for code links. Port of explainer-kit's python.py: the snippet tokenizer is the same
// regex; definitions came from `ast` there and come from a statement scanner here, which keeps
// the rule that only module-level statements count, so a nested `def` or one in a string never
// does.
import { KIND } from './code.js';

/** @typedef {import('./code.js').Token} Token */
/** @typedef {import('./code.js').Language} Language */

const KEYWORDS = new Set(
  `False None True and as assert async await break class continue def del elif else except
  finally for from global if import in is lambda nonlocal not or pass raise return try while with
  yield self`.split(/\s+/),
);

const STRING =
  String.raw`[rbfuRBFU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')`;

// A comment, a string, a number, a decorator, a name; a name after a dot is an attribute and one
// before a lone `=` is a keyword argument, so neither links.
const TOKEN = new RegExp(
  [
    String.raw`(?<comment>#[^\n]*)`,
    `(?<string>${STRING})`,
    String.raw`(?<number>\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?\b)`,
    String.raw`(?<name>@[A-Za-z_][\w.]*)`,
    String.raw`(?<ident>(?<![.\w])[A-Za-z_]\w*(?!\s*=[^=]))`,
    String.raw`(?<plain>[A-Za-z_]\w*)`,
  ].join('|'),
  'g',
);

const GROUPS = /** @type {const} */ (['comment', 'string', 'number', 'name', 'ident', 'plain']);

/**
 * @param {string} code
 * @yields {Token}
 */
function* tokens(code) {
  let end = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = /** @type {number} */ (m.index);
    if (at > end) yield { kind: KIND.PLAIN, text: code.slice(end, at) };
    const groups = /** @type {Record<string, string | undefined>} */ (m.groups);
    let kind = /** @type {import('./code.js').Kind} */ (GROUPS.find((g) => groups[g] !== undefined) ?? KIND.PLAIN);
    if (kind === KIND.IDENT && KEYWORDS.has(m[0])) kind = KIND.KEYWORD;
    yield { kind, text: m[0] };
    end = at + m[0].length;
  }
  if (end < code.length) yield { kind: KIND.PLAIN, text: code.slice(end) };
}

// What the statement scanner tells apart: enough to know where a logical line starts and what
// its first words are.
const LEX = new RegExp(
  [
    String.raw`(?<comment>#[^\n]*)`,
    `(?<string>${STRING})`,
    String.raw`(?<newline>\n)`,
    String.raw`(?<cont>\\\n)`,
    String.raw`(?<space>[ \t\f\r]+)`,
    String.raw`(?<word>[A-Za-z_]\w*)`,
    String.raw`(?<op>==|!=|<=|>=|->|:=|\*\*=|//=|>>=|<<=|[-+*/%&|^@]=|[\s\S])`,
  ].join('|'),
  'gy',
);

/**
 * The words and operators of each module-level statement, with the line it starts on. A line
 * inside brackets, after a backslash or inside a triple-quoted string continues the statement.
 * @param {string} source
 * @yields {{ line: number, parts: string[] }}
 */
function* statements(source) {
  let line = 1;
  let depth = 0;
  let start = true;
  /** @type {{ line: number, parts: string[] } | null} */
  let current = null;
  for (const m of source.matchAll(LEX)) {
    const groups = /** @type {Record<string, string | undefined>} */ (m.groups);
    const text = m[0];
    const lineAt = line;
    line += text.split('\n').length - 1;
    if (groups.comment !== undefined || groups.space !== undefined || groups.cont !== undefined) continue;
    if (groups.newline !== undefined) {
      if (depth === 0) start = true;
      continue;
    }
    if (start) {
      if (current) yield current;
      // Indented, so inside a block: not a module-level name.
      const column = /** @type {number} */ (m.index) - source.lastIndexOf('\n', /** @type {number} */ (m.index) - 1) - 1;
      current = column === 0 ? { line: lineAt, parts: [] } : null;
      start = false;
    }
    if (groups.op !== undefined) {
      if ('([{'.includes(text)) depth++;
      else if (')]}'.includes(text)) depth = Math.max(0, depth - 1);
      else if (text === ';' && depth === 0) {
        if (current) yield current;
        current = current && { line: lineAt, parts: [] };
        continue;
      }
    }
    current?.parts.push(groups.string !== undefined ? '"' : text);
  }
  if (current) yield current;
}

const NAME = /^[A-Za-z_]\w*$/;

/**
 * Module-level functions, classes and assigned names, as `ast` lists them: `def`, `async def`,
 * `class`, `x = ...` and `a = b = ...` (each bare name), `x: T` with or without a value.
 * @param {string} source
 * @yields {[string, number]}
 */
function* definitions(source) {
  for (const { line, parts } of statements(source)) {
    const [first, second] = parts;
    if (first === 'def' || first === 'class') {
      if (second && NAME.test(second)) yield /** @type {[string, number]} */ ([second, line]);
      continue;
    }
    if (first === 'async' && second === 'def') {
      if (parts[2] && NAME.test(parts[2])) yield /** @type {[string, number]} */ ([parts[2], line]);
      continue;
    }
    if (!first || !NAME.test(first) || KEYWORDS.has(first)) continue;
    if (second === ':') {
      yield /** @type {[string, number]} */ ([first, line]);
      continue;
    }
    // A chain of `name =` targets; a tuple, an attribute or a subscript is not a bare name.
    for (let i = 0; NAME.test(parts[i] ?? '') && !KEYWORDS.has(parts[i]) && parts[i + 1] === '='; i += 2) {
      yield /** @type {[string, number]} */ ([parts[i], line]);
    }
  }
}

/** @type {Language} */
export const PYTHON = Object.freeze({ fence: 'python', suffixes: ['.py'], tokens, definitions });
