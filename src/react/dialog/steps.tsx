/* Ejercicios sin micrófono (Fase 4): info, opciones (vocab/choice/
   listen), búsqueda (find) y collocations. Mantienen el markup y las
   clases del render imperativo legado (.ex-instruction, .option-btn
   correct/wrong, .find-item, .colloc-word… — contrato de la e2e).
   El estado local (fallos, bloqueo, hueco relleno) muere al remontar
   el paso (key=stepKey), igual que el area.innerHTML='' legado. */
import { useState } from 'react';
import { Speech } from '../../speech';
import { bridge } from '../../bridge';
import { Dialog, Sfx, loseHeart } from '../../ui';
import { immersionText } from '../../engine/immersion';
import i18n from '../../i18n';
import type { Step, Option } from '../../types';

/** Texto de apoyo con modo inmersión 🇬🇧: en UI inglesa usa el override
    EN de la misión (si existe); si no, el texto español del contenido. */
type SupportField = 'explain' | 'hint' | 'translationHint';
function support(field: SupportField, fallback: string): string;
function support(field: SupportField, fallback?: string): string | undefined;
function support(field: SupportField, fallback?: string): string | undefined {
  return immersionText(Dialog.quest?.id ?? '', Dialog.stepIndex, field, i18n.language, fallback);
}

/* ─────────── info: línea del NPC + Continuar ─────────── */
export function InfoStep({ step }: { step: Extract<Step, { type: 'info' }> }) {
  const hint = support('translationHint', step.translationHint);
  return (
    <>
      {hint &&
        <div className="ex-instruction" dangerouslySetInnerHTML={{ __html: hint }} />}
      <button className="btn btn-green"
        onClick={() => { Sfx.pop(); Dialog.next(); }}>Continuar</button>
    </>
  );
}

/* ─────────── vocab / choice / listen: elegir la opción correcta ─────────── */
export function OptionsStep({ step, label, question, onReveal }: {
  step: { options: Option[]; explain: string };
  label: string; question?: string; onReveal?: () => void;
}) {
  const [order] = useState(() => [...step.options].sort(() => Math.random() - .5));
  const [status, setStatus] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [locked, setLocked] = useState(false);

  const pick = (opt: Option) => {
    if (opt.ok) {
      setLocked(true);
      setStatus(s => ({ ...s, [opt.t]: 'correct' }));
      onReveal?.();
      Dialog.onCorrect(support('explain', step.explain), opt.t);
    } else {
      setStatus(s => ({ ...s, [opt.t]: 'wrong' }));
      Dialog.noteFail();
      Dialog.feedback(false, 'No exactamente… pierdes un ❤️. ¡Inténtalo de nuevo!');
      if (!loseHeart()) Dialog.close();
    }
  };

  return (
    <>
      <div className="ex-instruction">{label}</div>
      {question && <p style={{ fontWeight: 700 }}>{question}</p>}
      {order.map(o => (
        <button key={o.t} className={'option-btn' + (status[o.t] ? ' ' + status[o.t] : '')}
          disabled={locked || !!status[o.t]} onClick={() => pick(o)}>{o.t}</button>
      ))}
    </>
  );
}

/* ─────────── find: lista de pistas + salir a buscar ─────────── */
export function FindStep({ step }: { step: Extract<Step, { type: 'find' }> }) {
  const hunt = bridge.hunt!;
  const hunting = !!(hunt.active && hunt.active.questId === Dialog.quest!.id);
  return (
    <>
      <div className="ex-instruction">🔍 BÚSQUEDA — {step.prompt}</div>
      <div className="find-list">
        {step.items.map(it => {
          const found = hunting && !!hunt.active!.items.find(x => x.id === it.id)?.found;
          return (
            <div key={it.id} className={'find-item' + (found ? ' found' : '')}>
              <span className="fi-emoji">{it.emoji}</span> {it.name}{found ? ' ✔' : ''}
            </div>
          );
        })}
      </div>
      <button className="btn btn-green" onClick={() => {
        Sfx.pop();
        if (!hunting) hunt.start(Dialog.quest!, step, Dialog.stepIndex);
        Dialog.close();
      }}>{hunting ? '🔍 Seguir buscando' : '🔍 ¡A buscar!'}</button>
    </>
  );
}

/* ─────────── colloc: completar la combinación natural ─────────── */
export function CollocStep({ step }: { step: Extract<Step, { type: 'colloc' }> }) {
  const [order] = useState(() => [...step.w].sort(() => Math.random() - .5));
  const [status, setStatus] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [locked, setLocked] = useState(false);
  const [filled, setFilled] = useState(false);
  const [before, after] = step.s.split('___');

  const pick = (word: string) => {
    if (word === step.ok) {
      setLocked(true); setFilled(true);
      setStatus(s => ({ ...s, [word]: 'correct' }));
      Speech.speak(step.s.replace('___', step.ok), Dialog.lastAccent);
      Dialog.onCorrect(support('explain', step.explain), step.s.replace('___', step.ok));
    } else {
      setStatus(s => ({ ...s, [word]: 'wrong' }));
      Dialog.feedback(false, 'Esa combinación no suena natural en inglés… pierdes un ❤️.');
      if (!loseHeart()) Dialog.close();
    }
  };

  return (
    <>
      <div className="ex-instruction">🧩 COLLOCATION — elige la palabra que combina naturalmente</div>
      <p className="colloc-sentence">
        {before}
        <span className={'colloc-gap' + (filled ? ' filled' : '')}>{filled ? step.ok : '______'}</span>
        {after ?? ''}
      </p>
      <div className="colloc-words">
        {order.map(w => (
          <button key={w} className={'option-btn colloc-word' + (status[w] ? ' ' + status[w] : '')}
            disabled={locked || !!status[w]} onClick={() => pick(w)}>{w}</button>
        ))}
      </div>
    </>
  );
}
