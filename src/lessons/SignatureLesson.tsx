import { useEffect, useMemo, useState } from 'react';
import { FLAT } from '@/domain/seal';
import { sealOf, toHex } from '@/domain/sha256';
import { Stage } from '@/ui/Stage';

const load = () => import('@/scene/scenes/ChainScene');
const START = 'Ana le paga 5 a Beto';
const ALGORITHM = { name: 'ECDSA', hash: 'SHA-256' };
const bytes = (text: string) => new TextEncoder().encode(text);

interface Signed { text: string; signature: ArrayBuffer | null }

/** A real key pair, made in the browser and forgotten when the page closes. */
export default function SignatureLesson() {
  const [text, setText] = useState(START);
  const [keys, setKeys] = useState<CryptoKeyPair | null>(null);
  const [publicKey, setPublicKey] = useState('');
  const [signed, setSigned] = useState<Signed>({ text: START, signature: null });
  const [valid, setValid] = useState(true);

  useEffect(() => {
    // Browsers only offer this on secure pages. Without it, the lesson compares seals instead.
    if (!globalThis.crypto?.subtle) return;
    let gone = false;
    (async () => {
      const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
      const raw = await crypto.subtle.exportKey('raw', pair.publicKey);
      const signature = await crypto.subtle.sign(ALGORITHM, pair.privateKey, bytes(START));
      if (gone) return;
      setKeys(pair);
      setPublicKey(toHex(new Uint8Array(raw)));
      setSigned({ text: START, signature });
    })().catch(console.error);
    return () => { gone = true; };
  }, []);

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
      { text: text || 'Vacío', prev: FLAT, seal: sealOf(text) },
      { text: 'Firma de Ana', prev: sealOf(signed.text), seal: FLAT },
    ];
    return { links, focus: 1 };
  }, [text, signed]);
  const short = (hex: string) => `${hex.slice(0, 10)}…${hex.slice(-10)}`;

  return (
    <div className="lesson lesson--side lesson--sign">
      <Stage load={load} state={state} label={`Un mensaje y la firma de Ana. ${valid ? 'Encajan.' : 'No encajan.'}`} />
      <div className="panel">
        <h3 className="panel__title">Firma sin enseñar la clave</h3>
        <p>Ana tiene dos claves que nacen juntas. Con la privada firma y no se la muestra a nadie. Con la pública, cualquiera comprueba la firma, pero no puede hacer una nueva.</p>
        <label htmlFor="mensaje">Altera el mensaje firmado</label>
        <input id="mensaje" type="text" value={text} maxLength={40} autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
        <p role="status" className="verdict" data-bad={!valid}>
          {valid ? 'Firma válida: Ana autorizó exactamente este mensaje.' : 'Firma inválida: Ana no autorizó este mensaje. La red lo rechaza.'}
        </p>
        <p className="small">Rehacer un sello puede hacerlo cualquiera. Una firma nueva, solo quien tiene la clave privada. Al pulsar el botón actúas como Ana.</p>
        <button type="button" className="press" disabled={valid} onClick={sign}>Volver a firmar como Ana</button>
        {publicKey && signed.signature && (
          <dl className="keys">
            <div><dt>Clave pública de Ana</dt><dd>{short(publicKey)}</dd></div>
            <div><dt>Firma</dt><dd>{short(toHex(new Uint8Array(signed.signature)))}</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}
