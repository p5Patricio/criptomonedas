import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ForkScene');

export default function ForkLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].fork;
  const [at, setAt] = useState(0);
  const current = t.outcomes[at]!;
  const state = useMemo(() => ({ outcome: current.outcome }), [current]);
  return (
    <div className="lesson lesson--fork">
      <Stage load={load} state={state} label={t.stageLabel(current.choice, current.text)} failed={copy[lang].stage.failed} />
      <div className="rules">
        <div className="parts" role="group" aria-label={t.groupLabel}>
          {t.outcomes.map((o, i) => <button key={o.outcome} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{o.choice}</button>)}
        </div>
        <div aria-live="polite">
          <h3>{current.name}</h3>
          <p>{current.text} <Cites ids={current.cite} lang={lang} /></p>
        </div>
      </div>
    </div>
  );
}
