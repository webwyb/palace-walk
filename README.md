<div align="center">

<a href="https://yunyou.binnwu.top/"><img src="docs/media/hero.jpg" alt="云游故宫：太和殿实时三维画面与漫游界面" width="100%"></a>

# 云游故宫 · Palace Walk

**在浏览器里漫游一座三维紫禁城。**<br>
从高空落进太和殿，沿金线走过 30 处殿宇宫苑，看十二时辰的光影和晴雨雪的变化。

[**▶ 立即体验**](https://yunyou.binnwu.top/) · [宣传片](#-宣传片) · [下载离线版](https://github.com/webwyb/palace-walk/releases) · [部署与回滚](./deploy/README.md)

![Three.js](https://img.shields.io/badge/Three.js-0.173-000?logo=three.js)
![WebGL 2](https://img.shields.io/badge/WebGL-2.0-990000?logo=webgl)
![单个 HTML](https://img.shields.io/badge/单个%20HTML-约%2014%20MiB-b53928)
![无需后端](https://img.shields.io/badge/后端-无需-edd1a0)

</div>

---

## 一眼看懂

| | |
| :-- | :-- |
| <img src="docs/media/aerial.webp" alt="从高空俯瞰紫禁城，镜头沿中轴线降到太和殿前" width="100%"> | <img src="docs/media/throne.webp" alt="镜头穿过太和殿前庭，推近到宝座与仙鹤" width="100%"> |
| **从高空落进宫城。** 俯瞰全城、景山南望和 30 个站点都在同一个三维空间里，拖动旋转，滚轮或双指缩放。 | **走到殿门前看宝座。** 点中央殿门走到门槛前，再缩放看金柱、屏风和盘龙宝座。 |
| <img src="docs/media/time-of-day.webp" alt="东北角楼从午后到入夜，灯火亮起，护城河倒影随之变化" width="100%"> | <img src="docs/media/weather.webp" alt="在时辰面板中拖到戌时并开启微雨，太和殿进入雨夜" width="100%"> |
| **十二时辰，光影流转。** 太阳按北京纬度和真太阳时移动，阴影、天空、水面倒影跟着变。入夜后殿宇点灯，月亮升上屋脊。 | **晴、微雨、落雪，一键切换。** 下雨时三层台基的螭首出水，下雪后屋顶积白、地面留下脚印。 |
| <img src="docs/media/wayfinding.webp" alt="打开宫城舆图，选择步行到九龙壁，沿地面金线出发" width="100%"> | <img src="docs/media/mobile.jpg" alt="手机竖屏的太和殿画面与宫城舆图" width="100%"> |
| **舆图寻路，沿金线漫步。** 选好目的地，可以直达，也可以预览步行路线和距离，再沿地面金线走过去。`空格` 开始自动循轴漫游。 | **手机也能逛。** 支持触屏、竖屏和双指缩放。长按向前走，拖动环顾。 |

<img src="docs/media/gallery.jpg" alt="雪中太和殿屋顶、临溪亭藻井盘龙、九龙壁、浮碧亭、畅音阁、景山南望" width="100%">

<sub>雪中太和殿 · 临溪亭藻井 · 九龙壁 · 浮碧亭 · 畅音阁 · 景山南望。以上画面均由本项目在浏览器中实时渲染。</sub>

## 🎬 宣传片

<a href="docs/media/promo.mp4"><img src="docs/media/promo-poster.jpg" alt="云游故宫宣传片封面，点击观看" width="100%"></a>

约 50 秒，画面全部取自网页的实时渲染和真实操作录屏。[下载或观看 MP4](docs/media/promo.mp4)。

## 为什么值得一逛

- **打开就能玩。** 成品是一个约 14 MiB 的 HTML 文件，程序、材质和首帧都在里面。不需要安装、账号、后端或数据库，下载后断网也能在浏览器里打开。
- **整座宫城在同一个空间里。** 中轴与城垣 13 站、东西宫苑 17 站，另有「俯瞰全城」和「景山南望」两个总览机位。建筑、庭院、桥、树、陈设、天气和水面一起渲染，不是一张张全景图拼接。
- **可以走，也可以停下来看细节。** 点日晷改变全城光照，点檐角看仙人走兽，靠近门扇它会为你打开，轻点铜环能听见回响。御花园有橘猫，浮碧亭的鱼会躲开水波。
- **会出声，也很克制。** 页面默认安静。打开声景后有风、水、鸟鸣、脚步和门环声。
- **能拍照。** 按 `P` 或点相机，生成一张不带界面的高分辨率 PNG。
- **照顾不同设备。** 加载时金色宫阙随进度亮起，停滞会给出重试。系统开启「减少动态效果」时保留静态线描。低端设备移动时简化细节，停下后重新精绘。

## 快速开始

需要 Node.js 22 和 npm 10。

```sh
npm ci --include=dev
npm run dev
```

打开 <http://127.0.0.1:4378/>。`npm run dev` 会先构建再启动预览。改动源码后，在另一个终端运行 `npm run build` 再刷新页面。已有成品时用 `npm start` 直接预览，端口可通过 `PORT` 修改，默认仅监听本机。

## 第一次逛

- **从太和殿入画。** 拖动环顾，滚轮或双指拉近。点中央殿门走到门槛前，点宝座再缩放看盘龙。点底部地名复位。
- **在雨里走一段。** 右上角打开「时辰与天气」，选「微雨」，靠近三层台基看螭首出水。再点「漫步」，打开「舆图」，选「步行」和「宫苑」，点「九龙壁」后按「出发」。
- **等月上屋脊。** 在空中视角选晴朗的月夜，向西北上空找月亮，轻点它看月下屋脊。回到太和殿，点檐角上的仙人和走兽。
- **在御花园停一停。** 走近天一门让门扇打开。轻点附近的橘猫，或到浮碧亭看鱼群。下雪时走几步再回头看脚印。
- **到景山回望。** 在「舆图」中选「景山南望」，缩放远眺宫城。

## 操作速查

| 想做什么 | 鼠标、触摸或键盘 |
| --- | --- |
| 自由观察 | 拖动旋转，滚轮、双指或 `+` `-` 缩放。空中用右键拖动、按住 Shift 拖动或双指同向拖动来平移 |
| 选落脚点 | 空中双击可通行的空地，也可点「漫步」或按 `V` 切换视角 |
| 行走 | 点地面沿金线行走，再点另一处可改道。触屏长按向前走，拖动环顾。键盘用 WASD 或方向键 |
| 调步速 | 默认 1.5×。漫步时点左下角步速，在 1× 到 3× 之间切换，或按 `[` `]`。按住 Shift 临时快走 |
| 选目的地 | `M` 打开舆图。可直达，漫步时可预览步行路径和距离后出发 |
| 自动观景 | 舆图内选「中轴」或「宫苑」，点「循轴漫游」或「宫苑漫游」。`空格` 开始、暂停或继续 |
| 接管与复位 | `Esc` 关面板或退出自动路线。`R` 重置视角，`0` 回到本景起点 |
| 换景 | `Page Up` / `Page Down` 切换，`Home` 或左上角题字回太和殿，点罗盘转向北 |
| 取景 | `H` 隐藏界面，`F` 全屏，`P` 留影 |

## 游览范围

**中轴与城垣 13 站：** 午门、内金水桥、太和门、太和殿、中和殿、保和殿、乾清门、乾清宫、交泰殿、坤宁宫、御花园、神武门、东北角楼。

**东西宫苑 17 站：** 武英殿、文华殿、文渊阁、临溪亭、慈宁宫、养心殿、延禧宫、奉先殿、箭亭、九龙壁、皇极门、宁寿门、皇极殿、宁寿宫、畅音阁、万春亭、浮碧亭。

> [!NOTE]
> 这是参照公开图文和研究资料制作的**艺术复原**。主要单体按形制、开间和公开尺寸推算，部分配殿、院落、宫外街巷、植被、彩画、门扇开合与通行路线做了简化或艺术处理。太和殿内部从殿门外观赏，多数殿宇只表现外部。日间光照按北京纬度和固定的深秋太阳赤纬计算，月轨、夜灯、天气和声景用于营造氛围。请勿用作测绘、年代考证或实地路线依据。详见[建模资料与取舍](./references/buildings.md)。

## 部署

成品只有 `dist/index.html` 一个文件，可以放在任意静态托管服务的根目录或子路径。

| 配置项 | 值 |
| --- | --- |
| 安装命令 | `npm ci --include=dev` |
| 构建命令 | `npm run build` |
| 发布目录 | `dist` |
| 首页文件 | `index.html` |

平台只有一个命令输入框时，使用 `npm ci --include=dev && npm run build`。托管服务应以 `text/html` 提供页面，并允许内联脚本、样式和 `data:` 图片。建议对首页开启重新验证和传输压缩。

推送到 `main` 会触发 [GitHub Actions](https://github.com/webwyb/palace-walk/actions/workflows/ci.yml) 构建和校验，成功后把页面和校验值发布到 [Releases](https://github.com/webwyb/palace-walk/releases)。官方站点部署在腾讯云，按指定版本上线并支持原子回滚，流程见 [deploy/README.md](./deploy/README.md)，当前版本见 [version.json](https://yunyou.binnwu.top/version.json)。

`npm run pack:zip` 会额外生成两个压缩包（需要 Python 3）：`release/palace-walk-source.zip` 是可独立开发的源码包，`release/palace-walk-site.zip` 根目录直接是 `index.html`，解压到站点目录即可。

## 开发

<details>
<summary><b>项目结构</b></summary>

- `src/city.js` 组织场景。单位为米，向东为 +X，向上为 +Y，宫城北方为 −Z。`masonry.js` 负责网格、批次和实例，`halls.js`、`roofs.js`、`terraces.js` 和各片区模块负责建筑。
- `src/engine.js`、`light.js`、`air.js`、`water.js` 处理渲染，`focus.js` 处理远近细节的连续过渡。`navigation.js`、`footpath.js` 和 `trails.js` 共用地形、碰撞和台阶高度，`guidance.js` 根据行走轨迹和场景深度绘制地面金线。
- `assets/` 已包含构建所需的全部材质和数据。只有修改画稿、天空或首帧时才需要[重绘资源](./references/buildings.md#重绘资源)。
- `tools/build.mjs` 把图片分段嵌入单页，先执行 `src/loading.js`，再读取资源并启动 Three.js。加载进度 0–80% 按已收到的数据计算，其余由三维场景的实际初始化步骤推进，首帧绘制成功后才显示 100%。
- 修改地形、建筑占地、台阶或通道后，先运行 `npm run bake:trails` 再构建，然后用 `npm run test:trails` 检查全部 870 个有方向的站点组合。

</details>

<details>
<summary><b>测试与验证</b></summary>

`npm run verify` 会构建单页、检查发布目录和资源引用，再运行漫游、拾取和路线测试。

```sh
npm run verify
npm run test:trails
npx playwright install chromium webkit
npm run test:browser -- software home
```

在支持 Metal 的 macOS 上还可以运行浏览器回归测试。截图默认保存在系统临时目录的 `palace-walk` 下，可用环境变量 `SHOTS` 指定。

```sh
npm run test:browser -- metal live qa 1440x900
npm run test:browser -- metal live qa 390x844
node tests/interact.mjs metal
node tests/wayfinding.mjs metal
node tests/loading.mjs metal
node tests/wayfinding.mjs webkit
node tests/directions.mjs webkit
node tests/devices.mjs webkit
node tests/obstruction.mjs metal
node tests/continuity.mjs metal touch
node tests/layout.mjs metal
node tests/acoustics.mjs webkit
node tests/garden.mjs metal
node tests/recover.mjs metal
node tests/offline.mjs metal
node tests/profile.mjs metal
```

更新初始镜头后，先构建，再用 `node tools/poster.mjs metal` 从网页取横竖两幅首帧，然后再构建一次。不支持 Metal 时去掉 `metal`。开发用的 `?review` 地址会暂停实时更新，正常游览请打开不带参数的网页。

WebKit 和 Chromium 的触控与竖屏检查在电脑上模拟，未覆盖实体手机。实际流畅度取决于显卡、屏幕分辨率和可用内存。

</details>

<details>
<summary><b>推送到其他仓库</b></summary>

已有本地 Git 仓库时，在根目录确认分支和远程，再把引号中的文字换成仓库地址。已有 `origin` 时跳过添加远程。

```sh
git status
git remote -v
git remote add origin '你的远程仓库地址'
git push -u origin HEAD
```

如需发布到远程 `main`，最后一条改用 `git push origin HEAD:main`。远程已有提交时，先拉取并核对历史。从源码 ZIP 开始时，先在解压出的 `palace-walk` 目录执行：

```sh
git init -b main
git add .
git commit -m "导入云游故宫独立项目"
```

</details>

## 致谢与许可

三维渲染基于 [Three.js](https://threejs.org/)（MIT 许可，许可文本嵌入成品末尾）。题字使用 Ma Shan Zheng 绘制，见[字体许可](./references/OFL-Ma.txt)。成品内含已栅格化的字样，无需安装字体。
