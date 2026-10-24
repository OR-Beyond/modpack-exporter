import { baseLocale, locales as paraglideLocales, isLocale, type Locale } from '@shared/i18n/paraglide/runtime.js';
import { m } from '@shared/i18n/paraglide/messages.js';
import { overwriteGetLocale, overwriteSetLocale, defineCustomClientStrategy } from '@shared/i18n/paraglide/runtime.js';
import { ipc } from '../ipc';

const STORAGE_KEY = 'orb.locale';

let currentCode = $state<string>(baseLocale as string);

function validLocale(code: string): boolean {
  return (paraglideLocales as unknown as string[]).includes(code);
}

function migrateLegacy(): string | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v) {
      // migrate to main store (fire and forget) then remove
      try { void ipc.i18n.setLocale(v); } catch {}
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      if (isLocale(v) && validLocale(v)) return v;
    }
  } catch {}
  return null;
}

function readStored(): string {
  // main store is source of truth via bootstrap
  const boot = (typeof window !== 'undefined' && window.electron?.initialLocale) ? window.electron.initialLocale : null;
  if (boot && isLocale(boot) && validLocale(boot)) return boot;
  const migrated = migrateLegacy();
  if (migrated) return migrated;
  return baseLocale;
}

function persist(code: string): void {
  try { void ipc.i18n.setLocale(code); } catch {}
}

// Register custom client strategy (kept for documentation/strategy array alignment).
defineCustomClientStrategy('custom-persisted', {
  getLocale: () => currentCode,
  setLocale: (code: string) => {
    if (isLocale(code) && validLocale(code)) persist(code);
  },
});

currentCode = readStored();

overwriteGetLocale(() => currentCode as any);
overwriteSetLocale((newLocale: string) => {
  if (isLocale(newLocale) && validLocale(newLocale)) {
    currentCode = newLocale;
    persist(newLocale);
  } else if (isLocale(newLocale)) {
    // not in locales list: fall back to base
    currentCode = baseLocale;
    persist(baseLocale);
  }
});

export interface LocaleEntry {
  code: string;
  meta: { nativeName: string; direction: 'ltr' | 'rtl' };
}

function displayName(code: string): string {
  try {
    return new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export const locales: LocaleEntry[] = (paraglideLocales as unknown as string[]).map(code => ({
  code,
  meta: {
    nativeName: displayName(code),
    direction: (code === 'ar' || code === 'he' || code === 'fa') ? 'rtl' : 'ltr',
  },
}));

export const i18n = {
  get locale(): string { return currentCode; },
  setLocale(code: string) {
    if (!isLocale(code) || !validLocale(code)) {
      currentCode = baseLocale;
      persist(baseLocale);
      return;
    }
    currentCode = code;
    persist(code);
    try { document.documentElement.lang = code; } catch {}
  },
  t(key: string, params?: Record<string, string | number>): string {
    const fn = (m as any)[key];
    if (typeof fn === 'function') {
      try { return params ? fn(params) : fn(); } catch { return key; }
    }
    return key;
  },
};

export function initI18n(_defaultLocale?: string): void {
  const stored = readStored();
  i18n.setLocale(stored);
}

// Re-export paraglide message bundle for convenience
export { m };
