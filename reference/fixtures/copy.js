// The reference page's sample copy, in one place: what every specimen with text or a value reads,
// in the three lengths of Lengths. Short is a word or two; expected is what real data looks like;
// long is the run-on and the unbroken token a layout forgets until production finds them.
// Set in the pump house the console example runs: deadpan, never cute.

/** @typedef {{ short: string, expected: string, long: string }} Three */
/** @typedef {'short' | 'expected' | 'long'} Length */

/** An address with nowhere to break, as a log or a readout gets one. */
export const URL =
  'https://pumps.example/north-well/spare/maintenance-requests/2019/still-open?escalated=true&escalated_again=true&tone=resigned';
/** A digest, the other unbroken thing a row is handed. */
export const HASH = 'a3f9c2e81b7d4056e9f1c0b2d8a7e6f5c4b3a2918f7e6d5c4b3a29180f7e6d5c';

/** @type {Record<string, Three>} */
export const COPY = {
  // Labels and headings.
  label: {
    short: 'Pump',
    expected: 'Spare pump, north',
    long: 'The spare pump, which is the main pump on any day the main pump is being the spare',
  },
  title: {
    short: 'Tank',
    expected: 'East tank, level',
    long: 'The east tank, which the drawings call temporary and the concrete has stopped listening to',
  },
  text: {
    short: 'Holding.',
    expected: 'Level steady since the inflow valve was told to calm down.',
    long: `Level steady, inflow steady, outflow steady, and the operator steady too, having read the same three numbers since six. The log for it lives at ${URL}.`,
  },
  tag: {
    short: 'ok',
    expected: 'awaiting parts',
    long: 'awaiting the part that ships with the part it replaces',
  },
  button: {
    short: 'Go',
    expected: 'Save and restart',
    long: 'Save, restart, and tell the night shift it was always like this',
  },
  link: {
    short: 'manual',
    expected: 'the pump manual, page 40',
    long: URL,
  },
  // Controls: what a field is called, what it holds, what it says when empty or wrong.
  field: {
    short: 'mode',
    expected: 'flow mode',
    long: 'flow mode, as agreed at the meeting nobody minuted',
  },
  option: {
    short: 'eco',
    expected: 'eco, nights only',
    long: 'full flow, against the advice of the pump, the manual and the man from the council',
  },
  value: {
    short: '7',
    expected: 'north well',
    long: URL,
  },
  placeholder: {
    short: 'name',
    expected: 'what the pump answers to',
    long: 'what the pump answers to, which is not the name on its plate and not the one the night shift uses',
  },
  area: {
    short: 'Fine.',
    expected: 'Spare pump hums at night. Logged twice; it hummed both times.',
    long: `Spare pump hums at night. Logged it, escalated it, was told the hum is a feature. Attaching the recording a third time, digest ${HASH}, in case the first two were also features.`,
  },
  check: {
    short: 'on',
    expected: 'Start the spare by itself',
    long: 'Start the spare by itself, without waiting for a person to agree that this is what a spare is for',
  },
  error: {
    short: 'Required.',
    expected: 'Between 1 and 40 l/s; this says 400.',
    long: `Checksum does not match: expected ${HASH}, got the same thing with the last digit filed off, which is still not it.`,
  },
  hint: {
    short: 'Litres a second.',
    expected: 'Above this the spare pump starts.',
    long: 'Above this the spare pump starts, unless the spare is already running, in which case the main pump is asked to reconsider its position.',
  },
  progress: {
    short: 'Saving',
    expected: 'Copying 3 of 12 logs',
    long: 'Rereading eleven years of sensor logs for the morning the sensor was fitted upside down',
  },
  // Readings: a field, the value it reads, the verdict on it.
  row: {
    short: 'load',
    expected: 'inflow',
    long: 'inflow, measured where the drawing says the meter is',
  },
  reading: {
    short: '3',
    expected: '12 l/s',
    long: HASH,
  },
  state: {
    short: 'ok',
    expected: '2 of 3',
    long: 'running, technically',
  },
  // The chrome's bands and cards.
  site: {
    short: 'lab',
    expected: 'partwright',
    long: 'partwright, a collection of things that work on this machine',
  },
  place: {
    short: 'index',
    expected: 'an index of works',
    long: 'an index of works, sorted by a process that is not alphabetical and will not say what it is',
  },
  name: {
    short: 'tea',
    expected: 'parceltongue',
    long: 'the-bot-that-reads-shop-mail-so-that-nobody-else-has-to-ever-again',
  },
  medium: {
    short: 'C',
    expected: 'Python, IMAP, Telegram',
    long: 'Python, IMAP, Telegram, SQLite, two regular expressions and one regret',
  },
  what: {
    short: 'Waits.',
    expected: 'Reads shop mail and *tracks* parcels.',
    long: 'Reads shop mail, finds the tracking number under four paragraphs of gratitude, and *tracks* the parcel to a locker that is always the far one.',
  },
  // A story's head and its shelf.
  headline: {
    short: 'Bench',
    expected: 'The week the benches left',
    long: 'The week the benches left, the signs stayed, and the council confirmed both were working as intended',
  },
  standfirst: {
    short: 'Gone.',
    expected: 'Six signs, one street, and the morning the seats went with them.',
    long: 'Six signs, one street, four bolts, a pigeon with opinions, and the morning the seats went with them while the rules stayed to supervise an empty kerb.',
  },
  // A table's word and what it means.
  term: {
    short: 'Pump',
    expected: 'Bypass valve',
    long: HASH,
  },
  means: {
    short: 'moves water',
    expected: 'lets water round the pump while it is being argued with',
    long: `the valve every diagram shows open and every visit finds shut; its ticket is ${URL}`,
  },
};

/** The tabs a strip specimen carries, a set per length. */
export const TABS = {
  short: [
    { id: 'tab-log', label: 'Log' },
    { id: 'tab-tank', label: 'Tank' },
    { id: 'tab-pump', label: 'Pump' },
  ],
  expected: [
    { id: 'tab-overview', label: 'Overview' },
    { id: 'tab-wire', label: 'Bytes on the wire' },
    { id: 'tab-shells', label: 'Shells' },
  ],
  long: [
    { id: 'tab-regret', label: 'An overview, regrettably' },
    { id: 'tab-said', label: 'Everything the pump has ever said about itself' },
    { id: 'tab-temporary', label: 'tank-east-temporary-since-2009-do-not-remove' },
  ],
};
