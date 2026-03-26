# Dashboard 修复 & 全量爬取 - 设计方案

**日期**: 2026-03-25  
**状态**: 待用户确认

---

## 问题分析

### Issue 1: 概览页报告入口一直加载

**根因**: 后端服务（port 3001）未运行。前端 `/api` 请求全部走代理到 `localhost:3001/api`，但后端已停止。

**表现**: 
- 前端 fetch 持续等待，最终返回 502 "Backend unavailable"
- 页面卡在加载状态

**修复方案**:
1. 启动后端服务 `node server.js`（后台运行）
2. 验证前端能正常获取数据

---

### Issue 2: 报告仅包含 Top 10 仓库，需改为全量爬取

**根因**: `trendshift_tracker.py` 中多处 `[:10]` 限制

**涉及位置**:
| 函数 | 行 | 当前代码 | 修改后 |
|------|-----|---------|--------|
| `generate_ai_analysis` | ~140 | `for r in repos[:10]:` | `for r in repos:` |
| `build_report` | ~180 | `for i, r in enumerate(repos[:10], 1):` | `for i, r in enumerate(repos, 1):` |
| `build_report` | 语言分布 | `for r in repos[:10]:` | `for r in repos:` |

**注意**: 
- 全量爬取会增加 GitHub API 调用量（每个 repo 一次 `gh_detail` 调用）
- 脚本已有 `time.sleep(0.3)` 限速，全量处理时间约 `n * 0.3` 秒
- 建议添加批量处理或分页，但暂不实现（YAGNI）

---

## 修改计划

### Phase 1: 启动后端（5分钟）
- [ ] 启动 backend server.js 后台运行
- [ ] 验证 `curl http://localhost:3001/api/reports?limit=1` 有响应
- [ ] 验证前端概览页正常显示

### Phase 2: 修改爬虫脚本（10分钟）
- [ ] 移除 `generate_ai_analysis` 中的 `[:10]` 限制
- [ ] 移除 `build_report` 中的 `[:10]` 限制（两处）
- [ ] 手动测试脚本，确认能获取所有仓库

### Phase 3: 验证（5分钟）
- [ ] 重新运行 cron 或手动触发脚本
- [ ] 验证数据库中包含所有仓库
- [ ] 验证前端显示完整列表

---

## 风险 & 注意事项

1. **GitHub API 限流**: 全量爬取可能触发 GitHub API 限流（5000次/小时），脚本已有 0.3s 间隔，风险较低
2. **数据库大小**: 全量 repos_json 可能很大，已设置 `express.json({ limit: '10mb' })`，应足够
3. **前端性能**: 如果 repos 很多，渲染可能变慢，暂不实现分页（YAGNI）

---

## 替代方案（暂不实现）

- 分页加载（前端按需请求）
- 只在数据库中存储 meta，不存完整 repos_json
- 使用 cursor-based pagination 避免一次性加载

---

**等待用户确认后开始执行**
