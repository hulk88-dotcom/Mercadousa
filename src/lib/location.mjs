export const MIN_RADIUS = 1;
export const MAX_RADIUS = 100;
export const DEFAULT_RADIUS = 25;
export const LOCATION_STORAGE_KEY = 'mercadousa.searchLocation';
const EARTH_RADIUS = 3958.8;
const radians = Math.PI / 180;

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const wrap = (value, size) => ((value % size) + size) % size;
export const clampRadius = value => clamp(Math.round(Number(value) || MIN_RADIUS), MIN_RADIUS, MAX_RADIUS);

export function hasCoordinates(item) {
  return item?.latitude != null && item.longitude != null &&
    String(item.latitude).trim() !== '' && String(item.longitude).trim() !== '' &&
    Math.abs(Number(item.latitude)) <= 90 && Math.abs(Number(item.longitude)) <= 180;
}

export function miles(a, b) {
  const d = Math.sin((b.latitude - a.latitude) * radians / 2) ** 2 +
    Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians) *
    Math.sin((b.longitude - a.longitude) * radians / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(clamp(d, 0, 1)));
}

export function insideSearchRadius(origin, item, radius) {
  return !origin || (hasCoordinates(item) && miles(origin, item) <= radius);
}

export function readSearchLocation(raw) {
  const saved = JSON.parse(raw);
  return {
    origin: hasCoordinates(saved?.origin) ? saved.origin : null,
    radius: saved?.radius == null ? DEFAULT_RADIUS : clampRadius(saved.radius),
  };
}

export function radiusBoundary(origin, radius) {
  const latitude = Number(origin.latitude) * radians;
  const longitude = Number(origin.longitude);
  const arc = radius / EARTH_RADIUS;
  return Array.from({ length: 64 }, (_, index) => {
    const bearing = index * 2 * Math.PI / 64;
    const nextLatitude = Math.asin(Math.sin(latitude) * Math.cos(arc) +
      Math.cos(latitude) * Math.sin(arc) * Math.cos(bearing));
    const offset = Math.atan2(Math.sin(bearing) * Math.sin(arc) * Math.cos(latitude),
      Math.cos(arc) - Math.sin(latitude) * Math.sin(nextLatitude));
    return { latitude: nextLatitude / radians, longitude: longitude + offset / radians };
  });
}
