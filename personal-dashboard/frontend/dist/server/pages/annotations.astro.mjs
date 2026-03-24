import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout__5PXB7fM.mjs';
export { renderers } from '../renderers.mjs';

const $$Annotations = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u6807\u6CE8 - DataHub" }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="page-header"> <h1 class="page-title">📝 标注</h1> <p class="page-desc">你在报告上做的所有笔记</p> </div> <div id="annotations"> <div class="loading"><div class="spinner"></div>加载中...</div> </div> ` })} ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/annotations.astro?astro&type=script&index=0&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/annotations.astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/annotations.astro";
const $$url = "/annotations";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Annotations,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
