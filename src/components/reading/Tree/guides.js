// What a tree row draws from the rows alone: whether it previews, and its connector per level.

/**
 * A row with something to preview takes focus; the rest are only lines. The story model asks
 * the same of a default row.
 * @param {{ why?: string, sample?: unknown }} row
 */
export function selectable(row) {
  return Boolean(row.why || row.sample);
}

/** What one level of a row draws: a line on, a branch, the last branch, nothing. */
export const GUIDES = Object.freeze({ PIPE: 'pipe', TEE: 'tee', END: 'end', NONE: 'none' });

/**
 * @param {ReadonlyArray<{ depth: number }>} rows
 * @param {number} i
 * @param {number} level
 */
function continues(rows, i, level) {
  for (const row of rows.slice(i + 1)) {
    if (row.depth <= level) return row.depth === level;
  }
  return false;
}

/**
 * One guide per level above row `i`: a line runs on wherever that level has more rows.
 * @param {ReadonlyArray<{ depth: number }>} rows
 * @param {number} i
 * @returns {string[]} values of GUIDES
 */
export function guides(rows, i) {
  const out = [];
  for (let level = 1; level <= rows[i].depth; level++) {
    const more = continues(rows, i, level);
    if (level === rows[i].depth) out.push(more ? GUIDES.TEE : GUIDES.END);
    else out.push(more ? GUIDES.PIPE : GUIDES.NONE);
  }
  return out;
}
