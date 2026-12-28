import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { GENESIS, headerSeal } from '@/domain/genesis';
import { Bench } from '@/ui/Bench';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/AnatomyScene');
const NONCE = 4, SEAL = 5;

export default function AnatomyLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].anatomy;
  const [part, setPart] = useState(NONCE);
  const [nonce, setNonce] = useState(GENESIS.nonce);
  const seal = useMemo(() => headerSeal({ ...GENESIS, nonce }), [nonce]);
  const real = seal === GENESIS.hash;
  const state = useMemo(() => ({ part, seal, nonce }), [part, seal, nonce]);
  const current = t.parts[part]!;
  const value = part === NONCE ? String(nonce) : part === SEAL ? `${seal.slice(0, 8)}…${seal.slice(-6)}` : current.value;

  return (
    <Bench id="t-bloque" title={t.heading} intro={<>{t.intro} <Cites ids={t.cite} lang={lang} /></>} layout="wide" className="anatomy" stage={
      <Stage load={load} state={state} onPick={setPart} tags={t.parts.map((p, i) => ({ id: String(i), label: p.name, active: i === part, onClick: () => setPart(i) }))} label={t.stageLabel(current.name)} failed={copy[lang].stage.failed} />}>
      <div className="parts" role="group" aria-label={t.groupLabel}>
        {t.parts.map((p, i) => (
          <button key={p.name} type="button" className="choice" aria-pressed={i === part} onClick={() => setPart(i)}>{p.name}</button>
        ))}
      </div>
        <div className="anatomy__part" aria-live="polite">
          <h3>{current.name}</h3>
          <p className="value">{value}</p>
          <p>{current.text}</p>
        </div>
        <div className="anatomy__check">
          <h3>{t.checkHeading}</h3>
          <p role="status">
            {t.checkIntro}{' '}
            {real ? t.checkValid : t.checkInvalid}
          </p>
          <p className="hash" data-bad={!real}>{seal}</p>
          <div className="row">
            <button type="button" className="press" onClick={() => { setNonce((n) => n + 1); if (part !== SEAL) setPart(NONCE); }}>{t.addOne}</button>
            <button type="button" className="quiet" disabled={real} onClick={() => setNonce(GENESIS.nonce)}>{t.reset}</button>
          </div>
        </div>
    </Bench>
  );
}
