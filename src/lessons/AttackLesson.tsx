import { useMemo, useState } from 'react';
import { CAPTURE, COMPUTERS, race } from '@/domain/network';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/NetworkScene');

export default function AttackLesson() {
  const [yours, setYours] = useState(2);
  const [running, setRunning] = useState(false);
  const result = race(yours);
  const state = useMemo(() => ({ mode: 'attack' as const, yours, running }), [yours, running]);

  const take = (n: number) => { setYours(n); setRunning(false); };
  const pick = (i: number) => {
    const rank = CAPTURE.indexOf(i);
    take(Math.max(1, rank < yours ? rank : rank + 1));
  };

  const message = !running
    ? `Controlas ${yours} de ${COMPUTERS} computadoras. Las oscuras son tuyas.`
    : result.accepted === 'honest'
      ? `Tu versión llegó a ${yours} ${yours === 1 ? 'bloque' : 'bloques'} y la otra a ${result.honest}. La red se queda con la más larga: tu trampa se descarta.`
      : result.honest
        ? `Tu versión llegó a ${yours} bloques y la otra a ${result.honest}. Todos adoptan la tuya y el pago desaparece. Esto es un ataque del 51 %.`
        : 'No queda nadie que te contradiga. Eso ya no es una red: es un banco, y el banco eres tú.';

  return (
    <div className="lesson lesson--side">
      <Stage load={load} state={state} onPick={pick} label={`Siete computadoras con su copia de la cadena. ${message}`} />
      <div className="panel">
        <h3 className="panel__title">Ahora haz trampa</h3>
        <p>Pagaste algo y quieres borrar ese pago. Para lograrlo necesitas que tu versión de la cadena crezca más rápido que la del resto.</p>
        <label htmlFor="tuyas">Computadoras bajo tu control: <strong>{yours}</strong></label>
        <input id="tuyas" type="range" min={1} max={COMPUTERS} value={yours} onChange={(e) => take(Number(e.target.value))} />
        <button type="button" className="press" onClick={() => setRunning(!running)}>{running ? 'Empezar de nuevo' : 'Borrar el pago'}</button>
        <p role="status" className="verdict" data-bad={running && result.accepted === 'yours'}>{message}</p>
        <p className="small">
          Aquí todas tienen la misma fuerza. En la red real no cuenta el número de computadoras, sino su poder de cálculo.
          Y ni con la mayoría podrías gastar el dinero de otra persona: te faltaría su firma.
        </p>
      </div>
    </div>
  );
}
