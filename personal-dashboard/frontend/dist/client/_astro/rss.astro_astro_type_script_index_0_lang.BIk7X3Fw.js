const c="/api";let d="all",i=null;async function o(){try{const t=await fetch(`${c}/rss/stats`).then(e=>e.json());document.getElementById("source-count").textContent=t.sourceCount,document.getElementById("article-count").textContent=t.articleCount,document.getElementById("today-count").textContent=t.todayCount}catch(t){console.error("Failed to load stats:",t)}}async function r(){const t=document.getElementById("sources-list");try{const e=await fetch(`${c}/rss/sources`).then(s=>s.json());if(e.length===0){t.innerHTML='<div class="empty-state"><div class="empty-state-icon">📭</div><div>暂无订阅源</div></div>';return}t.innerHTML=e.map(s=>`
        <div class="source-item" data-id="${s.id}">
          <div class="source-info">
            <div class="source-icon">📡</div>
            <div class="source-details">
              <div class="source-name">${s.name}<span class="source-category">${s.category}</span></div>
              <div class="source-url">${s.url}</div>
            </div>
          </div>
          <div class="source-actions">
            <button class="btn btn-ghost" onclick="testSource(${s.id})" title="测试连接">🔄</button>
            <button class="btn btn-danger" onclick="deleteSource(${s.id})" title="删除">🗑️</button>
          </div>
        </div>
      `).join("")}catch{t.innerHTML='<div class="empty-state"><div class="empty-state-icon">⚠️</div><div>加载失败</div></div>'}}window.switchTab=async function(t){d=t,document.getElementById("tab-all").classList.toggle("active",t==="all"),document.getElementById("tab-today").classList.toggle("active",t==="today"),l(i)};async function l(t=null){const e=document.getElementById("articles-list");i=t;try{let s=`${c}/rss/articles?`;t&&(s+=`source_id=${t}&`),d==="today"?s+="today=true":s+="limit=0";const n=await fetch(s).then(a=>a.json());if(n.length===0){e.innerHTML='<div class="empty-state"><div class="empty-state-icon">📭</div><div>暂无文章</div></div>';return}e.innerHTML=n.map(a=>`
        <div class="article-item">
          <div class="article-source">${a.source_name||"RSS"}</div>
          <div class="article-content">
            <div class="article-title">
              <a href="${a.link}" target="_blank" rel="noopener">${a.title}</a>
            </div>
            <div class="article-meta">
              ${a.pub_date?new Date(a.pub_date).toLocaleDateString("zh-CN"):""}
            </div>
          </div>
        </div>
      `).join("")}catch{e.innerHTML='<div class="empty-state"><div class="empty-state-icon">⚠️</div><div>加载失败</div></div>'}}document.getElementById("add-source-form").addEventListener("submit",async t=>{t.preventDefault();const e=t.target,s={name:e.name.value,url:e.url.value,category:e.category.value};try{const n=await fetch(`${c}/rss/sources`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(s)});if(n.ok){e.reset();const a=await n.json();r(),o(),alert("添加成功！正在抓取文章...");try{await fetch(`${c}/rss/fetch/${a.id}`,{method:"POST"}),r(),o(),l(i),alert("文章抓取完成！")}catch(u){console.error("Fetch error:",u)}}else{const a=await n.json();alert("添加失败: "+a.error)}}catch(n){alert("添加失败: "+n.message)}});window.refreshAllSources=async function(){const t=document.getElementById("refresh-all-btn");t.textContent="刷新中...",t.disabled=!0;try{const e=await fetch(`${c}/rss/sources`).then(n=>n.json());let s=0;for(const n of e)await fetch(`${c}/rss/fetch/${n.id}`,{method:"POST"}),s++,t.textContent=`刷新中... (${s}/${e.length})`;r(),o(),l(i),setTimeout(()=>{t.textContent="🔄 刷新全部",t.disabled=!1},2e3)}catch(e){alert("刷新失败: "+e.message),t.textContent="🔄 刷新全部",t.disabled=!1}};window.deleteSource=async function(t){if(confirm("确定要删除这个订阅源吗？相关文章也会被删除。"))try{const e=await fetch(`${c}/rss/sources/${t}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({_method:"delete"})});if(e.ok)r(),l(i),o();else{const s=await e.json().catch(()=>({error:"Unknown error"}));alert("删除失败: "+(s.error||"Unknown"))}}catch(e){alert("删除失败: "+e.message)}};window.testSource=async function(t){const e=document.querySelector(`button[onclick="testSource(${t})"]`);e&&(e.textContent="🔄",e.disabled=!0);try{const n=await(await fetch(`${c}/rss/test/${t}`)).json();n.success?alert(`✅ 连接成功！\\n\\n订阅源正常，可获取 ${n.articleCount} 篇文章`):alert(`❌ 连接失败\\n\\n${n.error||"无法获取文章"}`)}catch(s){alert(`❌ 连接失败\\n\\n${s.message}`)}finally{e&&(e.textContent="🔄",e.disabled=!1)}};o();r();l();
