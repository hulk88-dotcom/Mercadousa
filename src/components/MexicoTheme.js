import React, { useEffect, useState } from 'react';
import { AppState, FlatList, Image, Linking, Modal, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { mexicoPhotos } from '../data/mexicoPhotos';
import { accentText, mexicoPhoto, normalizeColor, ROTATION_HOUR } from '../data/mexicoTheme.mjs';

const SWATCHES = ['#14543D', '#D4AF37', '#101820', '#FFFFFF', '#D52C42', '#ED6A24', '#F6C344', '#8EAD32', '#039D75', '#108BA6', '#2360BF', '#7C51C4', '#BB4A92', '#814931', '#667486'];

export function useMexicoHour() {
  const [hour, setHour] = useState(() => Math.floor(Date.now() / ROTATION_HOUR));
  useEffect(() => {
    let timer;
    function sync() {
      clearTimeout(timer);
      const now = Date.now();
      setHour(Math.floor(now / ROTATION_HOUR));
      timer = setTimeout(sync, ROTATION_HOUR - now % ROTATION_HOUR);
    }
    sync();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') sync();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
  return hour;
}

function openLink(url) {
  Linking.openURL(url).catch(() => {});
}

export function MexicoPhotoBanner({photo, colors, say, height = 65}) {
  if (!photo) return null;
  return (
    <View style={[ui.banner, {height, backgroundColor: colors.white}]}>
      <Image source={photo.image} accessibilityLabel={photo.place} style={ui.bannerImage} resizeMode="cover"/>
      <Pressable accessibilityRole="link" accessibilityLabel={say('Créditos de la fotografía', 'Photo credits') + ' · ' + photo.place} onPress={() => openLink(photo.source)} style={ui.bannerCredit}>
        <Text style={ui.bannerText} numberOfLines={1}>{photo.place} · {photo.author} · {photo.license}</Text>
      </Pressable>
    </View>
  );
}

export default function MexicoTheme({preferences, colors, say, onApply, onClose}) {
  const [draft, setDraft] = useState(preferences);
  const [hex, setHex] = useState(preferences.color || '');
  const [credits, setCredits] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const hour = useMexicoHour();
  const current = mexicoPhoto(mexicoPhotos, draft, hour);
  const color = normalizeColor(hex);
  const valid = !hex.trim() || !!color;
  const ink = {color: colors.navy};
  const muted = {color: colors.muted};
  const surface = {backgroundColor: colors.white, borderColor: colors.line};
  const selectedBorder = {borderColor: colors.green};
  const accent = color || colors.green;

  function select(photo) {
    setDraft(value => ({...value, enabled: true, mode: 'manual', photoId: photo.id}));
  }

  async function apply() {
    if (!valid || saving) return;
    setError(false);
    setSaving(true);
    try {
      await onApply({...draft, color});
      onClose();
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={[ui.screen, {backgroundColor: colors.bg}]}>
          <View style={[ui.bar, {borderColor: colors.line}]}>
            <Text accessibilityRole="header" style={[ui.heading, ink]}>{say('Personalización de temas', 'Theme customization')}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={say('Cerrar', 'Close')} onPress={onClose} hitSlop={6} style={ui.close}>
              <Text style={[ui.heading, ink]}>×</Text>
            </Pressable>
          </View>
          <FlatList
            data={mexicoPhotos}
            keyExtractor={photo => photo.id}
            numColumns={2}
            windowSize={5}
            columnWrapperStyle={ui.columns}
            contentContainerStyle={ui.list}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <View style={ui.controls}>
                <View style={ui.row}>
                  <Text accessibilityRole="header" style={[ui.heading, ink]}>{say('México hermoso', 'Beautiful Mexico')}</Text>
                  <Switch accessibilityLabel={say('Mostrar fotografía en el tema', 'Show photo in theme')} value={draft.enabled} onValueChange={enabled => setDraft(value => ({...value, enabled}))}/>
                </View>
                <MexicoPhotoBanner photo={current} colors={colors} say={say} height={145}/>
                <View style={ui.actions}>
                  <Pressable accessibilityRole="button" accessibilityState={{selected: draft.mode === 'auto'}} style={[ui.option, surface, draft.mode === 'auto' && selectedBorder]} onPress={() => setDraft(value => ({...value, enabled: true, mode: 'auto'}))}>
                    <Text style={[ui.bold, ink]}>{say('Rotar cada hora', 'Rotate hourly')}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{selected: draft.mode === 'pinned'}} style={[ui.option, surface, draft.mode === 'pinned' && selectedBorder]} onPress={() => setDraft(value => ({...value, enabled: true, mode: value.mode === 'pinned' ? 'manual' : 'pinned', photoId: current.id}))}>
                    <Text style={[ui.bold, ink]}>{draft.mode === 'pinned' ? say('★ Desfijar favorita', '★ Unpin favorite') : say('☆ Fijar favorita', '☆ Pin favorite')}</Text>
                  </Pressable>
                </View>
                <Text accessibilityRole="header" style={[ui.subtitle, ink]}>{say('Color de acento', 'Accent color')}</Text>
                <View style={ui.swatches}>
                  {SWATCHES.map(swatch => (
                    <Pressable key={swatch} accessibilityRole="button" accessibilityLabel={swatch} accessibilityState={{selected: color === swatch}} onPress={() => setHex(swatch)} style={[ui.swatch, {backgroundColor: swatch, borderColor: color === swatch ? colors.navy : colors.line}]}>
                      {color === swatch && <Text style={{color: accentText(swatch)}}>✓</Text>}
                    </Pressable>
                  ))}
                </View>
                <View style={ui.actions}>
                  <TextInput accessibilityLabel={say('Color hexadecimal', 'Hex color')} placeholder="#RRGGBB" placeholderTextColor={colors.muted} autoCapitalize="characters" autoCorrect={false} maxLength={7} value={hex} onChangeText={setHex} style={[ui.hex, surface, ink]}/>
                  <Pressable accessibilityRole="button" onPress={() => setHex('')} style={[ui.option, surface]}>
                    <Text style={[ui.bold, ink]}>{say('Predeterminado', 'Default')}</Text>
                  </Pressable>
                </View>
                {!valid && <Text style={muted}>{say('Introduce seis dígitos hexadecimales. Ejemplo #14543D', 'Enter six hexadecimal digits, such as #14543D.')}</Text>}
                <Text accessibilityRole="header" style={[ui.subtitle, ink]}>{say('50 paisajes de México', '50 landscapes of Mexico')}</Text>
              </View>
            }
            renderItem={({item}) => {
              const selected = current?.id === item.id;
              return (
                <View style={[ui.card, surface, selected && selectedBorder]}>
                  <Pressable accessibilityRole="button" accessibilityLabel={item.place} accessibilityState={{selected}} onPress={() => select(item)}>
                    <Image source={item.image} style={ui.thumbnail} resizeMode="cover"/>
                    <Text numberOfLines={1} style={[ui.place, ink]}>{item.place}{selected ? draft.mode === 'pinned' ? ' ★' : ' ✓' : ''}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={say('Créditos', 'Credits') + ' · ' + item.place} onPress={() => setCredits(item)} style={ui.credit}>
                    <Text numberOfLines={1} style={muted}>{item.author} · {item.license}</Text>
                  </Pressable>
                </View>
              );
            }}
          />
          <View style={[ui.footer, {borderColor: colors.line}]}>
            {error && <Text accessibilityLiveRegion="polite" style={ink}>{say('No se pudo guardar el tema. Inténtalo de nuevo.', 'The theme could not be saved. Try again.')}</Text>}
            <Pressable accessibilityRole="button" accessibilityState={{disabled: !valid || saving}} disabled={!valid || saving} onPress={apply} style={[ui.apply, {backgroundColor: accent, borderColor: colors.line, opacity: valid && !saving ? 1 : 0.55}]}>
              <Text style={[ui.bold, {color: accentText(accent)}]}>{saving ? say('Guardando…', 'Saving…') : say('Aplicar tema', 'Apply theme')}</Text>
            </Pressable>
          </View>
          {credits && (
            <Modal visible transparent animationType="fade" onRequestClose={() => setCredits(null)}>
              <View style={ui.overlay}>
                <View accessibilityViewIsModal style={[ui.creditPanel, surface]}>
                  <Text accessibilityRole="header" style={[ui.heading, ink]}>{credits.place}</Text>
                  <Text style={ink}>{credits.title} · {credits.author}</Text>
                  <Text style={muted}>{credits.cropped
                    ? say('Imagen recortada y redimensionada.', 'Image cropped and resized.')
                    : say('Imagen redimensionada. La vista previa puede recortarse.', 'Image resized. The preview may be cropped.')}</Text>
                  <Pressable accessibilityRole="link" style={ui.link} onPress={() => openLink(credits.source)}><Text style={[ui.bold, ink]}>{say('Ver fotografía original', 'View original photograph')}</Text></Pressable>
                  <Pressable accessibilityRole="link" style={ui.link} onPress={() => openLink(credits.licenseUrl)}><Text style={[ui.bold, ink]}>{credits.license}</Text></Pressable>
                  <Pressable accessibilityRole="button" style={ui.link} onPress={() => setCredits(null)}><Text style={[ui.bold, ink]}>{say('Cerrar créditos', 'Close credits')}</Text></Pressable>
                </View>
              </View>
            </Modal>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const ui = StyleSheet.create({
  screen: {flex: 1},
  bar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1},
  heading: {fontSize: 21, fontWeight: '800'},
  subtitle: {fontSize: 16, fontWeight: '800'},
  close: {padding: 10},
  list: {padding: 14},
  columns: {gap: 10, marginBottom: 10},
  controls: {gap: 10, marginBottom: 10},
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  actions: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  bold: {fontWeight: '800'},
  option: {minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 10, borderWidth: 2},
  swatches: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  swatch: {width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 2},
  hex: {flexGrow: 1, minWidth: 96, minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12},
  banner: {overflow: 'hidden', borderRadius: 10},
  bannerImage: {width: '100%', height: '100%'},
  bannerCredit: {position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#000B'},
  bannerText: {color: '#FFF', fontSize: 11},
  card: {flex: 1, overflow: 'hidden', borderRadius: 12, borderWidth: 2},
  thumbnail: {width: '100%', height: 88},
  place: {paddingHorizontal: 8, paddingTop: 6, fontWeight: '800'},
  credit: {paddingHorizontal: 8, paddingVertical: 6, minHeight: 32},
  footer: {borderTopWidth: 1, padding: 12, gap: 6},
  apply: {minHeight: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 12},
  overlay: {flex: 1, backgroundColor: '#0009', padding: 24, justifyContent: 'center'},
  creditPanel: {borderRadius: 16, padding: 18, borderWidth: 1, gap: 8},
  link: {minHeight: 44, justifyContent: 'center'},
});
