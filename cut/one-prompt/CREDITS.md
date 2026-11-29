# Credits

## Derivative notice

This is a derivative example for WanJu Cut / 玩剧剪辑台, based on the upstream
`openfilm/examples` One Prompt film (commit `7cd73bbfef6c690307ba316cc0dd62264f785138`,
MIT). Changes from the upstream source: the accent palette and lighting, the typing/playhead
motif, on-screen prompt and readout vocabulary, and the end-card. The original song, lyrics,
timing data, shot structure, and rendering engine are retained. All original author attributions and license
notices below are preserved in full.

The accompanying `LICENSE` applies to the example code and song. The font files and official
WanJu Cut mark are governed by the separate licenses and terms listed below.

## The song

`assets/one-prompt.mp3`, "One Prompt", was made with [ElevenLabs Music](https://elevenlabs.io/music)
by the OpenFilm contributors for the upstream film; the word timings in `src/lyrics.js` come from
that generation. Like the rest of this example, it is under the MIT license.

`assets/data/audio.json` (beats, onsets and band envelopes) was computed from the song.

## Code

- The film engine in `src/px/` is derived from [pdoom-video](https://github.com/mexicat/pdoom-video)
  © 2026 Giacomo Magnanini, MIT ([src/px/LICENSE-pdoom-video.txt](src/px/LICENSE-pdoom-video.txt)).
- [three.js](https://threejs.org) 0.184.0, MIT, loaded by the pages from jsDelivr.

## Fonts

All in `assets/fonts/` unless noted. License texts and copyright notices are in
[assets/fonts/OFL.txt](assets/fonts/OFL.txt).

| Font | Files | License |
| --- | --- | --- |
| [Archivo](https://github.com/Omnibus-Type/Archivo) © 2020 The Archivo Project Authors | `Archivo-VF.ttf` | SIL Open Font License 1.1 |
| [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack) © 2017 The Archivo Black Project Authors | `src/font-archivo-black.js` (its outlines as a three.js typeface) | SIL Open Font License 1.1 |
| [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) © 2015 The Cormorant Project Authors | `CormorantGaramond-Italic.ttf` | SIL Open Font License 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) © 2017 IBM Corp., Reserved Font Name "Plex" | `IBMPlexMono-Regular.ttf`, `-Medium.ttf`, `-SemiBold.ttf` | SIL Open Font License 1.1 |
| Hershey Sans, from [Hershey Text](https://gitlab.com/oskay/svg-fonts) by Windell H. Oskay | `stroke/HersheySans1.svg` | The Hershey Fonts license (below) |

The Hershey Fonts were originally created by Dr. A. V. Hershey while working at the U. S. National
Bureau of Standards. The format of the font data in this distribution was originally created by
James Hurt, Cognition, Inc., 900 Technology Park Drive, Billerica, MA 01821. The full notice is in
the font file's metadata.

## The WanJu Cut mark

`assets/wanju-cut-v21-color-on-dark.svg` is the official WanJu Cut / 玩剧剪辑台 mark for dark surfaces. It is owned by
the WanJu brand and is **not** covered by the MIT license that applies to this example's code
and song. It is supplied here solely for display in the end-card of this derivative example;
its paths and colours are not modified by any source file in this example.

Downstream copies of this example should retain this notice. Any standalone reproduction or
redistribution of the mark outside the context of this example requires separate permission
from the WanJu brand owners (玩剧).
