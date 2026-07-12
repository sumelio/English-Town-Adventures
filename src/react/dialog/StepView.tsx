/* Selector del ejercicio según el tipo del paso actual (Fase 4).
   Lee Dialog.step() directamente: la clave de remontaje (stepKey en
   dialogStore) garantiza que se vuelve a montar tras cada renderStep(),
   incluso cuando la e2e muta Dialog.stepIndex y llama renderStep(). */
import { Dialog } from '../../ui';
import { InfoStep, OptionsStep, FindStep, CollocStep } from './steps';
import { SpeakStep, SpeakFreeStep } from './speakSteps';

export function StepView() {
  if (!Dialog.quest) return null;
  const step = Dialog.step();
  switch (step.type) {
    case 'info':
      return <InfoStep step={step} />;
    case 'vocab':
      return <OptionsStep step={step}
        label={`🧠 VOCABULARIO EN CONTEXTO — "${step.word}"`} question={step.question} />;
    case 'choice':
      return <OptionsStep step={step}
        label={step.label || '💬 ELIGE TU RESPUESTA'} question={step.question} />;
    case 'listen':
      return <OptionsStep step={step} label="🎧 COMPRENSIÓN AUDITIVA"
        question={step.question} onReveal={() => Dialog.revealLine()} />;
    case 'find':
      return <FindStep step={step} />;
    case 'speak':
      return <SpeakStep step={step} />;
    case 'speak-free':
      return <SpeakFreeStep step={step} />;
    case 'colloc':
      return <CollocStep step={step} />;
  }
}
