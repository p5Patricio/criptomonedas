import { useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import type { PaymentStep } from '@/scene/scenes/NetworkScene';
import { Cites } from '@/ui/Cites';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/NetworkScene');

export default function PaymentLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].payment;
  const [step, setStep] = useState(0);
  const state = useMemo(() => ({ mode: 'payment' as const, step: step as PaymentStep }), [step]);
  const current = t.steps[step]!;
  const last = step === t.steps.length - 1;
  return (
    <div className="bench__split">
      <Stage load={load} state={state} tags={[{ id: 'wallet', label: t.wallet }]} label={t.stageLabel(current.title, current.text)} failed={copy[lang].stage.failed} />
      <div className="bench__body">
        <h3>{t.heading}</h3>
        <ol className="steps">
          {t.steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>{s.title}</button>
              {i === step && <p>{s.text} <Cites ids={s.cite} lang={lang} /></p>}
            </li>
          ))}
        </ol>
        <p className="sr" role="status">{current.title}. {current.text}</p>
        <button type="button" className="press" onClick={() => setStep(last ? 0 : step + 1)}>{last ? t.repeat : t.next}</button>
      </div>
    </div>
  );
}
