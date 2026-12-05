import React, { useState } from 'react';
import { Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BUBBLE_MODELS, CHAT_PALETTE, DEFAULT_CHAT_LOOK, rgbColor } from '../data/chatAppearance.mjs';

const fonts = [
  ['Normal','Normal'], ['Clásica','Classic','serif'], ['Elegante','Elegant','serif','normal','italic'],
  ['Cursiva','Italic',undefined,'normal','italic'], ['Negrita','Bold',undefined,'bold'],
  ['Delgada','Light','sans-serif-light','300'], ['Condensada','Condensed','sans-serif-condensed'],
  ['Redondeada','Rounded','casual'], ['Máquina de escribir','Typewriter','monospace'],
  ['Serif gruesa','Bold serif','serif','bold'], ['Monoespaciada gruesa','Bold mono','monospace','bold'],
  ['Mediana','Medium','sans-serif-medium','500'], ['Serif monoespaciada','Monospace serif','serif-monospace'],
];

function fontFamily(family) {
  if (Platform.OS === 'android' || !family) return family;
  if (family.includes('serif') && !family.startsWith('sans')) return family.includes('mono') ? 'Courier' : 'Georgia';
  if (family === 'monospace') return 'Courier';
  return undefined;
}

export default function ChatAppearanceEditor({
  saved, onSave, onClose, say, colors, styles, patterns, renderPattern, resolveLook, renderWallpaper, renderMessage,
}) {
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState('bubble');
  const [colorKey, setColorKey] = useState('sent');
  const [rgb, setRgb] = useState(null);
  const [samples, setSamples] = useState([
    say('Hola, ¿sigue disponible?', 'Hi, is it available?'), say('Sí, disponible.', 'Yes, it is.'),
  ]);
  const look = resolveLook(draft);
  const edit = fields => setDraft(current => ({ ...current, mode: 'custom', ...fields }));
  const options = (items, selected, choose) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map(([value, title]) => (
        <TouchableOpacity key={String(value)} accessibilityRole="button"
          accessibilityState={{ selected: value === selected }} onPress={() => choose(value)}
          style={{ padding: 10, borderWidth: value === selected ? 2 : 1, borderRadius: 8,
            borderColor: value === selected ? colors.green : colors.line }}>
          <Text style={styles.bodyText}>{title}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
  const stepper = (key, label, min, max, step) => {
    const current = draft[key];
    const model = BUBBLE_MODELS.find(entry => entry[0] === draft.model) || BUBBLE_MODELS[0];
    const value = current ?? (key === 'radius' ? model[3] : model[4]);
    return <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <Text style={[styles.bodyText, { flex: 1 }]}>{label}</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Reducir ', 'Decrease ') + label}
        disabled={value <= min} onPress={() => edit({ [key]: Math.max(min, value - step) })} style={{ padding: 12 }}>
        <Text style={styles.bodyText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.bodyText}>{value}{key === 'width' ? '%' : ''}</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Aumentar ', 'Increase ') + label}
        disabled={value >= max} onPress={() => edit({ [key]: Math.min(max, value + step) })} style={{ padding: 12 }}>
        <Text style={styles.bodyText}>+</Text>
      </TouchableOpacity>
    </View>;
  };
  const chooseColor = value => {
    if (colorKey === 'background') edit({ background: value, pattern: null });
    else edit({ [colorKey]: value });
  };
  const rgbValue = rgb && rgbColor(rgb);
  async function apply() {
    setSaving(true);
    try {
      if (await onSave(draft)) onClose();
    } finally {
      setSaving(false);
    }
  }

  return <Modal animationType="slide" onRequestClose={() => { if (!saving) onClose(); }}>
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { flex: 1 }]}>{say('Apariencia de conversaciones', 'Chat appearance')}</Text>
        <TouchableOpacity accessibilityRole="button" disabled={saving} onPress={onClose} style={{ padding: 10 }}>
          <Text style={styles.bodyText}>{say('Cerrar', 'Close')}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.bodyText}>{say('Vista previa · toca un mensaje para editarlo', 'Preview · tap a message to edit it')}</Text>
      <View style={{ backgroundColor: look.background, borderRadius: 12, overflow: 'hidden', maxHeight: '27%' }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: look.spacing }}>
          {renderWallpaper(look, draft.mode, true)}
          {samples.map((sample, index) => {
            const appearance = renderMessage(look, index === 1);
            return <View key={index} style={[{ alignSelf: index ? 'flex-end' : 'flex-start', maxWidth: look.width + '%', width: draft.mode === 'custom' ? undefined : look.width + '%' }, appearance.container]}>
              <TextInput accessibilityLabel={index ? say('Mensaje enviado de ejemplo', 'Sample sent message') : say('Mensaje recibido de ejemplo', 'Sample received message')}
                multiline maxLength={100} value={sample} onChangeText={value => setSamples(current => current.map((text, i) => i === index ? value : text))}
                style={[appearance.text, { padding: 0, minWidth: 40 }]} />
            </View>;
          })}
        </ScrollView>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12, paddingBottom: 12 }}>
        {options([['auto',say('Automático','Automatic')],['light',say('Blanco','Light')],['dark',say('Oscuro','Dark')],['custom',say('Personalizado','Custom')]],
          draft.mode, mode => setDraft(current => ({ ...current, mode })))}
        {options([['bubble',say('Burbujas','Bubbles')],['colors',say('Colores','Colors')],['text',say('Letras','Fonts')],['wallpaper',say('Fondos','Wallpapers')]], section, setSection)}
        {section === 'bubble' && <>
          {options(BUBBLE_MODELS.map(([model, es, en]) => [model, say(es, en)]), draft.model,
            model => edit({ model, radius: null, border: null }))}
          {options([['solid',say('Sólidas','Solid')],['transparent',say('Transparentes','Transparent')],['none',say('Sin burbujas','No bubbles')]], draft.fill, fill => edit({ fill }))}
          {draft.fill !== 'none' && <>
            {stepper('padding',say('Relleno de burbuja','Bubble padding'),0,28,2)}
            {stepper('border',say('Grosor del borde','Border thickness'),0,6,1)}
            {stepper('radius',say('Redondeado','Corner radius'),0,36,2)}
          </>}
          {stepper('width',say('Ancho máximo','Maximum width'),42,98,4)}
          {stepper('spacing',say('Separación entre mensajes','Message spacing'),0,30,2)}
        </>}
        {section === 'text' && <>
          {stepper('size',say('Tamaño de letra','Text size'),12,32,1)}
          {options(fonts.map(([es,en], index) => [index,say(es,en)]), fonts.findIndex(([, , family, weight, style]) =>
            fontFamily(family) === draft.family && (weight || 'normal') === (draft.weight || 'normal') && (style || 'normal') === (draft.fontStyle || 'normal')),
          index => {
            const [, , family, weight, fontStyle] = fonts[index];
            edit({ family: fontFamily(family), weight, fontStyle });
          })}
        </>}
        {section === 'wallpaper' && <>
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton}
            onPress={() => { setColorKey('background'); setRgb(null); setSection('colors'); }}>
            <Text style={styles.secondaryText}>{say('Elegir fondo de color sólido','Choose a solid background')}</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {patterns.map((pattern, index) => (
              <TouchableOpacity key={index} accessibilityRole="button" accessibilityState={{ selected: draft.pattern === index }}
                onPress={() => edit({ pattern: index, background: pattern[3] })}
                style={{ width: '31%', padding: 4, borderWidth: 2, borderRadius: 8, borderColor: draft.pattern === index ? colors.green : colors.line }}>
                <View style={{ height: 52, overflow: 'hidden' }}>{renderPattern(index, true)}</View>
                <Text style={{ color: colors.navy, fontSize: 12, textAlign: 'center' }}>{say(pattern[1], pattern[2])}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>}
        {section === 'colors' && <>
          {options([['sent',say('Burbuja enviada','Sent bubble')],['received',say('Burbuja recibida','Received bubble')],
            ['sentText',say('Letra enviada','Sent text')],['color',say('Letra recibida','Received text')],
            ['borderColor',say('Borde','Border')],['background',say('Fondo','Background')]], colorKey,
            key => { setColorKey(key); setRgb(null); })}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {CHAT_PALETTE.map(color => (
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={color} key={color}
                accessibilityState={{ selected: draft[colorKey] === color }} onPress={() => { chooseColor(color); setRgb(null); }}
                style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: color, borderWidth: draft[colorKey] === color ? 3 : 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
                {draft[colorKey] === color && <Text style={{ color: '#111', backgroundColor: '#fff', borderRadius: 8 }}> ✓ </Text>}
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton}
            onPress={() => setRgb((draft[colorKey] || '#000000').slice(1).match(/../g).map(byte => String(parseInt(byte, 16))))}>
            <Text style={styles.secondaryText}>{say('Color RGB personalizado','Custom RGB color')}</Text>
          </TouchableOpacity>
          {rgb && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {['R','G','B'].map((name, index) => <View key={name} style={{ flex: 1 }}>
              <Text style={styles.bodyText}>{name}</Text>
              <TextInput accessibilityLabel={name + ' (0–255)'} value={rgb[index]} keyboardType="number-pad" maxLength={3}
                onChangeText={value => {
                  const next = rgb.map((channel, i) => i === index ? value : channel);
                  setRgb(next);
                  const color = rgbColor(next);
                  if (color) chooseColor(color);
                }} style={styles.fieldInput} />
            </View>)}
            <View accessibilityLabel={rgbValue || say('RGB inválido','Invalid RGB')} style={{ width: 30, height: 30, borderWidth: 1, borderColor: colors.line, backgroundColor: rgbValue || colors.bg }} />
          </View>}
          {rgb && !rgbValue && <Text style={styles.bodyText}>{say('Escribe valores del 0 al 255.', 'Enter values from 0 to 255.')}</Text>}
        </>}
      </ScrollView>
      <View style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8, paddingBottom: 6 }}>
        <TouchableOpacity accessibilityRole="button" disabled={saving} style={styles.secondaryButton}
          onPress={() => { setDraft(DEFAULT_CHAT_LOOK); setRgb(null); }}>
          <Text style={styles.secondaryText}>{say('Restaurar diseño original','Restore original design')}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: saving || !!rgb && !rgbValue }}
          disabled={saving || !!rgb && !rgbValue} style={styles.primaryButton} onPress={apply}>
          <Text style={styles.primaryText}>{saving ? say('Guardando…','Saving…') : say('Aplicar cambios','Apply changes')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  </Modal>;
}
