/* ❓ Cómo jugar — overlay estático. Fase 6: las 9 secciones viven en
   los locales (i18n/es.ts es copia verbatim del HTML legado — la e2e
   cuenta 9 .help-sec y busca textos concretos en español). El cuerpo
   de cada sección es HTML del propio bundle (no input de usuario). */
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../../store/uiStore';
import { Sfx } from '../../ui';
import { useModalA11y } from '../useModalA11y';
import type { HelpSection } from '../../i18n';

export function HelpOverlay() {
  const open = useUIStore(s => s.helpOpen);
  if (!open) return null;
  return <HelpModal />;
}

function HelpModal() {
  const { t } = useTranslation();
  const ref = useModalA11y(() => ui().closeHelp());
  const sections = t('help.sections', { returnObjects: true }) as HelpSection[];
  return (
    <div id="help-overlay" ref={ref} role="dialog" aria-modal="true"
      aria-labelledby="help-title">
      <div className="ql-card help-card">
        <h2 id="help-title">{t('help.title')}</h2>

        {sections.map(sec => (
          <div className="help-sec" key={sec.h}>
            <h3>{sec.h}</h3>
            <div dangerouslySetInnerHTML={{ __html: sec.html }} />
          </div>
        ))}

        <button id="btn-close-help" className="btn btn-green"
          onClick={() => { Sfx.pop(); ui().closeHelp(); }}>{t('help.ok')}</button>
      </div>
    </div>
  );
}
