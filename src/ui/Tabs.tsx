import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface Tab { id: string; label: string; content: ReactNode }

/** Every panel stays in the page, so nothing you changed is lost when you come back to it. */
export function Tabs({ label, tabs, className = '' }: { label: string; tabs: Tab[]; className?: string }) {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const to = (next + tabs.length) % tabs.length;
    setAt(to);
    (list.current?.children[to] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className={`tabs ${className}`}>
      <div className="tabs__list" role="tablist" aria-label={label} ref={list} onKeyDown={move}>
        {tabs.map((t, i) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>{t.label}</button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={i !== at} className="tabs__panel">{t.content}</div>
      ))}
    </div>
  );
}
