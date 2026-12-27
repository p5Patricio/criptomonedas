export const COMPUTERS = 7;

export interface Race { yours: number; honest: number; accepted: 'none' | 'honest' | 'yours' }

/**
 * Both sides extend their own version for the same time. Each computer adds the same work,
 * so the version with more computers behind it ends up longer, and that is the one kept.
 */
export function race(yours: number): Race {
  const honest = COMPUTERS - yours;
  if (yours === 0) return { yours: 0, honest, accepted: 'none' };
  return { yours, honest, accepted: yours > honest ? 'yours' : 'honest' };
}

/** Order in which computers change sides: nearest to the reader first. */
export const CAPTURE = [0, 1, 6, 2, 5, 3, 4];
