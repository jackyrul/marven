import { ru } from '@/constants/ru';
import type { Language } from '@/state/model';

type Values = Record<string, string | number>;
/** Three forms are for a phrase with {count}: 1 блок, 2 блока, 5 блоков. */
export type Dictionary = Record<string, string | readonly [one: string, few: string, many: string]>;

let language: Language = 'en';
export const getLanguage = () => language;
/** Called by the root layout, which then draws everything again. */
export function setLanguage(next: Language) {
  language = next;
  // Screen readers choose the voice by it.
  if (typeof document !== 'undefined') document.documentElement.lang = next;
}

export const phoneLanguage = (): Language => (globalThis.navigator?.language?.startsWith('ru') ? 'ru' : 'en');

const fill = (template: string, values: Values) =>
  template.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));

const russianForm = (count: number): 0 | 1 | 2 => {
  const tens = count % 100;
  const ones = count % 10;
  if (ones === 1 && tens !== 11) return 0;
  return ones >= 2 && ones <= 4 && (tens < 12 || tens > 14) ? 1 : 2;
};

/**
 * The English text is the key, so the code reads the way the app does, and a missing translation
 * shows English instead of nothing. tests/i18n.test.ts fails when one is missing.
 */
export function t(text: string, values: Values = {}): string {
  const entry = language === 'ru' ? ru[text] : undefined;
  if (entry === undefined) return fill(text, values);
  return fill(typeof entry === 'string' ? entry : entry[russianForm(Number(values.count))], values);
}

/** A phrase with {count}. The plural English phrase is the key. */
export function tn(count: number, one: string, many: string, values: Values = {}): string {
  const all = { ...values, count };
  return language === 'en' ? fill(count === 1 ? one : many, all) : t(many, all);
}
