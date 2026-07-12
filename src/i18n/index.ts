/* ══════════════════════════════════════════════════════════════
   i18n — i18next + react-i18next (Fase 6).
   · Idioma por defecto: ESPAÑOL (los textos es son contrato e2e).
   · La elección persiste en localStorage ('eta-lang').
   · escapeValue:false porque varios textos llevan HTML y se pintan
     con dangerouslySetInnerHTML desde componentes controlados.
   Se importa una vez desde main.ts ANTES de montar React.
   ══════════════════════════════════════════════════════════════ */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './es';
import en from './en';

const LANG_KEY = 'eta-lang';
export type Lang = 'es' | 'en';

export function getLang(): Lang {
  try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'es'; }
  catch { return 'es'; }
}

export function setLang(lang: Lang): void {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* modo privado */ }
  void i18n.changeLanguage(lang);
}

void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: getLang(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
});

/** Sección de ayuda: título + cuerpo HTML (9 entradas por idioma). */
export interface HelpSection { h: string; html: string }

export default i18n;
