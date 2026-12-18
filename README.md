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
├── photos/             # 照片素材（photo01 ~ photo12.jpg）
└── _backup/            # 原单文件版备份（index-v1-original.html），不属于交付物
```

## 快速自定义

| 想改什么 | 去哪改 |
|---|---|
| 音乐歌单 | `js/data.js` → `playlist`（换 url 即可；网易云外链有防盗链，失效就换源） |
| 卡片 / 情话 / 命运池 | `js/data.js` → `cards` / `soft` / `hot` / `fates` / `lines` |
| 刮刮乐骚话卡 | `js/data.js` → `scratchLines`（封面流：左右滑动换一张，点中间那张抽出来刮；每项一张卡，数量不限） |
| 默认纪念日 | `js/data.js` → `CONFIG.defaultMoments`（默认"在一起 · 2025-08-28"，页面始终保留它） |
| 主题配色 | `css/themes.css` → 两套 `--xxx` 变量 |
| 照片 | 新增 `photos/photoXX.jpg`，并在 `index.html` 照片墙里加一行 `<figure class="photo-frame" data-date="…">`（悬停或触摸常显日期） |

## 刮刮乐（封面流）

12 张卡排成一条封面流：中间一张完整可点，两侧斜插后退。
左右拖动切换当前卡（底部圆点 + "第 N / 12 张"），点中间那张就把它抽出来，
然后用手指或鼠标刮开涂层（连续笔迹，刮掉约三成就自动揭晓，涂层会整片退场），
刮完点"换一张"回到封面流继续挑。刮过的卡会记成"已刮开"，再抽出来直接给结果；
底部圆点里已刮开的那几颗会变成浅色。

## 音乐播放器

右下角默认展开一块毛玻璃小面板（封面、曲名、合成频谱、进度条）。
点面板右上角的"–"收成一颗粉色胶囊（音符 + "音乐" + 跳动均衡器），随时点回来；
窄屏（宽度 < 1000px）默认就是胶囊态，不挡内容。进度条可点击/拖动定位，
键盘 ←/→ 可 ±5 秒；`body.locked`（还在封面）时播放器与胶囊都不出现。

## 无障碍 / 小细节

- 双模式开关是真 `role="switch"`：`aria-checked` 会跟着状态走，Enter / 空格可切换。
- 纪念日弹窗：Esc 关闭，点遮罩关闭，打开时锁背景滚动。
- 翻牌正反面用 `backface-visibility` + `visibility` 双保险，翻过去看不见旧字。
- 全站尊重 `prefers-reduced-motion`：粒子只画一帧，过渡全部近似归零。

## 双主题切换

进门之后右上角按钮一键切换 **玫瑰梦境（默认·粉色浪漫）** 与 **金色剧场（深色奢华金·电影感）**，
选择会记住在浏览器里（localStorage 键 `yule_theme_v2`）。首次打开新版本时默认强制为玫瑰梦境，
自动清理旧版主题记忆。封面（入场门）阶段这两个按钮是隐藏的，先让人完整看信。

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
