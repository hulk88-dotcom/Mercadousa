import { listingIdPattern, publicListingUrl } from '../src/lib/publicListings.mjs';
import { publicAvatars, brandLogo, legacyAvatarArt } from './assets.generated.mjs';

const backend = 'https://itglmzknizotwwmqiyyn.supabase.co';
const apkRelease = 'https://github.com/hulk88-dotcom/Mercadousa/releases/download/';
const packageName = 'com.tumarca.mercadousa';
const fingerprint = '73:01:2E:FE:E1:DE:24:D6:C1:65:8C:0A:E0:9F:00:08:EC:DB:C0:00:9D:7D:DF:30:60:E1:F6:21:F4:2F:87:98';
const htmlHeaders = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'content-security-policy': "default-src 'none'; img-src 'self' " + backend + "; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
};

const copy = {
  es: {
    free: 'Gratis', unavailable: 'Esta publicación ya no está disponible',
    retry: 'No pudimos cargar la publicación. Inténtalo de nuevo.',
    browse: 'Abre un enlace compartido para ver una publicación de MercadoUSA.',
    photos: 'Fotos del producto', photo: 'Foto', location: 'Ubicación',
    description: 'Descripción', noDescription: 'Sin descripción',
    seller: 'Vendedor', member: 'Miembro de MercadoUSA', noReviews: 'Aún sin valoraciones',
    reviews: 'valoraciones', open: 'Abrir MercadoUSA', download: 'Descargar para Android',
    iphone: 'Descargar para iPhone', alternate: 'English', close: 'Cerrar foto', original: 'Ver foto original',
  },
  en: {
    free: 'Free', unavailable: 'This listing is no longer available',
    retry: 'We couldn’t load the listing. Please try again.',
    browse: 'Open a shared link to see a MercadoUSA listing.',
    photos: 'Product photos', photo: 'Photo', location: 'Location',
    description: 'Description', noDescription: 'No description',
    seller: 'Seller', member: 'MercadoUSA member', noReviews: 'No ratings yet',
    reviews: 'ratings', open: 'Open MercadoUSA', download: 'Download for Android',
    iphone: 'Download for iPhone', alternate: 'Español', close: 'Close photo', original: 'View original photo',
  },
};

const css = `
:root{color-scheme:dark;--bg:#121212;--surface:#202020;--ink:#f5f5f5;--muted:#b9b9b9;--accent:#d4af37;--edge:#383838;--button:#d4af37;--on-button:#161616}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
header{border-bottom:1px solid var(--edge)}
.top,main{max-width:72rem;margin:auto;padding:clamp(1rem,4vw,2rem)}
.top,.brand,.actions,.seller{display:flex;align-items:center;gap:.75rem}
.top{flex-wrap:wrap;justify-content:space-between;padding-block:.8rem}
.brand{color:var(--ink);text-decoration:none;font-size:1.25rem;font-weight:850;letter-spacing:-.04em}
.brand span span,.price{color:var(--accent)}
.brand img,.avatar{border-radius:24%;width:2.6rem;height:2.6rem;object-fit:cover}
a{color:var(--accent)}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
article{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(1.25rem,4vw,3rem)}
@media(min-width:50rem){article{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:start}}
h1,h2,p{margin:0}
h1{font-size:clamp(1.8rem,4vw,2.8rem);line-height:1.12;letter-spacing:-.035em;margin:.35rem 0 .55rem}
h2{font-size:1.05rem;margin:0 0 .35rem}
.price{font-size:1.6rem;font-weight:800}
.location,.rating,.seller-label{color:var(--muted)}
.gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem}
.gallery .thumbnail{display:block;overflow:hidden;border:1px solid var(--edge);border-radius:1rem;background:var(--surface)}
.gallery img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.gallery .thumbnail:first-child{grid-column:1/-1}
.gallery .thumbnail:first-child img{aspect-ratio:4/3;object-fit:contain}
.photo-view{display:none}
.photo-view:target{position:fixed;z-index:1;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:.75rem;padding:1rem;background:var(--bg)}
.photo-controls{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem}
.photo-view img{display:block;width:100%;height:100%;min-height:0;object-fit:contain}
.empty-photo{background:var(--surface);border-radius:1rem;padding:2rem}
.details>section{padding-block:1rem;border-top:1px solid var(--edge)}
.description{white-space:pre-wrap}
.actions{flex-wrap:wrap;margin:1.15rem 0}
.button{display:inline-flex;align-items:center;min-height:44px;border:1px solid var(--accent);padding:.55rem .85rem;border-radius:.7rem;font-weight:700;text-decoration:none}
.primary{background:var(--button);color:var(--on-button)}
.avatar{width:3rem;height:3rem;border-radius:50%;flex-shrink:0}
.placeholder{display:grid;place-items:center;background:var(--surface);color:var(--accent);font-weight:750}
.badge{display:inline-block;border:1px solid var(--accent);color:var(--accent);border-radius:1rem;padding:.05rem .5rem;margin-inline-start:.35rem;font-size:.85rem}
.notice{max-width:40rem;margin:2rem auto}
`;

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function publicPhoto(value) {
  if (typeof value !== 'string' || !value.startsWith(backend + '/storage/v1/object/public/Listing-photos/')) return '';
  try {
    const url = new URL(value);
    return url.pathname.startsWith('/storage/v1/object/public/Listing-photos/') && !url.search && !url.hash
      ? url.href : '';
  } catch {
    return '';
  }
}

function imageLinks(images, title, words) {
  if (!images.length) return `<p class="empty-photo">${words === copy.es ? 'Sin fotografías' : 'No photos'}</p>`;
  const thumbnails = [];
  const views = [];
  for (const [index, photo] of images.entries()) {
    const label = escape(words.photo + ' ' + (index + 1) + ' · ' + title);
    const source = escape(photo);
    const target = 'photo-' + (index + 1);
    thumbnails.push(`<a class="thumbnail" id="thumb-${target}" href="#${target}"><img src="${source}" alt="${label}"${index ? ' loading="lazy"' : ' fetchpriority="high"'}></a>`);
    views.push(`<section class="photo-view" id="${target}" aria-label="${label}">
      <div class="photo-controls"><a class="button" href="#thumb-${target}">${words.close}</a>
        <a class="button" href="${source}">${words.original}</a></div>
      <img src="${source}" alt="${label}" loading="lazy">
    </section>`);
  }
  return `<div><div class="gallery" aria-label="${words.photos}">${thumbnails.join('')}</div>${views.join('')}</div>`;
}

function productPage(item, words, language, request, id, env) {
  const locale = language === 'es' ? 'es-US' : 'en-US';
  const price = Number(item.price) === 0 ? words.free : new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'USD',
  }).format(item.price);
  const photos = (item.photos || []).map(publicPhoto).filter(Boolean);
  const seller = item.seller_name || words.member;
  const preset = item.avatar_preset;
  const avatar = publicPhoto(item.avatar_url) ||
    ((Object.hasOwn(publicAvatars, preset) || Object.hasOwn(legacyAvatarArt, preset)) ? '/avatar/' + encodeURIComponent(preset) : '');
  const avatarMarkup = avatar ? `<img class="avatar" src="${escape(avatar)}" alt="">`
    : `<span class="avatar placeholder" aria-hidden="true">${escape(Array.from(seller.trim())[0] || 'M')}</span>`;
  const rating = item.rating_count ? `★ ${new Intl.NumberFormat(locale, {maximumFractionDigits: 1}).format(item.rating_average)} / 5 · ${item.rating_count} ${words.reviews}` : words.noReviews;
  const location = [item.city, item.state].filter(Boolean).join(', ');
  const agent = request.headers.get('user-agent') || '';
  const ios = /iPhone|iPad|iPod|Macintosh.*Mobile/i.test(agent);
  const android = /Android/i.test(agent);
  // A user-initiated Chrome intent preserves the current HTTPS listing as its fallback.
  // Embedded browsers may reject intent URLs, so their listing stays fully usable over HTTPS.
  const chromeAndroid = android && /Chrome\//i.test(agent) &&
    !/; wv\b|Version\/|FBAN|FBAV|FB_IAB|Messenger|WhatsApp/i.test(agent);
  const listing = publicListingUrl(id) + '?lang=' + language;
  const intent = listing.replace(/^https:/, 'intent:') +
    '#Intent;scheme=https;package=' + packageName + ';S.browser_fallback_url=' +
    encodeURIComponent(listing) + ';end';
  const open = chromeAndroid ? `<a class="button primary" href="${escape(intent)}">${words.open}</a>` : '';
  const iosStoreId = /^[0-9]+$/.test(env.IOS_APP_STORE_ID || '') ? env.IOS_APP_STORE_ID : null;
  const download = android ? `<a class="button" href="/download/android">${words.download}</a>`
    : ios && iosStoreId ? `<a class="button" href="https://apps.apple.com/us/app/id${iosStoreId}">${words.iphone}</a>` : '';
  return {
    title: item.title + ' · ' + price,
    description: [price, location, (item.description || '').trim().slice(0, 140)].filter(Boolean).join(' · '),
    image: photos[0],
    body: `<article>
      ${imageLinks(photos, item.title, words)}
      <div class="details">
        <p class="price">${escape(price)}</p><h1>${escape(item.title)}</h1>
        <p class="location">${escape(location)}</p>
        ${open || download ? `<div class="actions">${open}${download}</div>` : ''}
        <section><h2>${words.description}</h2><p class="description">${escape(item.description || words.noDescription)}</p></section>
        <section class="seller">${avatarMarkup}<div>
          <p class="seller-label">${words.seller}</p>
          <h2>${escape(seller)}${item.premium ? '<span class="badge">Premium</span>' : ''}</h2>
          <p class="rating">${escape(rating)}</p>
        </div></section>
      </div>
    </article>`,
  };
}

function html(request, page, language, words, status, canonical) {
  const pathname = new URL(request.url).pathname;
  const link = pathname.startsWith('/listing/') ? pathname : '/';
  const title = page.title === 'MercadoUSA' ? page.title : page.title + ' | MercadoUSA';
  const metadata = canonical ? `
    <link rel="canonical" href="${escape(canonical)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="MercadoUSA">
    <meta property="og:locale" content="${language === 'es' ? 'es_US' : 'en_US'}">
    <meta property="og:url" content="${escape(canonical)}">
    <meta property="og:title" content="${escape(page.title)}">
    <meta property="og:description" content="${escape(page.description)}">
    <meta name="twitter:card" content="${page.image ? 'summary_large_image' : 'summary'}">
    ${page.image ? `<meta property="og:image" content="${escape(page.image)}"><meta property="og:image:alt" content="${escape(page.title)}">` : ''}`
    : '<meta name="robots" content="noindex">';
  const document = `<!doctype html>
<html lang="${language}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escape(page.description)}">
<title>${escape(title)}</title><link rel="icon" href="/logo.jpg">${metadata}<style>${css}</style></head>
<body><header><nav class="top">
<a class="brand" href="/?lang=${language}"><img src="/logo.jpg" alt=""><span>Mercado<span>USA</span></span></a>
<a href="${escape(link)}?lang=${language === 'es' ? 'en' : 'es'}" lang="${language === 'es' ? 'en' : 'es'}">${words.alternate}</a>
</nav></header><main>${page.body}</main></body></html>`;
  return new Response(request.method === 'HEAD' ? null : document, {status, headers: htmlHeaders});
}

function notice(request, language, words, message, status) {
  return html(request, {
    title: status === 200 ? 'MercadoUSA' : message,
    description: message,
    body: status === 200 ? `<div class="notice"><h1>MercadoUSA</h1><p>${escape(message)}</p></div>`
      : `<div class="notice"><h1>${escape(message)}</h1></div>`,
  }, language, words, status);
}

function json(request, content) {
  return new Response(request.method === 'HEAD' ? null : JSON.stringify(content), {
    headers: {'content-type': 'application/json', 'cache-control': 'public, max-age=300'},
  });
}

function jpeg(request, base64) {
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(base64), character => character.charCodeAt(0)), {
    headers: {'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff'},
  });
}

async function downloadAndroidRelease(request) {
  const filename = 'MercadoUSA-1.3.14.apk';
  const upstreamHeaders = new Headers();
  for (const name of ['range', 'if-range']) {
    const value = request.headers.get(name);
    if (value) upstreamHeaders.set(name, value);
  }

  try {
    const apk = await fetch(apkRelease + 'v1.3.14/' + filename, {
      method: request.method, headers: upstreamHeaders,
    });
    if (!apk.ok && apk.status !== 416) throw new Error('APK download unavailable');
    const headers = new Headers({
      'content-type': 'application/vnd.android.package-archive',
      'content-disposition': 'attachment; filename="' + filename + '"',
      'cache-control': apk.ok ? 'public, max-age=86400, immutable' : 'no-store',
      'x-content-type-options': 'nosniff',
    });
    for (const name of ['accept-ranges', 'content-range', 'etag', 'last-modified']) {
      const value = apk.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(request.method === 'HEAD' ? null : apk.body, {status: apk.status, headers});
  } catch {
    return new Response('MercadoUSA 1.3.14 is temporarily unavailable.', {
      status: 502, headers: {'cache-control': 'no-store'},
    });
  }
}

async function downloadAndroid() {
  let version = '1.3.10';
  try {
    const response = await fetch('https://api.github.com/repos/hulk88-dotcom/Mercadousa/releases/latest', {
      headers: {'user-agent': 'MercadoUSA'}, signal: AbortSignal.timeout(2500),
    });
    if (response.ok) {
      const release = await response.json();
      const latest = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
      if (latest && release.assets?.some(asset => asset.name === `MercadoUSA-${latest}.apk`)) version = latest;
    }
  } catch {
    // The previous signed version remains available during GitHub outages.
  }
  return new Response(null, {status: 302, headers: {
    location: `${apkRelease}v${version}/MercadoUSA-${version}.apk`, 'cache-control': 'no-store',
  }});
}

export default {
  async fetch(request, env = {}) {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, {status: 405, headers: {allow: 'GET, HEAD'}});
    const url = new URL(request.url);
    const language = url.searchParams.get('lang') === 'en' ? 'en' : 'es';
    const words = copy[language];
    if (url.pathname === '/.well-known/assetlinks.json') {
      return json(request, [{
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {namespace: 'android_app', package_name: packageName, sha256_cert_fingerprints: [fingerprint]},
      }]);
    }
    if (url.pathname === '/.well-known/apple-app-site-association' || url.pathname === '/apple-app-site-association') {
      const team = env.IOS_TEAM_ID;
      return /^[A-Z0-9]{10}$/.test(team || '')
        ? json(request, {applinks: {apps: [], details: [{appID: team + '.' + packageName, paths: ['/listing/*']}]}})
        : new Response(null, {status: 404, headers: {'cache-control': 'no-store'}});
    }
    if (url.pathname === '/logo.jpg') return jpeg(request, brandLogo);
    const preset = url.pathname.slice('/avatar/'.length);
    if (url.pathname.startsWith('/avatar/')) {
      if (Object.hasOwn(publicAvatars, preset)) return jpeg(request, publicAvatars[preset]);
      if (Object.hasOwn(legacyAvatarArt, preset)) return new Response(request.method === 'HEAD' ? null : legacyAvatarArt[preset], {
        headers: {'content-type': 'image/svg+xml', 'content-security-policy': "default-src 'none'; sandbox"},
      });
    }
    if (url.pathname === '/download/android/1.3.14') return downloadAndroidRelease(request);
    if (url.pathname === '/download/android') return downloadAndroid();
    if (url.pathname === '/') return notice(request, language, words, words.browse, 200);

    const [empty, route, id, extra] = url.pathname.split('/');
    if (empty || route !== 'listing' || !listingIdPattern.test(id || '') || extra !== undefined) {
      return notice(request, language, words, words.unavailable, 404);
    }

    try {
      // The worker needs only the same publishable key used by the Android client.
      const key = 'sb_publishable_YfHTHzBrbUB5PpFciH8Ekg_FDpCCcmd';
      const response = await fetch(backend + '/rest/v1/rpc/mercadousa_public_listing?listing_id=' + id, {
        headers: {apikey: key, accept: 'application/json'},
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Listing lookup failed');
      const item = await response.json();
      if (!item) return notice(request, language, words, words.unavailable, 404);
      return html(request, productPage(item, words, language, request, id, env), language, words, 200, publicListingUrl(id));
    } catch {
      return notice(request, language, words, words.retry, 503);
    }
  },
};
