import { useEffect, useMemo, useRef, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { expectedAttempts, mine } from '@/domain/mining';
import { flatPins } from '@/domain/seal';
import { sealOf } from '@/domain/sha256';
import { Bench, Notes } from '@/ui/Bench';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/SealScene');
const NUMBER: Record<Lang, Intl.NumberFormat> = {
  es: new Intl.NumberFormat('es-MX'),
  en: new Intl.NumberFormat('en-US'),
};
/** Attempts per second: slow enough to watch when it is easy, fast when it is hard. */
const PACE = [0, 9, 90, 1500, 24_000, 200_000];

export default function MiningLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].mining;
  const number = NUMBER[lang];
  const text = t.text;
  const [difficulty, setDifficulty] = useState(2);
  const [run, setRun] = useState<{ seal: string; nonce: number; tries: number; status: 'idle' | 'searching' | 'found' }>(
    () => ({ seal: sealOf(`${text}\n0`), nonce: 0, tries: 0, status: 'idle' }));
  const frame = useRef(0);
  /** Each search starts somewhere new, so repeating it never gives the same answer. */
  const origin = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function stop() {
    cancelAnimationFrame(frame.current);
    setRun((r) => ({ ...r, status: r.status === 'searching' ? 'idle' : r.status }));
  }

  function start() {
    cancelAnimationFrame(frame.current);
    origin.current = Math.floor(Math.random() * 1e9);
    let tries = 0;
    let owed = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let before = performance.now();
    const work = () => {
      const now = performance.now();
      const until = now + 10;
      owed += PACE[difficulty]! * Math.min(0.1, (now - before) / 1000);
      before = now;
      let last = null;
      while (owed >= 1 && performance.now() < until) {
        const batch = Math.min(100, Math.floor(owed));
        last = mine(text, difficulty, origin.current + tries, batch);
        tries = last.nonce - origin.current + 1;
        owed -= batch;
        if (last.found) break;
      }
      owed = Math.min(owed, 3000);
      if (last?.found) return setRun({ seal: last.seal, nonce: last.nonce, tries, status: 'found' });
      if (last) {
        const { seal, nonce } = last;
        setRun((r) => ({ seal: calm ? r.seal : seal, nonce, tries, status: 'searching' }));
      }
      frame.current = requestAnimationFrame(work);
    };
    setRun((r) => ({ ...r, tries: 0, status: 'searching' }));
    frame.current = requestAnimationFrame(work);
  }

  function choose(next: number) {
    cancelAnimationFrame(frame.current);
    setDifficulty(next);
    setRun((r) => ({ ...r, tries: 0, status: 'idle' }));
  }

  const { seal, nonce, tries, status } = run;
  const searching = status === 'searching';
  const state = useMemo(() => ({ seal, required: difficulty, searching }), [seal, difficulty, searching]);

  return (
    <Bench id="t-mineria" title={t.heading} intro={t.intro} layout="side" stage={
      <Stage load={load} state={state} label={t.stageLabel(flatPins(seal), difficulty)} failed={copy[lang].stage.failed} />}>
        <p className="small">{t.rule(difficulty)}</p>
        <label htmlFor="dificultad">{t.difficultyLabel} <strong>{difficulty}</strong></label>
        <input id="dificultad" type="range" min={1} max={5} value={difficulty} onChange={(e) => choose(Number(e.target.value))} />
        <p className="small">{t.average(number.format(expectedAttempts(difficulty)))}</p>
        <div className="row">
          <button type="button" className="press" onClick={searching ? stop : start}>
            {searching ? t.stop : status === 'found' ? t.again : t.start}
          </button>
          <p className="tally"><strong>{number.format(tries)}</strong> {t.triesUnit(tries)}</p>
        </div>
        <div className="readout">
          <p className="attempt"><span>{text}</span> <strong>{nonce}</strong></p>
          <p className="small">{t.nonceHint}</p>
        </div>
        <p role="status" className="tally__note">
          {status === 'found' && t.found(tries, number.format(tries))}
          {searching && t.searching}
        </p>
        <Notes name="mineria" items={t.notes} lang={lang} />
    </Bench>
  );
}
