import { useMemo, useState } from 'react';
import { GENESIS, headerSeal } from '@/domain/genesis';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/AnatomyScene');

const PARTS = [
  { name: 'Sello anterior', value: '64 ceros', text: 'El molde del bloque que va antes. Este es el primero de todos, así que no hay nada antes y sus 64 dígitos son cero.' },
  { name: 'Pagos', value: '4a5e1e4b…eda33b', text: 'Los pagos se sellan de dos en dos hasta que queda un solo sello: el árbol de Merkle. Así se comprueba un pago sin descargar todos. Aquí hay uno: 50 bitcoins para quien creó el bloque.' },
  { name: 'Hora', value: '3 ene 2009, 18:15:05 UTC', text: 'El momento aproximado en que se armó. La red usa estas horas para ajustar la dificultad y mantener un ritmo cercano a un bloque cada 10 minutos.' },
  { name: 'Dificultad', value: '1d00ffff', text: 'El tope que el sello no puede pasar. Entonces pedía 8 ceros al inicio. Hoy la red pide alrededor de 19.' },
  { name: 'Nonce', value: '2083236893', text: 'El número que se prueba una y otra vez hasta que el sello cumple. Este fue el que funcionó.' },
  { name: 'Sello propio', value: '00000000…8ce26f', text: 'El resultado de sellar todo lo anterior. No se guarda dentro del bloque: cualquiera lo vuelve a calcular, y el bloque siguiente lo lleva como molde.' },
];
const NONCE = 4, SEAL = 5;

export default function AnatomyLesson() {
  const [part, setPart] = useState(NONCE);
  const [nonce, setNonce] = useState(GENESIS.nonce);
  const seal = useMemo(() => headerSeal({ ...GENESIS, nonce }), [nonce]);
  const real = seal === GENESIS.hash;
  const state = useMemo(() => ({ part, seal, nonce }), [part, seal, nonce]);
  const current = PARTS[part]!;
  const value = part === NONCE ? String(nonce) : part === SEAL ? `${seal.slice(0, 8)}…${seal.slice(-6)}` : current.value;

  return (
    <div className="lesson lesson--anatomy">
      <Stage load={load} state={state} onPick={setPart}
        label={`Las seis piezas del primer bloque de Bitcoin, separadas. Destaca: ${current.name}.`} />
      <div className="parts" role="group" aria-label="Piezas del bloque">
        {PARTS.map((p, i) => (
          <button key={p.name} type="button" className="choice" aria-pressed={i === part} onClick={() => setPart(i)}>{p.name}</button>
        ))}
      </div>
      <div className="anatomy__detail">
        <div aria-live="polite">
          <h3>{current.name}</h3>
          <p className="value">{value}</p>
          <p>{current.text}</p>
        </div>
        <div className="anatomy__check">
          <h3>Compruébalo tú</h3>
          <p role="status">
            Tu navegador acaba de sellar los 80 bytes originales: las cinco primeras piezas y el número de versión.{' '}
            {real ? 'El resultado coincide con el que guarda la red desde 2009.' : 'Con ese nonce el sello es otro y la red lo rechazaría.'}
          </p>
          <p className="hash" data-bad={!real}>{seal}</p>
          <div className="row">
            <button type="button" className="press" onClick={() => { setNonce((n) => n + 1); if (part !== SEAL) setPart(NONCE); }}>Sumar 1 al nonce</button>
            <button type="button" className="quiet" disabled={real} onClick={() => setNonce(GENESIS.nonce)}>Volver al original</button>
          </div>
        </div>
      </div>
    </div>
  );
}
