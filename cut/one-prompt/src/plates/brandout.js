// Plate `brandout`: the typing/playhead motif slides into the accent shapes of the dark-surface
// WanJu Cut mark, then the bilingual wordmark and adaptation credit settle beside it.
import { Scene } from '../px/scene.js';
import { Layer2D, clearRT } from '../px/gl.js';
import { LineBatch } from '../px/lines.js';
import { sparkHead } from '../px/motifs.js';
import { F, font } from '../px/type.js';
import { LIN, rgba } from '../px/palette.js';
import { clamp, ease, lerp } from '../px/util.js';
import { CARET_H1 } from './handoff.js';
import { hotType, EDGE_POST } from './leader-kit.js';
import { drawCutCaret, loadMarkImage, END_CARD } from './brand.js';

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
    const tReveal = S0 + 0.24;
    const tSettle = S0 + 0.67;
    const tWord   = tSettle + 0.08; // wordmark types in
    const tSub    = tWord   + 0.32; // sub-title types in
    const fade    = seg(t, S1 - 0.45, S1 - 0.03);

    clearRT(renderer, out, LIN.ink);

    // The closing caret moves from the hand-off position into the logo's accent shapes.
    const move = ease.inOutCubic(seg(t, S0, tReveal + 0.12));
    const cx = lerp(markCX, END_CARD.accentC.x, move);
    const cy = lerp(MY, END_CARD.accentC.y, move);
    const h = lerp(CARET_H1.h, MARK_H / 2, move);
    const handOn = 1 - seg(t, tReveal + 0.05, tReveal + 0.25);
    const lb = this.lb; lb.clear();
    if (handOn > 0 && move > 0) {
      sparkHead(lb, cx, cy - h / 2, t, 0.75, handOn * move);
    }
    lb.render(renderer, out);

    // ---- mark and wordmark
    const L = this.text; L.clear();
    const c = L.ctx;
    const o = 1 - fade;
    drawCutCaret(c, cx, cy, CARET_H1.w, h, rgba('signal', handOn * o));

    // The official mark is displayed without recolouring it.
    if (this.markImg && t >= tReveal) {
      c.save();
      c.globalAlpha = ease.outCubic(seg(t, tReveal, tSettle)) * o;
      c.drawImage(this.markImg, MARK_X0, MY - MARK_H / 2, MARK_W, MARK_H);
      c.restore();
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
        drawCutCaret(c, TEXT_X0 + nS * SS_ADV + 7, subY - SS * 0.3, 6, SS * 0.95, rgba('signal', o));
      }
    }

    // "derivative example" caption, bottom left, small
    if (t >= tWord) {
      const ca = ease.outCubic(seg(t, tWord, tWord + 0.4)) * o;
      c.font = font(F.mono(400), 15);
      c.letterSpacing = '1px';
      c.fillStyle = rgba('ash', 0.9 * ca);
      c.textBaseline = 'alphabetic';
      c.fillText('One Prompt / Adapted from OpenFilm contributors', 64, 1040);
      c.letterSpacing = '0px';
    }

    comp.draw(renderer, L.upload(), out);

    const flash = t > tReveal ? 0.025 * Math.exp(-(t - tReveal) * 28) : 0;
    return { ...EDGE_POST, bloom: 0.62, halation: 0.26, flash };
  }
}
