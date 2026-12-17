# 天童ケイ —「此刻，在这里的我」

以《蔚蓝档案》角色 **天童ケイ（Tendou Kei / 天童凯伊）** 的第一人称口吻制作的同人个人网站。

纯静态站点：**HTML + CSS + 原生 JavaScript**，没有构建步骤、没有第三方依赖、没有外部网络请求。
所有图片、字体回退与脚本都在本地。

> 「……来了啊，老师。这里是我的网站。好好看到最后。」

---

## 在线访问

**在线地址：** <https://miraichaya.github.io/kei-personal-website/>

已通过 GitHub Pages 托管（仓库 `miraichaya/kei-personal-website`）。

### 本地打开

**直接看：** 双击 `index.html`，用 Chrome / Edge 打开即可。

**或者起一个本地服务器**（推荐，氛围更接近「上线」）：

```powershell
cd C:\Users\AI\Desktop\App_Project\kei
python -m http.server 8765 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8765/
```

网站是单页结构，不依赖任何本地服务器接口；部署时把整个 `kei` 文件夹原样上传即可
（GitHub Pages / Cloudflare Pages / Vercel / Nginx 都可以）。

---

## 页面里有什么

| 区块 | 内容 |
| --- | --- |
| HERO | 「天童 ケイ」大标题、学生证造型头像卡、会浮动的几何光环 |
| 01 / ABOUT ME | 第一人称自我介绍 + 学生档案（名字、学校、社团、生日、身高、CV、武器…） |
| 02 / WHAT I LIKE | 喜欢的东西：爱丽丝、打扮、游戏（本人否认）、打扫、茶点、安静的早晨；以及不擅长应付的事与习惯 |
| 03 / COMBAT DATA | 固有武器 Luminous Nova、★5/Lv.90 基础数值、地形适性、职介、四个技能的完整说明 |
| 04 / RECORD | 从「钥匙」到「天童凯伊」的 6 段主线记录（带剧透提醒） |
| 05 / WORDS | 12 句台词切换终端（日文原文 + 中文译文 + 出处） |
| 06 / MOMOTALK | 离线小对话：输入或点快捷回复，她会用自己的口吻答你 |
| 07 / ONE LAST THING | 一封写给老师的信 |
| Footer | 同人声明、资料来源、版权说明 |

### 可以玩的小地方

- **语录终端**：左右箭头按钮、12 个圆点，或键盘 ← → 切换台词；纯中文台词会切换成居中大字样式。
- **MomoTalk 离线对话**：关键词匹配（可爱、游戏、爱丽丝、消失、Key、光よ、老师辛苦了……），
  带「正在输入」动画。**不联网、不保存、不上传**，刷新即清空；回复是站内预设的。
- **光环彩蛋**：点一下首屏那块粉色的几何光环，会有反应。
- **学生证**：桌面端鼠标悬停会轻微 3D 倾斜，有指针跟随光。
- **其他**：滚动进度条、导航当前分区高亮、滚动出现动画、手机端抽屉导航、
  `prefers-reduced-motion` 降级、`#hash` 直达各分区。

---

## 文件结构

```
kei/
├─ index.html                 # 全部文案与语义化结构
├─ README.md                  # 这份说明
├─ assets/
│  ├─ css/style.css           # 设计系统 + 响应式（手写 CSS）
│  ├─ js/main.js              # 交互：语录、对话、彩蛋、滚动效果、星屑画布
│  └─ img/
│     ├─ kei-portrait.png    # 学生档案头像（540×669，由 1260×2388 高清立绘裁切）
│     ├─ kei-amas.png        # AMAS 机体形态
│     ├─ kei-prototype.png   # 十字神名缺陷素体形态
│     ├─ kei-logo.png        # 新网站 Logo：从生成的 Logo 中裁出的徽记（透明背景，370×441）
│     └─ favicon.png         # 新 Logo 制作的网站图标（128×128）
└─ docs/
   ├─ research-notes.md       # 角色资料检索笔记（含来源链接）
   ├─ logo-source.png         # 站长生成的原版 Logo 图（1024×1024，作留档）
   ├─ preview-desktop.png     # 桌面预览截图
   └─ preview-mobile.png      # 手机预览截图
```

### 想改内容改哪里

- 文案/结构：`index.html`（章节 id 依次是 `home → about → likes → data → record → quotes → talk → letter`）。
- 颜色、字号、间距：`assets/css/style.css` 顶部 `:root` 的 CSS 变量。
- 首屏右侧（学生证＋光环＋轨道＋贴纸）整体缩放：`--hero-visual-scale`（当前 `0.85`，即缩小 15%）。
- 语录：`assets/js/main.js` 里的 `quotes` 数组（`jp` 留空会显示纯中文大字样式）。
- MomoTalk 回复：`assets/js/main.js` 里的 `chatRules`（`keys` 关键词 + `replies` 候选）与 `chatFallbacks`。
- 视觉细节：光环是 `index.html` 里 `#haloTouch` 的内联 SVG；星屑是 `main.js` 的 `starfield()`。

---

## 设计说明

- **配色**：深墨紫底（#0a0710）＋ 光环粉（#ff6c9f）＋ 银白文字。取自她白发红瞳与粉色几何光环的印象。
- **Logo**：来自站长生成的 1024×1024 原图（`docs/logo-source.png` 留档）。只裁出其中的「几何光环＋K＋心电线」徽记（`assets/img/kei-logo.png`，370×441 透明 PNG），原图下方的「KAYOKO / ONIKATA KAYOKO」文字没有使用。页眉、页脚与 favicon 都已换成这一徽记。
- **字体**：不联网，全部走系统字体栈 —— 中文 `Microsoft YaHei UI` / 日文 `Yu Gothic UI` /
  拉丁 `Bahnschrift` + `Cascadia Code` 等；信件用宋体类衬线。
- **图形**：光环、轨道、扫描线网格、BARCODE 全是 CSS / 内联 SVG 画的，没有额外图片依赖。
- **响应式**：1440 / 1024 / 960 / 760 / 560 五个断点，手机端导航变抽屉；320px 宽度也能看。
- **无障碍**：语义化地标、skip link、可见焦点、aria-expanded / aria-current / aria-live、
  装饰元素 `aria-hidden`、减少动态效果偏好。

---

## AI 制作声明

**本站完全由 AI 制作。**

从第一人称角色文案、页面结构、视觉设计，到 HTML / CSS / 原生 JavaScript 交互、角色图片裁切、Logo 提取、预览截图与文档，均由 AI 生成与整理。
站长只提供原始素材、提出需求，并完成 GitHub Pages 托管与发布。

> This entire website was made by AI — copywriting, design, code, image processing and documentation included.

---

## 同人声明与版权

- 本站是**非商业同人作品**，与《蔚蓝档案》官方（NEXON Games / Yostar）无关。
- 角色「天童ケイ」及相关设定、立绘版权归 **© NEXON Games / Yostar** 所有。
- 头图 / AMAS / 缺陷素体三张素材来自公开角色资料站
  [シャーレカレンダー](https://schalecalendar.com/jp/students/kei)；
  原文与数值参考见 [docs/research-notes.md](docs/research-notes.md)。
- 站内台词中文译文为整理/节选；一切以游戏内原文为准。
- 网站里的文案是以角色口吻的**再创作**，不是官方发言。

---

*built by Kei (AI-made) · online at <https://miraichaya.github.io/kei-personal-website/> · last updated 2026.12.17*
