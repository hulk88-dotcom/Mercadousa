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

// Use the same active catalog for every account and for signed-out app links.
export function activeCatalog() {
  return publicSupabase.from('listings')
    .select('*')
    .eq('status', 'active');
}

const publicSupabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});
