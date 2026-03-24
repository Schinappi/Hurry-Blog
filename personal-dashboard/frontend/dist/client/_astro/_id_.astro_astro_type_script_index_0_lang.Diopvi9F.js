const r="/api";let l=null,c=-1,m=[],g=new Set,u={};const A=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(a=>a.classList.remove("active")),t.classList.add("active");const n=t.dataset.tab;n==="repos"?document.getElementById("repos-tab")?.classList.add("active"):n==="report"?document.getElementById("report-tab")?.classList.add("active"):n==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function _(){return m=await fetch(`${r}/reports`).then(t=>t.json()),m}function B(){const t=document.getElementById("btn-prev"),n=document.getElementById("btn-next"),a=document.getElementById("pagination-date"),s=document.getElementById("pagination-indicator");c<=0?t.style.visibility="hidden":t.style.visibility="visible",c>=m.length-1?n.style.visibility="hidden":n.style.visibility="visible",m.length>0&&(a.textContent=m[c].date,s.textContent=`${c+1} / ${m.length}`)}function x(t){if(t==="prev"&&c>0){c--;const n=m[c].id;history.pushState({},"",`/report/${n}`),$(n)}else if(t==="next"&&c<m.length-1){c++;const n=m[c].id;history.pushState({},"",`/report/${n}`),$(n)}}async function $(t){const n=await fetch(`${r}/reports/${t}`);if(!n.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}l=await n.json();const a=parseInt(t);c=m.findIndex(e=>e.id===a),c===-1&&(c=0),document.getElementById("report-title").textContent=`📄 ${l.source_id} - ${l.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(l.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${l.date}</span>
    `,B();const s=l.repos||[];g=new Set,u={};for(const e of s)(await fetch(`${r}/bookmarks/check?report_id=${a}&repo_name=${encodeURIComponent(e.name)}`).then(i=>i.json())).bookmarked&&g.add(e.name);const p=await fetch(`${r}/annotations?report_id=${a}`).then(e=>e.json());for(const e of p)e.repo_name&&(u[e.repo_name]||(u[e.repo_name]=[]),u[e.repo_name].push(e));let d='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let e=0;e<s.length;e++){const o=s[e],i=g.has(o.name),v=u[o.name]||[],b=o.lang||l.gh_data&&l.gh_data[o.name]?.lang||"";d+=`
        <div class="repo-card" id="repo-${e}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${o.rank||e+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${o.gh_url||"#"}" target="_blank">${o.name}</a>
              </div>
              <div class="repo-card-meta">
                ${b?`<span class="tag">${b}</span>`:""}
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
              <button class="btn btn-ghost btn-bookmark ${i?"active":""}" onclick="toggleBookmark('${o.name.replace(/'/g,"\\'")}', ${e})" title="收藏">
                ${i?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${o.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${v.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${e})">💬 ${v.length} 条评论</button>
            <div class="comments-list" id="comments-${e}" style="display:none;">
              ${v.map(h=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(h.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${h.id}, ${e})">🗑</button>
                  </div>
                  <div class="comment-content">${h.content}</div>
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
    `;const I=l.report_md||"",E=C(I);for(let e=0;e<s.length;e++){const o=s[e],i=g.has(o.name),v=u[o.name]||[],b=o.lang||l.gh_data&&l.gh_data[o.name]?.lang||"",h=E[o.name]||"";d+=`
        <div class="repo-card ai-summary-card" id="ai-repo-${e}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${o.rank||e+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${o.gh_url||"#"}" target="_blank">${o.name}</a>
              </div>
              <div class="repo-card-meta">
                ${b?`<span class="tag">${b}</span>`:""}
                <span>⭐ ${o.stars||0}</span>
                <span>🍴 ${o.forks||0}</span>
              </div>
            </div>
          </div>
          ${h?`<div class="ai-summary-content">${h}</div>`:""}
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>💬 ${v.length} 条评论</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${i?"active":""}" onclick="toggleAiBookmark('${o.name.replace(/'/g,"\\'")}', ${e})" title="收藏">
                ${i?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${o.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${v.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(${e})">💬 ${v.length} 条评论</button>
            <div class="comments-list" id="ai-comments-${e}" style="display:none;">
              ${v.map(f=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(f.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(${f.id}, ${e})">🗑</button>
                  </div>
                  <div class="comment-content">${f.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}d+="</div></div>";const y=p.filter(e=>!e.repo_name),k=Object.keys(u);d+=`
      <div id="annotations-tab" class="tab-content">
        ${y.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${y.map(e=>`
            <div class="annotation-item">
              <div class="annotation-header">
                <span class="annotation-meta">${new Date(e.created_at).toLocaleString("zh-CN")}</span>
                <button class="btn btn-ghost" onclick="deleteAnnotation(${e.id})">🗑</button>
              </div>
              <div class="annotation-content">${e.content}</div>
            </div>
          `).join("")}
        </div>
        `:""}
        ${k.map(e=>{const o=u[e];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${s.find(i=>i.name===e)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${e}</a>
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
        ${y.length===0&&k.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=d}function C(t){const n={};if(!t)return n;const a=/\*\*#(\d+)\s+([^\n]+)\*\*([\s\S]*?)(?=\*\*#\d+\s+|$)/g;let s;for(;(s=a.exec(t))!==null;){const p=s[2].trim();let d=s[3].trim();d=d.replace(/🚀\s*\*\*你能做什么：\*\*/g,"<strong>🚀 你能做什么：</strong>").replace(/💡\s*\*\*机会：\*\*/g,"<br/><strong>💡 机会：</strong>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/([\u4e00-\u9fa5])\s+\*\*/g,"$1 ").replace(/\*\*\s+([\u4e00-\u9fa5])/g," $1").replace(/([\u4e00-\u9fa5])\s+\*/g,"$1 ").replace(/\*\s+([\u4e00-\u9fa5])/g," $1").replace(/([\u4e00-\u9fa5])\s+\d+\)/g,"$1").replace(/([\u4e00-\u9fa5])\s+\./g,"$1。").replace(/([\u4e00-\u9fa5])\s+，/g,"$1，").replace(/([\u4e00-\u9fa5])\s+!/g,"$1！").replace(/([\u4e00-\u9fa5])\s+\?/g,"$1？").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s*(https?:\S+)/g,'<a href="$1" target="_blank">🔗 链接</a>').replace(/·\s+/g,"·").replace(/\s+/g," ").replace(/([\u4e00-\u9fa5])([A-Za-z])/g,"$1 $2").replace(/([A-Za-z])([\u4e00-\u9fa5])/g,"$1 $2").replace(/\s+\)/g,")").replace(/\s+\./g,"。").replace(/。\s+/g,"。").substring(0,600),n[p]=d}return n}function S(t){const n=document.getElementById(`comments-${t}`);n.style.display=n.style.display==="none"?"block":"none"}async function L(t,n){const a=document.querySelector(`#repo-${n} .btn-bookmark`),s=g.has(t),p=parseInt(window.location.pathname.split("/report/")[1]);s?(await fetch(`${r}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:t})}),g.delete(t),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${r}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:t})}),g.add(t),a.classList.add("active"),a.textContent="★")}function j(t){const n=document.getElementById(`ai-comments-${t}`);n.style.display=n.style.display==="none"?"block":"none"}async function T(t,n){const a=document.querySelector(`#ai-repo-${n} .btn-bookmark`),s=g.has(t),p=parseInt(window.location.pathname.split("/report/")[1]);s?(await fetch(`${r}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:t})}),g.delete(t),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${r}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:p,repo_name:t})}),g.add(t),a.classList.add("active"),a.textContent="★")}async function R(t,n){if(!confirm("确定删除这条评论？"))return;await fetch(`${r}/annotations/${t}`,{method:"DELETE"});const a=parseInt(window.location.pathname.split("/report/")[1]);$(a)}function z(t){document.getElementById("annotation-repo").value=t||"",document.getElementById("annotation-modal-title").textContent=t?`📝 标注 ${t}`:"📝 添加笔记",document.getElementById("annotation-content").value="",document.getElementById("annotation-modal").style.display="flex"}function w(){document.getElementById("annotation-modal").style.display="none"}async function D(){const t=document.getElementById("annotation-repo").value||null,n=document.getElementById("annotation-content").value.trim();if(!n)return;const a=parseInt(window.location.pathname.split("/report/")[1]);await fetch(`${r}/annotations`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:a,repo_name:t,content:n})}),w(),$(a)}async function O(t){if(!confirm("确定删除这条标注？"))return;await fetch(`${r}/annotations/${t}`,{method:"DELETE"});const n=parseInt(window.location.pathname.split("/report/")[1]);$(n)}window.addEventListener("popstate",()=>{const t=window.location.pathname.split("/report/")[1];$(t)});(async()=>(await _(),await $(A)))();window.toggleBookmark=L;window.toggleAiBookmark=T;window.toggleComments=S;window.toggleAiComments=j;window.deleteAnnotation=O;window.deleteAiAnnotation=R;window.openAnnotation=z;window.closeAnnotationModal=w;window.saveAnnotation=D;window.navigateReport=x;
