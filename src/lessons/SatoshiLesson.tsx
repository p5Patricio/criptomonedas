import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { Bench, Notes } from '@/ui/Bench';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';
import { Tabs } from '@/ui/Tabs';

const load = () => import('@/scene/scenes/PortraitScene');

export default function SatoshiLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].satoshi;
  const suspects = copy[lang].suspects;
  const [at, setAt] = useState(0);
  const clue = t.clues[at]!;
  const state = useMemo(() => ({ relief: clue.relief, date: t.date }), [clue, t.date]);
  const clues = (
    <>
      <div className="segments segments--grid" role="group" aria-label={t.groupLabel}>
        {t.clues.map((c, i) => (
          <button key={c.relief} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{c.name}</button>
        ))}
      </div>
      <p className="clue" aria-live="polite">{clue.text} <Cites ids={clue.cite} lang={lang} /></p>
    </>
  );
  const people = (
    <>
      <p className="small">{suspects.intro}</p>
      <Notes name="senalados" items={suspects.items.map((s) => ({ title: s.name, text: s.text, cite: s.cite }))} lang={lang} />
    </>
  );
  return (
    <Bench id="t-satoshi" title={t.heading} intro={t.intro} layout="side" className="satoshi" stage={
      <Stage load={load} state={state} turnable={false} label={t.stageLabel(clue.name)} failed={copy[lang].stage.failed} />}>
      <Tabs label={t.heading} tabs={[
        { id: 'pistas', label: t.tab, content: clues },
        { id: 'senalados', label: suspects.heading, content: people },
      ]} />
    </Bench>
  );
}
