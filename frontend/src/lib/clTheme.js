import { useCallback, useEffect, useState } from 'react';

const COOKIE_NAME = 'cl_theme';
const STORAGE_KEY = 'cl_theme';
const DEFAULT_THEME = 'light';
const PROFILE_API_URL = 'https://employee.countrylion.co.uk/api/updateEmployeeProfile';

const THEME_ALIASES = {
  light: 'light',
  kawaii: 'light',
  corporate: 'light',
  nord: 'light',
  autumn: 'light',
  cupcake: 'light',
  dark: 'dark',
  business: 'dark',
  night: 'dark',
  forest: 'dark',
  sunset: 'dark',
  aqua: 'dark',
  aurora: 'dark',
};

let lockedState = false;
let enforcedThemeState = '';

export function normalizeTheme(value) {
  const raw = String(value || '').trim().toLowerCase();
  return THEME_ALIASES[raw] || '';
}

export function readThemeCookie() {
  if (typeof document === 'undefined') return '';
  try {
    const match = document.cookie.match(/(?:^|;\s*)cl_theme=([^;]+)/);
    return match ? normalizeTheme(decodeURIComponent(match[1])) : '';
  } catch {
    return '';
  }
}

function readStoredTheme() {
  if (typeof window === 'undefined') return '';
  try {
    return normalizeTheme(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return '';
  }
}

export function writeThemeCookie(theme) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const normalized = normalizeTheme(theme) || DEFAULT_THEME;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const base = `${COOKIE_NAME}=${encodeURIComponent(normalized)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  try {
    if (window.location.hostname.endsWith('countrylion.co.uk')) {
      document.cookie = `${base}; Domain=.countrylion.co.uk`;
    }
    document.cookie = base;
  } catch {
    // ignore cookie errors
  }
}

function writeLocalStorage(theme) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  const next = normalizeTheme(theme) || DEFAULT_THEME;
  document.documentElement.dataset.theme = next;
  document.documentElement.classList.toggle('dark', next === 'dark');
  document.documentElement.style.colorScheme = next === 'dark' ? 'dark' : 'light';
  return next;
}

function notifyThemeChange(theme, locked) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('cl-theme-change', { detail: { theme, locked } }));
}

export function getInitialTheme() {
  if (lockedState && enforcedThemeState) return enforcedThemeState;
  return readThemeCookie() || readStoredTheme() || DEFAULT_THEME;
}

export function saveThemeEverywhere(next, { persistRemote = true } = {}) {
  const normalized = applyTheme(next);
  writeLocalStorage(normalized);
  writeThemeCookie(normalized);
  notifyThemeChange(normalized, lockedState);

  if (persistRemote && typeof fetch === 'function') {
    fetch(PROFILE_API_URL, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ themePreference: normalized }),
    }).catch(() => {});
  }

  return normalized;
}

export function syncThemeFromUser(user) {
  if (user?.themeEnforced === true) {
    const normalized = normalizeTheme(user.themePreference) || DEFAULT_THEME;
    lockedState = true;
    enforcedThemeState = normalized;
    saveThemeEverywhere(normalized, { persistRemote: false });
    return normalized;
  }

  lockedState = false;
  enforcedThemeState = '';

  const cookieTheme = readThemeCookie();
  const userTheme = normalizeTheme(user?.themePreference);
  if (!cookieTheme && userTheme) {
    saveThemeEverywhere(userTheme, { persistRemote: false });
    return userTheme;
  }

  const current = cookieTheme || readStoredTheme() || DEFAULT_THEME;
  applyTheme(current);
  notifyThemeChange(current, false);
  return current;
}

export function useClTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [locked, setLocked] = useState(() => lockedState);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const syncFromCookie = () => {
      if (lockedState && enforcedThemeState) {
        setThemeState(enforcedThemeState);
        setLocked(true);
        return;
      }
      const cookieTheme = readThemeCookie();
      if (!cookieTheme) return;
      writeLocalStorage(cookieTheme);
      applyTheme(cookieTheme);
      setThemeState((prev) => (prev === cookieTheme ? prev : cookieTheme));
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncFromCookie();
    };

    const onStorage = (event) => {
      if (lockedState || event.key !== STORAGE_KEY) return;
      const next = normalizeTheme(event.newValue);
      if (!next) return;
      applyTheme(next);
      setThemeState((prev) => (prev === next ? prev : next));
    };

    const onThemeEvent = (event) => {
      const next = normalizeTheme(event.detail?.theme);
      if (next) {
        setThemeState((prev) => (prev === next ? prev : next));
      }
      if (typeof event.detail?.locked === 'boolean') {
        setLocked(event.detail.locked);
      }
    };

    window.addEventListener('focus', syncFromCookie);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('cl-theme-change', onThemeEvent);

    return () => {
      window.removeEventListener('focus', syncFromCookie);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('cl-theme-change', onThemeEvent);
    };
  }, []);

  const setTheme = useCallback((next) => {
    if (lockedState) return;
    const normalized = saveThemeEverywhere(next, { persistRemote: true });
    setThemeState(normalized);
  }, []);

  const toggleTheme = useCallback(() => {
    if (lockedState) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    const normalized = saveThemeEverywhere(next, { persistRemote: true });
    setThemeState(normalized);
  }, [theme]);

  return {
    theme,
    isDark: theme === 'dark',
    locked,
    toggleTheme,
    setTheme,
  };
}
