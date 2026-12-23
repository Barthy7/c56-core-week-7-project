import { describe, test, expect } from 'vitest';
import { parseId, generateId } from '../src/utils.js';

describe('parseId', () => {
  test('accepts whole numbers from 0 to 99999', () => {
    expect(parseId('0')).toBe(0);
    expect(parseId('12345')).toBe(12345);
    expect(parseId('99999')).toBe(99999);
  });

  test('rejects negatives, letters, decimals and numbers over 99999', () => {
    expect(parseId('-5')).toBeNull();
    expect(parseId('abc')).toBeNull();
    expect(parseId('1.5')).toBeNull();
    expect(parseId('100000')).toBeNull();
    expect(parseId(undefined)).toBeNull();
  });
});

describe('generateId', () => {
  test('never returns an ID that is already used', () => {
    const usedIds = Array.from({ length: 99999 }, (_, i) => i); // 0..99998
    expect(generateId(usedIds)).toBe(99999);
  });
});
