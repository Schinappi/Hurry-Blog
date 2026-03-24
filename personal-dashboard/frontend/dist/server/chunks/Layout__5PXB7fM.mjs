import { e as createComponent, n as renderHead, o as renderSlot, l as renderScript, r as renderTemplate, h as createAstro } from './astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import 'clsx';
/* empty css                               */

const $$Astro = createAstro();
const $$Layout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Layout;
  const { title } = Astro2.props;
  return renderTemplate`<html lang="zh-CN"> <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="description" content="Personal Data Dashboard"><title>${title}</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">${renderHead()}</head> <body> <!-- Mobile menu toggle --> <button class="menu-toggle" id="menu-toggle" aria-label="打开菜单"> <span></span> <span></span> <span></span> </button> <!-- Overlay backdrop --> <div class="drawer-overlay" id="drawer-overlay"></div> <div class="app"> <!-- Drawer sidebar --> <aside class="drawer" id="drawer"> <div class="drawer-header"> <h1 class="logo">📋 DataHub</h1> <div class="drawer-actions"> <button class="theme-toggle" id="theme-toggle" aria-label="切换主题" title="切换主题"> <span class="theme-icon" id="theme-icon">🌙</span> </button> <button class="drawer-close" id="drawer-close" aria-label="关闭菜单">✕</button> </div> </div> <nav class="drawer-nav"> <a href="/" class="nav-item" data-page="home"> <span class="nav-icon">🏠</span> <span>概览</span> </a> <a href="/sources" class="nav-item" data-page="sources"> <span class="nav-icon">📂</span> <span>数据源</span> </a> <a href="/bookmarks" class="nav-item" data-page="bookmarks"> <span class="nav-icon">🔖</span> <span>收藏</span> </a> <a href="/annotations" class="nav-item" data-page="annotations"> <span class="nav-icon">📝</span> <span>标注</span> </a> </nav> <div class="drawer-footer"> <div class="stats-mini" id="stats-mini"></div> </div> </aside> <main class="main-content"> ${renderSlot($$result, $$slots["default"])} </main> </div>  ${renderScript($$result, "/root/.openclaw/workspace/personal-dashboard/frontend/src/layouts/Layout.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/layouts/Layout.astro", void 0);

export { $$Layout as $ };
