# One Mind, Many Hands

**玩剧助理（WanJu Bot）官方品牌曲 MV · 使用玩剧剪辑创作**

约 116.768 秒、8 幕 Three.js + 多智能体协作主题代码动画音乐短片，保留玩剧剪辑（WanJu Cut）原生可编辑工程结构、分轨包络数据、逐词同步歌词模块、本地字体与品牌图形，不改动画代码与视觉呈现。

## 在玩剧剪辑中使用

在玩剧剪辑项目首页的「示例」中选择 **One Mind, Many Hands**，可在线预览 1080p 成片，也可通过「复制」获取独立可编辑工程。在线成片与工程源码分开分发，本目录不包含 MP4。

- 入口：`film.html`，依次编排 `s01-intro.html` 至 `s08-outro.html` 共 8 幕 HTML 场景。
- 共享渲染与数据：`shared/` 包含 Three.js（`shared/vendor/`）、精密制表舞台与镜头模块（`horology-engine.js`、`three-stage.js`、`bot-squad.js`、`cinema-post.js`、`kinetic.js`、`movement.js`）、30 Hz 音频包络（`audio-data.js`）与逐词歌词时间轴（`lyrics.js`）。
- 音频：`assets/One Mind, Many Hands.wav` 为 48 kHz 无损主音轨（已无损清洗元数据，零重编码）；`assets/One Mind, Many Hands_tracks/` 保留四条 `.m4a` 分轨素材（bass / drums / other / vocals），未额外叠加进主时间线。
- 字体：`assets/fonts/` 的本地 TTF 字体与 `OFL.txt`，不依赖在线字体服务。
- 封面：`look.jpg`（1568×882）用于示例卡片；`assets/wanju-bot-one-mind-many-hands-cover.jpg` 为原工程随附封面。

直接获取仓库时，可在玩剧剪辑中打开本目录的 `film.html`。源码属于网页代码动画工程，不能将 HTML 当作 MP4 在普通视频播放器中播放。

## 在线成片

[1080p 预览（单独的 GitHub Release）](https://github.com/AyeSt0/wanju-examples/releases/download/cut-one-mind-many-hands-v1/one-mind-many-hands-1080p.mp4)。示例列表从远程 `cut/index.json` 读取该成片地址与分段信息。

参考成片规格：1920×1080、30 fps、H.264 / AAC（faststart 2s-GOP 在线优化版）、时长 116.768 秒、48,546,361 字节。SHA-256：`412d38f73416933fd1092ab82a10e84ae5235d7aecfab878036ba781911004b5`。

| 幕 | 场景文件 | 起点（秒） | 终点（秒） |
| --- | --- | ---: | ---: |
| 引子 | `s01-intro.html` | 0 | 8.0 |
| 第一段主歌 | `s02-verse1.html` | 8.0 | 24.0 |
| 预副歌 | `s03-prechorus.html` | 24.0 | 32.0 |
| 第一段副歌 | `s04-chorus1.html` | 32.0 | 46.0 |
| 第二段主歌 | `s05-verse2.html` | 46.0 | 70.0 |
| 间奏协同 | `s06-breakdown.html` | 70.0 | 86.0 |
| 最终副歌 | `s07-final-chorus.html` | 86.0 | 99.5 |
| 尾声 | `s08-outro.html` | 99.5 | 116.768 |

工程时间线与无损主音轨时长精确一致（116.768 秒）。来源与许可边界见 [CREDITS.md](CREDITS.md)。本示例不包含 `.film` 本地缓存、临时目录或私人路径。
