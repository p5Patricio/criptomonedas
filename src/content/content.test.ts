import { describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { copy } from './index';
import { SOURCES, sourceNumber } from './sources';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function walk(
  a: unknown,
  b: unknown,
  path: string,
  visit: (a: unknown, b: unknown, path: string, key?: string) => void,
  key?: string,
) {
  visit(a, b, path, key);
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      walk(a[i], b[i], `${path}[${i}]`, visit);
    }
    return;
  }
  if (isRecord(a) && isRecord(b)) {
    for (const k of Object.keys(a)) {
      if (k in b) walk(a[k], b[k], `${path}.${k}`, visit, k);
    }
  }
}

describe('content', () => {
  it('exports both languages through copy', () => {
    expect(copy.es).toBe(es);
    expect(copy.en).toBe(en);
  });

  it('keeps es and en identical in shape, lengths, and types', () => {
    walk(es, en, 'copy', (a, b, path) => {
      expect(typeof b, path).toBe(typeof a);
      expect(Array.isArray(b), path).toBe(Array.isArray(a));
      if (Array.isArray(a) && Array.isArray(b)) {
        expect(b.length, path).toBe(a.length);
      } else if (isRecord(a) && isRecord(b)) {
        expect(Object.keys(b).sort(), path).toEqual(Object.keys(a).sort());
      } else if (typeof a === 'function' && typeof b === 'function') {
        expect(b.length, path).toBe(a.length);
      }
    });
  });

  it('uses unique ids in SOURCES', () => {
    const ids = SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cites valid, matching source ids in both languages and covers every source except unbounded', () => {
    const validIds = new Set(SOURCES.map((s) => s.id));
    const cited = new Set<string>();

    walk(es, en, 'copy', (a, b, path, key) => {
      if (key !== 'cite') return;
      expect(Array.isArray(a), path).toBe(true);
      expect(Array.isArray(b), path).toBe(true);
      expect(b, path).toEqual(a);
      for (const id of a as string[]) {
        expect(typeof id, path).toBe('string');
        expect(validIds.has(id), `${path}: unknown source ${id}`).toBe(true);
        expect(() => sourceNumber(id), path).not.toThrow();
        cited.add(id);
      }
    });

    const missing = SOURCES.map((s) => s.id).filter((id) => id !== 'unbounded' && !cited.has(id));
    expect(missing).toEqual([]);
  });

  it('translates every string longer than 25 characters', () => {
    walk(es, en, 'copy', (a, b, path) => {
      if (typeof a === 'string' && typeof b === 'string' && a.length > 25) {
        expect(b, path).not.toBe(a);
      }
    });
  });
});
