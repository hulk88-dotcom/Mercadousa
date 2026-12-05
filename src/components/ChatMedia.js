import { toByteArray } from 'base64-js';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from '../lib/supabase';

const bucket = () => supabase.storage.from('Conversation-media');

export async function sendChatMedia(threadId, senderId, uri, kind, encoded) {
  const audio = kind === 'audio';
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists || info.size > 10 * 1024 * 1024) throw Error('10 MB maximum');
  const path = [threadId, senderId, Date.now() + '-' + Math.random().toString(36).slice(2) + (audio ? '.m4a' : '.jpg')].join('/');
  const base64 = encoded || await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  if (base64.length > Math.ceil(10 * 1024 * 1024 / 3) * 4) throw Error('10 MB maximum');
  const bytes = toByteArray(base64);
  const upload = await bucket().upload(path, bytes.buffer, { contentType: audio ? 'audio/mp4' : 'image/jpeg' });
  if (upload.error) throw upload.error;
  const { error } = await supabase.from('messages').insert({
    conversation_id: threadId,
    sender_id: senderId,
    body: audio ? '🎙 Audio' : '📷 Foto / Photo',
    media_kind: kind,
    media_path: path,
  });
  if (error) throw error;
}

export function ChatMediaTools({ say, send, disabled, accent, showAlert = Alert.alert, surface = '#191713', line = '#80652D' }) {
  const [mode, setMode] = useState('');
  const pending = useRef(false);
  const recorder = useRef(null);
  const alive = useRef(true);
  const timer = useRef(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      const current = recorder.current;
      recorder.current = null;
      current?.stopAndUnloadAsync().catch(() => {});
    };
  }, []);

  async function run(action) {
    if (pending.current || disabled) return;
    pending.current = true;
    try { await action(); }
    catch (error) { if (alive.current) showAlert(say('Adjunto', 'Attachment'), error.message); }
    finally { pending.current = false; }
  }

  async function image(camera) {
    if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
      throw Error(say('Autoriza la cámara en Ajustes', 'Allow camera access in Settings'));
    }
    const options = { mediaTypes: ['images'], quality: 0.65, base64: true };
    const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (result.canceled || !alive.current) return;
    const asset = result.assets[0];
    if (!asset?.base64) throw Error(say('No se pudo leer la imagen', 'Could not read image'));
    await send(asset.uri, 'image', asset.base64);
  }

  async function finish(shouldSend) {
    const current = recorder.current;
    if (!current) return;
    recorder.current = null;
    clearTimeout(timer.current);
    if (alive.current) setMode('');
    try {
      await current.stopAndUnloadAsync();
      if (shouldSend && alive.current) await send(current.getURI(), 'audio');
    } finally {
      const uri = current.getURI();
      if (uri) await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  }

  async function record() {
    if (!(await Audio.requestPermissionsAsync()).granted) {
      throw Error(say('Autoriza el micrófono en Ajustes', 'Allow microphone access in Settings'));
    }
    if (!alive.current) return;
    const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    if (!alive.current) {
      await recording.stopAndUnloadAsync();
      return;
    }
    recorder.current = recording;
    setMode('recording');
    timer.current = setTimeout(() => run(() => finish(false)), 120000);
  }

  const button = (label, action, glyph) => <TouchableOpacity key={label} accessibilityRole="button" disabled={disabled} onPress={() => run(action)} style={{minWidth:44,minHeight:44,paddingVertical:4,paddingHorizontal:10,alignItems:'center',borderWidth:1,borderColor:line,borderRadius:14,backgroundColor:surface}}>
    {glyph&&<Text style={{color:accent,fontSize:17,marginBottom:0}}>{glyph}</Text>}<Text numberOfLines={2} style={{color: accent, fontWeight: '600',fontSize:10,textAlign:'center'}}>{label}</Text>
  </TouchableOpacity>;

  return <View style={{flexDirection: 'row', gap:8, paddingVertical:3, justifyContent:'center'}}>
    {mode === 'recording' ? <>
      {button(say('Enviar audio', 'Send voice note'), () => finish(true))}
      {button(say('Cancelar grabación', 'Cancel recording'), () => finish(false))}
    </> : <>
      {button(say('Cámara', 'Camera'), () => image(true), '📷')}
      {button(say('Galería', 'Gallery'), () => image(false), '▧')}
      {button(say('Audio', 'Audio'), record, '🎙')}
    </>}
  </View>;
}

export function ChatMedia({ message, say, color, showAlert = Alert.alert, surface = '#000', ink = '#fff' }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const mounted = useRef(false);
  const pending = useRef(false);
  const sound = useRef(null);
  useEffect(() => {
    mounted.current = true;
    let active = true;
    if (message.media_kind === 'image') {
      bucket().createSignedUrl(message.media_path, 300).then(({data, error}) => {
        if (active) { setUrl(data?.signedUrl); setFailed(!!error); }
      }, () => { if (active) setFailed(true); });
    }
    return () => {
      active = false;
      mounted.current = false;
      sound.current?.unloadAsync().catch(() => {});
    };
  }, [message.media_path, message.media_kind]);

  async function play() {
    if (pending.current) return;
    pending.current = true;
    try {
      if (playing) { await sound.current.pauseAsync(); setPlaying(false); return; }
      if (sound.current) { await sound.current.playAsync(); setPlaying(true); return; }
      const {data, error} = await bucket().createSignedUrl(message.media_path, 300);
      if (error) throw error;
      if (!mounted.current) return;
      const { sound: player } = await Audio.Sound.createAsync({ uri: data.signedUrl }, { shouldPlay: true }, status => {
        if (mounted.current && status.didJustFinish) {
          setPlaying(false);
          sound.current?.setPositionAsync(0).catch(() => {});
        }
      });
      if (!mounted.current) { await player.unloadAsync(); return; }
      sound.current = player;
      setPlaying(true);
    } catch (error) { if (mounted.current) showAlert(say('Audio', 'Audio'), error.message); }
    finally { pending.current = false; }
  }

  if (message.media_kind === 'audio') return <TouchableOpacity accessibilityRole="button" onPress={play}>
    <Text style={{color, padding: 8}}>{playing ? say('Pausar audio', 'Pause audio') : say('Reproducir audio', 'Play voice note')}</Text>
  </TouchableOpacity>;
  if (failed || !url) return <Text style={{color}}>{failed ? say('Foto no disponible', 'Photo unavailable') : say('Cargando foto…', 'Loading photo…')}</Text>;
  const image = {uri: url};
  return <>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Ampliar foto', 'Enlarge photo')} onPress={() => setOpen(true)}>
      <Image source={image} resizeMode="contain" style={{width: 190, height: 150}}/>
    </TouchableOpacity>
    <Modal visible={open} onRequestClose={() => setOpen(false)}>
      <View style={{flex: 1, backgroundColor: surface, padding: 16}}>
        <TouchableOpacity accessibilityRole="button" onPress={() => setOpen(false)}><Text style={{color: ink, padding: 16}}>{say('Cerrar', 'Close')}</Text></TouchableOpacity>
        <Image source={image} resizeMode="contain" style={{width: '100%', flex: 1}}/>
      </View>
    </Modal>
  </>;
}
