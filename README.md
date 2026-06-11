# 今日鱼签

一个纯静态的「摸鱼抽签」小页面：随机一条轻松小任务、一条摸鱼等级与提示，以及一条可视化的「鱼缸水位」。无构建步骤，打开即用。

## 功能概览

- **抽签**：点击主按钮随机生成推荐活动、摸鱼等级与鱼缸水位（约 55%–95%）。
- **抽签动效**：推荐文案会先快速切换几次再落定；若系统开启「减少动态效果」，则跳过该过程。
- **鱼缸**：用渐变水位条展示比例，小鱼图标只出现在水位区域内；支持读屏的 `progressbar` 语义。
- **复制签文**：一键复制当前结果（需浏览器支持 [Clipboard API](https://developer.mozilla.org/zh-CN/docs/Web/API/Clipboard_API)；本地 `file://` 打开时部分浏览器可能限制复制，建议用本地 HTTP 服务访问）。

## 项目结构

| 文件 | 说明 |
|------|------|
| `index.html` | 页面结构、基础 SEO / Open Graph 文案 |
| `style.css` | 样式、动效与响应式布局 |
| `script.js` | 随机逻辑、鱼缸渲染、复制与抽签流程 |

## 本地预览

任选一种方式即可：

```bash
# Python 3
python3 -m http.server 8080

# 或 Node（需已安装 npx）
npx --yes serve .
```

浏览器访问 `http://localhost:8080`（端口以实际输出为准）。也可直接双击打开 `index.html`，一般浏览正常，仅「复制签文」在部分环境下可能受限。

## 自定义内容

编辑 `script.js` 顶部的两个数组即可：

- **`activities`**：推荐活动文案列表。
- **`fishLevels`**：每条为 `{ level, action }`，分别对应等级展示与下方小提示。

字体通过 Google Fonts 引入（马善政 / Noto Sans SC），若需离线使用可改为本地字体并调整 `index.html` 中的 `<link>`。

## 无障碍与偏好

- 使用 `aria-live="polite"` 与 `aria-atomic="true"`，在签文更新时整体播报。
- 支持 `prefers-reduced-motion: reduce`：减弱或跳过非必要动画。

## 部署

将目录内三个静态文件放到任意静态托管（GitHub Pages、对象存储 + CDN 等）即可。若需要分享卡片带图，可在 `index.html` 中补充 `og:image` 等 meta。
