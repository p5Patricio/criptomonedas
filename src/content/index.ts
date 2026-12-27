import { en } from './en';
import { es, type Copy } from './es';
import type { Lang } from './lang';

export type { Copy };
export const copy: Record<Lang, Copy> = { es, en };
