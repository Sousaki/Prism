import { DEFAULT_PARAMS, PARAM_KEYS } from '../presets';

export function encodeSettings(params, shape) {
  const payload = { ...params, shape };
  const json = JSON.stringify(payload);
  return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSettings(hash) {
  if (!hash) return null;
  try {
    const padded = hash.replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), '='));
    const data = JSON.parse(json);

    const params = {};
    for (const key of PARAM_KEYS) {
      if (typeof data[key] === 'number') params[key] = data[key];
    }

    return {
      params: { ...DEFAULT_PARAMS, ...params },
      shape: ['blob', 'crystal', 'sphere', 'ring'].includes(data.shape) ? data.shape : 'blob',
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(params, shape) {
  const encoded = encodeSettings(params, shape);
  const url = new URL(window.location.href);
  url.hash = `settings=${encoded}`;
  return url.toString();
}

export function readShareFromUrl() {
  const match = window.location.hash.match(/settings=([^&]+)/);
  return decodeSettings(match?.[1]);
}
