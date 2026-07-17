/* 💬 Panel de diálogo — React (Fase 4). Mismo markup/ids que el HTML
   legado (#dialog-overlay, #npc-badge, #exercise-area, #dialog-feedback…
   son el contrato de la e2e). El controlador es Dialog (ui.ts); esta
   capa solo pinta dialogStore. <StepView key={stepKey}/> se remonta en
   cada renderStep() ⇒ el estado local del ejercicio se reinicia. */
import { useTranslation } from 'react-i18next';
import { useDialogStore, type NpcLine, type Feedback } from '../../store/dialogStore';
import type { WordInfo } from '../../engine/dialogMachine';
import { Dialog } from '../../ui';
import { StepView } from './StepView';

function NpcText({ line }: { line: NpcLine }) {
  const { t } = useTranslation();
  if (!line) return <p id="npc-text" />;
  if (line.kind === 'hidden') {
    /* Paso listen 🎧: texto oculto + botón 👁 para revelar la transcripción
       (ayuda opcional; revealLine() la pinta como línea 'plain'). */
    return (
      <p id="npc-text">
        <i style={{ color: '#999' }}>{t('dialog.listenHidden')}</i>
        <button className="btn-show-text" onClick={() => Dialog.revealLine()}>
          {t('dialog.showText')}
        </button>
      </p>
    );
  }
  if (line.kind === 'html') {
    /* 💡 Tocar la palabra subrayada (<span class="vocab-word">, HTML
       inyectado) ⇒ pronunciarla + tarjeta con su significado. Click
       delegado como en FeedbackView; el markup del span no cambia
       (contrato e2e). */
    return (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
      <p id="npc-text"
        onClick={e => {
          const w = (e.target as HTMLElement).closest('.vocab-word');
          if (w) Dialog.explainWord(w.textContent ?? '');
        }}
        dangerouslySetInnerHTML={{ __html: line.value }} />
    );
  }
  return <p id="npc-text">{line.value}</p>;
}

/* Tarjeta 💡 de la palabra tocada: 🔊 palabra — significado (+ nota).
   Vive FUERA de #npc-text para no alterar los textos que valida la e2e. */
function WordTipView({ tip }: { tip: WordInfo | null }) {
  const { t } = useTranslation();
  if (!tip) return null;
  return (
    <div className="vocab-tip" role="note">
      <button className="vocab-tip-speak" title={t('dialog.replay')}
        aria-label={t('dialog.replay')}
        onClick={() => Dialog.explainWord(tip.word)}>🔊</button>
      <div className="vocab-tip-body">
        <b>{tip.word}</b>
        {tip.meaning ? <> — {tip.meaning}</> : null}
        {tip.explain ? <small>{tip.explain}</small> : null}
      </div>
      <button className="vocab-tip-close" title={t('dialog.close')}
        aria-label={t('dialog.close')}
        onClick={() => Dialog.hideWordTip()}>✕</button>
    </div>
  );
}

const CONTINUE_HTML =
  '<button class="btn btn-green fb-continue" id="btn-continue-fb">CONTINUAR ▶</button>';

function FeedbackView({ fb }: { fb: Feedback | null }) {
  if (!fb) return null;
  /* El HTML es idéntico al legado (fb-answer/fb-why/btn-continue-fb
     dentro de #dialog-feedback); el click de CONTINUAR se delega.
     a11y: el elemento interactivo real es el <button> nativo inyectado
     (#btn-continue-fb), que ya es focusable y responde a teclado. */
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div id="dialog-feedback" className={fb.kind}
      onClick={e => {
        if ((e.target as HTMLElement).closest('#btn-continue-fb')) fb.onContinue?.();
      }}
      dangerouslySetInnerHTML={{ __html: fb.html + (fb.onContinue ? CONTINUE_HTML : '') }} />
  );
}

export function DialogOverlay() {
  const { t } = useTranslation();
  const open = useDialogStore(s => s.open);
  const npc = useDialogStore(s => s.npc);
  const line = useDialogStore(s => s.line);
  const speaking = useDialogStore(s => s.speaking);
  const stepKey = useDialogStore(s => s.stepKey);
  const feedback = useDialogStore(s => s.feedback);
  const wordTip = useDialogStore(s => s.wordTip);
  if (!open) return null;

  return (
    /* a11y: solo atributos ARIA — sin focus-trap ni Escape (los pasos de
       speaking/typing usan el teclado y el motor escucha WASD/E). */
    <div id="dialog-overlay" role="dialog" aria-modal="true" aria-labelledby="npc-badge">
      <div id="dialog-box">
        <div id="dialog-header">
          <span id="npc-badge" style={npc ? { background: npc.color } : undefined}>{npc?.name ?? ''}</span>
          <span id="npc-accent">{npc?.accent ?? ''}</span>
          <button id="btn-close-dialog" title={t('dialog.close')}
            aria-label={t('dialog.close')}
            onClick={() => Dialog.close()}>✕</button>
        </div>
        <div id="dialog-body">
          <div id="npc-line">
            <button id="btn-replay" title={t('dialog.replay')}
              aria-label={t('dialog.replay')}
              className={speaking ? 'speaking' : ''}
              onClick={() => Dialog.speakLine()}>🔊</button>
            <NpcText line={line} />
          </div>
          <WordTipView tip={wordTip} />
          <div id="exercise-area"><StepView key={stepKey} /></div>
        </div>
        <FeedbackView fb={feedback} />
      </div>
    </div>
  );
}
