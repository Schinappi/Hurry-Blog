const m="/api";let a=null,v=new Set,c={};const g=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(o=>{o.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(i=>i.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(i=>i.classList.remove("active")),o.classList.add("active");const s=o.dataset.tab;s==="repos"?document.getElementById("repos-tab").classList.add("active"):s==="report"?document.getElementById("report-tab").classList.add("active"):s==="annotations"&&document.getElementById("annotations-tab").classList.add("active")})});async function $(){const o=await fetch(`${m}/reports/${g}`);if(!o.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}a=await o.json(),document.getElementById("report-title").textContent=`📄 ${a.source_id} - ${a.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(a.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <a href="/sources">报告</a>
      <span>/</span>
      <span>${a.date}</span>
    `;const s=a.repos||[];v=new Set,c={};for(const t of s)(await fetch(`${m}/bookmarks/check?report_id=${g}&repo_name=${encodeURIComponent(t.name)}`).then(n=>n.json())).bookmarked&&v.add(t.name);const i=await fetch(`${m}/annotations?report_id=${g}`).then(t=>t.json());for(const t of i)t.repo_name&&(c[t.repo_name]||(c[t.repo_name]=[]),c[t.repo_name].push(t));let d='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<s.length;t++){const e=s[t],n=v.has(e.name),l=c[e.name]||[],h=e.lang||a.gh_data&&a.gh_data[e.name]?.lang||"";d+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${e.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${e.gh_url||"#"}" target="_blank">${e.name}</a>
              </div>
              <div class="repo-card-meta">
                ${h?`<span class="tag">${h}</span>`:""}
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
              <button class="btn btn-ghost btn-bookmark ${n?"active":""}" onclick="toggleBookmark('${e.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${n?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${e.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${l.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${l.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${l.map(p=>`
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
      `}d+="</div></div>",d+=`
      <div id="report-tab" class="tab-content">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📋 原始报告</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ 添加笔记</button>
          </div>
          <div class="report-content">${u(a.report_md||"")}</div>
        </div>
      </div>
    `;const r=i.filter(t=>!t.repo_name),b=Object.keys(c);d+=`
      <div id="annotations-tab" class="tab-content">
        ${r.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${r.map(t=>`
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
        ${b.map(t=>{const e=c[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${s.find(n=>n.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${e.map(n=>`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">${new Date(n.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(${n.id})">🗑</button>
                  </div>
                  <div class="annotation-content">${n.content}</div>
                </div>
              `).join("")}
            </div>
          `}).join("")}
        ${r.length===0&&b.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `,document.getElementById("report-content").innerHTML=d}function u(o){return o.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2" target="_blank">$1</a>').replace(/^#{1,6}\s+(.+)$/gm,"<h3>$1</h3>").replace(/^---$/gm,"<hr/>").replace(/\n\n/g,"</p><p>").replace(/\n/g,"<br/>")}$();
