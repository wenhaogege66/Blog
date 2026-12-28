# 你好，我是文豪

浙大计算机研究生，兼职给自己当甲方。

这是我的个人主页。红纸飞机从杭州的天台出发，经过漫画里的城市、石墙和海浪，串起我做过的项目、走过的路和相册。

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
pnpm start --hostname 127.0.0.1 --port 3197
```

生产预览在 [127.0.0.1:3197](http://127.0.0.1:3197) 打开。修改源文件后需要重新构建生产版。

## 页面和内容

| 页面 | 内容从哪里来 |
| --- | --- |
| `/` | `src/components/hero-section.tsx`、`about-section.tsx`、`contact-section.tsx` |
| `/projects` | `projects-section.tsx` 维护 ONE2X 实习和六个开源项目，`medeo-reel.tsx` 维护截图、顺序与出处 |
| `/experience` | `experience-section.tsx` 按年份倒序排列 |
| `/life` | `src/lib/photos.ts` 维护相册，`life-section.tsx` 的 `previewIds` 选出首页的四张照片 |

替换场景插图或 Medeo 截图后，运行 `pnpm previews` 重新生成片单和轮播用的小图。

首页的城市、前景和题字在 `public/art/`。纸飞机由 `src/lib/flight.ts` 实时投影绘制，`rooftop.tsx` 控制视差和暂停。页面尊重系统的减少动态效果设置。大图可左右滑动或使用方向键，按 Escape 关闭。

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
