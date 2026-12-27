import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/PortraitScene');

export default function SatoshiLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].satoshi;
  const [at, setAt] = useState(0);
  const clue = t.clues[at]!;
  const state = useMemo(() => ({ relief: clue.relief, date: t.date }), [clue, t.date]);
  return (
    <div className="lesson lesson--satoshi">
      <Stage load={load} state={state} turnable={false} label={t.stageLabel(clue.name)} failed={copy[lang].stage.failed} />
      <div className="clues">
        <div className="clues__list" role="group" aria-label={t.groupLabel}>
          {t.clues.map((c, i) => (
            <button key={c.relief} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{c.name}</button>
          ))}
        </div>
        <p aria-live="polite">{clue.text} <Cites ids={clue.cite} lang={lang} /></p>
      </div>
    </div>
  );
}
