/* 💬 Panel de diálogo — React (Fase 4). Mismo markup/ids que el HTML
   legado (#dialog-overlay, #npc-badge, #exercise-area, #dialog-feedback…
   son el contrato de la e2e). El controlador es Dialog (ui.ts); esta
   capa solo pinta dialogStore. <StepView key={stepKey}/> se remonta en
   cada renderStep() ⇒ el estado local del ejercicio se reinicia. */
import { useTranslation } from 'react-i18next';
import { useDialogStore, type NpcLine, type Feedback } from '../../store/dialogStore';
import { Dialog } from '../../ui';
import { StepView } from './StepView';

function NpcText({ line }: { line: NpcLine }) {
  const { t } = useTranslation();
  if (!line) return <p id="npc-text" />;
  if (line.kind === 'hidden') {
    return <p id="npc-text"><i style={{ color: '#999' }}>{t('dialog.listenHidden')}</i></p>;
  }
  if (line.kind === 'html') {
    return <p id="npc-text" dangerouslySetInnerHTML={{ __html: line.value }} />;
  }
  return <p id="npc-text">{line.value}</p>;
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
          <div id="exercise-area"><StepView key={stepKey} /></div>
        </div>
        <FeedbackView fb={feedback} />
      </div>
    </div>
  );
}
