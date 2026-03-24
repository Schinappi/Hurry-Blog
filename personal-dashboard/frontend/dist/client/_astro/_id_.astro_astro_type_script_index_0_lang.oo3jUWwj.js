const b="/api";let d=null,p=-1,m=[],u=new Set,r={};const I=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(n=>{n.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(c=>c.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(c=>c.classList.remove("active")),n.classList.add("active");const a=n.dataset.tab;a==="repos"?document.getElementById("repos-tab")?.classList.add("active"):a==="report"?document.getElementById("report-tab")?.classList.add("active"):a==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function x(){return m=await fetch(`${b}/reports`).then(n=>n.json()),m}function A(){const n=document.getElementById("btn-prev"),a=document.getElementById("btn-next"),c=document.getElementById("pagination-date"),o=document.getElementById("pagination-indicator");p<=0?n.style.visibility="hidden":n.style.visibility="visible",p>=m.length-1?a.style.visibility="hidden":a.style.visibility="visible",m.length>0&&(c.textContent=m[p].date,o.textContent=`${p+1} / ${m.length}`)}async function y(n){const a=await fetch(`${b}/reports/${n}`);if(!a.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}d=await a.json();const c=parseInt(n);p=m.findIndex(t=>t.id===c),p===-1&&(p=0),document.getElementById("report-title").textContent=`📄 ${d.source_id} - ${d.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(d.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${d.date}</span>
    `,A();const o=d.repos||[];u=new Set,r={};for(const t of o)(await fetch(`${b}/bookmarks/check?report_id=${c}&repo_name=${encodeURIComponent(t.name)}`).then(s=>s.json())).bookmarked&&u.add(t.name);const $=await fetch(`${b}/annotations?report_id=${c}`).then(t=>t.json());for(const t of $)t.repo_name&&(r[t.repo_name]||(r[t.repo_name]=[]),r[t.repo_name].push(t));let i='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<o.length;t++){const e=o[t],s=u.has(e.name),l=r[e.name]||[],g=e.lang||d.gh_data&&d.gh_data[e.name]?.lang||"";i+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${e.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${e.gh_url||"#"}" target="_blank">${e.name}</a>
              </div>
              <div class="repo-card-meta">
                ${g?`<span class="tag">${g}</span>`:""}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">${(e.desc||"").substring(0,200)}${(e.desc||"").length>200?"...":""}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>⭐ ${e.stars||0}</span>
              <span>🍴 ${e.forks||0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${s?"active":""}" onclick="toggleBookmark('${e.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${s?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${e.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${l.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${l.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${l.map(v=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(v.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${v.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${v.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}i+="</div></div>",i+=`
      <div id="report-tab" class="tab-content">
        <div class="card" style="margin-bottom:20px;">
          <div class="card-header">
            <h2 class="card-title">📋 AI 总结</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ 添加笔记</button>
          </div>
        </div>
        <div class="repo-grid">
    `;const _=d.report_md||"",w=B(_);for(let t=0;t<o.length;t++){const e=o[t],s=u.has(e.name),l=r[e.name]||[],g=e.lang||d.gh_data&&d.gh_data[e.name]?.lang||"",v=w[e.name]||"";i+=`
        <div class="repo-card ai-summary-card" id="ai-repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${e.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${e.gh_url||"#"}" target="_blank">${e.name}</a>
              </div>
              <div class="repo-card-meta">
                ${g?`<span class="tag">${g}</span>`:""}
                <span>⭐ ${e.stars||0}</span>
                <span>🍴 ${e.forks||0}</span>
              </div>
            </div>
          </div>
          ${v?`<div class="ai-summary-content">${v}</div>`:""}
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>💬 ${l.length} 条评论</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${s?"active":""}" onclick="toggleAiBookmark('${e.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${s?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${e.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${l.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(${t})">💬 ${l.length} 条评论</button>
            <div class="comments-list" id="ai-comments-${t}" style="display:none;">
              ${l.map(f=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(f.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(${f.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${f.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}i+="</div></div>";const h=$.filter(t=>!t.repo_name),k=Object.keys(r);i+=`
      <div id="annotations-tab" class="tab-content">
        ${h.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${h.map(t=>`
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
        ${k.map(t=>{const e=r[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${o.find(s=>s.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${e.map(s=>`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">${new Date(s.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(${s.id})">🗑</button>
                  </div>
                  <div class="annotation-content">${s.content}</div>
                </div>
              `).join("")}
            </div>
          `}).join("")}
        ${h.length===0&&k.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=i}function B(n){const a={};if(!n)return a;const c=/\*\*#(\d+)\s+([^\n]+)\*\*([\s\S]*?)(?=\*\*#\d+\s+|$)/g;let o;for(;(o=c.exec(n))!==null;){const $=o[2].trim();let i=o[3].trim();i=i.replace(/🚀\s*\*\*你能做什么：\*\*/g,"<strong>🚀 你能做什么：</strong>").replace(/💡\s*\*\*机会：\*\*/g,"<br/><strong>💡 机会：</strong>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/([\u4e00-\u9fa5])\s+\*\*/g,"$1 ").replace(/\*\*\s+([\u4e00-\u9fa5])/g," $1").replace(/([\u4e00-\u9fa5])\s+\*/g,"$1 ").replace(/\*\s+([\u4e00-\u9fa5])/g," $1").replace(/([\u4e00-\u9fa5])\s+\d+\)/g,"$1").replace(/([\u4e00-\u9fa5])\s+\./g,"$1。").replace(/([\u4e00-\u9fa5])\s+，/g,"$1，").replace(/([\u4e00-\u9fa5])\s+!/g,"$1！").replace(/([\u4e00-\u9fa5])\s+\?/g,"$1？").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s*(https?:\S+)/g,'<a href="$1" target="_blank">🔗 链接</a>').replace(/·\s+/g,"·").replace(/\s+/g," ").replace(/([\u4e00-\u9fa5])([A-Za-z])/g,"$1 $2").replace(/([A-Za-z])([\u4e00-\u9fa5])/g,"$1 $2").replace(/\s+\)/g,")").replace(/\s+\./g,"。").replace(/。\s+/g,"。").substring(0,600),a[$]=i}return a}window.addEventListener("popstate",()=>{const n=window.location.pathname.split("/report/")[1];y(n)});(async()=>(await x(),await y(I)))();
