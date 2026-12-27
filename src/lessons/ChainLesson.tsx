import { useMemo, useState } from 'react';
import { blockSeal, brokenLinks, buildChain, editBlock, remould } from '@/domain/chain';
import { Stage } from '@/ui/Stage';

const TEXTS = ['Ana paga 5 a Beto', 'Beto paga 2 a Caro', 'Caro paga 1 a Dani', 'Dani paga 1 a Ana'];
const ORIGINAL = buildChain(TEXTS);
const load = () => import('@/scene/scenes/ChainScene');

export default function ChainLesson() {
  const [chain, setChain] = useState(ORIGINAL);
  const [focus, setFocus] = useState(1);
  const broken = brokenLinks(chain);
  const edited = chain.some((b, i) => b.text !== TEXTS[i]);
  const rebuilt = chain.filter((b, i) => b.prev !== ORIGINAL[i]!.prev).length;
  const state = useMemo(() => ({
    links: chain.map((b) => ({ text: b.text || 'Vacío', prev: b.prev, seal: blockSeal(b) })),
    focus,
  }), [chain, focus]);

  const edit = (i: number, text: string) => {
    setChain(editBlock(chain, i, text));
    setFocus(Math.min(i + 1, chain.length - 1));
  };
  const fix = (i: number) => {
    setChain(remould(chain, i));
    setFocus(Math.min(i + 1, chain.length - 1));
  };

  const message = broken.length
    ? `El bloque ${broken[0]! + 1} ya no encaja: su molde copia el sello que el bloque ${broken[0]!} tenía antes.`
    : edited && rebuilt
      ? `La cadena vuelve a encajar, pero tuviste que rehacer ${rebuilt === 1 ? 'el bloque siguiente' : `los ${rebuilt} bloques siguientes`}. Quien tenga una copia de la original notará que los sellos son otros.`
      : edited
        ? 'Cambiaste el último bloque. Todavía no tiene otro encima, así que nada lo delata dentro de tu copia.'
        : 'Todo encaja. Cambia un pago y mira la unión de su derecha.';

  return (
    <div className="lesson lesson--chain">
      <Stage load={load} state={state} onPick={(i) => { setFocus(i); document.getElementById(`pago-${i}`)?.focus({ preventScroll: true }); }}
        label={`Cadena de cuatro bloques. ${message}`} />
      <p className="verdict" role="status" data-bad={broken.length > 0}>{message}</p>
      <ol className="chain-fields">
        {chain.map((block, i) => (
          <li key={i} data-broken={broken.includes(i)}>
            <label htmlFor={`pago-${i}`}>Bloque {i + 1}</label>
            <input id={`pago-${i}`} type="text" value={block.text} maxLength={40} autoComplete="off" spellCheck={false}
              onFocus={() => setFocus(Math.min(i + 1, chain.length - 1))} onChange={(e) => edit(i, e.target.value)} />
            {broken.includes(i) && <button type="button" className="press" onClick={() => fix(i)}>Rehacer el molde</button>}
          </li>
        ))}
      </ol>
      <button type="button" className="quiet" disabled={!edited && !rebuilt} onClick={() => setChain(ORIGINAL)}>Volver a la cadena original</button>
    </div>
  );
}
