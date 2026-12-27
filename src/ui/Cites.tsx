import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { SOURCES, sourceNumber } from '@/content/sources';

interface Props {
  ids?: readonly string[];
  lang: Lang;
}

const byId = new Map(SOURCES.map((s) => [s.id, s]));

export function Cites({ ids, lang }: Props) {
  if (!ids?.length) return null;
  const label = copy[lang].sources.citeLabel;
  return (
    <span className="cites">
      {ids.map((id) => {
        const n = sourceNumber(id);
        const title = byId.get(id)!.title;
        return (
          <a key={id} href={`#fuente-${id}`} aria-label={label(n, title)}>
            {n}
          </a>
        );
      })}
    </span>
  );
}
