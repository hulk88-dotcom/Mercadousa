import { Linking } from 'react-native';
import { supabase } from './supabase';

export async function openCheckout(selection) {
  const {data, error} = await supabase.functions.invoke('marketplace-payments', {body: selection});
  if (error) {
    const details = await error.context?.json?.().catch(() => null);
    throw Error(details?.error || 'Checkout unavailable');
  }
  if (typeof data?.url !== 'string' || !/^https:\/\/(checkout|billing)\.stripe\.com\//.test(data.url)) {
    throw Error('Checkout unavailable');
  }
  await Linking.openURL(data.url);
}
