/* ══════════════════════════════════════════════════════════════
   immersion.ts — Resolución del modo inmersión 🇬🇧.
   Helper puro: dado (questId, stepIndex, campo, idioma) devuelve el
   texto EN de src/content/immersion-en.ts si el idioma de la UI es
   inglés y existe override; si no, el fallback español del contenido.
   Los ids sin overrides (gym, quiz, bancos de colloc/quiz…) caen al
   fallback de forma natural. Cero cambios en los archivos de quests.
   ══════════════════════════════════════════════════════════════ */
import { IMMERSION_EN, type ImmersionField } from '../content/immersion-en';

export type { ImmersionField };

export function immersionText(
  questId: string, stepIndex: number, field: ImmersionField,
  lang: string, fallback: string,
): string;
export function immersionText(
  questId: string, stepIndex: number, field: ImmersionField,
  lang: string, fallback?: string,
): string | undefined;
export function immersionText(
  questId: string, stepIndex: number, field: ImmersionField,
  lang: string, fallback?: string,
): string | undefined {
  if (!lang.toLowerCase().startsWith('en')) return fallback;
  return IMMERSION_EN[questId]?.[stepIndex]?.[field] ?? fallback;
}
