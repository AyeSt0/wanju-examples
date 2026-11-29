# One Prompt — WanJu Cut example

![One Prompt cover](look-stage3.jpg)

A 90-second lyric music video where every frame is code: typography, 3D, light, particles and the
cut on the beat, drawn in the browser by WebGL and Canvas 2D. The film plays from the source
pages; the song and the frame atlas are bundled assets.

This is a derivative example for **WanJu Cut / 玩剧剪辑台**. It is based on the upstream
`openfilm/examples` One Prompt film (commit `7cd73bbfef6c690307ba316cc0dd62264f785138`), with the
on-screen prompt readout reframed as editing vocabulary. WanJu Cut's `#FF4A6E` leads the live
graphics and glow; the slashed typing caret becomes the timeline playhead and closes into the
official light-on-dark WanJu Cut mark.

The song (`assets/one-prompt.mp3`), lyrics, and shot structure are unchanged from the upstream
source. See [CREDITS.md](CREDITS.md) for all attributions and licenses.

## Finished film

[Download the 90.9-second stage-three render](https://github.com/AyeSt0/wanju-examples/releases/download/cut-one-prompt-stage3/wanju-cut-preview-stage3.mp4)
from the [GitHub Release](https://github.com/AyeSt0/wanju-examples/releases/tag/cut-one-prompt-stage3).
The [stage-two release](https://github.com/AyeSt0/wanju-examples/releases/tag/cut-one-prompt-stage2) remains available.
The WanJu Cut Gallery reads the preview URL from the remote `cut/index.json`; update that index to
change the video shown without changing the app. Configure Studio's server-side
`OPENFILM_EXAMPLES_INDEX` to `https://raw.githubusercontent.com/AyeSt0/wanju-examples/main/cut/index.json`
once; the example and its preview URL then remain remote data.

## Run it

Serve the folder from any static HTTP server and open `film.html`, or open any section page on its
own. Because the pages load three.js from jsDelivr, the first open needs a network connection.

Using Node.js (`npx serve` defaults to port 3000):

```sh
npx serve .
# open http://localhost:3000/film.html
```

Using Python (port 8080):

```sh
python -m http.server 8080
# open http://localhost:8080/film.html
```

One section at a time:

```sh
npx serve .
# open http://localhost:3000/verse.html   (prompt, ridge, city)
# open http://localhost:3000/outro.html   (outro + WanJu Cut end card)
```

The `openfilm` CLI (a third-party optional tool from the upstream `openfilm/examples` project)
can render the film to video or extract stills, because the section pages use the same
`window.film` protocol. Run from this folder. The CLI's `open` subcommand resolves names
against the upstream openfilm registry and will not find this derivative; use `render` or
`look` directly instead:

```sh
# render to video (requires the openfilm CLI)
npx openfilm render                      # one-prompt.mp4, 1920×1080, 30 fps
npx openfilm render --blur               # with motion blur

# extract stills (useful for choosing a cover)
npx openfilm look 0-90                   # dense contact sheet across the full 90 s
npx openfilm look 33.5                   # single frame at 33.5 s
```

## How it is built

`film.html` cuts eight pages together, one per section of the song, and plays the song under them:

| Page | Song | Plates (shots) |
| --- | --- | --- |
| `intro.html` | 0 – 7.5 s | "One line": the film's end run backwards, the title as a construction drawing |
| `verse.html` | 7.5 – 26.2 s | the prompt, a ridgeline plot of the song, the model city |
| `pre-chorus.html` | 26.2 – 30.6 s | "Lights, camera, action!": a lamp, a lens, a slate |
| `chorus.html` | 30.6 – 46.3 s | the hook, the zoetrope, the projector beam, the marquee |
| `verse-2.html` | 46.3 – 60.6 s | the painted sky, the mixing desk, the stadium |
| `drop.html` | 60.6 – 68.5 s | the edit timeline: "Cut! Cut! On the beat!" |
| `final-chorus.html` | 68.5 – 85.2 s | the hook again, the globe at night, the premiere |
| `outro.html` | 85.2 – 90.9 s | "All it took was one line", then the WanJu Cut mark |

Each page calls `section('…')` from `src/section.js`, which runs the film engine (`src/px/`) on
that section's plates and draws song time `start + t` for the page's own time `t`. Every plate is
a pure function of song time, so the same moment always draws the same picture.

| Path | What it is |
| --- | --- |
| `src/plates/<plate>.js` | One shot, with helpers in `<plate>-*.js`. |
| `src/plates/timeline.js` | Which plate plays when, and which section it belongs to. |
| `src/plates/handoff.js` | The cuts (each on the beat before a line) and what is on screen at each one. |
| `src/lyrics.js` | Every sung word with its start and end (`WORDS`), the lines (`LINES`), 122 BPM. |
| `assets/data/audio.json` | The song's beats, kick/snare/hat onsets, band envelopes. |
| `assets/data/film-sheet.jpg` | A frame every 24th of a second, shown inside the final-chorus letters. |
| `src/px/` | The engine: render targets, post chain (bloom, halation, grain), type, strokes. |

## WanJu Cut–specific changes

| File | Change |
| --- | --- |
| `src/px/palette.js`, `src/px/post.js` | Accent and glow use WanJu Cut `#FF4A6E` and its tints. |
| `src/plates/prompt-data.js` | Token distribution labels replaced with editing vocabulary (cut, frame, clip, trim…). |
| `src/plates/prompt.js` | On-screen readout strings reframed as timeline/editing semantics. |
| `src/plates/brand.js` | Shared slashed caret, mark outline and SVG loader. |
| `src/plates/brandout.js` | End card: official dark-surface mark, bilingual wordmark and original attribution. |

## Rendered assets

`look-stage3.jpg` is the Gallery cover extracted from this render. `assets/data/film-sheet.jpg`
is the 48×45 atlas of 2,160 frames sampled at 24 fps from the first 90 seconds; the final chorus
shows it inside the letters. After changing the shots, palette or branding, render first with a
blank placeholder atlas, rebuild the atlas from that pass, then render the finished video and
choose a cover from it. Give a changed cover a new filename in the remote index so older Cut
builds do not show their bundled copy of the previous cover.

## Customise it

- **Prompt vocabulary.** `src/plates/prompt-data.js` — `TOKS` controls the token distribution
  popups; `LAYERS` names the 24 edit-layer planes the letters fall through.
- **Colours.** `src/px/palette.js` — `HEX.signal` is the caret/accent colour; the rest of the
  palette is shared by all plates.
- **A shot.** Edit its plate; the page redraws. `npx openfilm look 33.5` renders one moment,
  `npx openfilm look 30-34` a dense sheet.
- **The cut.** Change the boundary in `src/plates/handoff.js` and update the matching `at` in
  `film.html` (the section times are those of `sectionSpan` in `src/plates/timeline.js`).

License: see [LICENSE](LICENSE) and [CREDITS.md](CREDITS.md). The MIT license applies to the
example code and song; separately licensed fonts and the official WanJu Cut mark are excluded.
