import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
const supabaseUrl = 'https://itglmzknizotwwmqiyyn.supabase.co';

const supabaseKey = 'sb_publishable_YfHTHzBrbUB5PpFciH8Ekg_FDpCCcmd'

export const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  supabaseKey.startsWith('sb_publishable_');
export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false
    }
  }
);
