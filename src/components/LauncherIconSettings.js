import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, NativeModules, Platform, Text, TouchableOpacity, View } from 'react-native';

const launcher = Platform.OS === 'android' ? NativeModules.MercadoLauncherIcons : null;
export const hasLauncherIcons = Boolean(launcher);
const variants = Array.from({ length: 5 }, (_, index) => `alternate_${index + 1}`);

export default function LauncherIconSettings({ say, styles, colors }) {
  const [current, setCurrent] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const applying = useRef(false);
  const errorTitle = say('No se pudo cambiar el icono', 'Could not change the icon');

  useEffect(() => {
    let active = true;
    launcher.current().then(value => {
      if (active) {
        setCurrent(value);
        setSelected(variants.includes(value) ? value : null);
      }
    }).catch(error => {
      if (active) Alert.alert(errorTitle, error.message);
    });
    return () => { active = false; };
  }, [errorTitle]);

  async function apply(value) {
    if (applying.current || current === value) return;
    applying.current = true;
    setBusy(true);
    try {
      setCurrent(await launcher.apply(value));
      if (value === 'original') setSelected(null);
    } catch (error) {
      Alert.alert(errorTitle, error.message);
    } finally {
      applying.current = false;
      setBusy(false);
    }
  }

  return <View>
    <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Icono de la aplicación', 'App icon')}</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:14}}>
      {variants.map((variant,index) => <TouchableOpacity key={variant} accessibilityRole="button"
        accessibilityLabel={say(`Icono ${index + 1}`, `Icon ${index + 1}`)}
        accessibilityState={{selected:selected===variant,disabled:busy}} disabled={busy}
        onPress={()=>setSelected(variant)}
        style={{padding:4,borderWidth:2,borderRadius:12,borderColor:selected===variant?colors.green:'transparent'}}>
        <Image accessible={false} source={{uri:`mercadousa_launcher_${variant}`}} style={{width:64,height:64,borderRadius:8}}/>
      </TouchableOpacity>)}
    </View>
    <TouchableOpacity accessibilityRole="button" disabled={busy||!selected||current===selected}
      style={[styles.primaryButton,{opacity:busy||!selected||current===selected?0.5:1}]} onPress={()=>apply(selected)}>
      <Text style={styles.primaryText}>{say('Aplicar icono', 'Apply icon')}</Text>
    </TouchableOpacity>
    <TouchableOpacity accessibilityRole="button" disabled={busy||current==='original'}
      style={[styles.secondaryButton,{opacity:busy||current==='original'?0.5:1}]} onPress={()=>apply('original')}>
      <Text style={styles.secondaryText}>{say('Restaurar icono original', 'Restore original icon')}</Text>
    </TouchableOpacity>
  </View>;
}
