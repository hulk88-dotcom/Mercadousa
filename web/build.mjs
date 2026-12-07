import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const web = root + 'web/';
const output = fileURLToPath(new URL('./dist/', import.meta.url));

function thumbnail(path, size) {
  return execFileSync('convert', [root + path, '-thumbnail', size + 'x' + size,
    '-background', '#202020', '-alpha', 'remove', '-strip', '-quality', '84', 'jpeg:-']).toString('base64');
}

const avatars = {};
for (const [folder, prefix] of [['premium-profile', ''], ['mexico', ''], ['landscapes', 'landscape-'], ['religious', '']]) {
  for (const file of readdirSync(root + 'assets/' + folder).filter(name => name.endsWith('.jpg')).sort()) {
    avatars[prefix + file.slice(0, -4)] = thumbnail('assets/' + folder + '/' + file, 144);
  }
}
const legacyArt = /^const AVATAR_ART=(.*);$/m.exec(readFileSync(root + 'App.js', 'utf8'));
const legacyVerses = /^Object.assign\(AVATAR_ART,(.*)\);$/m.exec(readFileSync(root + 'App.js', 'utf8'));
const legacyAvatarArt = {...JSON.parse(legacyArt[1]), ...JSON.parse(legacyVerses[1])};

const logo = thumbnail('a_square_app_icon_logo_with_rounded_corners_a_ric.png', 256);
const shared = readFileSync(root + 'src/lib/publicListings.mjs', 'utf8');
const worker = readFileSync(web + 'worker.mjs', 'utf8').replace(/^import .*;\n/gm, '');
mkdirSync(output + '.openai', {recursive: true});
mkdirSync(output + 'server', {recursive: true});
copyFileSync(web + '.openai/hosting.json', output + '.openai/hosting.json');
writeFileSync(output + 'server/index.js', shared +
  '\nconst publicAvatars = ' + JSON.stringify(avatars) + ';\nconst brandLogo = ' + JSON.stringify(logo) + ';\nconst legacyAvatarArt = ' + JSON.stringify(legacyAvatarArt) + ';\n' + worker);
