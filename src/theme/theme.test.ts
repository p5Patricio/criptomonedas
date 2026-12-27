import { describe, expect, it } from 'vitest';
import { waveRadius } from './theme';

describe('waveRadius', () => {
  it('returns the full diagonal from any corner', () => {
    expect(waveRadius(0, 0, 300, 400)).toBeCloseTo(500);
    expect(waveRadius(300, 0, 300, 400)).toBeCloseTo(500);
    expect(waveRadius(0, 400, 300, 400)).toBeCloseTo(500);
    expect(waveRadius(300, 400, 300, 400)).toBeCloseTo(500);
  });

  it('returns half the diagonal from the centre', () => {
    expect(waveRadius(150, 200, 300, 400)).toBeCloseTo(250);
  });

  it('reaches the farthest corner from a point near an edge', () => {
    expect(waveRadius(1160, 30, 1200, 800)).toBeCloseTo(Math.hypot(1160, 770));
    expect(waveRadius(20, 400, 1000, 800)).toBeCloseTo(Math.hypot(980, 400));
  });
});
