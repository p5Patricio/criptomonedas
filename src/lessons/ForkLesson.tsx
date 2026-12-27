import { useMemo, useState } from 'react';
import type { ForkState } from '@/scene/scenes/ForkScene';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ForkScene');

const OUTCOMES: { outcome: ForkState['outcome']; choice: string; name: string; text: string }[] = [
  { outcome: 'adopted', choice: 'Todos aceptan', name: 'Taproot, 2021', text: 'La red adoptó nuevas reglas para firmas más privadas y ligeras. La cadena siguió siendo una sola.' },
  { outcome: 'split', choice: 'Una parte acepta', name: 'Bitcoin Cash, 2017', text: 'Un grupo quería bloques más grandes y otro no. La cadena se partió en dos, con el mismo pasado y dos monedas distintas. Eso es una bifurcación.' },
  { outcome: 'rejected', choice: 'No hay acuerdo', name: 'SegWit2x, 2017', text: 'Lo apoyaban grandes empresas del sector, pero no logró consenso entre los usuarios. Se canceló días antes de activarse.' },
];

export default function ForkLesson() {
  const [at, setAt] = useState(0);
  const current = OUTCOMES[at]!;
  const state = useMemo(() => ({ outcome: current.outcome }), [current]);
  return (
    <div className="lesson lesson--fork">
      <Stage load={load} state={state} label={`Una cadena de bloques recibe una regla nueva, en naranja. ${current.choice}: ${current.text}`} />
      <div className="rules">
        <div className="parts" role="group" aria-label="Qué pasa con la regla nueva">
          {OUTCOMES.map((o, i) => <button key={o.outcome} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{o.choice}</button>)}
        </div>
        <div aria-live="polite"><h3>{current.name}</h3><p>{current.text}</p></div>
      </div>
    </div>
  );
}
