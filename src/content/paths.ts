import type { Lang } from './lang';

function base(): string {
  const raw = import.meta.env.BASE_URL ?? '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

/** Public file under the configured base path. */
export function asset(path: string): string {
  return `${base()}${path.replace(/^\/+/, '')}`;
}

/** Landing URL for a language, always ending in a slash. */
export function home(lang: Lang): string {
  return lang === 'es' ? base() : `${base()}${lang}/`;
}
