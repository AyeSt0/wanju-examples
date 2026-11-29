import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { drawCutCaret } from './one-prompt/src/plates/brand.js';
import { heatLin } from './one-prompt/src/plates/mix-kit.js';
import { HEX, LIN, RGB, rgba } from './one-prompt/src/px/palette.js';

test('the Cut accent and the dark-surface mark agree', () => {
  assert.equal(HEX.signal, '#FF4A6E');
  assert.deepEqual(RGB.signal, [255, 74, 110]);
  assert.equal(rgba('signal', 0.5), 'rgba(255,74,110,0.5)');
  assert.equal(rgba('#F2F4F3'), 'rgba(242,244,243,1)');
  const mark = readFileSync(new URL('./one-prompt/assets/wanju-cut-v21-color-on-dark.svg', import.meta.url), 'utf8');
  assert.deepEqual([...mark.matchAll(/fill="(#[0-9A-F]+)"/g)].map((match) => match[1]), ['#F2F4F3', HEX.signal, HEX.signal]);
});

test('the audio meter glow cools toward the Cut accent', () => {
  const [r, g, b] = heatLin(0.4);
  assert.ok(b > g);
  assert.ok(Math.abs(b / r - LIN.signal[2]) < 0.002);
});

test('the caret has a separated diagonal shard within its height', () => {
  const calls = [];
  const ctx = Object.fromEntries(['fillRect', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill'].map((name) => [
    name, (...args) => calls.push([name, ...args]),
  ]));
  drawCutCaret(ctx, 100, 100, 20, 0, 'transparent');
  assert.deepEqual(calls, []);
  drawCutCaret(ctx, 100, 100, 20, 50, rgba('signal'));
  assert.deepEqual(calls, [
    ['fillRect', 93, 75, 14, 30], ['beginPath'], ['moveTo', 97, 110],
    ['lineTo', 120, 113], ['lineTo', 108.4, 125], ['lineTo', 86.4, 125],
    ['closePath'], ['fill'],
  ]);
});
