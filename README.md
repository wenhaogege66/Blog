# 你好，我是文豪

**做自己人生的甲方**

首页的四幕背景取自站主提供的预告片。下滑正放，上滑倒放，停住就定格。晶体、六边形隧道、黄铜刻度环和水流跟着页面位置变化，也能响应鼠标。右下角的「官方预告」会在新页面打开原作链接。

| 入口 | 背景 | 选段 |
| --- | --- | --- |
| [首页](http://127.0.0.1:3198/) | 赛博朋克：边缘行者 | 露西的双眼、大卫的残影、月面上的地球 |
| [项目](http://127.0.0.1:3198/#projects) | 蜘蛛侠：纵横宇宙 | 迈尔斯穿过六边形通道，翻身摆荡 |
| [关于我](http://127.0.0.1:3198/#about) | 进击的巨人 | 立体机动、铠之巨人、三笠与艾伦的目光 |
| [生活爱好](http://127.0.0.1:3198/#hobbies) | 鬼灭之刃 | 炭治郎在雪林中疾跑，义勇转身挥刀 |

### 背景音乐

四份原始 MP4 均只有画面。配乐独立于滚动视频，只有提供音轨的场景才显示扬声器。点一下开启，换幕时淡出上一段，再淡入下一段。上滑倒放画面时音乐仍然正放。暂停动效或切到其他标签页时音乐也会暂停。

准备好的配乐片段放在 `public/motion/pv/`，与对应的 MP4 同名，扩展名用 `.m4a` 或 `.mp3`。首页、项目、关于我、生活爱好依次对应 `edge`、`spider`、`titan`、`blade`。构建时自动识别，同一幕优先使用 M4A。完整原片和未剪辑的音轨仍放在本机 `source-media/pv/`，仅将选定用于网站的片段提交到仓库。

### 试放自己的片段

打开[视频预览](http://127.0.0.1:3198/)，在右下角点「换片」。选一幕，打开本地视频，拖动预览条，依次点「设为起点」「设为终点」，再点「使用这段画面」。也可以直接填起止秒数。换片后仍保留 3D 效果。文件只在当前页面读取，点「恢复默认」或刷新后可换回原片段。

保留了[剧照叠加原创场景](http://127.0.0.1:3198/?view=art)、[纯原创场景](http://127.0.0.1:3198/?view=film)和[静态剧照](http://127.0.0.1:3198/?view=still)三个对比入口。如果浏览器开启了「减少动态效果」，首次打开默认预览时只显示静态背景，点导航栏的播放按钮可以启用视频。

## 本地预览

使用 Node.js 20 或更新版本，包管理器使用项目指定的 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发版默认在 [localhost:3000](http://localhost:3000) 打开。检查并预览生产版本时，先停掉开发服务器，然后运行以下命令。

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start --hostname 127.0.0.1 --port 3198
```

生产预览在 [127.0.0.1:3198](http://127.0.0.1:3198) 打开。修改源文件后需要重新构建生产版。

## 页面和内容

| 页面 | 内容从哪里来 |
| --- | --- |
| `/` | `src/app/page.tsx` 安排浏览顺序，`hero-section.tsx` 是开场，`chapter-head.tsx` 维护另外三幕的标题与入口 |
| `/#projects`、`/#medeo` | 项目开场、Medeo 介绍和官网截图，后接三个开源项目 |
| `/#about`、`/#biography` | `src/components/about-section.tsx` 维护中英文自述、座右铭与荣誉 |
| `/#hobbies`、`/#interests` | `src/components/hobbies.tsx` 维护专辑、书架、电影、动漫、游戏和贵州美食。内容与图片取景范围在 `src/lib/interests.ts` |
| `/projects` | `projects-section.tsx` 维护 ONE2X 实习和六个开源项目，`medeo-reel.tsx` 维护截图、顺序与出处 |
| `/experience` | `experience-section.tsx` 按年份倒序排列 |
| `/#life`、`/life` | `src/lib/photos.ts` 维护相册，`life-section.tsx` 的 `previewIds` 选出首页的四张照片 |

### 滚动与画面

- `src/components/story-stage.tsx` 根据各节在文档中的位置显示画面。首屏之后只在滚动、鼠标移动、尺寸变化、偏好变更等事件发生时更新绘制。切换自述语言、旋转手机或从子页返回时，布局变化会触发重新测量。
- `src/lib/chapters.ts` 计算进度、暗度和三条分界线。SVG 描边与 CSS 裁切共用坐标。两幕相接时，两段背景同时可见。正文滚入视野后，衬底自动变暗。
- `src/lib/scroll-film.ts` 把滚动位置换成片段时间。标题停留时画面推进较快，读正文时放慢。`src/lib/clip-player.ts` 让视频保持暂停，直接跳到目标帧。浏览器还在解码时，只记录最新的位置。当前视频无法加载时保留原来的剧照。
- `src/components/clip-library.tsx` 管理本地文件、片段预览和起止时间。视频与换片窗口的样式在 `src/app/cinema.css`。
- `src/lib/scenes.ts` 维护剧照、光效用色和出处，`src/app/story.css` 负责分镜和章节样式。原图位于 `public/visuals/`，首页字标见 `src/components/wordmark.tsx`。
- `src/lib/scene-lights.ts` 在四幕之间共享一张画布。`src/lib/field.ts` 绘制粒子，`src/lib/sculptures.ts` 用 WebGL 2 绘制晶体、六边形隧道、黄铜刻度环与水流。`src/lib/projection.ts` 管理桌面和手机画面的构图。WebGL 不可用时自动回退到 Canvas 2D。系统要求减少动态效果或用户暂停时，保留章节切换，移除装饰转场。主题与动效偏好存在本机，场景只由滚动位置决定。

使用支持直接运行 TypeScript 的 Node.js 版本（本机用 Node.js 26）执行 `pnpm test:scroll` 可检查正反向进度、长短文案重排、遮罩与描边对齐、不同屏幕上的 3D 构图。日常开发仍使用上面的命令。

### 视频剪辑与浏览器测试

默认背景在 `public/motion/pv/`，四段 H.264 影片都无声，每秒 24 帧，每 5 帧设一个关键帧，另附首帧 WebP。三段为 1920 × 1080，《纵横宇宙》裁去上下黑边后为 1920 × 796。首次打开只请求当前一幕的视频，临近切换时再预载下一幕。

`pnpm dev` 和 `pnpm build` 会先运行 `scripts/cinema/segments.mjs`。它只重新封装现有视频，不改动媒体样本。浏览器支持 Media Source 时，首页先取 30 帧，开始滑动再读余下内容。当前一幕缓冲完成后才能预取下一幕，省流量模式不预取。弱网快滑时，如果停下的位置还没下载到，播放器可单独请求目标附近的 5 帧。分段文件使用带内容摘要的路径，浏览器不支持分段或分段加载失败时仍能读取原 MP4。

片段索引 `src/lib/streams.json` 由构建脚本生成。更换原 MP4 后一并更新索引。浏览器回归检查运行 `SITE=http://127.0.0.1:3198 ENGINE=webkit PHONE=1 node scripts/cinema/check.mjs`，按本地端口设置 `SITE`。测试覆盖正反向逐帧取景、本地换片、恢复及关闭动画。

重剪用到 FFmpeg、ffprobe 和本机 `source-media/pv/` 里的四个原文件。各编号子目录只放一个对应版本的 MP4。原文件不在 Git 中，也不放进 `public/`。运行 `node scripts/cinema/highlights.mjs` 生成四段视频、封面和 `src/lib/highlights.json`。指定 `edge`、`spider`、`titan` 或 `blade` 可以只重剪一幕。更换原片版本后要重新核对脚本中的帧号，范围包含起点，不含终点。

脚本中的 `tail` 表示标题开始移出时还剩几帧，`tracking` 记录单个镜头里人物的横向位置。取景按实际解码出的帧计算，倒滚时也能跟上。调整后先运行 `pnpm test:scroll`，再构建并检查浏览器里的构图和停帧。

本地已安装 Playwright 和相应的浏览器时，启动预览后可以运行以下测试。如果 Playwright 安装在项目外，用环境变量 `PLAYWRIGHT_PATH` 指向它的模块目录。

```sh
node scripts/cinema/check.mjs
ENGINE=webkit PHONE=1 node scripts/cinema/check.mjs
ENGINE=firefox node scripts/cinema/check.mjs
```

旧版对比用的四段原创样片位于 `public/motion/` 顶层，由 `scripts/cinema/` 中的 Three.js 场景生成。运行 `node scripts/cinema/render.mjs all --proof` 先查看每一幕的首帧、中间帧与末帧。去掉 `--proof` 会覆盖四段原创样片及封面，单独渲染时把 `all` 换成对应的文件名，不带扩展名。

### 交互设计参考

| 参考项目 | 在这个站点的取舍 |
| --- | --- |
| [Jonathan Jesni 的作品站](https://github.com/Jonathan-Jesni/portfolio-ver-2/blob/main/components/StackTransitions.tsx) | 文字有视差，测量用的章节容器保持稳定。同一位置来回滚动会落在同一幅构图。 |
| [Codrops · Seam Transitions](https://github.com/codrops/SeamTransitions) | 转场交界有自己的造型。项目、经历和爱好分别使用漫画闪电、碎石与余烬、水波。 |
| [Drei · ScrollControls](https://github.com/pmndrs/drei/blob/master/src/web/ScrollControls.tsx) | 把进度映射到各段自己的范围，正文长度变化后也能准确定位。 |
| [Brittany Chiang 的作品站](https://github.com/bchiang7/v4) | 大幅动效留在章节之间，读项目、履历时让文字与图片占据主要视野。 |

### 素材与旧链接

更换图片时同步维护 [素材清单](CREDITS.md) 和页脚所用的 `src/lib/credits.json`。替换首页四幅主画面或 Medeo 截图后，可运行 `pnpm previews` 重新生成缩略图。唱片、书封、剧照、游戏、美食、相册和产品截图均可放大，用左右方向键或手势切换，按 Escape 关闭。

原来的 `/#blog` 和 `/blog/…` 入口回到首页。历史 Markdown 文件留在 `content/posts/`，不会生成文章页、订阅源或列表接口。

## 补充生活照片

将原片放在网站目录外。用一个独立的英文编号生成两份 WebP，脚本会按拍摄方向旋转，去掉照片元数据并拒绝覆盖已有文件。

```sh
pnpm photo "/path/to/photo.jpg" hangzhou-01
```

在 `src/lib/photos.ts` 的数组中按时间顺序补一行。示例中的最后一项是缩略图取景位置，默认居中。分类支持「旅行」「校园」「日常」。

```ts
shot("hangzhou-01", "研一", "日常", "杭州 · 雨后", "雨后桥边的倒影", "散步时拍的一张。", "50% 45%"),
```

脚本会将大图和缩略图写到 `public/life/`。发布前检查画面中是否有不宜公开的证件、二维码、地址或人脸。原图目录 `source-media/` 仅供本地留存，不在静态站点或后续提交中。

## 资料说明

[Medeo 官网页面](https://www.medeo.app/)的五张截图采集于 2026 年 12 月。第六张是个人主页原先保留的早期界面。官网现有功能和个人实习职责分栏说明。[ONE2X 融资报道](https://finance.sina.com.cn/7x24/2025-12-05/doc-infzuerw8227620.shtml)采用 2025 年 12 月 A 轮完成后的累计口径。

项目与联系方式见 [@wenhaogege66](https://github.com/wenhaogege66)。
