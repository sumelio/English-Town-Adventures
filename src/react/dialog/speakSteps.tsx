/* Ejercicios con micrófono (Fase 4): speak (repetir frase) y
   speak-free (respuesta libre con keywords). Mismo flujo que el
   legado: 2 intentos fallidos ⇒ alternativa de teclado (-1 ❤️);
   sin soporte ASR ⇒ teclado directo. Ids del contrato e2e:
   #btn-mic, #heard-text, #speak-alt, #alt-offered, #btn-type-instead,
   #type-answer-input, #btn-check-typed, #btn-hear-model. */
import { useEffect, useRef, useState } from 'react';
import { Speech } from '../../speech';
import { Dialog, loseHeart } from '../../ui';
import { immersionText } from '../../engine/immersion';
import i18n from '../../i18n';
import type { Step } from '../../types';

/* ─────────── piezas compartidas ─────────── */

function AltOffered({ onAccept }: { onAccept: () => void }) {
  return (
    <div id="alt-offered" className="speak-alt">
      ¿Problemas con el micro?{' '}
      <button id="btn-type-instead" onClick={() => {
        if (!loseHeart()) return Dialog.close();
        onAccept();
      }}>Escribir la respuesta (-1 ❤️)</button>
    </div>
  );
}

function TypeAnswer({ check, onOk }: { check: (txt: string) => boolean; onOk: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const submit = () => {
    const txt = (ref.current?.value || '').trim();
    if (!txt) return;
    if (check(txt)) onOk();
    else {
      Dialog.feedback(false, 'Revisa la frase e inténtalo de nuevo.');
      if (!loseHeart()) Dialog.close();
    }
  };
  return (
    <div>
      <input className="type-answer" id="type-answer-input"
        placeholder="Escribe tu respuesta en inglés…" autoComplete="off"
        ref={ref} onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
      <button className="btn btn-blue" id="btn-check-typed"
        style={{ marginTop: 8 }} onClick={submit}>Comprobar</button>
    </div>
  );
}

/** Estado común del micrófono (texto oído, escucha, intentos, teclado). */
function useMicFlow() {
  const [listening, setListening] = useState(false);
  const [altOffered, setAltOffered] = useState(false);
  const [typing, setTyping] = useState(!Speech.supported);
  const tries = useRef(0);
  const failedTry = () => {
    tries.current++;
    if (tries.current >= 2) setAltOffered(true);
    return tries.current;
  };
  const acceptTyping = () => { setAltOffered(false); setTyping(true); };
  return { listening, setListening, altOffered, typing, failedTry, acceptTyping };
}

/* ─────────── speak: repetir la frase ─────────── */
export function SpeakStep({ step }: { step: Extract<Step, { type: 'speak' }> }) {
  /* Modo inmersión 🇬🇧: la pista se muestra en inglés si la UI está en EN. */
  const hint = immersionText(Dialog.quest?.id ?? '', Dialog.stepIndex,
    'hint', i18n.language, step.hint);
  const [heard, setHeard] = useState(Speech.supported
    ? 'Toca el micrófono y di la frase'
    : 'Micrófono no disponible — escribe la frase');
  const m = useMicFlow();
  const finish = () => Dialog.onCorrect('¡Excelente pronunciación! 🗣️');

  async function onMic() {
    if (!Speech.supported) return;
    m.setListening(true); setHeard('Escuchando… habla ahora');
    try {
      const alts = await Speech.listen(Dialog.lastAccent);
      m.setListening(false);
      const res = Speech.evaluate(alts, step.expected);
      setHeard(`Te escuché: "${res.heard}"`);
      if (res.score >= 0.65) return finish();
      const n = m.failedTry();
      Dialog.feedback(false,
        n >= 3 ? 'Casi…' : 'Casi… inténtalo otra vez, más despacio.',
        `Coincidencia: ${Math.round(res.score * 100)}%`);
    } catch (err: any) {
      m.setListening(false);
      setHeard(err.message === 'not-allowed'
        ? '⚠️ Permite el acceso al micrófono en el navegador'
        : 'No te escuché bien… inténtalo de nuevo');
      m.failedTry();
    }
  }

  return (
    <>
      <div className="ex-instruction"
        dangerouslySetInnerHTML={{ __html: '🎤 SPEAKING — ' + step.prompt }} />
      <div className="say-this">"{step.say}"
        <button className="hud-btn" id="btn-hear-model" title="Escuchar modelo"
          style={{ fontSize: 14 }}
          onClick={() => Speech.speak(step.say, Dialog.lastAccent)}>🔊</button>
      </div>
      <div className="mic-zone">
        <button id="btn-mic" title="Mantén y habla"
          className={m.listening ? 'listening' : ''} onClick={onMic}>🎤</button>
        <div className="heard-text" id="heard-text">{heard}</div>
      </div>
      <div className="speak-alt" id="speak-alt">
        {m.altOffered && !m.typing && <AltOffered onAccept={m.acceptTyping} />}
      </div>
      {hint && <div className="speak-alt">💡 {hint}</div>}
      {m.typing &&
        <TypeAnswer check={txt => Speech.evaluate([txt], step.expected).score >= 0.7}
          onOk={finish} />}
    </>
  );
}

/* ─────────── speak-free: respuesta libre con keywords ─────────── */
export function SpeakFreeStep({ step }: { step: Extract<Step, { type: 'speak-free' }> }) {
  const [heard, setHeard] = useState(Speech.supported
    ? 'Responde con tus propias palabras'
    : 'Micrófono no disponible — escribe tu respuesta');
  const m = useMicFlow();
  const kw = step.keywords, needed = step.needed || 1;
  const validator = (txt: string) => Speech.hasKeywords([txt], kw, needed);
  const finish = () => Dialog.onCorrect('¡Gran respuesta! Expresarte libremente es puro nivel B2. 💪');

  async function onMic() {
    if (!Speech.supported) return;
    m.setListening(true); setHeard('Escuchando… habla ahora');
    try {
      const alts = await Speech.listen(Dialog.lastAccent);
      m.setListening(false);
      setHeard(`Te escuché: "${alts[0]}"`);
      if (Speech.hasKeywords(alts, kw, needed)) return finish();
      m.failedTry();
      Dialog.feedback(false, 'Mmm, intenta usar vocabulario del tema.',
        `Ideas: ${kw.slice(0, 5).join(', ')}…`);
    } catch {
      m.setListening(false);
      setHeard('No te escuché bien… inténtalo de nuevo');
      m.failedTry();
    }
  }

  return (
    <>
      <div className="ex-instruction" dangerouslySetInnerHTML={{ __html: step.prompt }} />
      <div className="mic-zone">
        <button id="btn-mic" className={m.listening ? 'listening' : ''} onClick={onMic}>🎤</button>
        <div className="heard-text" id="heard-text">{heard}</div>
      </div>
      <div className="speak-alt">Ejemplo: {step.sample}</div>
      {m.altOffered && !m.typing && <AltOffered onAccept={m.acceptTyping} />}
      {m.typing && <TypeAnswer check={validator} onOk={finish} />}
    </>
  );
}
