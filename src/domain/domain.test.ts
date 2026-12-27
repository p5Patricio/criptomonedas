import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { blockSeal, brokenLinks, buildChain, editBlock, remould } from './chain';
import { GENESIS, headerSeal } from './genesis';
import { mine } from './mining';
import { COMPUTERS, race } from './network';
import { blockedBy, changedPins, flatPins, mouldHeights, pinHeights } from './seal';
import { sealOf } from './sha256';

const node = (text: string) => createHash('sha256').update(text).digest('hex');

describe('seal', () => {
  it('matches the reference SHA-256 at every padding length', () => {
    for (let n = 0; n < 200; n++) expect(sealOf('ñ1'.repeat(n).slice(0, n))).toBe(node('ñ1'.repeat(n).slice(0, n)));
  });
  it('fits only its own mould', () => {
    const a = sealOf('Ana'), b = sealOf('Ane');
    expect(blockedBy(a, a)).toBe(0);
    expect(blockedBy(b, a)).toBeGreaterThan(0);
    expect(pinHeights(a).map((h, i) => h + mouldHeights(a)[i]!)).toEqual(Array(64).fill(15));
  });
  it('changes most pins when one letter changes', () => {
    expect(changedPins(sealOf('Ana paga 5'), sealOf('Ana paga 6'))).toBeGreaterThan(48);
  });
});

describe('chain', () => {
  const chain = buildChain(['a', 'b', 'c', 'd']);
  it('starts whole and breaks right after the edited block', () => {
    expect(brokenLinks(chain)).toEqual([]);
    expect(brokenLinks(editBlock(chain, 1, 'x'))).toEqual([2]);
  });
  it('moves the break forward each time a block is moulded again', () => {
    let forged = editBlock(chain, 1, 'x');
    forged = remould(forged, 2);
    expect(brokenLinks(forged)).toEqual([3]);
    forged = remould(forged, 3);
    expect(brokenLinks(forged)).toEqual([]);
    expect(blockSeal(forged[3]!)).not.toBe(blockSeal(chain[3]!));
  });
  it('heals when the original text comes back', () => {
    expect(brokenLinks(editBlock(editBlock(chain, 1, 'x'), 1, 'b'))).toEqual([]);
  });
});

describe('mining', () => {
  it('finds a nonce whose seal starts flat and resumes where it stopped', () => {
    const whole = mine('bloque', 2, 0, 100_000);
    expect(whole.found).toBe(true);
    expect(flatPins(whole.seal)).toBeGreaterThanOrEqual(2);
    let from = 0, part = mine('bloque', 2, from, 7);
    while (!part.found) part = mine('bloque', 2, (from += 7), 7);
    expect(part).toEqual(whole);
  });
});

describe('genesis block', () => {
  it('reproduces the real Bitcoin hash', () => expect(headerSeal(GENESIS)).toBe(GENESIS.hash));
  it('loses it when the nonce moves by one', () =>
    expect(headerSeal({ ...GENESIS, nonce: GENESIS.nonce + 1 })).not.toBe(GENESIS.hash));
});

describe('network', () => {
  it('keeps the version with more work behind it', () => {
    expect(race(0).accepted).toBe('none');
    expect(race(3).accepted).toBe('honest');
    expect(race(4).accepted).toBe('yours');
    expect(race(COMPUTERS).honest).toBe(0);
  });
});
