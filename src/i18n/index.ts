import esCsv from './es_ES.csv?raw';
import { parseCsv } from './parseCsv';

const translations: Record<string, Record<string, string>> = {
  es: Object.fromEntries(parseCsv(esCsv)),
};

/** Idioma según el navegador. Los textos sin traducción se muestran en inglés. */
export const language = navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
export const locale = language === 'es' ? 'es-AR' : 'en-US';
document.documentElement.lang = language;

/**
 * Traduce un texto escrito en inglés. %1, %2… se reemplazan por los argumentos:
 * t('Set %1 of %2', 2, 4) → "Serie 2 de 4".
 */
export function t(text: string, ...args: (string | number)[]): string {
  const translated = translations[language]?.[text] || text;
  return translated.replace(/%(\d+)/g, (match, n) => (args[n - 1] !== undefined ? String(args[n - 1]) : match));
}
