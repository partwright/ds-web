// Placeholder pictures for the reference page: an SVG data URI of the asked ratio, a frame, a
// diagonal and a label, in a grey that reads on either scheme. An <img> cannot see the tokens,
// which is the point: it stands for a photograph.

/**
 * @param {number} w ratio width
 * @param {number} h ratio height
 * @param {string} label printed in the corner
 * @returns {string} a `data:` URL
 */
export function placeholder(w, h, label) {
  const W = w * 100;
  const H = h * 100;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#888" fill-opacity="0.25"/>` +
    `<path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="#888" stroke-width="${Math.min(W, H) / 100}"/>` +
    `<text x="${W - 16}" y="${H - 16}" font-family="monospace" font-size="${Math.min(W, H) / 8}"` +
    ` fill="#888" text-anchor="end">${label} ${w}:${h}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * A line render on white with one orange stroke, standing for a CAD drawing: in the dark it turns
 * negative and the orange stays orange.
 * @param {number} w ratio width
 * @param {number} h ratio height
 * @returns {string} a `data:` URL
 */
export function drawing(w, h) {
  const W = w * 100;
  const H = h * 100;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#fff"/>` +
    `<rect x="${W * 0.2}" y="${H * 0.25}" width="${W * 0.6}" height="${H * 0.5}" fill="none" stroke="#111" stroke-width="3"/>` +
    `<circle cx="${W / 2}" cy="${H / 2}" r="${Math.min(W, H) * 0.12}" fill="none" stroke="#e8701a" stroke-width="5"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * A screenshot with its ground cleared: an object on nothing, which the mat shows through.
 * @param {number} w ratio width
 * @param {number} h ratio height
 * @returns {string} a `data:` URL
 */
export function shot(w, h) {
  const W = w * 100;
  const H = h * 100;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    `<path d="M${W * 0.2} ${H * 0.75}L${W * 0.5} ${H * 0.2}L${W * 0.8} ${H * 0.75}Z" fill="#7a8794" stroke="#2b3138" stroke-width="3"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
