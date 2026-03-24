const m="/api";let i=null,d=-1,l=[],h=new Set,c={};const k=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(n=>{n.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(s=>s.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(s=>s.classList.remove("active")),n.classList.add("active");const o=n.dataset.tab;o==="repos"?document.getElementById("repos-tab")?.classList.add("active"):o==="report"?document.getElementById("report-tab")?.classList.add("active"):o==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function w(){return l=await fetch(`${m}/reports`).then(n=>n.json()),l}function I(){const n=document.getElementById("btn-prev"),o=document.getElementById("btn-next"),s=document.getElementById("pagination-date"),r=document.getElementById("pagination-indicator");d<=0?n.style.visibility="hidden":n.style.visibility="visible",d>=l.length-1?o.style.visibility="hidden":o.style.visibility="visible",l.length>0&&(s.textContent=l[d].date,r.textContent=`${d+1} / ${l.length}`)}async function f(n){const o=await fetch(`${m}/reports/${n}`);if(!o.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}i=await o.json();const s=parseInt(n);d=l.findIndex(t=>t.id===s),d===-1&&(d=0),document.getElementById("report-title").textContent=`📄 ${i.source_id} - ${i.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(i.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${i.date}</span>
    `,I();const r=i.repos||[];h=new Set,c={};for(const t of r)(await fetch(`${m}/bookmarks/check?report_id=${s}&repo_name=${encodeURIComponent(t.name)}`).then(a=>a.json())).bookmarked&&h.add(t.name);const $=await fetch(`${m}/annotations?report_id=${s}`).then(t=>t.json());for(const t of $)t.repo_name&&(c[t.repo_name]||(c[t.repo_name]=[]),c[t.repo_name].push(t));let p='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<r.length;t++){const e=r[t],a=h.has(e.name),g=c[e.name]||[],y=e.lang||i.gh_data&&i.gh_data[e.name]?.lang||"";p+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${e.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${e.gh_url||"#"}" target="_blank">${e.name}</a>
              </div>
              <div class="repo-card-meta">
                ${y?`<span class="tag">${y}</span>`:""}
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
              <button class="btn btn-ghost btn-bookmark ${a?"active":""}" onclick="toggleBookmark('${e.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${a?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${e.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${g.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${g.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${g.map(b=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(b.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${b.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${b.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}p+="</div></div>",p+=`
      <div id="report-tab" class="tab-content">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📋 AI 总结</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ 添加笔记</button>
          </div>
          <div class="report-content">${_(i.report_md||"")}</div>
        </div>
      </div>
    `;const v=$.filter(t=>!t.repo_name),u=Object.keys(c);p+=`
      <div id="annotations-tab" class="tab-content">
        ${v.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${v.map(t=>`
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
        ${u.map(t=>{const e=c[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${r.find(a=>a.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${e.map(a=>`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">${new Date(a.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(${a.id})">🗑</button>
                  </div>
                  <div class="annotation-content">${a.content}</div>
                </div>
              `).join("")}
            </div>
          `}).join("")}
        ${v.length===0&&u.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=p}function _(n){return n.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2" target="_blank">$1</a>').replace(/^#{1,6}\s+(.+)$/gm,"<h3>$1</h3>").replace(/^---$/gm,"<hr/>").replace(/\n\n/g,"</p><p>").replace(/\n/g,"<br/>")}window.addEventListener("popstate",()=>{const n=window.location.pathname.split("/report/")[1];f(n)});(async()=>(await w(),await f(k)))();
