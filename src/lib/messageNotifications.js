import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { messageChannel, notificationDefaults } from './releaseFeatures.mjs';

const android = Platform.OS === 'android';
const preferencesKey = 'mercadousa.messagePreferences';

if (android) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }),
  });
}

async function prepareChannel(preferences) {
  const channelId = messageChannel(preferences);
  await Notifications.setNotificationChannelAsync(channelId, {
    name: `Mensajes / Messages · ${preferences.sound ? '🔊' : '🔇'} ${preferences.vibration ? '📳' : '—'}`,
    importance: Notifications.AndroidImportance.HIGH,
    sound: preferences.sound ? 'default' : null,
    enableVibrate: preferences.vibration,
    ...(preferences.vibration ? { vibrationPattern: [0, 250, 120, 250] } : {}),
    showBadge: true,
  });
  return channelId;
}

export function useMessageNotifications(userId, receive) {
  const [allowed, setAllowed] = useState(false);
  const [preferences, setPreferences] = useState(notificationDefaults);
  const [ready, setReady] = useState(false);
  const state = useRef({ preferences: null, writes: Promise.resolve() });
  const receiveRef = useRef(receive);
  receiveRef.current = receive;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(preferencesKey).then(value => {
      const stored = JSON.parse(value);
      return Object.fromEntries(Object.entries(notificationDefaults).map(([key, fallback]) =>
        [key, typeof stored?.[key] === 'boolean' ? stored[key] : fallback]));
    }).catch(() => notificationDefaults).then(value => {
      if (!active) return;
      state.current.preferences = value;
      setPreferences(value);
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  async function setPreference(key, value) {
    const current = state.current;
    if (!current.preferences) return;
    const write = current.writes.then(async () => {
      const next = { ...current.preferences, [key]: value };
      await AsyncStorage.setItem(preferencesKey, JSON.stringify(next));
      current.preferences = next;
      setPreferences(next);
    });
    current.writes = write.catch(() => {});
    return write;
  }

  async function register(requestPermission = false) {
    if (!android) return false;
    const current = await Notifications.getPermissionsAsync();
    if (!current.granted && requestPermission) await prepareChannel(state.current.preferences || notificationDefaults);
    const permission = !current.granted && requestPermission
      ? await Notifications.requestPermissionsAsync() : current;
    setAllowed(permission.granted);
    return permission.granted;
  }

  async function show(message) {
    const current = state.current.preferences;
    if (!android || !current?.enabled || AppState.currentState !== 'active') return;
    const channelId = await prepareChannel(current);
    if (state.current.preferences !== current || AppState.currentState !== 'active') return;
    return Notifications.scheduleNotificationAsync({
      identifier: String(message.id),
      content: {
        title: 'MercadoUSA',
        body: 'Nuevo mensaje / New message',
        sound: current.sound ? 'default' : false,
        data: { conversationId: message.conversation_id, messageId: message.id, recipientId: userId },
      },
      trigger: { channelId },
    });
  }

  useEffect(() => {
    if (!android) return;
    let active = true;
    let lastHandled;
    function open(response) {
      const payload = response?.notification.request.content.data;
      const identifier = response?.notification.request.identifier;
      if (!active || !userId || !identifier || identifier === lastHandled || payload?.recipientId !== userId) return;
      lastHandled = identifier;
      receiveRef.current(payload).catch(() => {});
      Notifications.clearLastNotificationResponseAsync().catch(() => {});
    }
    register().catch(() => {});
    const taps = Notifications.addNotificationResponseReceivedListener(open);
    const foreground = AppState.addEventListener('change', state => {
      if (state === 'active') register().catch(() => {});
    });
    Notifications.getLastNotificationResponseAsync().then(open).catch(() => {});
    return () => {
      active = false;
      taps.remove();
      foreground.remove();
    };
  }, [userId]);

  return { android, allowed, ready, preferences, setPreference, show, enable: () => register(true) };
}
