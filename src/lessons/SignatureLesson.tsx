import { useEffect, useMemo, useState } from 'react';
import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { FLAT } from '@/domain/seal';
import { sealOf, toHex } from '@/domain/sha256';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ChainScene');
const ALGORITHM = { name: 'ECDSA', hash: 'SHA-256' };
const bytes = (text: string) => new TextEncoder().encode(text);

interface Signed { text: string; signature: ArrayBuffer | null }

/** A real key pair, made in the browser and forgotten when the page closes. */
export default function SignatureLesson({ lang }: { lang: Lang }) {
  const t = copy[lang].signature;
  const [text, setText] = useState(t.start);
  const [keys, setKeys] = useState<CryptoKeyPair | null>(null);
  const [publicKey, setPublicKey] = useState('');
  const [signed, setSigned] = useState<Signed>({ text: t.start, signature: null });
  const [valid, setValid] = useState(true);

  useEffect(() => {
    // Browsers only offer this on secure pages. Without it, the lesson compares seals instead.
    if (!globalThis.crypto?.subtle) return;
    let gone = false;
    (async () => {
      const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
      const raw = await crypto.subtle.exportKey('raw', pair.publicKey);
      const signature = await crypto.subtle.sign(ALGORITHM, pair.privateKey, bytes(t.start));
      if (gone) return;
      setKeys(pair);
      setPublicKey(toHex(new Uint8Array(raw)));
      setSigned({ text: t.start, signature });
    })().catch(console.error);
    return () => { gone = true; };
  }, [t.start]);

  useEffect(() => {
    let gone = false;
    if (!keys || !signed.signature) setValid(text === signed.text);
    else crypto.subtle.verify(ALGORITHM, keys.publicKey, signed.signature, bytes(text)).then((ok) => { if (!gone) setValid(ok); });
    return () => { gone = true; };
  }, [text, signed, keys]);

  async function sign() {
    const signature = keys ? await crypto.subtle.sign(ALGORITHM, keys.privateKey, bytes(text)) : null;
    setSigned({ text, signature });
  }

  const state = useMemo(() => {
    const links = [
      { text: text || t.empty, prev: FLAT, seal: sealOf(text) },
      { text: t.anaSignature, prev: sealOf(signed.text), seal: FLAT },
    ];
    return { links, focus: 1 };
  }, [text, signed, t.empty, t.anaSignature]);
  const short = (hex: string) => `${hex.slice(0, 10)}…${hex.slice(-10)}`;

  return (
    <div className="lesson lesson--side lesson--sign">
      <Stage load={load} state={state} label={t.stageLabel(valid)} failed={copy[lang].stage.failed} />
      <div className="panel">
        <h3 className="panel__title">{t.heading}</h3>
        <p>{t.intro}</p>
        <label htmlFor="mensaje">{t.inputLabel}</label>
        <input id="mensaje" type="text" value={text} maxLength={40} autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
        <p role="status" className="verdict" data-bad={!valid}>
          {valid ? t.valid : t.invalid}
        </p>
        <p className="small">{t.hint}</p>
        <button type="button" className="press" disabled={valid} onClick={sign}>{t.resign}</button>
        {publicKey && signed.signature && (
          <dl className="keys">
            <div><dt>{t.publicKeyLabel}</dt><dd>{short(publicKey)}</dd></div>
            <div><dt>{t.signatureLabel}</dt><dd>{short(toHex(new Uint8Array(signed.signature)))}</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}
