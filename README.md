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

## MercadoUSA 1.3.0

La actualización sale de `mercadousa-1.2.0`. Android conserva
`com.tumarca.mercadousa` y el proyecto EAS existente. El flujo
`android-apk-local.yml` comprueba el certificado contra las APK 1.1.8 y 1.2.2,
y comprueba que la nueva APK lleve el código 13. La migración añade tablas,
políticas y columnas a la base existente. Las conversaciones anteriores siguen
usando el mismo campo de texto.

### Activación de pagos

En Stripe, configura un precio recurrente en USD para cada plan y guarda el ID
en Supabase Secrets con el nombre correspondiente. Aplica primero la migración
incluida y despliega la Edge Function `marketplace-payments`.

| Plan | Precio | Secreto |
| --- | --- | --- |
| Premium mensual | USD 2.99 | `STRIPE_PREMIUM_MONTHLY_PRICE` |
| Premium anual | USD 9.99 | `STRIPE_PREMIUM_ANNUAL_PRICE` |
| Profesional mensual | USD 4.99 | `STRIPE_PROFESSIONAL_PRICE` |

Configura `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` y una página HTTPS en
`STRIPE_RETURN_URL`. Activa Stripe Customer Portal para que los clientes puedan
administrar o cancelar sus suscripciones. Apunta el webhook a
`/functions/v1/marketplace-payments` en el proyecto Supabase y suscríbelo a
`customer.subscription.created`, `customer.subscription.updated`,
`customer.subscription.deleted`, `checkout.session.completed`,
`checkout.session.expired` y `charge.refunded`. Las compras de productos
requieren Stripe Connect. Registra la cuenta Connect verificada de cada
vendedor en `marketplace_seller_payments` desde el servidor. Si una
reserva quedó pendiente sin sesión por un fallo de Stripe, comprueba primero
en Stripe que no exista un Checkout abierto o cobrado antes de liberarla.

Verifica una compra, una renovación, una cancelación y un reembolso en Stripe
Test Mode con dos cuentas de prueba antes de activar las claves reales. Esta
integración usa Stripe Checkout para la APK distribuida directamente. Una
publicación en Google Play requiere revisar la política de facturación
aplicable a las suscripciones digitales.

### Premium permanente del propietario

Un administrador de Supabase debe confirmar la identidad y el UUID del
propietario en Authentication. Desde SQL Editor, usa el UUID confirmado en la
siguiente consulta. Solo puede existir un registro con el identificador
`verified-owner`. Los clientes autenticados tienen permiso de lectura sobre
sus propios beneficios.

```sql
insert into public.marketplace_memberships (source_id, user_id, benefit)
select 'verified-owner', id, 'premium' from auth.users
where id = '<UUID verificado>'::uuid and email_confirmed_at is not null;
```

### Traducciones

Los 50 paquetes Premium se incluyen en la APK y se pueden seleccionar en
Ajustes. Son traducciones automáticas del catálogo de interfaz. El contenido
que escriben los usuarios se muestra en su idioma original.

## Fotografías de MercadoUSA 1.3.8

- [Paisajes de México](src/data/mexicoPhotos.json). Los archivos en `assets/mexico`
  se redimensionaron. El catálogo identifica la foto recortada. La aplicación
  puede recortar la vista previa.
- [Fotografías de categorías](src/data/categoryPhotoCredits.json). Los archivos
  en `assets/categories` se recortaron y redimensionaron a 144 × 144 píxeles.

Cada entrada incluye el título, autor, enlace a la fuente y licencia aplicable
a la fotografía. Las atribuciones también se pueden consultar en la aplicación.
