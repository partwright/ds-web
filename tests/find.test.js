import { describe, expect, it } from 'vitest';
import { distance, fold, score, search, snippet, SCORE } from '../src/client/find.js';

describe('find', () => {
  it('folds case and ё without moving a character', () => {
    expect(fold('Ёжик ЛЛМ')).toBe('ежик ллм');
    expect(fold('Ёжик ЛЛМ')).toHaveLength('Ёжик ЛЛМ'.length);
  });

  it('counts a swap as one edit', () => {
    expect(distance('контекст', 'коннтекст', 2)).toBe(1);
    expect(distance('токен', 'токне', 2)).toBe(1);
    expect(distance('abc', 'xyzxyz', 1)).toBe(2);
  });

  it('ranks whole over start over the ending over a typo', () => {
    expect(score('токен', 'токен')).toBe(SCORE.whole);
    expect(score('токен', 'токенов')).toBe(SCORE.start);
    expect(score('токенов', 'токен')).toBe(SCORE.stem);
    expect(score('контескт', 'контекстное')).toBe(SCORE.typo);
  });

  it('forgives no typo under four letters', () => {
    expect(score('тко', 'ток')).toBe(0);
    expect(score('ткоен', 'токен')).toBe(SCORE.typo);
  });

  it('finds an inflected word with a typo, not an unrelated one', () => {
    expect(score('персонализацыя', 'персонализации')).toBe(SCORE.typo);
    expect(score('модель', 'память')).toBe(0);
    expect(score('контескт', 'коннектор')).toBe(0);
  });

  it('wants every query word and puts the better line first', () => {
    const units = [{ text: 'Окно контекста переполнилось' }, { text: 'Контекст' }, { text: 'Память агента' }];
    expect(search(units, 'контекст').map((h) => h.unit)).toEqual([1, 0]);
    expect(search(units, 'окно контекст').map((h) => h.unit)).toEqual([0]);
    expect(search(units, 'к')).toEqual([]);
  });

  it('cuts a snippet at a word start and marks the match', () => {
    const text = 'Модель видит всё, что приложение положило в окно контекста, и больше ничего';
    const [hit] = search([{ text }], 'контекст');
    const parts = snippet(text, hit.ranges);
    expect(parts[0]).toEqual({ text: '…', mark: false });
    expect(parts.find((p) => p.mark)?.text).toBe('контекста');
    expect(parts[1].text.startsWith(' ')).toBe(false);
  });
});
