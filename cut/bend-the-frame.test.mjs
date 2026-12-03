import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cut = dirname(fileURLToPath(import.meta.url));
const root = join(cut, 'bend-the-frame');
const film = readFileSync(join(root, 'film.html'), 'utf8');
const index = JSON.parse(readFileSync(join(cut, 'index.json'), 'utf8'));
const example = index.examples.find(({ name }) => name === 'cut-bend-the-frame');
const text = (file) => readFileSync(file, 'utf8');
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 0.001, `${message}: ${actual} ≠ ${expected}`);
const files = (dir) => readdirSync(dir).flatMap((name) => {
  const file = join(dir, name);
  assert.ok(!lstatSync(file).isSymbolicLink(), `Unexpected link: ${file}`);
  return lstatSync(file).isDirectory() ? files(file) : [file];
});
const projectFiles = files(root);
const attrs = (source) => Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const scenes = [...film.matchAll(/<iframe\b[^>]*>/g)].map(([tag]) => {
  const { id, src, at } = attrs(tag);
  const match = /^(.+\.html)#t=([\d.]+),([\d.]+)$/.exec(src);
  assert.ok(match, `Missing scene range: ${src}`);
  return { id, file: match[1], trim: Number(match[2]), duration: Number(match[3]) - Number(match[2]), at: Number(at) };
});

test('ten continuous native scenes and master audio agree with the Gallery segments', () => {
  assert.ok(example);
  assert.equal(scenes.length, 10);
  assert.equal(example.segments.length, 10);
  assert.equal(new Set(scenes.map(({ id }) => id)).size, 10);
  let end = 0;
  for (const [i, scene] of scenes.entries()) {
    close(scene.at, end, `Scene ${i + 1} follows its predecessor`);
    assert.equal(scene.trim, 0);
    assert.ok(scene.duration > 0);
    const source = text(join(root, scene.file));
    close(Number(/const START_GLOBAL\s*=\s*([\d.]+)/.exec(source)?.[1]), scene.at, `${scene.file} global time`);
    close(Number(/const DURATION\s*=\s*([\d.]+)/.exec(source)?.[1]), scene.duration, `${scene.file} duration`);
    assert.match(source, /window\.film\s*=/, scene.file);
    const segment = example.segments[i];
    assert.match(segment.title, /[\u3400-\u9fff]/);
    close(segment.from, scene.at, `Segment ${i + 1} start`);
    end = scene.at + scene.duration;
    close(segment.to, end, `Segment ${i + 1} end`);
  }
  close(example.duration, 91.381333, 'Published duration');
  close(end, example.duration, 'Timeline and media duration');
  const audios = [...film.matchAll(/<audio\b[^>]*>/g)].map(([tag]) => attrs(tag));
  assert.deepEqual(audios, [{ id: 'master-audio', src: 'assets/Bend the Frame.wav' }]);
  const wav = readFileSync(join(root, audios[0].src));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  let bytesPerSecond, dataBytes;
  for (let offset = 12; offset + 8 <= wav.length;) {
    const kind = wav.toString('ascii', offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (kind === 'fmt ') bytesPerSecond = wav.readUInt32LE(offset + 16);
    if (kind === 'data') dataBytes = size;
    offset += 8 + size + (size % 2);
  }
  assert.ok(bytesPerSecond > 0 && dataBytes > 0);
  close(dataBytes / bytesPerSecond, example.duration, 'Master WAV duration');
});

test('HTML, CSS, module and image dependencies are complete and stay in the project', () => {
  let checked = 0;
  for (const file of projectFiles.filter((p) => /\.(html|css|js|svg)$/.test(p))) {
    const source = text(file);
    const refs = [];
    if (/\.(html|svg)$/.test(file)) for (const [, , value] of source.matchAll(/\b(?:src|href)\s*=\s*(['"])(.*?)\1/g)) refs.push(value);
    if (/\.(html|css)$/.test(file)) for (const [, , value] of source.matchAll(/\burl\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g)) refs.push(value);
    if (/\.(html|js)$/.test(file)) {
      // Only module declarations and image-loader calls: ordinary strings are not paths.
      for (const [, , value] of source.matchAll(/\b(?:import|export)\s+(?:\{[^}]*\}|\*|[\w$]+)\s+from\s*(['"])([^'"]+)\1/g)) refs.push(value);
      for (const [, , value] of source.matchAll(/\b(?:import|loadImg)\(\s*(['"])([^'"]+)\1\s*\)/g)) refs.push(value);
    }
    for (const raw of refs) {
      if (raw.startsWith('#') || raw.startsWith('data:')) continue;
      assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(raw), `${relative(root, file)} has a non-local dependency: ${raw}`);
      const local = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
      const target = resolve(dirname(file), local);
      const path = relative(root, target);
      assert.ok(!isAbsolute(path) && path !== '..' && !path.startsWith(`..${sep}`), `${raw} escapes the project`);
      assert.ok(existsSync(target) && lstatSync(target).isFile(), `${relative(root, file)} → missing ${raw}`);
      checked++;
    }
  }
  assert.ok(checked >= 50, `Expected the full dependency graph, found ${checked} references`);
});

test('the distributable contains no MP4, private project state, paths or credentials', () => {
  for (const file of projectFiles) {
    const name = relative(root, file).replaceAll('\\', '/');
    assert.ok(!/(?:^|\/)(?:\.film|\.git|cache|logs?|history|chats?|sessions?)(?:\/|$)|\.mp4$|(?:^|\/)\.env(?:\.|$)/i.test(name), name);
    if (/\.(html|css|js|svg|md|txt)$/.test(file) || !extname(file)) {
      const source = text(file);
      assert.doesNotMatch(source, /(?:[A-Z]:[\\/](?:Users|Projects)[\\/]|\/Users\/|\/home\/|file:\/\/\/)/i, name);
      assert.doesNotMatch(source, /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)/, name);
      assert.doesNotMatch(source, /(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*['"][^'"]{12,}['"]/i, name);
    }
  }
  assert.ok(!existsSync(join(root, 'covers')));
  assert.match(text(join(root, '.gitignore')), /\.film\//);
  assert.match(text(join(root, '.gitignore')), /\*\.mp4/);
});

test('font notices, code license and media/brand exceptions travel with the project', () => {
  const ofl = text(join(root, 'lib/fonts/OFL.txt'));
  for (const name of ['archivo-vf.woff2', 'cormorant-italic.woff2', 'ibm-plex-mono-400.woff2', 'ibm-plex-mono-500.woff2', 'ibm-plex-mono-600.woff2']) {
    assert.ok(existsSync(join(root, 'lib/fonts', name)), name);
    assert.ok(ofl.includes(name), `Missing font notice: ${name}`);
  }
  for (const notice of ['Copyright 2020 The Archivo Project Authors', 'Copyright 2015 The Cormorant Project Authors', 'Copyright 2017 IBM Corp.', 'SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007', 'TERMINATION', 'DISCLAIMER']) assert.ok(ofl.includes(notice), notice);
  assert.equal(text(join(root, 'LICENSE')), text(join(cut, '..', 'LICENSE')));
  const credits = text(join(root, 'CREDITS.md'));
  for (const word of ['MIT', 'OFL', '音频', '媒体', '商标']) assert.ok(credits.includes(word), word);
});

test('the new Gallery entry preserves One Prompt and points to independent 1080p media', () => {
  // Semantic JSON snapshot from baseline 500cee3; also works in source ZIPs and shallow clones.
  const original = index.examples.filter(({ name }) => name !== 'cut-bend-the-frame');
  assert.equal(createHash('sha256').update(JSON.stringify(original)).digest('hex'), '7cb3be1451f51d934bc8499670223aea353f7318c4da730764efb5ca52afe866');
  assert.equal(index.examples.filter(({ name }) => name === 'cut-bend-the-frame').length, 1);
  assert.equal(example.owner, 'WanJu Cut');
  assert.equal(example.title, 'Bend the Frame');
  assert.equal(example.repo, 'https://github.com/AyeSt0/wanju-examples');
  assert.equal(example.path, 'cut/bend-the-frame');
  assert.match(example.commit, /^[0-9a-f]{40}$/);
  assert.equal(example.poster, 'look.jpg');
  assert.ok(existsSync(join(root, example.poster)));
  assert.equal(example.video, 'https://github.com/AyeSt0/wanju-examples/releases/download/cut-bend-the-frame-v1/bend-the-frame-1080p.mp4');
});
