// Exact Vocals-stem-aligned bilingual cinema subtitles for WanJu Director — "Makes It Real"
// Timestamps calibrated directly against Makes It Real_vocals.m4a (100 Hz RMS vocal onset analysis)

export const SUBTITLES = [
  // [Verse 1]
  { section: 'verse1', start: 1.20, end: 4.40, en: 'Give her a secret, give him a past', zh: '给她一个秘密，给他一段过往' },
  { section: 'verse1', start: 5.25, end: 8.30, en: 'Make this moment feel like the last', zh: '让这一刻，像最后一次那样' },
  { section: 'verse1', start: 9.18, end: 12.10, en: 'Put a little rain outside', zh: '窗外下点微雨' },
  { section: 'verse1', start: 13.02, end: 16.05, en: "Give them something they can't hide", zh: '给他们一些，藏不住的心事' },

  // [Pre-Chorus]
  { section: 'prechorus', start: 16.85, end: 19.98, en: 'Move a little closer now', zh: '再靠近一点' },
  { section: 'prechorus', start: 20.75, end: 24.05, en: 'Let their silence tell us how', zh: '让沉默替我们开口' },

  // [Chorus 1]
  { section: 'chorus1', start: 25.10, end: 28.48, en: 'Pull them in, hold their breath', zh: '把人拉进戏里，屏住呼吸' },
  { section: 'chorus1', start: 28.56, end: 32.55, en: 'Make a shadow feel like flesh', zh: '让一道影子，长出血肉与温度' },
  { section: 'chorus1', start: 32.85, end: 38.35, en: 'Make them stay, make them believe', zh: '留住他们，让他们相信' },
  { section: 'chorus1', start: 38.70, end: 42.30, en: "Give them a room they don't want to leave", zh: '给他们一间，不愿离开的屋子' },

  // [Verse 2]
  { section: 'verse2', start: 43.06, end: 46.20, en: "Build a street that doesn't exist", zh: '搭一条不存在的街' },
  { section: 'verse2', start: 46.88, end: 50.05, en: 'Light a room with a midnight wish', zh: '用午夜的心愿，点亮一盏灯' },
  { section: 'verse2', start: 50.78, end: 54.20, en: 'Let the camera find her face', zh: '让镜头找到她的脸' },
  { section: 'verse2', start: 55.06, end: 58.30, en: 'Leave a little empty space', zh: '留一点空白，给空气呼吸' },

  // [Bridge]
  { section: 'bridge', start: 58.48, end: 61.10, en: 'No words.', zh: '不必台词。' },
  { section: 'bridge', start: 62.15, end: 63.20, en: 'Just a look.', zh: '一个眼神。' },
  { section: 'bridge', start: 63.78, end: 66.15, en: 'Hold it.', zh: '停住。' },
  { section: 'bridge', start: 67.70, end: 70.15, en: 'Hold it.', zh: '再停一拍。' },

  // [Final Chorus]
  { section: 'final-chorus', start: 70.66, end: 74.62, en: 'Pull them in, hold their breath', zh: '把人拉进戏里，屏住呼吸' },
  { section: 'final-chorus', start: 74.86, end: 77.95, en: 'Make a shadow feel like flesh', zh: '让一道影子，长出血肉与温度' },
  { section: 'final-chorus', start: 78.15, end: 82.80, en: 'It may be fiction, but what they feel', zh: '故事或许是虚构的，但心动不是' },
  { section: 'final-chorus', start: 83.66, end: 86.18, en: "That's the part that makes it real", zh: '正是那份感受，让一切成真' },
  { section: 'final-chorus', start: 86.32, end: 91.65, en: 'It may be fiction, but what they feel', zh: '故事或许是虚构的，但心动不是' },
  { section: 'final-chorus', start: 93.30, end: 96.55, en: "That's the part that makes it real", zh: '正是那份感受，让一切成真' },

  // [Spoken Outro]
  { section: 'outro', start: 98.48, end: 99.92, en: 'And...', zh: '好……' },
  { section: 'outro', start: 100.133, end: 100.467, en: 'Cut.', zh: '卡。', crisp: true },
];

export function activeSubtitle(t) {
  for (let i = 0; i < SUBTITLES.length; i++) {
    const s = SUBTITLES[i];
    if (s.crisp) {
      // Razor-sharp instant snap-in & snap-off synchronized to the exact hard-cut frame!
      if (t >= s.start && t < s.end) return { ...s, alpha: 1.0 };
      continue;
    }
    const fadeInDur = 0.14;
    const fadeOutDur = 0.18;
    const nextStart = i + 1 < SUBTITLES.length ? SUBTITLES[i + 1].start - 0.03 : 9999;
    const t0 = s.start - 0.04;
    const t1 = Math.min(s.end + 0.14, nextStart);
    if (t >= t0 && t < t1) {
      const aIn = Math.max(0, Math.min(1, (t - t0) / fadeInDur));
      const aOut = Math.max(0, Math.min(1, (t1 - t) / fadeOutDur));
      return { ...s, alpha: aIn * aOut };
    }
  }
  return null;
}
