# blog

用 Astro 搭的个人博客。文章是 Markdown，代码高亮在构建期完成，没有运行时框架；交互全部是手写的原生 JS / CSS，没有新增依赖。

现在不只是一个文章列表：有归档筛选、标签说明、全文搜索、命令面板、阅读进度记忆、移动端目录、文章元信息、相关阅读、作者卡和社交分享图。

当前文章已全部清空（`src/content/posts/` 只留了一个 `.gitkeep`），首页、归档、标签、搜索和 RSS 都会显示空状态；写完第一篇后，这些区域会自动长回来。

## 命令

```bash
pnpm dev        # 本地开发 http://localhost:4321
pnpm build      # 构建到 dist/
pnpm preview    # 预览构建结果
```

## 从 0 开始

内容目录现在是空的。首页会显示「这里还是一张白纸」，归档、标签和搜索也各有空状态；不会出现空的文章卡片或报错。

写第一篇文章后，构建会自动重新生成最新文章、标签、字数统计、搜索索引和 RSS，不需要手动改页面。删除文章后，浏览器里对应的本地阅读记录也会被自动过滤掉。

## 写一篇新文章

在 `src/content/posts/` 下新建 `.md`（或 `.mdx`）文件，文件名就是 URL：

```markdown
---
title: 标题
description: 一句话摘要，会出现在列表、RSS 和搜索结果里
pubDate: 2026-11-29
tags: [随笔]
draft: false
---

正文……
```

- `pubDate` / `updatedDate` 写 `YYYY-MM-DD` 就行。
- `draft: true` 只在 `pnpm dev` 里可见，构建时会自动滤掉。
- `src/content/posts/notes/foo.md` 这种子目录会变成 `/posts/notes/foo/`。
- 可选 `cover` 字段：填本地图片，文章头部会用它替代自动生成的封面。
- 字段定义在 `src/content.config.ts`，想加字段在那里改 schema。

首页会自动显示最新一篇，其余文章进入「更早的文章」；归档页会自动按年、月分组。字数、阅读时间、标签统计、相关阅读都是构建时算出来的，不需要手动维护。

## 改站点信息

站点名、简介、作者、邮箱、页脚文案和版权提示都在 `src/site.ts`，一处改完全场生效：

```ts
export const SITE = {
  title: 'rl',
  tagline: '代码、书，和一些还没想清楚的事',
  description: '……',
  author: 'rl',
  url: 'https://example.com',
  bio: '……',
  intro: '首页大标题下面那段……',
  email: 'hi@example.com', // 换成自己的邮箱
  footerNote: '……',
  license: '本文由作者原创，转载请注明出处。',
};
```

部署前记得改两处域名：`src/site.ts` 的 `url` 和 `astro.config.mjs` 的 `site`，否则 RSS / sitemap / canonical / 分享图里都会是 `example.com`。`public/robots.txt` 里的 sitemap 地址也要跟着改。

## 页面

| 路径 | 说明 |
| --- | --- |
| `/` | 首页：个人简介、站点数字、最新文章、更早的文章、关于本站 |
| `/posts/[slug]/` | 文章页：元信息、自动封面、目录、继续阅读、相关阅读、作者卡、复制链接 / 代码 |
| `/archive/` | 全部文章，按年 / 月分组，可按标签即时筛选 |
| `/tags/` | 标签云 + 每个标签的说明、字数、阅读时间和最近一篇 |
| `/tags/[tag]/` | 单个标签下的文章，附相关标签 |
| `/search/` | 站内搜索，支持标题、摘要、标签和正文 |
| `/about/` | 关于我、写作原则、本站技术细节、现在、联系方式 |
| `/rss.xml` | RSS |
| `/search.json` | 构建时生成的搜索索引 |

搜索不依赖任何外部服务：`src/pages/search.json.ts` 把文章转成纯文本索引，`src/pages/search.astro` 在浏览器里加载它并做本地匹配。命令面板也复用同一份索引。没有 JS 时仍可以直接看归档和标签页。

## 手搓的交互

这些都不是插件，全部在 `src/components/` 和页面脚本里手写：

- **命令面板**：点右上角搜索图标，或按 `⌘K` / `Ctrl K` / `/`。可以搜文章、标签和页面，支持 `↑` `↓` 选择、`↵` 打开、`Esc` 关闭。文章正文索引在第一次打开时才懒加载。
- **阅读进度记忆**：文章页会把阅读位置写进 `localStorage`（键名 `blog.reading.v1`）。有未读完记录时，首页会出现「继续阅读」卡片，文章页顶部会出现「上次读到 55% · 接着读」，归档和标签列表里会标出「读到 36% / 已读完」。
- **移动端目录**：窄屏时侧边栏隐藏，右下角会出现一个带阅读进度环的目录按钮；点开是从底部升起的目录抽屉，链接会跟随当前章节高亮。
- **归档筛选**：在 `/archive/` 按标签筛选，年份、月份、篇数、字数和阅读时长会一起更新；筛选状态写进 URL，例如 `/archive/?tag=Astro`，可以直接分享。
- **键盘快捷键**：`⌘K` / `Ctrl K` 打开命令面板，`/` 打开面板，`t` 切换深浅色。输入框里不会触发这些快捷键。
- **无 JS 回退**：命令面板的触发按钮本身是去 `/search/` 的链接；归档筛选默认展示全部文章；阅读进度只是增强，不影响阅读。

阅读记录只存在当前浏览器里，不会上传；首页「继续阅读」卡片上有「清除记录」按钮。文章被删除后，旧记录不会再出现在卡片或列表里。

## 视觉与结构

- **毛玻璃**：模糊壁纸 + 半透明卡片 + 极淡颗粒。壁纸是 `public/bg.webp`，构建前一次性烘焙好模糊，浏览器不用实时算 `filter: blur()`。
- **自动封面**：`src/components/PostArt.astro` 根据文章标签生成紫粉色渐变、大号序号和标签文字。没有封面图也不会显得空。
- **标签配色**：`src/utils/tags.ts` 用标签名算出一个稳定的色相，所有标签都在同一套紫粉区间里。
- **深浅色**：颜色全部走 CSS 变量，`prefers-color-scheme` 初始化，右上角可手动切换并记住选择。
- **响应式**：`>= 64rem` 显示左侧栏；更窄时侧栏收起，首页和页脚仍然保留完整导航。
- **阅读体验**：顶部阅读进度条、目录滚动高亮、移动端目录抽屉、代码块复制、复制文章链接、阅读进度记忆、`prefers-reduced-motion` 和打印样式。
- **搜索 / SEO**：文章页输出 `BlogPosting` 结构化数据，全站输出 `WebSite` 结构化数据；`public/og.png` 是默认分享图，`BaseLayout` 里已经接好 `og:image`。

换壁纸时重新生成一张背景即可：

```bash
magick 新壁纸.png -resize 1600x900 -gaussian-blur 0x26 -quality 82 public/bg.webp
```

`0x26` 是模糊半径，想要更虚就调大。内容区是半透明卡片 + `backdrop-filter`，卡片透明度在 `src/styles/global.css` 的 `--card` / `--card-strong` 里调。

默认分享图 `public/og.png` 是用 `public/bg.webp` 加文字烘焙的，想换文案时重新生成一张 1200×630 的图即可。

## 结构

```
src/
├── components/
│   ├── CommandPalette.astro  ⌘K 命令面板
│   ├── ReadingMemory.astro   本地阅读进度、继续阅读、列表状态
│   ├── PostArt.astro         生成式文章封面
│   ├── PostRow.astro         首页 / 归档 / 标签页共用的文章行
│   ├── Sidebar.astro         名片、快捷入口、目录、最近更新、标签
│   ├── TagLink.astro         带标签色和计数的标签胶囊
│   └── ThemeToggle.astro
├── content/posts/         文章（Markdown / MDX，目前为空）
├── layouts/
│   └── BaseLayout.astro   全站骨架、SEO、结构化数据、页脚
├── pages/
│   ├── index.astro        首页
│   ├── posts/[...slug].astro
│   ├── archive.astro
│   ├── tags/index.astro
│   ├── tags/[tag].astro
│   ├── search.astro
│   ├── search.json.ts     搜索索引
│   ├── about.astro
│   ├── rss.xml.js
│   └── 404.astro
├── site.ts                站点配置
├── styles/global.css
├── utils/
│   ├── date.ts
│   ├── posts.ts           字数、阅读时间、归档、相关文章、纯文本
│   └── tags.ts            标签说明与配色
└── content.config.ts
```

## 细节

- 侧边栏整列 `position: sticky`，内容比屏幕高时可在列内滚动，并留了一条细滚动条；`< 64rem` 时整列隐藏，文章页改用浮动目录按钮。
- 侧边栏的顺序会跟着页面变：文章页有目录（≥3 条）时列表让位给目录，没有目录的文章页和其余页面则补上「最近更新」，侧栏不会空着；一篇都没写时名片里显示一句提示而不是三个 0。
- 名片底部是归档 / 搜索 / RSS / 邮件四个图标入口，当前所在页面（归档、标签页里的那个标签、侧栏里的当前文章）会高亮出来。
- 文章页目录用轻量的滚动位置计算做高亮，桌面侧边栏和移动端抽屉共用同一套逻辑；侧栏比屏幕长时，当前小节会自动滚到视野内。
- 命令面板、阅读进度、归档筛选各自只有一小段原生脚本，没有引入任何第三方运行时依赖。
- 代码块左上角用 `attr(data-language)` 标出语言，纯 CSS；右上角的复制按钮在悬停 / 聚焦时出现。
- 标题用 `text-wrap: balance`，正文 `pretty`，中文断行不会出现孤字。
- 表格在窄屏上横向滚动，代码块也是，不会把整页撑宽。
- 图片、标题层级、脚注、表格、任务列表这些 Markdown 写法都在 `markdown-cheatsheet` 里有一份示例。
