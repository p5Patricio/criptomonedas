import { flatPins } from './seal';
import { sealOf } from './sha256';

export interface Attempt { nonce: number; seal: string; found: boolean }

/** Tries consecutive nonces, starting at `from`, until one works or `count` attempts are spent. */
export function mine(text: string, difficulty: number, from: number, count: number): Attempt {
  let nonce = from;
  let seal = '';
  for (let i = 0; i < count; i++, nonce++) {
    seal = sealOf(`${text}\n${nonce}`);
    if (flatPins(seal) >= difficulty) return { nonce, seal, found: true };
  }
  return { nonce: nonce - 1, seal, found: false };
}

export const expectedAttempts = (difficulty: number) => 16 ** difficulty;
