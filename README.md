# MercadoUSA — starter app

A bilingual (Spanish/English) Expo + React Native starter for a U.S.-wide, in-person second-hand marketplace.

## Included in this starter
- Mobile UI for Android and iOS
- Spanish/English language switch
- Home feed, search, category filters, favorites
- Listing detail and in-person meetup guidance
- Create-listing form (demo/local state)
- Sign-in/sign-up wiring for Supabase Auth
- Initial Supabase SQL schema for profiles, listings, favorites, conversations, messages, and reports
- Ad placement placeholder (not yet connected to an ad network)

## Important status
This is a runnable MVP starter, not a published production app. Demo listings use sample photos. Real photo upload, persistent listing feed, realtime chat, moderation/admin dashboard, push notifications, geolocation, and AdMob must be completed and tested before launch.

## Run the app
1. Install Node.js LTS and Git.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and add your Supabase project URL and anon key.
4. Start: `npx expo start`
5. Scan the QR code with Expo Go, or run on an Android/iOS simulator.

## Connect Supabase
1. Create a project at https://supabase.com.
2. In the Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy the Project URL and anon/public key into `.env`.
4. Enable Email auth in Supabase Authentication settings.
5. Create a public Storage bucket named `listing-photos`; add secure upload policies before enabling photo uploads.

Never put a Supabase service-role key in the mobile app. Use only the anon/publishable key with Row Level Security enabled.

## Monetization
The UI includes an ad placeholder only. To earn ad revenue, register the app with Google AdMob, configure platform app IDs and ad unit IDs, and integrate the supported Expo/React Native ads package using a development build. Follow Google and Apple ad/privacy policies. Do not show ads in sensitive flows or disguise ads as listings.

## Before public launch
- Add real listing image picker and upload flow.
- Load listings from Supabase and implement pagination/search.
- Implement realtime conversations and message moderation/reporting.
- Add profile creation, reviews, blocking, and admin moderation tools.
- Add location permissions and approximate-location controls; never expose home addresses.
- Add content rules, prohibited-item policy, age-appropriate safeguards, privacy policy, terms, and account deletion.
- Add crash analytics, backups, rate limiting, spam prevention, and security review.
- Configure app icons, splash screen, store metadata, privacy disclosures, and test builds.
- Confirm legal requirements for marketplace operators and advertising in target states.

## Brand direction
Name: MercadoUSA
Tagline: Compra local. Vende fácil. / Shop local. Sell easy.
Palette: deep navy `#172B4D`, marketplace green `#16A36A`, soft background `#F7F8FA`.
Business model: free listings and no in-app checkout; potential third-party ads and optional promoted listings later.

## Android 1.1.8

La compilación firmada usa el perfil EAS `preview` y el secreto existente
`EXPO_TOKEN`. El flujo comprueba paquete, versión y certificado contra la APK
1.1.7 antes de publicar. Las pruebas locales se ejecutan con `npm test`
en Node.js 22.

- **Avisos de mensajes.** La campana usa la bandeja por cuenta. Android puede
  emitir sonido y vibración con los permisos y ajustes del usuario. Los avisos
  locales se emiten mientras la app está abierta. Para recibir push con la app
  cerrada, registra `com.tumarca.mercadousa` en Firebase, guarda el
  `google-services.json` codificado en Base64 como secreto de Actions
  `GOOGLE_SERVICES_JSON_BASE64` y configura la credencial FCM v1 en el proyecto
  Expo existente. En Expo habilita la seguridad del servicio push y guarda el
  token de acceso de Expo en Supabase Vault como
  `mercadousa_expo_push_access_token`. Aplica la migración de esta versión y
  comprueba el envío con dos cuentas en un dispositivo. Los avisos en Android
  muestran un texto genérico y abren la conversación tras comprobar acceso.
- **SMS.** El flujo queda desactivado en la compilación de release. Para
  probarlo en una compilación posterior, configura primero el proveedor real
  en Supabase Auth, habilita la confirmación por teléfono y compila con
  `MERCADOUSA_SMS_ENABLED=true`. Las cuentas por correo conservan su acceso.
- **Destacados.** La oferta se muestra al propietario. La app lee el vencimiento
  protegido `featured_until` y prioriza las publicaciones activas. Cualquier
  futura integración de cobro tendrá que verificar un pago real de 199
  centavos USD en el servidor antes de activar los siete días. Esta versión
  no crea pagos.
- **Fotografías.** El carrusel de Inicio incluye diez imágenes de Wikimedia
  Commons. Cada imagen muestra su autor, origen y licencia al abrirla.
