const p="/api";let r=null,c=-1,g=[],m=new Set,h={};const _=window.location.pathname.split("/report/")[1];document.querySelectorAll(".tab").forEach(e=>{e.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".tab-content").forEach(a=>a.classList.remove("active")),e.classList.add("active");const o=e.dataset.tab;o==="repos"?document.getElementById("repos-tab")?.classList.add("active"):o==="report"?document.getElementById("report-tab")?.classList.add("active"):o==="bookmarks"?document.getElementById("bookmarks-tab")?.classList.add("active"):o==="annotations"&&document.getElementById("annotations-tab")?.classList.add("active")})});async function B(){return g=await fetch(`${p}/reports`).then(e=>e.json()),g}function x(){const e=document.getElementById("btn-prev"),o=document.getElementById("btn-next"),a=document.getElementById("pagination-date"),i=document.getElementById("pagination-indicator");c<=0?e.style.visibility="hidden":e.style.visibility="visible",c>=g.length-1?o.style.visibility="hidden":o.style.visibility="visible",g.length>0&&(a.textContent=g[c].date,i.textContent=`${c+1} / ${g.length}`)}function C(e){if(e==="prev"&&c>0){c--;const o=g[c].id;history.pushState({},"",`/report/${o}`),$(o)}else if(e==="next"&&c<g.length-1){c++;const o=g[c].id;history.pushState({},"",`/report/${o}`),$(o)}}async function $(e){const o=await fetch(`${p}/reports/${e}`);if(!o.ok){document.getElementById("report-content").innerHTML='<div class="empty-state"><div class="empty-state-icon">❌</div><div class="empty-state-title">报告不存在</div></div>';return}r=await o.json();const a=parseInt(e);c=g.findIndex(t=>t.id===a),c===-1&&(c=0),document.getElementById("report-title").textContent=`📄 ${r.source_id} - ${r.date}`,document.getElementById("report-meta").textContent=`生成于 ${new Date(r.created_at).toLocaleString("zh-CN")}`,document.getElementById("breadcrumb").innerHTML=`
      <a href="/">概览</a>
      <span>/</span>
      <span>报告</span>
      <span>/</span>
      <span>${r.date}</span>
    `,x();const i=r.repos||[];m=new Set,h={};for(const t of i)(await fetch(`${p}/bookmarks/check?report_id=${a}&repo_name=${encodeURIComponent(t.name)}`).then(s=>s.json())).bookmarked&&m.add(t.name);const v=await fetch(`${p}/annotations?report_id=${a}`).then(t=>t.json());for(const t of v)t.repo_name&&(h[t.repo_name]||(h[t.repo_name]=[]),h[t.repo_name].push(t));let d='<div id="repos-tab" class="tab-content active"><div class="repo-grid">';for(let t=0;t<i.length;t++){const n=i[t],s=m.has(n.name),u=h[n.name]||[],f=n.lang||r.gh_data&&r.gh_data[n.name]?.lang||"";d+=`
        <div class="repo-card" id="repo-${t}">
          <div class="repo-card-header">
            <div class="repo-card-rank">${n.rank||t+1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="${n.gh_url||"#"}" target="_blank">${n.name}</a>
              </div>
              <div class="repo-card-meta">
                ${f?`<span class="tag">${f}</span>`:""}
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
              <button class="btn btn-ghost btn-bookmark ${s?"active":""}" onclick="toggleBookmark('${n.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${s?"★":"☆"}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('${n.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
            </div>
          </div>
          ${u.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(${t})">💬 ${u.length} 条评论</button>
            <div class="comments-list" id="comments-${t}" style="display:none;">
              ${u.map(k=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(k.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${k.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${k.content}</div>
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
    `;const l=r.report_md||"",w=L(l);for(let t=0;t<i.length;t++){const n=i[t],s=m.has(n.name),u=h[n.name]||[],f=n.lang||r.gh_data&&r.gh_data[n.name]?.lang||"",k=w[n.name]||"";d+=`
        <div class="repo-card ai-summary-card" id="ai-repo-${t}">
          <div class="ai-card-header">
            <div class="repo-card-rank">${n.rank||t+1}</div>
            <div class="ai-card-title">
              <div class="repo-card-name">
                <a href="${n.gh_url||"#"}" target="_blank">${n.name}</a>
              </div>
              <div class="ai-card-meta">
                ${f?`<span class="tag">${f}</span>`:""}
                <span>⭐ ${n.stars||0}</span>
                <span>🍴 ${n.forks||0}</span>
              </div>
            </div>
            <div class="ai-card-actions">
              <button class="btn btn-ghost btn-bookmark ${s?"active":""}" onclick="toggleAiBookmark('${n.name.replace(/'/g,"\\'")}', ${t})" title="收藏">
                ${s?"★":"☆"}
              </button>
            </div>
          </div>
          ${k?`<div class="ai-summary-body">${k}</div>`:""}
          <div class="ai-card-footer">
            <button class="btn btn-ghost" onclick="openAnnotation('${n.name.replace(/'/g,"\\'")}')" title="添加评论">📝 添加评论</button>
          </div>
          ${u.length>0?`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(${t})">💬 ${u.length} 条评论</button>
            <div class="comments-list" id="ai-comments-${t}" style="display:none;">
              ${u.map(E=>`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">${new Date(E.created_at).toLocaleString("zh-CN")}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(${E.id}, ${t})">🗑</button>
                  </div>
                  <div class="comment-content">${E.content}</div>
                </div>
              `).join("")}
            </div>
          </div>
          `:""}
        </div>
      `}d+="</div></div>";const y=v.filter(t=>!t.repo_name),I=Object.keys(h);d+=`
      <div id="annotations-tab" class="tab-content">
        ${y.length>0?`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">📌 报告笔记</h3>
          ${y.map(t=>`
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
        ${I.map(t=>{const n=h[t];return`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="${i.find(s=>s.name===t)?.gh_url||"#"}" target="_blank" style="color:var(--accent-hover)">${t}</a>
              </h3>
              ${n.map(s=>`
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
        ${y.length===0&&I.length===0?`
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">暂无标注</div>
          </div>
        `:""}
      </div>
    `;const b=[];for(const t of i)if(m.has(t.name)){const n=n[t.name]||[],s=t.lang||"";b.push({...t,lang:s,annotations:n})}d+=`
      <div id="bookmarks-tab" class="tab-content">
        ${b.length>0?`
          <div class="repo-grid">
            ${b.map((t,n)=>`
              <div class="repo-card">
                <div class="repo-card-header">
                  <div class="repo-card-rank">${t.rank||n+1}</div>
                  <div class="repo-card-title">
                    <div class="repo-card-name">
                      <a href="${t.gh_url||"#"}" target="_blank">${t.name}</a>
                    </div>
                    <div class="repo-card-meta">
                      ${t.lang?'<span class="tag">'+t.lang+"</span>":""}
                      <span>⭐ ${t.stars||0}</span>
                      <span>🍴 ${t.forks||0}</span>
                    </div>
                  </div>
                </div>
                <div class="repo-card-footer">
                  <div class="repo-card-stats">
                    <span>💬 ${t.annotations.length} 条评论</span>
                  </div>
                  <div class="repo-card-actions">
                    <button class="btn btn-ghost btn-bookmark active" onclick="toggleBookmark('${t.name.replace(/'/g,"\\'")}', ${n})" title="取消收藏">★</button>
                    <button class="btn btn-ghost" onclick="openAnnotation('${t.name.replace(/'/g,"\\'")}')" title="添加评论">📝</button>
                  </div>
                </div>
                ${t.annotations.length>0?`
                <div class="repo-card-comments">
                  <button class="show-comments-btn" onclick="toggleComments(${n})">💬 ${t.annotations.length} 条评论</button>
                  <div class="comments-list" id="comments-${n}" style="display:none;">
                    ${t.annotations.map(s=>`
                      <div class="comment-item">
                        <div class="comment-header">
                          <span class="comment-time">${new Date(s.created_at).toLocaleString("zh-CN")}</span>
                          <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(${s.id})">🗑</button>
                        </div>
                        <div class="comment-content">${s.content}</div>
                      </div>
                    `).join("")}
                  </div>
                </div>
                `:""}
              </div>
            `).join("")}
          </div>
        `:`
          <div class="empty-state">
            <div class="empty-state-icon">🔖</div>
            <div class="empty-state-title">暂无收藏</div>
            <p class="page-desc">在 Repos 或 AI 总结页面点击 ☆ 收藏项目</p>
          </div>
        `}
      </div>
    `,document.getElementById("report-content").innerHTML=d}function L(e){const o={};if(!e)return o;const a=/\*\*#(\d+)\s+([^\n]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*#\d+\s+|$)/g;let i;for(;(i=a.exec(e))!==null;){const v=i[2].trim();let d=i[3].trim(),l={};const w=d.match(/🚀\s+\*\*你能做什么：\*\*([\s\S]*?)(?=\n\s*💡|$)/);w&&(l.neng=w[1].replace(/\n/g," ").trim());const y=d.match(/💡\s+\*\*机会：\*\*([\s\S]*?)(?=\n\s*🚀|$)/);y&&(l.ji=y[1].replace(/\n/g," ").trim());const I=d.split(`
`).filter(n=>n.trim());let b=[];for(let n of I){if(n.includes("🚀")&&n.includes("**你能做什么")||n.includes("💡")&&n.includes("**机会"))break;if(!n.trim()||n.trim()==="---")continue;let s=n.replace(/\*\*/g,"").replace(/⭐\s*([\d.]+[km]?)/g,"⭐ $1").replace(/🍴\s*([\d.]+[km]?)/g,"🍴 $1").replace(/👁\s*([\d.]+[km]?)/g,"👁 $1").replace(/🔗\s+(https?:\S+)/g,"").trim();s&&b.push(s)}b.length>0&&(l.desc=b.join(" · "));let t="";l.desc&&(t+=`<div class="ai-section"><div class="ai-section-title">📖 简介</div><div class="ai-section-content">${l.desc}</div></div>`),l.neng&&(t+=`<div class="ai-section"><div class="ai-section-title">🚀 你能做什么</div><div class="ai-section-content">${l.neng}</div></div>`),l.ji&&(t+=`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">💡 商业机会</div><div class="ai-section-content">${l.ji}</div></div>`),o[v]=t}return o}function S(e){const o=document.getElementById(`comments-${e}`);o.style.display=o.style.display==="none"?"block":"none"}async function j(e,o){const a=document.querySelector(`#repo-${o} .btn-bookmark`),i=m.has(e),v=parseInt(window.location.pathname.split("/report/")[1]);i?(await fetch(`${p}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:v,repo_name:e})}),m.delete(e),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${p}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:v,repo_name:e})}),m.add(e),a.classList.add("active"),a.textContent="★")}function T(e){const o=document.getElementById(`ai-comments-${e}`);o.style.display=o.style.display==="none"?"block":"none"}async function R(e,o){const a=document.querySelector(`#ai-repo-${o} .btn-bookmark`),i=m.has(e),v=parseInt(window.location.pathname.split("/report/")[1]);i?(await fetch(`${p}/bookmarks`,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:v,repo_name:e})}),m.delete(e),a.classList.remove("active"),a.textContent="☆"):(await fetch(`${p}/bookmarks`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:v,repo_name:e})}),m.add(e),a.classList.add("active"),a.textContent="★")}async function D(e,o){if(!confirm("确定删除这条评论？"))return;await fetch(`${p}/annotations/${e}`,{method:"DELETE"});const a=parseInt(window.location.pathname.split("/report/")[1]);$(a)}function z(e){document.getElementById("annotation-repo").value=e||"",document.getElementById("annotation-modal-title").textContent=e?`📝 标注 ${e}`:"📝 添加笔记",document.getElementById("annotation-content").value="",document.getElementById("annotation-modal").style.display="flex"}function A(){document.getElementById("annotation-modal").style.display="none"}async function O(){const e=document.getElementById("annotation-repo").value||null,o=document.getElementById("annotation-content").value.trim();if(!o)return;const a=parseInt(window.location.pathname.split("/report/")[1]);await fetch(`${p}/annotations`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({report_id:a,repo_name:e,content:o})}),A(),$(a)}async function M(e){if(!confirm("确定删除这条标注？"))return;await fetch(`${p}/annotations/${e}`,{method:"DELETE"});const o=parseInt(window.location.pathname.split("/report/")[1]);$(o)}window.addEventListener("popstate",()=>{const e=window.location.pathname.split("/report/")[1];$(e)});(async()=>(await B(),await $(_)))();window.toggleBookmark=j;window.toggleAiBookmark=R;window.toggleComments=S;window.toggleAiComments=T;window.deleteAnnotation=M;window.deleteAiAnnotation=D;window.openAnnotation=z;window.closeAnnotationModal=A;window.saveAnnotation=O;window.navigateReport=C;
