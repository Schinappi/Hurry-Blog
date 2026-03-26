import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, h as createAstro, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_Bxd4-Brk.mjs';
/* empty css                               */
export { renderers } from '../renderers.mjs';

const $$Astro = createAstro();
const $$Rss = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Rss;
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "RSS \u8BA2\u9605\u6E90 - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <div class="breadcrumb"> <a href="/">概览</a> <span>/</span> <span>RSS 订阅源</span> </div> <h1 class="page-title">📡 RSS 订阅源</h1> <p class="page-desc">管理你的订阅源配置</p> </div>  <div class="stats-row"> <div class="stat-item"> <span class="stat-value" id="source-count">-</span> <span class="stat-label">订阅源</span> </div> <div class="stat-item"> <span class="stat-value" id="article-count">-</span> <span class="stat-label">文章</span> </div> <div class="stat-item"> <span class="stat-value" id="today-count">-</span> <span class="stat-label">今日新增</span> </div> </div>  <div class="card"> <div class="card-header"> <h2 class="card-title">添加订阅源</h2> </div> <form id="add-source-form" class="add-form"> <div class="form-row"> <div class="form-group"> <label>名称</label> <input type="text" name="name" placeholder="例如：Hacker News" required> </div> <div class="form-group flex-2"> <label>URL</label> <input type="url" name="url" placeholder="https://example.com/feed.xml" required> </div> <div class="form-group"> <label>分类</label> <select name="category"> <option value="科技">科技</option> <option value="创业">创业</option> <option value="工具">工具</option> <option value="设计">设计</option> <option value="其他">其他</option> </select> </div> <div class="form-actions"> <button type="submit" class="btn btn-primary">添加</button> </div> </div> </form> </div>  <div class="card"> <div class="card-header"> <h2 class="card-title">订阅源列表</h2> <button class="btn btn-ghost" id="refresh-all-btn" onclick="refreshAllSources()">🔄 刷新全部</button> </div> <div id="sources-list" class="sources-list"> <div class="loading">加载中...</div> </div> </div>  <div class="card"> <div class="card-header"> <h2 class="card-title">最新文章</h2> <div class="filter-tabs"> <button class="tab-btn active" id="tab-all" onclick="switchTab('all')">全部</button> <button class="tab-btn" id="tab-today" onclick="switchTab('today')">今日</button> </div> </div> <div id="articles-list" class="articles-list"> <div class="loading">加载中...</div> </div> </div> ` })}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/rss.astro?astro&type=script&index=0&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/rss.astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/rss.astro";
const $$url = "/rss";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Rss,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
