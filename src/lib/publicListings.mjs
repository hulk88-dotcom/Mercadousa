export const publicListingOrigin = 'https://mercadousa.dreamycouch32.chatgpt.site';
export const listingIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export function publicListingUrl(id) {
  return typeof id === 'string' && listingIdPattern.test(id)
    ? publicListingOrigin + '/listing/' + id.toLowerCase() : null;
}

export function listingIdFromUrl(url) {
  if (typeof url !== 'string') return null;
  const prefixes = [publicListingOrigin + '/listing/', 'mercadousa://listing/'];
  const prefix = prefixes.find(value => url.startsWith(value));
  if (!prefix) return null;
  const id = url.slice(prefix.length).split(/[?#]/, 1)[0];
  return listingIdPattern.test(id) ? id.toLowerCase() : null;
}
