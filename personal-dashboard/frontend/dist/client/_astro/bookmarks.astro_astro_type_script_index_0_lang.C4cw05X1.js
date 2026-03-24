const p="/api";let g="",$=[],u={};function k(i){const c={};if(!i)return c;const s=/\*\*#(\d+)\s+([^\n]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*#\d+\s+|$)/g;let l;for(;(l=s.exec(i))!==null;){const m=l[2].trim();let e=l[3].trim(),t={};const a=e.match(/🚀\s+\*\*你能做什么：\*\*([\s\S]*?)(?=\n\s*💡|$)/);a&&(t.neng=a[1].replace(/\n/g," ").trim());const r=e.match(/💡\s+\*\*机会：\*\*([\s\S]*?)(?=\n\s*🚀|$)/);r&&(t.ji=r[1].replace(/\n/g," ").trim());const d=e.split(`
`).filter(o=>o.trim());let n=[];for(let o of d){if(o.includes("🚀")&&o.includes("**你能做什么")||o.includes("💡")&&o.includes("**机会"))break;if(!o.trim()||o.trim()==="---")continue;let f=o.replace(/\*\*/g,"").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s+(https?:\S+)/g,"").trim();f&&n.push(f)}n.length>0&&(t.desc=n.join(" · "));let v="";t.desc&&(v+=`<div class="ai-section"><div class="ai-section-title">📖 简介</div><div class="ai-section-content">${t.desc}</div></div>`),t.neng&&(v+=`<div class="ai-section"><div class="ai-section-title">🚀 你能做什么</div><div class="ai-section-content">${t.neng}</div></div>`),t.ji&&(v+=`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">💡 商业机会</div><div class="ai-section-content">${t.ji}</div></div>`),c[m]=v}return c}async function h(i=""){const c=i?`${p}/bookmarks?source_id=${i}`:`${p}/bookmarks`,s=await fetch(c).then(e=>e.json());$=await fetch(`${p}/annotations`).then(e=>e.json());const l=[...new Set(s.map(e=>e.report_id))];for(const e of l)if(!u[e])try{const t=await fetch(`${p}/reports/${e}`);t.ok&&(u[e]=await t.json())}catch(t){console.error("Failed to fetch report",e,t)}const m=document.getElementById("bookmarks");if(s.length===0){m.innerHTML='<div class="empty-state"><div class="empty-state-icon">🔖</div><div class="empty-state-title">暂无收藏</div><p class="page-desc">在报告页面点击 ☆ 来收藏 Repo</p></div>';return}m.innerHTML=s.map((e,t)=>{const a=$.filter(n=>n.repo_name===e.repo_name),r=u[e.report_id];let d="";return r&&r.report_md&&(d=k(r.report_md)[e.repo_name]||""),`
        <div class="repo-card">
          <div class="repo-card-header">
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
          ${d?`<div class="ai-summary-body">${d}</div>`:""}
          <div class="repo-card-footer">
            <button class="comments-toggle" onclick="toggleComments(this, ${t})">
              <span class="arrow">▶</span>
              <span>💬 ${a.length} 条评论</span>
            </button>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost btn-bookmark active" onclick="removeBookmark(${e.report_id}, '${e.repo_name.replace(/'/g,"\\'")}')" title="取消收藏">★</button>
              <button class="btn btn-ghost" onclick="goToReport(${e.report_id})" title="查看报告">🔗</button>
            </div>
          </div>
          <div class="comments-list" id="comments-${t}">
            ${a.length>0?a.map(n=>`
              <div class="comment-item">
                <div class="comment-header">
                  <span class="comment-time">${new Date(n.created_at).toLocaleString("zh-CN")}</span>
                  <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${n.id})">🗑</button>
                </div>
                <div class="comment-content">${n.content}</div>
              </div>
            `).join(""):'<div class="empty-comments">暂无评论</div>'}
          </div>
        </div>
      `}).join("")}async function b(){const i=await fetch(`${p}/sources`).then(s=>s.json()),c=document.getElementById("source-filter");i.forEach(s=>{c.innerHTML+=`<option value="${s.id}">${s.name}</option>`})}document.getElementById("source-filter").addEventListener("change",i=>{g=i.target.value,h(g)});b();h();
