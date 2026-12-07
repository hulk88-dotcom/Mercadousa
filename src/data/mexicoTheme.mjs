export const ROTATION_INTERVAL = 10 * 60 * 1000;

export function normalizeColor(value) {
  const hex = typeof value === 'string' ? value.trim().replace(/^#/, '') : '';
  return /^[a-f0-9]{6}$/i.test(hex) ? '#' + hex.toUpperCase() : null;
}

export function readMexicoTheme(raw, photos) {
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    saved = null;
  }
  const country = ['mx', 'us'].includes(saved?.country) ? saved.country : 'both';
  const available = photosForCountry(photos, country);
  const validPhoto = available.some(photo => photo.id === saved?.photoId);
  return {
    enabled: saved?.enabled !== false,
    rotation: saved?.rotation !== false,
    country,
    mode: validPhoto && ['manual', 'pinned'].includes(saved.mode) ? saved.mode : 'auto',
    photoId: validPhoto ? saved.photoId : available[0]?.id,
    color: normalizeColor(saved?.color),
  };
}

export function photosForCountry(photos, country) {
  return country === 'both' ? photos : photos.filter(photo => photo.country === country);
}

export function mexicoPhoto(photos, preferences, period, rotationAllowed = true) {
  const available = photosForCountry(photos, preferences.country);
  if (preferences.mode !== 'auto' || !preferences.rotation || !rotationAllowed) {
    return available.find(photo => photo.id === preferences.photoId) ?? available[0];
  }
  return available[((period % available.length) + available.length) % available.length];
}

export function sharedSceneryPhoto(photos, period, enabled) {
  return enabled ? photos[period % photos.length] : photos[0];
}

export function accentText(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000000' : '#FFFFFF';
}
