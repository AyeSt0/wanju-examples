// Song-time lyric map for "One Mind, Many Hands" (120 BPM, beat = 0.5 s, bar = 2.0 s).
// Line starts/ends come from the isolated vocal stem (RMS bursts); word starts are taken from
// the stem's syllable bursts where they were clear, otherwise spread by letter weight.
// crew: true = the multi-voice / bass call-and-response answers (they trigger the split screens).

const RAW = [
  // [text, start, end, crew, wordStarts?, zh]
  ['Bench clear', 0.94, 2.02, false, [0.94, 1.41], '台面清空'],
  ['Velvet flat', 2.89, 3.98, false, [2.89, 3.51], '绒布展平'],
  ['Tiny brass spring', 4.93, 6.66, false, [4.93, 5.36, 5.93], '微型黄铜游丝'],
  ['On the mark', 6.91, 7.89, true, [6.91, 7.12, 7.35], '（精准就位）'],

  ['Drop the loupe', 8.89, 9.83, false, [8.89, 9.32, 9.45], '目镜落位'],
  ['Spot the center', 10.92, 12.51, false, [10.92, 11.30, 11.48], '锁定圆心'],
  ['Wheel balanced', 12.92, 14.17, true, [12.92, 13.43], '（摆轮平衡）'],
  ['Fine tweezers', 16.96, 18.17, false, [16.96, 17.47], '细镊轻触'],
  ['Touch the pivot', 18.91, 20.02, false, [18.91, 19.31, 19.47], '点准轴心'],
  ['Ruby set', 20.63, 21.23, true, [20.63, 20.95], '（红宝石落位）'],
  ['One drop of oil', 21.31, 22.36, false, [21.31, 21.55, 21.80, 21.95], '一滴润滑'],
  ['No extra weight', 24.69, 25.93, false, [24.69, 24.95, 25.31], '绝无余重'],
  ['Four pairs working', 26.70, 28.44, false, [26.70, 27.16, 27.51], '四双手并进'],
  ['Parallel speed', 28.91, 30.60, false, [28.91, 29.96], '并行全速'],
  ['Lock the bridge', 30.92, 31.74, true, [30.92, 31.29, 31.45], '（夹板锁紧）'],

  ['One mind, many hands', 31.90, 33.45, false, [31.90, 32.30, 32.75, 33.05], '一心，多手'],
  ['One mind, many hands', 33.45, 35.00, false, [33.45, 33.80, 34.25, 34.60], '一心，多手'],
  ['Zero slack inside the frame', 35.03, 36.70, false, [35.03, 35.40, 35.75, 36.10, 36.30], '框内零旷量'],
  ['Every movement sharp', 36.74, 38.97, false, [36.74, 37.51, 38.40], '每一动都干脆利落'],
  ['One mind, many hands', 39.52, 41.98, false, [39.52, 40.00, 40.50, 41.00], '一心，多手'],
  ['Many hands', 42.26, 43.60, true, [42.26, 42.90], '（多手并行）'],
  ['Clean line through the glass', 43.73, 45.95, false, [43.73, 44.20, 44.53, 45.00, 45.30], '镜面之下，线条利落'],

  ['Snap the plate', 47.00, 48.01, false, [47.00, 47.40, 47.57], '扣合主板'],
  ['Trim the tension', 48.92, 50.58, false, [48.92, 49.30, 49.57], '精调张力'],
  ['Hairline true', 50.99, 52.51, true, [50.99, 51.80], '（丝毫不差）'],
  ['Pass the crown', 52.98, 53.94, false, [52.98, 53.30, 53.54], '装入表冠'],
  ['Seal the bezel', 54.99, 56.19, false, [54.99, 55.41, 55.60], '密闭表圈'],
  ['Pressure checked', 57.02, 58.19, true, [57.02, 57.60], '（气密过检）'],
  ['Wrist in motion', 58.94, 60.75, false, [58.94, 59.37, 59.70], '手腕流转'],
  ['Eyes ahead', 60.98, 62.02, false, [60.98, 61.40], '目光向前'],
  ['No wasted signal', 62.75, 64.46, false, [62.75, 63.00, 63.60], '零冗余信号'],
  ['Right on time', 64.72, 66.22, false, [64.72, 65.10, 65.55], '分秒不差'],
  ['Dial clear', 66.76, 68.17, true, [66.76, 67.58], '（表盘就绪）'],

  ['Think it.', 70.51, 71.06, false, [70.51, 70.83], '构思。'],
  ['Build it.', 71.52, 72.10, false, [71.52, 71.85], '构建。'],
  ['Check it.', 72.47, 72.91, false, [72.47, 72.77], '校验。'],
  ['Done!', 73.03, 73.98, false, [73.03], '搞定！'],
  ['Think it', 74.90, 75.75, true, [74.90, 75.30], '（构思）'],
  ['Build it', 75.85, 76.70, true, [75.85, 76.25], '（构建）'],
  ['Done!', 76.80, 78.10, true, [76.80], '（搞定！）'],
  ['Think it.', 78.49, 79.03, false, [78.49, 78.80], '构思。'],
  ['Build it.', 79.49, 80.11, false, [79.49, 79.80], '构建。'],
  ['Check it.', 80.41, 80.95, false, [80.41, 80.70], '校验。'],
  ['Done!', 80.95, 81.52, false, [80.95], '搞定！'],

  ['One mind, many hands', 85.90, 87.45, false, [85.90, 86.30, 86.75, 87.05], '一心，多手'],
  ['One mind, many hands', 87.45, 89.00, false, [87.45, 87.80, 88.25, 88.60], '一心，多手'],
  ['Zero slack inside the frame', 89.03, 90.70, false, [89.03, 89.40, 89.75, 90.10, 90.30], '框内零旷量'],
  ['Every movement sharp', 90.74, 92.97, false, [90.74, 91.51, 92.40], '每一动都干脆利落'],
  ['One mind, many hands', 93.52, 96.00, false, [93.52, 94.00, 94.50, 95.00], '一心，多手'],
  ['Many hands', 96.26, 97.61, true, [96.26, 96.90], '（多手并行）'],
  ['Clean line through the glass', 97.73, 99.35, false, [97.73, 98.10, 98.40, 98.75, 99.00], '镜面之下，线条利落'],

  ['Case sealed', 99.56, 100.11, false, [99.56, 99.85], '表壳密封'],
  ['Crown tight', 100.95, 102.06, false, [100.95, 101.45], '表冠旋紧'],
  ['Watch it tick', 102.93, 104.05, false, [102.93, 103.30, 103.57], '听它滴答运转'],
  ['On the mark', 104.99, 105.98, true, [104.99, 105.25, 105.50], '（精准就位）'],
];

export const LINES = RAW.map(([text, start, end, crew, starts, zh], i) => {
  const ws = text.split(' ');
  const words = ws.map((w, k) => {
    const s = starts && starts[k] !== undefined ? starts[k] : start + ((end - start) * k) / ws.length;
    const e = k + 1 < ws.length ? (starts && starts[k + 1] !== undefined ? starts[k + 1] : start + ((end - start) * (k + 1)) / ws.length) : end;
    return { w, start: s, end: Math.max(e, s + 0.12) };
  });
  return { i, text, zh: zh || '', start, end, crew, words };
});

/** Lines that overlap [t0, t1) in song seconds. */
export function linesIn(t0, t1) {
  return LINES.filter(l => l.end > t0 && l.start < t1);
}
/** The line being sung at song time t (with a small hold after it ends), or null. */
export function lineAt(t, hold = 0.35) {
  let best = null;
  for (const l of LINES) if (t >= l.start - 0.05 && t < l.end + hold) best = l;
  return best;
}
/** The first line whose text includes s at or after song time from. */
export function findLine(s, from = 0) {
  const q = s.toLowerCase();
  return LINES.find(l => l.start >= from - 0.01 && l.text.toLowerCase().includes(q));
}
/** 0..1 sung progress of a word at t. */
export function wordProgress(w, t) {
  if (t <= w.start) return 0;
  if (t >= w.end) return 1;
  return (t - w.start) / (w.end - w.start);
}

// Section map (song seconds) — each film page plays one of these.
export const SECTIONS = {
  intro: [0, 8], verse1: [8, 24], pre: [24, 32], chorus1: [32, 46],
  verse2: [46, 70], breakdown: [70, 86], final: [86, 99.5], outro: [99.5, 116.768],
};
