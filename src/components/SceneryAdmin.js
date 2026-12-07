import React, { useEffect, useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';

export default function SceneryAdmin({colors,say,styles}) {
  const [global,setGlobal] = useState(null);
  const [account,setAccount] = useState('');
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState(null);
  const valid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(account.trim());

  useEffect(()=>{
    let active=true;
    supabase.from('scenery_global_rotation').select('enabled').eq('singleton',true).single()
      .then(({data,error})=>{
        if (!active) return;
        if (error) setStatus('error');
        else setGlobal(data.enabled);
      }).catch(()=>{if(active)setStatus('error');});
    return ()=>{active=false;};
  },[]);

  async function save(enabled, target) {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const query = target
        ? supabase.from('scenery_account_rotation').upsert({user_id:account.trim(),enabled})
        : supabase.from('scenery_global_rotation').update({enabled}).eq('singleton',true);
      const {error} = await query.select('enabled').single();
      if (error) throw error;
      if (!target) setGlobal(enabled);
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      setBusy(false);
    }
  }

  return <View style={{gap:12}}>
    <Text style={styles.sectionTitle}>{say('Administrar rotación de paisajes','Manage scenery rotation')}</Text>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <Text style={styles.bodyText}>{say('Rotación global','Global rotation')}</Text>
      <Switch accessibilityLabel={say('Rotación global','Global rotation')} value={global===true}
        disabled={busy||global===null} onValueChange={value=>save(value,false)}/>
    </View>
    <Text style={styles.bodyText}>{say('Identificador de usuario (UUID)','User ID (UUID)')}</Text>
    <TextInput value={account} onChangeText={setAccount} autoCapitalize="none" autoCorrect={false}
      accessibilityLabel={say('Identificador de usuario','User ID')}
      style={{minHeight:48,borderRadius:8,padding:10,borderWidth:1,borderColor:colors.line,color:colors.navy}}/>
    {[true,false].map(enabled=><Pressable key={String(enabled)} accessibilityRole="button" disabled={!valid||busy}
      style={[styles.secondaryButton,{opacity:valid&&!busy?1:0.5}]} onPress={()=>save(enabled,true)}>
      <Text style={styles.secondaryText}>{enabled?say('Permitir rotación para la cuenta','Allow rotation for account'):say('Desactivar rotación para la cuenta','Disable rotation for account')}</Text>
    </Pressable>)}
    {!!status&&<Text style={styles.bodyText} accessibilityLiveRegion="polite">{status==='saved'
      ?say('Cambios guardados','Changes saved'):say('No se pudo guardar o cargar el ajuste.','Could not save or load the setting.')}</Text>}
  </View>;
}
