import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { sceneryPhotos } from '../data/sceneryPhotos';
import { readMexicoTheme } from '../data/mexicoTheme.mjs';

const storageKey = 'mercadousa.theme.mexico';
const defaults = readMexicoTheme(null, sceneryPhotos);

export function useSceneryPreferences(accountId) {
  const [saved, setSaved] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [globalRotation, setGlobalRotation] = useState(true);
  const currentAccount = useRef(accountId);
  currentAccount.current = accountId;
  const key = accountId ? storageKey + '.' + accountId : storageKey;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(raw => {
      if (active) setSaved(value => value?.key === key ? value :
        {key, preferences:readMexicoTheme(raw, sceneryPhotos)});
    }).catch(() => {});
    if (accountId) {
      supabase.from('scenery_preferences').select('enabled,rotation,country,mode,photo_id,color')
        .eq('user_id',accountId).maybeSingle().then(({data,error}) => {
          if (active && !error && data) {
            setSaved(value => value?.key === key && value.changed ? value :
              {key, preferences:readMexicoTheme(JSON.stringify({...data, photoId:data.photo_id}), sceneryPhotos)});
          }
        }).catch(() => {});
    }
    return () => { active = false; };
  }, [key, accountId]);

  useEffect(() => {
    let active = true;
    let running = false;
    async function refresh() {
      if (running || AppState.currentState === 'background') return;
      running = true;
      try {
        const [global, account] = await Promise.all([
          supabase.from('scenery_global_rotation').select('enabled').eq('singleton',true).single(),
          accountId ? supabase.from('scenery_account_rotation').select('enabled').eq('user_id',accountId).maybeSingle() : null,
        ]);
        if (active && !global.error) setGlobalRotation(global.data.enabled);
        if (active && !global.error && !account?.error) {
          setPolicy({key, enabled:global.data.enabled && account?.data?.enabled !== false});
        }
      } finally {
        running = false;
      }
    }
    const poll = () => refresh().catch(() => {});
    poll();
    const timer = setInterval(poll, 60_000);
    const state = AppState.addEventListener('change', value => { if (value === 'active') poll(); });
    return () => { active = false; clearInterval(timer); state.remove(); };
  }, [key, accountId]);

  async function savePreferences(preferences) {
    if (accountId) {
      const {photoId, ...columns} = preferences;
      const {error} = await supabase.from('scenery_preferences')
        .upsert({...columns,user_id:accountId,photo_id:photoId ?? null}, {onConflict:'user_id'});
      if (error) throw error;
    } else {
      await AsyncStorage.setItem(key, JSON.stringify(preferences));
    }
    if (currentAccount.current === accountId) setSaved({key,preferences,changed:true});
    if (accountId) AsyncStorage.setItem(key, JSON.stringify(preferences)).catch(() => {});
  }

  return {
    preferences: saved?.key === key ? saved.preferences : defaults,
    globalRotation,
    rotationAllowed: policy?.key === key && policy.enabled,
    savePreferences,
  };
}
