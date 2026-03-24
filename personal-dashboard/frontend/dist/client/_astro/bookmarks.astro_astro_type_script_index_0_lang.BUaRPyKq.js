const r="/api";let g="",k=[],u={};function h(t){const i={};if(!t)return i;const s=/\*\*#(\d+)\s+([^\n]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*#\d+\s+|$)/g;let m;for(;(m=s.exec(t))!==null;){const f=m[2].trim();let e=m[3].trim(),n={};const l=e.match(/🚀\s+\*\*你能做什么：\*\*([\s\S]*?)(?=\n\s*💡|$)/);l&&(n.neng=l[1].replace(/\n/g," ").trim());const c=e.match(/💡\s+\*\*机会：\*\*([\s\S]*?)(?=\n\s*🚀|$)/);c&&(n.ji=c[1].replace(/\n/g," ").trim());const p=e.split(`
`).filter(a=>a.trim());let d=[];for(let a of p){if(a.includes("🚀")&&a.includes("**你能做什么")||a.includes("💡")&&a.includes("**机会"))break;if(!a.trim()||a.trim()==="---")continue;let $=a.replace(/\*\*/g,"").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s+(https?:\S+)/g,"").trim();$&&d.push($)}d.length>0&&(n.desc=d.join(" · "));let o="";n.desc&&(o+=`<div class="ai-section"><div class="ai-section-title">📖 简介</div><div class="ai-section-content">${n.desc}</div></div>`),n.neng&&(o+=`<div class="ai-section"><div class="ai-section-title">🚀 你能做什么</div><div class="ai-section-content">${n.neng}</div></div>`),n.ji&&(o+=`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">💡 商业机会</div><div class="ai-section-content">${n.ji}</div></div>`),i[f]=o}return i}async function v(t=""){const i=t?`${r}/bookmarks?source_id=${t}`:`${r}/bookmarks`,s=await fetch(i).then(e=>e.json());k=await fetch(`${r}/annotations`).then(e=>e.json());const m=[...new Set(s.map(e=>e.report_id))];for(const e of m)if(!u[e])try{const n=await fetch(`${r}/reports/${e}`);n.ok&&(u[e]=await n.json())}catch(n){console.error("Failed to fetch report",e,n)}const f=document.getElementById("bookmarks");if(s.length===0){f.innerHTML='<div class="empty-state"><div class="empty-state-icon">🔖</div><div class="empty-state-title">暂无收藏</div><p class="page-desc">在报告页面点击 ☆ 来收藏 Repo</p></div>';return}f.innerHTML=s.map((e,n)=>{const l=k.filter(o=>o.repo_name===e.repo_name),c=u[e.report_id];let p="";c&&c.report_md&&(p=h(c.report_md)[e.repo_name]||"");let d="";if(c&&c.repos){const o=c.repos.findIndex(a=>a.name===e.repo_name);o!==-1&&(d=`<div class="repo-card-rank">${c.repos[o].rank||o+1}</div>`)}return`
        <div class="repo-card">
          <div class="repo-card-header">
            ${d}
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
            <button class="comments-toggle" onclick="toggleComments(this, ${n})">
              <span class="arrow">▶</span>
              <span>💬 ${l.length} 条评论</span>
            </button>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost btn-bookmark active" onclick="removeBookmark(${e.report_id}, '${e.repo_name.replace(/'/g,"\\'")}')" title="取消收藏">★</button>
              <button class="btn btn-ghost" onclick="goToReport(${e.report_id})" title="查看报告">🔗</button>
            </div>
          </div>
          <div class="comments-list" id="comments-${n}">
            ${l.length>0?l.map(o=>`
              <div class="comment-item">
                <div class="comment-header">
                  <span class="comment-time">${new Date(o.created_at).toLocaleString("zh-CN")}</span>
                  <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${o.id})">🗑</button>
                </div>
                <div class="comment-content">${o.content}</div>
              </div>
            `).join(""):'<div class="empty-comments">暂无评论</div>'}
          </div>
        </div>
      `}).join("")}function w(t,i){const s=document.getElementById(`comments-${i}`);t.classList.toggle("open"),s.classList.toggle("open")}function y(t){window.location.href=`/report/${t}`}async function b(t,i){confirm("确定取消收藏？")&&(await fetch(`${r}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:t,repo_name:i})}),v(g))}async function _(t){confirm("确定删除这条评论？")&&(await fetch(`${r}/annotations/${t}`,{method:"DELETE"}),v(g))}async function j(){const t=await fetch(`${r}/sources`).then(s=>s.json()),i=document.getElementById("source-filter");t.forEach(s=>{i.innerHTML+=`<option value="${s.id}">${s.name}</option>`})}document.getElementById("source-filter").addEventListener("change",t=>{g=t.target.value,v(g)});window.removeBookmark=b;window.deleteAnnotation=_;window.toggleComments=w;window.goToReport=y;window.loadBookmarks=v;j();v();
