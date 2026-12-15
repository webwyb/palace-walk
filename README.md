# 云游故宫

用 Three.js 和 WebGL 2 探索北京故宫。可自由旋转、缩放，沿地面金线漫步，切换时辰与天气，拍下无界面的风景。模型、贴图和声音都在本地生成或加载。

[进入云游故宫](https://yunyou.binnwu.top/) · [已发布的网页包](https://github.com/webwyb/palace-walk/releases) · [腾讯云部署与回滚](./deploy/README.md)

打开时，金色宫阙沿着进度逐渐亮起。百分比综合了已收到的内嵌资源、材质解码、殿宇建模和首帧绘制。加载停滞 10 秒会显示重试入口，传输恢复后自动收起。缓存命中时直接进入，系统开启「减少动态效果」时保留数字和静态线描。

## 快速开始

在项目根目录运行以下命令。已用 Node.js 22 和 npm 10 验证。

```sh
npm ci --include=dev
npm run dev
```

打开 [本地预览](http://127.0.0.1:4378/)。`npm run dev` 会先构建再启动预览。改动源码后，在另一个终端运行 `npm run build` 并刷新。已有成品时可用 `npm start` 直接预览，端口可通过 `PORT` 修改。默认仅监听本机。

## 静态部署

| 配置项 | 值 |
| --- | --- |
| 项目根目录 | 包含 `package.json` 的目录 |
| 安装命令 | `npm ci --include=dev` |
| 构建命令 | `npm run build` |
| 发布目录 | `dist` |
| 首页文件 | `index.html` |

将静态托管服务连接到要发布的 Git 分支，按上表配置。若平台只有一个命令输入框，可使用 `npm ci --include=dev && npm run build`。自行部署时只需把 `dist/index.html` 放入站点目录，可以放在子路径。无需后端、密钥或数据库，也无需运行预览服务。

成品为约 14 MiB 的单页文件。托管服务应以 `text/html` 提供页面，允许本页内联脚本、样式和 `data:` 图片。若可以配置缓存，建议对首页启用重新验证与传输压缩。离线时直接在支持 WebGL 2 的浏览器里打开文件即可。

## 代码提交与发布

主仓库为 [webwyb/palace-walk](https://github.com/webwyb/palace-walk)。推送到 `main` 会触发 [GitHub Actions](https://github.com/webwyb/palace-walk/actions/workflows/ci.yml) 构建和校验，成功后将页面和校验值发送至 GitHub Releases。腾讯云服务器按指定版本上线。实际版本见[站点版本](https://yunyou.binnwu.top/version.json)。

### 首次推送到其他空仓库

已有本地 Git 仓库时，在根目录确认当前分支和远程设置。将下方引号中的文字换成仓库的 SSH 或 HTTPS 地址。

```sh
git status
git remote -v
git remote add origin '你的远程仓库地址'
git push -u origin HEAD
```

上面的推送会保留本地分支名。如需发布到远程 `main` 分支，最后一条可改用 `git push origin HEAD:main`。远程已有提交时，先拉取并核对历史。已有 `origin` 时跳过添加远程的步骤。

若从源码 ZIP 开始，先在解压出的 `palace-walk` 目录执行以下命令，再按上面的步骤推送。

```sh
git init -b main
git add .
git commit -m "导入云游故宫独立项目"
```

## 打包

运行 `npm run pack:zip` 会先构建，再用 Python 3 标准库生成两份文件。常规构建和部署只需 Node.js 和 npm。

- `release/palace-walk-source.zip` 包含源码、素材、锁文件、测试和文档，解压后可独立开发。
- `release/palace-walk-site.zip` 在压缩包根目录放置 `index.html`，可解压到静态站点目录。

`node_modules/`、`dist/`、`release/` 和本地配置已排除在版本控制之外。

## 第一次逛

- **从太和殿入画。** 拖动环顾，滚轮或双指捏合拉近。点中央殿门，走到门槛前看金柱和屏风。点宝座，再缩放看盘龙。点底部地名复位。
- **在雨里走一段。** 右上角打开「时辰与天气」，选「微雨」。靠近三层台基看螭首出水。点「漫步」，打开「舆图」，选「步行」和「宫苑」，点「九龙壁」再按「出发」。途中可随时拖动环顾，稍停片刻会重新朝向前路。
- **等月上屋脊。** 在空中视角选晴朗的月夜，向西北上空找月亮，轻点它看月下屋脊。回到太和殿，点檐角上的仙人和走兽，可以看清队列和单个造型。
- **在御花园停一停。** 走近天一门，让门扇为你打开。轻点附近的橘猫，或到浮碧亭看鱼群避开水波。下雪时走几步再回头看。
- **到景山回望。** 打开「舆图」选「景山南望」，缩放远眺宫城。这里是独立的山顶观景台。要回宫内，可在图上直达一处殿宇。

页面默认安静，右上角的声波图标可开启风、水、鸟鸣、脚步和门环声。点相机可以预览并保存一张不带界面的 PNG。浏览器不提供全屏或下载时，可用浏览器自身的全屏功能，或长按留影预览图保存。

## 操作

| 想做什么 | 鼠标、触摸或键盘 |
| --- | --- |
| 自由观察 | 拖动旋转，滚轮、双指或 `+` `-` 缩放。空中用右键拖动、按住 Shift 拖动或双指同向拖动平移 |
| 选落脚点 | 空中双击可通行的空地，也可点「漫步」或按 `V` 切换视角 |
| 行走 | 点地面沿金线行走，再点另一处改道。长按触屏向前走，拖动环顾。键盘用 WASD 或方向键，步行时滚轮会带动脚步 |
| 调步速 | 默认 1.5 倍。进入漫步后，点左下角的步速可在 1×、1.5×、2×、2.5×、3× 间切换，也可以按 `[` 减速、`]` 加速。按住 Shift 临时快走。浏览器允许本地存储时会记住步速 |
| 选目的地 | `M` 打开舆图。默认直达，进入漫步后可预览步行路径、距离并出发。图上有当前位置和朝向 |
| 自动观景 | 舆图内选「中轴」或「宫苑」，点底部「循轴漫游」或「宫苑漫游」。空格开始、暂停或继续。正在沿路线步行时，空格控制脚步 |
| 接管方向 | `Esc` 关面板、退出当前自动路线或离开步行。手动移动也能接管 |
| 重置视角 | 点右下角「重置视角」或按 `R`。步行时原地回正，寻路时对准前路，空中恢复本景构图。点底部景点名或按 `0` 回到本景起点 |
| 换景 | `Page Up` 与 `Page Down` 切换，`Home` 或左上角题字回太和殿，点罗盘转向北 |
| 取景 | `H` 隐藏或恢复界面和引导线，`F` 全屏，`P` 留影。留影自动隐藏引导线 |

在太和殿、皇极殿和奉先殿东侧可以点日晷。靠近后，点或拖过石盘刻度，晷针投影和全城光照会随之改变。临溪亭可以入亭仰看天花。靠近打开的门扇，轻点铜环可听回响。

## 游览范围

**中轴与城垣共 13 站**，依次为午门、内金水桥、太和门、太和殿、中和殿、保和殿、乾清门、乾清宫、交泰殿、坤宁宫、御花园、神武门和东北角楼。

**东西宫苑共 17 站**，包括武英殿、文华殿、文渊阁、临溪亭、慈宁宫、养心殿、延禧宫、奉先殿、箭亭、九龙壁、皇极门、宁寿门、皇极殿、宁寿宫、畅音阁、万春亭和浮碧亭。另有「俯瞰全城」和「景山南望」两个总览机位。

这是参照公开图文和研究资料制作的艺术复原。建筑、庭院、桥梁、树木、陈设、天气和水面在同一三维空间中渲染。主要单体从形制、开间和公开尺寸推算。部分配殿、其他院落、宫外街巷、植被、彩画图案、门扇开合与通行路线采用了简化或艺术处理。太和殿内部从殿门外观赏，多数殿宇只表现外部。网页不能用作精确测绘、年代考证或实地开放路线依据。

日间光照取北京纬度和固定深秋太阳赤纬，时辰按地方真太阳时插值。月轨、夜间灯光、天气和声景用于营造氛围，独立于系统时间、实时天气及现场录音。详见[建模资料与取舍](./references/buildings.md)。

## 项目结构

- `src/city.js` 组织场景。以米为单位，向东为 +X，向上为 +Y，宫城北方为 −Z。`masonry.js` 负责网格、批次和实例。`halls.js`、`roofs.js`、`terraces.js` 和各片区模块负责建筑。
- `src/engine.js`、`light.js`、`air.js`、`water.js` 处理渲染，`focus.js` 处理远近细节的连续过渡。`navigation.js`、`footpath.js` 和 `trails.js` 共用地形、碰撞和台阶高度。`guidance.js` 使用行走轨迹和场景深度绘制引导线。
- 修改地形、建筑占地、台阶或通道后，先运行 `npm run bake:trails`，再构建。重建后可用 `npm run test:trails` 检查所有 870 个有方向的站点组合。
- `assets/` 已包含构建需要的全部材质和数据。只有修改画稿、天空或首帧时才需要[重绘资源](./references/buildings.md#重绘资源)。
- `tools/build.mjs` 将图片分段嵌入单页，先执行 `src/loading.js`，再读取资源和启动 Three.js。开场的 0–80% 按收到的编码数据和程序大小计算，余下部分由三维场景的实际初始化步骤推进。首帧成功绘制后才显示 100%。

## 验证

`npm run verify` 会构建单页、检查发布目录和资源引用，再运行漫游、拾取和路线测试。以下命令还可分别执行全量路线及浏览器测试。

```sh
npm run verify
npm run test:trails
npx playwright install chromium webkit
npm run test:browser -- software home
```

在支持 Metal 的 macOS 上也可运行以下浏览器回归测试。浏览器测试在本地读取成品，截图默认保存在系统临时目录的 `palace-walk` 下，亦可用环境变量 `SHOTS` 指定。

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

更新初始镜头后，先构建，用 `node tools/poster.mjs metal` 从网页取横竖两幅首帧，再构建一次。不支持 Metal 时去掉 `metal`。开发用的 `?review` 地址会暂停实时更新，正常游览请直接打开无参数的网页。

Three.js 采用 MIT 许可，许可文本嵌入成品末尾。题字使用 Ma Shan Zheng 绘制，随附[字体许可](./references/OFL-Ma.txt)。成品内含已经栅格化的字样，无需安装字体。

实际流畅度取决于设备显卡、屏幕分辨率和可用内存。WebKit、Chromium 的触控和竖屏检查在电脑上模拟，未覆盖实体手机。纯软件 WebGL 会在移动时简化细节，停下后重新精绘，帧率可能较低。若文件管理器只显示预览图，请用浏览器打开网页。
