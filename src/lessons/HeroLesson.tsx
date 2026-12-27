import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { changedPins } from '@/domain/seal';
import { sealOf } from '@/domain/sha256';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/SealScene');

export default function HeroLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].hero;
  const [text, setText] = useState(t.start);
  const [changed, setChanged] = useState<number | null>(null);
  const seal = useMemo(() => sealOf(text), [text]);
  const state = useMemo(() => ({ seal }), [seal]);

  function write(next: string) {
    setChanged(changedPins(sealOf(next), seal));
    setText(next);
  }

  return (
    <section className="hero" aria-labelledby="titulo">
      <div className="hero__text">
        <h1 id="titulo">{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </div>
      <Stage load={load} state={state} className="hero__stage" label={t.stageLabel(seal)} failed={copy[lang].stage.failed} />
      <div className="hero__try">
        <label htmlFor="hero-text">{t.inputLabel}</label>
        <input id="hero-text" type="text" value={text} maxLength={80} autoComplete="off" spellCheck={false} onChange={(e) => write(e.target.value)} />
        <p aria-live="polite" className="hero__count">
          {changed === null ? t.initialCount : t.moved(changed)}
        </p>
        <p className="small">{t.hint}</p>
      </div>
    </section>
  );
}
