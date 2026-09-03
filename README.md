# iOS 开发成长之路 · 交互式学习站点

从零基础到架构师的纯静态学习站点：**零构建、零依赖、纯 HTML/CSS/JS**，可直接部署到 GitHub Pages。

## 功能

- 🗺️ **学习地图 + 思维导图**：3 阶段（L1 入门 / L2 进阶 / L3 架构）· 10 模块 · 47 知识点，SVG 思维导图节点可点击直达
- 🧑‍🏫 **每个知识点 8 要素**：通俗讲解（费曼式大白话）· 生活类比 · 动画演示 · 代码示例 · 随堂小测（自动判题 + 逐选项错因解析）· 知识关联 · 记忆锚点 · 面试官视角
- 📈 **学习进度**：自动记录学过哪些、测验最高分，全部保存在浏览器 localStorage
- ⏰ **遗忘曲线复习**：学完的知识点按 **1 天 → 3 天 → 7 天** 三轮提醒复习，首页「今日复习清单」直接列出

## 本地预览

方式一：直接双击打开 `index.html`（无需服务器）。
方式二（推荐）：

```bash
cd 本目录
python3 -m http.server 8000
# 浏览器访问 http://localhost:8000
```

## 部署到 GitHub Pages（3 步）

> 把**本目录**（即 README 所在目录）作为 Git 仓库根目录推送即可。

```bash
# 1. 初始化并推送（在 GitHub 上先建一个空仓库，例如 yourname/ios-road）
cd 本目录
git init
git add -A
git commit -m "init: iOS 学习站点"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

2. 打开仓库页面 → **Settings** → 左侧 **Pages** → Source 选择 **Deploy from a branch** → Branch 选 **main**、Folder 选 **/ (root)** → Save。
3. 等待 1-2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/` 即可。

> 站点已含 `.nojekyll`，GitHub Pages 会原样托管全部静态文件；所有资源均为相对路径，部署在子路径下也能正常访问。

## 目录结构

```
.
├── index.html          # 学习地图 + 思维导图 + 进度总览 + 复习清单
├── assets/
│   ├── css/style.css   # 全局样式
│   └── js/             # data(地图数据) / progress(进度与遗忘曲线) / quiz(判题引擎) / page / map
├── l1-basics/          # L1 入门：Swift 基础、Xcode 与工程、SwiftUI
├── l2-advanced/        # L2 进阶：ARC、GCD、网络、持久化
├── l3-architecture/    # L3 架构：架构模式、组件化、性能与上架
└── .nojekyll
```

## 维护指南

- **增删知识点**：先改 `assets/js/data.js`（地图、进度、翻页都从这里读），再按相同页面结构增删 HTML。
- **页面结构契约**：每个知识点页面必须包含 8 个锚点 id：`feynman / analogy / demo / code / quiz / links / anchor / interview`，随堂小测写在 `<script type="application/json" class="quiz-data">` 中。
- **改完自检**：`node work/tools/check.cjs`（若保留了 work 目录），或逐页人工检查内链与 JSON。
