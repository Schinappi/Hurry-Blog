const m="/api";let g="",$=[],f={};function k(a){const c={};if(!a)return c;const i=/\*\*#(\d+)\s+([^\n]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*#\d+\s+|$)/g;let d;for(;(d=i.exec(a))!==null;){const v=d[2].trim();let e=d[3].trim(),t={};const r=e.match(/🚀\s+\*\*你能做什么：\*\*([\s\S]*?)(?=\n\s*💡|$)/);r&&(t.neng=r[1].replace(/\n/g," ").trim());const o=e.match(/💡\s+\*\*机会：\*\*([\s\S]*?)(?=\n\s*🚀|$)/);o&&(t.ji=o[1].replace(/\n/g," ").trim());const p=e.split(`
`).filter(n=>n.trim());let l=[];for(let n of p){if(n.includes("🚀")&&n.includes("**你能做什么")||n.includes("💡")&&n.includes("**机会"))break;if(!n.trim()||n.trim()==="---")continue;let u=n.replace(/\*\*/g,"").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s+(https?:\S+)/g,"").trim();u&&l.push(u)}l.length>0&&(t.desc=l.join(" · "));let s="";t.desc&&(s+=`<div class="ai-section"><div class="ai-section-title">📖 简介</div><div class="ai-section-content">${t.desc}</div></div>`),t.neng&&(s+=`<div class="ai-section"><div class="ai-section-title">🚀 你能做什么</div><div class="ai-section-content">${t.neng}</div></div>`),t.ji&&(s+=`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">💡 商业机会</div><div class="ai-section-content">${t.ji}</div></div>`),c[v]=s}return c}async function h(a=""){const c=a?`${m}/bookmarks?source_id=${a}`:`${m}/bookmarks`,i=await fetch(c).then(e=>e.json());$=await fetch(`${m}/annotations`).then(e=>e.json());const d=[...new Set(i.map(e=>e.report_id))];for(const e of d)if(!f[e])try{const t=await fetch(`${m}/reports/${e}`);t.ok&&(f[e]=await t.json())}catch(t){console.error("Failed to fetch report",e,t)}const v=document.getElementById("bookmarks");if(i.length===0){v.innerHTML='<div class="empty-state"><div class="empty-state-icon">🔖</div><div class="empty-state-title">暂无收藏</div><p class="page-desc">在报告页面点击 ☆ 来收藏 Repo</p></div>';return}v.innerHTML=i.map((e,t)=>{const r=$.filter(s=>s.repo_name===e.repo_name),o=f[e.report_id];let p="";o&&o.report_md&&(p=k(o.report_md)[e.repo_name]||"");let l="";if(o&&o.repos){const s=o.repos.findIndex(n=>n.name===e.repo_name);s!==-1&&(l=`<div class="repo-card-rank">${o.repos[s].rank||s+1}</div>`)}return`
        <div class="repo-card">
          <div class="repo-card-header">
            ${l}
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="/report/${e.report_id}">${e.repo_name}</a>
              </div>
              <div class="repo-card-source">
                <span class="badge">${e.source_name}</span>
                <span>📅 ${e.date}</span>
              </div>
            </div>
          </div>
          ${p?`<div class="ai-summary-body">${p}</div>`:""}
          <div class="repo-card-footer">
            <button class="comments-toggle" onclick="toggleComments(this, ${t})">
              <span class="arrow">▶</span>
              <span>💬 ${r.length} 条评论</span>
            </button>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost btn-bookmark active" onclick="removeBookmark(${e.report_id}, '${e.repo_name.replace(/'/g,"\\'")}')" title="取消收藏">★</button>
              <button class="btn btn-ghost" onclick="goToReport(${e.report_id})" title="查看报告">🔗</button>
            </div>
          </div>
          <div class="comments-list" id="comments-${t}">
            ${r.length>0?r.map(s=>`
              <div class="comment-item">
                <div class="comment-header">
                  <span class="comment-time">${new Date(s.created_at).toLocaleString("zh-CN")}</span>
                  <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${s.id})">🗑</button>
                </div>
                <div class="comment-content">${s.content}</div>
              </div>
            `).join(""):'<div class="empty-comments">暂无评论</div>'}
          </div>
        </div>
      `}).join("")}async function b(){const a=await fetch(`${m}/sources`).then(i=>i.json()),c=document.getElementById("source-filter");a.forEach(i=>{c.innerHTML+=`<option value="${i.id}">${i.name}</option>`})}document.getElementById("source-filter").addEventListener("change",a=>{g=a.target.value,h(g)});b();h();
