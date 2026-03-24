const h="/api";let o=null,m=-1,v=[],b=new Set,d={};const f=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(e=>{e.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(i=>i.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(i=>i.classList.remove("active")),e.classList.add("active");const s=e.dataset.tab;s==="repos"?document.getElementById("repos-tab")?.classList.add("active"):s==="report"?document.getElementById("report-tab")?.classList.add("active"):s==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function _(){return v=await fetch(`${h}/reports`).then(e=>e.json()),v}function w(){const e=document.getElementById("btn-prev"),s=document.getElementById("btn-next"),i=document.getElementById("pagination-date"),c=document.getElementById("pagination-indicator");m<=0?e.style.visibility="hidden":e.style.visibility="visible",m>=v.length-1?s.style.visibility="hidden":s.style.visibility="visible",v.length>0&&(i.textContent=v[m].date,c.textContent=`${m+1} / ${v.length}`)}async function k(e){const s=await fetch(`${h}/reports/${e}`);if(!s.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}o=await s.json();const i=parseInt(e);m=v.findIndex(t=>t.id===i),m===-1&&(m=0),document.getElementById("report-title").textContent=`📄 ${o.source_id} - ${o.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(o.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${o.date}</span>
    `,w();const c=o.repos||[];b=new Set,d={};for(const t of c)(await fetch(`${h}/bookmarks/check?report_id=${i}&repo_name=${encodeURIComponent(t.name)}`).then(a=>a.json())).bookmarked&&b.add(t.name);const u=await fetch(`${h}/annotations?report_id=${i}`).then(t=>t.json());for(const t of u)t.repo_name&&(d[t.repo_name]||(d[t.repo_name]=[]),d[t.repo_name].push(t));let l='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<c.length;t++){const n=c[t],a=b.has(n.name),r=d[n.name]||[],g=n.lang||o.gh_data&&o.gh_data[n.name]?.lang||"";l+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${n.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${n.gh_url||"#"}" target="_blank">${n.name}</a>
              </div>
              <div class="repo-card-meta">
                ${g?`<span class="tag">${g}</span>`:""}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">${(n.desc||"").substring(0,200)}${(n.desc||"").length>200?"...":""}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>⭐ ${n.stars||0}</span>
              <span>🍴 ${n.forks||0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${a?"active":""}" onclick="toggleBookmark('${n.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${a?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${n.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${r.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${r.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${r.map(p=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(p.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${p.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${p.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}l+="</div></div>",l+=`
      <div id="report-tab" class="tab-content">
        <div class="card" style="margin-bottom:20px;">
          <div class="card-header">
            <h2 class="card-title">📋 AI 总结</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ 添加笔记</button>
          </div>
        </div>
        <div class="repo-grid">
    `;for(let t=0;t<c.length;t++){const n=c[t],a=b.has(n.name),r=d[n.name]||[],g=n.lang||o.gh_data&&o.gh_data[n.name]?.lang||"";l+=`
        <div class="repo-card" id="ai-repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${n.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${n.gh_url||"#"}" target="_blank">${n.name}</a>
              </div>
              <div class="repo-card-meta">
                ${g?`<span class="tag">${g}</span>`:""}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">${(n.desc||"").substring(0,200)}${(n.desc||"").length>200?"...":""}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>⭐ ${n.stars||0}</span>
              <span>🍴 ${n.forks||0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${a?"active":""}" onclick="toggleAiBookmark('${n.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${a?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${n.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${r.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(${t})">💬 ${r.length} 条评论</button>
            <div class="comments-list" id="ai-comments-${t}" style="display:none;">
              ${r.map(p=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(p.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(${p.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${p.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}l+="</div></div>";const $=u.filter(t=>!t.repo_name),y=Object.keys(d);l+=`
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
        ${y.map(t=>{const n=d[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${c.find(a=>a.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${n.map(a=>`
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
        ${$.length===0&&y.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=l}window.addEventListener("popstate",()=>{const e=window.location.pathname.split("/report/")[1];k(e)});(async()=>(await _(),await k(f)))();
