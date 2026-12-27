/**
 * A seal is a SHA-256 hash read as an 8 by 8 plate: 64 hex digits, 64 pins,
 * each pin as tall as its digit (0 to 15).
 */
export const PINS = 64;
export const PIN_MAX = 15;
export const FLAT = '0'.repeat(PINS);

export const pinHeights = (seal: string) => Array.from(seal, (digit) => parseInt(digit, 16));

/** The mould of a seal: every hole is as deep as the pin is tall. */
export const mouldHeights = (seal: string) => pinHeights(seal).map((h) => PIN_MAX - h);

export const changedPins = (a: string, b: string) => {
  let count = 0;
  for (let i = 0; i < PINS; i++) if (a[i] !== b[i]) count++;
  return count;
};

/**
 * How far a seal keeps its neighbour from closing, in pin steps.
 * Zero means the mould was made for this exact seal.
 */
export function blockedBy(seal: string, mouldOf: string): number {
  if (seal === mouldOf) return 0;
  const pins = pinHeights(seal);
  const expected = pinHeights(mouldOf);
  return Math.max(1, ...pins.map((h, i) => h - expected[i]!));
}

export function flatPins(seal: string): number {
  let count = 0;
  while (count < PINS && seal[count] === '0') count++;
  return count;
}
