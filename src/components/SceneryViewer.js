import React, { useRef, useState } from 'react';
import { Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const distance = ([a,b]) => Math.hypot(a.pageX-b.pageX,a.pageY-b.pageY);

export default function SceneryViewer({photos, initialPhoto, say, onClose, onPin, onSelect}) {
  const [index,setIndex] = useState(() => Math.max(0,photos.findIndex(photo=>photo.id===initialPhoto.id)));
  const [transform,setTransform] = useState({scale:1,x:0,y:0});
  const value = useRef(transform);
  const gesture = useRef(null);
  const bounds = useRef({width:0,height:0});
  const photo = photos[index];

  function show(next) {
    setIndex((next+photos.length)%photos.length);
    update({scale:1,x:0,y:0});
  }
  function update(next) {
    value.current = next;
    setTransform(next);
  }
  function move(event) {
    const {touches,pageX,pageY} = event.nativeEvent;
    const state = gesture.current;
    if (!state) return;
    if (touches.length === 2) {
      if (!state.pinchDistance) {
        state.pinchDistance = distance(touches) || 1;
        state.initialScale = value.current.scale;
        state.hadPinch = true;
      }
      const scale = Math.max(1,Math.min(4,state.initialScale*distance(touches)/state.pinchDistance));
      update({scale,x:0,y:0});
    } else if (!state.hadPinch && state.start.scale > 1) {
      const clamp = (offset,size) => Math.max(-size,Math.min(size,offset));
      const {width,height} = bounds.current;
      const scale = state.start.scale;
      update({scale,
        x:clamp(state.start.x+pageX-state.x,width*(scale-1)/2),
        y:clamp(state.start.y+pageY-state.y,height*(scale-1)/2)});
    }
  }

  if (!photo) return null;
  return <Modal visible animationType="fade" onRequestClose={onClose}>
    <SafeAreaProvider><SafeAreaView style={ui.screen}>
      <View style={ui.bar}>
        <Text numberOfLines={2} accessibilityRole="header" style={ui.title}>{say(photo.es||photo.place,photo.en||photo.place)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={say('Cerrar','Close')} onPress={onClose} style={ui.button}>
          <Text style={ui.title}>×</Text>
        </Pressable>
      </View>
      <View style={ui.imageFrame}
        onLayout={event=>{bounds.current=event.nativeEvent.layout;}}
        onStartShouldSetResponder={()=>true}
        onResponderGrant={event=>{gesture.current={x:event.nativeEvent.pageX,y:event.nativeEvent.pageY,start:value.current};}}
        onResponderMove={move}
        onResponderTerminate={()=>{gesture.current=null;}}
        onResponderRelease={event=>{
          const state=gesture.current;
          gesture.current=null;
          if (!state || state.hadPinch || state.start.scale>1) return;
          const dx=event.nativeEvent.pageX-state.x;
          const dy=event.nativeEvent.pageY-state.y;
          if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) show(index+(dx<0?1:-1));
        }}>
        <Image key={photo.id} source={photo.image} resizeMode="contain" resizeMethod="scale"
          accessibilityLabel={say(photo.es||photo.place,photo.en||photo.place)}
          style={[ui.image,{transform:[{translateX:transform.x},{translateY:transform.y},{scale:transform.scale}]}]}/>
      </View>
      <View style={ui.footer}>
        <Text style={ui.text}>{say(photo.descriptionEs,photo.descriptionEn)}</Text>
        <Text style={ui.text}>{photo.title} · {photo.author}</Text>
        <View style={ui.controls}>
          <Pressable accessibilityRole="link" onPress={()=>Linking.openURL(photo.source).catch(()=>{})}><Text style={ui.link}>{say('Foto original','Original photo')}</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={()=>Linking.openURL(photo.licenseUrl).catch(()=>{})}><Text style={ui.link}>{photo.license}</Text></Pressable>
        </View>
        <Text style={ui.text}>{photo.cropped?say('Imagen recortada y redimensionada.','Image cropped and resized.'):say('Imagen redimensionada.','Image resized.')}</Text>
        <View style={ui.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel={say('Foto anterior','Previous photo')} onPress={()=>show(index-1)} style={ui.button}><Text style={ui.title}>‹</Text></Pressable>
          {onSelect && <Pressable accessibilityRole="button" onPress={()=>{onSelect(photo);onClose();}} style={ui.button}><Text style={ui.link}>{say('Usar foto','Use photo')}</Text></Pressable>}
          {onPin && <Pressable accessibilityRole="button" onPress={()=>{onPin(photo);onClose();}} style={ui.button}><Text style={ui.link}>{say('Fijar favorita','Pin favorite')}</Text></Pressable>}
          <Pressable accessibilityRole="button" accessibilityLabel={say('Siguiente foto','Next photo')} onPress={()=>show(index+1)} style={ui.button}><Text style={ui.title}>›</Text></Pressable>
        </View>
      </View>
    </SafeAreaView></SafeAreaProvider>
  </Modal>;
}

const ui = StyleSheet.create({
  screen:{flex:1,backgroundColor:'#111'},
  bar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,gap:8},
  title:{color:'#fff',fontSize:21,fontWeight:'800',flexShrink:1},
  button:{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center',paddingHorizontal:8},
  imageFrame:{flex:1,overflow:'hidden'},
  image:{width:'100%',height:'100%'},
  footer:{paddingHorizontal:14,paddingTop:8,gap:4},
  text:{color:'#fff',fontSize:13},
  link:{color:'#ffd576',textDecorationLine:'underline',paddingVertical:8},
  controls:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',gap:8},
});
