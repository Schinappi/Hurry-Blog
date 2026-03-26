# 🚀 Hurry-Blog - Personal DataHub

个人数据指挥中心，聚合 GitHub 趋势榜、RSS 订阅资讯、文章收藏管理。

![Theme](https://img.shields.io/badge/Theme-Dark%2FLight-brightgreen)
![Node](https://img.shields.io/badge/Node-22+-green)
![Astro](https://img.shields.io/badge/Astro-5.0+-orange)

---

## ✨ 功能特性

### 📊 GitHub 趋势榜
- 每日自动抓取 [Trendshift](https://trendshift.io) GitHub 热门 Repo 排行榜
- 按当日 star 增量排序，展示增长最快的项目
- AI 深度分析每个项目——能做什么、商业机会
- 一键收藏到个人书签库

### 📡 RSS 订阅
- 支持添加任意 RSS/Atom 订阅源
- 全部文章 / 今日文章 Tab 切换浏览
- 定时刷新，聚合阅读
- 支持科技、创业、工具等多分类

### 🔖 书签收藏
- 收藏 GitHub Repo 或任意链接
- AI 自动生成简介、分析机会
- 评论和笔记功能
- 分类筛选

### 🌙 主题切换
- 深色 / 浅色模式一键切换
- 自动记忆用户偏好

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Astro 5 + 原生 JavaScript |
| 后端 | Express.js + better-sqlite3 |
| 数据库 | SQLite（WAL 模式） |
| 数据源 | Trendshift.io / GitHub API / RSS |

---

## 📁 项目结构

```
personal-dashboard/
├── backend/
│   ├── server.js          # Express API 服务
│   ├── data/              # SQLite 数据库
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/         # Astro 页面
│   │   │   ├── index.astro     # 概览（仪表盘）
│   │   │   ├── rss.astro      # RSS 订阅管理
│   │   │   ├── bookmarks.astro # 书签收藏
│   │   │   ├── sources.astro   # 订阅源管理
│   │   │   └── report/[id].astro # AI 报告详情
│   │   └── layouts/
│   └── package.json
└── start.sh               # 一键启动脚本
```

---

## 🚀 快速部署

### 环境要求
- Node.js >= 18
- Python >= 3.8（用于 Trendshift 脚本）
- Git

### 1. 克隆仓库
```bash
git clone https://github.com/Schinappi/Hurry-Blog.git
cd Hurry-Blog
```

### 2. 安装后端依赖
```bash
cd personal-dashboard/backend
npm install
```

### 3. 安装前端依赖
```bash
cd ../frontend
npm install
```

### 4. 构建前端
```bash
npm run build
```

### 5. 启动服务
```bash
# 方式一：一键启动（推荐）
cd personal-dashboard
./start.sh

# 方式二：手动启动
# 终端 1：启动后端（port 3001）
cd backend && node server.js

# 终端 2：启动前端（port 4321）
cd frontend && node ./dist/server/entry.mjs
```

### 6. 访问
- 前端：http://localhost:4321
- 后端 API：http://localhost:3001

---

## ⏰ 定时任务

Trendshift 每日趋势榜通过 OpenClaw Cron 自动更新：

```bash
openclaw cron add \
  --name "Trendshift 每日热门 Repo 推送" \
  --schedule "30 8 * * *" \
  --tz "Asia/Shanghai" \
  --timeout 180 \
  --message "执行脚本 ~/.openclaw/workspace/scripts/trendshift_tracker.py，读取报告并通过 QQ 发送"
```

---

## 🔧 自定义配置

### 更换 GitHub Token
Trendshift 脚本调用 GitHub API，免费 Token 即可（速率限制 60次/小时）。

### 添加 RSS 订阅源
访问 `/sources` 页面，填写订阅源名称和 RSS URL 即可。

### 数据库
数据存储在 `backend/data/dashboard.db`，SQLite 格式，可直接用任何 SQLite 工具查看。

---

## 📝 License

MIT
