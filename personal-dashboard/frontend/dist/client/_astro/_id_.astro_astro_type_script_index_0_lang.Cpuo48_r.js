const m="/api";let r=null,c=-1,g=[],h=new Set,u={};const A=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(n=>{n.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(a=>a.classList.remove("active")),n.classList.add("active");const e=n.dataset.tab;e==="repos"?document.getElementById("repos-tab")?.classList.add("active"):e==="report"?document.getElementById("report-tab")?.classList.add("active"):e==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function B(){return g=await fetch(`${m}/reports`).then(n=>n.json()),g}function _(){const n=document.getElementById("btn-prev"),e=document.getElementById("btn-next"),a=document.getElementById("pagination-date"),s=document.getElementById("pagination-indicator");c<=0?n.style.visibility="hidden":n.style.visibility="visible",c>=g.length-1?e.style.visibility="hidden":e.style.visibility="visible",g.length>0&&(a.textContent=g[c].date,s.textContent=`${c+1} / ${g.length}`)}function x(n){if(n==="prev"&&c>0){c--;const e=g[c].id;history.pushState({},"",`/report/${e}`),b(e)}else if(n==="next"&&c<g.length-1){c++;const e=g[c].id;history.pushState({},"",`/report/${e}`),b(e)}}async function b(n){const e=await fetch(`${m}/reports/${n}`);if(!e.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}r=await e.json();const a=parseInt(n);c=g.findIndex(t=>t.id===a),c===-1&&(c=0),document.getElementById("report-title").textContent=`📄 ${r.source_id} - ${r.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(r.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${r.date}</span>
    `,_();const s=r.repos||[];h=new Set,u={};for(const t of s)(await fetch(`${m}/bookmarks/check?report_id=${a}&repo_name=${encodeURIComponent(t.name)}`).then(i=>i.json())).bookmarked&&h.add(t.name);const p=await fetch(`${m}/annotations?report_id=${a}`).then(t=>t.json());for(const t of p)t.repo_name&&(u[t.repo_name]||(u[t.repo_name]=[]),u[t.repo_name].push(t));let d='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<s.length;t++){const o=s[t],i=h.has(o.name),v=u[o.name]||[],f=o.lang||r.gh_data&&r.gh_data[o.name]?.lang||"";d+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${o.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${o.gh_url||"#"}" target="_blank">${o.name}</a>
              </div>
              <div class="repo-card-meta">
                ${f?`<span class="tag">${f}</span>`:""}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">${(o.desc||"").substring(0,200)}${(o.desc||"").length>200?"...":""}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>⭐ ${o.stars||0}</span>
              <span>🍴 ${o.forks||0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${i?"active":""}" onclick="toggleBookmark('${o.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${i?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${o.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${v.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${v.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${v.map(y=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(y.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${y.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${y.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}d+="</div></div>",d+=`
      <div id="report-tab" class="tab-content">
        <div class="card" style="margin-bottom:20px;">
          <div class="card-header">
            <h2 class="card-title">📋 AI 总结</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ 添加笔记</button>
          </div>
        </div>
        <div class="repo-grid">
    `;const l=r.report_md||"",k=C(l);for(let t=0;t<s.length;t++){const o=s[t],i=h.has(o.name),v=u[o.name]||[],f=o.lang||r.gh_data&&r.gh_data[o.name]?.lang||"",y=k[o.name]||"";d+=`
        <div class="repo-card ai-summary-card" id="ai-repo-${t}">
          <div class="ai-card-header">
            <div class="repo-card-rank">${o.rank||t+1}</div>
            <div class="ai-card-title">
              <div class="repo-card-name">
                <a href="${o.gh_url||"#"}" target="_blank">${o.name}</a>
              </div>
              <div class="ai-card-meta">
                ${f?`<span class="tag">${f}</span>`:""}
                <span>⭐ ${o.stars||0}</span>
                <span>🍴 ${o.forks||0}</span>
              </div>
            </div>
            <div class="ai-card-actions">
              <button class="btn btn-ghost btn-bookmark ${i?"active":""}" onclick="toggleAiBookmark('${o.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${i?"★":"☆"}
              </button>
            </div>
          </div>
          ${y?`<div class="ai-summary-body">${y}</div>`:""}
          <div class="ai-card-footer">
            <button class="btn btn-ghost" onclick="openAnnotation('${o.name.replace(/'/g,"\\'")}')" title="添加评论">📝 添加评论</button>
          </div>
          ${v.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(${t})">💬 ${v.length} 条评论</button>
            <div class="comments-list" id="ai-comments-${t}" style="display:none;">
              ${v.map(I=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(I.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(${I.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${I.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}d+="</div></div>";const $=p.filter(t=>!t.repo_name),w=Object.keys(u);d+=`
      <div id="annotations-tab" class="tab-content">
        ${$.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${$.map(t=>`
            <div class="annotation-item">
              <div class="annotation-header">
                <span class="annotation-meta">${new Date(t.created_at).toLocaleString("zh-CN")}</span>
                <button class="btn btn-ghost" onclick="deleteAnnotation(${t.id})">🗑</button>
              </div>
              <div class="annotation-content">${t.content}</div>
            </div>
          `).join("")}
        </div>
        `:""}
        ${w.map(t=>{const o=u[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${s.find(i=>i.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${o.map(i=>`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">${new Date(i.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(${i.id})">🗑</button>
                  </div>
                  <div class="annotation-content">${i.content}</div>
                </div>
              `).join("")}
            </div>
          `}).join("")}
        ${$.length===0&&w.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=d}function C(n){const e={};if(!n)return e;const a=/\*\*#(\d+)\s+([^\n]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*#\d+\s+|$)/g;let s;for(;(s=a.exec(n))!==null;){const p=s[2].trim();let d=s[3].trim(),l={};const k=d.match(/🚀\s+\*\*你能做什么：\*\*([\s\S]*?)(?=\n\s*💡|$)/);k&&(l.neng=k[1].replace(/\n/g," ").trim());const $=d.match(/💡\s+\*\*机会：\*\*([\s\S]*?)(?=\n\s*🚀|$)/);$&&(l.ji=$[1].replace(/\n/g," ").trim());const w=d.split(`
`).filter(i=>i.trim());let t=[];for(let i of w){if(i.includes("🚀")&&i.includes("**你能做什么")||i.includes("💡")&&i.includes("**机会"))break;if(!i.trim()||i.trim()==="---")continue;let v=i.replace(/\*\*/g,"").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s+(https?:\S+)/g,"").trim();v&&t.push(v)}t.length>0&&(l.desc=t.join(" · "));let o="";l.desc&&(o+=`<div class="ai-section"><div class="ai-section-title">📖 简介</div><div class="ai-section-content">${l.desc}</div></div>`),l.neng&&(o+=`<div class="ai-section"><div class="ai-section-title">🚀 你能做什么</div><div class="ai-section-content">${l.neng}</div></div>`),l.ji&&(o+=`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">💡 商业机会</div><div class="ai-section-content">${l.ji}</div></div>`),e[p]=o}return e}function S(n){const e=document.getElementById(`comments-${n}`);e.style.display=e.style.display==="none"?"block":"none"}async function L(n,e){const a=document.querySelector(`#repo-${e} .btn-bookmark`),s=h.has(n),p=parseInt(window.location.pathname.split("/report/")[1]);s?(await fetch(`${m}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:n})}),h.delete(n),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${m}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:n})}),h.add(n),a.classList.add("active"),a.textContent="★")}function j(n){const e=document.getElementById(`ai-comments-${n}`);e.style.display=e.style.display==="none"?"block":"none"}async function T(n,e){const a=document.querySelector(`#ai-repo-${e} .btn-bookmark`),s=h.has(n),p=parseInt(window.location.pathname.split("/report/")[1]);s?(await fetch(`${m}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:n})}),h.delete(n),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${m}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:n})}),h.add(n),a.classList.add("active"),a.textContent="★")}async function R(n,e){if(!confirm("确定删除这条评论？"))return;await fetch(`${m}/annotations/${n}`,{method:"DELETE"});const a=parseInt(window.location.pathname.split("/report/")[1]);b(a)}function D(n){document.getElementById("annotation-repo").value=n||"",document.getElementById("annotation-modal-title").textContent=n?`📝 标注 ${n}`:"📝 添加笔记",document.getElementById("annotation-content").value="",document.getElementById("annotation-modal").style.display="flex"}function E(){document.getElementById("annotation-modal").style.display="none"}async function O(){const n=document.getElementById("annotation-repo").value||null,e=document.getElementById("annotation-content").value.trim();if(!e)return;const a=parseInt(window.location.pathname.split("/report/")[1]);await fetch(`${m}/annotations`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:a,repo_name:n,content:e})}),E(),b(a)}async function z(n){if(!confirm("确定删除这条标注？"))return;await fetch(`${m}/annotations/${n}`,{method:"DELETE"});const e=parseInt(window.location.pathname.split("/report/")[1]);b(e)}window.addEventListener("popstate",()=>{const n=window.location.pathname.split("/report/")[1];b(n)});(async()=>(await B(),await b(A)))();window.toggleBookmark=L;window.toggleAiBookmark=T;window.toggleComments=S;window.toggleAiComments=j;window.deleteAnnotation=z;window.deleteAiAnnotation=R;window.openAnnotation=D;window.closeAnnotationModal=E;window.saveAnnotation=O;window.navigateReport=x;
