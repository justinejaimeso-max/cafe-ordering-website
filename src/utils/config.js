const serverUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const API_BASE = serverUrl ? `${serverUrl}/api` : '/api';

export const UPLOADS_BASE = serverUrl;

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) {
    return serverUrl ? `${serverUrl}${url}` : url;
  }
  return url;
}

export const isNativeApp = import.meta.env.VITE_PLATFORM === 'app';
