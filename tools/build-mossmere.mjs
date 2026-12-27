// Build the MIT release from a pinned local checkout, without changing any tracked upstream files.
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { cpSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const revision = '2215ef62de5fed48ce6cb1f99674911d54a13d91';
const destination = fileURLToPath(new URL('../games/mossmere/', import.meta.url));
assert(process.argv[2], 'Provide the path to the local upstream checkout.');
const upstream = resolve(process.argv[2]);
const git = (...args) => execFileSync('git', ['-C', upstream, ...args], {encoding:'utf8'}).trim();
assert.equal(git('rev-parse', 'HEAD'), revision);
assert.equal(git('status', '--porcelain', '--untracked-files=no'), '', 'Use a clean checkout');

// The temporary folder inherits the checkout's locked node_modules.
const dir = mkdtempSync(join(upstream, '.astra-build-'));
const read = name => readFileSync(join(dir, name), 'utf8').replaceAll('\r\n', '\n');
const write = (name, value) => writeFileSync(join(dir, name), value);
function patch(name, changes) {
  let value = read(name);
  for (const [needle, replacement] of changes) {
    const next = value.replace(needle, replacement);
    assert.notEqual(next, value, 'Unexpected input in ' + name + ' at ' + needle);
    value = next;
  }
  write(name, value);
}

try {
  for (const path of ['src', 'public', 'LICENSE', 'index.html', 'package.json', 'scripts']) {
    cpSync(join(upstream, path), join(dir, path), {
      recursive:true, filter: path => !/^(audio\.js|.*\.test\.mjs)$/.test(basename(path))
    });
  }
  write('src/audio.js', `export class Soundscape {
  enabled = false
  cue() {}
  update() {}
  clockChime() {}
  footsteps() {}
  setEnabled() { return false }
}`);
  patch('src/skySanctumPanel.js', [
    [/\n\/\/ Each glass note[\s\S]*$/, '\n'],
  ]);
  patch('src/ui.js', [
    ['{instrumentPanel,playCall}', '{instrumentPanel}'],
    [/if\(action==='hearCall'\)\{[\s\S]*?if\(action==='instrument'\)/,
     "if(action==='hearCall')return this.notify('Offline edition · No audio')\n   if(action==='instrument')"],
    [/if\(action==='audio'\)\{[\s\S]*?if\(action==='zoomIn'/,
     "if(action==='audio')return this.notify('Offline edition · No audio')\n   if(action==='zoomIn'"],
    ["button('audio','VolumeX','Turn on sound','round')", "''"],
    [/\+item\('audio',.*?\)\+item\('lens'/, "+item('lens'"],
  ]);
  patch('src/moments.js', [
    [/^.*action\('audio',sound\?.*$/m, ''],
  ]);
  patch('index.html', [['</head>', '<style>[data-act^="hearCall:"]{display:none!important}</style></head>']]);
  const notices = 'Mossmere 4.5.0 · https://github.com/emollick/mossmere/tree/' + revision +
    '\nOffline build without audio.\n\n' + read('LICENSE') + '\n' + read('public/third-party-notices.txt');
  write('public/third-party-notices.txt', notices);
  execFileSync(process.execPath, ['scripts/offline.mjs'], {cwd:dir, stdio:'inherit'});
  const file = 'Mossmere-v4.5-offline.html';
  const html = read(file);
  assert(!/AudioContext|createOscillator|data:audio\/|<audio\b|<script[^>]+\bsrc=/i.test(html));
  const start = 'window.mossmerePlates=';
  const gallery = html.slice(html.indexOf(start) + start.length, html.indexOf(';window.portableLink='));
  const plates = Object.values(JSON.parse(gallery));
  assert.equal(plates.length, 99);
  assert(plates.every(data => data.startsWith('data:image/webp;base64,')));
  assert(html.includes('Copyright (c) 2026 Ethan Mollick'));
  mkdirSync(destination, {recursive:true});
  copyFileSync(join(dir, file), join(destination, 'index.html'));
  copyFileSync(join(dir, 'LICENSE'), join(destination, 'LICENSE'));
  copyFileSync(join(upstream, 'public/third-party-notices.txt'), join(destination, 'third-party-notices.txt'));
} finally {
  if (dirname(dir) === upstream && basename(dir).startsWith('.astra-build-')) {
    rmSync(dir, {recursive:true});
  }
}
