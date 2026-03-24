import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_DG6dZhQ3.mjs';
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6982\u89C8 - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <h1 class="page-title">📊 概览</h1> <p class="page-desc">你的个人数据指挥中心</p> </div> <div class="grid-stats" id="stats"> <div class="stat-card"> <div class="stat-card-value" id="stat-sources">-</div> <div class="stat-card-label">数据源</div> </div> <div class="stat-card"> <div class="stat-card-value" id="stat-reports">-</div> <div class="stat-card-label">报告总数</div> </div> <div class="stat-card"> <div class="stat-card-value" id="stat-bookmarks">-</div> <div class="stat-card-label">我的收藏</div> </div> <div class="stat-card"> <div class="stat-card-value" id="stat-annotations">-</div> <div class="stat-card-label">我的标注</div> </div> </div> <div class="card"> <div class="card-header"> <h2 class="card-title">📂 数据源</h2> <a href="/sources" class="badge badge-primary">查看全部</a> </div> <div class="source-grid" id="sources"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> </div> <div class="card"> <div class="card-header"> <h2 class="card-title">📄 最新报告</h2> </div> <div class="report-list" id="latest-reports"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> </div> ` })} ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/index.astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/index.astro";
const $$url = "";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
