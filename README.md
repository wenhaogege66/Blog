# 你好，我是文豪

**做自己人生的甲方**

每一幕都有一幅静态剧照和一段原创的无声场景视频。下滑时视频向前播放，上滑时倒回去，停住就定格。晶体、六边形隧道、黄铜刻度环和水流都跟着页面位置变化，也能响应鼠标。点右下角「官方预告」会另开页面，站内没有嵌入预告片。

### 试放自己的片段

打开[视频预览](http://127.0.0.1:3198/)，在右下角点「换片」。选一幕，打开本地视频，拖动预览条，依次点「设为起点」「设为终点」，再点「使用这段画面」。也可以直接填起止秒数。这一幕的剧照和预告入口会暂时隐藏，3D 效果仍然保留。文件只在当前页面读取，刷新后恢复样片和剧照。

可以对比[纯视频版](http://127.0.0.1:3198/?view=film)和[静态剧照版](http://127.0.0.1:3198/?view=still)。如果浏览器开启了「减少动态效果」，首次打开默认预览时只显示静态背景，点导航栏的播放按钮可以启用视频。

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

### 样片与浏览器测试

`public/motion/` 下的 `edge`、`spider`、`titan`、`blade` 依次对应首页、项目、个人介绍、生活爱好。每段 MP4 为 1920 × 1080、30 帧/秒、4 秒，附首帧 WebP 封面。四段都是程序绘制的场景，没有使用影视原片或音轨。

本地已安装 Playwright 和相应的浏览器时，启动预览后可以运行以下测试。如果 Playwright 安装在项目外，用环境变量 `PLAYWRIGHT_PATH` 指向它的模块目录。

```sh
node scripts/cinema/check.mjs
ENGINE=webkit PHONE=1 node scripts/cinema/check.mjs
ENGINE=firefox node scripts/cinema/check.mjs
```

样片由 `scripts/cinema/` 中的 Three.js 场景生成。重新渲染还需 FFmpeg。运行 `node scripts/cinema/render.mjs all --proof` 先查看每一幕的首帧、中间帧与末帧。去掉 `--proof` 会覆盖四段样片及封面，单独渲染时把 `all` 换成对应的文件名，不带扩展名。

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
