import catalog from './premium.json';
import { translations } from './translations';

const index = new Map(catalog.strings.map((text, i) => [text, i]));
const codes = Object.keys(catalog.languages);
export const premiumLanguages = codes.map(code => {
  try { return [code, new Intl.DisplayNames([code], {type: 'language'}).of(code)]; }
  catch { return [code, code.toUpperCase()]; }
});
export const isPremiumLanguage = code => Object.hasOwn(catalog.languages, code);
export const localize = (code, english) => catalog.languages[code]?.[index.get(english)] || english;

export function messagesFor(code) {
  if (!isPremiumLanguage(code)) return translations[code] || translations.en;
  const translate = value => typeof value === 'string'
    ? localize(code, value)
    : Object.fromEntries(Object.entries(value).map(([key, text]) => [key, translate(text)]));
  return translate(translations.en);
}
