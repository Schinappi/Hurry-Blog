# RSS 订阅系统 - 设计规范

**日期**: 2026-03-25  
**状态**: 待执行

---

## 需求概述

在 DataHub 概览页添加 RSS 订阅源入口卡片，点击后进入 RSS 管理页面，可配置订阅源，并在每日报告中展示 RSS 推送内容。

---

## 技术架构

### 数据模型

```sql
-- RSS 订阅源表
CREATE TABLE rss_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'General',
  enabled INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- RSS 文章表
CREATE TABLE rss_articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  link TEXT NOT NULL,
  description TEXT,
  pub_date DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (source_id) REFERENCES rss_sources(id),
  UNIQUE(source_id, link)
);
```

### API 设计

| Method | Endpoint | 描述 |
|--------|----------|------|
| GET | `/api/rss/sources` | 获取所有订阅源 |
| POST | `/api/rss/sources` | 添加订阅源 |
| PUT | `/api/rss/sources/:id` | 更新订阅源 |
| DELETE | `/api/rss/sources/:id` | 删除订阅源 |
| GET | `/api/rss/articles` | 获取文章列表（可按 source_id 过滤） |
| POST | `/api/rss/fetch` | 手动触发抓取 |

### 文件结构

```
backend/
  server.js          # 添加 /api/rss/* 路由
  database.js        # 添加 rss_tables 初始化
  scripts/
    rss_tracker.py  # RSS 抓取脚本（新增）

frontend/
  src/pages/
    index.astro           # 概览页（添加 RSS 卡片）
    rss.astro            # RSS 管理页面（新增）
    api/
      rss/[...path].ts   # RSS API 代理（新增）
```

---

## 开发阶段

### Phase 1: 后端基础（2小时）

#### 1.1 数据库扩展
- [ ] 在 database.js 中添加 rss_sources 和 rss_articles 表初始化

#### 1.2 后端 API
- [ ] 实现 GET /api/rss/sources
- [ ] 实现 POST /api/rss/sources
- [ ] 实现 PUT /api/rss/sources/:id
- [ ] 实现 DELETE /api/rss/sources/:id
- [ ] 实现 GET /api/rss/articles

#### 1.3 RSS 抓取脚本
- [ ] 创建 scripts/rss_tracker.py
- [ ] 支持多源抓取
- [ ] 定时任务配置

### Phase 2: 概览页 RSS 卡片（1小时）

#### 2.1 卡片设计
- [ ] 添加 RSS 入口卡片（类似 GitHub 趋势榜）
- [ ] 显示订阅源数量统计
- [ ] 显示未读文章数量
- [ ] 点击跳转管理页面

### Phase 3: RSS 管理页面（2小时）

#### 3.1 页面布局
- [ ] 订阅源列表展示
- [ ] 添加订阅源表单
- [ ] 编辑/删除功能
- [ ] 分类筛选

#### 3.2 功能实现
- [ ] 添加订阅源（名称、URL、分类）
- [ ] 编辑订阅源
- [ ] 删除订阅源
- [ ] 测试订阅源连接

### Phase 4: 报告集成（1小时）

#### 4.1 报告页面
- [ ] 在每日报告中展示 RSS 推送
- [ ] 按天分组显示
- [ ] 链接到原文章

### Phase 5: 默认订阅源配置（1小时）

#### 5.1 默认订阅源
- [ ] Hacker News: https://news.ycombinator.com/rss
- [ ] TechCrunch: https://techcrunch.com/feed/
- [ ] RSSHub Radar (科技): https://rsshub.rssforever.com/radar
- [ ] AI 科技博客: 待定
- [ ] 产品设计: 待定

#### 5.2 初始化
- [ ] 首次运行自动插入默认源
- [ ] 首次抓取所有源

---

## 默认订阅源列表

| 名称 | URL | 分类 |
|------|-----|------|
| Hacker News | https://news.ycombinator.com/rss | 科技 |
| TechCrunch | https://techcrunch.com/feed/ | 科技 |
| RSSHub | https://rsshub.rssforever.com/radar | 工具 |
| The Verge | https://www.theverge.com/rss/index.xml | 科技 |
| 36kr | https://36kr.com/feed | 创业 |

---

## 风险与注意事项

1. **RSS 源可用性**: 某些 RSS 源可能有反爬措施，需要 User-Agent
2. **抓取频率**: 限制频率避免被封
3. **文章存储**: 定期清理旧文章（保留 30 天）
4. **CORS**: 前端通过 /api 代理访问，避免跨域

---

## 待用户确认

1. 默认订阅源列表是否合适？
2. 文章保留天数？（默认 30 天）
3. 抓取频率？（默认每天 3 次）

---

**确认后开始执行**
