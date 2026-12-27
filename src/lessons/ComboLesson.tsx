import { useMemo, useState } from 'react';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ComboScene');

const RESULTS = {
  both: { name: 'Bitcoin', text: 'La moneda necesita la cadena para saber quién tiene qué. La cadena necesita la moneda para premiar a quien la cuida. Por eso nacieron juntas y por eso se confunden.' },
  chain: { name: 'Hyperledger Fabric', text: 'Una cadena sin moneda. Varias empresas comparten un registro que ninguna puede alterar a solas, por ejemplo para rastrear alimentos. Como ya se conocen, no hace falta premiar a nadie.' },
  coin: { name: 'eCash, de DigiCash', text: 'Dinero digital protegido con criptografía, en los años noventa y sin cadena. Una empresa llevaba la cuenta. Cuando quebró, en 1998, el sistema se fue con ella.' },
  none: { name: 'Tu banco de siempre', text: 'Tu saldo es un número en la base de datos de una empresa. Es rápido y puede corregir errores, pero dependes de que esa empresa responda.' },
};

export default function ComboLesson() {
  const [chain, setChain] = useState(true);
  const [coin, setCoin] = useState(true);
  const state = useMemo(() => ({ chain, coin }), [chain, coin]);
  const result = RESULTS[chain ? (coin ? 'both' : 'chain') : coin ? 'coin' : 'none'];
  return (
    <div className="lesson lesson--combo">
      <Stage load={load} state={state}
        label={`${chain ? 'Una cadena de bloques' : 'Un archivero central'} ${coin ? 'con monedas' : 'con documentos'}. Ejemplo: ${result.name}.`} />
      <div className="switches">
        <label className="switch"><input type="checkbox" role="switch" checked={chain} onChange={(e) => setChain(e.target.checked)} /><span>Blockchain</span></label>
        <label className="switch"><input type="checkbox" role="switch" checked={coin} onChange={(e) => setCoin(e.target.checked)} /><span>Moneda</span></label>
      </div>
      <div className="combo__result" aria-live="polite">
        <h3>{result.name}</h3>
        <p>{result.text}</p>
      </div>
    </div>
  );
}
