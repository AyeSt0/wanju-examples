// Plate `brandout` (BRAND_T → FILM_END): the outro has drawn its one line back into the caret at
// the mark's centre (END_CARD.markC). The caret wakes; then the WanJu Cut mark
// (assets/wanju-cut-v21-color.svg) is drawn, its two signal-coloured shapes strobing in first,
// then the full mark settling to full opacity. Beside it the wordmark "WanJu Cut" is set in
// IBM Plex Mono, with "玩剧剪辑台" beneath it in a CJK-safe system font stack. The mark +
// wordmark group is centred on the frame (see END_CARD in brand.js). No URL is shown; this is a
// derivative example, not the product page.
import { Scene } from '../px/scene.js';
import { Layer2D, clearRT } from '../px/gl.js';
import { LineBatch } from '../px/lines.js';
import { sparkHead } from '../px/motifs.js';
import { F, font } from '../px/type.js';
import { LIN, rgba } from '../px/palette.js';
import { clamp, ease, lerp } from '../px/util.js';
import { CARET_H1 } from './handoff.js';
import { hotType, EDGE_POST } from './leader-kit.js';
import { loadMarkImage, END_CARD } from './brand.js';

const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

const { MARK_H, MARK_W, MARK_X0, TEXT_X0, WORD_LABEL, WS, WORD_ADV, SUB_LABEL, SS, SS_ADV, SUB_FONT } = END_CARD;
const MY = END_CARD.markC.y;
const markCX = END_CARD.markC.x;

export default class BrandOut extends Scene {
  lb = new LineBatch(4000, { screen2D: true, blend: 'add' });
  text = new Layer2D();
  markImg = null; // loaded in init()

  async init() {
    // A failed mark must stop the plate: the end card is the brand, not a blank screen.
    this.markImg = await loadMarkImage();
  }

  render(f, out) {
    const { renderer, comp, start: S0, end: S1 } = this.ctx;
    const t = f.t;

    // timing
    const tWake   = S0 + 0.04;
    const tReveal = tWake  + 0.08;  // mark starts to appear
    const tSettle = tReveal + 0.55; // mark fully opaque, caret hand fades
    const tWord   = tSettle + 0.08; // wordmark types in
    const tSub    = tWord   + 0.32; // sub-title types in
    const fade    = seg(t, S1 - 0.45, S1 - 0.03);

    clearRT(renderer, out, [0, 0, 0]);

    // ---- caret / hand line (at the mark's centre, where the outro parked it)
    const lb = this.lb; lb.clear();
    const wake   = ease.outCubic(seg(t, S0, tWake));
    const handOn = 1 - seg(t, tReveal + 0.05, tReveal + 0.28);
    const up     = ease.outExpo(seg(t, tWake - 0.04, tWake + 0.12));
    const half   = lerp(CARET_H1.h / 2, MARK_H / 2, up);
    const colK   = 1 + 1.5 * up;
    const col    = [LIN.signal[0] * colK, LIN.signal[1] * colK, LIN.signal[2] * colK];
    if (handOn > 0 && t >= S0) {
      lb.seg2(markCX, MY - half, markCX, MY + half, lerp(CARET_H1.w, 5, up), col, (0.85 + 0.15 * wake) * handOn);
      if (up > 0.5) {
        sparkHead(lb, markCX, MY - half, t, 0.7, handOn);
        sparkHead(lb, markCX, MY + half, t, 0.7, handOn);
      }
    }
    lb.render(renderer, out);

    // ---- mark and wordmark
    const L = this.text; L.clear();
    const c = L.ctx;
    const o = 1 - fade;

    // the SVG mark: fade in then hold, with a brief signal flash on its accent shapes
    if (this.markImg && t >= tReveal) {
      const baseA = ease.outCubic(seg(t, tReveal, tSettle)) * o;
      const flashK = Math.exp(-Math.max(0, t - tReveal) * 7); // hot leading edge
      const markY0 = MY - MARK_H / 2;

      if (baseA > 0.01) {
        c.save();
        c.globalAlpha = baseA;
        c.drawImage(this.markImg, MARK_X0, markY0, MARK_W, MARK_H);
        c.restore();
      }
      // signal pulse overlay on first appearance (simulates the "engraved then filled" feeling)
      if (flashK > 0.02) {
        c.save();
        c.globalAlpha = flashK * 0.55 * o;
        c.fillStyle = rgba('signal', 1);
        c.fillRect(MARK_X0, markY0, MARK_W, MARK_H);
        // cut through to show the mark shape by compositing: lighter blend is enough for a flash
        c.globalCompositeOperation = 'destination-in';
        c.drawImage(this.markImg, MARK_X0, markY0, MARK_W, MARK_H);
        c.restore();
      }
    }

    // wordmark "WanJu Cut" — IBM Plex Mono SemiBold, in the group's right text column
    const wordY = MY + WS * 0.28; // baseline: the wordmark sits on the mark's optical centre

    if (t >= tWord) {
      c.font = font(F.mono(600), WS);
      c.textBaseline = 'alphabetic';
      const nW = Math.min(WORD_LABEL.length, Math.floor((t - tWord) / 0.038) + 1);
      for (let k = 0; k < nW; k++) {
        const age = t - (tWord + k * 0.038);
        c.fillStyle = hotType(age, o, 0.3);
        c.fillText(WORD_LABEL[k], TEXT_X0 + k * WORD_ADV, wordY);
      }
    }

    // sub-title "玩剧剪辑台" — CJK stack (IBM Plex Mono has no CJK glyphs)
    if (t >= tSub) {
      c.font = SUB_FONT;
      c.letterSpacing = '3px';
      const subY = wordY + SS + 14;
      const nS = Math.min(SUB_LABEL.length, Math.floor((t - tSub) / 0.055) + 1);
      for (let k = 0; k < nS; k++) {
        const age = t - (tSub + k * 0.055);
        c.fillStyle = hotType(age, o * 0.88, 0.4);
        c.fillText(SUB_LABEL[k], TEXT_X0 + k * SS_ADV, subY);
      }
      c.letterSpacing = '0px';

      // blinking caret after the last character
      const done = nS >= SUB_LABEL.length;
      const blink = !done || Math.floor((t - tSub - SUB_LABEL.length * 0.055) * 2.2) % 2 === 0;
      if (blink) {
        c.fillStyle = rgba('signal', blink ? o : 0.12 * o);
        c.fillRect(TEXT_X0 + nS * SS_ADV + 4, subY - SS * 0.78, 4, SS * 0.95);
      }
    }

    // "derivative example" caption, bottom left, small
    if (t >= tWord) {
      const ca = ease.outCubic(seg(t, tWord, tWord + 0.4)) * o;
      c.font = font(F.mono(400), 12);
      c.letterSpacing = '1px';
      c.fillStyle = rgba('graphite', 0.9 * ca);
      c.textBaseline = 'alphabetic';
      c.fillText('WanJu Cut example · One Prompt · MIT', 64, 1040);
      c.letterSpacing = '0px';
    }

    comp.draw(renderer, L.upload(), out);

    const flash = t > tReveal ? 0.025 * Math.exp(-(t - tReveal) * 28) : 0;
    return { ...EDGE_POST, bloom: 0.62, halation: 0.26, flash };
  }
}
