import { fromHex, sha256, toHex } from './sha256';

/** The first Bitcoin block, 3 January 2009. Values as any Bitcoin node reports them. */
export const GENESIS = {
  version: 1,
  prev: '0'.repeat(64),
  merkleRoot: '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b',
  time: 1231006505,
  bits: 0x1d00ffff,
  nonce: 2083236893,
  hash: '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f',
};

const reversed = (bytes: Uint8Array) => bytes.slice().reverse();

/** Hashes the 80-byte header twice, as Bitcoin does, and shows it in the usual reversed order. */
export function headerSeal(header: Omit<typeof GENESIS, 'hash'>): string {
  const bytes = new Uint8Array(80);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, header.version, true);
  bytes.set(reversed(fromHex(header.prev)), 4);
  bytes.set(reversed(fromHex(header.merkleRoot)), 36);
  view.setUint32(68, header.time, true);
  view.setUint32(72, header.bits, true);
  view.setUint32(76, header.nonce, true);
  return toHex(reversed(sha256(sha256(bytes))));
}
