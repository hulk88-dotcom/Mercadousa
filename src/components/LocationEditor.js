import React, { useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import CompactMap from './CompactMap';
import { clampRadius, hasCoordinates, insideSearchRadius } from '../lib/location.mjs';

const presets = [5, 10, 25, 50, 100];

export default function LocationEditor({ origin, zip, radius, listings, locate, apply, close, select, say, colors, styles }) {
  const [point, setPoint] = useState(origin);
  const [zipDraft, setZipDraft] = useState(origin?.zip || zip);
  const [distance, setDistance] = useState(radius);
  const [distanceText, setDistanceText] = useState(String(radius));
  const [suggested, setSuggested] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [trackWidth, setTrackWidth] = useState(1);
  const [pending, setPending] = useState(false);
  const active = useRef(true);
  const requestPending = useRef(false);
  const shownListings = useMemo(() => listings.filter(item =>
    hasCoordinates(item) && insideSearchRadius(point, item, distance)), [listings, point, distance]);

  function updateDistance(value) {
    const next = clampRadius(value);
    setDistance(next);
    setDistanceText(String(next));
  }

  function end() {
    active.current = false;
    Keyboard.dismiss();
    close();
  }

  async function resolveLocation(action) {
    if (requestPending.current) return;
    requestPending.current = true;
    setPending(true);
    Keyboard.dismiss();
    try {
      let next;
      if (action === 'gps') {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!permission.granted) {
          throw new Error(say('Permite el acceso a la ubicación o busca un código postal.',
            'Allow location access or search by ZIP code.'));
        }
        const recent = await Location.getLastKnownPositionAsync({ maxAge: 15000, requiredAccuracy: 150 });
        let timer;
        try {
          const { coords } = recent || await Promise.race([
            Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High, mayShowUserSettingsDialog: false }),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error(say('No se pudo obtener la ubicación. Revisa el GPS o busca un código postal.',
                'Location is unavailable. Check GPS or search by ZIP code.'))), 25000);
            }),
          ]);
          next = { latitude: coords.latitude, longitude: coords.longitude, source: 'gps' };
        } finally {
          clearTimeout(timer);
        }
      } else if (action === 'apply' && point && (point.zip || '') === zipDraft) {
        next = point;
      } else if (!zipDraft && action === 'apply') {
        next = null;
      } else {
        next = { ...await locate(zipDraft), zip: zipDraft };
      }
      if (!active.current) return;
      if (action === 'apply') {
        await apply(next, distance);
        end();
      } else {
        setPoint(next);
        if (action === 'gps') setZipDraft('');
      }
    } catch (error) {
      if (active.current) Alert.alert(say('Ubicación','Location'), error.message);
    } finally {
      requestPending.current = false;
      if (active.current) setPending(false);
    }
  }

  const selectTrack = event => updateDistance(1 + 99 * event.nativeEvent.locationX / trackWidth);
  const ratio = (distance - 1) / 99;
  const pointLabel = point?.source === 'gps' ? say('Ubicación actual','Current location') :
    [point?.city, point?.state, point?.zip].filter(Boolean).join(' · ');

  return <Modal visible animationType="slide" onRequestClose={() => fullscreen ? setFullscreen(false) : end()}>
    <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:colors.bg,paddingHorizontal:12,paddingBottom:8}}>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
        <Pressable accessibilityRole="button" accessibilityLabel={say('Cerrar','Close')} onPress={end} style={{padding:10}}>
          <Ionicons name="close" size={24} color={colors.green}/>
        </Pressable>
        <Text style={styles.sectionTitle}>{say('Ubicación','Location')}</Text>
        <View style={{width:44}}/>
      </View>
      {!fullscreen && <View style={{gap:6,marginBottom:8}}>
        <View style={{flexDirection:'row',gap:8,alignItems:'center'}}>
          <TextInput value={zipDraft} onChangeText={value => setZipDraft(value.replace(/\D/g,'').slice(0,5))}
            editable={!pending} keyboardType="number-pad" accessibilityLabel={say('Código postal','ZIP code')}
            placeholder={say('Código postal de EE. UU.','US ZIP code')} placeholderTextColor={colors.muted}
            onSubmitEditing={() => resolveLocation('zip')} style={[styles.fieldInput,{flex:1,marginBottom:0}]}/>
          <Pressable accessibilityRole="button" disabled={pending} onPress={() => resolveLocation('zip')}
            style={[styles.primaryButton,{marginTop:0,paddingHorizontal:12}]}>
            <Text style={styles.primaryText}>{say('Buscar','Search')}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={say('Usar mi ubicación actual','Use my current location')}
            disabled={pending} onPress={() => resolveLocation('gps')}
            style={{padding:11,borderRadius:11,borderWidth:1,borderColor:colors.line,backgroundColor:colors.white}}>
            <Ionicons name="locate-outline" size={22} color={colors.green}/>
          </Pressable>
        </View>
        {!!pointLabel && <Text accessibilityLiveRegion="polite" style={styles.muted}>{pointLabel}</Text>}
      </View>}
      <CompactMap origin={point} radius={distance} listings={shownListings} colors={colors} say={say}
        fullscreen={fullscreen} onFullscreen={() => { Keyboard.dismiss(); setFullscreen(value => !value); }}
        onSelect={item => { end(); select(item); }}/>
      {!fullscreen && <View style={{gap:5,paddingTop:6}}>
        <View style={{flexDirection:'row',gap:5}}>
          {[[true,say('Recomendado','Suggested')],[false,say('Personalizado','Custom')]].map(([value, label]) =>
            <Pressable key={label} accessibilityRole="radio" accessibilityState={{checked:suggested===value}}
              onPress={() => { setSuggested(value); if (value) updateDistance(25); }}
              style={[styles.categoryPill,{flex:1,alignItems:'center',marginRight:0},suggested===value&&styles.categoryActive]}>
              <Text style={[styles.categoryText,suggested===value&&styles.categoryTextActive]}>{label}{value ? ' · 25 mi' : ''}</Text>
            </Pressable>)}
        </View>
        <View style={{flexDirection:'row',gap:5}}>
          {presets.map(value => <Pressable key={value} accessibilityRole="button"
            accessibilityState={{selected:distance===value}} onPress={() => { setSuggested(false); updateDistance(value); }}
            style={[styles.categoryPill,{flex:1,alignItems:'center',marginRight:0,paddingHorizontal:0},distance===value&&styles.categoryActive]}>
            <Text style={[styles.categoryText,distance===value&&styles.categoryTextActive]}>{value} mi</Text>
          </Pressable>)}
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
          <View style={{flex:1}}>
            <View accessible accessibilityRole="adjustable" accessibilityLabel={say('Distancia de búsqueda','Search distance')}
              accessibilityValue={{min:1,max:100,now:distance,text:distance+' mi'}}
              accessibilityActions={[{name:'increment'},{name:'decrement'}]}
              onAccessibilityAction={event => { setSuggested(false); updateDistance(distance + (event.nativeEvent.actionName==='increment' ? 1 : -1)); }}
              onLayout={event => setTrackWidth(event.nativeEvent.layout.width)}
              onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
              onResponderGrant={event => { setSuggested(false); selectTrack(event); }} onResponderMove={selectTrack}
              style={{height:34,justifyContent:'center'}}>
              <View pointerEvents="none" style={{height:4,backgroundColor:colors.line,borderRadius:3}}>
                <View style={{width:ratio*100+'%',height:4,backgroundColor:colors.green,borderRadius:3}}/>
              </View>
              <View pointerEvents="none" style={{position:'absolute',left:Math.max(0,trackWidth-20)*ratio,
                width:20,height:20,borderRadius:10,backgroundColor:colors.green}}/>
            </View>
            <View style={{flexDirection:'row',justifyContent:'space-between'}}>
              <Text style={styles.muted}>1 mi</Text><Text style={styles.muted}>100 mi</Text>
            </View>
          </View>
          <TextInput value={distanceText} accessibilityLabel={say('Millas','Miles')}
            onChangeText={text => {
              const digits = text.replace(/\D/g,'').slice(0,3);
              setSuggested(false);
              if (digits && Number(digits) >= 1) updateDistance(digits);
              else setDistanceText(digits);
            }} onBlur={() => setDistanceText(String(distance))} keyboardType="number-pad"
            style={[styles.fieldInput,{width:66,marginBottom:0,textAlign:'center'}]}/>
        </View>
      </View>}
      <Pressable accessibilityRole="button" accessibilityState={{busy:pending,disabled:pending}} disabled={pending}
        style={[styles.primaryButton,{marginTop:8}]} onPress={() => resolveLocation('apply')}>
        <Text style={styles.primaryText}>{pending ? say('Buscando…','Searching…') : say('Aplicar','Apply')}</Text>
      </Pressable>
    </SafeAreaView></SafeAreaProvider>
  </Modal>;
}
