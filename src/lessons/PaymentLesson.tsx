import { useMemo, useState } from 'react';
import type { PaymentStep } from '@/scene/scenes/NetworkScene';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/NetworkScene');

const STEPS = [
  { title: 'Ana firma', text: 'Su cartera no guarda monedas: guarda su clave privada. Con ella firma “Ana le paga 5 a Beto” y el pago queda listo para salir.' },
  { title: 'El pago se difunde', text: 'La cartera se lo envía a una computadora, esa a sus vecinas y ellas a las suyas. Cada una revisa la firma y que Ana no haya gastado antes ese dinero.' },
  { title: 'Espera turno', text: 'El pago queda en una fila junto a los de otras personas. Quienes minan eligen primero los que ofrecen mejor comisión.' },
  { title: 'Alguien gana', text: 'Una computadora encuentra un sello válido y agrega el bloque con el pago. A cambio recibe bitcoins nuevos y las comisiones.' },
  { title: 'Todos copian', text: 'Las demás comprueban el sello en un instante y suman el bloque a su copia. Cada bloque que llega encima hace más caro deshacer el pago. Con seis se considera firme.' },
];

export default function PaymentLesson() {
  const [step, setStep] = useState(0);
  const state = useMemo(() => ({ mode: 'payment' as const, step: step as PaymentStep }), [step]);
  const current = STEPS[step]!;
  const last = step === STEPS.length - 1;
  return (
    <div className="lesson lesson--side lesson--flip">
      <Stage load={load} state={state} label={`Siete computadoras conectadas entre sí, cada una con su copia de la cadena. ${current.title}: ${current.text}`} />
      <div className="panel">
        <h3 className="panel__title">Sigue un pago</h3>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>{s.title}</button>
              {i === step && <p>{s.text}</p>}
            </li>
          ))}
        </ol>
        <p className="sr" role="status">{current.title}. {current.text}</p>
        <button type="button" className="press" onClick={() => setStep(last ? 0 : step + 1)}>{last ? 'Repetir el pago' : 'Siguiente paso'}</button>
      </div>
    </div>
  );
}
