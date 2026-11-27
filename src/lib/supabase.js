import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://itglmzknizotwwmqiyyn.supabase.co';

const supabaseKey = 'sb_publishable_YfHTHzBrbUB5PpFciH8Ekg_FDpCCcmd';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
