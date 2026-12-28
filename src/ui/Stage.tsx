import { useEffect, useRef, useState } from 'react';
import type { SceneModel, Stage as StageCore } from '@/scene/engine';

/** A caption that follows a part of the scene. With `onClick` it is a button. */
export interface Tag { id: string; label: string; active?: boolean; onClick?: () => void }

interface Props<S> {
  /** Loads the scene code on demand, so three.js never blocks the text. */
  load: () => Promise<{ default: new () => SceneModel<S> }>;
  state: S;
  /** What the scene shows right now, for people who cannot see it. */
  label: string;
  /** Fallback shown when WebGL cannot start. */
  failed: string;
  className?: string;
  onPick?: (id: number) => void;
  turnable?: boolean;
  tags?: Tag[];
}

export function Stage<S>({ load, state, label, failed, className = '', onPick, turnable = true, tags }: Props<S>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<StageCore<S> | null>(null);
  const tagNodes = useRef(new Map<string, HTMLElement>());
  const latest = useRef({ state, onPick });
  latest.current = { state, onPick };
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const [{ Stage: Core, canUseWebGL }, { default: Model }, { fontsReady }] = await Promise.all([
          import('@/scene/engine'), load(), import('@/scene/parts'),
        ]);
        await fontsReady();
        if (gone || !canvas.current) return;
        if (!canUseWebGL()) return setStatus('failed');
        const model = new Model();
        if (latest.current.onPick) model.onPick = (id) => latest.current.onPick?.(id);
        stage.current = new Core(canvas.current, model, turnable);
        stage.current.tags = tagNodes.current;
        model.set(latest.current.state, true);
        setStatus('ready');
      } catch (error) {
        console.error(error);
        if (!gone) setStatus('failed');
      }
    })();
    return () => {
      gone = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  // The status is here too, so captions get placed as soon as they exist.
  useEffect(() => stage.current?.set(state), [state, status]);

  const hold = (id: string) => (node: HTMLElement | null) => {
    if (node) tagNodes.current.set(id, node);
    else tagNodes.current.delete(id);
  };

  return (
    <div className={`stage ${className}`} data-status={status} >
      <canvas ref={canvas} role={status === 'failed' ? undefined : 'img'} aria-label={status === 'failed' ? undefined : label} />
      {status === 'ready' && tags?.map((t) => (t.onClick
        ? <button key={t.id} ref={hold(t.id)} type="button" className="tag" aria-pressed={!!t.active} onClick={t.onClick}>{t.label}</button>
        : <span key={t.id} ref={hold(t.id)} className="tag" aria-hidden="true">{t.label}</span>))}
      {status === 'failed' && (
        <p className="stage__failed">{failed}</p>
      )}
    </div>
  );
}
