import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_Bxd4-Brk.mjs';
/* empty css                                 */
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6982\u89C8 - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <h1 class="page-title">📊 概览</h1> <p class="page-desc">你的个人数据指挥中心</p> </div> <div class="dashboard-grid"> <!-- GitHub 趋势榜卡片 --> <div id="github-card"> <div class="card-loading"> <div class="spinner"></div> <span>加载中...</span> </div> </div> <!-- RSS 订阅源卡片 --> <div id="rss-card"> <div class="card-loading"> <div class="spinner"></div> <span>加载中...</span> </div> </div> </div> ` })}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/index.astro?astro&type=script&index=0&lang.ts")}`;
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
