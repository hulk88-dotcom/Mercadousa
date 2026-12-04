import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { supabase } from './supabase';

const channelId = 'mercadousa-messages';
const extra = Constants.expoConfig?.extra;
const android = Platform.OS === 'android';
const remoteEnabled = android && extra?.androidPushConfigured;

if (android) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }),
  });
}

export function showLocalMessage(message, userId) {
  if (!android || remoteEnabled || AppState.currentState !== 'active') return;
  return Notifications.scheduleNotificationAsync({
    identifier: String(message.id),
    content: {
      title: 'MercadoUSA',
      body: 'Nuevo mensaje / New message',
      sound: 'default',
      data: { conversationId: message.conversation_id, messageId: message.id, recipientId: userId },
    },
    trigger: { channelId },
  });
}

export function useMessageNotifications(userId, receive) {
  const [allowed, setAllowed] = useState(false);
  const receiveRef = useRef(receive);
  receiveRef.current = receive;

  async function register(requestPermission = false, expectedUser = userId) {
    if (!android || !expectedUser) return;
    await Notifications.setNotificationChannelAsync(channelId, {
      name: 'Mensajes / Messages',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      enableVibrate: true,
      vibrationPattern: [0, 250, 120, 250],
      showBadge: true,
    });
    const current = await Notifications.getPermissionsAsync();
    const permission = !current.granted && requestPermission
      ? await Notifications.requestPermissionsAsync() : current;
    setAllowed(permission.granted);
    if (requestPermission && !permission.granted) return false;
    if (!remoteEnabled || !permission.granted) return true;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: extra.eas.projectId });
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.id !== expectedUser) return false;
    const { error } = await supabase.rpc('mercadousa_register_push', { expo_token: token });
    if (error) throw error;
    return true;
  }

  useEffect(() => {
    if (!android || !userId) return;
    let active = true;
    let lastHandled;
    function open(response) {
      const payload = response?.notification.request.content.data;
      const identifier = response?.notification.request.identifier;
      if (!active || !identifier || identifier === lastHandled || payload?.recipientId !== userId) return;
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

  return { android, allowed, enable: () => register(true) };
}
