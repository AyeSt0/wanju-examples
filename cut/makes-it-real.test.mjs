import assert from 'node:assert/strict';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const cut = dirname(fileURLToPath(import.meta.url));
const root = join(cut, 'makes-it-real');
const film = readFileSync(join(root, 'film.html'), 'utf8');
const index = JSON.parse(readFileSync(join(cut, 'index.json'), 'utf8'));
const example = index.examples.find(({ name }) => name === 'cut-makes-it-real');
const text = (file) => readFileSync(file, 'utf8');
const close = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `${message}: ${actual} !== ${expected}`);

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const file = join(dir, name);
  assert.ok(!lstatSync(file).isSymbolicLink(), `Unexpected link: ${file}`);
  return lstatSync(file).isDirectory() ? files(file) : [file];
});
const projectFiles = files(root);

const attrs = (source) =>
  Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));

const videos = [...film.matchAll(/<video\b[^>]*>/g)].map(([tag]) => {
  const { id, src, at, speed } = attrs(tag);
  const match = /^(assets\/clips\/c\d\d_[^#]+\.mp4)#t=([\d.]+),([\d.]+)$/.exec(src || '');
  assert.ok(match, `Invalid clip src: ${src}`);
  return {
    id,
    file: match[1],
    start: Number(match[2]),
    end: Number(match[3]),
    at: Number(at),
    speed: Number(speed),
  };
});

test('ten alternating 30fps cinema clips, live director overlay, and scrubbed M4A audio form a gapless timeline', () => {
  assert.equal(videos.length, 10);
  assert.equal(new Set(videos.map(({ id }) => id)).size, 10);

  const ordered = [...videos].sort((a, b) => a.at - b.at);
  assert.equal(ordered[0].at, 0, 'First clip must start at 0s');
  for (let i = 0; i < ordered.length; i++) {
    const v = ordered[i];
    assert.equal(v.speed, 1, `${v.id} must run at native speed=1 (pre-baked true 30fps)`);
    assert.equal(v.start, 0, `${v.id} trim start`);
    assert.ok(v.end > 3.0, `${v.id} trim end`);
    assert.ok(existsSync(join(root, v.file)), `Missing clip file: ${v.file}`);
    if (i > 0) {
      const prev = ordered[i - 1];
      const prevEnd = prev.at + (prev.end - prev.start);
      assert.ok(prevEnd >= v.at + 0.5, `Overlap gap between ${prev.id} (ends ${prevEnd.toFixed(3)}) and ${v.id} (at ${v.at})`);
    }
  }
  const last = ordered[ordered.length - 1];
  const lastEnd = last.at + (last.end - last.start);
  assert.ok(lastEnd >= 100.5, `Final clip must cover past 100.467s Cut. frame (ends ${lastEnd.toFixed(3)}s)`);

  const overlays = [...film.matchAll(/<iframe\b[^>]*>/g)].map(([tag]) => attrs(tag));
  assert.deepEqual(overlays, [{ id: 'director-overlay', src: 'scenes/director-overlay.html', at: '0' }]);
  const overlaySrc = text(join(root, 'scenes/director-overlay.html'));
  assert.match(overlaySrc, /window\.film\s*=/);
  assert.match(overlaySrc, /T_HARD_CUT_BLACK\s*=\s*100\.467/);

  const audioDataSrc = text(join(root, 'shared/audio-data.js'));
  close(Number(/export const SONG_DURATION\s*=\s*([\d.]+)/.exec(audioDataSrc)?.[1]), 103.861333, 'SONG_DURATION');

  const audios = [...film.matchAll(/<audio\b[^>]*>/g)].map(([tag]) => attrs(tag));
  assert.deepEqual(audios, [{ id: 'master-mix', src: 'assets/Makes It Real.m4a', at: '0' }]);
  const m4a = readFileSync(join(root, audios[0].src));
  assert.equal(m4a.toString('ascii', 4, 8), 'ftyp');
  assert.ok(!m4a.includes(Buffer.from('RebelAnthem91', 'utf8')), 'Audio must not contain legacy RebelAnthem91 metadata');
});

test('HTML, JS, font, logo, and video dependencies stay inside the project with zero missing files', () => {
  let checked = 0;
  for (const file of projectFiles.filter((p) => /\.(html|css|js|svg)$/.test(p))) {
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
      for (const [, value] of source.matchAll(/['"]((?:\.\.?\/)?(?:assets|shared|scenes)\/[^'"]+\.(?:ttf|woff2?|svg|png|jpe?g|json|wav|m4a|mp4|css|js|html))['"]/g)) {
        refs.push(value);
      }
    }

    for (const raw of refs) {
      if (!raw || raw.startsWith('#') || raw.startsWith('data:') || raw.includes('${')) continue;
      if (/^https?:\/\/www\.w3\.org\/2000\/svg$/i.test(raw)) continue;
      assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(raw), `${relative(root, file)} has a non-local dependency: ${raw}`);
      const local = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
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
  assert.ok(checked >= 19, `Expected full dependency graph, found ${checked} references`);
});

test('compact distributable stays under 45 MB total and contains no root MP4, cache, private paths, credentials, or upstream remnants', () => {
  const MAX_SINGLE_FILE_BYTES = 10 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 45 * 1024 * 1024;
  let totalBytes = 0;

  for (const file of projectFiles) {
    const name = relative(root, file).replaceAll('\\', '/');
    const stat = lstatSync(file);
    totalBytes += stat.size;
    assert.ok(stat.size < MAX_SINGLE_FILE_BYTES, `File exceeds 10 MB compact guard: ${name} (${stat.size})`);
    assert.ok(!/(?:^|\/)(?:\.film|\.git|artifacts|covers|cache|logs?|history|chats?|sessions?)(?:\/|$)|\.zip$|(?:^|\/)\.env(?:\.|$)/i.test(name), name);
    if (name.endsWith('.mp4')) {
      assert.match(name, /^assets\/clips\/c\d\d_[^/]+\.mp4$/, `Only compact source clips may be .mp4: ${name}`);
    }

    if (/\.(html|css|js|svg|md|txt)$/.test(file) || !extname(file)) {
      const source = text(file);
      assert.doesNotMatch(source, /(?:[A-Z]:[\\/](?:Users|Projects)[\\/]|\/Users\/|\/home\/|file:\/\/\/)/i, name);
      assert.doesNotMatch(source, /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)/, name);
      assert.doesNotMatch(source, /(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*['"][^'"]{12,}['"]/i, name);
      assert.doesNotMatch(source, /\b(?:OpenFilm|OpenMausBot|MausBot|Toonflow|RebelAnthem91)\b|玩剧Bot|玩剧剪辑台/i, name);
    }
  }

  assert.ok(totalBytes < MAX_TOTAL_BYTES, `Total compact example size ${(totalBytes / 1048576).toFixed(2)} MB exceeds 45 MB guard`);
  assert.ok(!existsSync(join(root, '.film')));
  assert.match(text(join(root, '.gitignore')), /\.film\//);
  assert.match(text(join(root, '.gitignore')), /\/\*\.mp4/);
});

test('font OFL notices, code LICENSE, shader reference, and brand CREDITS travel with the project', () => {
  const ofl = text(join(root, 'assets/fonts/OFL.txt'));
  for (const name of ['Archivo-VF.ttf', 'IBMPlexMono-Regular.ttf', 'IBMPlexMono-SemiBold.ttf']) {
    assert.ok(existsSync(join(root, 'assets/fonts', name)), name);
    assert.ok(ofl.includes(name), `Missing font notice: ${name}`);
  }
  for (const notice of [
    'Copyright 2020 The Archivo Project Authors',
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
  for (const word of ['MIT', 'OFL', 'WebGL2', '音频', '媒体', '商标']) {
    assert.ok(credits.includes(word), `Missing CREDITS keyword: ${word}`);
  }
  assert.ok(existsSync(join(root, 'shaders/transitions-webgl2.html')));
  assert.ok(existsSync(join(root, 'look.jpg')));
});

test('Gallery index keeps the other films and exposes the complete six-part Makes It Real project', () => {
  assert.equal(index.examples.filter(({ name }) => name === 'cut-one-prompt').length, 1);
  assert.equal(index.examples.filter(({ name }) => name === 'cut-bend-the-frame').length, 1);
  assert.equal(index.examples.filter(({ name }) => name === 'cut-one-mind-many-hands').length, 1);
  assert.equal(index.examples.filter(({name}) => name === 'cut-makes-it-real').length, 1);
  assert.equal(example.owner, 'WanJu Cut');
  assert.equal(example.title, 'Makes It Real');
  assert.equal(example.repo, 'https://github.com/AyeSt0/wanju-examples');
  assert.equal(example.path, 'cut/makes-it-real');
  assert.match(example.commit, /^[0-9a-f]{40}$/);
  assert.equal(example.poster, 'look.jpg');
  assert.ok(existsSync(join(root, example.poster)));
  close(example.duration, 103.861333, 'Published duration');
  assert.equal(
    example.video,
    'https://github.com/AyeSt0/wanju-examples/releases/download/cut-makes-it-real-v1/makes-it-real-1080p.mp4',
  );
  assert.equal(example.segments.length, 6);
  let last = 0;
  for (const segment of example.segments) {
    assert.match(segment.title, /[\u3400-\u9fff]/);
    close(segment.from, last, 'Gap between segments');
    assert.ok(segment.to > segment.from);
    last = segment.to;
  }
  close(last, example.duration, 'Final segment duration');
});
