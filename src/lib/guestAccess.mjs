import { publicListingOrigin } from './publicListings.mjs';

export function accountUser(sessionUser, previewMode) {
  return previewMode === 'guest' || sessionUser?.is_anonymous ? null : sessionUser;
}

export function isAccountLink(url) {
  if (typeof url !== 'string') return false;
  const prefix = ['mercadousa://', publicListingOrigin + '/'].find(value => url.startsWith(value));
  if (!prefix) return false;
  const path = url.slice(prefix.length).split(/[?#]/, 1)[0];
  try {
    const route = decodeURIComponent(path).replace(/^\/+/, '').split('/')[0].toLowerCase();
    return /^(settings|preferences|account|profile|edit-profile|notifications|messages|conversations|favorites|saved|create|publish|sell|premium|admin|admin-preview|scenery-admin|payments|orders|services)$/.test(route);
  } catch {
    return false;
  }
}
