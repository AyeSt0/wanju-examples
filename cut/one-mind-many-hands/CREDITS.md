# 来源与许可

## 原始工程

**One Mind, Many Hands** 是 **玩剧助理（WanJu Bot）官方品牌曲 MV**，使用 **玩剧剪辑（WanJu Cut）** 创作的原生 8 幕 Three.js + 多智能体精密制表主题代码动画短片。本目录完整保留其 `film.html`、8 幕场景（`s01-intro.html` 至 `s08-outro.html`）、`shared/` 渲染与歌词数据模块、`assets/` 音视频与品牌图形以及封面图，不改动动画逻辑与画面。未收录本地 `.film/` 缓存、临时目录、冗余分轨压缩包或成片 MP4；1080p 在线成片单独通过 GitHub Release 分发。

工程代码与本目录文档采用 MIT 许可，详见 [LICENSE](LICENSE)。该许可不将下列第三方字体、音频、媒体或品牌标志改为 MIT。

## 音频与媒体

`assets/One Mind, Many Hands.wav`、`assets/One Mind, Many Hands_tracks/*.m4a`、封面图与独立 1080p 成片由玩剧项目拥有者提供，供本示例展示与复制编辑（主音轨 WAV 仅作无损元数据清洗，未重编码）。未经项目拥有者书面许可，不得扩大上述音频与媒体的再许可或商业转售范围。`shared/audio-data.js` 保留按分轨预提取的 30 Hz 音频包络数据。

## 第三方渲染库与字体

- **Three.js (r170)** 与 `shared/vendor/addons/`（`FontLoader.js`、`RoomEnvironment.js`、`RoundedBoxGeometry.js`、`TextGeometry.js`、`helvetiker_bold.typeface.json`）：采用 MIT 许可，Copyright © 2010-2024 three.js authors。
- **`assets/fonts/` 中的本地 TTF 字体**：
  - **Archivo**（`Archivo-VF.ttf`）：Copyright 2020 The Archivo Project Authors。
  - **Cormorant Garamond**（`CormorantGaramond-Italic.ttf`）：Copyright 2015 The Cormorant Project Authors。
  - **IBM Plex Mono**（`IBMPlexMono-Regular.ttf`、`IBMPlexMono-Medium.ttf`、`IBMPlexMono-SemiBold.ttf`）：Copyright 2017 IBM Corp. All rights reserved. Reserved Font Name "Plex"。

完整字体版权通知与 **SIL Open Font License, Version 1.1** 正文保存在 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。上述字体继续适用 OFL 1.1，而非工程代码的 MIT。

## 品牌资产

`assets/logo/` 中的玩剧（WanJu）与玩剧助理（WanJu Bot）矢量标志属于玩剧品牌资产，仅用于本示例的品牌呈现。工程代码的 MIT 许可不授予相关商标权，不授权将其作为其他产品的身份标志。
