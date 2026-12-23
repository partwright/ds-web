// The inlined faces: every family in both styles, each rule saying which.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fontsCss, INTER, STYLES } from '../src/fonts/index.js';

describe('fontsCss', () => {
  it('ships an upright and an italic cut of every family and script', () => {
    for (const face of INTER.faces) expect(fs.existsSync(face.file), face.file).toBe(true);
    const rules = [...fontsCss(INTER).matchAll(/@font-face\{font-family:'([^']+)';font-style:(\w+);/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(rules.filter((r) => r.endsWith(STYLES.ITALIC)).sort()).toEqual([
      'Inter italic',
      'Inter italic',
      'JetBrains Mono italic',
      'JetBrains Mono italic',
    ]);
    expect(rules).toHaveLength(8);
  });
});
