import { useEffect, useMemo, useRef, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { blockSeal, buildChain } from '@/domain/chain';
import { Bench } from '@/ui/Bench';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ChainScene');

/** The story is a real chain: each entry is sealed over the one before it. */
function makeLinks(lang: Lang) {
  const events = copy[lang].history.events;
  return buildChain(events.map((e) => `${e.year} ${e.title}`)).map((b, i) => ({
    text: events[i]!.year,
    prev: b.prev,
    seal: blockSeal(b),
  }));
}

const LINKS: Record<Lang, ReturnType<typeof makeLinks>> = {
  es: makeLinks('es'),
  en: makeLinks('en'),
};

export default function HistoryLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].history;
  const [at, setAt] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const state = useMemo(() => ({ links: LINKS[lang], focus: at, window: 3.1, lift: true, display: true }), [at, lang]);
  const event = t.events[at]!;

  useEffect(() => {
    const box = list.current;
    const item = box?.children[at] as HTMLElement | undefined;
    if (box && item) box.scrollTo({ left: item.offsetLeft - box.clientWidth / 2 + item.clientWidth / 2 });
  }, [at]);

  return (
    <Bench id="t-historia" title={t.heading} intro={t.intro} layout="wide" className="history" stage={
      <Stage load={load} state={state} onPick={setAt} label={t.stageLabel(t.events.length, event.year, event.title)} failed={copy[lang].stage.failed} />}>
      <ol className="years" ref={list}>
        {t.events.map((e, i) => (
          <li key={e.year}><button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => setAt(i)}>{e.year}</button></li>
        ))}
      </ol>
      <div className="history__event">
        <div aria-live="polite">
          <h3>{event.title}</h3>
          <p>{event.text} <Cites ids={event.cite} lang={lang} /></p>
        </div>
        <div className="row">
          <button type="button" className="quiet" disabled={at === 0} onClick={() => setAt(at - 1)}>{t.prev}</button>
          <button type="button" className="press" disabled={at === t.events.length - 1} onClick={() => setAt(at + 1)}>{t.next}</button>
        </div>
      </div>
    </Bench>
  );
}
