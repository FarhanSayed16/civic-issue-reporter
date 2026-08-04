/**
 * Single source of truth for API / WebSocket base URLs.
 * Local default: http://localhost:8585
 * Production: set VITE_API_URL on Vercel (e.g. https://xxx.onrender.com)
 */

export function getApiBase() {
  const raw = import.meta.env.VITE_API_URL || 'http://localhost:8585';
  return String(raw).replace(/\/+$/, '');
}

/** http(s) → ws(s) for notifications */
export function getWsBase() {
  const api = getApiBase();
  if (api.startsWith('https://')) {
    return `wss://${api.slice('https://'.length)}`;
  }
  if (api.startsWith('http://')) {
    return `ws://${api.slice('http://'.length)}`;
  }
  // Already ws/wss or bare host
  if (api.startsWith('ws://') || api.startsWith('wss://')) {
    return api.replace(/\/+$/, '');
  }
  return `ws://${api}`;
}

export function apiUrl(path = '') {
  if (!path) return getApiBase();
  return `${getApiBase()}${path.startsWith('/') ? path : `/${path}`}`;
}
