export const ROTATION_HOUR = 60 * 60 * 1000;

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
  const validPhoto = photos.some(photo => photo.id === saved?.photoId);
  return {
    enabled: saved?.enabled === true,
    mode: validPhoto && ['manual', 'pinned'].includes(saved.mode) ? saved.mode : 'auto',
    photoId: validPhoto ? saved.photoId : photos[0]?.id,
    color: normalizeColor(saved?.color),
  };
}

export function mexicoPhoto(photos, preferences, hour) {
  const index = ((hour % photos.length) + photos.length) % photos.length;
  return (preferences.mode === 'auto' ? null : photos.find(photo => photo.id === preferences.photoId))
    || photos[index];
}

export function accentText(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000000' : '#FFFFFF';
}
