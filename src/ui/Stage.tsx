import { useEffect, useRef, useState } from 'react';
import type { SceneModel, Stage as StageCore } from '@/scene/engine';

interface Props<S> {
  /** Loads the scene code on demand, so three.js never blocks the text. */
  load: () => Promise<{ default: new () => SceneModel<S> }>;
  state: S;
  /** What the scene shows right now, for people who cannot see it. */
  label: string;
  className?: string;
  onPick?: (id: number) => void;
  turnable?: boolean;
}

export function Stage<S>({ load, state, label, className = '', onPick, turnable = true }: Props<S>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<StageCore<S> | null>(null);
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

  useEffect(() => stage.current?.set(state), [state]);

  return (
    <div className={`stage ${className}`} data-status={status} role={status === 'failed' ? undefined : 'img'} aria-label={status === 'failed' ? undefined : label}>
      <canvas ref={canvas} aria-hidden="true" />
      {status === 'failed' && (
        <p className="stage__failed">Tu navegador no pudo abrir la escena 3D. Los controles y los textos funcionan igual.</p>
      )}
    </div>
  );
}
