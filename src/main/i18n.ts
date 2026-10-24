import { overwriteGetLocale, overwriteSetLocale, isLocale } from '@shared/i18n/paraglide/runtime.js';
import { store } from './store';

let currentLocale = ((): string => {
  const v = store.get('locale');
  return v && isLocale(v) ? v : 'en';
})();

overwriteGetLocale(() => currentLocale as any);
overwriteSetLocale((newLocale: string) => {
  if (isLocale(newLocale)) currentLocale = newLocale;
  try { store.set('locale', currentLocale); } catch {}
});

export function getMainLocale(): string {
  return currentLocale;
}

export function setMainLocale(code: string): void {
  if (isLocale(code)) {
    currentLocale = code;
    try { store.set('locale', code); } catch {}
  }
}
