import React, { useState } from 'react';
import { Image, Linking, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { landscapes } from '../data/landscapes';

export default function LandscapeGallery({ language }) {
  const [selected, setSelected] = useState(null);
  const say = (es, en) => language === 'es' ? es : en;
  return (
    <View style={{ marginBottom: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={say('Paisajes', 'Landscapes')}>
        {landscapes.map(photo => (
          <TouchableOpacity key={photo.id} accessibilityRole="imagebutton"
            accessibilityLabel={photo[language]} onPress={() => setSelected(photo)} style={{ marginRight: 8 }}>
            <Image source={photo.image} style={{ width: 180, height: 95, borderRadius: 10 }} />
            <Text style={{ color: '#ddd', fontSize: 11, marginTop: 4 }}>{photo[language]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Modal visible={Boolean(selected)} onRequestClose={() => setSelected(null)} animationType="fade">
        {selected && (
          <SafeAreaView style={{ flex: 1, backgroundColor: '#121212', padding: 18 }}>
            <TouchableOpacity accessibilityRole="button" onPress={() => setSelected(null)} style={{ paddingVertical: 12 }}>
              <Text style={{ color: '#D4AF37' }}>{say('Cerrar', 'Close')}</Text>
            </TouchableOpacity>
            <Image source={selected.image} resizeMode="contain" style={{ width: '100%', flex: 1 }} />
            <Text style={{ color: '#fff', fontWeight: '700', marginBottom: 8 }}>{selected[language]}</Text>
            <Text style={{ color: '#ddd', marginBottom: 8 }}>{selected.author} · {say('Redimensionada', 'Resized')}</Text>
            <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(selected.source).catch(() => {})}>
              <Text style={{ color: '#D4AF37', paddingVertical: 6 }}>{selected.title}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(selected.licenseUrl).catch(() => {})}>
              <Text style={{ color: '#D4AF37', paddingVertical: 6 }}>{selected.license}</Text>
            </TouchableOpacity>
          </SafeAreaView>
        )}
      </Modal>
    </View>
  );
}
