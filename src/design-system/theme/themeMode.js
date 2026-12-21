/**
 * Theme preference helpers shared by the pre-paint boot script, ThemeProvider and tests.
 * Preference is one of 'light' | 'dark' | 'system'; "resolved" is always 'light' | 'dark'.
 */
export const THEME_STORAGE_KEY = 'nq-admin-theme'
export const THEME_PREFERENCES = ['light', 'dark', 'system']

export function normalizePreference(value) {
  if (value === 'light' || value === 'dark' || value === 'system') return value
  // Legacy values from the old settings store: 'semi-dark' was a light content area.
  if (value === 'semi-dark') return 'light'
  return null
}

export function resolveTheme(preference, systemPrefersDark) {
  if (preference === 'light') return 'light'
  if (preference === 'dark') return 'dark'
  return systemPrefersDark ? 'dark' : 'light'
}

/** Reads the stored preference, falling back to the legacy `settings.mode`, then to 'system'. */
export function readStoredPreference(storage) {
  try {
    const direct = normalizePreference(storage.getItem(THEME_STORAGE_KEY))
    if (direct) return direct
    const legacy = JSON.parse(storage.getItem('settings') || 'null')
    return normalizePreference(legacy && legacy.mode) || 'system'
  } catch {
    return 'system'
  }
}

/**
 * Inline script run in <head> before first paint. Keep it dependency-free: it is stringified into the HTML.
 * Mirrors readStoredPreference + resolveTheme.
 */
export const themeBootScript = `(function(){try{var k='${THEME_STORAGE_KEY}',p=localStorage.getItem(k);if(p!=='light'&&p!=='dark'&&p!=='system'){p=null;try{var l=JSON.parse(localStorage.getItem('settings')||'null');var m=l&&l.mode;p=m==='light'||m==='semi-dark'?'light':m==='dark'?'dark':null}catch(e){}}if(!p)p='system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='dark'}})();`
