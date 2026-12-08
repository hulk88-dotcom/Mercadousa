import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { categoryLabel, listingCategories } from '../src/data/categories.mjs';
import { featuredOffer, featuredPrice, isFeatured, sortFeatured } from '../src/data/featured.mjs';
import { isSmsCode, normalizePhone } from '../src/lib/phone.mjs';

test('29 publishable categories include every existing category identifier', () => {
  const previous = ['Electronics', 'Home', 'Fashion', 'Vehicles', 'Sports', 'Kids',
    'Tools', 'Auto Parts', 'Free Items', 'Rooms for Rent', 'Studios for Rent',
    'Apartments for Rent', 'Shoes', 'Kitchen', 'Appliances', 'Furniture', 'Cell Phones',
    'Computers', 'Jewelry & Watches', 'Garden', 'Video Games', 'Baby Items',
    'Pet Supplies', 'Bicycles', 'Books', 'Musical Instruments', 'Beauty & Personal Care', 'Other'];
  assert.equal(new Set(listingCategories).size, 29);
  assert.ok(previous.every(category => listingCategories.includes(category)));
  assert.ok(!listingCategories.includes('All'));
  for (const language of ['es', 'en']) {
    const labels = listingCategories.map(category => categoryLabel(category, language));
    assert.equal(new Set(labels).size, 29);
    assert.ok(labels.every(label => label.length > 0));
  }
});

test('featured offer costs USD 1.99 once for seven days; expired listings lose priority', () => {
  assert.deepEqual(featuredOffer, { cents: 199, currency: 'USD', days: 7 });
  assert.equal(featuredPrice, '$1.99');
  const now = Date.parse('2026-12-04T00:00:00Z');
  const active = { featured_until: new Date(now + 1).toISOString() };
  const expired = { featured_until: new Date(now).toISOString() };
  const regular = {};
  assert.equal(isFeatured(expired, now), false);
  assert.deepEqual(sortFeatured([regular, expired, active], now), [active, regular, expired]);
});

test('SMS registration requires an international phone number and a six-digit code', () => {
  assert.equal(normalizePhone('+1 (415) 555-0100'), '+14155550100');
  assert.equal(normalizePhone('4155550100'), null);
  assert.equal(normalizePhone('+0 4155550100'), null);
  assert.equal(normalizePhone('+1 415 555 0100 x12'), null);
  assert.ok(isSmsCode('012345'));
  assert.ok(!isSmsCode('1234567'));
});

test('all ten landscapes are bundled and attributed, including Cancún', () => {
  const dir = new URL('../assets/landscapes/', import.meta.url);
  const assets = readdirSync(dir).filter(file => file.endsWith('.jpg'));
  assert.equal(assets.length, 10);
  const manifest = readFileSync(new URL('../src/data/landscapes.js', import.meta.url), 'utf8');
  assert.match(manifest, /Cancún, México/);
  for (const file of assets) {
    const row = manifest.split('\n  },').find(entry => entry.includes(`/${file}'`));
    assert.ok(row?.includes('commons.wikimedia.org/wiki/File:') && row.includes('licenseUrl'));
    assert.equal(readFileSync(new URL(file, dir)).readUInt16BE(), 0xffd8);
  }
});

test('Android keeps the existing package ID and advances to versionCode 31', () => {
  const { expo } = JSON.parse(readFileSync(new URL('../app.json', import.meta.url)));
  assert.equal(expo.version, '1.3.18');
  assert.equal(expo.android.package, 'com.tumarca.mercadousa');
  assert.equal(expo.android.versionCode, 31);
  assert.equal(expo.plugins.find(plugin => plugin[0] === 'expo-notifications')[1].defaultChannel, 'mercadousa-messages');
});

test('reviews enforce the five-star range and send only writable Supabase columns', async () => {
  const { reviewPayload } = await import('../src/lib/releaseFeatures.mjs');
  assert.deepEqual(reviewPayload('seller', 'buyer', 5, ' Great! '), {
    seller_id: 'seller', rating: 5, comment: 'Great!'
  });
  for (const invalid of [0, 6, 4.5, NaN]) assert.equal(reviewPayload('s', 'b', invalid, 'ok'), null);
  assert.equal(reviewPayload('s', 's', 4, 'ok'), null);
  assert.equal(reviewPayload('s', null, 4, 'ok'), null);
  assert.equal(reviewPayload('s', 'b', 4, '   '), null);
  assert.equal(reviewPayload('s', 'b', 4, 'x'.repeat(1001)), null);
});

test('sound and vibration use independently configurable Android channels', async () => {
  const { messageChannel, notificationDefaults } = await import('../src/lib/releaseFeatures.mjs');
  assert.equal(messageChannel(notificationDefaults), 'mercadousa-messages');
  const channels = [true, false].flatMap(sound => [true, false].map(vibration => messageChannel({ sound, vibration })));
  assert.equal(new Set(channels).size, 4);
});

test('conversation queries load the associated listing title and photos', async () => {
  const { conversationFields } = await import('../src/lib/releaseFeatures.mjs');
  assert.match(conversationFields, /listing:listings\(title,image_urls\)/);
  const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  assert.match(app, /<ChatListingCard thread=\{thread\} say=\{say\} onOpen=\{setSelected\}/);
  const card = app.slice(app.indexOf('function ChatListingCard('), app.indexOf('function ConversationCard('));
  assert.match(card, /listing===undefined\?thread\.listing:listing/);
  assert.match(card, /<ProductPhoto uri=\{item\.image_urls\?\.\[0\]\|\|item\.image\}/);
  assert.match(card, /\{item\.title\}/);
  assert.match(card, /money\(item\.price\)/);
  assert.match(card, /onOpen\(data\)/);
});

test('seller registration dates use the persisted timestamp in both languages', async () => {
  const { formatSellerRegistrationDate, sellerProfileFields } = await import('../src/lib/releaseFeatures.mjs');
  assert.ok(sellerProfileFields.split(',').includes('created_at'));
  const timestamp = '2024-01-02T00:30:00Z';
  assert.equal(formatSellerRegistrationDate(timestamp, 'en-US'), 'January 2, 2024');
  assert.equal(formatSellerRegistrationDate(timestamp, 'es-US'), '2 de enero de 2024');
  assert.equal(formatSellerRegistrationDate(null, 'en-US'), null);
  assert.equal(formatSellerRegistrationDate('invalid', 'en-US'), null);
});

test('saved religious avatars still render and ten bilingual prayer cards remain available', async () => {
  const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  const manifest = readFileSync(new URL('../src/data/religiousImages.js', import.meta.url), 'utf8');
  const dir = new URL('../assets/religious/', import.meta.url);
  const embedded = ['jesus', 'guadalupe', 'michael', 'cross', 'prayer'];
  assert.match(app, /religiousImages\.find\(entry=>entry\.id===id\)\?\.image/);
  const bundled = [...manifest.matchAll(/id: '([^']+)'.*\/religious\/([^']+)\.jpg/g)];
  assert.equal(new Set([...embedded, ...bundled.map(match => match[1])]).size, 20);
  for (const id of embedded) assert.ok(app.includes(`"${id}":"<svg`));
  assert.deepEqual(bundled.map(match => `${match[2]}.jpg`).sort(), readdirSync(dir).sort());
  for (const [, , basename] of bundled) {
    assert.equal(readFileSync(new URL(`${basename}.jpg`, dir)).readUInt16BE(), 0xffd8);
  }
  const { prayerCards, prayerArtwork } = await import('../src/data/prayers.mjs');
  const ids = new Set(prayerCards.map(card => card.id));
  assert.equal(ids.size, 10);
  for (const id of ['trust', 'peace', 'mary', 'faith', 'thanks']) assert.ok(ids.has(id));
  const light = { white: "#F7FAF8", green: "#14543D", navy: "#161C19" };
  assert.match(app, /entries=\{prayerCards\}.*onChoose=\{previewPreset\}.*selected=\{user\?\.user_metadata\?\.avatar_preset\}/);
  for (const card of prayerCards) {
    assert.ok(card.es && card.en && card.esLines.length && card.enLines.length);
    assert.notEqual(prayerArtwork(card, 'es'), prayerArtwork(card, 'en'));
    const artwork = prayerArtwork(card, 'es', light);
    assert.ok(artwork.includes(card.esLines[0]));
    assert.ok(artwork.includes(`fill="${light.white}"`));
    assert.ok(artwork.includes(`stroke="${light.green}"`));
    assert.match(prayerArtwork(card, 'en'), /viewBox="0 0 100 100"/);
  }
});

test('the 50 themes have distinct identifiers and palettes, starting with USA and Mexico', async () => {
  const { themes } = await import('../src/data/themes.mjs');
  assert.equal(themes.length, 50);
  assert.equal(new Set(themes.map(theme => theme.id)).size, 50);
  assert.equal(new Set(themes.map(theme => JSON.stringify(theme.colors))).size, 50);
  assert.deepEqual([...new Set(themes.map(theme => theme.countryEn))].slice(0, 2), ['United States', 'Mexico']);
});

test('Premium bundles 50 language packs with aligned interface strings', () => {
  const catalog = JSON.parse(readFileSync(new URL('../src/i18n/premium.json', import.meta.url)));
  assert.equal(Object.keys(catalog.languages).length, 50);
  assert.equal(new Set(catalog.strings).size, catalog.strings.length);
  for (const pack of Object.values(catalog.languages)) {
    assert.equal(pack.length, catalog.strings.length);
    assert.ok(pack.every(text => typeof text === 'string' && text.trim()));
  }
  assert.equal(catalog.languages.fr[catalog.strings.indexOf('Language')], 'Langue');
});

test('the Android app has no undeclared runtime references', async () => {
  const { parse } = await import('@babel/parser');
  const { default: { default: traverse } } = await import('@babel/traverse');
  const globals = new Set(['atob', 'clearInterval', 'clearTimeout', 'fetch', 'require', 'setInterval', 'setTimeout']);
  const source = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  const unresolved = [];
  traverse(parse(source, { sourceType: 'module', plugins: ['jsx'] }), {
    ReferencedIdentifier(path) {
      const { name, loc } = path.node;
      if (!path.scope.hasBinding(name) && !globals.has(name) && !Object.hasOwn(globalThis, name)) {
        unresolved.push(name + ' at line ' + loc.start.line);
      }
    },
  });
  assert.deepEqual(unresolved, []);
});

test('Mexico Premium includes 50 unique licensed photographs and offline assets', () => {
  const photos = JSON.parse(readFileSync(new URL('../src/data/mexicoPhotos.json', import.meta.url)));
  const assets = new URL('../assets/mexico/', import.meta.url);
  const registry = readFileSync(new URL('../src/data/mexicoPhotos.js', import.meta.url), 'utf8');
  assert.equal(photos.length, 50);
  for (const field of ['id', 'source', 'place']) {
    assert.equal(new Set(photos.map(photo => photo[field])).size, 50);
  }
  assert.deepEqual(readdirSync(assets).sort(), photos.map(({id}) => id + '.jpg').sort());
  for (const photo of photos) {
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(photo.license, /^CC BY(?:-SA)? [234]\.0(?: [A-Z]{2})?$|^CC0$/);
    assert.match(photo.licenseUrl, /^https:\/\/creativecommons\.org\//);
    assert.ok(photo.author.trim() && photo.title.trim());
    const file = photo.id + '.jpg';
    assert.ok(registry.includes('/mexico/' + file));
    const image = readFileSync(new URL(file, assets));
    assert.equal(image.readUInt16BE(), 0xffd8);
    assert.ok(image.length <= 220 * 1024);
  }
});

test('the shared home rotates through the combined catalog and honors the global switch', async () => {
  const {sharedSceneryPhoto} = await import('../src/data/mexicoTheme.mjs');
  const photos = Array.from({length:100}, (_, id) => ({id, country:id % 2 ? 'us' : 'mx'}));
  const cycle = Array.from({length:100}, (_, index) => sharedSceneryPhoto(photos, 990 + index, true));
  assert.equal(new Set(cycle.map(photo => photo.id)).size, 100);
  assert.equal(sharedSceneryPhoto(photos, 1090, true), cycle[0]);
  assert.equal(sharedSceneryPhoto(photos, 990, false), photos[0]);
  assert.equal(sharedSceneryPhoto(photos, 991, false), photos[0]);
});

test('each category has an optimized offline photograph with attribution', () => {
  const photos = JSON.parse(readFileSync(new URL('../src/data/categoryPhotoCredits.json', import.meta.url)));
  const assets = new URL('../assets/categories/', import.meta.url);
  const registry = readFileSync(new URL('../src/data/categoryPhotos.js', import.meta.url), 'utf8');
  assert.deepEqual(photos.map(photo => photo.category), listingCategories);
  assert.equal(new Set(photos.map(photo => photo.source)).size, listingCategories.length);
  assert.deepEqual(readdirSync(assets).sort(), photos.map(photo => photo.file).sort());
  for (const photo of photos) {
    assert.ok(registry.includes(`'${photo.category}': require('../../assets/categories/${photo.file}')`));
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(photo.licenseUrl, /^https:\/\/creativecommons\.org\//);
    assert.ok(photo.author.trim() && photo.title.trim() && photo.license.trim());
    const image = readFileSync(new URL(photo.file, assets));
    assert.equal(image.readUInt16BE(), 0xffd8);
    assert.ok(image.length <= 24 * 1024);
  }
});

test('the free scenery catalog rotates through 100 unique photos and preserves preferences', async () => {
  const { mexicoPhoto, readMexicoTheme, photosForCountry, ROTATION_INTERVAL } = await import('../src/data/mexicoTheme.mjs');
  const mx = JSON.parse(readFileSync(new URL('../src/data/mexicoPhotos.json', import.meta.url)));
  const us = JSON.parse(readFileSync(new URL('../src/data/usaPhotos.json', import.meta.url)));
  const photos = mx.flatMap((photo,index)=>[photo,us[index]]);
  const defaults = readMexicoTheme('invalid', photos);
  assert.equal(ROTATION_INTERVAL, 600_000);
  assert.equal(defaults.enabled, true);
  assert.equal(defaults.rotation, true);
  assert.equal(us.length, 50);
  for (const photo of us) {
    assert.ok(photo.author && photo.descriptionEs && photo.descriptionEn);
    assert.match(photo.licenseUrl, /^https:\/\/creativecommons\.org\//);
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\//);
    assert.match(photo.license, /^(CC BY|CC0|Public domain)/);
    assert.ok(readFileSync(new URL('../assets/usa/'+photo.id+'.jpg', import.meta.url)).length > 5000);
  }
  const start = Math.floor(Date.UTC(2026, 11, 5) / ROTATION_INTERVAL);
  const cycle = Array.from({length: 100}, (_, index) => mexicoPhoto(photos, defaults, start + index));
  assert.equal(new Set(cycle.map(photo=>photo.id)).size, 100);
  assert.equal(mexicoPhoto(photos, defaults, start + 100).id, cycle[0].id);
  assert.ok(cycle.slice(1).every((photo,index)=>photo.country!==cycle[index].country));
  for (const country of ['us','mx']) {
    assert.equal(photosForCountry(photos,country).length,50);
    assert.equal(mexicoPhoto(photos,{...defaults,country},start).country,country);
  }
  for (const mode of ['manual', 'pinned']) {
    const preference = {...defaults, mode, photoId: photos[7].id, color: '#bc09fa'};
    const restored = readMexicoTheme(JSON.stringify(preference), photos);
    assert.deepEqual(restored, {...preference, color: '#BC09FA'});
    assert.equal(mexicoPhoto(photos, restored, start).id, photos[7].id);
    assert.equal(mexicoPhoto(photos, restored, start + 600, false).id, photos[7].id);
  }
  const stopped = readMexicoTheme('{"enabled":false,"rotation":false}', photos);
  assert.equal(stopped.enabled,false);
  assert.equal(mexicoPhoto(photos,stopped,start),mexicoPhoto(photos,stopped,start+1));
  assert.equal(mexicoPhoto(photos,defaults,start,false),mexicoPhoto(photos,defaults,start+1,false));
  assert.equal(readMexicoTheme('{"mode":"pinned","photoId":"removed-asset"}', photos).mode, 'auto');
});

test('conversation states are interpreted independently of a missing listing', async () => {
  const { conversationState } = await import('../src/lib/releaseFeatures.mjs');
  assert.equal(conversationState({listing:null}), 'active');
  assert.equal(conversationState({listing:null,conversation_preferences:[{state:'deleted'}]}), 'deleted');
  assert.equal(conversationState({listing:null,conversation_preferences:[{state:'archived'}]}), 'archived');
});

test('theme personalization accepts the full RGB range and keeps button text readable', async () => {
  const { normalizeColor, accentText } = await import('../src/data/mexicoTheme.mjs');
  assert.equal(normalizeColor('#000000'), '#000000');
  assert.equal(normalizeColor(' ffffff '), '#FFFFFF');
  assert.equal(normalizeColor('#0405f6'), '#0405F6');
  assert.equal(normalizeColor('#FFF'), null);
  assert.equal(normalizeColor('#xyz123'), null);
  assert.equal(accentText('#000000'), '#FFFFFF');
  assert.equal(accentText('#FFFFFF'), '#000000');
});

test('conversation customization preserves old settings and has distinct models and a full RGB palette', async () => {
  const { BUBBLE_MODELS, CHAT_PALETTE, DEFAULT_CHAT_LOOK, messageAppearance, readChatLook, rgbColor } =
    await import('../src/data/chatAppearance.mjs');
  assert.equal(BUBBLE_MODELS.length, 12);
  assert.equal(new Set(BUBBLE_MODELS.map(([model]) => JSON.stringify(
    messageAppearance({ ...DEFAULT_CHAT_LOOK, mode: 'custom', model }, true).container))).size, 12);
  assert.ok(new Set(CHAT_PALETTE).size >= 50);
  assert.equal(rgbColor(['0', '128', '255']), '#0080FF');
  assert.equal(rgbColor(['0', '256', '255']), null);
  const legacy = readChatLook(JSON.stringify({ designRevision: 2, square: true, mode: 'custom', size: 24 }));
  assert.equal(legacy.model, 'square');
  assert.equal(legacy.size, 24);
  assert.equal(legacy.spacing, 10);
  assert.equal(readChatLook(null), DEFAULT_CHAT_LOOK);
});

test('bubble visibility and text contrast work in both light and dark chats', async () => {
  const { CHAT_PALETTE, DEFAULT_CHAT_LOOK, chatColors, contrastRatio, messageAppearance, wallpaperOpacity } =
    await import('../src/data/chatAppearance.mjs');
  for (const background of CHAT_PALETTE) {
    for (const fill of ['solid', 'transparent', 'none']) {
      const draft = { ...DEFAULT_CHAT_LOOK, mode: 'custom', fill, background, sent: background, sentText: background };
      const look = chatColors(draft, { light: true });
      assert.equal(look, draft);
      const { container, ink } = messageAppearance(look, true);
      assert.ok(contrastRatio(ink, background) >= 4.5);
      if (fill === 'none') assert.deepEqual(container, { padding: 0 });
      if (fill === 'transparent') assert.equal(container.backgroundColor, 'transparent');
      if (fill !== 'solid' && wallpaperOpacity(look)) {
        for (const limit of [0, 255]) {
          const blended = '#' + background.slice(1).match(/../g).map(byte =>
            Math.round(parseInt(byte, 16) * 0.92 + limit * 0.08).toString(16).padStart(2, '0')
          ).join('');
          assert.ok(contrastRatio(ink, blended) >= 4.5);
        }
      }
    }
  }
  const light = chatColors({ mode: 'light' }, { light: false });
  const dark = chatColors({ mode: 'dark' }, { light: true });
  assert.equal(light.background, '#FFFFFF');
  assert.equal(dark.background, '#101211');
  assert.equal(DEFAULT_CHAT_LOOK.mode, 'auto');
  assert.equal(chatColors(DEFAULT_CHAT_LOOK, { light: true }).background, light.background);
  assert.equal(chatColors(DEFAULT_CHAT_LOOK, { light: false }).background, dark.background);
  for (const look of [light, dark]) {
    assert.equal(look.pattern, null);
    for (const own of [true, false]) {
      const { container, ink, time } = messageAppearance(look, own);
      assert.equal(container.borderWidth, undefined);
      assert.equal(container.borderRadius, 8);
      assert.equal(container.height, undefined);
      assert.ok(contrastRatio(ink, container.backgroundColor) >= 4.5);
      assert.ok(contrastRatio(time, container.backgroundColor) >= 4.5);
    }
  }
});

test('Premium profile collections include 65 unique, optimized square images with bilingual labels', () => {
  const dir = new URL('../assets/premium-profile/', import.meta.url);
  const manifest = readFileSync(new URL('../src/data/premiumProfileImages.js', import.meta.url), 'utf8');
  const entries = [...manifest.matchAll(/id: '(premium-(abstract|portrait|vehicle)-\d{2})', es: '([^']+)', en: '([^']+)', image: require\('..\/..\/assets\/premium-profile\/([^']+)'\)/g)];
  const hashes = new Set();
  let totalBytes = 0;
  for (const [, id, , es, en, file] of entries) {
    assert.equal(file, id + '.jpg');
    assert.ok(es.trim() && en.trim());
    const image = readFileSync(new URL(file, dir));
    assert.equal(image.readUInt16BE(), 0xffd8);
    let offset = 2;
    while (offset + 9 < image.length && image.readUInt16BE(offset) !== 0xffc0) {
      offset += 2 + image.readUInt16BE(offset + 2);
    }
    assert.equal(image.readUInt16BE(offset), 0xffc0);
    const size = id.startsWith('premium-vehicle-') ? 316 : 244;
    assert.equal(image.readUInt16BE(offset + 5), size);
    assert.equal(image.readUInt16BE(offset + 7), size);
    hashes.add(createHash('sha256').update(image).digest('hex'));
    totalBytes += image.length;
  }
  for (const [collection, length] of [['abstract', 25], ['portrait', 25], ['vehicle', 15]]) {
    const expected = Array.from({ length }, (_, index) => 'premium-' + collection + '-' + String(index + 1).padStart(2, '0'));
    assert.deepEqual(entries.filter(entry => entry[2] === collection).map(entry => entry[1]), expected);
  }
  assert.deepEqual(entries.map(entry => entry[5]).sort(), readdirSync(dir).sort());
  assert.equal(hashes.size, 65);
  assert.ok(totalBytes < 1_350_000, 'Premium images should fit within 1.35 MB');
  const selectable = manifest.split('export const premiumAvatars = [')[1].split('];')[0];
  assert.deepEqual([...selectable.matchAll(/id: '([^']+)'/g)].map(match => match[1]),
    entries.filter(entry => entry[2] === 'vehicle').map(entry => entry[1]));
  assert.match(manifest, /\[\.\.\.premiumAbstracts, \.\.\.premiumAvatars, \.\.\.legacyPremiumAvatars\]/);
});

test('all ten bilingual Bible avatars are bundled and accepted by the public profile sync', () => {
  const manifest = readFileSync(new URL('../src/data/bibleVerseCards.js', import.meta.url), 'utf8');
  const sql = readFileSync(new URL('../supabase/migrations/20261207023335_profile_photo_verses.sql', import.meta.url), 'utf8');
  const cards = [...manifest.matchAll(/id: 'bible-([a-z0-9]+)'/g)].map(match => match[1]);
  assert.equal(new Set(cards).size, 10);
  for (const card of cards) {
    assert.ok(sql.includes(`'bible-${card}'`), card);
    for (const language of ['es', 'en']) {
      const asset = `bible-verses/${card}-${language}.jpg`;
      assert.ok(manifest.includes(asset));
      assert.equal(readFileSync(new URL(`../assets/${asset}`, import.meta.url)).readUInt16BE(), 0xffd8);
    }
  }
});

test('guest access distinguishes signed-out, anonymous, free, Premium and owner sessions', async () => {
  const {accountUser} = await import('../src/lib/guestAccess.mjs');
  assert.equal(accountUser(null), null);
  assert.equal(accountUser({id: 'anonymous', is_anonymous: true}), null);
  for (const role of ['free', 'premium', 'owner']) {
    const user = {id: role, is_anonymous: false};
    assert.equal(accountUser(user), user);
    assert.equal(accountUser(user, 'guest'), null);
    assert.equal(accountUser(user, 'free'), user);
    assert.equal(accountUser(user, 'premium'), user);
  }
});

test('direct account links are recognized without blocking listings or password recovery', async () => {
  const {isAccountLink} = await import('../src/lib/guestAccess.mjs');
  const {publicListingOrigin} = await import('../src/lib/publicListings.mjs');
  for (const route of ['settings', 'notifications/1', 'profile/edit', 'messages/1', 'favorites',
    'publish', 'premium?plan=annual', 'admin', '%70rofile', 'orders']) {
    assert.equal(isAccountLink('mercadousa://' + route), true, route);
    assert.equal(isAccountLink(publicListingOrigin + '/' + route), true, route);
  }
  for (const route of ['listing/ab5ab544-e552-415d-bf19-0e6c2e3eab0d', 'reset-password', '%']) {
    assert.equal(isAccountLink('mercadousa://' + route), false, route);
  }
  assert.equal(isAccountLink('https://example.com/profile'), false);
});

test('Profile Picture has no legacy religious gallery and retains personal photo actions', () => {
  const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  const start = app.indexOf('<Modal visible={avatarOpen&&!!user}');
  const end = app.indexOf('</Modal>', start);
  assert.ok(start >= 0 && end > start);
  const picker = app.slice(start, end);
  assert.match(app, /\[avatarGroup,setAvatarGroup\]=useState\(null\)/);
  assert.match(app, /\? null : avatarGroup/);
  assert.doesNotMatch(picker, /religious|imágenes religiosas/i);
  assert.match(picker, /changeAvatar\(true\)/);
  assert.match(picker, /changeAvatar\(false\)/);
  assert.match(picker, /removeAvatar/);
  for (const group of ['verses', 'prayers', 'landscape', 'mexico', 'premium']) {
    assert.ok(picker.includes("['"+group+"'"));
  }
  assert.match(picker, /personalPhoto\.uri/);
  assert.match(picker, /onPress=\{\(\)=>saveAvatar\(\)\}/);
});

test('location filtering uses the same geodesic distance as the map boundary', async () => {
  const { miles, radiusBoundary, insideSearchRadius } = await import('../src/lib/location.mjs');
  const origin = { latitude: 40.75, longitude: -73.99 };
  for (const radius of [1, 5, 10, 25, 50, 100]) {
    const boundary = radiusBoundary(origin, radius);
    for (const point of boundary) assert.ok(Math.abs(miles(origin, point) - radius) < 1e-8);
    assert.equal(insideSearchRadius(origin, radiusBoundary(origin, radius * 0.99)[16], radius), true);
    assert.equal(insideSearchRadius(origin, radiusBoundary(origin, radius * 1.01)[16], radius), false);
  }
  assert.equal(insideSearchRadius(origin, { latitude: null, longitude: null }, 25), false);
  assert.equal(insideSearchRadius(null, { latitude: null, longitude: null }, 25), true);
  const dateline = { latitude: 60, longitude: 179.9 };
  assert.ok(Math.abs(miles(dateline, radiusBoundary(dateline, 100)[16]) - 100) < 1e-8);
});

test('location preferences restore ZIP or GPS coordinates and clamp the saved radius', async () => {
  const { readSearchLocation, clampRadius } = await import('../src/lib/location.mjs');
  for (const origin of [
    { latitude: 40.75, longitude: -73.99, zip: '10001' },
    { latitude: 40.75, longitude: -73.99, source: 'gps' },
  ]) {
    assert.deepEqual(readSearchLocation(JSON.stringify({ origin, radius: 50 })), { origin, radius: 50 });
  }
  assert.deepEqual(readSearchLocation('{"origin":{"latitude":"","longitude":0},"radius":101}'), { origin: null, radius: 100 });
  assert.deepEqual(readSearchLocation(null), { origin: null, radius: 25 });
  assert.equal(clampRadius(0), 1);
});
