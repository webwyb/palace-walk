# 云游故宫 宣传片 · 设计 spec

模式：自主自由创作（用户选择）。1920×1080 · 30fps · 2205 帧（73.5s）· 中文。

## 1. 产品简报

- **产品**：云游故宫（palace-walk），Three.js + WebGL 2 的紫禁城三维漫游网页，单个约 14 MiB 的 HTML，无需后端，可离线打开。站点 https://yunyou.binnwu.top/ ，仓库 github.com/webwyb/palace-walk。
- **受众**：对故宫/中国古建筑感兴趣的普通用户，以及对 WebGL/前端技术感兴趣的开发者（GitHub 访客）。
- **用途**：项目推广（社交平台、README 宣传片）。
- **核心卖点（必须展示）**：
  1. 浏览器里实时渲染的整座宫城（俯瞰 → 落进太和殿）
  2. 可走近细看（太和殿宝座、藻井、九龙壁、亭台）
  3. 十二时辰光影（午后 → 黄昏 → 入夜点灯）
  4. 天气（晴 / 雪 / 微雨）
  5. 舆图寻路 + 地面金线步行（真实 UI 操作）
  6. 时辰与天气面板（真实 UI 操作）
  7. 一键留影（真实 UI 操作）
  8. 单个 HTML、无需后端、离线可用
  9. 访问地址与仓库

## 2. 需求到执行决策表

| 需求 / 约束 | 执行决策 |
| --- | --- |
| 形象展示真实站点 | 三维画面全部由站点自身渲染：`?review` 模式的 `window.review.view.render(pose,t)` 逐帧确定性渲染（promo/capture/render.mjs）；UI 段为真实 Chromium(Metal) 录屏（CDP screencast → 按时间戳重采样 30fps） |
| 数据安全 | 站点无用户数据、无登录；画面内只有公开站点内容与公开域名 |
| 时长 | ~73.5s，功能多，按"放慢/停留"偏好给足呼吸 |
| 音频 | 不用 BGM：库内 BGM 为 tech-house/hip-hop，与宫城气质冲突。改用**站点自身的 WebAudio 声景**（风、鸟、雨、脚步，直接从网页录制）做环境床 + 电影系 SFX 钉帧。因无 BGM，只交付一个版本 |
| 视觉语言 | 全部取自产品：ui.css tokens + 题字 Ma Shan Zheng + 云游印章 |

## 3. 视觉方向与 tokens

方向「墨金宫阙」：暖墨底、象牙白字、鎏金强调、朱红点睛，与站点 UI 的深色玻璃面板一致。（备选「宣纸水墨」因站点本身是暗色 UI 而放弃。）

- 色：ink `#201d19` / inkDeep `#14110e` / ivory `#fff9e9` / gilt `#edd1a0` / vermilion `#b53928` / glass `rgba(34,30,27,.88)`（均来自 src/ui.css）；匾额底 lacquer `#1d2440`（太和殿匾额的青地金字）。
- 字：中文 `Songti SC` 系（站点 `--type`），题字 Ma Shan Zheng（站点题字同款，OFL），拉丁/网址 Georgia（站点数字字体）。
- 动效性格：「精致高端」预设——主时长 ~48f 级运镜、入场 ease-out、过冲 ≤1.02（印章落印除外，落地隐喻用 overshoot）。三个词：沉静、温润、庄重。
- styleframe：跳过独立 HTML styleframe，理由——视觉全部继承站点现成设计系统，并以 Remotion 静帧（out/qa/）直接验证。

## 4. 功能到镜头映射

| 功能 | 镜头卡 / 变体 | 参考实现 |
| --- | --- | --- |
| 品牌开场 | opening/brand-ink-open | demos/typography/brand-ink-open/BrandInkOpen.tsx |
| 所有字幕 | typography/blur-slide | demos/typography/blur-slide/BlurSlide.tsx |
| 宝座 → 角楼换景 | transition/print-texture-transitions · ink-bleed-reveal | demos/transition/print-texture-transitions/InkBleedReveal.tsx |
| 晴 / 雪对比 | data/before-after-slider-scrub | demos/data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx |
| 网页 UI 段入场 | camera/overhead-camera-moves · tilt-reveal | demos/camera/overhead-camera-moves/TiltReveal.tsx |
| 收尾匾额 | effects/light-play-moves · sheen-sweep | demos/effects/light-play-moves/SheenSweepRetry.tsx |
| 俯瞰、推近、时辰、细节、远望 | 无卡：引擎内真实三维运镜（Catmull-Rom 路径 + smootherstep） | promo/capture/shots.json |

光效合计 2 次（ink-bleed 不计光效；sheen 1 次 + tilt 无额外光带），介质系转场 1 次。

## 5. 分镜（帧级）

| # | 帧 | 镜头 | 关键动效 / 素材 | 字幕 | SFX / 声床 |
| --- | --- | --- | --- | --- | --- |
| 1 | 0–120 | 开场 | 十字描画 → 故宫逐字压印 → 云游印章落印 → 副标打字 → 满 1s hold → 上浮消散 | 紫禁城 · 三维光影漫游 | transition-soft、typewriter-hit-soft、air-woosh-deep；环境床从第 10 帧淡入 |
| 2 | 120–300 | 俯瞰入画 | aerial.mp4：俯视全城 → 沿中轴降到太和殿前 | 入画｜在浏览器里，云游紫禁城 | 环境床（风鸟） |
| 3 | 300–450 | 登殿 | taihe.mp4（270f，带速度切入）：穿过前庭推到殿门，长焦推近宝座与仙鹤 | 登殿｜走到殿门前，看宝座盘龙 | air-woosh-quick |
| 4 | 450–700 | 时辰 | 墨渗揭示（宝座继续缓推 → 角楼），66–98f 叠素层消除亮度跳变；tower.mp4：午后 → 黄昏 → 入夜点灯 | 时辰｜十二时辰，光影流转 | water-drop-cave（墨滴） |
| 5 | 700–850 | 天气 | 晴/雪同机位双渲染，拉杆快甩慢扫 | 天气｜晴、雨、雪，一键切换（加深底衬） | whoosh-fast、switch-tap |
| 6 | 850–1180 | 寻路 | 浏览器窗 tilt-reveal → 推近舆图：步行 → 宫苑 → 九龙壁（约 374 米）→ 出发 → 拉回看金线步行（去重帧，消除 25Hz 卡顿） | 舆图寻路，沿金线漫步 | 5 次点击拟音（按画面响应帧对齐），脚步声床 |
| 7 | 1180–1355 | 落雨（界面） | 推近时辰面板：拖到戌时 → 开微雨，保持推近直接硬切 | 拖动时辰，一键落雨 | 点击拟音，雨声床 |
| 8 | 1355–1485 | 落雨（全屏） | rainSpout.mp4：雨中三台，螭首出水，镜头缓推 | — （留白呼吸） | air-woosh-quick，雨声床 |
| 9 | 1485–1725 | 细节 | 藻井盘龙 / 九龙壁 / 浮碧亭 / 畅音阁，各 60f 硬切 | 细节｜藻井、九龙壁、亭台楼阁 | air-woosh-quick，环境床 |
| 10 | 1725–1845 | 留影 | 浮碧亭点相机 → 留影预览 | 一键留影 | camera-shutter-vintage |
| 11 | 1845–2025 | 一页 | 景山南望长焦缓推 | 一页｜一个 HTML 文件，整座宫城 | transition-soft、riser-woosh 起 |
| 12 | 2025–2205 | 收尾 | 匾额升起 → 印章 → 扫光一次 → 网址/仓库 → hold > 1s | yunyou.binnwu.top · github.com/webwyb/palace-walk | riser 峰值 = impact-deep-whoosh 峰值（+22f）→ shimmer 峰值落在扫光中点；环境床持续到末帧 |

SFX 钉帧规则：`from = 画面事件帧 − 样本峰值滞后`（各样本峰值帧见 `src/Main.tsx` 注释），每条长样本带尾部淡出，不会被截断成数字静音；AAC 编码约 1.3f 延迟，所有音效统一提前 1 帧。成片导出：线性增益 + 4× 过采样限幅，目标 ≈ −16 LUFS、真峰 ≤ −1 dBTP（不用单遍 loudnorm，它会压扁高潮）。

## 6. 复现

```sh
# 在仓库根目录：构建站点、渲染三维素材、录 UI 与声景
npm run build
node promo/capture/render.mjs promo/capture/shots.json --out promo/footage
node promo/capture/record-ui.mjs
node promo/capture/record-audio.mjs && (cd promo && sh capture/ambience.sh)
# 步行段站点约 25Hz 刷新，录屏每 6 帧重复 1 帧：171 帧之后去重帧
ffmpeg -i promo/footage/ui-route.mp4 -filter_complex "[0:v]trim=end_frame=171,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=171,setpts=PTS-STARTPTS,mpdecimate=hi=64*4:lo=64*2:frac=0.5,setpts=N/30/TB[b];[a][b]concat=n=2:v=1,format=yuv420p" -c:v libx264 -crf 14 -r 30 promo/public/footage/ui-route.mp4
# 其余 mp4 / amb-*.wav 放进 promo/public/footage 后：
cd promo && npm install && npx remotion render src/index.ts PalacePromo out/promo-raw.mp4
# 响度：线性增益 + 过采样限幅（增益按 promo-raw 实测响度取，使成片 ≈ −16 LUFS），视频流直接拷贝
ffmpeg -i out/promo-raw.mp4 -vn -af "aresample=192000,volume=<GAIN>dB,alimiter=limit=0.75:attack=2:release=80:level=false,aresample=48000" /tmp/a.wav
ffmpeg -i out/promo-raw.mp4 -i /tmp/a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/promo.mp4
```

需要支持 Metal 的 macOS（Chromium `--use-angle=metal`）。
