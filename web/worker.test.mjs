import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './dist/server/index.js';
import { listingIdFromUrl, publicListingOrigin, publicListingUrl } from '../src/lib/publicListings.mjs';

const id = 'ab5ab544-e552-415d-bf19-0e6c2e3eab0d';
const link = publicListingUrl(id);
const image = 'https://itglmzknizotwwmqiyyn.supabase.co/storage/v1/object/public/Listing-photos/user/photo.jpg';

test('listing links work on cold and warm entry and accept existing custom-scheme links', () => {
  assert.equal(listingIdFromUrl(link + '?lang=en'), id);
  assert.equal(listingIdFromUrl('mercadousa://listing/' + id), id);
  assert.equal(listingIdFromUrl('https://other.example/listing/' + id), null);
  assert.equal(publicListingUrl('demo-listing'), null);
});

test('renders both languages and protects public markup, associations and unavailable states', async context => {
  const item = {
    title: 'Cámara & lente', price: 123.45, description: '<b>Literal</b>',
    photos: [image, image.replace('photo.jpg', 'second.jpg'), 'https://private.example/photo.jpg'],
    city: 'Denver', state: 'CO', seller_name: 'Seller', avatar_preset: 'premium-abstract-01',
    rating_count: 2, rating_average: 4.5, premium: true, internal_field: 'DO_NOT_RENDER',
  };
  const query = context.mock.method(globalThis, 'fetch', async () => Response.json(item));
  const es = await worker.fetch(new Request(link, {headers: {'user-agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36'}}));
  const html = await es.text();
  assert.equal(es.status, 200);
  assert.equal(es.headers.get('cache-control'), 'no-store');
  assert.match(html, /og:title" content="Cámara &amp; lente · \$123.45/);
  assert.match(html, /og:image" content="https:\/\//);
  for (const [index, name] of ['photo.jpg', 'second.jpg'].entries()) {
    const target = 'photo-' + (index + 1);
    assert.ok(html.includes('href="#' + target + '"'));
    assert.ok(html.includes('id="' + target + '"'));
    assert.ok(html.includes('href="' + image.replace('photo.jpg', name) + '"'));
  }
  assert.match(html, /avatar\/premium-abstract-01/);
  assert.match(html, /4.5 \/ 5 · 2 valoraciones/);
  assert.match(html, /&lt;b&gt;Literal&lt;\/b&gt;/);
  assert.match(html, /Descargar para Android/);
  const intent = html.match(/href="(intent:[^"]+)"/)?.[1];
  assert.ok(intent?.startsWith(link.replace('https:', 'intent:') + '?lang=es#Intent;scheme=https;'));
  assert.ok(intent.includes('package=com.tumarca.mercadousa;'));
  assert.ok(intent.endsWith('S.browser_fallback_url=' + encodeURIComponent(link + '?lang=es') + ';end'));
  assert.doesNotMatch(html, /DO_NOT_RENDER|private\.example|<b>Literal|sb_publishable_/);

  const en = await worker.fetch(new Request(link + '?lang=en', {headers: {'user-agent': 'iPhone'}}));
  const english = await en.text();
  assert.match(english, /<html lang="en">/);
  assert.match(english, /Product photos/);
  assert.doesNotMatch(english, /Open MercadoUSA|mercadousa:\/\/|intent:/);
  assert.doesNotMatch(english, /Download for Android|Download for iPhone/);

  for (const agent of [
    'Chrome/130.0 Safari/537.36',
    'Android; wv) Version/4.0 Chrome/130.0 [FB_IAB/Messenger]',
    'Android Chrome/130.0 WhatsApp/2.24',
    'Android Firefox/130.0',
  ]) {
    const web = await worker.fetch(new Request(link, {headers: {'user-agent': agent}}));
    assert.equal(web.status, 200);
    assert.doesNotMatch(await web.text(), /mercadousa:\/\/|intent:/);
  }

  const association = await worker.fetch(new Request(publicListingOrigin + '/.well-known/assetlinks.json'));
  assert.equal((await association.json())[0].target.package_name, 'com.tumarca.mercadousa');
  const apple = await worker.fetch(new Request(publicListingOrigin + '/.well-known/apple-app-site-association'), {IOS_TEAM_ID: 'ABCDE12345'});
  assert.equal((await apple.json()).applinks.details[0].appID, 'ABCDE12345.com.tumarca.mercadousa');

  query.mock.mockImplementation(async () => Response.json(null));
  const unavailable = await worker.fetch(new Request(link));
  assert.equal(unavailable.status, 404);
  assert.match(await unavailable.text(), /ya no está disponible/);
  query.mock.mockImplementation(async () => new Response(null, {status: 500}));
  assert.equal((await worker.fetch(new Request(link))).status, 503);
  assert.equal((await worker.fetch(new Request(link, {method: 'POST'}))).status, 405);
});

test('streams the exact Android release as a direct public attachment', async context => {
  const path = publicListingOrigin + '/download/android/1.3.14';
  const fetchAsset = context.mock.method(globalThis, 'fetch', async (_url, options) => {
    if (options.method === 'HEAD') return new Response(null, {headers: {'accept-ranges': 'bytes'}});
    if (options.headers.has('range')) {
      return new Response('PK', {status: 206, headers: {'content-range': 'bytes 0-1/10'}});
    }
    return new Response('signed APK');
  });
  const response = await worker.fetch(new Request(path));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="MercadoUSA-1.3.14.apk"');
  assert.equal(await response.text(), 'signed APK');
  assert.match(fetchAsset.mock.calls[0].arguments[0], /v1\.3\.14\/MercadoUSA-1\.3\.14\.apk$/);

  const range = await worker.fetch(new Request(path, {headers: {range: 'bytes=0-1'}}));
  assert.equal(range.status, 206);
  assert.equal(range.headers.get('content-range'), 'bytes 0-1/10');
  assert.equal(await range.text(), 'PK');

  const head = await worker.fetch(new Request(path, {method: 'HEAD'}));
  assert.equal(head.headers.get('accept-ranges'), 'bytes');
  assert.equal(await head.text(), '');
});
