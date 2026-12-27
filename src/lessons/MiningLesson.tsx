import { useEffect, useMemo, useRef, useState } from 'react';
import { expectedAttempts, mine } from '@/domain/mining';
import { flatPins } from '@/domain/seal';
import { sealOf } from '@/domain/sha256';
import { Stage } from '@/ui/Stage';

const TEXT = 'Ana paga 5 a Beto';
const load = () => import('@/scene/scenes/SealScene');
const number = new Intl.NumberFormat('es-MX');
/** Attempts per second: slow enough to watch when it is easy, fast when it is hard. */
const PACE = [0, 9, 90, 1500, 24_000, 200_000];

export default function MiningLesson() {
  const [difficulty, setDifficulty] = useState(2);
  const [run, setRun] = useState<{ seal: string; nonce: number; tries: number; status: 'idle' | 'searching' | 'found' }>(
    { seal: sealOf(`${TEXT}\n0`), nonce: 0, tries: 0, status: 'idle' });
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
        last = mine(TEXT, difficulty, origin.current + tries, batch);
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
  const goal = difficulty === 1 ? 'la primera clavija' : `las primeras ${difficulty} clavijas`;

  return (
    <div className="lesson lesson--side">
      <Stage load={load} state={state}
        label={`Sello del bloque con ${flatPins(seal)} clavijas planas al inicio. Se necesitan ${difficulty}.`} />
      <div className="panel">
        <p>
          Regla: el bloque solo entra si su sello empieza con {goal} a ras. No se puede calcular qué número lo logra.
          Hay que probar uno, mirar el sello y volver a probar.
        </p>
        <p className="attempt"><span>{TEXT}</span> <strong>{nonce}</strong></p>
        <p className="small">El número en naranja es el nonce: lo único que cambia. Las clavijas verdes todavía no cumplen; las blancas, sí.</p>
        <label htmlFor="dificultad">Clavijas que deben quedar a ras: <strong>{difficulty}</strong></label>
        <input id="dificultad" type="range" min={1} max={5} value={difficulty} onChange={(e) => choose(Number(e.target.value))} />
        <p className="small">En promedio, {number.format(expectedAttempts(difficulty))} intentos. Cada clavija más multiplica el trabajo por 16.</p>
        <button type="button" className="press" onClick={searching ? stop : start}>
          {searching ? 'Detener' : status === 'found' ? 'Buscar otro sello' : 'Buscar un sello válido'}
        </button>
        <p className="tally"><strong>{number.format(tries)}</strong> {tries === 1 ? 'intento' : 'intentos'}</p>
        <p role="status" className="tally__note">
          {status === 'found' && `Encontrado en ${number.format(tries)} ${tries === 1 ? 'intento' : 'intentos'}. Comprobarlo, en cambio, toma un solo intento: esa diferencia protege la cadena.`}
          {searching && 'Probando números…'}
        </p>
      </div>
    </div>
  );
}
