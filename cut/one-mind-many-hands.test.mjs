import assert from 'node:assert/strict';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cut = dirname(fileURLToPath(import.meta.url));
const root = join(cut, 'one-mind-many-hands');
const film = readFileSync(join(root, 'film.html'), 'utf8');
const index = JSON.parse(readFileSync(join(cut, 'index.json'), 'utf8'));
const example = index.examples.find(({ name }) => name === 'cut-one-mind-many-hands');
const text = (file) => readFileSync(file, 'utf8');
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 0.001, `${message}: ${actual} !== ${expected}`);
const files = (dir) => readdirSync(dir).flatMap((name) => {
  const file = join(dir, name);
  assert.ok(!lstatSync(file).isSymbolicLink(), `Unexpected link: ${file}`);
  return lstatSync(file).isDirectory() ? files(file) : [file];
});
const projectFiles = files(root);
const attrs = (source) => Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const scenes = [...film.matchAll(/<iframe\b[^>]*>/g)].map(([tag]) => {
  const { id, src, at } = attrs(tag);
  assert.ok(src && src.endsWith('.html'), `Missing scene HTML src: ${src}`);
  return { id, file: src, at: Number(at) };
});

test('eight continuous native scenes and cleaned lossless master WAV agree with Gallery segments', () => {
  assert.ok(example);
  assert.equal(scenes.length, 8);
  assert.equal(example.segments.length, 8);
  assert.equal(new Set(scenes.map(({ id }) => id)).size, 8);

  let cursor = 0;
  for (const [i, scene] of scenes.entries()) {
    close(scene.at, cursor, `Scene ${i + 1} start`);
    const filePath = join(root, scene.file);
    assert.ok(existsSync(filePath), `Missing scene file: ${scene.file}`);
    const source = text(filePath);
    assert.match(source, /window\.film\s*=/, scene.file);
    const durMatch = /duration\s*:\s*([\d.]+)/.exec(source);
    assert.ok(durMatch, `Missing duration in ${scene.file}`);
    const duration = Number(durMatch[1]);
    assert.ok(duration > 0, `${scene.file} duration > 0`);

    const segment = example.segments[i];
    assert.match(segment.title, /[\u3400-\u9fff]/);
    close(segment.from, scene.at, `Segment ${i + 1} start`);
    cursor = scene.at + duration;
    close(segment.to, cursor, `Segment ${i + 1} end`);
  }

  close(example.duration, 116.768, 'Published duration');
  close(cursor, example.duration, 'Timeline and media duration');

  const audios = [...film.matchAll(/<audio\b[^>]*>/g)].map(([tag]) => attrs(tag));
  assert.deepEqual(audios, [{ id: 'master-mix', src: 'assets/One Mind, Many Hands.wav' }]);
  const wav = readFileSync(join(root, audios[0].src));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.ok(!wav.includes(Buffer.from('RebelAnthem91', 'utf8')), 'Master WAV must not contain legacy RebelAnthem91 tag');

  let bytesPerSecond = 0;
  let dataBytes = 0;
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

test('HTML, CSS, JS module, font, and image dependencies are complete and stay inside the project', () => {
  let checked = 0;
  const checkable = projectFiles.filter((p) => {
    const rel = relative(root, p).replaceAll('\\', '/');
    if (rel === 'shared/vendor/three.module.js') return false;
    return /\.(html|css|js|svg)$/.test(p);
  });

  for (const file of checkable) {
    const source = text(file);
    const refs = [];
    if (/\.(html|svg)$/.test(file)) {
      for (const [, , value] of source.matchAll(/\b(?:src|href)\s*=\s*(['"])(.*?)\1/g)) refs.push(value);
    }
    if (/\.(html|css)$/.test(file)) {
      for (const [, , value] of source.matchAll(/\burl\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g)) refs.push(value);
    }
    if (/\.(html|js)$/.test(file)) {
      for (const [, , value] of source.matchAll(/\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?(['"])([^'"]+)\1/g)) {
        if (value.startsWith('.') || value.startsWith('/')) refs.push(value);
      }
      for (const [, , value] of source.matchAll(/\b(?:import|loadImg|fetch)\(\s*(['"])([^'"]+)\1\s*\)/g)) refs.push(value);
      for (const [, , value] of source.matchAll(/['"]((?:\.\.?\/)?(?:assets|shared)\/[^'"]+\.(?:ttf|woff2?|svg|png|jpe?g|json|wav|m4a|css|js))['"]/g)) {
        refs.push(value);
      }
    }

    for (const raw of refs) {
      if (!raw || raw.startsWith('#') || raw.startsWith('data:') || raw.includes('${')) continue;
      if (/^https?:\/\/www\.w3\.org\/2000\/svg$/i.test(raw)) continue;
      assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(raw), `${relative(root, file)} has a non-local dependency: ${raw}`);
      const local = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
      // Shared helper modules (e.g. shared/fonts.js) resolve asset URLs relative to scene HTML at root.
      const candidates = [resolve(dirname(file), local), resolve(root, local)];
      const matched = candidates.find((candidate) => {
        const relPath = relative(root, candidate);
        return !isAbsolute(relPath) && relPath !== '..' && !relPath.startsWith(`..${sep}`)
          && existsSync(candidate) && lstatSync(candidate).isFile();
      });
      assert.ok(matched, `${relative(root, file)} -> missing ${raw}`);
      checked++;
    }
  }
  assert.ok(checked >= 35, `Expected full dependency graph, found ${checked} references`);
});

test('distributable contains no MP4, zip, cache, private paths, credentials, or upstream brand remnants', () => {
  const MAX_SINGLE_FILE_BYTES = 50 * 1024 * 1024;
  for (const file of projectFiles) {
    const name = relative(root, file).replaceAll('\\', '/');
    const stat = lstatSync(file);
    assert.ok(stat.size < MAX_SINGLE_FILE_BYTES, `File exceeds 50 MB guard: ${name} (${stat.size})`);
    assert.ok(!/(?:^|\/)(?:\.film|\.git|artifacts|covers|cache|logs?|history|chats?|sessions?)(?:\/|$)|\.(?:mp4|zip)$|(?:^|\/)\.env(?:\.|$)/i.test(name), name);

    if (/\.(html|css|js|svg|md|txt)$/.test(file) || !extname(file)) {
      const source = text(file);
      assert.doesNotMatch(source, /(?:[A-Z]:[\\/](?:Users|Projects)[\\/]|\/Users\/|\/home\/|file:\/\/\/)/i, name);
      assert.doesNotMatch(source, /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)/, name);
      assert.doesNotMatch(source, /(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*['"][^'"]{12,}['"]/i, name);
      assert.doesNotMatch(source, /\b(?:OpenFilm|OpenMausBot|MausBot|Toonflow|RebelAnthem91)\b|玩剧Bot|玩剧剪辑台/i, name);
    }
  }

  assert.ok(!existsSync(join(root, '.film')));
  assert.ok(!existsSync(join(root, 'covers')));
  assert.ok(!existsSync(join(root, 'artifacts')));
  assert.match(text(join(root, '.gitignore')), /\.film\//);
  assert.match(text(join(root, '.gitignore')), /\*\.mp4/);
});

test('font OFL notices, Three.js MIT attribution, code LICENSE, and brand CREDITS travel with the project', () => {
  const ofl = text(join(root, 'assets/fonts/OFL.txt'));
  for (const name of [
    'Archivo-VF.ttf',
    'CormorantGaramond-Italic.ttf',
    'IBMPlexMono-Regular.ttf',
    'IBMPlexMono-Medium.ttf',
    'IBMPlexMono-SemiBold.ttf',
  ]) {
    assert.ok(existsSync(join(root, 'assets/fonts', name)), name);
    assert.ok(ofl.includes(name), `Missing font notice: ${name}`);
  }
  for (const notice of [
    'Copyright 2020 The Archivo Project Authors',
    'Copyright 2015 The Cormorant Project Authors',
    'Copyright 2017 IBM Corp.',
    'SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007',
    'TERMINATION',
    'DISCLAIMER',
  ]) {
    assert.ok(ofl.includes(notice), notice);
  }
  const license = text(join(root, 'LICENSE'));
  assert.match(license, /^MIT License/m);
  assert.match(license, /Copyright \(c\) 2026 WanJu/);
  const credits = text(join(root, 'CREDITS.md'));
  for (const word of ['MIT', 'Three.js', 'OFL', '音频', '媒体', '商标']) {
    assert.ok(credits.includes(word), `Missing CREDITS keyword: ${word}`);
  }
});

test('Gallery index preserves prior entries and registers cut-one-mind-many-hands cleanly', () => {
  assert.equal(index.examples.filter(({ name }) => name === 'cut-one-prompt').length, 1);
  assert.equal(index.examples.filter(({ name }) => name === 'cut-bend-the-frame').length, 1);
  assert.equal(index.examples.filter(({ name }) => name === 'cut-one-mind-many-hands').length, 1);
  assert.equal(example.owner, 'WanJu Cut');
  assert.equal(example.title, 'One Mind, Many Hands');
  assert.equal(example.repo, 'https://github.com/AyeSt0/wanju-examples');
  assert.equal(example.path, 'cut/one-mind-many-hands');
  assert.match(example.commit, /^[0-9a-f]{40}$/);
  assert.equal(example.poster, 'look.jpg');
  assert.ok(existsSync(join(root, example.poster)));
  assert.equal(
    example.video,
    'https://github.com/AyeSt0/wanju-examples/releases/download/cut-one-mind-many-hands-v1/one-mind-many-hands-1080p.mp4',
  );
});
