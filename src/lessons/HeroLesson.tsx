import { useMemo, useState } from 'react';
import { changedPins } from '@/domain/seal';
import { sealOf } from '@/domain/sha256';
import { Stage } from '@/ui/Stage';

const START = 'Ana le paga 5 a Beto';
const load = () => import('@/scene/scenes/SealScene');

export default function HeroLesson() {
  const [text, setText] = useState(START);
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
        <h1 id="titulo">Nadie al mando</h1>
        <p className="lead">
          Una criptomoneda es una lista de pagos que miles de computadoras guardan igual, sin un banco que la dirija.
          Se sostiene gracias a esta pieza: un sello, llamado hash, que cambia entero si tocas una sola letra.
        </p>
      </div>
      <Stage load={load} state={state} className="hero__stage"
        label={`Bloque con un sello de 64 clavijas. Cada clavija es tan alta como su dígito. Sello actual: ${seal}.`} />
      <div className="hero__try">
        <label htmlFor="hero-text">Cambia una letra</label>
        <input id="hero-text" type="text" value={text} maxLength={80} autoComplete="off" spellCheck={false} onChange={(e) => write(e.target.value)} />
        <p aria-live="polite" className="hero__count">
          {changed === null
            ? 'Cada clavija mide lo que dice su dígito. Van del 0 al 9 y siguen con letras: a vale 10 y f vale 15. Es el sistema hexadecimal.'
            : `Se movieron ${changed} de 64 clavijas.`}
        </p>
        <p className="small">Arrastra las escenas para girarlas. Doble clic para volver a su sitio.</p>
      </div>
    </section>
  );
}
