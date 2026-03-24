import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../../chunks/Layout_CYrc1IxY.mjs';
/* empty css                                   */
export { renderers } from '../../renderers.mjs';

const $$id = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "\u62A5\u544A - DataHub", "data-astro-cid-mzfl6kou": true }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="breadcrumb" id="breadcrumb" data-astro-cid-mzfl6kou> <a href="/" data-astro-cid-mzfl6kou>概览</a> <span data-astro-cid-mzfl6kou>/</span> <span data-astro-cid-mzfl6kou>报告</span> </div>  <div class="pagination-bar" id="pagination-bar" data-astro-cid-mzfl6kou> <button class="btn btn-ghost" id="btn-prev" onclick="navigateReport('prev')" data-astro-cid-mzfl6kou>← 前一天</button> <div class="pagination-info" data-astro-cid-mzfl6kou> <span class="pagination-date" id="pagination-date" data-astro-cid-mzfl6kou>加载中...</span> <span class="pagination-indicator" id="pagination-indicator" data-astro-cid-mzfl6kou></span> </div> <button class="btn btn-ghost" id="btn-next" onclick="navigateReport('next')" data-astro-cid-mzfl6kou>后一天 →</button> </div> <div class="page-header" data-astro-cid-mzfl6kou> <h1 class="page-title" id="report-title" data-astro-cid-mzfl6kou>📄 报告加载中...</h1> <p class="page-desc" id="report-meta" data-astro-cid-mzfl6kou></p> </div> <div class="tabs" data-astro-cid-mzfl6kou> <button class="tab active" data-tab="repos" data-astro-cid-mzfl6kou>📊 Repos</button> <button class="tab" data-tab="report" data-astro-cid-mzfl6kou>📋 AI 总结</button> <button class="tab" data-tab="annotations" data-astro-cid-mzfl6kou>📝 全部标注</button> </div> <div id="report-content" data-astro-cid-mzfl6kou> <div class="loading" data-astro-cid-mzfl6kou><div class="spinner" data-astro-cid-mzfl6kou></div>加载中...</div> </div>  <div id="annotation-modal" class="modal-overlay" style="display:none;" data-astro-cid-mzfl6kou> <div class="modal" data-astro-cid-mzfl6kou> <div class="modal-header" data-astro-cid-mzfl6kou> <h3 class="modal-title" id="annotation-modal-title" data-astro-cid-mzfl6kou>📝 添加标注</h3> <button class="btn btn-ghost" onclick="closeAnnotationModal()" data-astro-cid-mzfl6kou>✕</button> </div> <div class="modal-body" data-astro-cid-mzfl6kou> <input type="hidden" id="annotation-repo" data-astro-cid-mzfl6kou> <textarea id="annotation-content" placeholder="写下你的笔记..." data-astro-cid-mzfl6kou></textarea> </div> <div class="modal-footer" data-astro-cid-mzfl6kou> <button class="btn btn-ghost" onclick="closeAnnotationModal()" data-astro-cid-mzfl6kou>取消</button> <button class="btn btn-primary" onclick="saveAnnotation()" data-astro-cid-mzfl6kou>保存</button> </div> </div> </div> ` })}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro?astro&type=script&index=0&lang.ts")}  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro?astro&type=script&index=1&lang.ts")}`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro";
const $$url = "/report/[id]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$id,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
