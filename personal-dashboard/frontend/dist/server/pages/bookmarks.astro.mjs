import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_CNOnMMXZ.mjs';
/* empty css                                     */
export { renderers } from '../renderers.mjs';

const $$Bookmarks = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6536\u85CF - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <h1 class="page-title">🔖 收藏</h1> <p class="page-desc">你收藏的所有 Repo 及 AI 总结</p> </div> <div class="filter-bar"> <select id="source-filter"> <option value="">全部数据源</option> </select> </div> <div class="repo-grid" id="bookmarks"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> ` })}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/bookmarks.astro?astro&type=script&index=0&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/bookmarks.astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/bookmarks.astro";
const $$url = "/bookmarks";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Bookmarks,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
