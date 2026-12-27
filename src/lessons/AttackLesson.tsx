import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { CAPTURE, COMPUTERS, race } from '@/domain/network';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/NetworkScene');

export default function AttackLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].attack;
  const [yours, setYours] = useState(2);
  const [running, setRunning] = useState(false);
  const result = race(yours);
  const state = useMemo(() => ({ mode: 'attack' as const, yours, running }), [yours, running]);

  const take = (n: number) => { setYours(n); setRunning(false); };
  const pick = (i: number) => {
    const rank = CAPTURE.indexOf(i);
    take(Math.max(1, rank < yours ? rank : rank + 1));
  };

  const message = !running
    ? t.idle(yours, COMPUTERS)
    : result.accepted === 'honest'
      ? t.honestWins(yours, result.honest)
      : result.honest
        ? t.yoursWins(yours, result.honest)
        : t.allYours;

  return (
    <div className="lesson lesson--side">
      <Stage load={load} state={state} onPick={pick} label={t.stageLabel(message)} failed={copy[lang].stage.failed} />
      <div className="panel">
        <h3 className="panel__title">{t.heading}</h3>
        <p>{t.intro}</p>
        <label htmlFor="tuyas">{t.sliderLabel} <strong>{yours}</strong></label>
        <input id="tuyas" type="range" min={1} max={COMPUTERS} value={yours} onChange={(e) => take(Number(e.target.value))} />
        <button type="button" className="press" onClick={() => setRunning(!running)}>{running ? t.restart : t.run}</button>
        <p role="status" className="verdict" data-bad={running && result.accepted === 'yours'}>{message}</p>
        <p className="small">{t.note}</p>
      </div>
    </div>
  );
}
