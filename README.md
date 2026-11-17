# yule · 给刘雅雯的高级版情书站

纯静态网站，零框架、零构建，双击 `index.html` 即可本地预览，也可直接部署到
GitHub Pages / Render / Coolify。

## 文件结构

```
yule/
├── index.html          # 页面结构（所有照片 <img> 静态写在这里，保证部署不裂图）
├── favicon.svg         # 站点图标源文件（已内联进 index.html 的 data URI，部署不依赖它）
├── css/
│   ├── themes.css      # 双主题 Token：玫瑰梦境（默认） / 金色剧场
│   └── base.css        # 全站布局、组件、动效、响应式
├── js/
│   ├── data.js         # 全部内容数据：歌单 / 卡片 / 文案 / 命运池 / 纪念日 / 配置
│   ├── themes.js       # 主题引擎：切换、记忆、遮罩过渡
│   └── main.js         # 全部交互：粒子 / 门 / 音乐 / 照片 / 计时 / 刮奖 / 心愿单
├── photos/             # 照片素材（photo01 ~ photo10.jpg）
└── _backup/            # 原单文件版备份（index-v1-original.html），不属于交付物
```

## 快速自定义

| 想改什么 | 去哪改 |
|---|---|
| 音乐歌单 | `js/data.js` → `playlist`（换 url 即可；网易云外链有防盗链，失效就换源） |
| 卡片 / 情话 / 命运池 | `js/data.js` → `cards` / `soft` / `hot` / `fates` / `lines` |
| 刮刮乐骚话卡 | `js/data.js` → `scratchLines`（扇形摊开，点击抽选要刮的卡，每项一张卡） |
| 默认纪念日 | `js/data.js` → `CONFIG.defaultMoments`（默认"在一起 · 2025-08-28"，页面始终保留它） |
| 主题配色 | `css/themes.css` → 两套 `--xxx` 变量 |
| 照片 | 新增 `photos/photoXX.jpg`，并在 `index.html` 照片墙里加一行 `<figure>` |

## 双主题切换

页面右上角按钮一键切换 **玫瑰梦境（默认·粉色浪漫）** 与 **金色剧场（深色奢华金·电影感）**，
选择会记住在浏览器里（localStorage 键 `yule_theme_v2`）。首次打开新版本时默认强制为玫瑰梦境，
自动清理旧版主题记忆。

## 部署

### GitHub Pages
1. 把整个 `yule/` 目录推送到仓库（如 `DYxiaoyu/yule`）。
2. Settings → Pages → Build and deployment → 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`。
3. 访问 `https://DYxiaoyu.github.io/yule/`。

### Render（Static Site）
1. New → Static Site，连接仓库。
2. Build Command 留空，Publish directory 填 `.`（根目录）。
3. 部署完成即得线上地址。

### Coolify
1. 新建资源 → Static Site（Nginx），指向仓库或上传目录。
2. 根目录即 `index.html`，无需构建命令。

> 提示：入场门是仪式感入口（点"有啥不敢的→"进入）；默认纪念日"在一起"固定为 2025-08-28，
> 想换日期在 `js/data.js` 的 `CONFIG.defaultMoments` 里改。

## 验证

- 本地：直接双击 `index.html`（无需服务器，无跨域依赖）。
- 线上：确认 `photos/`、`css/`、`js/`、`favicon.svg` 与 `index.html` 在同一目录层级。
- 自检截图（桌面 1440×900 / 移动 390×844）由 `_shots/` 目录产出。
