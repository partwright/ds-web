// The consumer rule, as a walk with an exit code: a project built on the system composes
// components and writes no CSS, no `<style>`, no `ds-` class and no `--ds-` property of its own.
// As a convention it survives about a month; as `ds lint` in a gate it holds.
import fs from 'node:fs';
import path from 'node:path';
import stylelint from 'stylelint';
import system from '../../stylelint.config.js';

/** Directories a lint never enters. */
export const SKIP = Object.freeze(['node_modules', 'dist', 'vendor', '.git', '.venv']);
/** The files that could carry markup or a style. */
export const SOURCES = Object.freeze(['.svelte', '.html', '.js', '.mjs', '.py']);

const STYLE = /<style\b/;
const CLASS = /\bclass\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\})/g;
const DS_CLASS = /\bds-[a-z]/;
const DS_NAME = /\bds-[a-z0-9_-]+/g;
/** The parts a demo script may put on the elements it makes; Demo styles them. */
export const DEMO_PART = 'ds-demo__';
const DS_TOKEN = /--ds-/;

/**
 * @param {string} root
 * @returns {string[]} every file under it, sorted, skipping SKIP
 */
function walk(root) {
  /** @type {string[]} */
  const files = [];
  const entries = fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of entries) {
    const file = path.join(root, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP.includes(entry.name)) files.push(...walk(file));
    } else if (entry.isFile()) {
      files.push(file);
    }
  }
  return files;
}

/**
 * @param {string[]} dirs directories to check
 * @param {{ allow?: string[], demos?: string, cwd?: string }} [options] `allow`: stylesheets a
 *   consumer may ship (a generated fonts.css); `demos`: the one script that may write `ds-demo__`
 *   parts, since it makes its controls at runtime; both relative to `cwd`
 * @returns {string[]} problems, each `path:line: what`
 */
export function lint(dirs, { allow = [], demos, cwd = process.cwd() } = {}) {
  const allowed = new Set(allow.map((p) => path.resolve(cwd, p)));
  const demoFile = demos === undefined ? null : path.resolve(cwd, demos);
  /** @type {string[]} */
  const problems = [];
  for (const dir of dirs) {
    const root = path.resolve(cwd, dir);
    if (!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
      problems.push(`${dir}: not a directory`);
      continue;
    }
    for (const file of walk(root)) {
      const where = path.relative(cwd, file);
      const ext = path.extname(file);
      if (ext === '.css') {
        if (!allowed.has(file)) problems.push(`${where}: a stylesheet - a consumer ships no CSS (ds.toml allow lists a generated one)`);
        continue;
      }
      if (!SOURCES.includes(ext)) continue;
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, index) => {
        const at = `${where}:${index + 1}`;
        if (STYLE.test(line)) problems.push(`${at}: <style> - styles belong in the design system`);
        for (const match of line.matchAll(CLASS)) {
          if (!DS_CLASS.test(match[0])) continue;
          if (file !== demoFile) {
            problems.push(`${at}: writes a ds- class - compose the component instead`);
          } else if ([...match[0].matchAll(DS_NAME)].some(([name]) => !name.startsWith(DEMO_PART))) {
            problems.push(`${at}: writes a ds- class - a demo script names only ${DEMO_PART} parts`);
          }
        }
        if (DS_TOKEN.test(line)) problems.push(`${at}: --ds- property - only components read tokens`);
      });
    }
  }
  return problems;
}

/**
 * The system's own style rules over the sheets `ds.toml` allows, and on top of them the
 * consumer's: no `ds-` selector, no `--ds-` declaration bar the face tokens a fonts.css points.
 * The demos script is JavaScript; `lint` already holds it to the class rule.
 * @param {{ allow?: string[], cwd?: string }} [options] a listed sheet not yet generated is skipped
 * @returns {Promise<string[]>} problems, each `path:line: what (rule)`
 */
export async function lintSheets({ allow = [], cwd = process.cwd() } = {}) {
  const files = allow.map((p) => path.resolve(cwd, p)).filter((f) => path.extname(f) === '.css' && fs.existsSync(f));
  if (!files.length) return [];
  const rules = {
    ...system.rules,
    'property-disallowed-list': [...system.rules['property-disallowed-list'], '/^--ds-(?!font-)/'],
    'selector-class-pattern': ['^(?!ds-)', { message: (/** @type {string} */ s) => `${s} restyles a component - style the demo's own elements` }],
  };
  const { results } = await stylelint.lint({ files, config: { ...system, rules } });
  return results.flatMap((r) =>
    [...r.warnings].sort((a, b) => a.line - b.line).map((w) => `${path.relative(cwd, r.source ?? '')}:${w.line}: ${w.text}`),
  );
}
