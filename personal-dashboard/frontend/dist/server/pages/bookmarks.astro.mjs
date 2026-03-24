import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout__5PXB7fM.mjs';
/* empty css                                     */
export { renderers } from '../renderers.mjs';

const $$Bookmarks = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6536\u85CF - DataHub", "data-astro-cid-tvjzaet4": true }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header" data-astro-cid-tvjzaet4> <h1 class="page-title" data-astro-cid-tvjzaet4>🔖 收藏</h1> <p class="page-desc" data-astro-cid-tvjzaet4>你收藏的所有 Repo 及 AI 总结</p> </div> <div class="filter-bar" data-astro-cid-tvjzaet4> <select id="source-filter" data-astro-cid-tvjzaet4> <option value="" data-astro-cid-tvjzaet4>全部数据源</option> </select> </div> <div class="repo-grid" id="bookmarks" data-astro-cid-tvjzaet4> <div class="loading" data-astro-cid-tvjzaet4><div class="spinner" data-astro-cid-tvjzaet4></div>加载中...</div> </div> ` })}   ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/bookmarks.astro?astro&type=script&index=0&lang.ts")}`;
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
