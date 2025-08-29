// Centralized runtime configuration
// Prefer environment variables; fall back to sensible defaults for local dev

export const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000';

export const GOOGLE_CLIENT_ID =
  process.env.REACT_APP_GOOGLE_CLIENT_ID ||
  '975949272239-8rlesmj15samt5m84iqltkgqj31ipcr9.apps.googleusercontent.com';


