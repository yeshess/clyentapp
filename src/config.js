// Centralized runtime configuration
// Prefer environment variables; fall back to sensible defaults for local dev

function normalizeApiBase(raw) {
  if (!raw || raw.trim() === '') return 'http://localhost:4000';
  const trimmed = raw.trim();
  // Absolute URL: return without trailing slash
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/+$/, '');
  }
  // Relative path: ensure single leading slash and no trailing slash
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

export const API_BASE = normalizeApiBase(process.env.REACT_APP_API_BASE);

export const GOOGLE_CLIENT_ID =
  process.env.REACT_APP_GOOGLE_CLIENT_ID ||
  '975949272239-8rlesmj15samt5m84iqltkgqj31ipcr9.apps.googleusercontent.com';


