// The story document model, and the one function that decides whether a document is one: a port
// of hang's model.py. Everything a story component draws is checked here first, so the components
// assume a well-formed document.
//
// A document is a title and an ordered list of pages. A page names a layout from a closed set and
// carries prose, media or both; the layout says where the media sits against the words at full
// width, and what that turns into on a phone.
import { selectable } from '../components/reading/Tree/guides.js';

/** @typedef {import('../types.js').StoryLayout} StoryLayout */
/** @typedef {import('../types.js').StorySide} StorySide */
/** @typedef {import('../types.js').StoryAspect} StoryAspect */
/** @typedef {import('../types.js').StoryFacts} StoryFacts */
/** @typedef {import('../types.js').StoryInset} StoryInset */
/** @typedef {import('../types.js').StoryMedia} StoryMedia */
/** @typedef {import('../types.js').StoryRow} StoryRow */
/** @typedef {import('../types.js').StoryPage} StoryPage */
/** @typedef {import('../types.js').StoryDocument} StoryDocument */
/** @typedef {import('../types.js').StoryVersion} StoryVersion */
/** @typedef {import('../types.js').StoryKind} StoryKind */
/** @typedef {import('../types.js').StoryFit} StoryFit */
/** @typedef {import('../types.js').StoryCaptionStyle} StoryCaptionStyle */

/** The closed set of layouts; the comment on each is what a reader of the file understands. */
export const Layout = Object.freeze({
  /** One picture across the sheet, the title over it. The opening page. */
  COVER: /** @type {'cover'} */ ('cover'),
  /** Prose alone, at reading measure. */
  TEXT: /** @type {'text'} */ ('text'),
  /** One picture across the sheet, the prose under it. */
  SINGLE: /** @type {'single'} */ ('single'),
  /** Picture beside the prose. Stacks on a phone, picture first. */
  SPLIT: /** @type {'split'} */ ('split'),
  /** A row of panels, read left to right, the prose under the row. */
  STRIP: /** @type {'strip'} */ ('strip'),
  /** Two columns of prose under one heading. Stacks on a phone, first column first. */
  PAIR: /** @type {'pair'} */ ('pair'),
  /** A file tree beside a preview of the selected row; on a phone the preview goes under it. */
  TREE: /** @type {'tree'} */ ('tree'),
  /** One row of a comic on a three-cell grid, the words in boxes over each picture. */
  COMIC: /** @type {'comic'} */ ('comic'),
  /** One entry of a build log: its version and date held in a rail while the entry scrolls. */
  LOG: /** @type {'log'} */ ('log'),
});

/** What a picture is, which decides its ground and what the dark scheme does to it. */
export const Kind = Object.freeze({
  /** Taken with a camera: shown as it is, in either scheme. */
  PHOTO: /** @type {'photo'} */ ('photo'),
  /** A line render on white: turned negative in the dark, its hues turned back. */
  DRAWING: /** @type {'drawing'} */ ('drawing'),
  /** A screenshot with its ground cleared: it sits on the mat. */
  SHOT: /** @type {'shot'} */ ('shot'),
});

/** How a row of pictures shares its space. */
export const Fit = Object.freeze({
  /** Every picture cropped to one aspect, so the row reads as panels. */
  ASPECT: /** @type {'aspect'} */ ('aspect'),
  /** One height for the row, each picture at its own shape. */
  HEIGHT: /** @type {'height'} */ ('height'),
});

/** What the picture viewer shows under a picture. */
export const CaptionStyle = Object.freeze({
  /** Small uppercase, the caption's own face. */
  LABEL: /** @type {'label'} */ ('label'),
  /** Body text at reading measure, for a caption that is a sentence or two. */
  PROSE: /** @type {'prose'} */ ('prose'),
  /** Nothing: the picture alone. */
  NONE: /** @type {'none'} */ ('none'),
  /** In the viewer only, as prose: the page shows the picture alone. */
  VIEWER: /** @type {'viewer'} */ ('viewer'),
});

/** Which side the picture takes in a split. Anything else is a typo. */
export const Side = Object.freeze({
  LEFT: /** @type {'left'} */ ('left'),
  RIGHT: /** @type {'right'} */ ('right'),
});

// A comic row is three cells wide, the grid Watchmen keeps: every panel is one, two or three of
// them, so rows of different panels still line up.
export const COMIC_CELLS = 3;
// A long caption splits across two boxes, the first top left and the second bottom right, the way
// the eye crosses a panel; a third has no corner to go to.
export const COMIC_BOXES = 2;

/**
 * @param {number} lo
 * @param {number} hi
 * @returns {readonly [number, number]}
 */
const range = (lo, hi) => Object.freeze(/** @type {[number, number]} */ ([lo, hi]));

// A range rather than a count because a strip of two and a strip of four are the same idea, while
// a split with two pictures would be a different layout with a different name.
/** @type {Readonly<Record<StoryLayout, readonly [number, number]>>} */
export const LAYOUTS = Object.freeze({
  [Layout.COVER]: range(1, 1),
  [Layout.TEXT]: range(0, 0),
  [Layout.SINGLE]: range(1, 1),
  [Layout.SPLIT]: range(1, 1),
  [Layout.STRIP]: range(2, 4),
  [Layout.PAIR]: range(0, 0),
  [Layout.TREE]: range(0, 0),
  [Layout.COMIC]: range(1, COMIC_CELLS),
  // A log entry's row of pictures holds one line at a phone's height cap; past four they shrink
  // to stamps.
  [Layout.LOG]: range(0, 4),
});

// A pair is a section split in halves, never halves under a full-width run: then its heading
// spans exactly what it heads.
export const PAIR_COLUMNS = 2;
// A tree shows what the stages read and write, not a listing of the disk: past this it is a
// directory dump. TreePage sizes its grid to the same count.
export const TREE_ROWS = 24;

// Never "p" and digits: that is the anchor of a page without an id.
const ID = /^(?!p\d+$)[a-z][a-z0-9-]*$/;

// "W:H" as a designer writes it. Every panel in a strip shares the page's aspect, so a row of four
// reads as one row; and the browser reserves the box before the picture arrives.
const ASPECT = /^\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)\s*$/;

// A gallery's name, as an id is spelt; `false` takes a picture out of the viewer.
const GALLERY = /^[a-z][a-z0-9-]*$/;
// One version, or the first and last of versions collapsed into one entry: "13-14".
const VERSIONS = /^(\d+)-(\d+)$/;

/**
 * @param {unknown} s
 * @returns {StoryAspect | null}
 */
export function parseAspect(s) {
  const m = ASPECT.exec(pyStr(s));
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** Thrown by validate, carrying every problem found rather than the first. */
export class InvalidDocument extends Error {
  /** @param {string[]} problems */
  constructor(problems) {
    super(problems.join('\n'));
    this.name = 'InvalidDocument';
    this.problems = problems;
  }
}

/** @typedef {(problem: string) => void} Fail */

/**
 * A value as Python's `str()` spells it, so messages quoting the input match hang's.
 * @param {unknown} v
 * @returns {string}
 */
function pyStr(v) {
  if (v === undefined || v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  return String(v);
}

/**
 * Python truthiness: an empty list or table is false as well as an empty string.
 * @param {unknown} v
 */
function truthy(v) {
  if (Array.isArray(v)) return v.length > 0;
  if (isTable(v)) return Object.keys(v).length > 0;
  return Boolean(v);
}

/**
 * A plain table, as a TOML or JSON parser builds one; a TOML date is an object but not a table.
 * @param {unknown} v
 * @returns {v is Record<string, unknown>}
 */
function isTable(v) {
  return Object.prototype.toString.call(v) === '[object Object]';
}

/**
 * @param {unknown} v
 * @returns {Record<string, unknown> | null}
 */
function table(v) {
  return isTable(v) ? v : null;
}

/**
 * @param {unknown} v
 * @returns {unknown[]}
 */
function list(v) {
  return Array.isArray(v) ? v : [];
}

/**
 * @param {unknown} v
 * @returns {string}
 */
function text(v) {
  return typeof v === 'string' ? v.trim() : '';
}

/**
 * @param {Record<string, unknown>} t
 * @param {string} key
 */
function has(t, key) {
  return Object.prototype.hasOwnProperty.call(t, key);
}

/**
 * A whole number that is not a boolean: Python's `isinstance(v, int)` minus `bool`.
 * @param {unknown} v
 * @returns {v is number}
 */
function whole(v) {
  return typeof v === 'number' && Number.isInteger(v);
}

/**
 * Return the document, normalised, or throw InvalidDocument naming every problem. All at once,
 * because one error per run is how a twelve-page document takes twelve runs to get right. `raw`
 * is what a TOML or JSON parser produced.
 * @param {unknown} raw
 * @returns {StoryDocument}
 */
export function validate(raw) {
  /** @type {string[]} */
  const problems = [];
  /** @type {Fail} */
  const fail = (problem) => {
    problems.push(problem);
  };

  const doc = table(raw);
  if (doc === null) throw new InvalidDocument(['document is not a table']);
  if (!text(doc.title)) fail('title: required');
  for (const key of ['standfirst', 'date']) {
    if (has(doc, key) && typeof doc[key] !== 'string') fail(`${key}: must be a string`);
  }
  const facts = parseFacts(doc.facts, 'facts', fail);

  const rawPages = list(doc.page);
  if (!rawPages.length) fail('page: a document has at least one page');
  const pages = rawPages.map((p, i) => parsePage(p, `page[${i + 1}]`, fail));
  const ids = pages.flatMap((p) => (p && p.id ? [p.id] : []));
  const dups = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].sort();
  for (const dup of dups) fail(`page: id "${dup}" is on more than one page`);

  if (problems.length) throw new InvalidDocument(problems);
  return {
    title: text(doc.title),
    standfirst: text(doc.standfirst),
    date: text(doc.date),
    facts,
    pages: pages.filter((p) => p !== null),
  };
}

/**
 * @param {unknown} raw
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryFacts}
 */
function parseFacts(raw, where, fail) {
  if (raw === undefined || raw === null) return {};
  const t = table(raw);
  if (t === null) {
    fail(`${where}: must be a table of key = "value"`);
    return {};
  }
  /** @type {StoryFacts} */
  const out = {};
  for (const [k, v] of Object.entries(t)) {
    if (typeof v === 'string' || typeof v === 'number') out[k] = v;
    else fail(`${where}.${k}: must be a string or number`);
  }
  return out;
}

/** @param {unknown} v */
function isLayout(v) {
  return Object.values(Layout).some((l) => l === v);
}

/**
 * @param {unknown} raw
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryPage | null}
 */
function parsePage(raw, where, fail) {
  const page = table(raw);
  if (page === null) {
    fail(`${where}: must be a table`);
    return null;
  }

  /** @type {StoryLayout | null} */
  let layout = null;
  if (isLayout(page.layout)) {
    layout = /** @type {StoryLayout} */ (page.layout);
  } else {
    fail(`${where}.layout: "${pyStr(page.layout)}" is not one of ${Object.keys(LAYOUTS).join(', ')}`);
  }
  for (const key of ['heading', 'text']) {
    if (has(page, key) && typeof page[key] !== 'string') fail(`${where}.${key}: must be a string`);
  }
  if (has(page, 'id') && !ID.test(pyStr(page.id))) {
    fail(`${where}.id: a-z, 0-9 and hyphens, a letter first, never p and a number`);
  }
  /** @type {StorySide} */
  let side = Side.LEFT;
  if (has(page, 'side')) {
    const sides = Object.values(Side);
    if (layout !== Layout.SPLIT) fail(`${where}.side: only a split has a side`);
    else if (!sides.some((s) => s === page.side)) fail(`${where}.side: must be ${sides.join(' or ')}`);
    else side = /** @type {StorySide} */ (page.side);
  }
  const facts = parseFacts(page.facts, `${where}.facts`, fail);
  const aspect = page.aspect;
  if (aspect !== undefined && aspect !== null && !parseAspect(aspect)) {
    fail(`${where}.aspect: write it as "W:H"`);
  }

  const rawMedia = list(page.media);
  if (layout !== null) {
    const [lo, hi] = LAYOUTS[layout];
    if (!(lo <= rawMedia.length && rawMedia.length <= hi)) {
      const want = lo === hi ? `${lo}` : `${lo} to ${hi}`;
      fail(`${where}: a ${layout} takes ${want} media, got ${rawMedia.length}`);
    }
  }
  const media = rawMedia.map((m, j) => parseMedia(m, `${where}.media[${j + 1}]`, aspect, layout, fail));
  const spans = media.reduce((sum, m) => sum + (m ? m.span : 0), 0);
  if (layout === Layout.COMIC && spans > COMIC_CELLS) {
    fail(`${where}: a comic row is ${COMIC_CELLS} cells wide, its spans add up to more`);
  }

  const columns = parseColumns(page, layout, where, fail);
  const more = parseMore(page, layout, where, fail);
  const rows = parseRows(page, layout, where, fail);
  const log = parseLog(page, layout, where, fail);
  const fit = parseFit(page, layout, where, fail);
  if (fit === Fit.HEIGHT && media.some((m) => m && !m.aspect)) {
    fail(`${where}.fit: a row at one height needs every picture's aspect`);
  }

  if (
    !truthy(page.text) &&
    !rawMedia.length &&
    !truthy(page.heading) &&
    !has(page, 'columns') &&
    !has(page, 'row')
  ) {
    fail(`${where}: nothing on it`);
  }

  if (layout === null) return null;
  return {
    layout,
    id: text(page.id),
    heading: text(page.heading),
    text: text(page.text),
    side,
    aspect: aspect !== undefined && aspect !== null ? parseAspect(aspect) : null,
    facts,
    media: media.filter((m) => m !== null),
    columns,
    more,
    rows,
    ...log,
    fit,
    gallery: parseGallery(page, where, fail),
    captionStyle: parseCaptionStyle(page, where, fail),
  };
}

/**
 * A log entry's rail: its version, its date and whether it is still to come.
 * @param {Record<string, unknown>} page
 * @param {StoryLayout | null} layout
 * @param {string} where
 * @param {Fail} fail
 * @returns {{ version: StoryVersion | null, date: string, pending: boolean }}
 */
function parseLog(page, layout, where, fail) {
  const none = { version: null, date: '', pending: false };
  if (layout !== Layout.LOG) {
    for (const key of LOG_KEYS) {
      if (has(page, key)) fail(`${where}.${key}: only a log entry has one`);
    }
    return none;
  }
  /** @type {StoryVersion | null} */
  let version = null;
  const raw = page.version;
  const m = VERSIONS.exec(pyStr(raw));
  if (whole(raw) && raw >= 0) version = { from: null, to: raw };
  else if (typeof raw === 'string' && m && Number(m[1]) < Number(m[2])) {
    version = { from: Number(m[1]), to: Number(m[2]) };
  } else fail(`${where}.version: a whole number, or "N-M" for versions collapsed into one entry`);
  if (has(page, 'date') && typeof page.date !== 'string') fail(`${where}.date: must be a string`);
  if (has(page, 'pending') && typeof page.pending !== 'boolean') fail(`${where}.pending: must be true or false`);
  return { version, date: text(page.date), pending: page.pending === true };
}

/**
 * @param {Record<string, unknown>} page
 * @param {StoryLayout | null} layout
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryFit}
 */
function parseFit(page, layout, where, fail) {
  // A log's row keeps every picture's shape: a build is photographed in whatever frame fits.
  const fallback = layout === Layout.LOG ? Fit.HEIGHT : Fit.ASPECT;
  if (!has(page, 'fit')) return fallback;
  const fits = Object.values(Fit);
  if (layout !== Layout.STRIP) fail(`${where}.fit: only a strip has a fit`);
  else if (!fits.some((f) => f === page.fit)) fail(`${where}.fit: must be ${fits.join(' or ')}`);
  else return /** @type {StoryFit} */ (page.fit);
  return fallback;
}

/**
 * A page's or a picture's gallery: a name, `false` for out of the viewer, null to inherit.
 * @param {Record<string, unknown>} t
 * @param {string} where
 * @param {Fail} fail
 * @returns {string | false | null}
 */
function parseGallery(t, where, fail) {
  if (!has(t, 'gallery')) return null;
  if (t.gallery === false) return false;
  if (typeof t.gallery === 'string' && GALLERY.test(t.gallery)) return t.gallery;
  fail(`${where}.gallery: a name in a-z, 0-9 and hyphens, or false`);
  return null;
}

/**
 * @param {Record<string, unknown>} t
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryCaptionStyle | null}
 */
function parseCaptionStyle(t, where, fail) {
  if (!has(t, 'caption-style')) return null;
  const styles = Object.values(CaptionStyle);
  if (styles.some((c) => c === t['caption-style'])) return /** @type {StoryCaptionStyle} */ (t['caption-style']);
  fail(`${where}.caption-style: must be ${styles.join(', ')}`);
  return null;
}

/**
 * @param {Record<string, unknown>} page
 * @param {StoryLayout | null} layout
 * @param {string} where
 * @param {Fail} fail
 * @returns {string[]}
 */
function parseMore(page, layout, where, fail) {
  if (!has(page, 'more')) return [];
  if (layout !== Layout.PAIR) {
    fail(`${where}.more: only a pair has more links`);
    return [];
  }
  const cells = list(page.more);
  if (cells.length !== PAIR_COLUMNS || !cells.every((c) => typeof c === 'string')) {
    fail(`${where}.more: one string per column, "" for none`);
    return [];
  }
  return cells.map(text);
}

const ROW_TEXT = /** @type {const} */ (['name', 'kind', 'size', 'why', 'sample', 'href']);
const ROW_FLAGS = /** @type {const} */ (['muted', 'default']);

/**
 * @param {Record<string, unknown>} page
 * @param {StoryLayout | null} layout
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryRow[]}
 */
function parseRows(page, layout, where, fail) {
  const raw = list(page.row);
  if (layout !== Layout.TREE) {
    if (has(page, 'row')) fail(`${where}.row: only a tree has rows`);
    return [];
  }
  if (!(1 <= raw.length && raw.length <= TREE_ROWS)) {
    fail(`${where}: a tree takes 1 to ${TREE_ROWS} rows, got ${raw.length}`);
  }
  /** @type {StoryRow[]} */
  const rows = [];
  let above = -1;
  raw.forEach((r, j) => {
    const at = `${where}.row[${j + 1}]`;
    const row = table(r);
    if (row === null) {
      fail(`${at}: must be a table`);
      return;
    }
    if (!text(row.name)) fail(`${at}.name: required`);
    let depth = has(row, 'depth') ? row.depth : 0;
    if (!whole(depth) || !(0 <= depth && depth <= above + 1)) {
      fail(`${at}.depth: a whole number, at most one deeper than the row above`);
      depth = 0;
    }
    above = /** @type {number} */ (depth);
    for (const key of ROW_TEXT) {
      if (has(row, key) && typeof row[key] !== 'string') fail(`${at}.${key}: must be a string`);
    }
    for (const key of ROW_FLAGS) {
      if (has(row, key) && typeof row[key] !== 'boolean') fail(`${at}.${key}: must be true or false`);
    }
    rows.push({
      name: text(row.name),
      depth: above,
      kind: text(row.kind),
      size: text(row.size),
      why: text(row.why),
      sample: text(row.sample),
      href: text(row.href),
      muted: row.muted === true,
      default: row.default === true,
    });
  });
  const defaults = rows.filter((r) => r.default);
  if (defaults.length > 1) fail(`${where}.row: at most one row is the default`);
  if (defaults.some((r) => !selectable(r))) {
    fail(`${where}.row: the default row needs a why or a sample to show`);
  }
  return rows;
}

/**
 * @param {Record<string, unknown>} page
 * @param {StoryLayout | null} layout
 * @param {string} where
 * @param {Fail} fail
 * @returns {string[]}
 */
function parseColumns(page, layout, where, fail) {
  const raw = page.columns;
  if (layout !== Layout.PAIR) {
    if (raw !== undefined && raw !== null) fail(`${where}.columns: only a pair has columns`);
    return [];
  }
  if (has(page, 'text')) fail(`${where}.text: a pair's prose goes in its columns`);
  const cells = list(raw);
  if (cells.length !== PAIR_COLUMNS || !cells.every((c) => typeof c === 'string')) {
    fail(`${where}.columns: a pair takes ${PAIR_COLUMNS} strings of markdown`);
    return [];
  }
  return cells.map(text);
}

/**
 * @param {unknown} raw
 * @param {string} where
 * @param {unknown} inherited the page's aspect, as written
 * @param {StoryLayout | null} layout
 * @param {Fail} fail
 * @returns {StoryMedia | null}
 */
function parseMedia(raw, where, inherited, layout, fail) {
  const m = table(raw);
  if (m === null) {
    fail(`${where}: must be a table`);
    return null;
  }
  if (!text(m.src)) fail(`${where}.src: required`);
  // The system's rule is that colour is never the only signal; this is the same rule for an image.
  if (!text(m.alt)) fail(`${where}.alt: required`);
  if (has(m, 'caption') && typeof m.caption !== 'string') fail(`${where}.caption: must be a string`);
  const aspect = has(m, 'aspect') ? m.aspect : inherited;
  if (has(m, 'aspect') && !parseAspect(m.aspect)) fail(`${where}.aspect: write it as "W:H"`);
  const { span, label, boxes } = parsePanel(m, where, layout, fail);
  const kinds = Object.values(Kind);
  if (has(m, 'kind') && !kinds.some((k) => k === m.kind)) fail(`${where}.kind: must be ${kinds.join(', ')}`);
  if (has(m, 'full') && !text(m.full)) fail(`${where}.full: the large picture's src, as a string`);
  return {
    src: text(m.src),
    alt: text(m.alt),
    caption: text(m.caption),
    aspect: aspect !== undefined && aspect !== null ? parseAspect(aspect) : null,
    inset: has(m, 'inset') ? parseInset(m.inset, `${where}.inset`, fail) : null,
    span,
    label,
    boxes,
    kind: kinds.some((k) => k === m.kind) ? /** @type {StoryKind} */ (m.kind) : Kind.PHOTO,
    full: text(m.full),
    gallery: parseGallery(m, where, fail),
    captionStyle: parseCaptionStyle(m, where, fail),
  };
}

const PANEL_KEYS = /** @type {const} */ (['span', 'label', 'boxes']);
const LOG_KEYS = /** @type {const} */ (['version', 'date', 'pending']);

/**
 * A comic panel's span, label and boxes; the defaults anywhere else.
 * @param {Record<string, unknown>} m
 * @param {string} where
 * @param {StoryLayout | null} layout
 * @param {Fail} fail
 * @returns {{ span: number, label: string, boxes: string[] }}
 */
function parsePanel(m, where, layout, fail) {
  if (layout !== Layout.COMIC) {
    for (const key of PANEL_KEYS) {
      if (has(m, key)) fail(`${where}.${key}: only a comic panel has one`);
    }
    return { span: 1, label: '', boxes: [] };
  }
  // One shape per row, or the row is panels of different heights.
  if (has(m, 'aspect')) fail(`${where}.aspect: a comic row shares one cell shape; set it on the page`);
  if (has(m, 'caption')) fail(`${where}.caption: a comic panel's words go in its boxes`);
  let span = has(m, 'span') ? m.span : 1;
  if (!whole(span) || !(1 <= span && span <= COMIC_CELLS)) {
    fail(`${where}.span: a whole number of cells, 1 to ${COMIC_CELLS}`);
    span = 1;
  }
  if (has(m, 'label') && typeof m.label !== 'string') fail(`${where}.label: must be a string`);
  const raw = has(m, 'boxes') ? m.boxes : [];
  let cells = list(raw);
  if (
    !Array.isArray(raw) ||
    cells.length > COMIC_BOXES ||
    !cells.every((c) => typeof c === 'string' && c.trim())
  ) {
    fail(`${where}.boxes: at most ${COMIC_BOXES} strings of markdown`);
    cells = [];
  }
  if (text(m.label) && !cells.length) {
    fail(`${where}.label: a label heads the first box, and there is none`);
  }
  return { span: /** @type {number} */ (span), label: text(m.label), boxes: cells.map(text) };
}

/**
 * @param {unknown} raw
 * @param {string} where
 * @param {Fail} fail
 * @returns {StoryInset | null}
 */
function parseInset(raw, where, fail) {
  const m = table(raw);
  if (m === null) {
    fail(`${where}: must be a table`);
    return null;
  }
  if (!text(m.src)) fail(`${where}.src: required`);
  if (!text(m.alt)) fail(`${where}.alt: required`);
  return { src: text(m.src), alt: text(m.alt) };
}
