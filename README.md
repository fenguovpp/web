# 疯果 VPP 静态落地页

纯前端静态站点：提供**多线路下单导航**、**延迟测速推荐**，以及 Shadowrocket / Karing 等客户端的**多端使用教程**。

支持 **Vercel / Netlify / Firebase Hosting** 部署，并可在前面挂**中国优化 CDN**（CN2 GIA / CUPM / CMIN2 等），回源到 Vercel（美西 `sfo1`）。

---

## 功能概览

| 页面 | 路径 | 说明 |
|------|------|------|
| 安全导航 | `public/index.html` | 多下单通道入口、延迟探测、最优线路「推荐」、微信/QQ 内置浏览器拦截 |
| 使用教程 | `public/course.html` | iOS / Android / Mac / Windows 图文教程与客户端下载；可同步 Karing 最新 Release |

其他能力：

- 线路测速（`fetch` + `no-cors`），自动高亮最低延迟线路
- 教程页按设备切换图文清晰度（移动端 WebP / 桌面高清 JPG）
- 在线客服入口（Tawk.to）

---

## 目录结构

```text
.
├── public/                      # 站点根目录（多平台统一发布）
│   ├── index.html               # 首页：下单通道与延迟测速
│   ├── course.html              # 使用教程与客户端下载
│   ├── robots.txt               # 搜索引擎爬虫规则（主域名）
│   ├── sitemap.xml              # 站点地图（https://xx.vppn.top/）
│   ├── _headers                 # Cloudflare Workers Static Assets 缓存策略
│   ├── staticwebapp.config.json # Azure Static Web Apps 路由与缓存配置
│   ├── js/
│   │   └── disable-devtool.js   # 教程页防调试脚本
│   └── img/                     # 轻量化 WebP 教程截图与图标
├── cdn/
│   └── origin.example.json      # CDN 回源 Vercel 配置模板 / 上线清单
├── cf-worker.js                 # Cloudflare Worker 入口（UA 拦截与资源响应头）
├── cloudflare.config.ts         # Cloudflare Workers 部署配置
├── deploy-cf.sh                 # 整理 public/ 到 dist/ 并执行 cf deploy
├── package.json                 # 本地预览与空构建脚本
├── vercel.json                  # Vercel（output = public，region = hkg1）
├── netlify.toml                 # Netlify（publish = public）
├── firebase.json                # Firebase Hosting（cleanUrls = true）
├── .firebaserc                  # Firebase 项目绑定（dxfg / dxfgvpp）
└── .github/workflows/
    ├── azure-static-web-apps.yml # 推送 main 自动部署 Azure Static Web Apps
    └── firebase.yml             # 推送 master 自动部署 Firebase
```

---

## 仓库同步与推送目标（防遗漏清单）

每次修改代码、线路或教程后，需同步推送到以下 **3 个 Git 仓库**：

| 仓库 | 目标分支 | 对应账号 (`gh`) | 发布目录 | 用途说明 |
|------|----------|-----------------|----------|----------|
| `https://github.com/womingxiaozu/QRcode.git` | `main` | `womingxiaozu` | 根目录 `.` | 根目录版（Netlify / EdgeOne / Cloudflare Workers / Azure Static Web Apps） |
| `https://github.com/fenguovpp/web.git` | `main` | `fenguovpp` | `public/` | `public/` 版主仓库（Vercel / Netlify / CDN 回源 / Cloudflare / Azure） |
| `https://github.com/suxayii/QRcode.git` | `master` | `suxayii` | `public/` | `public/` 版，推送 `master` 自动触发 `.github/workflows/firebase.yml` 部署到 Firebase Hosting（`dxfg` / `dxfgvpp`） |

### 推送命令示例

```bash
# 1. 推送到 womingxiaozu/QRcode（根目录结构 -> main）
gh auth switch --user womingxiaozu
git push origin main

# 2. 推送到主仓库 fenguovpp/web（public/ 结构 -> main）
gh auth switch --user fenguovpp
git push origin main

# 3. 同步推送到 Firebase 绑定仓库 suxayii/QRcode（public/ 结构 -> master）
# 注意：各仓库提交历史独立，请在对应克隆目录增量同步后推送
gh auth switch --user suxayii
git push origin master
```

> **注意**：
> - `womingxiaozu/QRcode` 使用仓库根目录 `.` 作为发布目录，而 `fenguovpp/web` 与 `suxayii/QRcode` 使用 `public/` 作为发布目录；跨仓库同步页面或静态资源时请注意目录映射（以及 `deploy-cf.sh`、`azure-static-web-apps.yml` 中的路径差异）。
> - `firebase.yml` 仅监听 `master` 分支；推送到 `fenguovpp/web` 的 `main` 分支不会自动触发 Firebase 部署，需在 GitHub Actions 手动 `workflow_dispatch`，或以 `suxayii/QRcode` 的 `master` 推送为准。
> - `robots.txt`、`sitemap.xml` 与 HTML `canonical` 当前固定指向 `https://xx.vppn.top/`，若某仓库绑定了独立域名请按需调整。

---

## 本地预览

需要 **Node.js ≥ 18**。

```bash
# 安装依赖（本项目无生产依赖，可跳过）
npm install

# 空构建（静态站无需编译，供 CI / 平台调用）
npm run build

# 本地静态服务：http://localhost:3000
npm start
```

也可直接用任意静态服务器打开 `public/`，例如：

```bash
npx serve public -l 3000
```

---

## 部署

发布目录均为 **`public/`**，无需框架构建。

### Vercel（推荐作 CDN 源站）

1. 导入本仓库  
2. 会自动读取 `vercel.json`  
3. **不要**再把 Root Directory 设成 `public`（配置里已指定 `outputDirectory`）  
4. Function Region 已设为 **`sfo1`（旧金山 / 美西）**，便于美洲优化线路回源  

CLI：

```bash
npx vercel --prod
```

### Netlify

1. 导入仓库，自动读取 `netlify.toml`  
2. Publish directory：`public`  
3. Build command：`npm run build`  

CLI：

```bash
npx netlify deploy --prod --dir=public
```

### Firebase Hosting

已配置 target `dxfg`，项目见 `.firebaserc`。

```bash
firebase deploy --only hosting:dxfg --project dxfgvpp
```

或依赖 GitHub Actions：推送 `master` / 手动触发 `.github/workflows/firebase.yml`（需配置 `FIREBASE_TOKEN` Secret）。

---

## CDN 回源 Vercel（中国大陆优化）

面向大陆用户时，**不要**让终端用户直连 `*.vercel.app`。推荐：

```text
用户（大陆）
  → 你的域名（解析到中国优化 CDN，美洲入口）
  → CDN HTTPS 回源
  → Vercel sfo1（美西）
  → public/
```

### 要点

| 项 | 建议 |
|----|------|
| 公网 DNS | 只指向 CDN，不要和 Vercel 双解析 |
| 回源地址 | `你的项目.vercel.app`，或专用 `origin.你的域名.com`（更推荐） |
| 回源 Host / SNI | 必须与回源域名一致 |
| 回源协议 | HTTPS / 443 |
| 回源地域 | 美西（LAX / SJC），与 CN2 GIA、CUPM、CMIN2 落地一致 |
| Vercel 保护 | 生产环境勿开 Password / Deployment Protection，否则 CDN 回源 401 |

### 缓存策略（源站已配置）

| 路径 | CDN / 共享缓存 | 浏览器 |
|------|----------------|--------|
| HTML、`/`、`/course` | 约 120s + SWR | 不强制长缓存 |
| `/js/*` | 约 7 天 | 约 1 天 |
| `/img/*` | 约 30 天 | 约 7 天 |

更新 HTML 后建议在 CDN 上 purge：`/`、`/course`（及对应 `.html`）。静态资源文件名未变时需 purge `/img/*` 或 `/js/*`。

### 配置模板

完整字段说明、DNS 示例与上线检查清单见：

**[`cdn/origin.example.json`](./cdn/origin.example.json)**

可复制为 `cdn/origin.json` 按自己的域名填写（`origin.json` 勿提交密钥类信息）。

---

## 配置与缓存头说明

- **`Cache-Control`**：浏览器 + 通用中间缓存  
- **`CDN-Cache-Control`**：部分外层 CDN 优先读取  
- **`Vercel-CDN-Cache-Control`**：仅影响 Vercel 自有边缘缓存  

HTML 使用较短 `s-maxage`，便于发版后较快生效；图片与脚本使用较长共享缓存，降低回源。

---

## 开发说明

- 技术栈：原生 HTML / CSS / JS，无构建工具链依赖  
- 修改下单线路：编辑 `public/index.html` 中入口链接与测速 `lines` 数组（注意展示 URL 与测速 URL 保持一致）  
- 修改教程与下载：编辑 `public/course.html`；Karing 版本通过 GitHub API + 代理拉取  
- 样式与逻辑以内联为主，改完直接部署 `public/` 即可  

---

## 注意事项

1. 微信 / QQ 内置浏览器会被首页脚本拦截，需引导用户用系统浏览器打开（产品行为，非故障）。  
2. 测速使用 `no-cors`，结果为连通性粗测，不能区分业务 HTTP 状态码。  
3. 教程页依赖外网（Google Fonts、GitHub 代理、下载域名等），弱网或代理异常时可能影响部分功能。  
4. 业务与合规请自行评估；本仓库仅提供静态页面与部署配置。  

---

## License

Private / 未声明开源协议。若对外公开请自行补充 License。
