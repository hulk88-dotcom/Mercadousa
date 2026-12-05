import { accentText, normalizeColor } from './mexicoTheme.mjs';

export const DEFAULT_CHAT_LOOK = {
  pattern: 25, mode: 'auto', size: 16, color: '#FFFFFF', background: '#090909',
  sent: '#F2C14E', received: '#263442', sentText: '#111111', padding: 12,
  model: 'classic', fill: 'solid', border: null, borderColor: null, radius: null,
  spacing: 10, width: 88, designRevision: 2,
};

export const BUBBLE_MODELS = [
  ['classic', 'Clásica', 'Classic', 18, 1],
  ['square', 'Cuadrada', 'Square', 4, 1],
  ['pill', 'Cápsula', 'Pill', 32, 0],
  ['tail', 'Cola inferior', 'Bottom tail', 22, 0, ['Bottom']],
  ['flag', 'Bandera', 'Flag', 20, 0, ['Top']],
  ['ticket', 'Boleto', 'Ticket', 14, 2, [], 'dashed'],
  ['dotted', 'Punteada', 'Dotted', 16, 2, [], 'dotted'],
  ['frame', 'Enmarcada', 'Framed', 8, 3],
  ['shadow', 'Con relieve', 'Raised', 12, 0],
  ['panel', 'Panel lateral', 'Side panel', 8, 3, ['Top', 'Bottom']],
  ['leaf', 'Hoja', 'Leaf', 28, 1, ['Top', 'Bottom'], 'solid', true],
  ['soft', 'Suave', 'Soft', 24, 0],
];

export const CHAT_PALETTE = [
  '#FFFFFF','#F5F5F5','#E5E7EB','#CBD5E1','#94A3B8','#64748B','#292929','#111111',
  '#FFE4E6','#FFB9D9','#FF7777','#EF4444','#BE123C','#881337','#382323','#4C0519',
  '#FFF1DB','#FED7AA','#F6A55C','#F97316','#D4AF37','#F2C14E','#A16207','#713F12',
  '#ECFCCB','#BEF264','#77E2A2','#34D399','#15803D','#065F46','#17302A','#14532D',
  '#CFFAFE','#A5F3FC','#2DD4BF','#0891B2','#75BFFF','#2563EB','#263442','#172554',
  '#EDE9FE','#D6A0FF','#A78BFA','#7C3AED','#6B21A8','#4C1D95','#242037','#301934',
  '#FDF2F8','#F9A8D4','#EC4899','#9D174D','#E7D9C7','#BFA58A','#795548','#090909',
];

export function readChatLook(raw) {
  const saved = JSON.parse(raw);
  if (saved?.designRevision !== 2) return DEFAULT_CHAT_LOOK;
  return { ...DEFAULT_CHAT_LOOK, model: saved.square ? 'square' : 'classic', ...saved };
}

const LIGHT_CHAT = {
  background: '#FFFFFF', sent: '#DAEFE3', received: '#F0F2F1',
  color: '#202823', sentText: '#173B2A',
};

const DARK_CHAT = {
  background: '#101211', sent: '#193C2C', received: '#252927',
  color: '#F0F3F1', sentText: '#EDF8F0',
};

export function chatColors(look, appTheme) {
  if (look.mode === 'custom') return look;
  const light = look.mode === 'light' || (look.mode === 'auto' && appTheme.light);
  return {
    ...DEFAULT_CHAT_LOOK,
    ...(light ? LIGHT_CHAT : DARK_CHAT),
    mode: look.mode,
    pattern: null, size: 15, radius: 8, border: 0, spacing: 6, width: 88,
  };
}

function channels(hex) {
  return hex.slice(1).match(/../g).map(channel => parseInt(channel, 16));
}

function luminance(hex) {
  return channels(hex).map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

export function contrastRatio(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function readableText(preferred, surface) {
  const color = normalizeColor(preferred);
  return color && contrastRatio(color, surface) >= 4.5 ? color : accentText(surface);
}

export function rgbColor(values) {
  if (values.some(value => !/^\d{1,3}$/.test(value) || Number(value) > 255)) return null;
  return '#' + values.map(value => Number(value).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function wallpaperBounds(background) {
  return [0, 255].map(endpoint => '#' + channels(background).map(channel =>
    Math.round(channel * 0.92 + endpoint * 0.08).toString(16).padStart(2, '0')
  ).join(''));
}

export function wallpaperOpacity(look) {
  if (look.fill === 'solid') return 1;
  const bounds = wallpaperBounds(look.background);
  return ['#000000', '#FFFFFF'].some(ink => bounds.every(surface => contrastRatio(ink, surface) >= 4.5)) ? 0.08 : 0;
}

export function messageAppearance(look, own, defaultBorder) {
  if (look.mode !== 'custom') {
    const backgroundColor = own ? look.sent : look.received;
    const ink = readableText(own ? look.sentText : look.color, backgroundColor);
    return {
      container: { backgroundColor, borderRadius: look.radius, paddingHorizontal: 11, paddingVertical: 7 },
      ink,
      time: readableText(own ? '#496958' : '#5D6760', backgroundColor),
      text: { color: ink, fontSize: look.size, lineHeight: 21 },
    };
  }

  const [model, , , radius, width, corners = [], borderStyle = 'solid', diagonal] =
    BUBBLE_MODELS.find(entry => entry[0] === look.model) || BUBBLE_MODELS[0];
  const tone = own ? look.sent : look.received;
  const transparent = look.fill === 'transparent';
  const none = look.fill === 'none';
  const surface = transparent || none ? look.background : tone;
  const preferred = own ? look.sentText : look.color;
  const bounds = (transparent || none) && look.pattern != null && wallpaperOpacity(look) ? wallpaperBounds(surface) : [surface];
  const ink = [normalizeColor(preferred), accentText(surface), '#000000', '#FFFFFF'].find(color =>
    color && bounds.every(background => contrastRatio(color, background) >= 4.5));
  const cornerRadius = look.radius ?? radius;
  const side = own ? 'Right' : 'Left';
  const container = none ? { padding: 0 } : {
    padding: look.padding,
    backgroundColor: transparent ? 'transparent' : tone,
    borderRadius: cornerRadius,
    borderWidth: look.border ?? width,
    borderColor: look.borderColor || defaultBorder || ink,
    borderStyle,
    ...(model === 'shadow' && !transparent ? { elevation: 4, shadowOpacity: 0.24, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } } : {}),
  };
  if (!none) corners.forEach((corner, index) => {
    const edge = diagonal && index === 1 ? (own ? 'Left' : 'Right') : side;
    container['border' + corner + edge + 'Radius'] = Math.min(4, cornerRadius);
  });
  return {
    container, ink,
    text: {
      color: ink, fontSize: look.size, lineHeight: look.size + 7,
      fontFamily: look.family, fontWeight: look.weight, fontStyle: look.fontStyle,
    },
  };
}
