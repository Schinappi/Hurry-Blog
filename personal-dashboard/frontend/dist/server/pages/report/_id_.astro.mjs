import { e as createComponent, r as renderTemplate, k as renderComponent, m as maybeRenderHead } from '../../chunks/astro/server_z5fA6ZdE.mjs';
import 'piccolore';
import { $ as $$Layout } from '../../chunks/Layout_CNOnMMXZ.mjs';
/* empty css                                   */
export { renderers } from '../../renderers.mjs';

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _a;
const $$id = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate(_a || (_a = __template(["", `  <script>
  const API = '/api';
  let currentReport = null;
  let currentReportIndex = -1;
  let allReports = [];
  let bookmarkedRepos = new Set();
  let repoAnnotations = {};

  const reportId = window.location.pathname.split('/report/')[1];

  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const tabId = tab.dataset.tab;
      if (tabId === 'repos') {
        document.getElementById('repos-tab')?.classList.add('active');
      } else if (tabId === 'report') {
        document.getElementById('report-tab')?.classList.add('active');
      } else if (tabId === 'bookmarks') {
        document.getElementById('bookmarks-tab')?.classList.add('active');
      } else if (tabId === 'annotations') {
        document.getElementById('annotations-tab')?.classList.add('active');
      }
    });
  });

  async function loadAllReports() {
    allReports = await fetch(\`\${API}/reports\`).then(r => r.json());
    return allReports;
  }

  function updatePaginationControls() {
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    const dateEl = document.getElementById('pagination-date');
    const indicatorEl = document.getElementById('pagination-indicator');

    if (currentReportIndex <= 0) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }

    if (currentReportIndex >= allReports.length - 1) {
      nextBtn.style.visibility = 'hidden';
    } else {
      nextBtn.style.visibility = 'visible';
    }

    if (allReports.length > 0) {
      dateEl.textContent = allReports[currentReportIndex].date;
      indicatorEl.textContent = \`\${currentReportIndex + 1} / \${allReports.length}\`;
    }
  }

  function navigateReport(direction) {
    if (direction === 'prev' && currentReportIndex > 0) {
      currentReportIndex--;
      const newId = allReports[currentReportIndex].id;
      history.pushState({}, '', \`/report/\${newId}\`);
      loadReport(newId);
    } else if (direction === 'next' && currentReportIndex < allReports.length - 1) {
      currentReportIndex++;
      const newId = allReports[currentReportIndex].id;
      history.pushState({}, '', \`/report/\${newId}\`);
      loadReport(newId);
    }
  }

  async function loadReport(id) {
    const res = await fetch(\`\${API}/reports/\${id}\`);
    if (!res.ok) {
      document.getElementById('report-content').innerHTML = '<div class="empty-state"><div class="empty-state-icon">\u274C</div><div class="empty-state-title">\u62A5\u544A\u4E0D\u5B58\u5728</div></div>';
      return;
    }
    currentReport = await res.json();
    const currentId = parseInt(id);

    // Find current index
    currentReportIndex = allReports.findIndex(r => r.id === currentId);
    if (currentReportIndex === -1) currentReportIndex = 0;

    document.getElementById('report-title').textContent = \`\u{1F4C4} \${currentReport.source_id} - \${currentReport.date}\`;
    document.getElementById('report-meta').textContent = \`\u751F\u6210\u4E8E \${new Date(currentReport.created_at).toLocaleString('zh-CN')}\`;
    document.getElementById('breadcrumb').innerHTML = \`
      <a href="/">\u6982\u89C8</a>
      <span>/</span>
      <span>\u62A5\u544A</span>
      <span>/</span>
      <span>\${currentReport.date}</span>
    \`;

    updatePaginationControls();

    const repos = currentReport.repos || [];
    bookmarkedRepos = new Set();
    repoAnnotations = {};

    // Check bookmarked repos
    for (const repo of repos) {
      const check = await fetch(\`\${API}/bookmarks/check?report_id=\${currentId}&repo_name=\${encodeURIComponent(repo.name)}\`).then(r => r.json());
      if (check.bookmarked) bookmarkedRepos.add(repo.name);
    }

    // Load annotations for all repos
    const allAnnotations = await fetch(\`\${API}/annotations?report_id=\${currentId}\`).then(r => r.json());
    for (const ann of allAnnotations) {
      if (ann.repo_name) {
        if (!repoAnnotations[ann.repo_name]) repoAnnotations[ann.repo_name] = [];
        repoAnnotations[ann.repo_name].push(ann);
      }
    }

    // Build repos tab
    let reposHtml = '<div id="repos-tab" class="tab-content active"><div class="repo-grid">';
    for (let i = 0; i < repos.length; i++) {
      const r = repos[i];
      const isBookmarked = bookmarkedRepos.has(r.name);
      const annotations = repoAnnotations[r.name] || [];
      const lang = r.lang || (currentReport.gh_data && currentReport.gh_data[r.name]?.lang) || '';
      
      reposHtml += \`
        <div class="repo-card" id="repo-\${i}">
          <div class="repo-card-header">
            <div class="repo-card-rank">\${r.rank || i + 1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="\${r.gh_url || '#'}" target="_blank">\${r.name}</a>
              </div>
              <div class="repo-card-meta">
                \${lang ? \`<span class="tag">\${lang}</span>\` : ''}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">\${(r.desc || '').substring(0, 200)}\${(r.desc || '').length > 200 ? '...' : ''}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>\u2B50 \${r.stars || 0}</span>
              <span>\u{1F374} \${r.forks || 0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark \${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('\${r.name.replace(/'/g, "\\\\'")}', \${i})" title="\u6536\u85CF">
                \${isBookmarked ? '\u2605' : '\u2606'}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('\${r.name.replace(/'/g, "\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD}</button>
            </div>
          </div>
          \${annotations.length > 0 ? \`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(\${i})">\u{1F4AC} \${annotations.length} \u6761\u8BC4\u8BBA</button>
            <div class="comments-list" id="comments-\${i}" style="display:none;">
              \${annotations.map(a => \`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(\${a.id}, \${i})">\u{1F5D1}</button>
                  </div>
                  <div class="comment-content">\${a.content}</div>
                </div>
              \`).join('')}
            </div>
          </div>
          \` : ''}
        </div>
      \`;
    }
    reposHtml += '</div></div>';

    // Report content tab - AI summary (parsed from report_md, each repo as a card)
    reposHtml += \`
      <div id="report-tab" class="tab-content">
        <div class="card" style="margin-bottom:20px;">
          <div class="card-header">
            <h2 class="card-title">\u{1F4CB} AI \u603B\u7ED3</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ \u6DFB\u52A0\u7B14\u8BB0</button>
          </div>
        </div>
        <div class="repo-grid">
    \`;

    // Parse report_md to extract each repo's AI summary
    const reportMd = currentReport.report_md || '';
    const repoBlocks = parseRepoBlocks(reportMd);

    for (let i = 0; i < repos.length; i++) {
      const r = repos[i];
      const isBookmarked = bookmarkedRepos.has(r.name);
      const annotations = repoAnnotations[r.name] || [];
      const lang = r.lang || (currentReport.gh_data && currentReport.gh_data[r.name]?.lang) || '';
      const aiSummary = repoBlocks[r.name] || '';

      reposHtml += \`
        <div class="repo-card ai-summary-card" id="ai-repo-\${i}">
          <div class="ai-card-header">
            <div class="repo-card-rank">\${r.rank || i + 1}</div>
            <div class="ai-card-title">
              <div class="repo-card-name">
                <a href="\${r.gh_url || '#'}" target="_blank">\${r.name}</a>
              </div>
              <div class="ai-card-meta">
                \${lang ? \`<span class="tag">\${lang}</span>\` : ''}
                <span>\u2B50 \${r.stars || 0}</span>
                <span>\u{1F374} \${r.forks || 0}</span>
              </div>
            </div>
            <div class="ai-card-actions">
              <button class="btn btn-ghost btn-bookmark \${isBookmarked ? 'active' : ''}" onclick="toggleAiBookmark('\${r.name.replace(/'/g, "\\\\'")}', \${i})" title="\u6536\u85CF">
                \${isBookmarked ? '\u2605' : '\u2606'}
              </button>
            </div>
          </div>
          \${aiSummary ? \`<div class="ai-summary-body">\${aiSummary}</div>\` : ''}
          <div class="ai-card-footer">
            <button class="btn btn-ghost" onclick="openAnnotation('\${r.name.replace(/'/g, "\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD} \u6DFB\u52A0\u8BC4\u8BBA</button>
          </div>
          \${annotations.length > 0 ? \`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(\${i})">\u{1F4AC} \${annotations.length} \u6761\u8BC4\u8BBA</button>
            <div class="comments-list" id="ai-comments-\${i}" style="display:none;">
              \${annotations.map(a => \`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(\${a.id}, \${i})">\u{1F5D1}</button>
                  </div>
                  <div class="comment-content">\${a.content}</div>
                </div>
              \`).join('')}
            </div>
          </div>
          \` : ''}
        </div>
      \`;
    }
    reposHtml += '</div></div>';

    // All annotations tab
    const globalAnnotations = allAnnotations.filter(a => !a.repo_name);
    const annotatedRepos = Object.keys(repoAnnotations);
    reposHtml += \`
      <div id="annotations-tab" class="tab-content">
        \${globalAnnotations.length > 0 ? \`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">\u{1F4CC} \u62A5\u544A\u7B14\u8BB0</h3>
          \${globalAnnotations.map(a => \`
            <div class="annotation-item">
              <div class="annotation-header">
                <span class="annotation-meta">\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                <button class="btn btn-ghost" onclick="deleteAnnotation(\${a.id})">\u{1F5D1}</button>
              </div>
              <div class="annotation-content">\${a.content}</div>
            </div>
          \`).join('')}
        </div>
        \` : ''}
        \${annotatedRepos.map(repoName => {
          const anns = repoAnnotations[repoName];
          return \`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="\${repos.find(r => r.name === repoName)?.gh_url || '#'}" target="_blank" style="color:var(--accent-hover)">\${repoName}</a>
              </h3>
              \${anns.map(a => \`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(\${a.id})">\u{1F5D1}</button>
                  </div>
                  <div class="annotation-content">\${a.content}</div>
                </div>
              \`).join('')}
            </div>
          \`;
        }).join('')}
        \${globalAnnotations.length === 0 && annotatedRepos.length === 0 ? \`
          <div class="empty-state">
            <div class="empty-state-icon">\u{1F4DD}</div>
            <div class="empty-state-title">\u6682\u65E0\u6807\u6CE8</div>
          </div>
        \` : ''}
      </div>
    \`;

    // Bookmarks tab - show bookmarked repos from this report
    const bookmarkedReposList = [];
    for (const repo of repos) {
      if (bookmarkedRepos.has(repo.name)) {
        const repoAnnotations = repoAnnotations[repo.name] || [];
        const lang = repo.lang || '';
        bookmarkedReposList.push({
          ...repo,
          lang,
          annotations: repoAnnotations
        });
      }
    }
    reposHtml += \`
      <div id="bookmarks-tab" class="tab-content">
        \${bookmarkedReposList.length > 0 ? \`
          <div class="repo-grid">
            \${bookmarkedReposList.map((r, i) => \`
              <div class="repo-card">
                <div class="repo-card-header">
                  <div class="repo-card-rank">\${r.rank || i + 1}</div>
                  <div class="repo-card-title">
                    <div class="repo-card-name">
                      <a href="\${r.gh_url || '#'}" target="_blank">\${r.name}</a>
                    </div>
                    <div class="repo-card-meta">
                      \${r.lang ? '<span class="tag">' + r.lang + '</span>' : ''}
                      <span>\u2B50 \${r.stars || 0}</span>
                      <span>\u{1F374} \${r.forks || 0}</span>
                    </div>
                  </div>
                </div>
                <div class="repo-card-footer">
                  <div class="repo-card-stats">
                    <span>\u{1F4AC} \${r.annotations.length} \u6761\u8BC4\u8BBA</span>
                  </div>
                  <div class="repo-card-actions">
                    <button class="btn btn-ghost btn-bookmark active" onclick="toggleBookmark('\${r.name.replace(/'/g, "\\\\'")}', \${i})" title="\u53D6\u6D88\u6536\u85CF">\u2605</button>
                    <button class="btn btn-ghost" onclick="openAnnotation('\${r.name.replace(/'/g, "\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD}</button>
                  </div>
                </div>
                \${r.annotations.length > 0 ? \`
                <div class="repo-card-comments">
                  <button class="show-comments-btn" onclick="toggleComments(\${i})">\u{1F4AC} \${r.annotations.length} \u6761\u8BC4\u8BBA</button>
                  <div class="comments-list" id="comments-\${i}" style="display:none;">
                    \${r.annotations.map(a => \`
                      <div class="comment-item">
                        <div class="comment-header">
                          <span class="comment-time">\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                          <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(\${a.id})">\u{1F5D1}</button>
                        </div>
                        <div class="comment-content">\${a.content}</div>
                      </div>
                    \`).join('')}
                  </div>
                </div>
                \` : ''}
              </div>
            \`).join('')}
          </div>
        \` : \`
          <div class="empty-state">
            <div class="empty-state-icon">\u{1F516}</div>
            <div class="empty-state-title">\u6682\u65E0\u6536\u85CF</div>
            <p class="page-desc">\u5728 Repos \u6216 AI \u603B\u7ED3\u9875\u9762\u70B9\u51FB \u2606 \u6536\u85CF\u9879\u76EE</p>
          </div>
        \`}
      </div>
    \`;

    document.getElementById('report-content').innerHTML = reposHtml;
  }

  function renderMarkdown(md) {
    return md
      .replace(/\\*\\*(.+?)\\*\\*/g, '<strong>$1</strong>')
      .replace(/\\[(.+?)\\]\\((.+?)\\)/g, '<a href="$2" target="_blank">$1</a>')
      .replace(/^#{1,6}\\s+(.+)$/gm, '<h3>$1</h3>')
      .replace(/^---$/gm, '<hr/>')
      .replace(/\\n\\n/g, '</p><p>')
      .replace(/\\n/g, '<br/>');
  }

  // Parse report_md to extract each repo's AI summary block
  function parseRepoBlocks(reportMd) {
    const blocks = {};
    if (!reportMd) return blocks;

    // Split by repo entries
    const repoRegex = /\\*\\*#(\\d+)\\s+([^\\n]+)\\*\\*\\s*\\n([\\s\\S]*?)(?=\\n\\*\\*#\\d+\\s+|$)/g;
    let match;
    while ((match = repoRegex.exec(reportMd)) !== null) {
      const repoName = match[2].trim();
      let content = match[3].trim();
      
      // Parse sections
      let sections = {};
      
      // Extract "\u4F60\u80FD\u505A\u4EC0\u4E48" section - match from \u{1F680} to next \u{1F4A1} or end
      const nengMatch = content.match(/\u{1F680}\\s+\\*\\*\u4F60\u80FD\u505A\u4EC0\u4E48\uFF1A\\*\\*([\\s\\S]*?)(?=\\n\\s*\u{1F4A1}|$)/);
      if (nengMatch) {
        sections.neng = nengMatch[1].replace(/\\n/g, ' ').trim();
      }
      
      // Extract "\u673A\u4F1A" section - match from \u{1F4A1} to next \u{1F680} or end
      const jiMatch = content.match(/\u{1F4A1}\\s+\\*\\*\u673A\u4F1A\uFF1A\\*\\*([\\s\\S]*?)(?=\\n\\s*\u{1F680}|$)/);
      if (jiMatch) {
        sections.ji = jiMatch[1].replace(/\\n/g, ' ').trim();
      }
      
      // Extract description - first line with stats
      const lines = content.split('\\n').filter(l => l.trim());
      let descLines = [];
      for (let line of lines) {
        // Stop if we hit the "\u{1F680} \u4F60\u80FD\u505A\u4EC0\u4E48" or "\u{1F4A1} \u673A\u4F1A" sections
        if (line.includes('\u{1F680}') && line.includes('**\u4F60\u80FD\u505A\u4EC0\u4E48')) break;
        if (line.includes('\u{1F4A1}') && line.includes('**\u673A\u4F1A')) break;
        // Skip if empty or just symbols
        if (!line.trim() || line.trim() === '---') continue;
        // Clean the line
        let cleaned = line
          .replace(/\\*\\*/g, '')
          .replace(/\u2B50\\s*([\\d.]+[km]?)/g, '\u2B50 $1')
          .replace(/\u{1F374}\\s*([\\d.]+[km]?)/g, '\u{1F374} $1')
          .replace(/\u{1F441}\\s*([\\d.]+[km]?)/g, '\u{1F441} $1')
          .replace(/\u{1F517}\\s+(https?:\\S+)/g, '')
          .trim();
        if (cleaned) descLines.push(cleaned);
      }
      if (descLines.length > 0) sections.desc = descLines.join(' \xB7 ');
      
      // Build structured HTML
      let html = '';
      
      if (sections.desc) {
        html += \`<div class="ai-section"><div class="ai-section-title">\u{1F4D6} \u7B80\u4ECB</div><div class="ai-section-content">\${sections.desc}</div></div>\`;
      }
      if (sections.neng) {
        html += \`<div class="ai-section"><div class="ai-section-title">\u{1F680} \u4F60\u80FD\u505A\u4EC0\u4E48</div><div class="ai-section-content">\${sections.neng}</div></div>\`;
      }
      if (sections.ji) {
        html += \`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">\u{1F4A1} \u5546\u4E1A\u673A\u4F1A</div><div class="ai-section-content">\${sections.ji}</div></div>\`;
      }
      
      blocks[repoName] = html;
    }
    return blocks;
  }

  function toggleComments(index) {
    const el = document.getElementById(\`comments-\${index}\`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
  }

  async function toggleBookmark(repoName, index) {
    const btn = document.querySelector(\`#repo-\${index} .btn-bookmark\`);
    const isBookmarked = bookmarkedRepos.has(repoName);
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    if (isBookmarked) {
      await fetch(\`\${API}/bookmarks\`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.delete(repoName);
      btn.classList.remove('active');
      btn.textContent = '\u2606';
    } else {
      await fetch(\`\${API}/bookmarks\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.add(repoName);
      btn.classList.add('active');
      btn.textContent = '\u2605';
    }
  }

  // AI summary tab functions
  function toggleAiComments(index) {
    const el = document.getElementById(\`ai-comments-\${index}\`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
  }

  async function toggleAiBookmark(repoName, index) {
    const btn = document.querySelector(\`#ai-repo-\${index} .btn-bookmark\`);
    const isBookmarked = bookmarkedRepos.has(repoName);
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    if (isBookmarked) {
      await fetch(\`\${API}/bookmarks\`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.delete(repoName);
      btn.classList.remove('active');
      btn.textContent = '\u2606';
    } else {
      await fetch(\`\${API}/bookmarks\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.add(repoName);
      btn.classList.add('active');
      btn.textContent = '\u2605';
    }
  }

  async function deleteAiAnnotation(id, index) {
    if (!confirm('\u786E\u5B9A\u5220\u9664\u8FD9\u6761\u8BC4\u8BBA\uFF1F')) return;
    await fetch(\`\${API}/annotations/\${id}\`, { method: 'DELETE' });
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);
    loadReport(currentId);
  }

  function openAnnotation(repoName) {
    document.getElementById('annotation-repo').value = repoName || '';
    document.getElementById('annotation-modal-title').textContent = repoName ? \`\u{1F4DD} \u6807\u6CE8 \${repoName}\` : '\u{1F4DD} \u6DFB\u52A0\u7B14\u8BB0';
    document.getElementById('annotation-content').value = '';
    document.getElementById('annotation-modal').style.display = 'flex';
  }

  function closeAnnotationModal() {
    document.getElementById('annotation-modal').style.display = 'none';
  }

  async function saveAnnotation() {
    const repoName = document.getElementById('annotation-repo').value || null;
    const content = document.getElementById('annotation-content').value.trim();
    if (!content) return;
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    await fetch(\`\${API}/annotations\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: currentId, repo_name: repoName, content })
    });

    closeAnnotationModal();
    loadReport(currentId);
  }

  async function deleteAnnotation(id) {
    if (!confirm('\u786E\u5B9A\u5220\u9664\u8FD9\u6761\u6807\u6CE8\uFF1F')) return;
    await fetch(\`\${API}/annotations/\${id}\`, { method: 'DELETE' });
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);
    loadReport(currentId);
  }

  // Handle browser back/forward
  window.addEventListener('popstate', () => {
    const newId = window.location.pathname.split('/report/')[1];
    loadReport(newId);
  });

  // Initialize
  (async () => {
    await loadAllReports();
    await loadReport(reportId);
  })();

  // Expose functions to global scope for onclick handlers in dynamically generated HTML
  window.toggleBookmark = toggleBookmark;
  window.toggleAiBookmark = toggleAiBookmark;
  window.toggleComments = toggleComments;
  window.toggleAiComments = toggleAiComments;
  window.deleteAnnotation = deleteAnnotation;
  window.deleteAiAnnotation = deleteAiAnnotation;
  window.openAnnotation = openAnnotation;
  window.closeAnnotationModal = closeAnnotationModal;
  window.saveAnnotation = saveAnnotation;
  window.navigateReport = navigateReport;
<\/script>`], ["", `  <script>
  const API = '/api';
  let currentReport = null;
  let currentReportIndex = -1;
  let allReports = [];
  let bookmarkedRepos = new Set();
  let repoAnnotations = {};

  const reportId = window.location.pathname.split('/report/')[1];

  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const tabId = tab.dataset.tab;
      if (tabId === 'repos') {
        document.getElementById('repos-tab')?.classList.add('active');
      } else if (tabId === 'report') {
        document.getElementById('report-tab')?.classList.add('active');
      } else if (tabId === 'bookmarks') {
        document.getElementById('bookmarks-tab')?.classList.add('active');
      } else if (tabId === 'annotations') {
        document.getElementById('annotations-tab')?.classList.add('active');
      }
    });
  });

  async function loadAllReports() {
    allReports = await fetch(\\\`\\\${API}/reports\\\`).then(r => r.json());
    return allReports;
  }

  function updatePaginationControls() {
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    const dateEl = document.getElementById('pagination-date');
    const indicatorEl = document.getElementById('pagination-indicator');

    if (currentReportIndex <= 0) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }

    if (currentReportIndex >= allReports.length - 1) {
      nextBtn.style.visibility = 'hidden';
    } else {
      nextBtn.style.visibility = 'visible';
    }

    if (allReports.length > 0) {
      dateEl.textContent = allReports[currentReportIndex].date;
      indicatorEl.textContent = \\\`\\\${currentReportIndex + 1} / \\\${allReports.length}\\\`;
    }
  }

  function navigateReport(direction) {
    if (direction === 'prev' && currentReportIndex > 0) {
      currentReportIndex--;
      const newId = allReports[currentReportIndex].id;
      history.pushState({}, '', \\\`/report/\\\${newId}\\\`);
      loadReport(newId);
    } else if (direction === 'next' && currentReportIndex < allReports.length - 1) {
      currentReportIndex++;
      const newId = allReports[currentReportIndex].id;
      history.pushState({}, '', \\\`/report/\\\${newId}\\\`);
      loadReport(newId);
    }
  }

  async function loadReport(id) {
    const res = await fetch(\\\`\\\${API}/reports/\\\${id}\\\`);
    if (!res.ok) {
      document.getElementById('report-content').innerHTML = '<div class="empty-state"><div class="empty-state-icon">\u274C</div><div class="empty-state-title">\u62A5\u544A\u4E0D\u5B58\u5728</div></div>';
      return;
    }
    currentReport = await res.json();
    const currentId = parseInt(id);

    // Find current index
    currentReportIndex = allReports.findIndex(r => r.id === currentId);
    if (currentReportIndex === -1) currentReportIndex = 0;

    document.getElementById('report-title').textContent = \\\`\u{1F4C4} \\\${currentReport.source_id} - \\\${currentReport.date}\\\`;
    document.getElementById('report-meta').textContent = \\\`\u751F\u6210\u4E8E \\\${new Date(currentReport.created_at).toLocaleString('zh-CN')}\\\`;
    document.getElementById('breadcrumb').innerHTML = \\\`
      <a href="/">\u6982\u89C8</a>
      <span>/</span>
      <span>\u62A5\u544A</span>
      <span>/</span>
      <span>\\\${currentReport.date}</span>
    \\\`;

    updatePaginationControls();

    const repos = currentReport.repos || [];
    bookmarkedRepos = new Set();
    repoAnnotations = {};

    // Check bookmarked repos
    for (const repo of repos) {
      const check = await fetch(\\\`\\\${API}/bookmarks/check?report_id=\\\${currentId}&repo_name=\\\${encodeURIComponent(repo.name)}\\\`).then(r => r.json());
      if (check.bookmarked) bookmarkedRepos.add(repo.name);
    }

    // Load annotations for all repos
    const allAnnotations = await fetch(\\\`\\\${API}/annotations?report_id=\\\${currentId}\\\`).then(r => r.json());
    for (const ann of allAnnotations) {
      if (ann.repo_name) {
        if (!repoAnnotations[ann.repo_name]) repoAnnotations[ann.repo_name] = [];
        repoAnnotations[ann.repo_name].push(ann);
      }
    }

    // Build repos tab
    let reposHtml = '<div id="repos-tab" class="tab-content active"><div class="repo-grid">';
    for (let i = 0; i < repos.length; i++) {
      const r = repos[i];
      const isBookmarked = bookmarkedRepos.has(r.name);
      const annotations = repoAnnotations[r.name] || [];
      const lang = r.lang || (currentReport.gh_data && currentReport.gh_data[r.name]?.lang) || '';
      
      reposHtml += \\\`
        <div class="repo-card" id="repo-\\\${i}">
          <div class="repo-card-header">
            <div class="repo-card-rank">\\\${r.rank || i + 1}</div>
            <div class="repo-card-title">
              <div class="repo-card-name">
                <a href="\\\${r.gh_url || '#'}" target="_blank">\\\${r.name}</a>
              </div>
              <div class="repo-card-meta">
                \\\${lang ? \\\`<span class="tag">\\\${lang}</span>\\\` : ''}
              </div>
            </div>
          </div>
          <div class="repo-card-desc">\\\${(r.desc || '').substring(0, 200)}\\\${(r.desc || '').length > 200 ? '...' : ''}</div>
          <div class="repo-card-footer">
            <div class="repo-card-stats">
              <span>\u2B50 \\\${r.stars || 0}</span>
              <span>\u{1F374} \\\${r.forks || 0}</span>
            </div>
            <div class="repo-card-actions">
              <button class="btn btn-ghost btn-bookmark \\\${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('\\\${r.name.replace(/'/g, "\\\\\\\\'")}', \\\${i})" title="\u6536\u85CF">
                \\\${isBookmarked ? '\u2605' : '\u2606'}
              </button>
              <button class="btn btn-ghost" onclick="openAnnotation('\\\${r.name.replace(/'/g, "\\\\\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD}</button>
            </div>
          </div>
          \\\${annotations.length > 0 ? \\\`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleComments(\\\${i})">\u{1F4AC} \\\${annotations.length} \u6761\u8BC4\u8BBA</button>
            <div class="comments-list" id="comments-\\\${i}" style="display:none;">
              \\\${annotations.map(a => \\\`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">\\\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(\\\${a.id}, \\\${i})">\u{1F5D1}</button>
                  </div>
                  <div class="comment-content">\\\${a.content}</div>
                </div>
              \\\`).join('')}
            </div>
          </div>
          \\\` : ''}
        </div>
      \\\`;
    }
    reposHtml += '</div></div>';

    // Report content tab - AI summary (parsed from report_md, each repo as a card)
    reposHtml += \\\`
      <div id="report-tab" class="tab-content">
        <div class="card" style="margin-bottom:20px;">
          <div class="card-header">
            <h2 class="card-title">\u{1F4CB} AI \u603B\u7ED3</h2>
            <button class="btn btn-ghost" onclick="openAnnotation(null)">+ \u6DFB\u52A0\u7B14\u8BB0</button>
          </div>
        </div>
        <div class="repo-grid">
    \\\`;

    // Parse report_md to extract each repo's AI summary
    const reportMd = currentReport.report_md || '';
    const repoBlocks = parseRepoBlocks(reportMd);

    for (let i = 0; i < repos.length; i++) {
      const r = repos[i];
      const isBookmarked = bookmarkedRepos.has(r.name);
      const annotations = repoAnnotations[r.name] || [];
      const lang = r.lang || (currentReport.gh_data && currentReport.gh_data[r.name]?.lang) || '';
      const aiSummary = repoBlocks[r.name] || '';

      reposHtml += \\\`
        <div class="repo-card ai-summary-card" id="ai-repo-\\\${i}">
          <div class="ai-card-header">
            <div class="repo-card-rank">\\\${r.rank || i + 1}</div>
            <div class="ai-card-title">
              <div class="repo-card-name">
                <a href="\\\${r.gh_url || '#'}" target="_blank">\\\${r.name}</a>
              </div>
              <div class="ai-card-meta">
                \\\${lang ? \\\`<span class="tag">\\\${lang}</span>\\\` : ''}
                <span>\u2B50 \\\${r.stars || 0}</span>
                <span>\u{1F374} \\\${r.forks || 0}</span>
              </div>
            </div>
            <div class="ai-card-actions">
              <button class="btn btn-ghost btn-bookmark \\\${isBookmarked ? 'active' : ''}" onclick="toggleAiBookmark('\\\${r.name.replace(/'/g, "\\\\\\\\'")}', \\\${i})" title="\u6536\u85CF">
                \\\${isBookmarked ? '\u2605' : '\u2606'}
              </button>
            </div>
          </div>
          \\\${aiSummary ? \\\`<div class="ai-summary-body">\\\${aiSummary}</div>\\\` : ''}
          <div class="ai-card-footer">
            <button class="btn btn-ghost" onclick="openAnnotation('\\\${r.name.replace(/'/g, "\\\\\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD} \u6DFB\u52A0\u8BC4\u8BBA</button>
          </div>
          \\\${annotations.length > 0 ? \\\`
          <div class="repo-card-comments">
            <button class="show-comments-btn" onclick="toggleAiComments(\\\${i})">\u{1F4AC} \\\${annotations.length} \u6761\u8BC4\u8BBA</button>
            <div class="comments-list" id="ai-comments-\\\${i}" style="display:none;">
              \\\${annotations.map(a => \\\`
                <div class="comment-item">
                  <div class="comment-header">
                    <span class="comment-time">\\\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAiAnnotation(\\\${a.id}, \\\${i})">\u{1F5D1}</button>
                  </div>
                  <div class="comment-content">\\\${a.content}</div>
                </div>
              \\\`).join('')}
            </div>
          </div>
          \\\` : ''}
        </div>
      \\\`;
    }
    reposHtml += '</div></div>';

    // All annotations tab
    const globalAnnotations = allAnnotations.filter(a => !a.repo_name);
    const annotatedRepos = Object.keys(repoAnnotations);
    reposHtml += \\\`
      <div id="annotations-tab" class="tab-content">
        \\\${globalAnnotations.length > 0 ? \\\`
        <div class="card" style="margin-bottom:16px;">
          <h3 class="card-title" style="margin-bottom:12px;">\u{1F4CC} \u62A5\u544A\u7B14\u8BB0</h3>
          \\\${globalAnnotations.map(a => \\\`
            <div class="annotation-item">
              <div class="annotation-header">
                <span class="annotation-meta">\\\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                <button class="btn btn-ghost" onclick="deleteAnnotation(\\\${a.id})">\u{1F5D1}</button>
              </div>
              <div class="annotation-content">\\\${a.content}</div>
            </div>
          \\\`).join('')}
        </div>
        \\\` : ''}
        \\\${annotatedRepos.map(repoName => {
          const anns = repoAnnotations[repoName];
          return \\\`
            <div class="card" style="margin-bottom:16px;">
              <h3 class="card-title" style="margin-bottom:12px;">
                <a href="\\\${repos.find(r => r.name === repoName)?.gh_url || '#'}" target="_blank" style="color:var(--accent-hover)">\\\${repoName}</a>
              </h3>
              \\\${anns.map(a => \\\`
                <div class="annotation-item">
                  <div class="annotation-header">
                    <span class="annotation-meta">\\\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                    <button class="btn btn-ghost" onclick="deleteAnnotation(\\\${a.id})">\u{1F5D1}</button>
                  </div>
                  <div class="annotation-content">\\\${a.content}</div>
                </div>
              \\\`).join('')}
            </div>
          \\\`;
        }).join('')}
        \\\${globalAnnotations.length === 0 && annotatedRepos.length === 0 ? \\\`
          <div class="empty-state">
            <div class="empty-state-icon">\u{1F4DD}</div>
            <div class="empty-state-title">\u6682\u65E0\u6807\u6CE8</div>
          </div>
        \\\` : ''}
      </div>
    \\\`;

    // Bookmarks tab - show bookmarked repos from this report
    const bookmarkedReposList = [];
    for (const repo of repos) {
      if (bookmarkedRepos.has(repo.name)) {
        const repoAnnotations = repoAnnotations[repo.name] || [];
        const lang = repo.lang || '';
        bookmarkedReposList.push({
          ...repo,
          lang,
          annotations: repoAnnotations
        });
      }
    }
    reposHtml += \\\`
      <div id="bookmarks-tab" class="tab-content">
        \\\${bookmarkedReposList.length > 0 ? \\\`
          <div class="repo-grid">
            \\\${bookmarkedReposList.map((r, i) => \\\`
              <div class="repo-card">
                <div class="repo-card-header">
                  <div class="repo-card-rank">\\\${r.rank || i + 1}</div>
                  <div class="repo-card-title">
                    <div class="repo-card-name">
                      <a href="\\\${r.gh_url || '#'}" target="_blank">\\\${r.name}</a>
                    </div>
                    <div class="repo-card-meta">
                      \\\${r.lang ? '<span class="tag">' + r.lang + '</span>' : ''}
                      <span>\u2B50 \\\${r.stars || 0}</span>
                      <span>\u{1F374} \\\${r.forks || 0}</span>
                    </div>
                  </div>
                </div>
                <div class="repo-card-footer">
                  <div class="repo-card-stats">
                    <span>\u{1F4AC} \\\${r.annotations.length} \u6761\u8BC4\u8BBA</span>
                  </div>
                  <div class="repo-card-actions">
                    <button class="btn btn-ghost btn-bookmark active" onclick="toggleBookmark('\\\${r.name.replace(/'/g, "\\\\\\\\'")}', \\\${i})" title="\u53D6\u6D88\u6536\u85CF">\u2605</button>
                    <button class="btn btn-ghost" onclick="openAnnotation('\\\${r.name.replace(/'/g, "\\\\\\\\'")}')" title="\u6DFB\u52A0\u8BC4\u8BBA">\u{1F4DD}</button>
                  </div>
                </div>
                \\\${r.annotations.length > 0 ? \\\`
                <div class="repo-card-comments">
                  <button class="show-comments-btn" onclick="toggleComments(\\\${i})">\u{1F4AC} \\\${r.annotations.length} \u6761\u8BC4\u8BBA</button>
                  <div class="comments-list" id="comments-\\\${i}" style="display:none;">
                    \\\${r.annotations.map(a => \\\`
                      <div class="comment-item">
                        <div class="comment-header">
                          <span class="comment-time">\\\${new Date(a.created_at).toLocaleString('zh-CN')}</span>
                          <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" onclick="deleteAnnotation(\\\${a.id})">\u{1F5D1}</button>
                        </div>
                        <div class="comment-content">\\\${a.content}</div>
                      </div>
                    \\\`).join('')}
                  </div>
                </div>
                \\\` : ''}
              </div>
            \\\`).join('')}
          </div>
        \\\` : \\\`
          <div class="empty-state">
            <div class="empty-state-icon">\u{1F516}</div>
            <div class="empty-state-title">\u6682\u65E0\u6536\u85CF</div>
            <p class="page-desc">\u5728 Repos \u6216 AI \u603B\u7ED3\u9875\u9762\u70B9\u51FB \u2606 \u6536\u85CF\u9879\u76EE</p>
          </div>
        \\\`}
      </div>
    \\\`;

    document.getElementById('report-content').innerHTML = reposHtml;
  }

  function renderMarkdown(md) {
    return md
      .replace(/\\\\*\\\\*(.+?)\\\\*\\\\*/g, '<strong>$1</strong>')
      .replace(/\\\\[(.+?)\\\\]\\\\((.+?)\\\\)/g, '<a href="$2" target="_blank">$1</a>')
      .replace(/^#{1,6}\\\\s+(.+)$/gm, '<h3>$1</h3>')
      .replace(/^---$/gm, '<hr/>')
      .replace(/\\\\n\\\\n/g, '</p><p>')
      .replace(/\\\\n/g, '<br/>');
  }

  // Parse report_md to extract each repo's AI summary block
  function parseRepoBlocks(reportMd) {
    const blocks = {};
    if (!reportMd) return blocks;

    // Split by repo entries
    const repoRegex = /\\\\*\\\\*#(\\\\d+)\\\\s+([^\\\\n]+)\\\\*\\\\*\\\\s*\\\\n([\\\\s\\\\S]*?)(?=\\\\n\\\\*\\\\*#\\\\d+\\\\s+|$)/g;
    let match;
    while ((match = repoRegex.exec(reportMd)) !== null) {
      const repoName = match[2].trim();
      let content = match[3].trim();
      
      // Parse sections
      let sections = {};
      
      // Extract "\u4F60\u80FD\u505A\u4EC0\u4E48" section - match from \u{1F680} to next \u{1F4A1} or end
      const nengMatch = content.match(/\u{1F680}\\\\s+\\\\*\\\\*\u4F60\u80FD\u505A\u4EC0\u4E48\uFF1A\\\\*\\\\*([\\\\s\\\\S]*?)(?=\\\\n\\\\s*\u{1F4A1}|$)/);
      if (nengMatch) {
        sections.neng = nengMatch[1].replace(/\\\\n/g, ' ').trim();
      }
      
      // Extract "\u673A\u4F1A" section - match from \u{1F4A1} to next \u{1F680} or end
      const jiMatch = content.match(/\u{1F4A1}\\\\s+\\\\*\\\\*\u673A\u4F1A\uFF1A\\\\*\\\\*([\\\\s\\\\S]*?)(?=\\\\n\\\\s*\u{1F680}|$)/);
      if (jiMatch) {
        sections.ji = jiMatch[1].replace(/\\\\n/g, ' ').trim();
      }
      
      // Extract description - first line with stats
      const lines = content.split('\\\\n').filter(l => l.trim());
      let descLines = [];
      for (let line of lines) {
        // Stop if we hit the "\u{1F680} \u4F60\u80FD\u505A\u4EC0\u4E48" or "\u{1F4A1} \u673A\u4F1A" sections
        if (line.includes('\u{1F680}') && line.includes('**\u4F60\u80FD\u505A\u4EC0\u4E48')) break;
        if (line.includes('\u{1F4A1}') && line.includes('**\u673A\u4F1A')) break;
        // Skip if empty or just symbols
        if (!line.trim() || line.trim() === '---') continue;
        // Clean the line
        let cleaned = line
          .replace(/\\\\*\\\\*/g, '')
          .replace(/\u2B50\\\\s*([\\\\d.]+[km]?)/g, '\u2B50 $1')
          .replace(/\u{1F374}\\\\s*([\\\\d.]+[km]?)/g, '\u{1F374} $1')
          .replace(/\u{1F441}\\\\s*([\\\\d.]+[km]?)/g, '\u{1F441} $1')
          .replace(/\u{1F517}\\\\s+(https?:\\\\S+)/g, '')
          .trim();
        if (cleaned) descLines.push(cleaned);
      }
      if (descLines.length > 0) sections.desc = descLines.join(' \xB7 ');
      
      // Build structured HTML
      let html = '';
      
      if (sections.desc) {
        html += \\\`<div class="ai-section"><div class="ai-section-title">\u{1F4D6} \u7B80\u4ECB</div><div class="ai-section-content">\\\${sections.desc}</div></div>\\\`;
      }
      if (sections.neng) {
        html += \\\`<div class="ai-section"><div class="ai-section-title">\u{1F680} \u4F60\u80FD\u505A\u4EC0\u4E48</div><div class="ai-section-content">\\\${sections.neng}</div></div>\\\`;
      }
      if (sections.ji) {
        html += \\\`<div class="ai-section ai-section-opportunity"><div class="ai-section-title">\u{1F4A1} \u5546\u4E1A\u673A\u4F1A</div><div class="ai-section-content">\\\${sections.ji}</div></div>\\\`;
      }
      
      blocks[repoName] = html;
    }
    return blocks;
  }

  function toggleComments(index) {
    const el = document.getElementById(\\\`comments-\\\${index}\\\`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
  }

  async function toggleBookmark(repoName, index) {
    const btn = document.querySelector(\\\`#repo-\\\${index} .btn-bookmark\\\`);
    const isBookmarked = bookmarkedRepos.has(repoName);
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    if (isBookmarked) {
      await fetch(\\\`\\\${API}/bookmarks\\\`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.delete(repoName);
      btn.classList.remove('active');
      btn.textContent = '\u2606';
    } else {
      await fetch(\\\`\\\${API}/bookmarks\\\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.add(repoName);
      btn.classList.add('active');
      btn.textContent = '\u2605';
    }
  }

  // AI summary tab functions
  function toggleAiComments(index) {
    const el = document.getElementById(\\\`ai-comments-\\\${index}\\\`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
  }

  async function toggleAiBookmark(repoName, index) {
    const btn = document.querySelector(\\\`#ai-repo-\\\${index} .btn-bookmark\\\`);
    const isBookmarked = bookmarkedRepos.has(repoName);
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    if (isBookmarked) {
      await fetch(\\\`\\\${API}/bookmarks\\\`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.delete(repoName);
      btn.classList.remove('active');
      btn.textContent = '\u2606';
    } else {
      await fetch(\\\`\\\${API}/bookmarks\\\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_id: currentId, repo_name: repoName })
      });
      bookmarkedRepos.add(repoName);
      btn.classList.add('active');
      btn.textContent = '\u2605';
    }
  }

  async function deleteAiAnnotation(id, index) {
    if (!confirm('\u786E\u5B9A\u5220\u9664\u8FD9\u6761\u8BC4\u8BBA\uFF1F')) return;
    await fetch(\\\`\\\${API}/annotations/\\\${id}\\\`, { method: 'DELETE' });
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);
    loadReport(currentId);
  }

  function openAnnotation(repoName) {
    document.getElementById('annotation-repo').value = repoName || '';
    document.getElementById('annotation-modal-title').textContent = repoName ? \\\`\u{1F4DD} \u6807\u6CE8 \\\${repoName}\\\` : '\u{1F4DD} \u6DFB\u52A0\u7B14\u8BB0';
    document.getElementById('annotation-content').value = '';
    document.getElementById('annotation-modal').style.display = 'flex';
  }

  function closeAnnotationModal() {
    document.getElementById('annotation-modal').style.display = 'none';
  }

  async function saveAnnotation() {
    const repoName = document.getElementById('annotation-repo').value || null;
    const content = document.getElementById('annotation-content').value.trim();
    if (!content) return;
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);

    await fetch(\\\`\\\${API}/annotations\\\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: currentId, repo_name: repoName, content })
    });

    closeAnnotationModal();
    loadReport(currentId);
  }

  async function deleteAnnotation(id) {
    if (!confirm('\u786E\u5B9A\u5220\u9664\u8FD9\u6761\u6807\u6CE8\uFF1F')) return;
    await fetch(\\\`\\\${API}/annotations/\\\${id}\\\`, { method: 'DELETE' });
    const currentId = parseInt(window.location.pathname.split('/report/')[1]);
    loadReport(currentId);
  }

  // Handle browser back/forward
  window.addEventListener('popstate', () => {
    const newId = window.location.pathname.split('/report/')[1];
    loadReport(newId);
  });

  // Initialize
  (async () => {
    await loadAllReports();
    await loadReport(reportId);
  })();

  // Expose functions to global scope for onclick handlers in dynamically generated HTML
  window.toggleBookmark = toggleBookmark;
  window.toggleAiBookmark = toggleAiBookmark;
  window.toggleComments = toggleComments;
  window.toggleAiComments = toggleAiComments;
  window.deleteAnnotation = deleteAnnotation;
  window.deleteAiAnnotation = deleteAiAnnotation;
  window.openAnnotation = openAnnotation;
  window.closeAnnotationModal = closeAnnotationModal;
  window.saveAnnotation = saveAnnotation;
  window.navigateReport = navigateReport;
<\/script>`])), renderComponent($$result, "Layout", $$Layout, { "title": "\u62A5\u544A - DataHub", "data-astro-cid-mzfl6kou": true }, { "default": async ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="breadcrumb" id="breadcrumb" data-astro-cid-mzfl6kou> <a href="/" data-astro-cid-mzfl6kou>概览</a> <span data-astro-cid-mzfl6kou>/</span> <span data-astro-cid-mzfl6kou>报告</span> </div>  <div class="pagination-bar" id="pagination-bar" data-astro-cid-mzfl6kou> <button class="btn btn-ghost" id="btn-prev" onclick="navigateReport('prev')" data-astro-cid-mzfl6kou>← 前一天</button> <div class="pagination-info" data-astro-cid-mzfl6kou> <span class="pagination-date" id="pagination-date" data-astro-cid-mzfl6kou>加载中...</span> <span class="pagination-indicator" id="pagination-indicator" data-astro-cid-mzfl6kou></span> </div> <button class="btn btn-ghost" id="btn-next" onclick="navigateReport('next')" data-astro-cid-mzfl6kou>后一天 →</button> </div> <div class="page-header" data-astro-cid-mzfl6kou> <h1 class="page-title" id="report-title" data-astro-cid-mzfl6kou>📄 报告加载中...</h1> <p class="page-desc" id="report-meta" data-astro-cid-mzfl6kou></p> </div> <div class="tabs" data-astro-cid-mzfl6kou> <button class="tab active" data-tab="repos" data-astro-cid-mzfl6kou>📊 Repos</button> <button class="tab" data-tab="report" data-astro-cid-mzfl6kou>📋 AI 总结</button> <button class="tab" data-tab="bookmarks" data-astro-cid-mzfl6kou>🔖 收藏</button> <button class="tab" data-tab="annotations" data-astro-cid-mzfl6kou>📝 全部标注</button> </div> <div id="report-content" data-astro-cid-mzfl6kou> <div class="loading" data-astro-cid-mzfl6kou><div class="spinner" data-astro-cid-mzfl6kou></div>加载中...</div> </div>  <div id="annotation-modal" class="modal-overlay" style="display:none;" data-astro-cid-mzfl6kou> <div class="modal" data-astro-cid-mzfl6kou> <div class="modal-header" data-astro-cid-mzfl6kou> <h3 class="modal-title" id="annotation-modal-title" data-astro-cid-mzfl6kou>📝 添加标注</h3> <button class="btn btn-ghost" onclick="closeAnnotationModal()" data-astro-cid-mzfl6kou>✕</button> </div> <div class="modal-body" data-astro-cid-mzfl6kou> <input type="hidden" id="annotation-repo" data-astro-cid-mzfl6kou> <textarea id="annotation-content" placeholder="写下你的笔记..." data-astro-cid-mzfl6kou></textarea> </div> <div class="modal-footer" data-astro-cid-mzfl6kou> <button class="btn btn-ghost" onclick="closeAnnotationModal()" data-astro-cid-mzfl6kou>取消</button> <button class="btn btn-primary" onclick="saveAnnotation()" data-astro-cid-mzfl6kou>保存</button> </div> </div> </div> ` }));
}, "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro", void 0);

const $$file = "/root/.openclaw/workspace/personal-dashboard/frontend/src/pages/report/[id].astro";
const $$url = "/report/[id]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$id,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
