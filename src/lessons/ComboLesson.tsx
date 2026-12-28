import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { Cites } from '@/ui/Cites';
import { Bench, Notes } from '@/ui/Bench';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ComboScene');

export default function ComboLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].combo;
  const [chain, setChain] = useState(true);
  const [coin, setCoin] = useState(true);
  const state = useMemo(() => ({ chain, coin }), [chain, coin]);
  const result = t.results[chain ? (coin ? 'both' : 'chain') : coin ? 'coin' : 'none'];
  return (
    <Bench id="t-diferencia" title={t.heading} intro={t.intro} layout="side" stage={
      <Stage load={load} state={state} label={t.stageLabel(chain, coin, result.name)} failed={copy[lang].stage.failed} />}>
      <div className="switches">
        <label className="switch"><input type="checkbox" role="switch" checked={chain} onChange={(e) => setChain(e.target.checked)} /><span>{t.chainSwitch}</span></label>
        <label className="switch"><input type="checkbox" role="switch" checked={coin} onChange={(e) => setCoin(e.target.checked)} /><span>{t.coinSwitch}</span></label>
      </div>
      <div className="result" aria-live="polite">
        <h3>{result.name}</h3>
        <p>{result.text} <Cites ids={result.cite} lang={lang} /></p>
      </div>
      <Notes name="diferencia" items={t.notes} lang={lang} />
    </Bench>
  );
}
