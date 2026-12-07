import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { bibleVerseCards } from './src/data/bibleVerseCards';
import * as Clipboard from 'expo-clipboard';
import { listingIdFromUrl, publicListingUrl } from './src/lib/publicListings.mjs';
import LauncherIconSettings, { hasLauncherIcons } from './src/components/LauncherIconSettings';
import ChatAppearanceEditor from './src/components/ChatAppearanceEditor';
import { DEFAULT_CHAT_LOOK, chatColors, messageAppearance, readChatLook, readableText, wallpaperOpacity } from './src/data/chatAppearance.mjs';
import MexicoTheme, { MexicoPhotoBanner, useSceneryPeriod } from './src/components/MexicoTheme';
import SceneryViewer from './src/components/SceneryViewer';
import SceneryAdmin from './src/components/SceneryAdmin';
import { sceneryPhotos } from './src/data/sceneryPhotos';
import { useSceneryPreferences } from './src/lib/sceneryPreferences';
import { mexicoPhotos } from './src/data/mexicoPhotos';
import { premiumAbstracts, premiumAvatars, premiumProfileImages } from './src/data/premiumProfileImages';
import { accentText, mexicoPhoto, photosForCountry } from './src/data/mexicoTheme.mjs';
import { toByteArray } from 'base64-js';
import { openCheckout } from './src/lib/marketplacePayments';
import { APP_THEME_GROUPS, themes } from './src/data/themes.mjs';
import * as Location from 'expo-location';
import { ChatMedia, ChatMediaTools, sendChatMedia } from './src/components/ChatMedia';
import Constants from 'expo-constants';
import { SvgXml } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState, useRef, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, AppState, Alert as NativeAlert, BackHandler, Modal, Switch, KeyboardAvoidingView, Platform, Linking, Share, Keyboard, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons as ChatIcon } from '@expo/vector-icons';
function Ionicons({name,size=22,color='#D4AF37'}) {
const glyphs={'home-outline':'⌂','heart-outline':'♡','heart':'♥','person-outline':'♙','person':'♙','add':'+','chatbubble-ellipses-outline':'☏','search':'⌕','close-circle':'×','close':'×','location-outline':'⌖','arrow-back':'‹','people-outline':'♧','image-outline':'▧','send':'➤'};
return <Text accessibilityElementsHidden style={{fontSize:size,color,lineHeight:size+5,textAlign:'center',fontWeight:'600'}}>{glyphs[name]||'•'}</Text>;
}
import { supabase, isSupabaseConfigured } from './src/lib/supabase';
import { isPremiumLanguage, localize, messagesFor, premiumLanguages } from './src/i18n/premium';
import CompactMap, { hasCoordinates } from './src/components/CompactMap';
import { seedListings } from './src/data/seedListings';
import * as ImagePicker from 'expo-image-picker';
import { landscapes } from './src/data/landscapes';
import { categoryLabel, listingCategories } from './src/data/categories.mjs';
import { categoryPhotos } from './src/data/categoryPhotos';
import categoryPhotoCredits from './src/data/categoryPhotoCredits.json';
import { featuredOffer, featuredPrice, isFeatured, sortFeatured } from './src/data/featured.mjs';
import { isSmsCode, normalizePhone } from './src/lib/phone.mjs';
import { religiousImages } from './src/data/religiousImages';
import { prayerArtwork, prayerCards } from './src/data/prayers.mjs';
import { accountUser, isAccountLink } from './src/lib/guestAccess.mjs';
import { conversationFields, conversationState, reviewPayload, sellerProfileFields, formatSellerRegistrationDate } from './src/lib/releaseFeatures.mjs';
import { useMessageNotifications } from './src/lib/messageNotifications';
const CATEGORIES = ['All', ...listingCategories, 'Professional Services'];
const AppThemeContext = React.createContext(null);
const LIGHT_COLORS={navy:'#161C19',green:'#14543D',bg:'#FFFFFF',muted:'#52645A',line:'#DCE5DF',white:'#F7FAF8',light:true};
const LIGHT_THEME = 'light-modern';
const THEME_STORAGE_KEY = 'mercadousa.theme';
const DEFAULT_COLORS = { navy: '#F5F5F5', green: '#D4AF37', bg: '#121212', muted: '#B9B9B9', line: '#383838', white: '#202020' };

function money(value) { return '$' + Number(value || 0).toLocaleString('en-US'); }

export default function App() {
  return <SafeAreaProvider><ThemeProvider><AppContent/></ThemeProvider></SafeAreaProvider>;
}

function AppContent() {
  const {COLORS, themeId} = useContext(AppThemeContext);
  const [starting,setStarting]=useState(true);
  useEffect(()=>{
    const timer=setTimeout(()=>setStarting(false),3000);
    return ()=>clearTimeout(timer);
  },[]);
  return starting || themeId===null ? <View style={{flex:1,backgroundColor:COLORS.bg,alignItems:'center',justifyContent:'center'}}>
    <StatusBar style={COLORS.light ? "dark" : "light"}/>
    <Image source={require('./a_square_app_icon_logo_with_rounded_corners_a_ric.png')} accessibilityLabel="MercadoUSA" resizeMode="contain" style={{width:180,height:180,borderRadius:24}}/>
  </View> : <Marketplace/>;
}

function FullPhotoGallery({photos,initialIndex,onClose,closeLabel}){
 const {COLORS}=useContext(AppThemeContext);
 const {width,height}=useWindowDimensions();
 const [index,setIndex]=useState(initialIndex);
 const [zoom,setZoom]=useState(1);
 const [offset,setOffset]=useState({x:0,y:0});
 const gesture=useRef(null);
 const scroll=useRef(null);
 const distance=t=>Math.hypot(t[0].pageX-t[1].pageX,t[0].pageY-t[1].pageY);
 const reset=()=>{setZoom(1);setOffset({x:0,y:0});gesture.current=null;};
 return <SafeAreaView style={{flex:1,backgroundColor:COLORS.bg}}>
 <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20,height:54}}>
 <Text style={{color:COLORS.navy,fontSize:16}}>{index+1} / {photos.length}</Text>
 <TouchableOpacity accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={{padding:8}}><Text style={{color:COLORS.navy,fontSize:32}}>×</Text></TouchableOpacity>
 </View>
 <ScrollView ref={scroll} horizontal pagingEnabled scrollEnabled={zoom<=1} showsHorizontalScrollIndicator={false} contentOffset={{x:initialIndex*width,y:0}} onMomentumScrollEnd={e=>{setIndex(Math.max(0,Math.min(photos.length-1,Math.round(e.nativeEvent.contentOffset.x/width))));reset();}} style={{flex:1}}>
 {photos.map((uri,i)=><View key={i} style={{width,flex:1,overflow:'hidden',justifyContent:'center'}} onStartShouldSetResponder={e=>e.nativeEvent.touches.length>1} onMoveShouldSetResponderCapture={e=>e.nativeEvent.touches.length>1||zoom>1} onResponderTerminationRequest={()=>false} onResponderGrant={e=>{const t=e.nativeEvent.touches;gesture.current={distance:t.length>1?distance(t):0,zoom,x:t[0]?.pageX,y:t[0]?.pageY,offset};}} onResponderMove={e=>{const t=e.nativeEvent.touches,g=gesture.current;if(!g||!t.length)return;if(t.length>1){if(!g.distance){g.distance=distance(t);g.zoom=zoom;}const z=Math.max(1,Math.min(4,g.zoom*distance(t)/Math.max(1,g.distance)));setZoom(z);if(z===1)setOffset({x:0,y:0});}else if(zoom>1&&!g.distance){setOffset({x:Math.max(-width*(zoom-1)/2,Math.min(width*(zoom-1)/2,g.offset.x+t[0].pageX-g.x)),y:Math.max(-height*(zoom-1)/2,Math.min(height*(zoom-1)/2,g.offset.y+t[0].pageY-g.y))});}}} onResponderRelease={()=>{gesture.current=null;}} onResponderTerminate={()=>{gesture.current=null;}}>
 <Image source={{uri}} resizeMode="contain" style={{width,height:'100%',transform:i===index?[{translateX:offset.x},{translateY:offset.y},{scale:zoom}]:[]}}/>
 </View>)}
 </ScrollView>
 {zoom>1&&<TouchableOpacity onPress={reset} style={{alignSelf:'center',padding:12}}><Text style={{color:COLORS.green}}>1×</Text></TouchableOpacity>}
 </SafeAreaView>;
}


function AccountInfo({user,say,onSaved}){
  const { COLORS, styles } = useContext(AppThemeContext);
 const meta=user?.user_metadata||{};
 const [form,setForm]=useState({display_name:meta.display_name||'',full_name:meta.full_name||'',contact_phone:meta.contact_phone||'',city:meta.city||'',state:meta.state||'',zip:meta.zip||'',bio:meta.bio||''});
 const [busy,setBusy]=useState(false);
 const fields=[['display_name','Nombre visible','Display name'],['full_name','Nombre completo','Full name'],['contact_phone','Número de celular','Mobile phone'],['city','Ciudad','City'],['state','Estado','State'],['zip','Código postal','ZIP code'],['bio','Acerca de mí','About me']];
 async function save(){
 if(busy)return;

 if(form.contact_phone.trim()&&!/^\+?[\d\s().-]{7,22}$/.test(form.contact_phone.trim()))return Alert.alert(say('Revisa el número de celular','Check your mobile number'));
 if(form.zip.trim()&&!/^\d{5}$/.test(form.zip.trim()))return Alert.alert(say('Código postal inválido','Invalid ZIP code'));
 setBusy(true);
 try{const {data,error}=await supabase.auth.updateUser({data:Object.fromEntries(Object.entries(form).map(([k,v])=>[k,v.trim()]))});if(error)throw error;onSaved(data.user);}catch(e){Alert.alert(say('Error','Error'),e.message);}finally{setBusy(false);}
 }
 return <View style={{paddingBottom:30}}>
 <View style={{alignItems:'center',padding:18}}><AvatarArt language={say('es','en')} user={user} size={76} square/><Text style={styles.profileName}>{form.display_name||say('Mi cuenta','My account')}</Text><Text style={styles.muted}>{say('Miembro de MercadoUSA','MercadoUSA member')}</Text></View>
 <Text style={styles.fieldLabel}>{say('Correo electrónico','Email address')}</Text><View style={[styles.fieldInput,{borderColor:COLORS.green}]}><Text style={{color:COLORS.navy}}>{user?.email||''}</Text></View>
 <Text style={styles.muted}>{say('Correo de acceso (solo lectura)','Sign-in email (read only)')}</Text>
 {fields.map(([key,es,en])=><Field key={key} goldOutline label={say(es+' (opcional)',en+' (optional)')} value={form[key]} onChangeText={value=>setForm(prev=>({...prev,[key]:value}))} keyboardType={key==='contact_phone'?'phone-pad':key==='zip'?'number-pad':'default'} multiline={key==='bio'}/>)}
 <Text style={[styles.muted,{marginTop:16}]}>{say('Tu correo y celular no se muestran en tus publicaciones. El celular es opcional y no está verificado.','Your email and mobile number are not displayed in your listings. Mobile number is optional and unverified.')}</Text>
 <TouchableOpacity disabled={busy} style={[styles.primaryButton,{opacity:busy ? 0.6 : 1}]} onPress={save}><Text style={styles.primaryText}>{busy?say('Guardando…','Saving…'):say('Guardar cambios','Save changes')}</Text></TouchableOpacity>
 </View>;
}

function Marketplace() {
  const { COLORS, styles, themeId, chooseTheme, setSceneryAccent } = useContext(AppThemeContext);
  const [preferredLanguage, setLanguage] = useState('es');
  useEffect(()=>{let active=true;AsyncStorage.getItem('mercadousa.language').then(value=>{if(active&&(value==='es'||value==='en'||isPremiumLanguage(value)))setLanguage(value);}).catch(()=>{});return()=>{active=false;};},[]);
  function changeLanguage(next) {
    setLanguage(next);
    AsyncStorage.setItem('mercadousa.language', next).catch(()=>{});
  }
  const [sessionUser, setUser] = useState(null);
  const signedInUser=accountUser(sessionUser);
  const [membership,setMembership]=useState(null);
  const [preview,setPreview]=useState(null);
  const [pendingPreview,setPendingPreview]=useState(null);
  const rawBenefits=membership?.userId===signedInUser?.id?membership?.benefits:null;
  const benefitRecord=Array.isArray(rawBenefits)?rawBenefits[0]:rawBenefits;
  const isOwner=benefitRecord?.owner===true;
  const previewMode=isOwner&&preview?.userId===signedInUser?.id?preview?.mode:null;
  const user=accountUser(signedInUser,previewMode);
  const {preferences:scenery,rotationAllowed,savePreferences} = useSceneryPreferences(user?.id);
  const period = useSceneryPeriod();
  const activeMexicoPhoto = scenery.enabled ? mexicoPhoto(sceneryPhotos,scenery,period,rotationAllowed) : null;
  const [sceneryOpen,setSceneryOpen] = useState(false);
  const [sceneryViewer,setSceneryViewer] = useState(null);
  const [guestSceneryCountry,setGuestSceneryCountry] = useState(null);
  useEffect(()=>setSceneryAccent(scenery.color),[scenery.color,setSceneryAccent]);
  useEffect(()=>{setSceneryOpen(false);setSceneryViewer(null);},[user?.id]);
  const benefits=previewMode
    ? (user?{premium:previewMode==='premium',professional:false,owner:false}:null)
    : (benefitRecord?{...benefitRecord,premium:benefitRecord.premium===true||isOwner}:null);
  useEffect(()=>setPreview(null),[signedInUser?.id]);
  const language=isPremiumLanguage(preferredLanguage)&&!benefits?.premium?'en':preferredLanguage;
  const [languageQuery,setLanguageQuery]=useState('');
  const photoLimit=benefits?.premium?25:11;
  const [checkoutBusy,setCheckoutBusy]=useState(false);
  useEffect(()=>{
    if(!signedInUser?.id) return;
    let active=true;
    const refresh=async()=>{
      const {data,error}=await supabase.rpc('marketplace_benefits');
      if(active&&!error)setMembership({userId:signedInUser.id,benefits:data});
    };
    refresh().catch(()=>{});
    const sub=AppState.addEventListener('change',state=>{if(state==='active')refresh().catch(()=>{});});
    return ()=>{active=false;sub.remove();};
  },[signedInUser?.id]);
  async function checkout(selection) {
    if(!user){setSelected(null);return requestAccount();}
    if(previewMode)return Alert.alert(say('Modo de simulación','Preview mode'));
    if(checkoutBusy)return;
    setCheckoutBusy(true);
    try { await openCheckout(selection); }
    catch(error) { Alert.alert(say('Pago no disponible','Checkout unavailable'),error.message); }
    finally { setCheckoutBusy(false); }
  }
  const [chatLook,setChatLook]=useState(DEFAULT_CHAT_LOOK);
  const [salesEmojiOpen,setSalesEmojiOpen]=useState(false);
  useEffect(()=>{setSalesEmojiOpen(false);},[user?.id]);
  const lookOwner=useRef(null);
  useEffect(() => {
    let active = true;
    lookOwner.current = null;
    setChatLook(DEFAULT_CHAT_LOOK);
    const id = user?.id;
    if (id) AsyncStorage.getItem('mercadousa.chatLook.' + id)
      .then(raw => { if (active) setChatLook(readChatLook(raw)); })
      .catch(() => {})
      .finally(() => { if (active) lookOwner.current = id; });
    return () => { active = false; };
  }, [user?.id]);
  async function saveChatLook(next){const id=user?.id;if(!id||lookOwner.current!==id){Alert.alert(say('Inicia sesión o espera un momento','Sign in or wait a moment'));return false;}try{await AsyncStorage.setItem('mercadousa.chatLook.'+id,JSON.stringify(next));if(lookOwner.current===id)setChatLook(next);return true;}catch{Alert.alert(say('No se pudieron guardar los cambios','Could not save changes'));return false;}}

  const [sellerId, setSellerId] = useState(null);
  const [accountTab, setTab] = useState('home');
  const tab = user ? accountTab : 'home';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [homeMap,setHomeMap]=useState(false);
  const [expandedMap,setExpandedMap]=useState(false);
  const [mapZipDraft,setMapZipDraft]=useState('');
  const [mapOriginDraft,setMapOriginDraft]=useState(null);
  const [mapRadiusDraft,setMapRadiusDraft]=useState('25');
  const [mapSuggested,setMapSuggested]=useState(false);
  const [mapTrackWidth,setMapTrackWidth]=useState(1);
  const openMapEditor=()=>{setMapZipDraft(origin?.zip||zip);setMapOriginDraft(origin);setMapRadiusDraft(String(radius));setMapSuggested(false);setExpandedMap(true);};
  const [allCategories,setAllCategories]=useState(false);
  const [showCategoryCredits, setShowCategoryCredits] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [listings, setListings] = useState(seedListings);
  const [selected, setSelected] = useState(null);
  const [boostInfo,setBoostInfo]=useState(false);
  const [publishNotice,setPublishNotice]=useState(null);
  const [photoIndex,setPhotoIndex]=useState(null);
  useEffect(()=>{setPhotoIndex(null);},[selected?.id]);
  const [threads,setThreads]=useState([]);
  const [showArchived,setShowArchived]=useState(false);
  const changingThread = useRef(false);
  const [noticeOpen,setNoticeOpen]=useState(false);
  const [incoming,setIncoming]=useState([]);
  const [seenNotices,setSeenNotices]=useState([]);
  const seenNoticeIds = useRef([]);
  const currentUserId = useRef(null);
  currentUserId.current = user?.id;
  const messageNotifications = useMessageNotifications(user?.id, async ({ conversationId, messageId }) => {
    const account = user?.id;
    if (!account) return requestAccount();
    if (typeof conversationId !== 'string') return;
    const { data } = await supabase.from('conversations').select(conversationFields).eq('id', conversationId).maybeSingle();
    if (data && conversationState(data) !== 'deleted' && account === currentUserId.current && [data.buyer_id, data.seller_id].includes(account)) {
      readNotice({ id: messageId, conversation: data });
    }
  });
  useEffect(()=>{
    setIncoming([]);setSeenNotices([]);seenNoticeIds.current=[];setNoticeOpen(false);
    if(!user?.id)return;
    let active=true,running=false;
    let previousIds;
    const key='mercadousa.noticeSeen.'+user.id;
    async function poll(){
      if(running)return;running=true;
      try{
        const {data:convos,error}=await supabase.from('conversations').select(conversationFields).or('buyer_id.eq.'+user.id+',seller_id.eq.'+user.id);
        if(error||!active)return;
        const ids=(convos||[]).filter(c=>conversationState(c)==='active').map(c=>c.id);
        if(!ids.length){setIncoming([]);previousIds=new Set();return;}
        const {data:rows,error:err}=await supabase.from('messages').select('*').in('conversation_id',ids).neq('sender_id',user.id).order('created_at',{ascending:false}).limit(100);
        if(err||!active)return;
        const messages = rows || [];
        if (previousIds) {
          const latest = messages.find(message => !previousIds.has(message.id) &&
            Date.now() - Date.parse(message.created_at) < 60_000);
          if (latest) messageNotifications.show(latest)?.catch(() => {});
        }
        previousIds = new Set(messages.map(message => message.id));
        setIncoming(messages.map(m=>({...m,conversation:convos.find(c=>c.id===m.conversation_id)})));
      }finally{running=false;}
    }
    AsyncStorage.getItem(key).then(value => {
      if (!active || !value) return;
      const ids = JSON.parse(value);
      if (!Array.isArray(ids)) return;
      seenNoticeIds.current = [...new Set([...ids, ...seenNoticeIds.current])];
      setSeenNotices(seenNoticeIds.current);
    }).catch(()=>{});
    poll().catch(()=>{});const timer=setInterval(()=>poll().catch(()=>{}),5000);
    return()=>{active=false;clearInterval(timer);};
  },[user?.id]);
  const unreadNotices=incoming.filter(m=>!seenNotices.includes(m.id)).length;
  function readNotice(m){
    if (!user) return requestAccount();
    if (typeof m.id === 'string') {
      const next = [...new Set([...seenNoticeIds.current, m.id])];
      seenNoticeIds.current = next;
      setSeenNotices(next);
      AsyncStorage.setItem('mercadousa.noticeSeen.'+user.id,JSON.stringify(next)).catch(()=>{});
    }
    setNoticeOpen(false);setSelected(null);setDraft('');setTab('messages');setThread(m.conversation);
  }
  const [thread,setThread]=useState(null);
  const [chatKeyboard,setChatKeyboard]=useState(false);
  useEffect(()=>{const a=Keyboard.addListener('keyboardDidShow',()=>setChatKeyboard(true));const b=Keyboard.addListener('keyboardDidHide',()=>setChatKeyboard(false));return()=>{a.remove();b.remove();};},[]);
  const fullChat=tab==='messages'&&!!thread;
  const [messageResult,setMessageResult]=useState(null);
  const messages=messageResult?.threadId===thread?.id && messageResult?.userId===user?.id
    ? messageResult?.rows || [] : [];
  const messageRequest=useRef(0);
  const currentThreadId=useRef(null);
  currentThreadId.current=thread?.id;
  const [draft,setDraft]=useState('');
  const [editing,setEditing]=useState(null);
  const [zip,setZip]=useState('');
  const [origin,setOrigin]=useState(null);
  const [radius,setRadius]=useState(25);
  const [locating,setLocating]=useState(false);
  const [mapDragging,setMapDragging]=useState(false);
  const [listingZip,setListingZip]=useState('');
  const [listingLocationOpen,setListingLocationOpen]=useState(false);
  const [automaticLocation,setAutomaticLocation]=useState(null);
  const locationRequest=useRef(0);
  const [locatingListing,setLocatingListing]=useState(false);
  async function detectListingLocation() {
    if (locatingListing) return;
    const request=++locationRequest.current;
    setLocatingListing(true);
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) return;
      const {coords} = await Location.getCurrentPositionAsync({accuracy: Location.Accuracy.Balanced});
      const [place] = await Location.reverseGeocodeAsync(coords);
      if (request!==locationRequest.current || !place?.city || !place?.region) return;
      setAutomaticLocation({
        city: place.city, state: place.region,
        latitude: Number(coords.latitude.toFixed(2)), longitude: Number(coords.longitude.toFixed(2)),
      });
    } catch { if(request===locationRequest.current)setListingLocationOpen(true); }
    finally { if(request===locationRequest.current)setLocatingListing(false); }
  }
  const [busy,setBusy]=useState(false);
  const categoryName=category=>localize(language,categoryLabel(category,language));

  function renderCategoryFilter(id) {
    const selected = category === id;
    const photo = categoryPhotos[id];
    return (
      <TouchableOpacity
        key={id}
        accessibilityRole="button"
        accessibilityState={{selected}}
        onPress={() => setCategory(id)}
        style={[styles.categoryPill, styles.categoryFilter, allCategories ? styles.categoryGridItem : styles.categoryStripItem, selected && styles.categoryActive]}
      >
        {photo ? (
          <Image source={photo} accessible={false} style={[styles.categoryPhoto, allCategories && styles.categoryGridPhoto]}/>
        ) : (
          <Text accessible={false} style={[styles.categoryGlyph, allCategories && styles.categoryGridGlyph, selected && {color:'#121212'}]}>{id === 'All' ? '▦' : '□'}</Text>
        )}
        <Text style={[styles.categoryText, styles.categoryFilterText, selected && styles.categoryTextActive]}>{categoryName(id)}</Text>
      </TouchableOpacity>
    );
  }

  const say=(es,en)=>language==='es'?es:localize(language,en);
  async function locate(code){
    if(!/^\d{5}$/.test(code)) throw new Error(say('Código postal inválido','Invalid ZIP code'));
    const response=await fetch('https://api.zippopotam.us/us/'+code);
    if(!response.ok) throw new Error(say('Código postal no encontrado','ZIP code not found'));
    const data=await response.json();
    const place=data.places?.[0];
    if (!place || !hasCoordinates(place)) {
      throw new Error(say('Código postal no encontrado','ZIP code not found'));
    }
    return {latitude:Number(place.latitude),longitude:Number(place.longitude),city:place['place name'],state:place['state abbreviation']};
  }
  async function applyLocation() {
    if (locating) return;
    const code = zip.trim();
    setLocating(true);
    try {
      const coordinates = await locate(code);
      setOrigin({ ...coordinates, zip: code });
    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setLocating(false);
    }
  }
  function miles(a,b){const rad=x=>x*Math.PI/180;const d= Math.sin(rad(b.latitude-a.latitude)/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(rad(b.longitude-a.longitude)/2)**2;return 3958.8*2*Math.asin(Math.sqrt(Math.min(1,d)));}
  async function loadThreads() {
    if (!user) return;
    const {data,error} = await supabase.from('conversations').select(conversationFields)
      .order('created_at',{ascending:false});
    if (currentUserId.current !== user.id) return;
    if (error) Alert.alert(t.error,error.message);
    else setThreads(data||[]);
  }
  async function updateThreadState(conversation, state) {
    if (!user || changingThread.current) return;
    changingThread.current = true;
    try {
      const {error} = await supabase.from('conversation_preferences').upsert({
        user_id:user.id, conversation_id:conversation.id, state,
      }, {onConflict:'user_id,conversation_id'});
      if (currentUserId.current !== user.id) return;
      if (error) throw error;
      if (state !== 'active') {
        setIncoming(rows=>rows.filter(row=>row.conversation_id!==conversation.id));
        if (currentThreadId.current === conversation.id) {
          Keyboard.dismiss();
          setDraft('');
          setThread(null);
        }
      }
      await loadThreads();
    } catch (error) {
      if (currentUserId.current === user.id) Alert.alert(t.error,error.message);
    } finally {
      changingThread.current = false;
    }
  }
  function confirmThreadDeletion(conversation) {
    Alert.alert(say('Eliminar conversación','Delete conversation'),
      say('Se quitará de tu lista. La otra persona conservará sus mensajes.',
          'This will remove it from your list. The other person will keep their messages.'), [
        {text:say('Cancelar','Cancel'),style:'cancel'},
        {text:say('Eliminar conversación','Delete conversation'),style:'destructive',
          onPress:()=>updateThreadState(conversation,'deleted')},
      ], {cancelable:true});
  }
  function threadActions(conversation) {
    const archived = conversationState(conversation)==='archived';
    Alert.alert(say('Opciones de conversación','Conversation options'),'',[
      {text:archived?say('Desarchivar','Unarchive'):say('Archivar conversación','Archive conversation'),
        onPress:()=>updateThreadState(conversation,archived?'active':'archived')},
      {text:say('Eliminar conversación','Delete conversation'),style:'destructive',
        onPress:()=>confirmThreadDeletion(conversation)},
      {text:say('Cancelar','Cancel'),style:'cancel'},
    ], {cancelable:true});
  }
  const visibleThreads = threads.filter(conversation =>
    conversationState(conversation) === (showArchived ? 'archived' : 'active'));
  async function openThread(item, initialDraft = '') {
    if (!user) {
      setSelected(null);
      setAuthOpen(true);
      return;
    }
    if (!item.seller_id || item.seller_id === user.id) return;

    const { data: existing, error } = await supabase.from('conversations')
      .select(conversationFields).eq('listing_id', item.id).eq('buyer_id', user.id).maybeSingle();
    if (error) return Alert.alert(t.error, error.message);

    let conversation = existing;
    if (!conversation) {
      const { data, error: insertError } = await supabase.from('conversations')
        .insert({ listing_id: item.id, buyer_id: user.id, seller_id: item.seller_id })
        .select(conversationFields).single();
      if (insertError) return Alert.alert(t.error, insertError.message);
      conversation = data;
    }
    if (conversationState(conversation)==='deleted') {
      const {error: restoreError} = await supabase.from('conversation_preferences').upsert({
        user_id:user.id, conversation_id:conversation.id, state:'active',
      }, {onConflict:'user_id,conversation_id'});
      if (restoreError) return Alert.alert(t.error,restoreError.message);
    }
    if (currentUserId.current !== user.id) return;
    setDraft(initialDraft);
    setSelected(null);
    setTab('messages');
    setThread(conversation);
  }
  async function refreshMessages() {
    if (!thread || !user) return;
    const threadId = thread.id;
    const userId = user.id;
    const request = ++messageRequest.current;
    const { data, error } = await supabase.from('messages').select('*')
      .eq('conversation_id', threadId).order('created_at').order('id');
    if (!error && request === messageRequest.current && currentUserId.current === userId &&
        currentThreadId.current === threadId) {
      setMessageResult({ threadId, userId, rows: data || [] });
    }
  }
  async function sendMessage() {
    if (!draft.trim() || !thread || !user || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.from('messages').insert({
        conversation_id: thread.id, sender_id: user.id, body: draft.trim(),
      });
      if (error) throw error;
      if (currentUserId.current === user.id && currentThreadId.current === thread.id) {
        setDraft(current => current === draft ? '' : current);
        refreshMessages().catch(() => {});
      }
    } catch (error) {
      Alert.alert(t.error, error.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(()=>{if(tab==='messages'&&user)loadThreads();},[tab,user?.id]);
  useEffect(() => {
    setMessageResult(null);
    if (!thread || !user) return;
    const poll = () => refreshMessages().catch(() => {});
    poll();
    const timer = setInterval(poll, 4000);
    return () => {
      ++messageRequest.current;
      clearInterval(timer);
    };
  }, [thread?.id, user?.id]);
  useEffect(()=>{
    setThread(null);setDraft('');setThreads([]);setShowArchived(false);setFavorites([]);
    if(user)supabase.from('favorites').select('listing_id').eq('user_id',user.id).then(({data})=>{
      if (currentUserId.current === user.id) setFavorites((data||[]).map(x=>x.listing_id));
    });
  },[user?.id]);
  async function removeListing(item){if(!user)return requestAccount();const {error}=await supabase.from('listings').update({status:'sold'}).eq('id',item.id).eq('seller_id',user.id).select().single();if(error)return Alert.alert('Error',error.message);setListings(prev=>prev.filter(x=>x.id!==item.id));setSelected(null);}
  function editListing(item){if(!user)return requestAccount();++locationRequest.current;setLocatingListing(false);setAutomaticLocation(null);setListingLocationOpen(false);setListingZip('');setPhoto((item.image_urls||[]).map(uri=>({uri,remote:true})));setEditing(item);setForm({title:item.title,price:String(item.price),description:item.description||'',city:item.city,state:item.state,category:item.category});setSelected(null);setCreateOpen(true);}

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', price: '', description: '', city: '', state: '', category: 'Other' });
  const [authOpen, setAuthDialogOpen] = useState(false);
  function setAuthOpen(open) {
    if(open&&previewMode==='guest')return Alert.alert(say('Inicia sesión o regístrate','Sign in or register'));
    setAuthDialogOpen(open);
  }
  function requestAccount() {
    setAuthOpen(true);
  }
  const accountAccess = useRef(null);
  accountAccess.current = {previewMode, requestAccount};
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneMode, setPhoneMode] = useState(false);
  const [phone, setPhone] = useState('');
  const [smsNumber, setSmsNumber] = useState(null);
  const [smsCode, setSmsCode] = useState('');
  const [smsBusy, setSmsBusy] = useState(false);
  const smsEnabled = isSupabaseConfigured && Constants.expoConfig?.extra?.smsEnabled === true;

  function closeAuth() {
    setAuthOpen(false);
    setPhoneMode(false);
    setPhone('');
    setSmsNumber(null);
    setSmsCode('');
  }

  async function submitPhone() {
    if (!smsEnabled || smsBusy) return;
    const number = smsNumber || normalizePhone(phone);
    if (!number) return Alert.alert(say('Incluye el código de país, por ejemplo +1.', 'Include the country code, for example +1.'));
    if (smsNumber && !isSmsCode(smsCode)) return Alert.alert(say('Ingresa el código de 6 dígitos.', 'Enter the 6-digit code.'));
    setSmsBusy(true);
    try {
      if (smsNumber) {
        const { data, error } = await supabase.auth.verifyOtp({ phone: number, token: smsCode, type: 'sms' });
        if (error) throw error;
        if (data.session) closeAuth();
      } else {
        const { error } = await supabase.auth.signInWithOtp({ phone: number, options: { channel: 'sms' } });
        if (error) throw error;
        setSmsNumber(number);
      }
    } catch (error) {
      Alert.alert(say('Error de verificación', 'Verification error'), error.message);
    } finally {
      setSmsBusy(false);
    }
  }
  const [resetOpen, setResetOpen] = useState(false);
const [newPassword, setNewPassword] = useState('');
  const [photo, setPhoto] = useState([]);
  const [profilePage,setProfilePage]=useState(null);
  useEffect(()=>{
    if(user)return;
    setProfilePage(null);setThread(null);setMessageResult(null);setFavorites([]);setTab('home');
    setSellerId(null);setSharing(null);setBoostInfo(false);setPublishNotice(null);setCreateOpen(false);
    setAvatarOpen(false);setAvatarPreview(false);setEditing(null);setPhoto([]);
    setForm({title:'',price:'',description:'',city:'',state:'',category:'Other'});
    setSelected(null);
  },[user?.id]);
  const profileParent=useRef(null);
  function openSettingsChild(page){profileParent.current='preferences';setProfilePage(page);}
  function backProfilePage(){const parent=profileParent.current;profileParent.current=null;setProfilePage(parent);}
  useEffect(()=>{const subscription=BackHandler.addEventListener('hardwareBackPress',()=>{
    if(profilePage){backProfilePage();return true;}
    if(tab!=='home'){if(tab==='messages'&&thread){setThread(null);return true;}setTab('home');return true;}
    return false;
  });return()=>subscription.remove();},[profilePage,tab,thread]);

  const [profileName,setProfileName]=useState('');
  const t = useMemo(()=>messagesFor(language),[language]);
  const [avatarOpen,setAvatarOpen]=useState(false);
  const [avatarPreview,setAvatarPreview]=useState(false);
  const [pendingAvatar,setPendingAvatar]=useState(null);
  const [savingPreset,setSavingPreset]=useState(false);
  const [pendingPersonalPhoto,setPendingPersonalPhoto]=useState(null);
  function closeAvatarPicker() {
    setPendingPersonalPhoto(null);
    setAvatarOpen(false);
    setPendingAvatar(null);
  }
  useEffect(()=>{
    setAvatarOpen(false);
    setAvatarPreview(false);
    setPendingAvatar(null);
    setPendingPersonalPhoto(null);
  },[user?.id]);
  const avatarWindow=useWindowDimensions();
  const resolveChatLook = look => chatColors(look, COLORS);
  const chatAppearance = resolveChatLook(chatLook);
  const customChat = chatLook.mode === 'custom';
  const lightChat = accentText(chatAppearance.background) === '#000000';
  const chatInk = readableText(lightChat ? '#202823' : '#F0F3F1', chatAppearance.background);
  const chatMuted = readableText(lightChat ? '#5D6760' : '#ABB7B0', chatAppearance.background);
  const chatSurface = lightChat ? '#F0F2F1' : '#252927';
  const chatLine = lightChat ? '#E4E9E6' : '#303732';
  const chatAction = readableText(lightChat ? '#216747' : '#91D9AC', chatAppearance.background);
  const renderMessageAppearance = (look, own) => messageAppearance(look, own,
    COLORS.light ? (own ? COLORS.green : COLORS.line) : (own ? '#B68A35' : '#536171'));
  const renderChatWallpaper = (look, mode, preview = false) => {
    if (mode !== 'custom' || look.pattern == null) return null;
    return <View pointerEvents="none" style={[StyleSheet.absoluteFillObject,{opacity:wallpaperOpacity(look)}]}>
      <ChatPattern index={look.pattern} preview={preview}/>
    </View>;
  };
  const [avatarGroup,setAvatarGroup]=useState('religious');
  const [premiumAvatarGroup,setPremiumAvatarGroup]=useState('abstracts');
  const premiumGroups=['mexico','premium'];
  const canBrowsePremiumAvatars=!!user&&benefits?.premium===true;
  const visibleAvatarGroup=premiumGroups.includes(avatarGroup)&&!canBrowsePremiumAvatars
    ? 'religious' : avatarGroup;
  const pendingPreset=pendingAvatar?.userId===user?.id ? pendingAvatar?.id : null;
  const canApplyPreset=!!pendingPreset&&(!requiresPremiumAvatar(pendingPreset)||canBrowsePremiumAvatars);
  function previewPreset(id) {
    if(user&&(!requiresPremiumAvatar(id)||canBrowsePremiumAvatars))setPendingAvatar({id,userId:user.id});
  }
  const avatarSaving=useRef(false);
  const chatScroll=useRef(null);
  const [chatProfile,setChatProfile]=useState(null);
  const chatPeerId=thread&&user?(thread.buyer_id===user.id?thread.seller_id:thread.seller_id===user.id?thread.buyer_id:null):null;
  const chatPeer=chatProfile?.id===chatPeerId?chatProfile:null;
  useEffect(()=>{
    setChatProfile(null);
    if(!chatPeerId||tab!=='messages')return;
    let active=true,busy=false;
    async function loadPeer(){
      if(busy)return;busy=true;
      try{
        const {data,error}=await supabase.from('profiles').select(sellerProfileFields).eq('id',chatPeerId).maybeSingle();
        if(active&&!error&&data)setChatProfile({...data,id:chatPeerId});
      }catch{}finally{busy=false;}
    }
    loadPeer();const timer=setInterval(loadPeer,10000);
    return()=>{active=false;clearInterval(timer);};
  },[chatPeerId,tab]);
  const personalPhoto=pendingPersonalPhoto?.userId===user?.id ? pendingPersonalPhoto : null;
  async function updateAvatar(metadata) {
    const {data,error}=await supabase.auth.updateUser({data:metadata});
    if(error)throw error;
    if(currentUserId.current===user.id){
      setUser(data.user);
      closeAvatarPicker();
    }
  }
  async function saveAvatar({remove=false}={}) {
    if(!user||avatarSaving.current||(!remove&&!personalPhoto&&!canApplyPreset))return;
    if(previewMode)return Alert.alert(say('Modo de simulación','Preview mode'));
    avatarSaving.current=true;
    setSavingPreset(true);
    try {
      let url=null;
      if(!remove&&personalPhoto){
        const photo=await manipulateAsync(personalPhoto.uri,[{resize:{width:768}}],{
          compress:0.88,format:SaveFormat.JPEG,base64:true,
        });
        if(currentUserId.current!==user.id)return;
        const bucket=supabase.storage.from('Listing-photos');
        const path=user.id+'/avatar-'+Date.now()+'.jpg';
        const {error}=await bucket.upload(path,toByteArray(photo.base64).buffer,{contentType:'image/jpeg'});
        if(error)throw error;
        url=bucket.getPublicUrl(path).data.publicUrl;
      }
      if(currentUserId.current!==user.id)return;
      await updateAvatar({avatar_url:url,avatar_preset:remove||personalPhoto?null:pendingPreset});
      if(remove&&currentUserId.current===user.id){
        const bucket=supabase.storage.from('Listing-photos');
        const folder=user.id+'/';
        const prefix=bucket.getPublicUrl(folder).data.publicUrl;
        const previousUrl=user.user_metadata?.avatar_url;
        const filename=previousUrl?.startsWith(prefix)?previousUrl.slice(prefix.length):null;
        if(filename&&/^avatar-[0-9]+[.]jpg$/.test(filename)){
          const {error}=await bucket.remove([folder+filename]);
          if(error)Alert.alert(t.error,say('La foto se quitó del perfil, pero no se pudo borrar el archivo.',
            'The photo was removed from your profile, but its file could not be deleted.'));
        }
      }
    } catch {
      Alert.alert(t.error,say('No se pudo guardar la foto. Verifica tu conexión e inténtalo de nuevo.',
        'Could not save the photo. Check your connection and try again.'));
    } finally {
      avatarSaving.current=false;
      setSavingPreset(false);
    }
  }
  async function changeAvatar(camera) {
    if(!user||avatarSaving.current)return;
    if(previewMode)return Alert.alert(say('Modo de simulación','Preview mode'));
    avatarSaving.current=true;
    try {
      if(camera){
        const permission=await ImagePicker.requestCameraPermissionsAsync();
        if(!permission.granted){
          const title=say('Permiso de cámara','Camera permission');
          const message=say('Permite el acceso a la cámara para tomar una selfie.','Allow camera access to take a selfie.');
          return Alert.alert(title,message,permission.canAskAgain?undefined:[
            {text:say('Cancelar','Cancel'),style:'cancel'},
            {text:say('Abrir ajustes','Open settings'),onPress:()=>Linking.openSettings().catch(()=>Alert.alert(t.error))},
          ]);
        }
      }
      if(currentUserId.current!==user.id)return;
      // The system photo picker grants access to the selected photo without broad media permissions.
      const options={mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:1};
      const result=camera
        ? await ImagePicker.launchCameraAsync({...options,cameraType:ImagePicker.CameraType.front})
        : await ImagePicker.launchImageLibraryAsync(options);
      const asset=result.assets?.[0];
      if(!result.canceled&&asset?.uri&&currentUserId.current===user.id){
        setPendingAvatar(null);
        setPendingPersonalPhoto({uri:asset.uri,userId:user.id});
      }
    } catch {
      Alert.alert(t.error,say('No se pudo abrir la cámara o la galería.','Could not open the camera or photo library.'));
    } finally {
      avatarSaving.current=false;
    }
  }
  function removeAvatar() {
    Alert.alert(say('Quitar foto','Remove photo'),
      say('Se restaurará el avatar predeterminado.','Your default avatar will be restored.'),[
        {text:say('Cancelar','Cancel'),style:'cancel'},
        {text:say('Quitar foto','Remove photo'),style:'destructive',onPress:()=>saveAvatar({remove:true})},
      ]);
  }
  async function pickImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.6,
        allowsMultipleSelection: true,
        selectionLimit: Math.max(1,photoLimit-photo.length),
        base64: true,
      });
      if (result.canceled) return;
      const assets = result.assets || [];
      if (!assets.length || assets.some(a=>!a.uri||!a.base64)) throw new Error(say('No se recibió la imagen','No image received'));
      setPhoto(prev=>[...prev,...assets].slice(0,photoLimit));
    } catch (e) {
      Alert.alert(say('No se pudo abrir la foto','Could not open photo'), e.message);
    }
  }
  async function resetPassword() {
  if (!email.trim()) {
    return Alert.alert('Aviso', 'Escribe tu correo electrónico.');
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    { redirectTo: 'mercadousa://reset-password' }
  );

  if (error) {
    return Alert.alert('Error', error.message);
  }

  Alert.alert('Revisa tu correo', 'Te enviamos un enlace para recuperar tu contraseña.');
  }async function updatePassword() {
  if (newPassword.length < 8) {
    return Alert.alert('Aviso', 'Usa al menos 8 caracteres.');
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword
  });

  if (error) {
    return Alert.alert('Error', error.message);
  }

  setNewPassword('');
  setResetOpen(false);
  Alert.alert('Listo', 'Contraseña actualizada correctamente.');
  }useEffect(() => {
  if (!isSupabaseConfigured) return;

  async function handleRecovery(url) {
    const id = listingIdFromUrl(url);
    if (id) {
      try {
        const { data, error } = await supabase.from('listings').select('*')
          .eq('id', id).eq('status', 'active').maybeSingle();
        if (error) throw error;
        if (!data) {
          Alert.alert('MercadoUSA', 'Publicación no disponible / Listing unavailable');
          return;
        }
        setSellerId(null);
        setPhotoIndex(null);
        setTab('home');
        setSelected(data);
      } catch {
        Alert.alert('MercadoUSA', 'No se pudo cargar la publicación / Could not load listing');
      }
      return;
    }
    if (isAccountLink(url)) {
      const {data} = await supabase.auth.getSession();
      const {previewMode, requestAccount} = accountAccess.current;
      if (!accountUser(data.session?.user, previewMode)) requestAccount();
      return;
    }
    if (typeof url !== 'string' || !/^mercadousa:\/\/reset-password(?:[?#]|$)/.test(url)) return;

    const params = new URLSearchParams(
      url.split('#')[1] || ''
    );

    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');

    if (params.get('type') !== 'recovery') return;

    if (access_token && refresh_token) {
      const { data, error } = await supabase.auth.setSession({
        access_token,
        refresh_token
      });

      if (error) {
        return Alert.alert('Error', error.message);
      }

      setUser(data.user);
      setAuthOpen(false);
      setResetOpen(true);
    }
  }

  Linking.getInitialURL().then(handleRecovery);

  const subscription = Linking.addEventListener(
    'url',
    ({ url }) => handleRecovery(url)
  );

  return () => subscription.remove();
}, []);
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    async function loadListings() {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (!active) return;
      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      setListings(data || []);
    }

    loadListings();
    return () => { active = false; };
  }, [user]);
  useEffect(() => { if (!isSupabaseConfigured) return; supabase.auth.getSession().then(({data})=>setUser(data.session?.user || null)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user || null)); return ()=>subscription.unsubscribe(); }, []);
  const [featuredClock, setFeaturedClock] = useState(Date.now);
  useEffect(() => {
    const next = Math.min(...listings.map(item => Date.parse(item.featured_until))
      .filter(expiration => expiration > featuredClock));
    if (!Number.isFinite(next)) return;
    const timeout = setTimeout(() => setFeaturedClock(Date.now()), Math.min(Math.max(next - Date.now(), 1), 2147483647));
    return () => clearTimeout(timeout);
  }, [listings, featuredClock]);
  const visibleListings = useMemo(() => sortFeatured(listings.filter(item => {
    const matchesQuery = (item.title + ' ' + item.city + ' ' + item.state + ' ' + item.category).toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'All' || item.category === category;
    const matchesTab = tab !== 'favorites' || favorites.includes(item.id);
    return matchesQuery && matchesCategory && matchesTab && (!origin || (hasCoordinates(item) && miles(origin,item)<=radius));
  }), Date.now()), [listings, query, category, tab, favorites, origin, radius, featuredClock]);

  const toggleFavorite = async id => { if(!user){setSelected(null);setAuthOpen(true);return;}const exists=favorites.includes(id);const r=exists?await supabase.from('favorites').delete().eq('user_id',user.id).eq('listing_id',id):await supabase.from('favorites').insert({user_id:user.id,listing_id:id});if(r.error)return Alert.alert('Error',r.error.message);setFavorites(prev=>exists?prev.filter(x=>x!==id):[...prev,id]);};

  async function signIn() {
    if (!isSupabaseConfigured) {
      Alert.alert(t.demoTitle, t.backendSetup);
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return Alert.alert(t.error, error.message);
    setUser(data.user);
    setAuthOpen(false);
  }

  async function signUp() {
  if (!isSupabaseConfigured) {
    Alert.alert(t.demoTitle, t.backendSetup);
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password
  });

  if (error) {
    return Alert.alert(t.error, error.message);
  }

  setUser(data.session?.user || null);
  setAuthOpen(false);

  if (!data.session) {
    Alert.alert(t.checkEmail, t.confirmEmail);
  }
  }

  const publishingListing=useRef(false);
  const [publishing,setPublishing]=useState(false);
  async function publishListing() {
    if(!user)return requestAccount();
    if(publishingListing.current)return;
    publishingListing.current=true;
    setPublishing(true);
    try { await saveListing(); }
    catch(error) { Alert.alert(t.error,error.message); }
    finally { publishingListing.current=false;setPublishing(false); }
  }

  async function saveListing() {
        const { data, error: sessionError } =
      await supabase.auth.getUser();

    if (sessionError || !accountUser(data?.user, previewMode) || data.user.id !== currentUserId.current) {
      setUser(null);
      setCreateOpen(false);
      setAuthOpen(true);
      return Alert.alert(
        'Sesión requerida',
        'Inicia sesión nuevamente para publicar.'
      );
    }
    const price = form.category === 'Free Items' ? 0 : Number(form.price);
    const invalidPrice = form.category !== 'Free Items' && (!Number.isFinite(price) || price <= 0);
    if (!form.title.trim() || invalidPrice) {
      return Alert.alert(t.missingFields, t.requiredFields);
    }
    let imageUrls=[];
    let coords={},city=form.city.trim(),state=form.state.trim(); if(automaticLocation){const {latitude,longitude}=automaticLocation;coords={latitude,longitude};city=automaticLocation.city;state=automaticLocation.state;} else if(listingZip){try{const point=await locate(listingZip.trim());coords={latitude:Number(point.latitude.toFixed(2)),longitude:Number(point.longitude.toFixed(2))};city=point.city;state=point.state;}catch(e){setListingLocationOpen(true);return Alert.alert(t.error,e.message);}} if(!city||!state){setListingLocationOpen(true);return Alert.alert(say('Selecciona tu ubicación','Choose your location'),say('Introduce tu código postal una vez.','Enter your ZIP code once.'));}
    if(listingZip&&!automaticLocation)AsyncStorage.setItem('mercadousa.listingZip.'+data.user.id,listingZip.trim()).catch(()=>{});
    try {
      for (const [i,asset] of photo.entries()) {
        if(asset.remote){imageUrls.push(asset.uri);continue;}
        if(!asset.base64)throw new Error(say('Selecciona la foto nuevamente','Select the photo again'));
        const path=data.user.id+'/'+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2)+'.jpg';
        const bytes=toByteArray(asset.base64);
        const {error}=await supabase.storage.from('Listing-photos').upload(path,bytes.buffer,{contentType:'image/jpeg'});
        if(error)throw error;
        imageUrls.push(supabase.storage.from('Listing-photos').getPublicUrl(path).data.publicUrl);
      }
    } catch(e){return Alert.alert(say('Error de fotografía','Photo error'),e.message);}
    const item = {
      id: 'local-' + Date.now(), title: form.title.trim(), price,
      description: form.description.trim(), city, state,
      category: form.category, seller: user?.email || 'MercadoUSA member',
        image_urls: imageUrls,
      created_at: new Date().toISOString()
    };
    if (isSupabaseConfigured && user) {
      const payload = {
        title: item.title, price: item.price, description: item.description,
    city: item.city,
state: item.state,
category: item.category,
seller_id: data.user.id,
image_urls: imageUrls, ...coords
      }; const {data:saved,error}=await (editing ? supabase.from('listings').update(payload).eq('id',editing.id).eq('seller_id',data.user.id) : supabase.from('listings').insert(payload)).select().single();
      if (error) return Alert.alert(t.error, error.message);
      setListings(prev=>[saved,...prev.filter(x=>x.id!==saved.id)]);
    }
    setEditing(null);setListingZip('');
    setForm({ title: '', price: '', description: '', city: '', state: '', category: 'Other' });
    setPhoto([]);
    setCreateOpen(false);
    setTab('home');
    setCategory('All');setQuery('');setOrigin(null);setHomeMap(false);setAllCategories(false);
    setPublishNotice(editing?'edited':'published');
  }

  function reportListing() {
    if(!user)return requestAccount();
    Alert.alert(t.reportTitle, t.reportBody, [
      { text: t.cancel, style: 'cancel' },
      { text: t.sendReport, onPress: () => Alert.alert(t.thanks, t.reportReceived) }
    ]);
  }

  function openCreateListing(initialCategory = 'Other') {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setEditing(null);
    ++locationRequest.current;setLocatingListing(false);
    setAutomaticLocation(null);
    setListingLocationOpen(false);
    setListingZip(origin?.zip||zip||user?.user_metadata?.zip||'');
    AsyncStorage.getItem('mercadousa.listingZip.'+user.id).then(v=>{if(v&&!origin?.zip&&!zip&&!user?.user_metadata?.zip)setListingZip(current=>current||v);}).catch(()=>{});
    setForm({title:'',price:'',description:'',city:'',state:'',category:typeof initialCategory==='string'?initialCategory:'Other'});
    setPhoto([]);
    setCreateOpen(true);
    if (!origin?.zip && !zip && !user?.user_metadata?.zip) detectListingLocation();
  }

  const locationControls = (
    <View style={styles.locationPanel}>
      <Text style={styles.fieldLabel}>{say('Buscar cerca de un código postal','Search near ZIP code')}</Text>
      <View style={styles.locationRow}>
        <TextInput style={[styles.fieldInput, styles.zipInput]} value={zip}
          onChangeText={value=>setZip(value.replace(/\D/g,''))} editable={!locating}
          keyboardType="number-pad" maxLength={5} placeholder="ZIP" placeholderTextColor={COLORS.muted}
          accessibilityLabel={say('Código postal','ZIP code')} onSubmitEditing={applyLocation}/>
        <TouchableOpacity style={[styles.primaryButton, styles.locationButton]} accessibilityRole="button"
          accessibilityState={{busy:locating,disabled:locating}} disabled={locating} onPress={applyLocation}>
          <Text style={styles.primaryText}>{locating ? say('Buscando…','Searching…') : say('Aplicar','Apply')}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.fieldLabel}>{say('Distancia de búsqueda','Search distance')}</Text>
      <View style={styles.distanceOptions}>
        {[1,5,10,25,50,100].map(n=>(
          <TouchableOpacity key={n} style={[styles.categoryPill,styles.distancePill,radius===n&&styles.categoryActive]}
            accessibilityRole="button" accessibilityState={{selected:radius===n}} onPress={()=>setRadius(n)}>
            <Text style={[styles.categoryText,radius===n&&styles.categoryTextActive]}>{n} mi</Text>
          </TouchableOpacity>
        ))}
      </View>
      {origin && <View style={styles.locationRow}>
        <Text style={styles.muted}>ZIP {origin.zip} · {radius} mi</Text>
        <TouchableOpacity style={styles.clearLocation} accessibilityRole="button" disabled={locating} onPress={()=>setOrigin(null)}>
          <Text style={styles.secondaryText}>{say('Quitar filtro','Clear filter')}</Text>
        </TouchableOpacity>
      </View>}
    </View>
  );

  const Header = () => (
    <View style={styles.header}>
      <View style={{flex:1, minWidth:0}}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.brand}>Mercado<Text style={{color: COLORS.green}}>USA</Text></Text>
        <Text style={styles.tagline}>{t.tagline}</Text>
      </View>
      <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
        <TouchableOpacity accessibilityRole="button"
          accessibilityLabel={COLORS.light?say('Activar tema oscuro','Switch to dark theme'):say('Activar tema claro','Switch to light theme')}
          onPress={()=>chooseTheme(COLORS.light?'':LIGHT_THEME)} style={styles.themeToggle}>
          <SvgXml width={22} height={22} xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${COLORS.green}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${COLORS.light?'<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4m11.2-11.2L19 5"/>'}</svg>`}/>
        </TouchableOpacity>
        {user&&<><TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Ajustes','Settings')} onPress={()=>{if(!user){setAuthOpen(true);return;}setTab('profile');setProfilePage('preferences');}} style={{width:38,height:44,alignItems:'center',justifyContent:'center'}}><SvgXml width={25} height={25} xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${COLORS.green}" d="M10 2h4l.7 3 2 .9 2.7-1.5 2.8 2.8-1.5 2.7.9 2 3 .7v4l-3 .7-.9 2 1.5 2.7-2.8 2.8-2.7-1.5-2 .9-.7 3h-4l-.7-3-2-.9-2.7 1.5-2.8-2.8 1.5-2.7-.9-2-3-.7v-4l3-.7.9-2-1.5-2.7 2.8-2.8 2.7 1.5 2-.9z" transform="translate(1 0) scale(.88)"/><circle cx="11.6" cy="12.8" r="4" fill="${COLORS.white}"/></svg>`}/></TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Notificaciones','Notifications')} onPress={()=>user?setNoticeOpen(true):setAuthOpen(true)} style={{padding:5}}>
<Image source={require('./assets/notification-icon.png')} style={{width:25,height:25,tintColor:COLORS.green}} />
{unreadNotices>0&&<View style={{position:'absolute',right:0,top:0,backgroundColor:'#C62828',borderRadius:10,minWidth:18,paddingHorizontal:3}}><Text style={{color:'#fff',fontSize:10,textAlign:'center'}}>{unreadNotices>99?'99+':unreadNotices}</Text></View>}
</TouchableOpacity></>}
<TouchableOpacity style={styles.langPill} onPress={()=>{if(benefits?.premium){setTab('profile');setProfilePage('settings');}else changeLanguage(language==='es'?'en':'es');}}>
          <Text style={styles.langText}>{language.toUpperCase()}</Text>
        </TouchableOpacity>
        {user?<TouchableOpacity style={styles.avatar} accessibilityRole="button" accessibilityLabel={t.profile} onPress={() => setTab('profile')}>
          <AvatarArt language={language} user={user} size={36} square/>
        </TouchableOpacity>:<TouchableOpacity accessibilityRole="button" onPress={requestAccount} style={styles.langPill}>
          <Text style={styles.langText}>{say('Entrar','Sign in')}</Text>
        </TouchableOpacity>}
      </View>
    </View>
  );

  const [sharing, setSharing] = useState(null);

  async function shareVia(channel) {
    if(!user)return requestAccount();
    const link = publicListingUrl(sharing.id);
    try {
      if (channel === 'copy') {
        await Clipboard.setStringAsync(link);
      } else if (channel === 'native') {
        await Share.share(Platform.OS === 'ios' ? { url: link } : { message: link });
      } else {
        const encodedLink = encodeURIComponent(link);
        const urls = {
          whatsapp: 'https://wa.me/?text=' + encodedLink,
          sms: 'sms:' + (Platform.OS === 'ios' ? '&' : '?') + 'body=' + encodedLink,
          email: 'mailto:?subject=' + encodeURIComponent(sharing.title) + '&body=' + encodedLink,
        };
        await Linking.openURL(urls[channel]);
      }
      setSharing(null);
    } catch {
      Alert.alert(t.error, say('No se pudo compartir el enlace.', 'Could not share the link.'));
    }
  }

  const canShare = item => user && publicListingUrl(item.id) && item.status === 'active';
  const sharePicker = sharing && (
    <View style={{flex:1,justifyContent:'center',backgroundColor:'#0009',padding:22}}>
      <View accessibilityViewIsModal style={[styles.profileBox,{gap:8}]}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Compartir publicación','Share listing')}</Text>
        {[
          ['whatsapp', 'logo-whatsapp', 'WhatsApp'],
          ['native', 'chatbubble-outline', say('Messenger y otras apps','Messenger and other apps')],
          ['sms', 'chatbox-ellipses-outline', 'SMS'],
          ['email', 'mail-outline', say('Correo electrónico','Email')],
          ['copy', 'copy-outline', say('Copiar enlace','Copy link')],
        ].map(([channel, icon, label]) => (
          <TouchableOpacity key={channel} accessibilityRole="button" style={[styles.secondaryButton,{flexDirection:'row',alignItems:'center',gap:12}]} onPress={() => shareVia(channel)}>
            <ChatIcon name={icon} size={20} color={COLORS.green}/>
            <Text style={styles.secondaryText}>{label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={() => setSharing(null)}>
          <Text style={styles.secondaryText}>{say('Cancelar','Cancel')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  const ListingCard = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.9}>
      <View>
        <ProductPhoto uri={item.image_urls?.[0] || item.image} style={styles.productImage} label={say("Sin fotografía","No photo")} />
        {canShare(item) && <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Compartir publicación','Share listing')} style={[styles.heart,{right:45}]} onPress={() => setSharing(item)}>
          <ChatIcon name="share-social-outline" size={20} color={COLORS.green}/>
        </TouchableOpacity>}
        {user&&<TouchableOpacity style={styles.heart} onPress={() => toggleFavorite(item.id)}>
          <Ionicons name={favorites.includes(item.id) ? 'heart' : 'heart-outline'} size={20} color={favorites.includes(item.id) ? '#E5484D' : COLORS.navy}/>
        </TouchableOpacity>}
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.price}>{(Number(item.price)===0?say('GRATIS','FREE'):money(item.price))}</Text>
        {isFeatured(item)&&<Text style={{color:COLORS.green,fontSize:11,fontWeight:'800'}}>{say('Destacado','Featured')}</Text>}
        <Text style={styles.productTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.location}><Ionicons name="location-outline" size={12}/> {item.city}, {item.state}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safe,fullChat&&{backgroundColor:chatAppearance.background}]}>
      <StatusBar style={(fullChat ? lightChat : COLORS.light)?"dark":"light"}/>
      {!fullChat&&<Header/>}
      {!fullChat&&(activeMexicoPhoto
        ? <MexicoPhotoBanner photo={activeMexicoPhoto} colors={COLORS} say={say} onOpen={()=>setSceneryViewer(activeMexicoPhoto)} height={tab==='home'?72:tab==='profile'?60:44}/>
        : <CountryArt id={themeId} height={tab==='home'?72:tab==='profile'?60:44} section={tab}/>)}
      {user&&sceneryOpen&&!profilePage&&<MexicoTheme key={user?.id||'guest'} preferences={scenery} onApply={savePreferences}
        rotationAllowed={rotationAllowed} onClose={()=>setSceneryOpen(false)} colors={COLORS} say={say}/>}
      {sceneryViewer&&<SceneryViewer initialPhoto={sceneryViewer} photos={photosForCountry(sceneryPhotos,scenery.country)}
        say={say} onClose={()=>setSceneryViewer(null)} onPin={user ? photo=>{
          savePreferences({...scenery,mode:'pinned',photoId:photo.id}).catch(error=>Alert.alert(t.error,error.message));
        } : undefined}/>}
      {!user&&guestSceneryCountry&&<SceneryViewer
        initialPhoto={photosForCountry(sceneryPhotos,guestSceneryCountry)[0]}
        photos={photosForCountry(sceneryPhotos,guestSceneryCountry)}
        say={say} onClose={()=>setGuestSceneryCountry(null)}/>}
      {tab === 'messages' ? (
  <View style={{flex:1,paddingHorizontal:16,paddingTop:thread?6:16,paddingBottom:thread?4:16,backgroundColor:thread?chatAppearance.background:undefined}}>
  {!thread&&<Text style={styles.sectionTitle}>{say('Mensajes','Messages')}</Text>}
  {!user ? <TouchableOpacity style={styles.primaryButton} onPress={()=>setAuthOpen(true)}><Text style={styles.primaryText}>{t.signIn}</Text></TouchableOpacity> : thread ? <>
  <View style={{flexDirection:'row',alignItems:'center',gap:8,paddingBottom:4,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:chatLine}}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Volver','Back')}
      onPress={()=>{Keyboard.dismiss();setDraft('');setSalesEmojiOpen(false);setThread(null);}} style={{padding:10}}>
      <ChatIcon name="chevron-back" size={22} color={chatInk}/>
    </TouchableOpacity>
    {chatPeerId&&<TouchableOpacity accessibilityRole="button" onPress={()=>setSellerId(chatPeerId)}
      style={{flexDirection:'row',alignItems:'center',gap:8,minHeight:44,flex:1}}>
      <AvatarArt language={language} user={{user_metadata:chatPeer||{}}} size={32}/>
      <Text numberOfLines={1} style={{flex:1,color:chatInk,fontSize:15,fontWeight:'600'}}>{chatPeer?.display_name||say('Miembro de MercadoUSA','MercadoUSA member')}</Text>
    </TouchableOpacity>}
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Opciones de conversación','Conversation options')}
      onPress={()=>Alert.alert(say('Conversación','Conversation'),'', [
        {text:say('Ver perfil','View profile'),onPress:()=>chatPeerId&&setSellerId(chatPeerId)},
        {text:say('Valorar perfil','Review profile'),onPress:()=>chatPeerId&&setSellerId(chatPeerId)},
        {text:say('Ver mi perfil','View my profile'),onPress:()=>setSellerId(user.id)},
        {text:say('Cerrar','Close'),style:'cancel'},
      ])} style={{marginLeft:'auto',padding:11}}>
      <ChatIcon name="ellipsis-horizontal" size={20} color={chatInk}/>
    </TouchableOpacity>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Eliminar conversación','Delete conversation')}
      onPress={()=>confirmThreadDeletion(thread)} style={{padding:10}}>
      <ChatIcon name="trash-outline" size={20} color={COLORS.light?'#B42318':'#FF7777'}/>
    </TouchableOpacity>
  </View>
  {!chatKeyboard && <ChatListingCard thread={thread} say={say} onOpen={setSelected}/>}
  <View style={{flex:1,overflow:'hidden',backgroundColor:chatAppearance.background}}>
    {renderChatWallpaper(chatAppearance, chatLook.mode)}
    <ScrollView ref={chatScroll} style={{flex:1}} contentContainerStyle={{paddingVertical:8,flexGrow:1,justifyContent:'flex-end'}}
      onContentSizeChange={()=>chatScroll.current?.scrollToEnd({animated:false})}>
      {messages.map((message,index)=>{
        const own=message.sender_id===user.id;
        const appearance=renderMessageAppearance(chatAppearance,own);
        const sentAt=message.created_at?new Date(message.created_at):null;
        const previous=messages[index-1]?.created_at;
        const newDay=sentAt&&(!previous||new Date(previous).toDateString()!==sentAt.toDateString());
        const inlineTime=!customChat&&!message.media_path;
        return <React.Fragment key={message.id}>
          {newDay&&<Text style={{alignSelf:'center',color:chatMuted,fontSize:11,marginVertical:8}}>{sentAt.toLocaleDateString(language,{month:'short',day:'numeric',year:'numeric'})}</Text>}
          <View style={[
            {alignSelf:own?'flex-end':'flex-start',maxWidth:chatAppearance.width+'%',marginVertical:chatAppearance.spacing/2},
            !customChat&&{width:chatAppearance.width+'%'},
            appearance.container,
          ]}>
            <View style={inlineTime&&{flexDirection:'row',alignItems:'baseline',justifyContent:'space-between',gap:8}}>
              {message.media_path
                ? <ChatMedia message={message} say={say} showAlert={Alert.alert} surface={chatAppearance.background} ink={chatInk} color={appearance.ink}/>
                : <Text style={[appearance.text,inlineTime&&{flexShrink:1}]}>{message.body}</Text>}
              {sentAt&&<Text style={{fontSize:10,marginTop:inlineTime?0:4,textAlign:'right',color:appearance.time||appearance.ink}}>{sentAt.toLocaleTimeString(language,{hour:'numeric',minute:'2-digit'})}</Text>}
            </View>
          </View>
        </React.Fragment>;
      })}
    </ScrollView>
  </View>
  <View style={{borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:chatLine}}>
    <ChatMediaTools key={thread.id+':'+user.id} say={say} showAlert={Alert.alert} accent={chatAction} disabled={busy} send={async (uri,kind,encoded)=>{
      await sendChatMedia(thread.id,user.id,uri,kind,encoded);
      if(currentThreadId.current===thread.id&&currentUserId.current===user.id) await refreshMessages();
    }}/>
    {salesEmojiOpen&&<ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" accessibilityLabel={say('Emoticonos de ventas','Sales emojis')}
      style={{backgroundColor:chatSurface,borderRadius:8,maxHeight:150}} contentContainerStyle={{flexDirection:'row',flexWrap:'wrap'}}>
      {['💰','🤝','🏷️','🛒','💵','✅','📍','🔒','🔥','⏰','📦','⭐','👍','🙏','💲','👑'].map(emoji=><TouchableOpacity key={emoji} accessibilityRole="button" accessibilityLabel={emoji}
        onPress={()=>setDraft(value=>value+emoji)} style={{width:'25%',alignItems:'center',padding:8}}><Text style={{fontSize:22}}>{emoji}</Text></TouchableOpacity>)}
    </ScrollView>}
    <View style={{flexDirection:'row',alignItems:'flex-end',gap:6,paddingBottom:4}}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Emoticonos de ventas','Sales emojis')}
        accessibilityState={{expanded:salesEmojiOpen}} onPress={()=>setSalesEmojiOpen(value=>!value)}
        style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}>
        <ChatIcon name="happy-outline" size={19} color={chatAction}/>
      </TouchableOpacity>
      <TextInput style={{flex:1,minHeight:44,maxHeight:90,fontSize:15,borderRadius:10,paddingHorizontal:11,paddingVertical:10,
        backgroundColor:chatSurface,color:readableText(chatInk,chatSurface)}}
        multiline value={draft} onChangeText={setDraft} placeholder={say('Escribe un mensaje','Write a message')}
        placeholderTextColor={readableText(chatMuted,chatSurface)}/>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Enviar','Send')}
        style={{width:44,height:44,borderRadius:10,backgroundColor:'#216747',alignItems:'center',justifyContent:'center',opacity:busy||!draft.trim()?0.5:1}}
        onPress={sendMessage} disabled={busy||!draft.trim()}>
        <ChatIcon name="send" size={18} color="#FFFFFF"/>
      </TouchableOpacity>
    </View>
  </View>
  </> : <ScrollView>
    <TouchableOpacity style={styles.secondaryButton} onPress={()=>setShowArchived(value=>!value)} accessibilityRole="button">
      <Text style={styles.secondaryText}>{showArchived?say('Conversaciones activas','Active conversations'):say('Archivadas','Archived')}</Text>
    </TouchableOpacity>
    {visibleThreads.map(c=><ConversationCard onActions={()=>threadActions(c)} key={c.id} conversation={c} userId={user?.id} say={say} unread={incoming.filter(m=>m.conversation_id===c.id&&!seenNotices.includes(m.id)).length} onOpen={()=>{const next=[...new Set([...seenNoticeIds.current,...incoming.filter(m=>m.conversation_id===c.id).map(m=>m.id)])];seenNoticeIds.current=next;setSeenNotices(next);AsyncStorage.setItem('mercadousa.noticeSeen.'+user.id,JSON.stringify(next)).catch(()=>{});setThread(c);}}/>)}{!visibleThreads.length&&<Text style={styles.muted}>{say('Sin conversaciones','No conversations')}</Text>}</ScrollView>}
  </View>
      ) : tab === 'profile' ? (
        <ScrollView contentContainerStyle={styles.page}>
          <Text style={styles.sectionTitle}>{t.myAccount}</Text>
          <View style={styles.profileBox}>
            <View style={{alignItems:'center',marginBottom:12}}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Ampliar foto de perfil','Enlarge profile photo')} onPress={()=>user?setAvatarPreview(true):setAuthOpen(true)}>
                <AvatarArt language={language} user={user} size={96} square/>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={()=>user?setAvatarOpen(true):setAuthOpen(true)} style={{paddingVertical:8}}>
                <Text style={{color:COLORS.green,fontWeight:'700'}}>{say('Cambiar foto de perfil','Change profile photo')}</Text>
              </TouchableOpacity>
            </View>
            <Modal visible={avatarPreview} animationType="fade" onRequestClose={()=>setAvatarPreview(false)}>
              <SafeAreaView style={{flex:1,backgroundColor:COLORS.bg}}>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Cerrar','Close')} onPress={()=>setAvatarPreview(false)} style={{alignSelf:'flex-end',padding:18}}><Text style={{color:COLORS.navy,fontSize:32}}>×</Text></TouchableOpacity>
                <View style={{flex:1,alignItems:'center',justifyContent:'center'}}>
                  <AvatarArt user={user} square contain language={language} size={Math.max(96,Math.min(avatarWindow.width-24,avatarWindow.height-120))}/>
                </View>
              </SafeAreaView>
            </Modal>
            <Modal visible={avatarOpen&&!!user} transparent animationType="slide" onRequestClose={()=>{if(!avatarSaving.current)closeAvatarPicker();}}>
              <SafeAreaView edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:'#0009',justifyContent:'center',paddingHorizontal:12,paddingVertical:8}}>
                <View style={{flex:1,backgroundColor:COLORS.white,borderRadius:20,padding:12,minHeight:0,overflow:'hidden'}}>
                  <Text style={{color:COLORS.navy,fontSize:20,fontWeight:'800',marginBottom:16}}>{say('Elige tu foto','Choose your photo')}</Text>
                  <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:12}}>
                    {[
                      ['camera-outline','#6941C6',say('Tomar selfie','Take selfie'),()=>changeAvatar(true),false],
                      ['images-outline','#175CD3',say('Elegir de la galería','Choose from gallery'),()=>changeAvatar(false),false],
                      ['trash-outline','#B42318',say('Quitar foto','Remove photo'),removeAvatar,
                        !user?.user_metadata?.avatar_url&&!user?.user_metadata?.avatar_preset],
                    ].map(([icon,color,label,action,unavailable])=><TouchableOpacity key={icon}
                      accessibilityRole="button" disabled={savingPreset||unavailable} onPress={action}
                      style={{flex:1,minHeight:54,padding:6,gap:4,borderRadius:10,backgroundColor:color,
                        opacity:unavailable?0.55:1,alignItems:'center',justifyContent:'center'}}>
                      <ChatIcon name={icon} size={20} color="#fff"/>
                      <Text style={{color:'#fff',fontWeight:'800',textAlign:'center',fontSize:12}}>{label}</Text>
                    </TouchableOpacity>)}
                  </View>
                  <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:12}}>
                    {[
                      ['religious',say('Imágenes religiosas (20)','Religious images (20)')],
                      ['verses',say('Versículos bíblicos (10)','Bible verses (10)')],
                      ['prayers',say('Oraciones (10)','Prayers (10)')],
                      ['landscape',say('Playas y paisajes','Beaches & scenery')],
                      ...(canBrowsePremiumAvatars?[['mexico',say('México Premium','Mexico Premium')],['premium','Premium']]:[]),
                    ].map(([group,label])=><TouchableOpacity key={group} accessibilityRole="tab"
                      accessibilityState={{selected:visibleAvatarGroup===group}} disabled={savingPreset} onPress={()=>{setPendingAvatar(null);setPendingPersonalPhoto(null);setAvatarGroup(group);}}
                      style={{flexGrow:1,paddingHorizontal:8,paddingVertical:10,borderRadius:10,backgroundColor:visibleAvatarGroup===group?COLORS.green:COLORS.bg}}>
                      <Text style={{fontWeight:'800',textAlign:'center',color:visibleAvatarGroup===group?COLORS.onAccent:COLORS.navy}}>{label}</Text>
                    </TouchableOpacity>)}
                  </View>
                  <ScrollView key={visibleAvatarGroup==='premium'?premiumAvatarGroup:visibleAvatarGroup} style={{flex:1,minHeight:0}} contentContainerStyle={{paddingBottom:20,flexGrow:1}} showsVerticalScrollIndicator={true} nestedScrollEnabled={true}>
                    {visibleAvatarGroup==='premium'&&<View style={{flexDirection:'row',gap:8,marginBottom:12}}>
                      {[
                        ['abstracts',say('Abstractas','Abstracts')],
                        ['avatars',say('Avatares','Avatars')],
                      ].map(([group,label])=><TouchableOpacity key={group} accessibilityRole="tab"
                        accessibilityState={{selected:premiumAvatarGroup===group}}
                        onPress={()=>{setPendingAvatar(null);setPremiumAvatarGroup(group);}}
                        style={{flex:1,padding:10,borderRadius:10,backgroundColor:premiumAvatarGroup===group?COLORS.green:COLORS.bg}}>
                        <Text style={{fontWeight:'800',textAlign:'center',color:premiumAvatarGroup===group?COLORS.onAccent:COLORS.navy}}>{label}</Text>
                      </TouchableOpacity>)}
                    </View>}
                    {personalPhoto?<View style={{flex:1,alignItems:'center',justifyContent:'center',gap:10}}>
                      <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Vista previa','Preview')}</Text>
                      <Image source={{uri:personalPhoto.uri}} resizeMode="cover" style={{width:'90%',maxWidth:320,aspectRatio:1,borderRadius:10}}/>
                      <TouchableOpacity accessibilityRole="button" disabled={savingPreset} onPress={()=>setPendingPersonalPhoto(null)} style={styles.secondaryButton}>
                        <Text style={styles.secondaryText}>{say('Volver a las imágenes','Back to images')}</Text>
                      </TouchableOpacity>
                    </View>:canApplyPreset?<View style={{flex:1,justifyContent:'center',alignItems:'center',gap:10}}>
                      <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Vista previa','Preview')}</Text>
                      <AvatarArt preset={pendingPreset} language={language} square contain
                        size={Math.min(380,avatarWindow.width-54,Math.max(100,avatarWindow.height-385))}/>
                      <TouchableOpacity accessibilityRole="button" onPress={()=>setPendingAvatar(null)} style={styles.secondaryButton}>
                        <Text style={styles.secondaryText}>{say('Volver a las imágenes','Back to images')}</Text>
                      </TouchableOpacity>
                    </View>:<>
                      {visibleAvatarGroup==='premium'&&<AvatarChoices
                        entries={premiumAvatarGroup==='abstracts'?premiumAbstracts:premiumAvatars}
                        onChoose={previewPreset} language={language} compact selected={user?.user_metadata?.avatar_preset}/>}
                      {visibleAvatarGroup==='religious' && <><Text style={{color:COLORS.muted,marginBottom:12}}>{say("20 imágenes religiosas","20 religious images")}</Text><AvatarChoices entries={religiousPresets} onChoose={previewPreset} language={language} compact selected={user?.user_metadata?.avatar_preset}/></>}
                      {visibleAvatarGroup==='prayers' && <>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>{say('10 oraciones predeterminadas','10 preset prayers')}</Text>
                        <AvatarChoices entries={prayerCards} onChoose={previewPreset} language={language} selected={user?.user_metadata?.avatar_preset}/>
                      </>}
                      {visibleAvatarGroup==='verses'&&<>
                        <AvatarChoices entries={bibleVerseCards} onChoose={previewPreset} language={language} selected={user?.user_metadata?.avatar_preset}/>
                        <TouchableOpacity style={{padding:12,alignItems:'center'}} onPress={()=>Alert.alert(
                          say('Fuentes y créditos','Sources and credits'),
                          say('Traducción al español de la World English Bible (Catholic), de dominio público.',
                            'World English Bible (Catholic), public domain.')+'\nhttps://ebible.org/find/details.php?id=eng-web-c\n\n'+
                          bibleVerseCards.map(card=>{
                            const photo=landscapes.find(item=>item.id===card.landscapeId);
                            return say(card.es,card.en)+' · '+photo.author+' · '+photo.license+'\n'+
                              say('Recortada y con texto añadido','Cropped with text added')+'\n'+photo.source+'\n'+photo.licenseUrl;
                          }).join('\n\n'))}>
                          <Text style={styles.muted}>{say('Fuentes y créditos','Sources and credits')}</Text>
                        </TouchableOpacity>
                      </>}

                      {visibleAvatarGroup==='mexico' && <>
                        <AvatarChoices entries={mexicoAvatarPresets} onChoose={previewPreset} language={language} compact selected={user?.user_metadata?.avatar_preset}/>
                        {mexicoPhotos.map(photo=><TouchableOpacity key={photo.id} accessibilityRole="link" onPress={()=>Linking.openURL(photo.source).catch(()=>Alert.alert(t.error))} style={{paddingVertical:8}}>
                          <Text style={styles.muted}>{photo.place} · {photo.author} · {photo.license}</Text>
                        </TouchableOpacity>)}
                      </>}
                      {visibleAvatarGroup==='landscape' && <>
                        <AvatarChoices entries={landscapePresets} onChoose={previewPreset} language={language} compact selected={user?.user_metadata?.avatar_preset}/>
                        <TouchableOpacity style={{padding:12,alignItems:'center'}} onPress={()=>Alert.alert(say('Créditos de fotografías','Photo credits'),landscapes.map(p=>say(p.es,p.en)+'\n'+p.author+'\n'+p.license+' · '+say('Redimensionada','Resized')+'\n'+p.source+'\n'+p.licenseUrl).join('\n\n'))}>
                          <Text style={{color:COLORS.muted,fontSize:12}}>{say('Créditos de fotografías','Photo credits')}</Text>
                        </TouchableOpacity>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Versículos clásicos','Classic verses')}</Text>
                        <AvatarChoices entries={versePresets} onChoose={previewPreset} language={language} selected={user?.user_metadata?.avatar_preset}/>
                      </>}
                    </>}
                  </ScrollView>
                  <View style={{paddingTop:8,borderTopWidth:1,borderTopColor:COLORS.line}}>
                    <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:(!canApplyPreset&&!personalPhoto)||savingPreset,busy:savingPreset}}
                      disabled={(!canApplyPreset&&!personalPhoto)||savingPreset} onPress={()=>saveAvatar()}
                      style={[styles.primaryButton,{marginTop:0,opacity:(canApplyPreset||personalPhoto)&&!savingPreset?1:0.55}]}>
                      <Text style={styles.primaryText}>{savingPreset?say('Guardando…','Saving…'):say('Aplicar foto de perfil','Apply profile photo')}</Text>
                    </TouchableOpacity>
                    <View style={{flexDirection:'row',justifyContent:'space-around',flexWrap:'wrap'}}>
                      <TouchableOpacity accessibilityRole="button" disabled={savingPreset} onPress={closeAvatarPicker} style={{padding:10}}><Text style={{color:COLORS.navy}}>{say('Cancelar','Cancel')}</Text></TouchableOpacity>
                    </View>
                  </View>
                </View>
              </SafeAreaView>
            </Modal>
            <Text style={styles.profileName}>{user?.user_metadata?.display_name || user?.email || t.guest}{benefitRecord?.premium===true&&!previewMode?' 👑':''}</Text>
            {benefitRecord?.premium===true&&!previewMode&&<Text style={{color:'#B8860B',fontWeight:'700'}}>{say('Membresía Premium activa','Active Premium membership')}</Text>}
            <Text style={styles.muted}>{user ? t.member : t.signInToManage}</Text>
            {user && <TouchableOpacity style={styles.secondaryButton} onPress={() => setSellerId(user.id)}><Text style={styles.secondaryText}>{say('Ver mi perfil público','View my public profile')}</Text></TouchableOpacity>}
            <TouchableOpacity style={styles.primaryButton} onPress={async () => { if (!user) return setAuthOpen(true); const {error}=await supabase.auth.signOut(); if(error) Alert.alert(t.error,error.message); }}><Text style={styles.primaryText}>{user ? say('Cerrar sesión','Sign out') : t.signInRegister}</Text></TouchableOpacity>
          </View>
          {user&&!benefits?.premium&&<TouchableOpacity style={styles.profileBox} onPress={()=>setProfilePage('premium')}><Text style={{color:'#B8860B',fontWeight:'800'}}>👑 MercadoUSA Premium</Text><Text style={styles.bodyText}>{say('Descubre los beneficios exclusivos y personaliza tu experiencia.','Discover exclusive benefits and customize your experience.')}</Text><Text style={styles.secondaryText}>{say('Ver beneficios Premium','Explore Premium benefits')}</Text></TouchableOpacity>}
          {user&&<View style={styles.profileBox}><Text style={styles.sectionTitle}>{say('Completa tu perfil','Complete your profile')}</Text><Text style={styles.bodyText}>{[user.email_confirmed_at,user.user_metadata?.display_name,user.user_metadata?.avatar_url||user.user_metadata?.avatar_preset].filter(Boolean).length}/3</Text></View>}
          {[
            [say('Mis ventas','My sales'),[
              ['▧',say('Mis anuncios','My listings'),say('Administra tus publicaciones','Manage your listings'),()=>user?setProfilePage('active'):setAuthOpen(true)],
              
              ['✓',say('Historial de ventas','Sales history'),say('Productos vendidos','Sold items'),()=>user?setProfilePage('sold'):setAuthOpen(true)],
              ['☏',say('Conversaciones','Conversations'),say('Contacta con compradores','Contact buyers'),()=>user?setTab('messages'):setAuthOpen(true)]
            ]],
            [say('Preferencias','Preferences'),[
              ['▧',say('México y EE. UU. hermosos','Beautiful Mexico & USA'),say('Fotografías y rotación','Photographs and rotation'),()=>setSceneryOpen(true)],
              ['☀',say('Apariencia','Appearance'),say('Tema claro u original · Gratis','Light or original theme · Free'),()=>openSettingsChild('appearance')],
              ['♛',say('MercadoUSA Premium','MercadoUSA Premium'),say('Personalización y beneficios exclusivos','Customization and exclusive benefits'),()=>setProfilePage('premium')],
              ['♡',say('Mis favoritos','My favorites'),say('Artículos guardados','Saved items'),()=>setTab('favorites')],
              ['♬',say('Notificaciones','Notifications'),say('Sonido y vibración','Sound and vibration'),()=>setProfilePage('notifications')],
              ['◎',say('Idioma','Language'),say('Español / Inglés','Spanish / English'),()=>setProfilePage('settings')],
              ['⚙',say('Ajustes','Settings'),say('Configura MercadoUSA','Configure MercadoUSA'),()=>setProfilePage('preferences')],
              ['⌖',say('Mi ubicación','My location'),say('ZIP y radio de búsqueda','ZIP and search radius'),()=>setProfilePage('location')]
            ]],
            [say('Mi cuenta','My account'),[
              ['✎',say('Editar perfil','Edit profile'),say('Actualiza tu nombre','Update your name'),()=>{if(!user)return setAuthOpen(true);setProfileName(user.user_metadata?.display_name||'');setProfilePage('name');}],
              ['▧',say('Fotografía personal','Profile photo'),say('Personaliza tu cuenta','Personalize your account'),()=>user?setAvatarOpen(true):setAuthOpen(true)],
              ['✓',say('Seguridad y privacidad','Safety and privacy'),say('Consejos para comprar y vender','Safe buying and selling'),()=>setProfilePage('safety')],
              ['?',say('Centro de ayuda','Help center'),say('Cómo usar MercadoUSA','How to use MercadoUSA'),()=>setProfilePage('help')]
            ]]
          ].map(([heading,rows])=>(
            <View key={heading} style={styles.profileMenu}>
              <Text accessibilityRole="header" style={styles.profileMenuHeading}>{heading}</Text>
              {rows.map(([icon,label,description,action])=>(
                <TouchableOpacity key={label} onPress={action} accessibilityRole="button" style={styles.profileMenuRow}>
                  <Text accessible={false} style={styles.profileMenuIcon}>{icon}</Text>
                  <View style={{flex:1}}>
                    <Text style={styles.profileMenuLabel}>{label}</Text>
                    <Text style={styles.muted}>{description}</Text>
                  </View>
                  <Text accessible={false} style={styles.profileMenuIcon}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
          <Modal visible={!!user&&!!profilePage} onRequestClose={backProfilePage} animationType="slide">
            <SafeAreaView style={styles.modalSafe}>
              <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
                <TouchableOpacity style={styles.back} accessibilityRole="button" onPress={backProfilePage}>
                  <Text style={styles.secondaryText}>{t.back}</Text>
                </TouchableOpacity>
          {sceneryOpen&&<MexicoTheme key={user?.id||'guest'} preferences={scenery} onApply={savePreferences}
            rotationAllowed={rotationAllowed} onClose={()=>setSceneryOpen(false)} colors={COLORS} say={say}/>}
          {user&&profilePage==='premium'&&<PremiumSettings onOpenScenery={()=>setSceneryOpen(true)} key={user?.id||'guest'} say={say} saved={chatLook} onSave={saveChatLook} resolveLook={resolveChatLook} renderWallpaper={renderChatWallpaper} renderMessage={renderMessageAppearance} benefits={benefits} checkout={checkout} busy={checkoutBusy}/>}
          {profilePage==='name'&&<AccountInfo key={user?.id} user={user} say={say} onSaved={updated=>{setUser(updated);backProfilePage();}}/>}
          {profilePage==='appearance'&&<View style={{gap:12}}><Text style={styles.sectionTitle}>{say('Apariencia','Appearance')}</Text>{[['light-modern',say('Blanco moderno','Modern white')],['',say('Negro y dorado original','Original black and gold')]].map(([id,label])=><TouchableOpacity key={id} accessibilityRole="button" onPress={()=>chooseTheme(id)} style={[styles.secondaryButton,{borderColor:(themeId||'')===id?COLORS.green:COLORS.line,borderWidth:2}]}><Text style={styles.secondaryText}>{label}{(themeId||'')===id?' ✓':''}</Text></TouchableOpacity>)}</View>}
          {user&&profilePage==='appearance'&&<View style={{gap:8,marginTop:16}}>
            <Text style={styles.sectionTitle}>{say('Apariencia de conversaciones','Chat appearance')}</Text>
            {[
              ['auto',say('Automático','Automatic')],
              ['light',say('Blanco','Light')],
              ['dark',say('Oscuro','Dark')],
              ...(benefits?.premium||customChat?[['custom',say('Personalizado','Custom')]]:[]),
            ].map(([mode,label])=><TouchableOpacity key={mode} accessibilityRole="radio" accessibilityState={{checked:chatLook.mode===mode}}
              onPress={()=>saveChatLook({...chatLook,mode})}
              style={[styles.secondaryButton,{borderColor:chatLook.mode===mode?COLORS.green:COLORS.line}]}>
              <Text style={styles.secondaryText}>{label}{chatLook.mode===mode?' ✓':''}</Text>
            </TouchableOpacity>)}
          </View>}
          {profilePage==='preferences'&&<>
            <Text style={styles.sectionTitle}>{say('Ajustes','Settings')}</Text>
            {[
              ['✎',say('Editar perfil','Edit profile'),say('Actualiza tu información personal','Update your personal information'),()=>{if(!user){setProfilePage(null);setAuthOpen(true);return;}setProfileName(user.user_metadata?.display_name||'');openSettingsChild('name');}],
              ['▧',say('México y EE. UU. hermosos','Beautiful Mexico & USA'),say('Fotografías y rotación','Photographs and rotation'),()=>setSceneryOpen(true)],
              ['☀',say('Apariencia','Appearance'),say('Tema claro u original · Gratis','Light or original theme · Free'),()=>openSettingsChild('appearance')],
              ['▧',say('Fotografía personal','Profile photo'),say('Personaliza tu cuenta','Personalize your account'),()=>{setProfilePage(null);setAvatarOpen(true);}],
              ...(hasLauncherIcons?[['▧',say('Icono de la aplicación','App icon'),say('Cambia el icono de Android','Change the Android icon'),()=>openSettingsChild('launcher-icon')]]:[]),
              ['♛',say('MercadoUSA Premium','MercadoUSA Premium'),say('Apariencia y personalización de mensajes','Chat appearance and customization'),()=>openSettingsChild('premium')],
              ['▤',say('Pedidos y pagos','Orders and payments'),say('Suscripciones y recibos','Subscriptions and receipts'),()=>openSettingsChild('payments')],
              ['⚒',say('Publicación de servicios','Services posting'),say('Servicios profesionales · $4.99/mes','Professional services · $4.99/month'),()=>openSettingsChild('services')],
              ['♬',say('Notificaciones','Notifications'),say('Sonido y vibración','Sound and vibration'),()=>openSettingsChild('notifications')],
              ['◎',say('Idioma','Language'),language==='es'?'Español':premiumLanguages.find(([code])=>code===language)?.[1]||'English',()=>openSettingsChild('settings')],
              ['⌖',say('Ubicación y distancia','Location and distance'),say('Configura tu búsqueda local','Configure your local search'),()=>openSettingsChild('location')],
              ['✎',say('Información de cuenta','Account information'),user?.email||say('Inicia sesión','Sign in'),()=>{if(!user){setProfilePage(null);setAuthOpen(true);return;}setProfileName(user.user_metadata?.display_name||'');openSettingsChild('name');}],
              ['✓',say('Seguridad y privacidad','Safety and privacy'),say('Consejos de seguridad','Safety tips'),()=>openSettingsChild('safety')],
              ['?',say('Ayuda e información','Help and information'),'MercadoUSA',()=>openSettingsChild('help')],
              ...(isOwner&&!previewMode?[['▧',say('Administrar rotación','Manage rotation'),say('Control global y por cuenta','Global and account controls'),()=>openSettingsChild('scenery-admin')]]:[]),
              ...(isOwner?[['⚙',say('Simulación de administrador','Administrator preview'),say('Premium, gratuito e invitado','Premium, free and guest'),()=>{setPendingPreview(previewMode);openSettingsChild('admin-preview');}]]:[]),
              ['↪',user?say('Cerrar sesión','Sign out'):say('Iniciar sesión','Sign in'),'',async()=>{if(!user){setProfilePage(null);setAuthOpen(true);return;}Alert.alert(say('Cerrar sesión','Sign out'),say('¿Quieres cerrar tu sesión?','Do you want to sign out?'),[{text:say('Cancelar','Cancel'),style:'cancel'},{text:say('Cerrar sesión','Sign out'),onPress:async()=>{const {error}=await supabase.auth.signOut();if(error)return Alert.alert(t.error,error.message);setProfilePage(null);}}]);}]
            ].map(([icon,label,description,action])=><TouchableOpacity key={label} accessibilityRole="button" style={styles.profileMenuRow} onPress={action}><Text style={styles.profileMenuIcon}>{icon}</Text><View style={{flex:1}}><Text style={styles.profileMenuLabel}>{label}</Text><Text style={styles.muted}>{description}</Text></View><Text style={styles.profileMenuIcon}>›</Text></TouchableOpacity>)}
          </>}
          {profilePage==='launcher-icon'&&hasLauncherIcons&&<LauncherIconSettings say={say} styles={styles} colors={COLORS}/>}
          {profilePage==='scenery-admin'&&isOwner&&!previewMode&&<SceneryAdmin colors={COLORS} say={say} styles={styles}/>}
          {profilePage==='admin-preview'&&isOwner&&<View style={{gap:8}}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>{say('Simulación de administrador','Administrator preview')}</Text>
            {[[null,say('Cuenta real','Actual account')],['premium','Premium'],['free',say('Gratuito','Free')],['guest',say('Invitado','Guest')]].map(([mode,label])=>
              <TouchableOpacity key={label} accessibilityRole="button" accessibilityState={{selected:mode===pendingPreview}} style={mode===pendingPreview?styles.primaryButton:styles.secondaryButton}
                onPress={()=>setPendingPreview(mode)}>
                <Text style={mode===pendingPreview?styles.primaryText:styles.secondaryText}>{label}</Text>
              </TouchableOpacity>)}
            <Text style={styles.muted}>{say('Modo activo: ','Active mode: ')}{previewMode||say('Cuenta real','Actual account')}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={()=>{const apply=()=>{setPreview(pendingPreview?{userId:signedInUser.id,mode:pendingPreview}:null);setProfilePage(null);};if(pendingPreview==='premium'&&previewMode!=='premium')Alert.alert(say('Activar Premium','Activate Premium'),say('Recuperarás los beneficios Premium en la simulación. No se realizará ningún cobro.','Restore Premium benefits in preview. No charge will be made.'),[{text:say('Cancelar','Cancel'),style:'cancel'},{text:say('Confirmar','Confirm'),onPress:apply}]);else apply();}}><Text style={styles.primaryText}>{say('Activar modo ','Activate mode ')}{pendingPreview||say('Cuenta real','Actual account')}</Text></TouchableOpacity>
          </View>}
          {profilePage==='services'&&<View style={{gap:16,paddingVertical:16}}>
            <Text style={[styles.sectionTitle,{color:COLORS.green}]}>{say('Publicación de servicios','Services posting')}</Text>
            <Text style={{fontSize:52,textAlign:'center',color:COLORS.green}}>⚒</Text>
            <Text style={styles.sectionTitle}>{say('Ofrece tus servicios profesionales','Offer your professional services')}</Text>
            <Text style={styles.bodyText}>{say('Encuentra clientes locales para tus trabajos.','Find local customers for your work.')}</Text>
            <Text style={{color:COLORS.green,fontSize:30,fontWeight:'800'}}>$4.99 <Text style={{fontSize:15}}>{say('/ mes','/ month')}</Text></Text>
            {[['Mecánica','Auto repair'],['Construcción y pintura','Construction and painting'],['Electricidad y plomería','Electrical and plumbing'],['Jardinería y limpieza','Landscaping and cleaning'],['Soldadura y mudanzas','Welding and moving']].map(([es,en])=><Text key={en} style={styles.bodyText}>✓ {say(es,en)}</Text>)}
            {benefits?.professional ? <TouchableOpacity style={styles.primaryButton} onPress={()=>openCreateListing('Professional Services')}><Text style={styles.primaryText}>{say('Publicar servicio','Publish service')}</Text></TouchableOpacity> :
              <TouchableOpacity style={styles.primaryButton} disabled={checkoutBusy} onPress={()=>checkout({plan:'professional'})}><Text style={styles.primaryText}>{say('Suscribirme a Servicios Profesionales','Subscribe to Professional Services')}</Text></TouchableOpacity>}
          </View>}
          {profilePage==='payments'&&<>
            <Text style={styles.sectionTitle}>{say('Pedidos y pagos','Orders and payments')}</Text>
            <TouchableOpacity style={styles.secondaryButton} onPress={()=>openSettingsChild('premium')}><Text style={styles.secondaryText}>{say('Mi suscripción','My subscription')}</Text></TouchableOpacity>
            {user ? <MarketplaceOrders key={user.id} user={user} say={say}/> :
              <TouchableOpacity style={styles.primaryButton} onPress={()=>setAuthOpen(true)}><Text style={styles.primaryText}>{say('Inicia sesión','Sign in')}</Text></TouchableOpacity>}
          </>}
          {profilePage==='notifications'&&<>
            <Text style={styles.sectionTitle}>{say('Notificaciones','Notifications')}</Text>
            <Text style={styles.bodyText}>{say('Avisos de mensajes mientras MercadoUSA está abierto.','Message alerts while MercadoUSA is open.')}</Text>
            {[
              ['enabled',say('Avisos de mensajes','Message alerts')],
              ['sound',say('Sonido','Sound')],
              ['vibration',say('Vibración','Vibration')],
            ].map(([key,label])=><View key={key} style={styles.profileMenuRow}>
              <Text style={[styles.profileMenuLabel,{flex:1}]}>{label}</Text>
              <Switch accessibilityLabel={label} value={messageNotifications.preferences[key]}
                disabled={!messageNotifications.android || !messageNotifications.ready || (key !== 'enabled' && !messageNotifications.preferences.enabled)}
                onValueChange={value=>messageNotifications.setPreference(key,value).catch(error=>Alert.alert(t.error,error.message))}/>
            </View>)}
            {messageNotifications.android && !messageNotifications.allowed && <TouchableOpacity style={styles.secondaryButton} onPress={async () => {
              try {
                if (await messageNotifications.enable() === false) await Linking.openSettings();
              } catch (error) {
                Alert.alert(t.error, error.message);
              }
            }}><Text style={styles.secondaryText}>{say('Permitir avisos en Android','Allow Android notifications')}</Text></TouchableOpacity>}
          </>}
          {profilePage==='settings' &&<>
            <Text style={styles.sectionTitle}>{say('Idioma','Language')}</Text>
            <TextInput accessibilityLabel={say('Buscar idioma','Search language')} value={languageQuery} onChangeText={setLanguageQuery} placeholder={say('Buscar idioma','Search language')} placeholderTextColor={COLORS.muted} style={styles.fieldInput}/>
            {[['es','Español'],['en','English'],...(benefits?.premium?premiumLanguages:[])].filter(([code,label])=>(code+' '+label).toLocaleLowerCase().includes(languageQuery.trim().toLocaleLowerCase())).map(([code,label])=>(
              <TouchableOpacity key={code} style={styles.profileMenuRow} accessibilityRole="radio"
                accessibilityState={{checked:language===code}} onPress={()=>changeLanguage(code)}>
                <Text style={styles.profileMenuIcon}>{language===code?'◉':'○'}</Text>
                <Text style={styles.profileMenuLabel}>{label}</Text>
              </TouchableOpacity>
            ))}
            {!benefits?.premium&&<TouchableOpacity style={styles.secondaryButton} onPress={()=>openSettingsChild('premium')}><Text style={styles.secondaryText}>{say('Idiomas Premium','Premium languages')}</Text></TouchableOpacity>}
          </>}
          {user&&(profilePage==='active'||profilePage==='sold')&&<OwnListings key={user.id+':'+profilePage} user={user} status={profilePage} say={say} onSelect={item=>{setProfilePage(null);setSelected(item);}}/>}
          {profilePage==='location'&&<>
            <Text style={styles.sectionTitle}>{say('Mi ubicación','My location')}</Text>
            {locationControls}
            <TouchableOpacity style={styles.primaryButton} accessibilityRole="button" onPress={()=>{setProfilePage(null);setTab('home');openMapEditor();}}>
              <Text style={styles.primaryText}>{say('Ver mapa','View map')}</Text>
            </TouchableOpacity>
          </>}
          {profilePage==='safety'&&<><View style={{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.green,borderRadius:14,padding:18,marginBottom:16,gap:12}}><Text accessibilityRole="header" style={{color:COLORS.green,fontSize:20,fontWeight:'800'}}>🤝 {say('La honestidad nos une','Honesty brings us together')}</Text><Text style={{color:'#fff',fontSize:15,lineHeight:23}}>{say('Cuando compres o vendas, piensa también en los demás.\n\nSabemos que muchos de nuestros productos son usados, pero seamos honestos y describamos su verdadero estado con sinceridad, incluyendo cualquier defecto o daño.\n\nTrata a los demás como te gustaría que te trataran a ti. Una venta honesta vale más que cualquier ganancia.','When buying or selling, think of others too.\n\nWe know many of our products are used, but let us be honest and accurately describe their condition, including any defects or damage.\n\nTreat others as you would like to be treated. An honest sale is worth more than any profit.')}</Text><Text style={{color:'#D4AF37',fontWeight:'700',textAlign:'center'}}>{say('MercadoUSA · Una comunidad de confianza.','MercadoUSA · A community built on trust.')}</Text></View><Text style={styles.bodyText}>{t.safetyText}</Text></>}
          {profilePage==='help'&&<Text style={styles.bodyText}>{say('Publica con el botón +. Edita tus productos desde Mis anuncios. Reúnete en un lugar público y no compartas contraseñas.','Post with the + button. Edit your items from My listings. Meet in public and never share passwords.')}</Text>}
              </ScrollView>
            </SafeAreaView>
          </Modal>
          <Text style={styles.sectionTitle}>{t.about}</Text>
          <Text style={styles.bodyText}>{t.aboutText}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{expanded:showCategoryCredits}}
            onPress={() => setShowCategoryCredits(value => !value)}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryText}>{say('Créditos de las fotos de categorías','Category photo credits')}</Text>
          </TouchableOpacity>
          {showCategoryCredits && (
            <View style={styles.categoryCredits}>
              <Text style={styles.muted}>{say('Fotos recortadas y redimensionadas.','Photos cropped and resized.')}</Text>
              {categoryPhotoCredits.map(photo => (
                <View key={photo.category} style={styles.categoryCredit}>
                  <Text style={styles.bodyText}>{categoryName(photo.category)}</Text>
                  <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(photo.source).catch(() => Alert.alert(t.error))}>
                    <Text style={styles.secondaryText}>{photo.title} · {photo.author}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(photo.licenseUrl).catch(() => Alert.alert(t.error))}>
                    <Text style={styles.secondaryText}>{photo.license}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.smallNote}>{t.demoFootnote}</Text>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" scrollEnabled={!mapDragging}>
          {tab === 'home' && <>
            <Text style={styles.heroTitle}>{t.hero}</Text>
            <Text style={styles.heroSub}>{t.heroSub}</Text>
            {!user&&<View style={{flexDirection:'row',gap:8,marginBottom:10}}>
              {[['mx',say('Paisajes de México','Mexico landscapes')],['us',say('Paisajes de EE. UU.','U.S. landscapes')]].map(([country,label])=>
                <TouchableOpacity key={country} accessibilityRole="button" style={[styles.categoryPill,{flex:1,alignItems:'center'}]} onPress={()=>setGuestSceneryCountry(country)}>
                  <Text style={styles.categoryText}>{label}</Text>
                </TouchableOpacity>)}
            </View>}
            {previewMode==='guest'&&<TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={()=>Alert.alert(say('Volver a Premium','Return to Premium'),say('Regresa a tu cuenta real y recupera sus beneficios. No se realizará ningún cobro.','Return to your actual account and restore its benefits. No charge will be made.'),[{text:say('Cancelar','Cancel'),style:'cancel'},{text:say('Confirmar','Confirm'),onPress:()=>setPreview(null)}])}>
              <Text style={styles.secondaryText}>{say('Salir de la simulación','Exit preview')}</Text>
            </TouchableOpacity>}

            <View style={styles.searchBox}>
              <Ionicons name="search" size={19} color={COLORS.muted}/>
              <TextInput value={query} onChangeText={setQuery} placeholder={t.searchPlaceholder} placeholderTextColor={COLORS.muted} style={styles.searchInput}/>
              {query.length > 0 && <TouchableOpacity onPress={() => setQuery('')}><Ionicons name="close-circle" size={18} color={COLORS.muted}/></TouchableOpacity>}
            </View>
            <View style={{flexDirection:'row',gap:8,marginTop:10}}>
              <TouchableOpacity accessibilityRole="button" style={[styles.categoryPill,{flex:1,alignItems:'center',padding:10}]} onPress={()=>{setMapDragging(false);openMapEditor();}}><Text style={styles.categoryText}>⌖ {say('Ubicación','Location')} · {radius} mi</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.categoryPill,{flex:1,alignItems:'center',padding:10}]} onPress={()=>setAllCategories(v=>!v)}><Text style={styles.categoryText}>{allCategories?say('Ocultar categorías','Hide categories'):say('Ver todas las categorías','All categories')}</Text></TouchableOpacity>
            </View>

            {allCategories ? (
              <View style={styles.categoryGrid}>
                {CATEGORIES.map(renderCategoryFilter)}
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryStrip}>
                {CATEGORIES.map(renderCategoryFilter)}
              </ScrollView>
            )}
            {category!=='All'&&<TouchableOpacity onPress={()=>setCategory('All')} style={{alignSelf:'flex-start',paddingVertical:6}}><Text style={{color:COLORS.green,fontWeight:'700'}}>{say('Quitar filtro de categoría','Clear category filter')} ×</Text></TouchableOpacity>}
          </>}
          {tab==='home'&&<View style={{width:'100%',minHeight:64,marginTop:12,marginBottom:2,borderRadius:10,borderWidth:1,borderColor:COLORS.line,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center',padding:8}} accessibilityLabel={say('Espacio reservado para publicidad','Reserved advertising space')}>
            <Text style={{color:COLORS.muted,fontSize:10,letterSpacing:1,textAlign:'center'}}>{say('ESPACIO PUBLICITARIO','AD SPACE')}</Text>
          </View>}
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>{tab === 'favorites' ? t.savedItems : t.recentListings}</Text>
            <Text style={styles.count}>{visibleListings.length} {t.items}</Text>
          </View>
          <View style={styles.grid}>
            {visibleListings.map(item => <View key={item.id} style={styles.gridItem}><ListingCard item={item}/></View>)}
          </View>
          {visibleListings.length === 0 && <Text style={styles.empty}>{t.noResults}</Text>}
          {/* Reserved banner only; no ad requests until a provider is configured. */}
        </ScrollView>
      )}
      
      {!fullChat&&<View style={styles.tabBar}>
        <Tab icon="home-outline" label={t.home} active={tab==='home'} onPress={() => setTab('home')}/>
        {user&&<><Tab icon="heart-outline" label={t.saved} active={tab==='favorites'} onPress={() => user?setTab('favorites'):setAuthOpen(true)}/>
  <TouchableOpacity style={styles.sellButton} onPress={openCreateListing}><Ionicons name="add" size={27} color={COLORS.onAccent}/></TouchableOpacity>
        <Tab icon="chatbubble-ellipses-outline" label={t.messages} active={tab==='messages'} onPress={() => user?setTab('messages'):setAuthOpen(true)}/>
        <Tab icon="person-outline" label={t.profile} active={tab==='profile'} onPress={() => setTab('profile')}/></>}
      </View>}

      <Modal visible={!!user&&publishNotice!==null} transparent animationType="fade" onRequestClose={()=>setPublishNotice(null)}>
        <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.72)',justifyContent:'center',alignItems:'center',padding:24}}>
          <View accessibilityViewIsModal style={{width:'100%',maxWidth:420,backgroundColor:COLORS.white,borderColor:COLORS.green,borderWidth:1.5,borderRadius:22,padding:24,alignItems:'center'}}>
            <View style={{width:64,height:64,borderRadius:32,borderWidth:2,borderColor:COLORS.green,alignItems:'center',justifyContent:'center',marginBottom:18}}><Text style={{color:COLORS.green,fontSize:36,fontWeight:'800'}}>✓</Text></View>
            <Text accessibilityRole="header" style={{color:COLORS.green,fontSize:23,fontWeight:'900',textAlign:'center'}}>{publishNotice==='edited'?say('¡Producto actualizado!','Item updated!'):say('¡Producto publicado!','Item published!')}</Text>
            <Text style={{color:COLORS.navy,fontSize:15,lineHeight:22,textAlign:'center',marginTop:12}}>{publishNotice==='edited'?say('Los cambios se guardaron correctamente.','Your changes were saved successfully.'):say('Tu producto se ha publicado correctamente en MercadoUSA.','Your item was successfully published on MercadoUSA.')}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={()=>setPublishNotice(null)} style={[styles.primaryButton,{alignSelf:'stretch',marginTop:24}]}><Text style={styles.primaryText}>{say('Aceptar','OK')}</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={!!user&&noticeOpen} transparent animationType="slide" onRequestClose={()=>setNoticeOpen(false)}>
<View style={{flex:1,backgroundColor:'#0009',justifyContent:'center',padding:20}}>
<ScrollView style={{maxHeight:'85%',backgroundColor:COLORS.white,borderRadius:20}} contentContainerStyle={{padding:18}}>
<Text style={{color:COLORS.green,fontSize:22,fontWeight:'800'}}>{say('Notificaciones','Notifications')}</Text>
{messageNotifications.android && !messageNotifications.allowed && <TouchableOpacity style={styles.secondaryButton} onPress={async () => {
  try {
    if (await messageNotifications.enable() === false) await Linking.openSettings();
  } catch (_) {
    Alert.alert(say('No se pudo activar el aviso','Could not enable notifications'));
  }
}}><Text style={styles.secondaryText}>{say('Activar avisos de Android','Enable Android notifications')}</Text></TouchableOpacity>}
{!incoming.length&&<Text style={styles.bodyText}>{say('No tienes mensajes nuevos','No new messages')}</Text>}
{incoming.map(m=><TouchableOpacity key={m.id} onPress={()=>readNotice(m)} style={{padding:14,borderBottomWidth:1,borderColor:COLORS.line}}><Text style={{color:COLORS.green,fontWeight:seenNotices.includes(m.id)?'400':'800'}}>{say('Mensaje recibido','Message received')}</Text><Text numberOfLines={2} style={styles.bodyText}>{m.body}</Text></TouchableOpacity>)}
<TouchableOpacity style={styles.primaryButton} onPress={()=>setNoticeOpen(false)}><Text style={styles.primaryText}>{say('Cerrar','Close')}</Text></TouchableOpacity>
</ScrollView></View></Modal>
<Modal visible={!!user&&boostInfo&&!!selected} transparent animationType="fade" onRequestClose={()=>setBoostInfo(false)}>
<View style={{flex:1,backgroundColor:'rgba(0,0,0,0.8)',justifyContent:'center',padding:24}}>
<View style={{backgroundColor:COLORS.white,borderColor:COLORS.green,borderWidth:1,borderRadius:22,padding:24}}>
<Text style={{color:COLORS.green,fontSize:26,fontWeight:'900',textAlign:'center'}}>{say('Destaca tu producto','Boost your listing')}</Text>
<Text style={{color:COLORS.green,fontSize:34,fontWeight:'900',textAlign:'center',marginTop:16}}>{featuredPrice}</Text>
<Text style={{color:COLORS.navy,textAlign:'center',marginBottom:16}}>{say(`Pago único · ${featuredOffer.days} días`,`One-time payment · ${featuredOffer.days} days`)}</Text>
{[say('Mayor visibilidad en publicaciones','More visibility in listings'),say('Etiqueta de producto destacado','Featured listing badge'),say('Prioridad en búsquedas relevantes','Priority in relevant searches'),say('Sin renovación automática','No automatic renewal')].map(v=><Text key={v} style={{color:COLORS.navy,marginVertical:6}}>✓ {v}</Text>)}
<Text style={{color:COLORS.muted,marginTop:18,textAlign:'center'}}>{say('Próximamente. Los pagos todavía no están disponibles.','Coming soon. Payments are not available yet.')}</Text>
<TouchableOpacity style={styles.primaryButton} onPress={()=>setBoostInfo(false)}><Text style={styles.primaryText}>{say('Continuar gratis','Continue free')}</Text></TouchableOpacity>
</View></View></Modal>
<Modal visible={!!selected || (!!user && !!sellerId)} animationType="slide" onRequestClose={() => sharing?setSharing(null):sellerId?setSellerId(null):photoIndex!==null?setPhotoIndex(null):setSelected(null)}>
        {user && sharing ? sharePicker : user && sellerId ? <SellerProfile key={sellerId + ':' + (user?.id || '')} sellerId={sellerId} viewerId={user?.id} ownAccount={user?.id===sellerId?user:null} say={say}
          onClose={()=>setSellerId(null)} onSignIn={()=>{setSellerId(null);setSelected(null);setAuthOpen(true);}}/> : selected && (photoIndex!==null?<FullPhotoGallery photos={selected.image_urls?.length?selected.image_urls:[selected.image]} initialIndex={photoIndex} onClose={()=>setPhotoIndex(null)} closeLabel={say("Cerrar fotografías","Close photos")}/>:<SafeAreaView style={styles.modalSafe}>
          <ScrollView>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator>{(selected.image_urls?.length?selected.image_urls:[selected.image]).map((uri,i)=><TouchableOpacity key={i} activeOpacity={0.9} accessibilityRole="button" accessibilityLabel={say("Ampliar fotografía","Enlarge photo")} onPress={()=>uri&&setPhotoIndex(i)}><ProductPhoto key={i} uri={uri} style={[styles.detailImage,{width:require('react-native').Dimensions.get('window').width}]} resizeMode="contain" label={say("Sin fotografía","No photo")}/></TouchableOpacity>)}</ScrollView>
            <View style={styles.detailContent}>
              <TouchableOpacity style={styles.closeButton} onPress={() => setSelected(null)}><Ionicons name="close" size={24} color={COLORS.navy}/></TouchableOpacity>
              <Text style={styles.detailPrice}>{(Number(selected.price)===0?say('GRATIS','FREE'):money(selected.price))}</Text>
              <Text style={styles.detailTitle}>{selected.title}</Text>
              <Text style={styles.location}><Ionicons name="location-outline"/> {selected.city}, {selected.state}</Text>
              {user&&<View style={{flexDirection:'row',gap:12,marginVertical:12}}>
              <TouchableOpacity accessibilityRole="button" style={[styles.secondaryButton,{flex:1}]} onPress={()=>toggleFavorite(selected.id)}><Text style={styles.secondaryText}>{favorites.includes(selected.id)?'♥':'♡'} {say('Guardar','Save')}</Text></TouchableOpacity>
              {canShare(selected) && <TouchableOpacity accessibilityRole="button" style={[styles.secondaryButton,{flex:1,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8}]} onPress={() => setSharing(selected)}>
                <ChatIcon name="share-social-outline" size={19} color={COLORS.green}/>
                <Text style={styles.secondaryText}>{say('Compartir','Share')}</Text>
              </TouchableOpacity>}
              </View>}
              {origin&&Number.isFinite(selected.latitude)&&Number.isFinite(selected.longitude)&&<Text style={styles.muted}>{Math.round(miles(origin,selected))} mi · {say('Distancia aproximada','Approximate distance')}</Text>}
              {user&&selected.seller_id&&user.id!==selected.seller_id&&<View style={{padding:14,borderWidth:1,borderColor:COLORS.green,borderRadius:14,marginVertical:12}}><Text style={styles.sectionTitle}>{say('Contactar al vendedor','Contact seller')}</Text><Text style={styles.bodyText}>{say('Hola, ¿sigue disponible?','Hi, is this still available?')}</Text><TouchableOpacity style={styles.primaryButton} onPress={()=>openThread(selected,say('Hola, ¿sigue disponible?','Hi, is this still available?'))}><Text style={styles.primaryText}>{say('Abrir mensaje','Open message')}</Text></TouchableOpacity></View>}
              <View style={{borderWidth:1.5,borderColor:COLORS.green,borderRadius:18,marginVertical:12,overflow:'hidden',backgroundColor:COLORS.bg}}>
                <View style={{flexDirection:'row',alignItems:'center',gap:10,padding:14,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
                  <Text accessibilityElementsHidden style={{color:COLORS.green,fontSize:24}}>▤</Text>
                  <Text accessibilityRole="header" style={{color:COLORS.navy,fontSize:19,fontWeight:'800',flex:1}}>{t.description}</Text>
                </View>
                <View style={{padding:16,minHeight:65}}><Text style={[styles.bodyText,{margin:0,lineHeight:23}]}>{selected.description || t.noDescription}</Text></View>
              </View>
              <View style={styles.meetup}><Ionicons name="people-outline" size={22} color={COLORS.green}/><View style={{flex:1}}><Text style={styles.meetTitle}>{say('Entrega en persona','In-person pickup')}</Text><Text style={styles.muted}>{t.meetupSafety}</Text></View></View>
              {user && selected.seller_id && <SellerSummary key={selected.seller_id} sellerId={selected.seller_id} say={say} onOpen={()=>setSellerId(selected.seller_id)}/>}
              {user && selected.seller_id && user.id !== selected.seller_id && Number(selected.price)>=0.50 && selected.category!=='Professional Services' && selected.status==='active' &&
                <TouchableOpacity style={styles.primaryButton} disabled={checkoutBusy} onPress={()=>checkout({listingId:selected.id})}><Text style={styles.primaryText}>{say('Comprar','Buy')}</Text></TouchableOpacity>}
              {user && selected.seller_id && user.id !== selected.seller_id && <TouchableOpacity style={styles.primaryButton} onPress={() => openThread(selected)}><Text style={styles.primaryText}>{t.messageSeller}</Text></TouchableOpacity>}
              {user && user.id===selected.seller_id && <><TouchableOpacity style={[styles.primaryButton,{borderWidth:1,borderColor:COLORS.green}]} onPress={()=>setBoostInfo(true)}><Text style={styles.primaryText}>{say(`Destacar publicación · ${featuredPrice}`,`Boost listing · ${featuredPrice}`)}</Text></TouchableOpacity><TouchableOpacity style={styles.primaryButton} onPress={()=>editListing(selected)}><Text style={styles.primaryText}>{say('Editar publicación','Edit listing')}</Text></TouchableOpacity><TouchableOpacity style={styles.secondaryButton} onPress={()=>Alert.alert(say('Retirar publicación','Remove listing'),say('Se retirará del catálogo','It will be removed from the catalog'),[{text:t.cancel},{text:say('Retirar','Remove'),onPress:()=>removeListing(selected)}])}><Text style={styles.secondaryText}>{say('Retirar publicación','Remove listing')}</Text></TouchableOpacity></>}
              {user&&<TouchableOpacity style={styles.reportButton} onPress={reportListing}><Text style={styles.reportText}>{t.reportListing}</Text></TouchableOpacity>}
            </View>
          </ScrollView>
        </SafeAreaView>)}
      </Modal>

      <Modal visible={!!user && !!sharing && !selected && !sellerId} transparent animationType="fade" onRequestClose={() => setSharing(null)}>
        {user && !selected && !sellerId && sharePicker}
      </Modal>

      <Modal visible={!!user&&createOpen} animationType="slide" onRequestClose={() => setCreateOpen(false)}>
        <SafeAreaProvider style={{flex:1}}><SafeAreaView style={{flex:1,backgroundColor:COLORS.bg}} edges={["top","bottom","left","right"]}>
          <View style={{flex:1}}>
            <ScrollView style={{flex:1,height:0}} contentContainerStyle={[styles.formPage,{paddingBottom:24}]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" nestedScrollEnabled showsVerticalScrollIndicator>
              <TouchableOpacity onPress={() => setCreateOpen(false)} style={styles.back}><Ionicons name="arrow-back" size={22} color={COLORS.navy}/><Text style={{color:COLORS.navy}}>{t.back}</Text></TouchableOpacity>
              <Text style={styles.sectionTitle}>{editing?say('Editar producto','Edit product'):t.createListing}</Text>
              <Text style={styles.muted}>{t.freeListing}</Text>
              <View style={{marginVertical:16}}>
                <Text style={[styles.fieldLabel,{fontSize:18,marginBottom:12}]}>{say('Fotos de tu producto','Product photos')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:12,paddingRight:12,paddingVertical:4}}>
                  {photo.length<photoLimit&&<TouchableOpacity accessibilityRole="button" onPress={pickImage} style={{width:108,height:116,borderRadius:16,borderWidth:2,borderColor:COLORS.green,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center',padding:8}}><Text style={{color:COLORS.green,fontSize:32}}>＋</Text><Text style={{color:COLORS.green,fontWeight:'800',textAlign:'center'}}>{say('Agregar fotos','Add photos')}</Text></TouchableOpacity>}
                  {Array.from({length:Math.max(photoLimit,photo.length)},(_,i)=>{const p=photo[i];return <View key={i} style={{width:108,height:116,borderRadius:16,borderWidth:1,borderColor:COLORS.line,backgroundColor:COLORS.white,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>{p?<><Image source={{uri:p.uri}} style={{width:'100%',height:'100%'}} resizeMode="cover"/><TouchableOpacity accessibilityLabel={say('Eliminar foto','Remove photo')} onPress={()=>setPhoto(prev=>prev.filter((_,j)=>j!==i))} style={{position:'absolute',right:5,top:5,backgroundColor:'#121212',padding:8,borderRadius:16}}><Text style={{color:'#fff'}}>×</Text></TouchableOpacity>{i===0&&<View style={{position:'absolute',bottom:0,left:0,right:0,backgroundColor:'#121212dd',padding:5}}><Text style={{color:COLORS.green,textAlign:'center',fontSize:12}}>{say('Portada','Cover')}</Text></View>}</>:<><Ionicons name="image-outline" size={28} color={COLORS.muted}/><Text style={{color:COLORS.muted,fontSize:12,marginTop:6}}>{say('Foto','Photo')} {i+1}</Text></>}</View>})}
                </ScrollView>
                <Text style={[styles.muted,{marginTop:10}]}>{photo.length}/{photoLimit} {say('fotografías','photos')} · {say('Desliza para ver todas','Swipe to see all')}</Text>
              </View>
              <Field goldOutline label={t.itemTitle} value={form.title} onChangeText={v => setForm({...form,title:v})} placeholder={t.titlePlaceholder}/>
              {form.category !== 'Free Items' && <Field goldOutline label={t.price} value={form.price} onChangeText={v => setForm({...form,price:v.replace(/[^0-9.]/g,'')})} placeholder="0.00" keyboardType="decimal-pad"/>}
              <Field goldOutline label={t.description} value={form.description} onChangeText={v => setForm({...form,description:v})} placeholder={t.descriptionPlaceholder} multiline/>
              <TouchableOpacity accessibilityRole="button" onPress={()=>setListingLocationOpen(v=>!v)} style={{borderWidth:1,borderColor:COLORS.line,borderRadius:12,padding:14,marginVertical:8}}><Text style={{color:COLORS.green,fontWeight:'700'}}>⌖ {say('Ubicación de venta','Selling location')} ›</Text><Text style={styles.muted}>{automaticLocation ? automaticLocation.city+', '+automaticLocation.state : listingZip?'ZIP '+listingZip:[form.city,form.state].filter(Boolean).join(', ')||say('Selecciona tu código postal','Choose your ZIP code')}</Text></TouchableOpacity>
              {listingLocationOpen&&<TouchableOpacity disabled={locatingListing} onPress={detectListingLocation} style={styles.secondaryButton}><Text style={styles.secondaryText}>{locatingListing?say('Buscando…','Locating…'):say('Usar mi ubicación','Use my location')}</Text></TouchableOpacity>}
              {listingLocationOpen&&<Field goldOutline label={say('Código postal (EE. UU.)','US ZIP code')} value={listingZip} onChangeText={v=>{++locationRequest.current;setLocatingListing(false);setAutomaticLocation(null);setListingZip(v.replace(/\D/g,'').slice(0,5));}} placeholder="ZIP" keyboardType="number-pad"/>}
              <Text style={[styles.fieldLabel,{marginTop:16}]}>{t.category}</Text>
              <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:10,marginTop:10,marginBottom:24}}>{[...listingCategories,...(benefits?.professional||form.category==='Professional Services'?['Professional Services']:[])].map(c => <TouchableOpacity key={c} onPress={() => setForm({...form,category:c,price:c==='Free Items'?'0':form.category==='Free Items'?'':form.price})} style={[styles.categoryPill,{width:'48%',marginRight:0,borderRadius:9,minHeight:46,justifyContent:'center',alignItems:'center',paddingHorizontal:6},form.category===c&&styles.categoryActive]}><Text style={[styles.categoryText,form.category===c&&styles.categoryTextActive]}>{categoryName(c)}</Text></TouchableOpacity>)}</View>
</ScrollView>
            <View style={{flexShrink:0,paddingHorizontal:20,paddingBottom:12,paddingTop:8,borderTopWidth:1,borderColor:COLORS.line,backgroundColor:COLORS.bg}}><TouchableOpacity style={[styles.primaryButton,{marginTop:4}]} disabled={publishing||locatingListing} onPress={publishListing}><Text style={styles.primaryText}>{editing?say("Guardar cambios","Save changes"):t.publishFree}</Text></TouchableOpacity></View>
          </View>
        </SafeAreaView></SafeAreaProvider>
      </Modal>

      <Modal visible={expandedMap} animationType="slide" onRequestClose={()=>setExpandedMap(false)}>
      <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:COLORS.bg,paddingHorizontal:12,paddingBottom:8}}>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:8}}><TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Cerrar','Close')} onPress={()=>setExpandedMap(false)} style={{padding:10}}><Text style={{color:COLORS.green,fontSize:26}}>×</Text></TouchableOpacity><Text style={styles.sectionTitle}>{say('Ubicación','Location')}</Text><View style={{width:40}}/></View>
      <View style={{flexDirection:'row',gap:8,alignItems:'center',marginBottom:10}}><TextInput value={mapZipDraft} onChangeText={v=>setMapZipDraft(v.replace(/\D/g,'').slice(0,5))} keyboardType="number-pad" placeholder={say('Código postal de EE. UU.','US ZIP code')} placeholderTextColor={COLORS.muted} style={[styles.fieldInput,{flex:1,marginBottom:0}]}/><TouchableOpacity style={styles.primaryButton} onPress={async()=>{try{const point=await locate(mapZipDraft);setMapOriginDraft({...point,zip:mapZipDraft});Keyboard.dismiss();}catch(e){Alert.alert(t.error,e.message);}}}><Text style={styles.primaryText}>{say('Buscar','Search')}</Text></TouchableOpacity></View>
      {mapOriginDraft&&<Text style={[styles.muted,{marginBottom:6}]}>{[mapOriginDraft.city,mapOriginDraft.state,mapOriginDraft.zip].filter(Boolean).join(' · ')}</Text>}
      <CompactMap colors={COLORS} expanded key={mapOriginDraft?.zip||'usa'} origin={mapOriginDraft} radius={mapSuggested?25:Math.max(1,Math.min(100,Number(mapRadiusDraft)||1))} listings={listings.filter(item=>hasCoordinates(item)&&(!mapOriginDraft||miles(mapOriginDraft,item)<=(mapSuggested?25:Number(mapRadiusDraft)||1)))} onSelect={item=>{setExpandedMap(false);setSelected(item);}} onDrag={()=>{}} say={say}/>
      <View style={{gap:8,paddingTop:10}}>
      {[[true,say('Radio local recomendado','Suggested local radius'),say('Buscar dentro de 25 millas','Search within 25 miles')],[false,say('Radio personalizado','Custom local radius'),say('Elige de 1 a 100 millas','Choose from 1 to 100 miles')]].map(([value,label,desc])=><TouchableOpacity key={String(value)} accessibilityRole="radio" accessibilityState={{checked:mapSuggested===value}} onPress={()=>setMapSuggested(value)} style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:5}}><View style={{flex:1}}><Text style={{color:COLORS.navy,fontWeight:'700',fontSize:16}}>{label}</Text><Text style={styles.muted}>{desc}</Text></View><Text style={{color:COLORS.green,fontSize:24}}>{mapSuggested===value?'◉':'○'}</Text></TouchableOpacity>)}
      {!mapSuggested&&<><View accessible accessibilityRole="adjustable" accessibilityLabel={say('Millas','Miles')} accessibilityValue={{min:1,max:100,now:Math.max(1,Math.min(100,Number(mapRadiusDraft)||1))}} accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={e=>setMapRadiusDraft(v=>String(Math.max(1,Math.min(100,(Number(v)||1)+(e.nativeEvent.actionName==='increment'?1:-1)))))} onLayout={e=>setMapTrackWidth(e.nativeEvent.layout.width)} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={e=>setMapRadiusDraft(String(Math.max(1,Math.min(100,Math.round(1+99*e.nativeEvent.locationX/mapTrackWidth)))))} onResponderMove={e=>setMapRadiusDraft(String(Math.max(1,Math.min(100,Math.round(1+99*e.nativeEvent.locationX/mapTrackWidth)))))} style={{height:36,justifyContent:'center'}}><View pointerEvents="none" style={{height:5,backgroundColor:COLORS.line,borderRadius:3}}><View style={{width:((Math.max(1,Math.min(100,Number(mapRadiusDraft)||1))-1)/99*100)+'%',height:5,backgroundColor:COLORS.green}}/></View><View pointerEvents="none" style={{position:'absolute',left:Math.max(0,(mapTrackWidth-22)*(Math.max(1,Math.min(100,Number(mapRadiusDraft)||1))-1)/99),width:22,height:22,borderRadius:11,backgroundColor:COLORS.green}}/></View><View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={styles.muted}>1 mi</Text><Text style={styles.muted}>100 mi</Text></View><TextInput value={mapRadiusDraft} onChangeText={v=>setMapRadiusDraft(v.replace(/\D/g,'').slice(0,3))} keyboardType="number-pad" placeholder={say('Millas','Miles')} placeholderTextColor={COLORS.muted} style={[styles.fieldInput,{marginBottom:0}]}/></>}
      <TouchableOpacity style={styles.primaryButton} onPress={async()=>{try{const point=mapOriginDraft?.zip===mapZipDraft?mapOriginDraft:{...await locate(mapZipDraft),zip:mapZipDraft};const n=mapSuggested?25:Number(mapRadiusDraft);if(!Number.isInteger(n)||n<1||n>100)return Alert.alert(say('Elige de 1 a 100 millas','Choose from 1 to 100 miles'));setOrigin(point);setZip(mapZipDraft);setRadius(n);setExpandedMap(false);Keyboard.dismiss();}catch(e){Alert.alert(t.error,e.message);}}}><Text style={styles.primaryText}>{say('Aplicar','Apply')}</Text></TouchableOpacity></View>
      </SafeAreaView></SafeAreaProvider></Modal>
      <Modal visible={authOpen} animationType="slide" transparent onRequestClose={() => { if (!smsBusy) closeAuth(); }}>
        <View style={styles.overlay}><View style={styles.authCard}>
          <TouchableOpacity style={styles.closeAuth} disabled={smsBusy} onPress={closeAuth}><Ionicons name="close" size={22} color={COLORS.navy}/></TouchableOpacity>
          <Text style={styles.sectionTitle}>{t.welcome}</Text>
          <Text style={styles.muted}>{t.authSubtitle}</Text>
          {phoneMode ? <>
            <Field label={say('Número de celular','Mobile number')} value={smsNumber || phone} onChangeText={setPhone}
              editable={!smsNumber && !smsBusy} placeholder="+1" keyboardType="phone-pad"/>
            {smsNumber && <Field label={say('Código SMS','SMS code')} value={smsCode}
              onChangeText={value => setSmsCode(value.replace(/[^0-9]/g, '').slice(0, 6))} keyboardType="number-pad"/>}
            <TouchableOpacity style={styles.primaryButton} disabled={smsBusy || !smsEnabled} onPress={submitPhone}>
              <Text style={styles.primaryText}>{smsBusy ? say('Espera…','Please wait…') : smsNumber ? say('Verificar código','Verify code') : say('Enviar código','Send code')}</Text>
            </TouchableOpacity>
            {smsNumber && <TouchableOpacity style={styles.secondaryButton} disabled={smsBusy} onPress={()=>{setSmsNumber(null);setSmsCode('');}}>
              <Text style={styles.secondaryText}>{say('Cambiar número o reenviar','Change number or resend')}</Text>
            </TouchableOpacity>}
            <TouchableOpacity style={styles.secondaryButton} disabled={smsBusy} onPress={()=>{setPhoneMode(false);setSmsNumber(null);setSmsCode('');}}>
              <Text style={styles.secondaryText}>{say('Usar correo','Use email')}</Text>
            </TouchableOpacity>
          </> : <>
          <Field label={t.email} value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address"/>
          <Field label={t.password} value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry/>
          <TouchableOpacity style={styles.primaryButton} onPress={signIn}><Text style={styles.primaryText}>{t.signIn}</Text></TouchableOpacity>
<TouchableOpacity style={styles.secondaryButton} onPress={signUp}>
  <Text style={styles.secondaryText}>{t.createAccount}</Text>
</TouchableOpacity>

<TouchableOpacity style={styles.secondaryButton} onPress={resetPassword}>
  <Text style={styles.secondaryText}>
    {language === 'es' ? '¿Olvidaste tu contraseña?' : 'Forgot password?'}
  </Text>
</TouchableOpacity>
          {smsEnabled ? <TouchableOpacity style={styles.secondaryButton} onPress={()=>setPhoneMode(true)}>
            <Text style={styles.secondaryText}>{say('Acceder o registrarse con celular','Sign in or register with mobile')}</Text>
          </TouchableOpacity> : <Text style={styles.smallNote}>{say('Registro por SMS próximamente.','SMS registration coming soon.')}</Text>}
          </>}
          {!isSupabaseConfigured && (
  <Text style={styles.smallNote}>{t.backendSetup}</Text>
)}
        </View></View>
      </Modal>
          <Modal visible={!!user&&resetOpen} animationType="slide" transparent onRequestClose={() => setResetOpen(false)}>
  <View style={styles.overlay}>
    <View style={styles.authCard}>
      <Text style={styles.sectionTitle}>
        {language === 'es' ? 'Nueva contraseña' : 'New password'}
      </Text>
      <Field
        label={language === 'es' ? 'Contraseña' : 'Password'}
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="********"
        secureTextEntry
      />
      <TouchableOpacity style={styles.primaryButton} onPress={updatePassword}>
        <Text style={styles.primaryText}>
          {language === 'es' ? 'Guardar contraseña' : 'Save password'}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
    </SafeAreaView>
  );
}

const religiousPresets=[
  {id:'jesus',es:'Jesucristo',en:'Jesus Christ'},
  {id:'guadalupe',es:'Virgen de Guadalupe',en:'Our Lady of Guadalupe'},
  {id:'michael',es:'San Miguel',en:'Saint Michael'},
  {id:'cross',es:'Santa Cruz',en:'Holy Cross'},
  {id:'prayer',es:'Manos en oración',en:'Praying hands'},
  ...religiousImages,
];
const versePresets=[
  {id:'ps23',es:'Salmo 23,1',en:'Psalm 23:1'},
  {id:'phil413',es:'Filipenses 4,13',en:'Philippians 4:13'},
  {id:'john146',es:'Juan 14,6',en:'John 14:6'},
  {id:'ps912',es:'Salmo 91,2',en:'Psalm 91:2'},
  {id:'luke137',es:'Lucas 1,37',en:'Luke 1:37'},
];
const landscapePresets=landscapes.map(photo=>({...photo,id:'landscape-'+photo.id}));
const mexicoAvatarPresets=mexicoPhotos.map(photo=>({...photo,es:photo.place,en:photo.place}));
function requiresPremiumAvatar(id) {
  return premiumProfileImages.has(id)||mexicoAvatarPresets.some(photo=>photo.id===id);
}
const AVATAR_ART={"jesus":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#eee\"/><circle cx=\"50\" cy=\"32\" r=\"25\" fill=\"none\" stroke=\"#777\"/><path d=\"M20 96 Q23 64 39 62 L61 62 Q80 65 84 96\" fill=\"#aaa\"/><path d=\"M28 55 Q14 10 50 9 Q85 10 72 59 L61 67 L38 66Z\" fill=\"#333\"/><ellipse cx=\"50\" cy=\"39\" rx=\"19\" ry=\"25\" fill=\"#ddd\"/><path d=\"M31 43 Q35 69 50 72 Q65 69 69 43 Q59 60 50 55 Q41 60 31 43\" fill=\"#555\"/><path d=\"M37 35h8m10 0h8M50 36l-3 10 6 1\" stroke=\"#333\" fill=\"none\"/></svg>","guadalupe":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#eee\"/><ellipse cx=\"50\" cy=\"50\" rx=\"43\" ry=\"48\" fill=\"#aaa\"/><path d=\"M50 5 Q18 30 12 94 H88 Q80 30 50 5\" fill=\"#444\"/><path d=\"M50 18 Q34 39 27 94 H73 Q65 39 50 18\" fill=\"#ddd\"/><ellipse cx=\"50\" cy=\"31\" rx=\"11\" ry=\"15\" fill=\"#eee\"/><path d=\"M39 52 L50 65 61 48 M50 65V83\" stroke=\"#555\" stroke-width=\"4\" fill=\"none\"/><path d=\"M22 45l4 4m48-4l4 4M20 70l4 4m52-4l4 4\" stroke=\"#fff\" stroke-width=\"2\"/></svg>","michael":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#eee\"/><path d=\"M44 45 Q5 5 5 50 Q10 80 40 70 M56 45 Q95 5 95 50 Q90 80 60 70\" fill=\"#bbb\" stroke=\"#555\"/><circle cx=\"50\" cy=\"22\" r=\"15\" fill=\"#ddd\" stroke=\"#555\"/><path d=\"M35 40H65L72 72 60 92H40L28 72Z\" fill=\"#777\" stroke=\"#222\"/><path d=\"M76 10L83 13 63 79 57 76Z\" fill=\"#333\"/><path d=\"M55 66L72 72\" stroke=\"#222\" stroke-width=\"5\"/></svg>","cross":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#eee\"/><path d=\"M42 8H58V34H84V50H58V92H42V50H16V34H42Z\" fill=\"#333\" stroke=\"#777\" stroke-width=\"2\"/></svg>","prayer":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#eee\"/><path d=\"M18 95L30 66 39 49 43 15 Q48 6 50 17 L50 53 57 66 43 95Z\" fill=\"#bbb\" stroke=\"#333\" stroke-width=\"2\"/><path d=\"M82 95L70 66 61 49 57 15 Q52 6 50 17 L50 53 43 66 57 95Z\" fill=\"#ddd\" stroke=\"#333\" stroke-width=\"2\"/><path d=\"M30 66Q50 92 70 66\" fill=\"none\" stroke=\"#333\" stroke-width=\"3\" stroke-dasharray=\"2 4\"/><path d=\"M50 83v14m-5-9h10\" stroke=\"#333\" stroke-width=\"2\"/></svg>"};
Object.assign(AVATAR_ART,{"ps23":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#151515\"/><rect x=\"4\" y=\"4\" width=\"92\" height=\"92\" rx=\"5\" fill=\"none\" stroke=\"#D4AF37\"/><path d=\"M50 9v14m-6-9h12\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\"50\" y=\"39\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">El Señor es</text><text x=\"50\" y=\"52\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">mi pastor,</text><text x=\"50\" y=\"65\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">nada me falta.</text><text x=\"50\" y=\"82\" text-anchor=\"middle\" font-size=\"7\" fill=\"#ccc\">Salmo 23,1</text></svg>","phil413":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#151515\"/><rect x=\"4\" y=\"4\" width=\"92\" height=\"92\" rx=\"5\" fill=\"none\" stroke=\"#D4AF37\"/><path d=\"M50 9v14m-6-9h12\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\"50\" y=\"39\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">Todo lo puedo</text><text x=\"50\" y=\"52\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">en aquel que</text><text x=\"50\" y=\"65\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">me fortalece.</text><text x=\"50\" y=\"82\" text-anchor=\"middle\" font-size=\"7\" fill=\"#ccc\">Filipenses 4,13</text></svg>","john146":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#151515\"/><rect x=\"4\" y=\"4\" width=\"92\" height=\"92\" rx=\"5\" fill=\"none\" stroke=\"#D4AF37\"/><path d=\"M50 9v14m-6-9h12\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\"50\" y=\"39\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">Yo soy el camino,</text><text x=\"50\" y=\"52\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">la verdad</text><text x=\"50\" y=\"65\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">y la vida.</text><text x=\"50\" y=\"82\" text-anchor=\"middle\" font-size=\"7\" fill=\"#ccc\">Juan 14,6</text></svg>","ps912":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#151515\"/><rect x=\"4\" y=\"4\" width=\"92\" height=\"92\" rx=\"5\" fill=\"none\" stroke=\"#D4AF37\"/><path d=\"M50 9v14m-6-9h12\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\"50\" y=\"39\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">Dios mío,</text><text x=\"50\" y=\"52\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">en quien</text><text x=\"50\" y=\"65\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">confío.</text><text x=\"50\" y=\"82\" text-anchor=\"middle\" font-size=\"7\" fill=\"#ccc\">Salmo 91,2</text></svg>","luke137":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"#151515\"/><rect x=\"4\" y=\"4\" width=\"92\" height=\"92\" rx=\"5\" fill=\"none\" stroke=\"#D4AF37\"/><path d=\"M50 9v14m-6-9h12\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\"50\" y=\"39\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">Para Dios</text><text x=\"50\" y=\"52\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">nada es</text><text x=\"50\" y=\"65\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"bold\" fill=\"#fff\">imposible.</text><text x=\"50\" y=\"82\" text-anchor=\"middle\" font-size=\"7\" fill=\"#ccc\">Lucas 1,37</text></svg>"});

const verseEnglish = {
  ps23: [['El Señor es','The Lord is'],['mi pastor,','my shepherd,'],['nada me falta.','I lack nothing.'],['Salmo 23,1','Psalm 23:1']],
  phil413: [['Todo lo puedo','I can do all things'],['en aquel que','through Him who'],['me fortalece.','strengthens me.'],['Filipenses 4,13','Philippians 4:13']],
  john146: [['Yo soy el camino,','I am the way,'],['la verdad','the truth,'],['y la vida.','and the life.'],['Juan 14,6','John 14:6']],
  ps912: [['Dios mío,','My God,'],['en quien','in whom'],['confío.','I trust.'],['Salmo 91,2','Psalm 91:2']],
  luke137: [['Para Dios','For God'],['nada es','nothing is'],['imposible.','impossible.'],['Lucas 1,37','Luke 1:37']],
};

function localizedAvatarArt(id,language) {
  const art=AVATAR_ART[id];
  return language==='en'&&Object.hasOwn(verseEnglish,id)
    ? verseEnglish[id].reduce((xml,[es,en])=>xml.replace(es,en),art) : art;
}

function AvatarChoices({entries,onChoose,language,compact=false,selected}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  const {width}=useWindowDimensions();
  const tile=Math.max(40,Math.min(100,Math.floor((width-76)/3)));
  return <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
    {entries.map(entry=>{
      const label=language==='es'?entry.es:entry.en;
      return <TouchableOpacity key={entry.id} accessibilityRole="button" accessibilityLabel={label}
        onPress={()=>onChoose(entry.id)} accessibilityState={{selected:selected===entry.id}} style={{width:compact?'32%':'48%',alignItems:'center',padding:compact?2:8,marginBottom:12}}>
        <View style={{borderWidth:2,borderColor:selected===entry.id?COLORS.green:"transparent",borderRadius:10,padding:2}}><AvatarArt preset={entry.id} language={language} size={compact?tile:96} square contain/></View>
        <Text numberOfLines={compact?2:undefined} style={{color:COLORS.navy,textAlign:'center',marginTop:6,fontSize:compact?11:14}}>{label}</Text>
      </TouchableOpacity>;
    })}
  </View>;
}

function AvatarArt({user,preset,size=72,square=false,language,contain=false}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  const id=preset||user?.user_metadata?.avatar_preset;
  const verse=bibleVerseCards.find(entry=>entry.id===id);
  const verseLanguage=language==='es'?'es':'en';
  const image=verse?.art[verseLanguage]
    ?? religiousImages.find(entry=>entry.id===id)?.image
    ?? landscapePresets.find(entry=>entry.id===id)?.image
    ?? mexicoAvatarPresets.find(entry=>entry.id===id)?.image
    ?? premiumProfileImages.get(id);
  const prayer=prayerCards.find(card=>card.id===id);
  const xml=prayer?prayerArtwork(prayer,language==='en'?'en':'es',COLORS.light?COLORS:undefined)
    : Object.hasOwn(AVATAR_ART,id)?localizedAvatarArt(id,language):null;
  const url=user?.user_metadata?.avatar_url;
  const dimensions={width:size,height:size};
  const source=image ?? (url?{uri:url}:null);
  return <View style={{...dimensions,borderRadius:square?5:size/2,backgroundColor:COLORS.light?COLORS.white:'#eee',borderWidth:1,
    borderColor:square?COLORS.green:'#888',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
    {xml ? <SvgXml xml={xml} width={size} height={size}/> :
      source ? <Image source={source} accessibilityLabel={verse?.[verseLanguage+'Text']} resizeMode={contain?'contain':'cover'} style={dimensions}/> :
      <Ionicons name="person" size={size*.5} color={COLORS.light?COLORS.green:'#333'}/>}
  </View>;
}
function SellerRegistrationDate({profile, say}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  const date = formatSellerRegistrationDate(profile?.created_at, say('es-US', 'en-US'));
  return date ? <Text style={styles.muted}>{say(`Miembro desde ${date}`, `Member since ${date}`)}</Text> : null;
}

function SellerSummary({sellerId,say,onOpen}) {
  const { COLORS, styles } = useContext(AppThemeContext);
 const [profile,setProfile]=useState(null);
 const [stats,setStats]=useState(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;setProfile(null);setStats(null);setFailed(false);
 Promise.all([supabase.from('profiles').select(sellerProfileFields).eq('id',sellerId).maybeSingle(),supabase.rpc('mercadousa_seller_stats',{target_seller:sellerId}).single()]).then(([p,t])=>{if(active){setProfile(p.data);setStats(t.data);setFailed(!!(p.error||t.error));}}).catch(()=>{if(active)setFailed(true);});return()=>{active=false;};},[sellerId]);
 const count=Number(stats?.review_count||0), average=Number(stats?.average_rating||0);
 return <View style={{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:16,padding:16,marginVertical:12}}>
 <Text style={styles.sectionTitle}>{say('Información del vendedor','Seller information')}</Text>
 <View style={{flexDirection:'row',alignItems:'center',gap:12,marginVertical:10}}>
 <AvatarArt language={say('es','en')} user={{user_metadata:profile||{}}} size={64} square/>
 <View style={{flex:1}}><Text style={styles.meetTitle}>{profile?.display_name||say('Miembro de MercadoUSA','MercadoUSA member')}</Text>
 <Text style={{color:COLORS.green,fontSize:22}}>{'★'.repeat(Math.max(0,Math.min(5,Math.round(average))))}{'☆'.repeat(5-Math.max(0,Math.min(5,Math.round(average))))}</Text>
 <Text style={styles.muted}>{stats?(count?average.toFixed(1)+' / 5 · '+count+' '+say('valoraciones','reviews'):say('Sin valoraciones','No reviews yet')):say('Valoraciones no disponibles','Reviews unavailable')}</Text>
 {[profile?.city, profile?.state].some(Boolean) && <Text style={styles.muted}>{[profile?.city, profile?.state].filter(Boolean).join(', ')}</Text>}
 <SellerRegistrationDate profile={profile} say={say}/>
 {stats&&<Text style={styles.bodyText}>{stats.follower_count} {say('seguidores','followers')}</Text>}</View></View>
 {failed&&<Text style={styles.muted}>{say('No se pudo cargar toda la información','Could not load all information')}</Text>}
 <TouchableOpacity accessibilityRole="button" style={styles.primaryButton} onPress={onOpen}><Text style={styles.primaryText}>{say('Ver perfil del vendedor','View seller profile')}</Text></TouchableOpacity>
 </View>;
}

function SellerProfile({ sellerId, viewerId, ownAccount, say, onClose, onSignIn }) {
  const [showPhoto,setShowPhoto]=useState(false);
  const { COLORS, styles } = useContext(AppThemeContext);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const [profile, summary, reviews] = await Promise.all([
        supabase.from('profiles').select(sellerProfileFields).eq('id', sellerId).maybeSingle(),
        supabase.rpc('mercadousa_seller_stats', { target_seller: sellerId }).single(),
        supabase.from('seller_reviews').select('reviewer_id,rating,comment,author:profiles!seller_reviews_reviewer_id_fkey(display_name)')
          .eq('seller_id', sellerId).order('created_at', { ascending: false }).limit(50),
      ]);
      const failure = profile.error || summary.error || reviews.error;
      if (failure) throw failure;
      if (active) {
        setInfo({ profile: profile.data, summary: summary.data, reviews: reviews.data });
        setError('');
      }
    }
    load().catch(failure => { if (active) setError(failure.message); });
    let refreshing=false;
    const timer=setInterval(async()=>{
      if(refreshing)return;
      refreshing=true;
      try {
        const {data,error}=await supabase.from('profiles').select(sellerProfileFields).eq('id',sellerId).maybeSingle();
        if(active&&!error&&data)setInfo(previous=>previous?{...previous,profile:data}:previous);
      } catch {} finally {refreshing=false;}
    },10000);
    return () => { active = false; clearInterval(timer); };
  }, [sellerId, viewerId, revision]);

  async function save(action) {
    if (!viewerId) return onSignIn();
    if (pending || !info?.profile || viewerId === sellerId) return;
    setPending(true);
    try {
      const { error: failure } = await action();
      if (failure) throw failure;
      setInfo(null);
      setRevision(value => value + 1);
    } catch (failure) {
      Alert.alert(say('No se pudo guardar', 'Could not save'), failure.message);
    } finally {
      setPending(false);
    }
  }

  const profile = info?.profile;
  const summary = info?.summary;
  const payload = reviewPayload(sellerId, viewerId, rating, comment);
  const own = !!viewerId && sellerId === viewerId;
  const privateAccount=own&&ownAccount?.id===sellerId?ownAccount:null;
  const privateMeta=privateAccount?.user_metadata||{};
  return <SafeAreaView style={styles.modalSafe}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <TouchableOpacity accessibilityRole="button" style={styles.back} onPress={onClose}><Text style={styles.secondaryText}>{say('Volver', 'Back')}</Text></TouchableOpacity>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{own?say('Mi perfil','My profile'):say('Perfil del vendedor', 'Seller profile')}</Text>
      {error ? <TouchableOpacity onPress={() => { setError(''); setRevision(value => value + 1); }}><Text style={styles.bodyText}>{error} · {say('Reintentar', 'Retry')}</Text></TouchableOpacity> : !info ?
        <Text style={styles.bodyText}>{say('Cargando…', 'Loading…')}</Text> : <>
        <View style={styles.profileBox}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={say('Ampliar fotografía','Enlarge photo')} onPress={()=>setShowPhoto(true)}>
            <AvatarArt language={say('es','en')} user={privateAccount||{ user_metadata: profile }} square size={88} />
          </TouchableOpacity>
          <Modal visible={showPhoto} onRequestClose={()=>setShowPhoto(false)}>
            <SafeAreaView style={{flex:1,backgroundColor:COLORS.bg,alignItems:'center',justifyContent:'center'}}>
              <TouchableOpacity onPress={()=>setShowPhoto(false)} style={{padding:16}}><Text style={{color:COLORS.navy}}>{say('Cerrar','Close')}</Text></TouchableOpacity>
              <AvatarArt language={say('es','en')} user={privateAccount||{user_metadata:profile}} square contain size={Math.min(360,require('react-native').Dimensions.get('window').width-20)}/>
            </SafeAreaView>
          </Modal>
          <Text style={styles.profileName}>{profile?.display_name || say('Miembro de MercadoUSA', 'MercadoUSA member')}</Text>
          {[profile?.city, profile?.state].some(Boolean) && <Text style={styles.muted}>{[profile?.city, profile?.state].filter(Boolean).join(', ')}</Text>}
          <SellerRegistrationDate profile={profile} say={say} />
          <Text style={styles.bodyText}>{summary.follower_count} {say('seguidores', 'followers')}</Text>
          <View style={{alignItems:'center',alignSelf:'stretch',borderTopWidth:1,borderColor:COLORS.line,marginTop:14,paddingTop:14}}><Text style={{color:COLORS.navy,fontWeight:'700',fontSize:17}}>{say('Valoraciones','Reviews')}</Text><Text style={{color:COLORS.green,fontSize:27,marginVertical:6}}>{[1,2,3,4,5].map(star=>star<=Math.round(Number(summary.average_rating)||0)?'★':'☆').join(' ')}</Text><Text style={styles.muted}>{summary.review_count?String(summary.average_rating)+'/5 ('+summary.review_count+')':say('Sin valoraciones','No reviews yet')}</Text></View>
          {!own && profile && <TouchableOpacity accessibilityRole="button" disabled={pending} style={styles.primaryButton} onPress={() => save(() =>
            summary.following ? supabase.from('seller_follows').delete().eq('seller_id', sellerId).eq('follower_id', viewerId) :
              supabase.from('seller_follows').insert({ seller_id: sellerId })
          )}><Text style={styles.primaryText}>{summary.following ? say('Dejar de seguir', 'Unfollow') : say('Seguir', 'Follow')}</Text></TouchableOpacity>}
        </View>
        {privateAccount&&<View style={[styles.profileBox,{alignItems:'stretch',padding:16}]}><Text style={{color:COLORS.green,fontSize:17,fontWeight:'800'}}>{say('Información privada','Private information')}</Text><Text style={styles.muted}>{say('Solo tú puedes ver estos datos','Only you can see these details')}</Text>{[[say('Nombre completo','Full name'),privateMeta.full_name],[say('Número de celular','Mobile phone'),privateMeta.contact_phone||privateAccount.phone],[say('Correo electrónico','Email'),privateAccount.email],[say('Código postal','ZIP code'),privateMeta.zip]].map(([label,value])=><View key={label} style={{paddingVertical:12,borderBottomWidth:1,borderColor:COLORS.line}}><Text style={styles.muted}>{label}</Text><Text style={{color:COLORS.navy,fontSize:16,marginTop:4}}>{value||say('No indicado','Not provided')}</Text></View>)}</View>}
        
        {!own && profile && !summary.reviewed && (viewerId ? <>
          <View style={{ flexDirection: 'row', marginVertical: 8 }}>
            {[1, 2, 3, 4, 5].map(star => <TouchableOpacity key={star} disabled={pending} accessibilityRole="radio" accessibilityState={{ checked: rating === star }}
              accessibilityLabel={`${star} ${star === 1 ? say('estrella', 'star') : say('estrellas', 'stars')}`} onPress={() => setRating(star)} style={{ padding: 8 }}>
              <Text style={{ color: COLORS.green, fontSize: 30 }}>{star <= rating ? '★' : '☆'}</Text>
            </TouchableOpacity>)}
          </View>
          <TextInput style={styles.fieldInput} multiline maxLength={1000} value={comment} onChangeText={setComment}
            accessibilityLabel={say('Comentario', 'Comment')} placeholder={say('Escribe un comentario', 'Write a comment')} placeholderTextColor={COLORS.muted} />
          <TouchableOpacity accessibilityRole="button" disabled={!payload || pending} style={[styles.primaryButton, { opacity: payload && !pending ? 1 : 0.5 }]}
            onPress={() => save(() => supabase.from('seller_reviews').insert(payload))}><Text style={styles.primaryText}>{say('Publicar valoración', 'Post review')}</Text></TouchableOpacity>
        </> : <TouchableOpacity onPress={onSignIn} style={styles.secondaryButton}><Text style={styles.secondaryText}>{say('Inicia sesión para valorar', 'Sign in to leave a review')}</Text></TouchableOpacity>)}
        {info.reviews.map(review => <View key={review.reviewer_id} style={[styles.profileBox, { alignItems: 'flex-start' }]}>
          <Text style={styles.secondaryText}>{review.author?.display_name || say('Miembro', 'Member')} · {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
          <Text style={styles.bodyText}>{review.comment}</Text>
        </View>)}
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const CHAT_PATTERNS=[['💰','Dinero','Money','#25251A'],['🤝','Negocios','Business','#292929'],['🏷️','Ofertas','Deals','#332522'],['🛒','Compras','Shopping','#192B25'],['📦','Mercancía','Goods','#30271D'],['💎','Diamantes','Diamonds','#192934'],['🔧','Herramientas','Tools','#303030'],['🚗','Automóviles','Cars','#202B35'],['👑','Oro negro','Black gold','#211D12'],['💵','Dólares','Dollars','#193024'],['⭐','Estrellas','Stars','#292338'],['📈','Éxito','Success','#192D28'],['🏪','Mercado','Market','#332820'],['🪙','Monedas','Coins','#342B16'],['🔥','Promociones','Promotions','#35201C'],['⌚','Lujo','Luxury','#242424'],['🌃','Ciudad','City','#1B2236'],['🛍️','Tiendas','Stores','#342438'],['⚙️','Industrial','Industrial','#293137'],['💼','Empresarial','Corporate','#222A30'],['🌿','Naturaleza','Nature','#1C3023'],['✨','Elegancia','Elegance','#302C20'],['🇺🇸','USA','USA','#242C40'],['▧','Geométrico','Geometric','#282828'],['✦','MercadoUSA','MercadoUSA','#191919']];
CHAT_PATTERNS.push(...[["","Olas doradas","Golden waves","#171717","#D4AF37",0],["","Mármol nocturno","Midnight marble","#171D25","#A8B9CD",1],["","Neón violeta","Violet neon","#20152F","#B66BFF",2],["","Geometría azul","Blue geometry","#10263A","#6BA8E5",3],["","Órbita","Orbit","#171A30","#8C9EFF",4],["","Cristal","Crystal","#193039","#81D9D1",5],["","Líneas de cobre","Copper lines","#30211D","#DB9C73",6],["","Aurora","Aurora","#102B29","#62C8A6",7],["","Minimalista","Minimalist","#242424","#AAAAAA",8],["","Ondas oceánicas","Ocean waves","#11283B","#5BA8C9",9],["","Terrazo","Terrazzo","#2B2525","#C6A39B",10],["","Retícula","Grid","#20242A","#8196A8",11],["","Origami","Origami","#28223C","#B1A2D8",12],["","Atardecer","Sunset","#38232A","#F1A26E",13],["","Topografía","Topography","#203028","#8DAF89",14],["","Puntos de luz","Light dots","#181D2B","#E4D9A5",15],["","Arcos modernos","Modern arches","#302A25","#D2AE87",16],["","Circuitos","Circuits","#14292D","#5CC8C1",17],["","Diamante abstracto","Abstract diamond","#252032","#C0A4DF",18],["","Seda","Silk","#32212D","#DBA6C5",19],["","Mosaico","Mosaic","#1E2D36","#8DB7C6",20],["","Eclipse","Eclipse","#181818","#C5A85B",21],["","Horizonte","Horizon","#232A40","#8D9DD5",22],["","Hexágonos","Hexagons","#242D2D","#90B9AD",23],["","Futurista","Futuristic","#191D30","#69D4F2",24]]);
CHAT_PATTERNS.push(
  ['☁','Cielo de algodón','Cotton sky','#E7EFFA'],
  ['✿','Jardín de primavera','Spring garden','#EFF6E8'],
  ['☀','Arena cálida','Warm sand','#FFF3DC'],
  ['❄','Nieve azul','Blue snow','#E8F7FA'],
  ['☾','Noche lunar','Moonlit night','#16172C'],
  ['❈','Jardín nocturno','Night garden','#1A312B'],
  ['✧','Constelación','Constellation','#263760'],
  ['❖','Lavanda','Lavender','#F1E9FA'],
);
function AbstractChatPattern({p}){
 const c=p[4],n=p[5];
 const shapes=Array.from({length:9},(_,i)=>{const x=(i%3)*100,y=Math.floor(i/3)*100;const k=n%5;let d='';
 if(k===0)d=`<path d="M ${x-30} ${y+20} Q ${x+20} ${y-35} ${x+70} ${y+20} T ${x+170} ${y+20}" fill="none" stroke="${c}" stroke-width="${1+n%3}"/><path d="M ${x-30} ${y+48} Q ${x+20} ${y-7} ${x+70} ${y+48} T ${x+170} ${y+48}" fill="none" stroke="${c}"/>`;
 else if(k===1)d=`<circle cx="${x+50}" cy="${y+50}" r="${20+n}" fill="none" stroke="${c}"/><circle cx="${x+50}" cy="${y+50}" r="${8+n}" fill="none" stroke="${c}"/>`;
 else if(k===2)d=`<path d="M ${x+50} ${y+5} L ${x+95} ${y+50} L ${x+50} ${y+95} L ${x+5} ${y+50} Z" fill="none" stroke="${c}" stroke-width="${1+n%3}"/>`;
 else if(k===3)d=`<path d="M ${x} ${y+80} L ${x+80} ${y} M ${x+20} ${y+100} L ${x+100} ${y+20}" stroke="${c}" stroke-width="${1+n%3}"/>`;
 else d=`<path d="M ${x+10} ${y+85} V ${y+45} A 40 40 0 0 1 ${x+90} ${y+45} V ${y+85}" fill="none" stroke="${c}"/><circle cx="${x+50}" cy="${y+60}" r="${3+n%7}" fill="${c}"/>`;
 return d;}).join('');
 const xml=n===0?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 600"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#080808"/><stop offset=".55" stop-color="#795017"/><stop offset="1" stop-color="#F5CB65"/></linearGradient></defs><rect width="300" height="600" fill="#090909"/><path d="M-30 120 Q140 170 330 10 L330 45 Q140 195 -30 145Z" fill="url(#gold)" opacity=".55"/><path d="M-30 490 Q120 350 330 455 L330 470 Q120 380 -30 520Z" fill="url(#gold)" opacity=".45"/><path d="M-30 145 Q140 195 330 45 M-30 520 Q120 380 330 470" stroke="#E6B94D" stroke-width="1.5" fill="none" opacity=".65"/></svg>`:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="${p[3]}"/><g opacity=".23">${shapes}</g></svg>`;
 return <View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFillObject,{backgroundColor:p[3]}]}><SvgXml xml={xml} width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/></View>;
}
function ChatPattern({index,preview=false}){
 const p=CHAT_PATTERNS[index];if(!p)return null;if(p.length>4)return <AbstractChatPattern p={p}/>;
 return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFillObject,{backgroundColor:p[3],overflow:'hidden',flexDirection:'row',flexWrap:'wrap',alignContent:'flex-start'}]}>{Array.from({length:preview?12:240},(_,i)=><View key={i} style={{width:preview?'33.33%':'20%',height:preview?24:68,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:preview?15:25,opacity:.18,transform:[{rotate:'-18deg'}]}}>{p[0]}</Text></View>)}</View>;
}

function countryColors(id){return id==='country-us'?{navy:'#FFFFFF',green:'#F3C95D',bg:'#081B3A',white:'#142D55',muted:'#C4D4EB',line:'#9D3447'}:id==='country-mx'?{navy:'#FFFFFF',green:'#F2CE64',bg:'#073A29',white:'#104D37',muted:'#D0E8DA',line:'#B44845'}:null;}
const COUNTRY_PHOTO_PLACES={
 'country-mx':['Chichen Itza','Teotihuacan','Tulum ruins','Cancun beach','Isla Mujeres','Cozumel beach','Bacalar lagoon','Holbox beach','Cenote Ik Kil','Cenote Dos Ojos','Palenque ruins','Uxmal ruins','Monte Alban','Calakmul','El Tajin','Guanajuato city','San Miguel de Allende','Oaxaca city','Puebla cathedral','Morelia cathedral','Taxco Guerrero','Queretaro historic center','Merida Yucatan','Campeche city','Valladolid Yucatan','Izamal','San Cristobal de las Casas','Sumidero Canyon','Agua Azul waterfalls','Misol Ha waterfall','Hierve el Agua','Puerto Escondido beach','Mazunte beach','Huatulco bay','Puerto Vallarta beach','Sayulita beach','Los Cabos arch','Balandra beach','La Paz Baja California waterfront','Loreto Baja California','Copper Canyon Mexico','Basaseachi waterfall','Pena de Bernal','Real de Catorce','Xilitla Las Pozas','Huasteca Potosina waterfall','Nevado de Toluca','Popocatepetl volcano','Mexico City Palacio de Bellas Artes','Xochimilco canals'],
 'country-us':['New York Manhattan skyline','Chicago skyline','Miami skyline','Los Angeles downtown skyline','San Francisco skyline','Boston skyline','Seattle skyline','Las Vegas skyline','Houston skyline','Dallas skyline','Austin skyline','San Antonio downtown','Philadelphia skyline','Washington DC city','Atlanta skyline','Denver skyline','San Diego skyline','Portland Oregon skyline','Phoenix skyline','Detroit skyline','Minneapolis skyline','Milwaukee skyline','Cleveland skyline','Pittsburgh skyline','Cincinnati skyline','Columbus Ohio skyline','Indianapolis skyline','St Louis skyline','Kansas City skyline','Nashville skyline','Memphis skyline','New Orleans skyline','Baltimore skyline','Charlotte skyline','Raleigh skyline','Richmond Virginia skyline','Norfolk Virginia skyline','Tampa skyline','Orlando skyline','Jacksonville skyline','Fort Lauderdale skyline','Savannah Georgia downtown','Charleston South Carolina downtown','Salt Lake City skyline','Sacramento skyline','San Jose California skyline','Oakland skyline','Honolulu skyline','Providence skyline','Buffalo New York skyline']
};
const countryPhotoCache=new Map();
async function loadCountryPhoto(place){
 if(countryPhotoCache.has(place))return countryPhotoCache.get(place);
 const task=(async()=>{
 const params='action=query&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch='+encodeURIComponent(place+' filetype:bitmap')+'&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&iiurlwidth=640&format=json&origin=*';
 const response=await fetch('https://commons.wikimedia.org/w/api.php?'+params);
 if(!response.ok)throw Error('Photo unavailable');
 const data=await response.json();
 const pages=Object.values(data.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));
 const clean=v=>String(v||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').trim();
 for(const p of pages){const info=p.imageinfo?.[0],m=info?.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=m.LicenseUrl?.value;
 if(!info?.thumburl||!/^image\/(jpeg|png)$/.test(info.mime||'')||!/^(CC BY(?:-SA)? [234]\.\d|CC0|Public domain)$/i.test(license)||(!author&&!/public domain|CC0/i.test(license)))continue;
 return {uri:info.thumburl,author,license,licenseUrl,source:info.descriptionurl,place};
 }return null;
 })();countryPhotoCache.set(place,task);try{const result=await task;if(!result)countryPhotoCache.delete(place);return result;}catch(e){countryPhotoCache.delete(place);throw e;}
}
function CountryArt({id,height=65,section='home'}){
 const [hour,setHour]=useState(()=>Math.floor(Date.now()/3600000));
 const [photo,setPhoto]=useState(null);
 useEffect(()=>{const tick=()=>setHour(Math.floor(Date.now()/3600000));const timer=setInterval(tick,15000);const sub=AppState.addEventListener('change',state=>{if(state==='active')tick();});return()=>{clearInterval(timer);sub.remove();};},[]);
 const places=COUNTRY_PHOTO_PLACES[id];
 const offset=section==='profile'?17:section==='chat'?29:0;
 const place=places?.[(hour+offset)%places.length];
 useEffect(()=>{let active=true;setPhoto(null);if(place)loadCountryPhoto(place).then(p=>{if(active)setPhoto(p);}).catch(()=>{});return()=>{active=false;};},[place]);
 if(!places)return null;
 const fallback=id==='country-mx'?landscapes.find(p=>p.id==='cancun'):null;
 const current=photo?.place===place?photo:null;
 const source=current?{uri:current.uri}:fallback?.image;
 if(!source)return null;
 const h=Math.min(height,section==='home'?76:60);
 return <View style={{height:h,borderRadius:10,overflow:'hidden',marginVertical:3,backgroundColor:countryColors(id).white}}>
 <Image source={source} style={{width:'100%',height:'100%'}} resizeMode="cover" fadeDuration={350}/>
 {h>=40&&<View style={{position:'absolute',bottom:0,left:0,right:0,backgroundColor:'#000A',paddingHorizontal:7,paddingVertical:2}}><Text numberOfLines={1} style={{color:'#fff',fontSize:9}}>{current?current.place+' · '+current.author+' · '+current.license:'Cancún · '+fallback.author+' · '+fallback.license}</Text></View>}
 </View>;
}
function ThemeCatalog({say,premium}){
 const {COLORS,styles,themeId,chooseTheme}=useContext(AppThemeContext);
 const [draft,setDraft]=useState(themeId||'');
 const [expanded,setExpanded]=useState(false);

 const flags=['🇺🇸','🇲🇽','◈','🇬🇹','🇸🇻','🇭🇳','🇳🇮','🇨🇷','🇵🇦','🇨🇴','🇻🇪','🇪🇨','🇵🇪','🇧🇴','🇨🇱','🇦🇷','🇧🇷','🇩🇴','🇨🇺','🇵🇷','🇺🇾'];
 const preview=(draft==='light-modern'?LIGHT_COLORS:null)||countryColors(draft)||themes.find(t=>t.id===draft)?.colors||DEFAULT_COLORS;
 const pick=(g,n)=>setDraft(g[1]+':'+n);
 return <View style={{gap:12}}>
 <TouchableOpacity onPress={()=>setDraft('light-modern')} style={{backgroundColor:'#FFFFFF',borderWidth:2,borderColor:draft==='light-modern'?'#14543D':'#DCE5DF',borderRadius:16,padding:16}}><Text style={{color:'#14543D',fontSize:20,fontWeight:'800'}}>☀ {say('Blanco moderno · Gratis','Modern white · Free')}</Text><Text style={{color:'#161C19'}}>{say('Blanco, negro y verde oscuro','White, black and dark green')}</Text></TouchableOpacity><Text style={styles.sectionTitle}>♛ {say('Temas Premium','Premium themes')}</Text>
 {APP_THEME_GROUPS.slice(0,2).map((g,i)=><View key={g[1]} style={{backgroundColor:g[2],borderColor:draft===(i===0?'country-us':'country-mx')?'#FFD65A':'#777',borderWidth:2,borderRadius:18,overflow:'hidden',padding:14,gap:8}}>
 <TouchableOpacity accessibilityRole="button" onPress={()=>setDraft(i===0?'country-us':'country-mx')}><CountryArt id={i===0?'country-us':'country-mx'} height={110}/><Text style={{fontSize:40,color:'#fff'}}>{flags[i]} {i===0?'🗽':'🌵'}</Text><Text style={{color:'#fff',fontSize:21,fontWeight:'800'}}>{say(g[0],g[1])}</Text><Text style={{color:'#fff'}}>{say('Tema especial · colores y cultura','Special theme · colors and culture')}</Text></TouchableOpacity>
</View>)}
 <TouchableOpacity onPress={()=>setExpanded(v=>!v)} style={{padding:12,borderWidth:1,borderColor:COLORS.line,borderRadius:12}}><Text style={styles.bodyText}>{say('Otros países','Other countries')} {expanded?'−':'+'}</Text></TouchableOpacity>
 {expanded&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{APP_THEME_GROUPS.slice(3).map((g,i)=><TouchableOpacity key={g[1]} accessibilityLabel={say(g[0],g[1])} onPress={()=>pick(g,g[5][0])} style={{width:'22%',padding:8,alignItems:'center',borderWidth:1,borderRadius:10,borderColor:draft===g[1]+':'+g[5][0]?COLORS.green:COLORS.line}}><Text style={{fontSize:28}}>{flags[i+3]}</Text></TouchableOpacity>)}</View>}
 <TouchableOpacity onPress={()=>setDraft('')}><Text style={styles.bodyText}>◈ {say('Tema original negro y dorado','Original black and gold theme')}</Text></TouchableOpacity>
 <Text style={styles.sectionTitle}>{say('Vista previa','Preview')}</Text><CountryArt id={draft} height={130}/>
 <View style={{backgroundColor:preview.bg,borderColor:preview.green,borderWidth:2,borderRadius:18,padding:14,gap:10}}><Text style={{color:preview.navy,fontSize:22,fontWeight:'900'}}>Mercado<Text style={{color:preview.green}}>USA</Text></Text><View style={{backgroundColor:preview.white,padding:10,borderRadius:10}}><Text style={{color:preview.muted}}>⌕ {say('Buscar productos','Search products')}</Text></View><Text style={{color:preview.green,fontSize:22}}>⌂     ♡     ☏     ♙</Text><View style={{backgroundColor:preview.white,padding:14,borderRadius:12}}><Text style={{color:preview.navy}}>{say('Ejemplo de publicación','Sample listing')}</Text><Text style={{color:preview.green,fontWeight:'800'}}>$120</Text></View></View>
 <TouchableOpacity accessibilityRole="button" onPress={async()=>{if(draft&&draft!=='light-modern'&&!premium){Alert.alert(say('Acceso Premium','Premium access'),say('No se ha confirmado tu acceso Premium. Si ya tienes acceso, vuelve a iniciar sesión para actualizarlo.','Your Premium access has not been confirmed. If you already have access, sign in again to refresh it.'));return;}const applied=await chooseTheme(draft||'');
    Alert.alert(applied?say('Tema aplicado','Theme applied'):say('No se pudo guardar el tema','Could not save the theme'));}} style={styles.primaryButton}><Text style={styles.primaryText}>{say('Aplicar tema','Apply theme')}</Text></TouchableOpacity>
 <TouchableOpacity onPress={()=>{setDraft('');chooseTheme('');}} style={{padding:15,borderWidth:1,borderColor:COLORS.green,borderRadius:16}}><Text style={[styles.bodyText,{textAlign:'center'}]}>{say('Restaurar tema original','Restore original theme')}</Text></TouchableOpacity>
 </View>;
}
function PremiumSettings({say,saved,onSave,resolveLook,renderWallpaper,renderMessage,benefits,checkout,busy,onOpenScenery}){
 const { COLORS, styles } = useContext(AppThemeContext);
 const [chatEditorOpen,setChatEditorOpen]=useState(false);
 const [annual,setAnnual]=useState(true);
 return <View style={{gap:12}}><Text style={[styles.sectionTitle,{color:COLORS.green}]}>♛ MercadoUSA Premium</Text>
 <Text style={styles.bodyText}>{say('50 idiomas adicionales y hasta 25 fotos por publicación','50 additional languages and up to 25 photos per listing')}</Text>
 {benefits?.premium ? <>
 <Text style={styles.muted}>{benefits.owner?say('Premium permanente · propietario verificado','Lifetime Premium · verified owner'):say('Premium activo','Premium active')}</Text>
 {!benefits.owner&&<TouchableOpacity style={styles.secondaryButton} onPress={()=>checkout({portal:true})}><Text style={styles.secondaryText}>{say('Administrar suscripción','Manage subscription')}</Text></TouchableOpacity>}
 </> : <>
 <View style={{flexDirection:'row',gap:8}}>{[false,true].map(a=><TouchableOpacity key={String(a)} accessibilityRole="radio" accessibilityState={{checked:annual===a}} onPress={()=>setAnnual(a)} style={{flex:1,padding:14,borderWidth:2,borderColor:annual===a?COLORS.green:COLORS.line,borderRadius:12}}><Text style={{color:COLORS.navy,fontWeight:'800',fontSize:22}}>{a?'$9.99':'$2.99'}</Text><Text style={styles.muted}>{a?say('Por año','Per year'):say('Por mes','Per month')}</Text></TouchableOpacity>)}</View>
 <TouchableOpacity disabled={busy} style={styles.primaryButton} onPress={()=>checkout({plan:annual?'annual':'monthly'})}><Text style={styles.primaryText}>{say('Suscribirme','Subscribe')}</Text></TouchableOpacity>
 </>}
 <TouchableOpacity accessibilityRole="button" onPress={onOpenScenery} style={{padding:14,borderWidth:1,borderColor:COLORS.line,borderRadius:12,backgroundColor:COLORS.white}}>
   <Text style={styles.sectionTitle}>{say('Personalización de temas','Theme customization')}</Text>
   <Text style={styles.muted}>{say('México y EE. UU. hermosos · Gratis','Beautiful Mexico & USA · Free')}</Text>
 </TouchableOpacity>
 <ThemeCatalog say={say} premium={!!benefits?.premium}/>
 {benefits?.premium ? <>
 <TouchableOpacity accessibilityRole="button" style={styles.secondaryButton} onPress={()=>setChatEditorOpen(true)}>
   <Text style={styles.secondaryText}>{say('Apariencia de conversaciones','Chat appearance')}</Text>
 </TouchableOpacity>
 {chatEditorOpen&&<ChatAppearanceEditor saved={saved} onSave={onSave} onClose={()=>setChatEditorOpen(false)}
   say={say} colors={COLORS} styles={styles} patterns={CHAT_PATTERNS} resolveLook={resolveLook}
   renderPattern={(index,preview)=><ChatPattern index={index} preview={preview}/>} renderWallpaper={renderWallpaper} renderMessage={renderMessage}/>}
 </> : <Text style={styles.muted}>{say('Suscríbete para personalizar colores, fondos y texto de tus conversaciones.','Subscribe to customize chat colors, backgrounds and text.')}</Text>}
 </View>;
}

function ChatListingCard({thread,say,onOpen}){
  const { COLORS, styles } = useContext(AppThemeContext);
 const [listing,setListing]=useState(undefined);
 const [loading,setLoading]=useState(false);
 useEffect(()=>{let active=true;setListing(undefined);if(!thread.listing_id)return;supabase.from('listings').select('*').eq('id',thread.listing_id).maybeSingle().then(({data,error})=>{if(active&&!error)setListing(data);}).catch(()=>{});return()=>{active=false;};},[thread.listing_id]);
 const item=listing===undefined?thread.listing:listing;
 if (!item) return <Text style={[styles.muted,{marginVertical:8}]}>{thread.listing_id
   ?say('Publicación no disponible','Listing unavailable'):say('Publicación eliminada','Listing deleted')}</Text>;
 async function open(){if(loading)return;setLoading(true);try{const {data,error}=await supabase.from('listings').select('*').eq('id',thread.listing_id).maybeSingle();if(error||!data)throw new Error(say('Publicación no disponible','Listing unavailable'));onOpen(data);}catch(e){Alert.alert(say('Aviso','Notice'),e.message);}finally{setLoading(false);}}
 return <View style={{flexDirection:'row',alignItems:'center',gap:9,backgroundColor:COLORS.light?COLORS.white:'#191919',borderWidth:1,borderColor:COLORS.light?COLORS.line:'#C39A47',borderRadius:16,padding:8,marginVertical:5}}>
 <ProductPhoto uri={item.image_urls?.[0]||item.image} style={{width:48,height:48,borderRadius:10,backgroundColor:COLORS.white}} label={say('Sin foto','No photo')}/>
 <View style={{flex:1,minWidth:0}}><Text numberOfLines={1} style={{color:COLORS.light?COLORS.navy:'#FFFFFF',fontSize:15,fontWeight:'800'}}>{item.title}</Text>{item.price!=null&&<Text style={{color:COLORS.light?COLORS.green:'#E7BA52',fontSize:15,fontWeight:'800'}}>{Number(item.price)===0?say('GRATIS','FREE'):money(item.price)}</Text>}</View>
 <TouchableOpacity accessibilityRole="button" disabled={loading} onPress={open} style={{borderWidth:1,borderColor:COLORS.light?COLORS.green:'#C39A47',borderRadius:8,paddingHorizontal:8,paddingVertical:8,flexDirection:'row',alignItems:'center',gap:4}}><Text style={{color:COLORS.light?COLORS.green:'#E7BA52',fontSize:11,fontWeight:'700'}}>{say('Ver publicación','View listing')}</Text><Ionicons name="open-outline" size={13} color={COLORS.green}/></TouchableOpacity></View>;
}

function ConversationCard({conversation,userId,say,onOpen,onActions,unread=0}){
  const { COLORS, styles } = useContext(AppThemeContext);
 const peerId=conversation.buyer_id===userId?conversation.seller_id:conversation.seller_id===userId?conversation.buyer_id:null;
 const [profile,setProfile]=useState(null);
 const [latest,setLatest]=useState(null);
 useEffect(()=>{let active=true;setProfile(null);setLatest(null);if(!peerId)return;async function load(){try{
 const [p,m]=await Promise.all([supabase.from('profiles').select(sellerProfileFields).eq('id',peerId).maybeSingle(),supabase.from('messages').select('id,body,created_at,sender_id').eq('conversation_id',conversation.id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle()]);
 if(active&&!p.error)setProfile(p.data);if(active&&!m.error)setLatest(m.data);
 }catch{}}load();const timer=setInterval(load,5000);return()=>{active=false;clearInterval(timer);};},[peerId,conversation.id,userId]);
 return <TouchableOpacity accessibilityRole="button" onPress={onOpen} onLongPress={onActions}
  accessibilityActions={[{name:'options',label:say('Opciones de conversación','Conversation options')}]}
  onAccessibilityAction={onActions} style={{backgroundColor:COLORS.white,borderColor:COLORS.line,borderWidth:1,borderRadius:16,marginVertical:6,padding:12,flexDirection:'row',alignItems:'center',gap:12}}>
 <AvatarArt language={say('es','en')} user={{user_metadata:profile||{}}} size={58} square/>
 <View style={{flex:1,minWidth:0}}><Text numberOfLines={1} style={{color:COLORS.navy,fontSize:17,fontWeight:'700'}}>{profile?.display_name||say('Miembro de MercadoUSA','MercadoUSA member')}</Text>
 <Text numberOfLines={1} style={{color:COLORS.green,fontSize:14,marginTop:3}}>{conversation.listing?.title||(conversation.listing_id?say('Publicación no disponible','Listing unavailable'):say('Publicación eliminada','Listing deleted'))}</Text>
 <Text numberOfLines={1} style={{color:COLORS.muted,fontSize:13,marginTop:4,fontWeight:unread?'700':'400'}}>{latest?(latest.sender_id===userId?say('Tú: ','You: '):'')+latest.body:say('Sin mensajes','No messages')}</Text></View>
 <View style={{alignItems:'flex-end',gap:6}}>{latest?.created_at&&<Text style={{color:COLORS.muted,fontSize:11}}>{new Date(latest.created_at).toLocaleTimeString(say('es-US','en-US'),{hour:'numeric',minute:'2-digit'})}</Text>}{unread>0&&<View style={{backgroundColor:COLORS.green,borderRadius:12,minWidth:22,padding:4}}><Text style={{color:'#111',textAlign:'center',fontWeight:'700',fontSize:11}}>{unread>99?'99+':unread}</Text></View>}<Text style={{color:COLORS.green,fontSize:22}}>›</Text></View>
 </TouchableOpacity>;
}
function OwnListings({user,status,say,onSelect}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  const [rows,setRows]=useState(null);
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    let active=true;
    async function load() {
      const {data,error}=await supabase.from('listings').select('*')
        .eq('seller_id',user.id).eq('status',status).order('created_at',{ascending:false});
      if(error) throw error;
      if(active) setRows(data || []);
    }
    load().catch(failure=>{if(active) setError(failure.message);});
    return ()=>{active=false;};
  },[user.id,status,attempt]);
  if(error) return <TouchableOpacity accessibilityRole="button" onPress={()=>{setError('');setAttempt(value=>value+1);}}>
    <Text style={styles.bodyText}>{error} · {say('Reintentar','Retry')}</Text>
  </TouchableOpacity>;
  if(!rows) return <Text style={styles.bodyText}>{say('Cargando…','Loading…')}</Text>;
  if(!rows.length) return <Text style={styles.bodyText}>{say('Sin publicaciones','No listings')}</Text>;
  return <View>{rows.map(item=><TouchableOpacity key={item.id} accessibilityRole="button"
    style={[styles.profileBox,{flexDirection:'row',alignItems:'center',justifyContent:'flex-start',gap:14,padding:12}]}
    onPress={()=>onSelect(item)}>
    <ProductPhoto uri={item.image_urls?.[0]||item.image} style={{width:76,height:76,borderRadius:10,backgroundColor:COLORS.bg}}
      label={say('Sin fotografía','No photo')}/>
    <View style={{flex:1}}>
      <Text numberOfLines={2} style={{color:COLORS.navy,fontWeight:'700',fontSize:16}}>{item.title}</Text>
      <Text style={{color:COLORS.green,fontWeight:'700',fontSize:17,marginTop:4}}>{money(item.price)}</Text>
      <Text style={{color:COLORS.muted,fontSize:12,marginTop:4}}>{say('Ver publicación','View listing')}</Text>
    </View>
    <Text style={{color:COLORS.muted,fontSize:24}}>›</Text>
  </TouchableOpacity>)}</View>;
}
function ProductPhoto({uri,style,resizeMode='cover',label}) {
  const { COLORS, styles } = useContext(AppThemeContext); const [failed,setFailed]=useState(false); useEffect(()=>setFailed(false),[uri]); return uri && !failed ? <Image source={{uri}} style={style} resizeMode={resizeMode} onError={()=>setFailed(true)}/> : <View style={[style,{alignItems:'center',justifyContent:'center'}]}><Ionicons name="image-outline" size={32} color={COLORS.green}/><Text style={{color:COLORS.muted,fontSize:11,marginTop:6}}>{label}</Text></View>; }
function Tab({icon,label,active,onPress}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  return <TouchableOpacity style={styles.tab} onPress={onPress}><Ionicons name={icon} size={21} color={active ? COLORS.green : COLORS.muted}/><Text style={[styles.tabLabel,active&&{color:COLORS.green}]}>{label}</Text></TouchableOpacity>;
}
function Field({label,value,onChangeText,placeholder,multiline,keyboardType,secureTextEntry,goldOutline,editable}) {
  const { COLORS, styles } = useContext(AppThemeContext);
  return <View style={{marginTop:14}}><Text style={styles.fieldLabel}>{label}</Text><TextInput value={value} editable={editable} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={COLORS.muted} multiline={multiline} keyboardType={keyboardType} secureTextEntry={secureTextEntry} style={[styles.fieldInput,goldOutline&&{borderColor:COLORS.green,borderWidth:1.5},multiline&&{height:95,textAlignVertical:'top'}]}/></View>;
}

const createStyles = COLORS => StyleSheet.create({
  safe:{flex:1,backgroundColor:COLORS.bg}, header:{paddingHorizontal:12,paddingTop:8,paddingBottom:13,backgroundColor:COLORS.white,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:COLORS.line},
  themeToggle:{width:44,height:44,alignItems:'center',justifyContent:'center'},
  brand:{fontSize:23,fontWeight:'900',letterSpacing:-1,color:COLORS.navy},tagline:{fontSize:11,color:COLORS.muted,marginTop:1},langPill:{borderWidth:1,borderColor:COLORS.line,borderRadius:20,paddingHorizontal:11,paddingVertical:6},langText:{fontWeight:'800',fontSize:11,color:COLORS.navy},avatar:{width:36,height:36,borderRadius:5,backgroundColor:'#303030',alignItems:'center',justifyContent:'center'},
  page:{padding:16,paddingBottom:26},heroTitle:{fontSize:25,fontWeight:'900',color:COLORS.navy,marginTop:6},heroSub:{fontSize:13,color:COLORS.muted,marginTop:5,marginBottom:15},searchBox:{height:48,borderRadius:13,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'center',paddingHorizontal:13,gap:9},searchInput:{flex:1,fontSize:14,color:COLORS.navy},
  categoryGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12,marginVertical:14},
  categoryStrip:{marginVertical:8},
  categoryFilter:{borderColor:COLORS.green,borderWidth:1,alignItems:'center',justifyContent:'center',padding:8},
  categoryGridItem:{width:'48%',marginRight:0,minHeight:72},
  categoryStripItem:{marginRight:8,minHeight:44},
  categoryPhoto:{width:32,height:32,borderRadius:6,marginBottom:2},
  categoryGridPhoto:{width:48,height:48,marginBottom:4},
  categoryGlyph:{fontSize:16,color:COLORS.green,marginBottom:2},
  categoryGridGlyph:{fontSize:24,marginBottom:4},
  categoryFilterText:{textAlign:'center'},
  categoryCredits:{gap:12,paddingVertical:12},
  categoryCredit:{gap:6,paddingBottom:8,borderBottomWidth:1,borderColor:COLORS.line},
  categories:{marginTop:14,marginBottom:8,flexGrow:0},categoryPill:{paddingHorizontal:14,paddingVertical:9,borderRadius:22,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,marginRight:7},categoryActive:{backgroundColor:COLORS.green,borderColor:COLORS.green},categoryText:{fontSize:12,fontWeight:'700',color:COLORS.muted},categoryTextActive:{color:COLORS.onAccent},
  sectionRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:15,marginBottom:12},sectionTitle:{fontSize:19,fontWeight:'900',color:COLORS.navy},count:{fontSize:12,color:COLORS.muted},grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'},gridItem:{width:'48.5%',marginBottom:12},card:{backgroundColor:COLORS.white,borderRadius:14,overflow:'hidden',borderWidth:1,borderColor:COLORS.line},productImage:{width:'100%',aspectRatio:1.15,backgroundColor:COLORS.white,borderTopLeftRadius:14,borderTopRightRadius:14},heart:{position:'absolute',right:8,top:8,width:31,height:31,borderRadius:16,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center'},cardInfo:{padding:10},price:{fontSize:17,fontWeight:'900',color:COLORS.navy},productTitle:{fontSize:12,fontWeight:'700',color:COLORS.navy,marginTop:4,minHeight:32},location:{fontSize:10,color:COLORS.muted,marginTop:7},empty:{textAlign:'center',color:COLORS.muted,padding:30},
  adPlaceholder:{marginTop:15,padding:13,borderRadius:12,borderWidth:1,borderStyle:'dashed',borderColor:COLORS.line,backgroundColor:COLORS.white},adLabel:{fontSize:9,color:COLORS.muted,fontWeight:'800',letterSpacing:1},adText:{fontSize:12,color:COLORS.muted,marginTop:5},
  tabBar:{height:66,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'center',justifyContent:'space-around',paddingBottom:5},tab:{alignItems:'center',justifyContent:'center',minWidth:55,gap:3},tabLabel:{fontSize:9,color:COLORS.muted,fontWeight:'700'},sellButton:{width:48,height:48,borderRadius:16,backgroundColor:COLORS.green,alignItems:'center',justifyContent:'center',marginTop:0,alignSelf:'center',elevation:2},
  profileMenu:{borderWidth:1,borderColor:COLORS.green,borderRadius:16,overflow:'hidden',marginBottom:14,backgroundColor:COLORS.light?COLORS.white:'#101010'},
  profileMenuHeading:{backgroundColor:COLORS.light?'#E8F2EC':'#352b12',color:COLORS.green,fontSize:18,fontWeight:'900',padding:12},
  profileMenuRow:{flexDirection:'row',alignItems:'center',minHeight:48,padding:13,borderTopWidth:1,borderColor:COLORS.line,gap:12},
  profileMenuIcon:{color:COLORS.green,fontSize:23,width:30,textAlign:'center'},
  profileMenuLabel:{color:COLORS.navy,fontSize:16,fontWeight:'800'},
  locationPanel:{marginVertical:12,padding:12,borderWidth:1,borderColor:COLORS.line,borderRadius:14,backgroundColor:COLORS.white},
  locationRow:{flexDirection:'row',alignItems:'center',gap:8},
  zipInput:{flex:1,minWidth:74,marginBottom:8},
  locationButton:{marginTop:0,marginBottom:8,minHeight:44,paddingVertical:10,paddingHorizontal:14},
  distanceOptions:{flexDirection:'row',flexWrap:'wrap',gap:6},
  distancePill:{marginRight:0,marginBottom:0,minWidth:44,minHeight:44,paddingHorizontal:8,justifyContent:'center',alignItems:'center'},
  clearLocation:{padding:8,minHeight:44,justifyContent:'center'},
  modalSafe:{flex:1,backgroundColor:COLORS.bg},detailImage:{width:'100%',height:280,backgroundColor:COLORS.white},detailContent:{padding:20},closeButton:{position:'absolute',right:18,top:-265,width:38,height:38,borderRadius:19,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center'},detailPrice:{fontSize:27,fontWeight:'900',color:COLORS.navy},detailTitle:{fontSize:20,fontWeight:'800',color:COLORS.navy,marginTop:4},meetup:{flexDirection:'row',gap:12,alignItems:'center',padding:14,backgroundColor:COLORS.light?'#E8F2EC':'#28251A',borderRadius:13,marginVertical:18},meetTitle:{fontWeight:'800',color:COLORS.navy},muted:{fontSize:12,color:COLORS.muted,marginTop:4},primaryButton:{backgroundColor: COLORS.accent,borderRadius:12,padding:15,alignItems:'center',marginTop:18},primaryText:{color: COLORS.accentInk,fontWeight:'900',fontSize:14},reportButton:{padding:14,alignItems:'center'},reportText:{color:'#B42318',fontWeight:'700'},bodyText:{fontSize:13,color:COLORS.navy,lineHeight:20,marginTop:8},formPage:{padding:20,paddingBottom:40},back:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:22},fieldLabel:{fontSize:12,fontWeight:'800',color:COLORS.navy,marginBottom:7},fieldInput:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:11,paddingHorizontal:12,paddingVertical:12,fontSize:14,color:COLORS.navy},formCategories:{flexDirection:'row',flexWrap:'wrap',marginTop:4},smallNote:{fontSize:10,color:COLORS.muted,lineHeight:15,marginTop:13},profileBox:{backgroundColor:COLORS.white,borderRadius:16,padding:22,alignItems:'center',marginVertical:14,borderWidth:1,borderColor:COLORS.line},bigAvatar:{width:65,height:65,borderRadius:33,backgroundColor:'#303030',alignItems:'center',justifyContent:'center'},profileName:{fontSize:16,fontWeight:'900',color:COLORS.navy,marginTop:10},overlay:{flex:1,backgroundColor:'rgba(15,23,42,.48)',justifyContent:'center',padding:18},authCard:{backgroundColor:COLORS.white,borderRadius:20,padding:20},closeAuth:{alignSelf:'flex-end'},secondaryButton:{padding:14,alignItems:'center',marginTop:8},secondaryText:{fontWeight:'800',color:COLORS.navy}
});

let showAppAlert=null;
const Alert={alert:(title,message,buttons,options)=>showAppAlert?showAppAlert({title,message,buttons,options}):NativeAlert.alert(title,message,buttons,options)};
function ThemeProvider({children}) {
  const [dialog,setDialog]=useState(null);
  useEffect(()=>{showAppAlert=setDialog;return()=>{showAppAlert=null;};},[]);
  const [themeId, setThemeId] = useState(null);
  const [sceneryAccent, setSceneryAccent] = useState(null);
  const pendingSave = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY).catch(() => null).then(value => {
      if (active) setThemeId(current => current ?? value ?? LIGHT_THEME);
    });
    return () => { active = false; };
  }, []);
  const colors = useMemo(() => {
    const id = themeId ?? LIGHT_THEME;
    const palette = id===LIGHT_THEME?LIGHT_COLORS:countryColors(id)||themes.find(theme => theme.id===id)?.colors||DEFAULT_COLORS;
    const accent = sceneryAccent;
    return {...palette, accent: accent || palette.green, onAccent: palette.light?'#FFFFFF':'#121212',
      accentInk: accent ? accentText(accent) : palette.light?'#FFFFFF':'#121212'};
  }, [themeId, sceneryAccent]);
  const context = useMemo(() => ({
    themeId,
    setSceneryAccent,
    COLORS: colors,
    styles: createStyles(colors),
    chooseTheme(id) {
      const save = pendingSave.current.then(async () => {
        await AsyncStorage.setItem(THEME_STORAGE_KEY, id);
        setThemeId(id);
        return true;
      }).catch(() => false);
      pendingSave.current = save;
      return save;
    },
  }), [colors, themeId]);
  return <AppThemeContext.Provider value={context}>{children}<Modal visible={!!dialog} transparent animationType="fade" onRequestClose={()=>{if(dialog?.options?.cancelable){setDialog(null);dialog.options.onDismiss?.();}}}><View style={{flex:1,backgroundColor:'#000B',justifyContent:'center',padding:24}}><View accessibilityViewIsModal style={{backgroundColor:colors.white,borderColor:colors.green,borderWidth:2,borderRadius:24,padding:22,gap:12}}><Text style={{color:colors.green,fontSize:24,fontWeight:'800'}}>◇ {dialog?.title}</Text>{!!dialog?.message&&<ScrollView style={{maxHeight:260}}><Text style={{color:colors.navy,fontSize:16}}>{dialog.message}</Text></ScrollView>}{(dialog?.buttons?.length?dialog.buttons:[{text:'OK'}]).map((b,i)=><TouchableOpacity key={i} onPress={()=>{setDialog(null);b.onPress?.();}} style={{padding:14,borderRadius:16,borderWidth:1,borderColor:colors.green,backgroundColor:b.style==='cancel'?colors.bg:colors.white}}><Text style={{color:b.style==='destructive'?(colors.light?'#B42318':'#FF7777'):colors.navy,textAlign:'center',fontWeight:'700'}}>{b.text}</Text></TouchableOpacity>)}</View></View></Modal></AppThemeContext.Provider>;
}

function MarketplaceOrders({user,say}) {
  const {styles}=useContext(AppThemeContext);
  const [orders,setOrders]=useState(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    const refresh=async()=>{
      const result=await supabase.from('marketplace_orders')
        .select('id,listing_id,buyer_id,seller_id,title,amount_cents,status,created_at')
        .order('created_at',{ascending:false});
      if(!active)return;
      setError(result.error?.message||'');
      if(!result.error)setOrders(result.data);
    };
    refresh();
    const subscription=AppState.addEventListener('change',state=>{if(state==='active')refresh();});
    return ()=>{active=false;subscription.remove();};
  },[user.id]);
  if(error)return <Text style={styles.muted}>{error}</Text>;
  if(!orders)return <Text style={styles.muted}>{say('Cargando…','Loading…')}</Text>;
  if(!orders.length)return <Text style={styles.muted}>{say('Sin pedidos','No orders yet')}</Text>;
  const labels={pending:say('Pendiente de pago','Awaiting payment'),paid:say('Pagado','Paid'),
    expired:say('Vencido','Expired'),refunded:say('Reembolsado','Refunded')};
  return orders.map(order=><View key={order.id} style={styles.profileBox}>
    <Text style={styles.sectionTitle}>{order.title}</Text>
    <Text style={styles.bodyText}>{(order.amount_cents/100).toFixed(2)} USD · {labels[order.status]}</Text>
    <Text style={styles.muted}>{order.buyer_id===user.id?say('Compra','Purchase'):say('Venta','Sale')}</Text>
  </View>);
}
