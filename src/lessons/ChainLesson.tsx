import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { blockSeal, brokenLinks, buildChain, editBlock, remould } from '@/domain/chain';
import { Bench } from '@/ui/Bench';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ChainScene');
const ORIGINALS: Record<Lang, ReturnType<typeof buildChain>> = {
  es: buildChain(copy.es.chain.texts),
  en: buildChain(copy.en.chain.texts),
};

export default function ChainLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].chain;
  const original = ORIGINALS[lang];
  const [chain, setChain] = useState(original);
  const [focus, setFocus] = useState(1);
  const broken = brokenLinks(chain);
  const edited = chain.some((b, i) => b.text !== t.texts[i]);
  const rebuilt = chain.filter((b, i) => b.prev !== original[i]!.prev).length;
  const state = useMemo(() => ({
    links: chain.map((b) => ({ text: b.text || t.empty, prev: b.prev, seal: blockSeal(b) })),
    focus,
  }), [chain, focus, t.empty]);

  const edit = (i: number, text: string) => {
    setChain(editBlock(chain, i, text));
    setFocus(Math.min(i + 1, chain.length - 1));
  };
  const fix = (i: number) => {
    setChain(remould(chain, i));
    setFocus(Math.min(i + 1, chain.length - 1));
  };

  const message = broken.length
    ? t.broken(broken[0]! + 1, broken[0]!)
    : edited && rebuilt
      ? t.rebuilt(rebuilt)
      : edited
        ? t.editedLast
        : t.intact;

  return (
    <Bench id="t-cadena" title={t.heading} intro={t.intro} layout="wide" className="chain" stage={
      <Stage load={load} state={state} onPick={(i) => { setFocus(i); document.getElementById(`pago-${i}`)?.focus({ preventScroll: true }); }}
        label={t.stageLabel(message)} failed={copy[lang].stage.failed} />}>
      <p className="verdict" role="status" data-bad={broken.length > 0}>{message}</p>
      <button type="button" className="quiet" disabled={!edited && !rebuilt} onClick={() => setChain(original)}>{t.reset}</button>
      <ol className="chain-fields">
        {chain.map((block, i) => (
          <li key={i} data-broken={broken.includes(i)}>
            <label htmlFor={`pago-${i}`}>{t.blockLabel(i + 1)}</label>
            <input id={`pago-${i}`} type="text" value={block.text} maxLength={40} autoComplete="off" spellCheck={false}
              onFocus={() => setFocus(Math.min(i + 1, chain.length - 1))} onChange={(e) => edit(i, e.target.value)} />
            {broken.includes(i) && <button type="button" className="press" onClick={() => fix(i)}>{t.remould}</button>}
          </li>
        ))}
      </ol>
    </Bench>
  );
}
