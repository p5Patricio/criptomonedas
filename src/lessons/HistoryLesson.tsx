import { useEffect, useMemo, useRef, useState } from 'react';
import { HISTORY } from '@/content/history';
import { blockSeal, buildChain } from '@/domain/chain';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ChainScene');
/** The story is a real chain: each entry is sealed over the one before it. */
const LINKS = buildChain(HISTORY.map((e) => `${e.year} ${e.title}`)).map((b, i) => ({ text: HISTORY[i]!.year, prev: b.prev, seal: blockSeal(b) }));

export default function HistoryLesson() {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const state = useMemo(() => ({ links: LINKS, focus: at, window: 3.1, lift: true, display: true }), [at]);
  const event = HISTORY[at]!;

  useEffect(() => {
    const box = list.current;
    const item = box?.children[at] as HTMLElement | undefined;
    if (box && item) box.scrollTo({ left: item.offsetLeft - box.clientWidth / 2 + item.clientWidth / 2 });
  }, [at]);

  return (
    <div className="lesson lesson--history">
      <Stage load={load} state={state} onPick={setAt} label={`Cadena de ${HISTORY.length} bloques, uno por momento. Destaca ${event.year}: ${event.title}.`} />
      <ol className="years" ref={list}>
        {HISTORY.map((e, i) => (
          <li key={e.year}><button type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{e.year}</button></li>
        ))}
      </ol>
      <div className="history__event">
        <div aria-live="polite">
          <h3>{event.title}</h3>
          <p>{event.text}</p>
        </div>
        <div className="row">
          <button type="button" className="quiet" disabled={at === 0} onClick={() => setAt(at - 1)}>Anterior</button>
          <button type="button" className="press" disabled={at === HISTORY.length - 1} onClick={() => setAt(at + 1)}>Siguiente</button>
        </div>
      </div>
    </div>
  );
}
