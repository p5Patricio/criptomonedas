export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const SWITCHING_CLASS = 'theme-switching';
const WAVE_DURATION = 1100;
const WAVE_EASING = 'cubic-bezier(0.3, 0.1, 0.3, 1)';
const RIPPLE_MARGIN = 2.6;

const THEME_COLOR: Record<Theme, string> = {
  light: '#dbe1df',
  dark: '#1b2523',
};

interface ActiveTransition {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition(): void;
}

let activeTransition: ActiveTransition | null = null;

export function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage access can throw in private or restricted contexts.
  }
}

export function currentTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'light' || attr === 'dark') return attr;
  }
  const saved = savedTheme();
  if (saved) return saved;
  if (typeof matchMedia === 'function') {
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyTheme(theme: Theme, save = false) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  if (save) saveTheme(theme);
  document.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }));
}

/** Distance from (x, y) to the farthest corner of a w x h viewport. */
export function waveRadius(x: number, y: number, w: number, h: number): number {
  const dx = Math.max(Math.abs(x), Math.abs(w - x));
  const dy = Math.max(Math.abs(y), Math.abs(h - y));
  return Math.hypot(dx, dy);
}

function rippleWidth(root: HTMLElement): number {
  const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
  return Math.min(3.5 * rem, Math.max(1.2 * rem, window.innerWidth * 0.04));
}

export function toggleTheme(button?: HTMLElement | null) {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  const root = document.documentElement;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (activeTransition) {
    activeTransition.skipTransition();
    activeTransition = null;
  }

  if (reduced || typeof document.startViewTransition !== 'function') {
    root.classList.add(SWITCHING_CLASS);
    applyTheme(next, true);
    void root.offsetWidth;
    root.classList.remove(SWITCHING_CLASS);
    root.style.removeProperty('--wave-x');
    root.style.removeProperty('--wave-y');
    return;
  }

  const rect = button?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

  root.classList.add(SWITCHING_CLASS);
  root.style.setProperty('--wave-x', `${x}px`);
  root.style.setProperty('--wave-y', `${y}px`);

  const transition: ActiveTransition = document.startViewTransition(() => {
    applyTheme(next, true);
  });
  activeTransition = transition;

  let wave: Animation | null = null;
  transition.ready
    .then(() => {
      if (activeTransition !== transition) return;
      const end = waveRadius(x, y, window.innerWidth, window.innerHeight) + rippleWidth(root) * RIPPLE_MARGIN;
      wave = root.animate(
        { '--wave': ['0px', `${end}px`] },
        {
          duration: WAVE_DURATION,
          easing: WAVE_EASING,
          pseudoElement: '::view-transition-new(root)',
          fill: 'both',
        },
      );
    })
    .catch(() => undefined);

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      // It fills forwards, so it would stay alive after every change.
      wave?.cancel();
      if (activeTransition !== transition) return;
      activeTransition = null;
      root.classList.remove(SWITCHING_CLASS);
      root.style.removeProperty('--wave-x');
      root.style.removeProperty('--wave-y');
    });
}
