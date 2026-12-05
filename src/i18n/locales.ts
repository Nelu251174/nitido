export const LANGUAGES = [['ro', 'Română'], ['en', 'English']] as const;
export type Locale = typeof LANGUAGES[number][0];
export const LOCALE_COOKIE = 'nitido-language';
export const DEFAULT_LOCALE: Locale = 'ro';
export const SOCIAL_LOCALES: Record<Locale, string> = {ro: 'ro_RO', en: 'en_GB'};
export function asLocale(value: string | null | undefined): Locale | undefined {
  const code = value?.trim().toLowerCase().replaceAll('_', '-').split('-')[0];
  return LANGUAGES.find(([locale]) => locale === code)?.[0];
}
const COUNTRY_LANGUAGES: Record<string, Locale> = {
  RO: 'ro', MD: 'ro', GB: 'en', IE: 'en', US: 'en', AU: 'en', NZ: 'en', CA: 'en',
};
/** Never infer one language for multilingual countries such as Belgium. */
export function selectLocale(manual?: string | null, acceptLanguage?: string | null, country?: string | null): Locale {
  const chosen = asLocale(manual);
  if (chosen) return chosen;
  // The user's country selects the automatic language; browser is a fallback.
  const countryLocale = asLocale(COUNTRY_LANGUAGES[country?.toUpperCase() ?? '']);
  if (countryLocale) return countryLocale;
  const preferences = (acceptLanguage ?? '').split(',').map((part, index) => {
    const [tag, ...params] = part.trim().split(';');
    const qText = params.find(p => p.trim().startsWith('q='))?.trim().slice(2);
    const quality = qText === undefined ? 1 : Number(qText);
    return {locale: asLocale(tag), quality, index};
  }).filter(p => p.locale && Number.isFinite(p.quality) && p.quality > 0 && p.quality <= 1)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);
  return preferences[0]?.locale ?? (country&&country!=='RO'?'en':DEFAULT_LOCALE);
}
export function hasSupportedLanguage(header?: string | null): boolean {
  return (header ?? '').split(',').some(part => {
    const [tag, ...params] = part.trim().split(';');
    const qText=params.find(p=>p.trim().startsWith('q='))?.trim().slice(2);
    const quality=qText===undefined?1:Number(qText);
    return Boolean(asLocale(tag))&&Number.isFinite(quality)&&quality>0&&quality<=1;
  });
}
