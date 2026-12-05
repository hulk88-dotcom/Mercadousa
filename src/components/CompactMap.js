import React, { useMemo, useRef, useState } from 'react';
import { Image, Linking, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

const TILE = 256;
const HEIGHT = 190;
const MIN_ZOOM = 2;
const MAX_ZOOM = 15;
const USA = { latitude: 39.5, longitude: -98.35 };
const TILE_HEADERS = { 'User-Agent': 'MercadoUSA (https://github.com/hulk88-dotcom/Mercadousa)' };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wrap = (value, size) => ((value % size) + size) % size;

export function mapPoint({ latitude, longitude }, zoom) {
  const size = TILE * 2 ** zoom;
  const radians = clamp(Number(latitude), -85.05112878, 85.05112878) * Math.PI / 180;
  return {
    x: wrap((Number(longitude) + 180) / 360 * size, size),
    y: clamp((0.5 - Math.asinh(Math.tan(radians)) / (2 * Math.PI)) * size, 0, size),
  };
}

export function hasCoordinates(item) {
  return item.latitude != null && item.longitude != null &&
    String(item.latitude).trim() !== '' && String(item.longitude).trim() !== '' &&
    Math.abs(Number(item.latitude)) <= 90 && Math.abs(Number(item.longitude)) <= 180;
}

export default function CompactMap({ origin, radius, listings, onSelect, onDrag, say, colors, expanded=false }) {
  const initialZoom = origin ? clamp(Math.floor(Math.log2(2800 / radius)), 4, MAX_ZOOM) : 3;
  const [camera, setCamera] = useState(() => ({ ...mapPoint(origin || USA, initialZoom), zoom: initialZoom }));
  const [width, setWidth] = useState(0);
  const [height,setHeight]=useState(HEIGHT);
  const [selection, setSelection] = useState(null);
  const liveCamera = useRef(camera);
  const dragStart = useRef(camera);
  const pinch = useRef(null);
  const wasPinching = useRef(false);
  const panOffset = useRef({x:0,y:0});
  const distance = touches => Math.hypot(touches[0].pageX-touches[1].pageX,touches[0].pageY-touches[1].pageY);
  const dragHandler = useRef(onDrag);
  dragHandler.current = onDrag;

  function move(next) {
    const size = TILE * 2 ** next.zoom;
    const normalized = { ...next, x: wrap(next.x, size), y: clamp(next.y, 0, size) };
    liveCamera.current = normalized;
    setCamera(normalized);
  }

  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponderCapture: e => e.nativeEvent.touches.length >= 2,
    onMoveShouldSetPanResponderCapture: (e, gesture) => e.nativeEvent.touches.length >= 2 || Math.abs(gesture.dx) > 8 || Math.abs(gesture.dy) > 8,
    onPanResponderGrant: (e) => {
      pinch.current = e.nativeEvent.touches.length>=2 ? {distance:Math.max(1,distance(e.nativeEvent.touches)),camera:liveCamera.current}:null;
      wasPinching.current=!!pinch.current;
      panOffset.current={x:0,y:0};
      dragStart.current = liveCamera.current;
      dragHandler.current(true);
    },
    onPanResponderMove: (e, gesture) => {
      const touches=e.nativeEvent.touches;
      if(touches.length>=2){
        if(!pinch.current)pinch.current={distance:Math.max(1,distance(touches)),camera:liveCamera.current};
        wasPinching.current=true;
        const start=pinch.current.camera;
        const zoom=clamp(start.zoom+Math.round(Math.log2(Math.max(1,distance(touches))/pinch.current.distance)),MIN_ZOOM,MAX_ZOOM);
        const scale=2**(zoom-start.zoom);
        if(zoom!==liveCamera.current.zoom)move({x:start.x*scale,y:start.y*scale,zoom});
        return;
      }
      if(wasPinching.current){pinch.current=null;wasPinching.current=false;dragStart.current=liveCamera.current;panOffset.current={x:gesture.dx,y:gesture.dy};}
      const start = dragStart.current;
      move({ ...start, x: start.x - gesture.dx+panOffset.current.x, y: start.y - gesture.dy+panOffset.current.y });
    },
    onPanResponderRelease: () => dragHandler.current(false),
    onPanResponderTerminate: () => dragHandler.current(false),
    onPanResponderTerminationRequest: () => false,
  }), []);

  function zoomBy(delta) {
    const zoom = clamp(camera.zoom + delta, MIN_ZOOM, MAX_ZOOM);
    const scale = 2 ** (zoom - camera.zoom);
    move({ x: camera.x * scale, y: camera.y * scale, zoom });
  }

  const tiles = [];
  const groups = new Map();
  const count = 2 ** camera.zoom;
  const world = count * TILE;
  const left = camera.x - width / 2;
  const top = camera.y - height / 2;
  const toScreen = ({ x, y }) => ({
    x: wrap(x - camera.x + world / 2, world) - world / 2 + width / 2,
    y: y - top,
  });
  const center = origin && toScreen(mapPoint(origin, camera.zoom));
  const radiusPixels = origin && radius * world / (24901 * Math.cos(origin.latitude * Math.PI / 180));

  if (width > 0) {
    for (let x = Math.floor(left / TILE); x <= Math.floor((left + width - 1) / TILE); x++) {
      for (let y = Math.max(0, Math.floor(top / TILE)); y < count && y <= Math.floor((top + height - 1) / TILE); y++) {
        const uri = `https://tile.openstreetmap.org/${camera.zoom}/${wrap(x, count)}/${y}.png`;
        tiles.push(<Image key={`${camera.zoom}/${x}/${y}`} source={{ uri, headers: TILE_HEADERS }}
          fadeDuration={0} style={[styles.tile, { left: x * TILE - left, top: y * TILE - top }]}/>);
      }
    }
    listings.filter(hasCoordinates).forEach(item => {
      const point = toScreen(mapPoint(item, camera.zoom));
      if (point.x < 16 || point.x > width - 16 || point.y < 16 || point.y > height - 16) return;
      const key = `${Math.round(point.x / 34)}/${Math.round(point.y / 34)}`;
      if (!groups.has(key)) groups.set(key, { point, items: [] });
      groups.get(key).items.push(item);
    });
  }

  const selectedItems = selection?.filter(id => listings.some(item => item.id === id)) || [];
  const [index, setIndex] = useState(0);
  const selected = listings.find(item => item.id === selectedItems[index % selectedItems.length]);

  const light = colors?.light;
  const controlStyle = [styles.control, light && { backgroundColor: colors.white }];
  const labelStyle = [styles.lightText, light && { color: colors.green }];

  return (
    <View style={expanded?{flex:1}:undefined}>
      <View style={[styles.map,expanded&&{flex:1,height:undefined}]} onLayout={event => {setWidth(event.nativeEvent.layout.width);setHeight(event.nativeEvent.layout.height);}} {...pan.panHandlers}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {tiles}
          {center && <>
            <View style={[styles.area, light && {backgroundColor: '#14543D33', borderColor: colors.green}, { left: center.x - radiusPixels, top: center.y - radiusPixels, width: radiusPixels * 2, height: radiusPixels * 2, borderRadius: radiusPixels }]}/>
            <View style={[styles.center, { left: center.x - 5, top: center.y - 5 }]}/>
          </>}
        </View>
        {[...groups].map(([key, { point, items }]) => (
          <Pressable key={key} style={[styles.pin, light && {backgroundColor: colors.green, borderColor: colors.green}, { left: point.x - 16, top: point.y - 16 }]}
            accessibilityRole="button" accessibilityLabel={items.length === 1 ? items[0].title : `${items.length} ${say('anuncios', 'listings')}`}
            onPress={() => { setSelection(items.map(item => item.id)); setIndex(0); }}>
            <Text style={[styles.darkText, light && {color: colors.onAccent}]}>{items.length > 1 ? items.length : '⌖'}</Text>
          </Pressable>
        ))}
        <View style={styles.controls}>
          <Pressable style={controlStyle} accessibilityRole="button" accessibilityLabel={say('Acercar', 'Zoom in')}
            disabled={camera.zoom === MAX_ZOOM} onPress={() => zoomBy(1)}><Text style={labelStyle}>+</Text></Pressable>
          <Pressable style={controlStyle} accessibilityRole="button" accessibilityLabel={say('Alejar', 'Zoom out')}
            disabled={camera.zoom === MIN_ZOOM} onPress={() => zoomBy(-1)}><Text style={labelStyle}>−</Text></Pressable>
          <Pressable style={controlStyle} accessibilityRole="button" accessibilityLabel={say('Centrar mapa', 'Center map')}
            onPress={() => move({ ...mapPoint(origin || USA, initialZoom), zoom: initialZoom })}><Text style={labelStyle}>⌖</Text></Pressable>
        </View>
        <Pressable style={styles.attribution} accessibilityRole="link" onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright').catch(() => {})}>
          <Text style={styles.credit}>© OpenStreetMap</Text>
        </Pressable>
      </View>
      {selected && <View style={styles.result}>
        <Pressable style={styles.resultTitle} accessibilityRole="button" onPress={() => onSelect(selected)}>
          <Text numberOfLines={2} style={labelStyle}>{selected.title} ›</Text>
        </Pressable>
        {selectedItems.length > 1 && <Pressable style={controlStyle} accessibilityRole="button"
          accessibilityLabel={say('Siguiente anuncio', 'Next listing')} onPress={() => setIndex(value => value + 1)}>
          <Text style={labelStyle}>{index % selectedItems.length + 1}/{selectedItems.length} ›</Text>
        </Pressable>}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: HEIGHT, backgroundColor: '#dce8eb', borderRadius: 12, overflow: 'hidden' },
  tile: { position: 'absolute', width: TILE, height: TILE },
  area: { position: 'absolute', backgroundColor: '#d4af3744', borderColor: '#795900', borderWidth: 2 },
  center: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#121212', borderColor: '#fff', borderWidth: 2 },
  pin: { position: 'absolute', width: 32, height: 32, borderRadius: 16, borderColor: '#121212', borderWidth: 1, backgroundColor: '#d4af37', alignItems: 'center', justifyContent: 'center' },
  controls: { position: 'absolute', right: 6, top: 6, gap: 3 },
  control: { minWidth: 42, minHeight: 42, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#202020', borderRadius: 6 },
  attribution: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#fff', paddingHorizontal: 4, paddingVertical: 2 },
  credit: { color: '#222', fontSize: 10 },
  darkText: { color: '#121212', fontWeight: '800' },
  lightText: { color: '#fff', fontWeight: '700' },
  result: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  resultTitle: { flex: 1, paddingVertical: 10, paddingRight: 8 },
});
