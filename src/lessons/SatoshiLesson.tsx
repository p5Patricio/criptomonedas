import { useMemo, useState } from 'react';
import type { Relief } from '@/scene/scenes/PortraitScene';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/PortraitScene');

const CLUES: { relief: Relief; name: string; text: string }[] = [
  { relief: 'figure', name: 'El nombre', text: 'Satoshi Nakamoto decía ser un hombre japonés nacido en 1975. Escribía en un inglés impecable y nunca mostró una foto ni usó la voz. Pudo ser una persona o un grupo.' },
  { relief: 'headline', name: 'El titular', text: 'Dentro del primer bloque dejó una frase: la portada de The Times del 3 de enero de 2009, sobre un segundo rescate a los bancos. Prueba la fecha. Muchos la leen también como una declaración.' },
  { relief: 'spelling', name: 'La ortografía', text: 'Escribía “colour” y “grey”, a la británica, y usaba expresiones como “bloody hard”. En otros textos aparecen formas estadounidenses. Puede ser costumbre, descuido o disfraz.' },
  { relief: 'hours', name: 'El horario', text: 'Un programador graficó sus más de 500 mensajes en el foro. Casi no hay entre las 5 y las 11 de la mañana, hora de Greenwich: la madrugada de América. El relieve es un esquema, no los datos exactos.' },
  { relief: 'coins', name: 'La fortuna', text: 'Un patrón en los primeros bloques sugiere que una sola máquina minó cerca de 1.1 millones de bitcoins: uno de cada 19 que existirán. Casi ninguno se ha movido. Que fuera la de Satoshi es una inferencia muy aceptada, no un hecho probado.' },
  { relief: 'silence', name: 'El silencio', text: 'Su último mensaje público es de diciembre de 2010. En abril de 2011 escribió a un colaborador que se dedicaba ya a otras cosas. Desde entonces no hay ninguna señal que se haya podido comprobar.' },
];

export default function SatoshiLesson() {
  const [at, setAt] = useState(0);
  const clue = CLUES[at]!;
  const state = useMemo(() => ({ relief: clue.relief }), [clue]);
  return (
    <div className="lesson lesson--satoshi">
      <Stage load={load} state={state} turnable={false} label={`Muro de 2240 clavijas que forma un relieve. Pista: ${clue.name}.`} />
      <div className="clues">
        <div className="clues__list" role="group" aria-label="Pistas sobre Satoshi">
          {CLUES.map((c, i) => (
            <button key={c.relief} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{c.name}</button>
          ))}
        </div>
        <p aria-live="polite">{clue.text}</p>
      </div>
    </div>
  );
}
