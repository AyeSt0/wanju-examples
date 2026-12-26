# 来源与许可

## 原始工程

**Makes It Real** 是 **玩剧导演（WanJu Director）官方品牌曲 MV**，使用 **玩剧剪辑（WanJu Cut）** 创作的影视多轨混剪 + 动态电影画幅 HUD 混合工程示例。本目录保留可完整复现与二次编辑的 `film.html` 双轨时间线、`scenes/director-overlay.html` 动态画幅/监视器 HUD/字幕/落版层、`shared/` 音频包络与声轨对齐双语字幕模块、`shaders/transitions-webgl2.html` 转场着色器参考源码、10 条轻量 1080p 真 30fps 视频轨道（`assets/clips/c01..c10.mp4`）、清洗元数据后的 48 kHz 主音轨（`assets/Makes It Real.m4a`）及封面图（`look.jpg`）。未收录本地 `.film/` 缓存、临时目录或根级渲染成品 MP4；高码率 1080p 在线成片单独通过 GitHub Release 分发。

其中 `c01`、`c02`、`c04` 三条视频轨道中已预烘焙三套按画面视觉中心定制的 WebGL2 色彩流动 / 像素级联转场效果（完整 GLSL 源码随附于 `shaders/transitions-webgl2.html`）；其余多轨叠化剪辑、动态 `2.14:1 → 16:9` IMAX 画幅展开、导演监视器读数、双语字幕、`100.467s` 精准硬切黑场及片尾品牌落版均在玩剧剪辑中 100% 实时可改可重渲。

工程代码与本目录文档采用 MIT 许可，详见 [LICENSE](LICENSE)。该许可不将下列第三方字体、音频、媒体或品牌标志改为 MIT。

## 音频与媒体

`assets/Makes It Real.m4a`、`assets/clips/*.mp4`、封面图 `look.jpg` 与独立 1080p 成片由玩剧项目方创作并授权随本示例公开分发，供展示与复制编辑（主音轨已清除历史元数据并按 `-14.16 LUFS / -1.46 dBTP` 广播响度规范化；10 条视频片段已做轻量编辑码率压缩并保留 `30 fps / 0-B-frame` 帧精准拖动能力）。未经项目拥有者书面许可，不得扩大上述音频与媒体的再许可或商业转售范围。`shared/audio-data.js` 保留按分轨预提取的 30 Hz 音频包络数据。

## 第三方字体

- **`assets/fonts/` 中的本地 TTF 字体**：
  - **Archivo**（`Archivo-VF.ttf`）：Copyright 2020 The Archivo Project Authors。
  - **IBM Plex Mono**（`IBMPlexMono-Regular.ttf`、`IBMPlexMono-SemiBold.ttf`）：Copyright 2017 IBM Corp. All rights reserved. Reserved Font Name "Plex"。

完整字体版权通知与 **SIL Open Font License, Version 1.1** 正文保存在 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。上述字体继续适用 OFL 1.1，而非工程代码的 MIT。

## 品牌资产

`assets/logo/` 中的玩剧（WanJu）与玩剧导演（WanJu Director）矢量标志属于玩剧品牌资产，仅用于本示例的品牌呈现。工程代码的 MIT 许可不授予相关商标权，不授权将其作为其他产品的身份标志。
