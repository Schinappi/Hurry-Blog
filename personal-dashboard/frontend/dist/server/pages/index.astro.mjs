import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout__5PXB7fM.mjs';
/* empty css                                 */
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6982\u89C8 - DataHub", "data-astro-cid-j7pv25f6": true }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header" data-astro-cid-j7pv25f6> <h1 class="page-title" data-astro-cid-j7pv25f6>📊 概览</h1> <p class="page-desc" data-astro-cid-j7pv25f6>你的个人数据指挥中心</p> </div> <div class="grid-stats" id="stats" data-astro-cid-j7pv25f6> <div class="stat-card" data-astro-cid-j7pv25f6> <div class="stat-card-value" id="stat-sources" data-astro-cid-j7pv25f6>-</div> <div class="stat-card-label" data-astro-cid-j7pv25f6>数据源</div> </div> <div class="stat-card" data-astro-cid-j7pv25f6> <div class="stat-card-value" id="stat-reports" data-astro-cid-j7pv25f6>-</div> <div class="stat-card-label" data-astro-cid-j7pv25f6>报告总数</div> </div> <div class="stat-card" data-astro-cid-j7pv25f6> <div class="stat-card-value" id="stat-bookmarks" data-astro-cid-j7pv25f6>-</div> <div class="stat-card-label" data-astro-cid-j7pv25f6>我的收藏</div> </div> <div class="stat-card" data-astro-cid-j7pv25f6> <div class="stat-card-value" id="stat-annotations" data-astro-cid-j7pv25f6>-</div> <div class="stat-card-label" data-astro-cid-j7pv25f6>我的标注</div> </div> </div> <div class="card" data-astro-cid-j7pv25f6> <div class="card-header" data-astro-cid-j7pv25f6> <h2 class="card-title" data-astro-cid-j7pv25f6>📂 数据源</h2> <a href="/sources" class="badge badge-primary" data-astro-cid-j7pv25f6>查看全部</a> </div> <div class="source-grid" id="sources" data-astro-cid-j7pv25f6> <div class="loading" data-astro-cid-j7pv25f6><div class="spinner" data-astro-cid-j7pv25f6></div>加载中...</div> </div> </div> <div class="card" id="latest-report-card" data-astro-cid-j7pv25f6> <div class="loading" data-astro-cid-j7pv25f6><div class="spinner" data-astro-cid-j7pv25f6></div>加载报告...</div> </div> ` })}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/index.astro?astro&type=script&index=0&lang.ts")}`;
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
