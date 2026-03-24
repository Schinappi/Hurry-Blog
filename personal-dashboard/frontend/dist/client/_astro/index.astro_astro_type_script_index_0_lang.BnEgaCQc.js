const c="/api";let m=new Set,o={};async function h(){const n=await fetch(`${c}/stats`).then(a=>a.json());document.getElementById("stat-sources").textContent=n.sources,document.getElementById("stat-reports").textContent=n.reports,document.getElementById("stat-bookmarks").textContent=n.bookmarks,document.getElementById("stat-annotations").textContent=n.annotations}async function g(){const n=await fetch(`${c}/sources`).then(e=>e.json()),a=document.getElementById("sources");if(n.length===0){a.innerHTML='<div class="empty-state"><div class="empty-state-icon">📂</div><div class="empty-state-title">暂无数据源</div></div>';return}a.innerHTML=n.map(e=>`
      <a href="/?source=${e.id}" class="source-card">
        <div class="source-icon">${e.icon||"📊"}</div>
        <div class="source-info">
          <h3>${e.name}</h3>
          <p>${e.description||""}</p>
        </div>
      </a>
    `).join("")}async function u(){const n=await fetch(`${c}/reports?limit=1`).then(t=>t.json()),a=document.getElementById("latest-report-section");if(n.length===0){a.innerHTML='<div class="card"><div class="empty-state"><div class="empty-state-icon">📄</div><div class="empty-state-title">暂无报告</div></div></div>';return}const e=n[0];e.id;const d=e.repos||[];m=new Set,o={};for(const t of d)(await fetch(`${c}/bookmarks/check?report_id=${e.id}&repo_name=${encodeURIComponent(t.name)}`).then(i=>i.json())).bookmarked&&m.add(t.name);const $=await fetch(`${c}/annotations?report_id=${e.id}`).then(t=>t.json());for(const t of $)t.repo_name&&(o[t.repo_name]||(o[t.repo_name]=[]),o[t.repo_name].push(t));let r=`
      <div class="card">
        <div class="report-header">
          <div>
            <h2 class="card-title">📄 ${e.source_id} - ${e.date}</h2>
            <div class="report-meta">
              <span>📅 ${new Date(e.created_at).toLocaleString("zh-CN")}</span>
              <a href="/report/${e.id}" class="badge badge-primary">查看详情 →</a>
            </div>
          </div>
        </div>
        <div class="report-content">${k(e.report_md||"")}</div>
      </div>
    `;r+='<div class="repo-grid">';for(let t=0;t<d.length;t++){const s=d[t],i=m.has(s.name),l=o[s.name]||[],v=s.lang||"";r+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${s.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${s.gh_url||"#"}" target="_blank">${s.name}</a>
              </div>
              <div class="repo-card-meta">
                ${v?`<span class="tag">${v}</span>`:""}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">${(s.desc||"").substring(0,200)}${(s.desc||"").length>200?"...":""}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>⭐ ${s.stars||0}</span>
              <span>🍴 ${s.forks||0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark ${i?"active":""}" onclick="toggleBookmark('${s.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${i?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${s.name.replace(/'/g,"\\'")}')" title="评论">📝</button>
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
      `}r+="</div>",a.innerHTML=r}function k(n){return n?n.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2" target="_blank">$1</a>').replace(/^#{1,6}\s+(.+)$/gm,"<h3>$1</h3>").replace(/^---$/gm,"<hr/>").replace(/\n\n/g,"</p><p>").replace(/\n/g,"<br/>"):""}h();g();u();
