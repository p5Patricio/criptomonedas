import type { ReactNode } from 'react';
import { Cites } from './Cites';
import type { Lang } from '@/content/lang';

interface Props {
  /** Id of the heading, which names the chapter. */
  id: string;
  title: string;
  intro: ReactNode;
  /** `side` docks the information next to the scene; `wide` runs it below a long scene. */
  layout: 'side' | 'wide';
  stage?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** One frame per chapter: the scene, its explanation and its controls share it. */
export function Bench({ id, title, intro, layout, stage, className = '', children }: Props) {
  return (
    <div className={`bench bench--${layout} ${className}`}>
      <header className="bench__head">
        <h2 id={id}>{title}</h2>
        <p>{intro}</p>
      </header>
      {stage}
      <div className="bench__body">{children}</div>
    </div>
  );
}

interface Note { title: string; text: string; cite?: string[] }

/** Further reading, folded. Opening one closes the others. */
export function Notes({ name, items, lang }: { name: string; items: Note[]; lang: Lang }) {
  return (
    <div className="notes">
      {items.map((n) => (
        <details key={n.title} name={name}>
          <summary>{n.title}</summary>
          <p>{n.text} {n.cite && <Cites ids={n.cite} lang={lang} />}</p>
        </details>
      ))}
    </div>
  );
}
