import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_CYrc1IxY.mjs';
export { renderers } from '../renderers.mjs';

const $$Sources = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6570\u636E\u6E90 - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <h1 class="page-title">📂 数据源</h1> <p class="page-desc">管理你的所有数据订阅</p> </div> <div class="source-grid" id="sources"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> <div class="card" style="margin-top: 24px;"> <div class="card-header"> <h2 class="card-title">📄 所有报告</h2> <div class="filter-bar"> <select id="source-filter"> <option value="">全部数据源</option> </select> </div> </div> <div class="report-list" id="reports"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> </div> ` })} ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/sources.astro?astro&type=script&index=0&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/sources.astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/sources.astro";
const $$url = "/sources";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Sources,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
