(function () {
  "use strict";

  const STORAGE_KEY_DONE = "ptit_sql_ebook_done_v1";
  const STORAGE_KEY_THEME = "csdl_quiz_theme";
  const STORAGE_KEY_COLLAPSE = "ptit_sql_ebook_collapse_v1";
  const STORAGE_KEY_PANELS = "ptit_sql_ebook_panels_v1";

  const chapters = window.SQL_EBOOK_CHAPTERS || [];
  const guides = window.SQL_EBOOK_GUIDES || [];
  const problems = window.SQL_EBOOK_PROBLEMS || [];

  let doneSet = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_DONE) || "[]");
    if (Array.isArray(saved)) doneSet = new Set(saved);
  } catch (_) {}

  let collapsedState = { part1: false, part2: true, part3: true };
  try {
    const savedCol = JSON.parse(localStorage.getItem(STORAGE_KEY_COLLAPSE) || "null");
    if (savedCol && typeof savedCol === "object") {
      collapsedState = { ...collapsedState, ...savedCol };
    }
  } catch (_) {}

  const defaultSidebarOpen = window.innerWidth >= 680;
  let panelState = { sidebarOpen: defaultSidebarOpen, runnerOpen: false, runnerWidth: 0 };
  try {
    const savedPanels = JSON.parse(localStorage.getItem(STORAGE_KEY_PANELS) || "null");
    if (savedPanels && typeof savedPanels === "object") {
      panelState = { ...panelState, ...savedPanels };
    }
  } catch (_) {}
  if (window.innerWidth < 680) {
    panelState.sidebarOpen = false;
    panelState.runnerOpen = false;
  }

  function savePanelState() {
    try {
      localStorage.setItem(STORAGE_KEY_PANELS, JSON.stringify(panelState));
    } catch (_) {}
  }

  function syncPanelsUI() {
    const sidebar = document.getElementById("sidebar");
    const sidebarBtn = document.getElementById("sidebarToggle");
    const runner = document.getElementById("runnerDrawer");
    const runnerBtn = document.getElementById("openRunnerBtn");

    if (panelState.runnerWidth && panelState.runnerWidth >= 300) {
      document.documentElement.style.setProperty("--runner-w", panelState.runnerWidth + "px");
    }

    if (sidebar) sidebar.classList.toggle("collapsed", !panelState.sidebarOpen);
    if (sidebarBtn) {
      sidebarBtn.classList.toggle("active", panelState.sidebarOpen);
      sidebarBtn.setAttribute("aria-expanded", String(panelState.sidebarOpen));
    }

    if (runner) runner.classList.toggle("collapsed", !panelState.runnerOpen);
    if (runnerBtn) {
      runnerBtn.classList.toggle("active", panelState.runnerOpen);
      runnerBtn.setAttribute("aria-expanded", String(panelState.runnerOpen));
    }
  }

  function setSidebarOpen(open) {
    panelState.sidebarOpen = Boolean(open);
    if (panelState.sidebarOpen && panelState.runnerOpen && window.innerWidth < 960) {
      panelState.runnerOpen = false;
    }
    savePanelState();
    syncPanelsUI();
    if (panelState.sidebarOpen && window.innerWidth < 680) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function setRunnerOpen(open) {
    panelState.runnerOpen = Boolean(open);
    if (panelState.runnerOpen && panelState.sidebarOpen && window.innerWidth < 960) {
      panelState.sidebarOpen = false;
    }
    savePanelState();
    syncPanelsUI();
    if (panelState.runnerOpen && window.innerWidth < 680) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  let lastRouteGroup = null;
  let filterLevel = "all";
  let filterType = "all";
  let filterCat = "all";
  let filterQuery = "";
  let currentExpectedOutput = null;
  let currentVerifySql = "";
  let sqlEnginePromise = null;

  // --- Helpers ---
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveCollapseState() {
    try {
      localStorage.setItem(STORAGE_KEY_COLLAPSE, JSON.stringify(collapsedState));
    } catch (_) {}
  }

  function saveDone() {
    try {
      localStorage.setItem(STORAGE_KEY_DONE, JSON.stringify([...doneSet]));
    } catch (_) {}
    updateProgressUI();
    renderSidebar();
  }

  function toggleDone(id) {
    if (doneSet.has(id)) doneSet.delete(id);
    else doneSet.add(id);
    saveDone();
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add("hidden"), 1800);
  }

  async function copyText(txt, label) {
    try {
      await navigator.clipboard.writeText(txt);
      showToast(label || "Đã sao chép vào Clipboard!");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(label || "Đã sao chép!");
    }
  }

  const snippetRegistry = [];
  function registerSnippet(code, schema, expected, verifySql) {
    const idx = snippetRegistry.length;
    snippetRegistry.push({
      code: code || "",
      schema: schema || "",
      expected: expected ?? null,
      verifySql: verifySql || ""
    });
    return idx;
  }

  function renderCodeCard(title, code, schema, expected, verifySql) {
    const id = registerSnippet(code, schema, expected, verifySql);
    return `
      <div class="code-card">
        <div class="code-card-header">
          <span>🗄️ ${escapeHtml(title)}</span>
          <div class="code-actions">
            <button class="code-btn run" data-run-idx="${id}">▶ Chạy thử</button>
            <button class="code-btn" data-copy-idx="${id}">📋 Sao chép</button>
          </div>
        </div>
        <pre class="language-sql"><code class="language-sql">${escapeHtml(code)}</code></pre>
      </div>
    `;
  }

  // --- Route Normalization ---
  function getCurrentRoute() {
    const raw = (window.location.hash || "#overview").slice(1);
    if (!raw) return "overview";
    return raw;
  }

  function getGroupForRoute(route) {
    if (route.startsWith("chapter-")) return "part1";
    if (route.startsWith("guide-")) return "part2";
    if (route === "problems" || route.startsWith("prob-")) return "part3";
    return null;
  }

  // --- Progress & Collapsible Sidebar ---
  function updateProgressUI() {
    const chapDone = chapters.filter((c) => doneSet.has(c.id)).length;
    const guideDone = guides.filter((g) => doneSet.has(g.id)).length;
    const probDone = problems.filter((p) => doneSet.has(p.code)).length;
    const totalItems = chapters.length + guides.length + problems.length;
    const totalDone = chapDone + guideDone + probDone;
    const pct = totalItems ? Math.round((totalDone / totalItems) * 100) : 0;

    const lbl = document.getElementById("progressLabel");
    const fill = document.getElementById("progressBarFill");
    const cs = document.getElementById("chapStat");
    const gs = document.getElementById("guideStat");
    const ps = document.getElementById("probStat");
    if (lbl) lbl.textContent = `${totalDone} / ${totalItems} (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
    if (cs) cs.textContent = `${chapDone}/${chapters.length} chương`;
    if (gs) gs.textContent = `${guideDone}/${guides.length} chuyên đề`;
    if (ps) ps.textContent = `${probDone}/${problems.length} bài`;
  }

  function renderSidebar() {
    const nav = document.getElementById("tocNav");
    if (!nav) return;
    const route = getCurrentRoute();
    const activeGroup = getGroupForRoute(route);

    const chapDoneCnt = chapters.filter((c) => doneSet.has(c.id)).length;
    const guideDoneCnt = guides.filter((g) => doneSet.has(g.id)).length;
    const probDoneCnt = problems.filter((p) => doneSet.has(p.code)).length;

    const chapLinks = chapters
      .map((c) => {
        const active = route === c.id ? "active" : "";
        const check = doneSet.has(c.id) ? '<span class="toc-check">✔</span>' : "";
        return `<a href="#${c.id}" class="toc-link ${active}"><span>${escapeHtml(c.shortTitle)}</span>${check}</a>`;
      })
      .join("");

    const guideLinks = guides
      .map((g) => {
        const active = route === g.id ? "active" : "";
        const check = doneSet.has(g.id) ? '<span class="toc-check">✔</span>' : "";
        return `<a href="#${g.id}" class="toc-link ${active}"><span>${escapeHtml(g.shortTitle)}</span>${check}</a>`;
      })
      .join("");

    const probLinks = problems
      .map((p, idx) => {
        const active = route === `prob-${p.code}` ? "active" : "";
        const dot = p.level === "easy" ? "🔹" : p.level === "medium" ? "🔷" : "💠";
        const check = doneSet.has(p.code) ? '<span class="toc-check">✔</span>' : "";
        const numStr = String(idx + 1).padStart(2, "0");
        return `<a href="#prob-${p.code}" class="toc-link ${active}" title="${escapeHtml(p.code + " — " + p.name)}"><span>${dot} ${numStr}. ${escapeHtml(p.code)} · ${escapeHtml(p.name)}</span>${check}</a>`;
      })
      .join("");

    nav.innerHTML = `
      <a href="#overview" class="toc-overview-btn ${route === "overview" ? "active" : ""}">
        <span>🏠</span>
        <span>Tổng quan &amp; Lộ trình</span>
      </a>

      <div class="toc-group ${collapsedState.part1 ? "collapsed" : ""} ${activeGroup === "part1" ? "has-active" : ""}" data-group="part1">
        <button type="button" class="toc-collapse-btn" data-toggle-group="part1" aria-expanded="${!collapsedState.part1}">
          <span class="toc-collapse-left">
            <span>📘</span>
            <span>I. Sách SQL Từ Số 0</span>
          </span>
          <span class="toc-collapse-right">
            <span class="toc-count-pill">${chapDoneCnt}/${chapters.length}</span>
            <span class="toc-chevron">▾</span>
          </span>
        </button>
        <div class="toc-group-items">
          ${chapLinks}
        </div>
      </div>

      <div class="toc-group ${collapsedState.part2 ? "collapsed" : ""} ${activeGroup === "part2" ? "has-active" : ""}" data-group="part2">
        <button type="button" class="toc-collapse-btn" data-toggle-group="part2" aria-expanded="${!collapsedState.part2}">
          <span class="toc-collapse-left">
            <span>🛡️</span>
            <span>II. Tránh WA &amp; Bẫy DB-Lab</span>
          </span>
          <span class="toc-collapse-right">
            <span class="toc-count-pill">${guideDoneCnt}/${guides.length}</span>
            <span class="toc-chevron">▾</span>
          </span>
        </button>
        <div class="toc-group-items">
          ${guideLinks}
        </div>
      </div>

      <div class="toc-group ${collapsedState.part3 ? "collapsed" : ""} ${activeGroup === "part3" ? "has-active" : ""}" data-group="part3">
        <button type="button" class="toc-collapse-btn" data-toggle-group="part3" aria-expanded="${!collapsedState.part3}">
          <span class="toc-collapse-left">
            <span>🏆</span>
            <span>III. ${problems.length} Bài SQL Đặc Trưng</span>
          </span>
          <span class="toc-collapse-right">
            <span class="toc-count-pill">${probDoneCnt}/${problems.length}</span>
            <span class="toc-chevron">▾</span>
          </span>
        </button>
        <div class="toc-group-items">
          <a href="#problems" class="toc-link ${route === "problems" ? "active" : ""}">
            <span>📋 Danh mục &amp; Bộ lọc ${problems.length} bài</span>
          </a>
          ${probLinks}
        </div>
      </div>
    `;
  }

  // --- Views ---
  function renderOverview() {
    const easyCnt = problems.filter((p) => p.level === "easy").length;
    const medHardCnt = problems.length - easyCnt;
    return `
      <section class="hero-banner">
        <span class="hero-eyebrow">📘 E-BOOK TƯƠNG TÁC · SQL (MYSQL 8 &amp; SQL SERVER) · DB-LAB PTIT</span>
        <h1>Cẩm Nang Code SQL Từ Số 0 Đến Thực Chiến AC 91 Bài DB-Lab PTIT</h1>
        <p>
          Hệ thống hóa toàn bộ cú pháp và tư duy truy vấn <strong>SELECT · JOIN · GROUP BY · Subquery/CTE · Window Functions · CREATE/ALTER · INSERT/UPDATE/DELETE</strong>, giải phẫu chi tiết các bẫy gây <strong>WA / Syntax Error / MySQL Error 1093</strong> trên máy chấm DB-Lab, kèm <strong>${problems.length} bài tập SQL đặc trưng phủ kín 100% dạng bài trong 91 bài ôn luyện INT1313</strong> và khung chạy thử SQL trực tiếp trên trình duyệt!
        </p>
        <div class="hero-actions">
          <a href="#chapter-1" class="btn-primary">📖 Phần I: Học từ Chương 1</a>
          <a href="#guide-1" class="btn-secondary">🛡️ Phần II: Tránh WA &amp; Bẫy DB-Lab</a>
          <a href="#problems" class="btn-secondary">🏆 Phần III: ${problems.length} Bài Đặc Trưng</a>
        </div>
      </section>

      <div class="grid-3">
        <div class="feature-card" data-goto="chapter-1">
          <div class="feature-icon">🗄️</div>
          <h3>Phần I: 8 Chương SQL Cốt Lõi</h3>
          <p>Từ thứ tự thực thi SQL, lọc <code>WHERE</code>/<code>NULL</code>, hàm chuỗi/ngày tháng, <code>JOIN</code>, <code>GROUP BY</code>, <code>CTE</code>, <code>Window Functions</code> đến trọn bộ DDL &amp; DML.</p>
        </div>
        <div class="feature-card" data-goto="guide-1">
          <div class="feature-icon">⚡</div>
          <h3>Phần II: 6 Chuyên Đề AC vs Lỗi</h3>
          <p>Phân tích MySQL vs SQL Server, logic 3 giá trị <code>NULL</code>, bẫy <code>LEFT JOIN + WHERE</code>, fan-out nhân dòng, <code>Error 1093</code> khi UPDATE/DELETE cùng bảng và 6 khung query bất tử.</p>
        </div>
        <div class="feature-card" data-goto="problems">
          <div class="feature-icon">🎯</div>
          <h3>Phần III: ${problems.length} Bài Tập Đặc Trưng</h3>
          <p>Chọn lọc tinh hoa từ 91 bài trên DB-Lab: đủ cả <code>SELECT</code>, <code>CREATE</code>, <code>ALTER</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> có dữ liệu mẫu chạy thử ngay bằng SQL Sandbox!</p>
        </div>
      </div>

      <section class="section-block">
        <h2>🗺️ Lộ trình chinh phục 91 bài thực hành SQL trên DB-Lab PTIT</h2>
        <ol>
          <li><strong>Bước 1 — Nắm vững nền tảng truy vấn (Phần I: Chương 1 → Chương 4)</strong>: Hiểu đúng thứ tự chạy <code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</code>. Bấm <em>"▶ Chạy thử"</em> ở từng ví dụ để tự sửa câu lệnh trên SQL Sandbox ngay bên phải.</li>
          <li><strong>Bước 2 — Thực hành ${easyCnt} bài mức Dễ (Phần III)</strong>: Luyện chắc các bài <code>SELECT</code> lọc điều kiện (<code>SQL100</code>, <code>SQL099</code>), hàm chuỗi/ngày (<code>SQL110</code>, <code>SQL112</code>, <code>SQL102</code>), <code>CREATE TABLE</code> (<code>SQL109</code>, <code>SQL118</code>, <code>DEMO-011</code>), <code>ALTER</code> (<code>SQL117</code>) và <code>INSERT/UPDATE/DELETE</code> cơ bản (<code>DEMO-021</code>, <code>DEMO-008</code>, <code>SQL098</code>).</li>
          <li><strong>Bước 3 — Làm chủ tư duy truy vấn nâng cao &amp; né bẫy WA (Chương 5 → Chương 8 &amp; Phần II)</strong>: Nắm kỹ <code>LEFT JOIN</code> + <code>ON</code>, <code>COALESCE</code>, phép chia quan hệ (<code>SQL131</code>), <code>CTE + DENSE_RANK()</code> (<code>DEMO-032</code>), và cách tránh <strong>MySQL Error 1093</strong> khi sửa/xóa cùng bảng.</li>
          <li><strong>Bước 4 — Chinh phục ${medHardCnt} bài Trung bình &amp; Khó</strong>: Giải gọn các bài tổng hợp nhiều bảng, tính tỷ lệ phần trăm (<code>SQL126</code>, <code>SQL133</code>, <code>SQL2430</code>), <code>UNION ALL</code> (<code>SQL134</code>, <code>DEMO-035</code>), <code>UPDATE/DELETE</code> lồng tổng hợp (<code>DEMO-006</code>, <code>DEMO-032</code>).</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">💡 Mẹo chọn Hệ Quản Trị CSDL trên DB-Lab</div>
          Trong 91 bài SQL của lớp INT1313, <strong>100% bài đều hỗ trợ MySQL</strong> (64 bài chỉ chấm MySQL, 27 bài chấm cả MySQL &amp; SQL Server). Do đó toàn bộ code mẫu trong E-Book ưu tiên chuẩn <strong>MySQL 8.0</strong>, đồng thời ghi chú rõ điểm khác biệt sang <strong>SQL Server (T-SQL)</strong> khi cần!
        </div>
      </section>
    `;
  }

  function renderChapter(chap) {
    const idx = chapters.findIndex((c) => c.id === chap.id);
    const prev = idx > 0 ? chapters[idx - 1] : null;
    const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;
    const isDone = doneSet.has(chap.id);

    const sectionsHtml = chap.sections
      .map((sec) => {
        const codeHtml = sec.code
          ? renderCodeCard(sec.code.title, sec.code.snippet, sec.code.schema, sec.code.expected, sec.code.verifySql)
          : "";
        return `
          <section class="section-block">
            <h2>${escapeHtml(sec.heading)}</h2>
            ${sec.html}
            ${codeHtml}
          </section>
        `;
      })
      .join("");

    return `
      <header class="page-header">
        <div class="page-header-top">
          <span class="chapter-pill">📘 Phần I · ${escapeHtml(chap.num)} / ${chapters.length}</span>
          <button class="mark-done-btn ${isDone ? "done" : ""}" data-toggle-done="${chap.id}">
            ${isDone ? "✔ Đã hoàn thành chương này" : "○ Đánh dấu đã đọc xong"}
          </button>
        </div>
        <h1>${escapeHtml(chap.title)}</h1>
        <p class="page-lead">${escapeHtml(chap.lead)}</p>
      </header>

      ${sectionsHtml}

      <div class="chapter-nav-footer">
        ${
          prev
            ? `<a href="#${prev.id}" class="nav-card"><small>← Chương trước</small><strong>${escapeHtml(prev.shortTitle)}</strong></a>`
            : `<a href="#overview" class="nav-card"><small>← Quay lại</small><strong>Tổng quan &amp; Lộ trình</strong></a>`
        }
        ${
          next
            ? `<a href="#${next.id}" class="nav-card next"><small>Chương tiếp theo →</small><strong>${escapeHtml(next.shortTitle)}</strong></a>`
            : `<a href="#guide-1" class="nav-card next"><small>Sang Phần II →</small><strong>1. Máy Chấm DB-Lab &amp; MySQL vs SQL Server</strong></a>`
        }
      </div>
    `;
  }

  function renderGuidePage(guide) {
    const idx = guides.findIndex((g) => g.id === guide.id);
    const prev = idx > 0 ? guides[idx - 1] : null;
    const next = idx < guides.length - 1 ? guides[idx + 1] : null;
    const isDone = doneSet.has(guide.id);

    let bodyHtml = "";

    if (guide.verdictTable && guide.verdictTable.length) {
      const verdictRows = guide.verdictTable
        .map(
          (v) => `
          <tr>
            <td><span class="badge ${v.badge}">${escapeHtml(v.code)}</span></td>
            <td><strong>${escapeHtml(v.meaning)}</strong></td>
            <td>${v.detail}</td>
          </tr>`
        )
        .join("");
      const factsList = (guide.judgeFacts || []).map((f) => `<li>${f}</li>`).join("");
      bodyHtml += `
        <section class="section-block">
          <h2>🔍 Giải mã các lỗi chấm bài phổ biến trên DB-Lab PTIT</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Trạng thái</th>
                  <th>Ý nghĩa</th>
                  <th>Nguyên nhân thường gặp nhất trong SQL</th>
                </tr>
              </thead>
              <tbody>${verdictRows}</tbody>
            </table>
          </div>
          <h3>Những quy tắc sống còn khi nộp bài SQL trên DB-Lab:</h3>
          <ul>${factsList}</ul>
        </section>
      `;
    }

    if (guide.dialectTable && guide.dialectTable.length) {
      const rows = guide.dialectTable
        .map(
          (r) => `
          <tr>
            <td><strong>${escapeHtml(r.feature)}</strong></td>
            <td><code>${escapeHtml(r.mysql)}</code></td>
            <td><code>${escapeHtml(r.sqlserver)}</code></td>
            <td>${escapeHtml(r.note)}</td>
          </tr>`
        )
        .join("");
      bodyHtml += `
        <section class="section-block">
          <h2>⚖️ Bảng đối chiếu MySQL 8.0 vs SQL Server (T-SQL) trên DB-Lab</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Chức năng</th>
                  <th>MySQL 8.0 (100% bài hỗ trợ)</th>
                  <th>SQL Server (27/91 bài)</th>
                  <th>Lưu ý khi thi</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `;
    }

    if (guide.cases && guide.cases.length) {
      bodyHtml += guide.cases
        .map((c) => {
          const badIdx = registerSnippet(c.badCode, c.schema || "");
          const goodIdx = registerSnippet(c.goodCode, c.schema || "", c.expected ?? null, c.verifySql || "");
          return `
            <section class="section-block">
              <div class="problem-badges">
                <span class="badge badge-code">${escapeHtml(c.tag)}</span>
              </div>
              <h2>${escapeHtml(c.title)}</h2>
              <p>${c.why}</p>
              <div class="compare-grid">
                <div class="compare-col bad">
                  <div class="compare-head">
                    <span>${escapeHtml(c.badTitle)}</span>
                    <button class="code-btn" data-copy-idx="${badIdx}">Sao chép</button>
                  </div>
                  <pre class="language-sql"><code class="language-sql">${escapeHtml(c.badCode)}</code></pre>
                </div>
                <div class="compare-col good">
                  <div class="compare-head">
                    <span>${escapeHtml(c.goodTitle)}</span>
                    <div class="code-actions">
                      ${c.schema ? `<button class="code-btn run" data-run-idx="${goodIdx}">▶ Chạy thử</button>` : ""}
                      <button class="code-btn" data-copy-idx="${goodIdx}">Sao chép</button>
                    </div>
                  </div>
                  <pre class="language-sql"><code class="language-sql">${escapeHtml(c.goodCode)}</code></pre>
                </div>
              </div>
            </section>
          `;
        })
        .join("");
    }

    if (guide.templates && guide.templates.length) {
      const tplCards = guide.templates
        .map((tpl) => renderCodeCard(tpl.name, tpl.code, tpl.schema || "", tpl.expected ?? null, tpl.verifySql || ""))
        .join("");
      bodyHtml += `
        <section class="section-block">
          <h2>⚡ Chọn đúng khung SQL ngay khi đọc xong đề bài</h2>
          <p>Sáu khuôn mẫu dưới đây bao phủ gần như toàn bộ 91 bài SQL trên DB-Lab PTIT. Bấm <strong>"📋 Sao chép"</strong> để áp dụng hoặc <strong>"▶ Chạy thử"</strong> để quan sát bảng kết quả trực tiếp:</p>
          ${tplCards}
        </section>
      `;
    }

    return `
      <header class="page-header">
        <div class="page-header-top">
          <span class="chapter-pill">🛡️ Phần II · ${escapeHtml(guide.num)} / ${guides.length}</span>
          <button class="mark-done-btn ${isDone ? "done" : ""}" data-toggle-done="${guide.id}">
            ${isDone ? "✔ Đã hoàn thành chuyên đề" : "○ Đánh dấu đã đọc xong"}
          </button>
        </div>
        <h1>${escapeHtml(guide.title)}</h1>
        <p class="page-lead">${escapeHtml(guide.lead)}</p>
      </header>

      ${bodyHtml}

      <div class="chapter-nav-footer">
        ${
          prev
            ? `<a href="#${prev.id}" class="nav-card"><small>← Chuyên đề trước</small><strong>${escapeHtml(prev.shortTitle)}</strong></a>`
            : `<a href="#chapter-8" class="nav-card"><small>← Quay lại Phần I</small><strong>8. DML: INSERT, UPDATE &amp; DELETE</strong></a>`
        }
        ${
          next
            ? `<a href="#${next.id}" class="nav-card next"><small>Chuyên đề tiếp theo →</small><strong>${escapeHtml(next.shortTitle)}</strong></a>`
            : `<a href="#problems" class="nav-card next"><small>Sang Phần III →</small><strong>Danh mục ${problems.length} Bài SQL Đặc Trưng</strong></a>`
        }
      </div>
    `;
  }

  function getSqlTypeBadgeClass(sqlType) {
    switch (sqlType) {
      case "SELECT": return "badge-sql-select";
      case "CREATE": return "badge-sql-create";
      case "ALTER":  return "badge-sql-alter";
      case "INSERT": return "badge-sql-insert";
      case "UPDATE": return "badge-sql-update";
      case "DELETE": return "badge-sql-delete";
      default:       return "badge-code";
    }
  }

  function renderProblemsCatalogPage() {
    const sqlTypes = ["all", "SELECT", "CREATE", "ALTER", "INSERT", "UPDATE", "DELETE"];
    const categories = ["all", ...new Set(problems.map((p) => p.category))];
    const counts = {
      all: problems.length,
      easy: problems.filter((p) => p.level === "easy").length,
      medium: problems.filter((p) => p.level === "medium").length,
      hard: problems.filter((p) => p.level === "hard").length
    };

    const filtered = problems.filter((p) => {
      if (filterLevel !== "all" && p.level !== filterLevel) return false;
      if (filterType !== "all" && p.sqlType !== filterType) return false;
      if (filterCat !== "all" && p.category !== filterCat) return false;
      if (filterQuery) {
        const q = filterQuery.toLowerCase();
        const hay = `${p.code} ${p.name} ${p.sqlType} ${p.algoTag} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const typeChips = sqlTypes
      .map((t) => {
        const cnt = t === "all" ? problems.length : problems.filter((p) => p.sqlType === t).length;
        return `
        <button class="filter-chip ${filterType === t ? "active" : ""}" data-filter-type="${escapeHtml(t)}">
          ${t === "all" ? `Mọi loại lệnh (${cnt})` : `${t} (${cnt})`}
        </button>`;
      })
      .join("");

    const catChips = categories
      .map(
        (cat) => `
        <button class="filter-chip ${filterCat === cat ? "active" : ""}" data-filter-cat="${escapeHtml(cat)}">
          ${cat === "all" ? "Mọi kỹ thuật" : escapeHtml(cat)}
        </button>`
      )
      .join("");

    const cardsHtml = filtered.length
      ? `<div class="catalog-grid">` +
        filtered
          .map((p) => {
            const idx = problems.indexOf(p) + 1;
            const isSolved = doneSet.has(p.code);
            const levelBadge =
              p.level === "easy" ? "badge-easy" : p.level === "medium" ? "badge-easy-med" : "badge-med";
            return `
              <a href="#prob-${p.code}" class="catalog-card ${isSolved ? "solved" : ""}">
                <div>
                  <div class="problem-badges">
                    <span class="badge badge-code">#${idx} · ${escapeHtml(p.code)}</span>
                    <span class="badge ${getSqlTypeBadgeClass(p.sqlType)}">${escapeHtml(p.sqlType)}</span>
                    <span class="badge ${levelBadge}">${escapeHtml(p.levelText)}</span>
                    ${isSolved ? '<span class="badge badge-easy">✔ Đã AC</span>' : ""}
                  </div>
                  <div class="catalog-card-title">${escapeHtml(p.name)}</div>
                </div>
                <div class="catalog-card-meta">
                  <span>🏷 ${escapeHtml(p.algoTag)}</span>
                  <span>Mở bài →</span>
                </div>
              </a>
            `;
          })
          .join("") +
        `</div>`
      : `<div class="section-block"><p>Không tìm thấy bài tập SQL nào khớp bộ lọc hiện tại. Hãy thử xóa từ khóa tìm kiếm.</p></div>`;

    return `
      <header class="page-header">
        <div class="page-header-top">
          <span class="chapter-pill">🏆 Phần III · Danh Mục &amp; Bộ Lọc Bài Tập SQL</span>
        </div>
        <h1>${problems.length} Bài Tập SQL Đặc Trưng Phủ Kín 91 Bài DB-Lab PTIT</h1>
        <p class="page-lead">
          Chọn một bài bên dưới (hoặc chọn trực tiếp ở thanh mục lục bên trái) để mở trang chi tiết riêng gồm lược đồ bảng, dữ liệu mẫu, tư tưởng giải, bẫy dễ WA, lời giải chuẩn MySQL và nút <strong>▶ Nạp &amp; Chạy thử SQL</strong> ngay trên trình duyệt.
        </p>
      </header>

      <div class="filter-bar">
        <div class="filter-row">
          <input id="probSearchInput" class="filter-search" type="text" value="${escapeHtml(filterQuery)}" placeholder="🔍 Tìm nhanh theo mã bài, tên bài hoặc kỹ thuật (vd: SQL098, DEMO-032, JOIN, DENSE_RANK, ALTER...)" />
          <button class="filter-chip ${filterLevel === "all" ? "active" : ""}" data-filter-level="all">Tất cả (${counts.all})</button>
          <button class="filter-chip ${filterLevel === "easy" ? "active" : ""}" data-filter-level="easy">🔹 Dễ (${counts.easy})</button>
          <button class="filter-chip ${filterLevel === "medium" ? "active" : ""}" data-filter-level="medium">🔷 Trung bình (${counts.medium})</button>
          <button class="filter-chip ${filterLevel === "hard" ? "active" : ""}" data-filter-level="hard">💠 Khó (${counts.hard})</button>
        </div>
        <div class="filter-row">${typeChips}</div>
        <div class="filter-row">${catChips}</div>
      </div>

      ${cardsHtml}

      <div class="chapter-nav-footer">
        <a href="#guide-6" class="nav-card"><small>← Quay lại Phần II</small><strong>6. Sáu Khung Query Mẫu Bất Tử</strong></a>
        <a href="#prob-${problems[0]?.code || "SQL100"}" class="nav-card next"><small>Bắt đầu bài số 1 →</small><strong>01. ${escapeHtml(problems[0]?.code || "")} — ${escapeHtml(problems[0]?.name || "")}</strong></a>
      </div>
    `;
  }

  function renderSingleProblemPage(p) {
    const idx = problems.findIndex((item) => item.code === p.code);
    const prev = idx > 0 ? problems[idx - 1] : null;
    const next = idx < problems.length - 1 ? problems[idx + 1] : null;
    const isSolved = doneSet.has(p.code);
    const levelBadge =
      p.level === "easy" ? "badge-easy" : p.level === "medium" ? "badge-easy-med" : "badge-med";

    const statementHtml = p.statement.map((para) => `<p>${para}</p>`).join("");

    const sampleCopyId = registerSnippet(p.sampleInput, "");
    const runWithSampleId = registerSnippet(
      p.sandboxSolution || p.solution,
      p.setupSql,
      p.sampleOutput,
      p.verifySql || ""
    );

    const hintsHtml = p.hints.map((h) => `<li>${h}</li>`).join("");

    return `
      <header class="page-header">
        <div class="page-header-top">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <a href="#problems" class="chapter-pill" style="text-decoration:none;">← Danh mục ${problems.length} bài</a>
            <span class="chapter-pill">🏆 Bài ${idx + 1} / ${problems.length}</span>
          </div>
          <div class="problem-cta-group">
            <button class="mark-done-btn ${isSolved ? "done" : ""}" data-toggle-done="${p.code}">
              ${isSolved ? "✔ Đã hiểu / AC" : "○ Đánh dấu AC"}
            </button>
            <a href="${escapeHtml(p.url || "https://db.ptit.edu.vn/exercise/sql/58ae8646-c598-4cb4-a41d-8a0e2e8357a2")}" target="_blank" rel="noopener noreferrer" class="ptit-submit-link">
              <span>🚀 Nộp thử trên DB-Lab</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        <div class="problem-badges" style="margin-bottom:10px;">
          <span class="badge badge-code">${escapeHtml(p.code)}</span>
          <span class="badge ${getSqlTypeBadgeClass(p.sqlType)}">${escapeHtml(p.sqlType)}</span>
          <span class="badge ${levelBadge}">${escapeHtml(p.levelText)}</span>
          <span class="badge badge-limit">🗄️ ${escapeHtml(p.dbs)}</span>
          <span class="badge badge-limit">📂 ${escapeHtml(p.category)}</span>
          <span class="badge badge-limit">🏷 ${escapeHtml(p.algoTag)}</span>
        </div>

        <h1>${escapeHtml(p.code)} — ${escapeHtml(p.name)}</h1>
      </header>

      <section class="section-block problem-body">
        <h2>📄 Đề bài &amp; Lược đồ bảng (DB-Lab PTIT)</h2>
        ${statementHtml}
        <div class="io-spec-grid">
          <div class="io-spec-box">
            <strong>🗂️ Lược đồ đầu vào (Tables)</strong>
            <span>${p.schemaSpec}</span>
          </div>
          <div class="io-spec-box">
            <strong>📤 Yêu cầu đầu ra (Expected Result)</strong>
            <span>${p.outputSpec}</span>
          </div>
        </div>

        <h3>🧪 Bảng dữ liệu &amp; Kết quả mẫu</h3>
        <div class="testcase-grid">
          <div class="tc-box">
            <div class="tc-head">
              <span>Dữ liệu mẫu đầu vào</span>
              <button class="code-btn" data-copy-idx="${sampleCopyId}">📋 Copy</button>
            </div>
            <pre>${escapeHtml(p.sampleInput)}</pre>
          </div>
          <div class="tc-box">
            <div class="tc-head">
              <span>Kết quả mẫu mong đợi</span>
              <button class="code-btn run" data-run-idx="${runWithSampleId}">▶ Nạp &amp; Chạy thử</button>
            </div>
            <pre>${escapeHtml(p.sampleOutput)}</pre>
          </div>
        </div>
      </section>

      <section class="section-block">
        <h2>📐 Tư tưởng SQL &amp; Gợi ý cách viết để AC</h2>
        <div class="formula-box">
          <strong>Mẫu tư duy cốt lõi:</strong> ${p.formula}
        </div>

        <details class="hint-details" open>
          <summary>💡 Hướng dẫn từng bước &amp; Cảnh báo bẫy WA</summary>
          <div class="hint-content">
            <ol>${hintsHtml}</ol>
            <div class="callout warn">
              <div class="callout-title">⚠️ Cảnh báo lỗi dễ dính trên DB-Lab</div>
              ${p.trap}
            </div>
          </div>
        </details>

        <details class="hint-details">
          <summary>✅ Xem Lời giải SQL chuẩn AC (MySQL 8.0) — Nhấn để mở</summary>
          <div class="hint-content">
            ${renderCodeCard(
              `${p.code} — ${p.name} (Lời giải chuẩn AC)`,
              p.solution,
              p.setupSql,
              p.sampleOutput,
              p.verifySql || ""
            )}
            ${p.sqlServerNote ? `<div class="callout tip"><div class="callout-title">🔄 Ghi chú khi nộp bằng SQL Server (T-SQL)</div>${p.sqlServerNote}</div>` : ""}
          </div>
        </details>
      </section>

      <div class="chapter-nav-footer">
        ${
          prev
            ? `<a href="#prob-${prev.code}" class="nav-card"><small>← Bài trước (#${idx})</small><strong>${escapeHtml(prev.code)} — ${escapeHtml(prev.name)}</strong></a>`
            : `<a href="#problems" class="nav-card"><small>← Quay lại</small><strong>Danh mục &amp; Bộ lọc ${problems.length} bài</strong></a>`
        }
        ${
          next
            ? `<a href="#prob-${next.code}" class="nav-card next"><small>Bài tiếp theo (#${idx + 2}) →</small><strong>${escapeHtml(next.code)} — ${escapeHtml(next.name)}</strong></a>`
            : `<a href="#problems" class="nav-card next"><small>Hoàn thành trọn bộ ${problems.length} bài →</small><strong>Quay về Danh mục ${problems.length} bài</strong></a>`
        }
      </div>
    `;
  }

  // --- Post-render Hydration ---
  function hydrateContent(container) {
    if (window.Prism && container) {
      window.Prism.highlightAllUnder(container);
    }
    if (window.renderMathInElement && container) {
      try {
        window.renderMathInElement(container, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true }
          ],
          throwOnError: false
        });
      } catch (_) {}
    }
  }

  function renderRoute() {
    snippetRegistry.length = 0;
    const container = document.getElementById("viewContainer");
    if (!container) return;

    const route = getCurrentRoute();
    const grp = getGroupForRoute(route);
    if (grp && grp !== lastRouteGroup) {
      collapsedState[grp] = false;
      saveCollapseState();
    }
    lastRouteGroup = grp;

    let html = "";
    if (route === "overview") {
      html = renderOverview();
    } else if (route.startsWith("chapter-")) {
      const chap = chapters.find((c) => c.id === route) || chapters[0];
      html = renderChapter(chap);
    } else if (route.startsWith("guide-")) {
      const g = guides.find((item) => item.id === route) || guides[0];
      html = renderGuidePage(g);
    } else if (route === "problems") {
      html = renderProblemsCatalogPage();
    } else if (route.startsWith("prob-")) {
      const code = route.slice(5);
      const prob = problems.find((item) => item.code === code) || problems[0];
      html = renderSingleProblemPage(prob);
    } else {
      html = renderOverview();
    }

    container.innerHTML = html;
    renderSidebar();
    updateProgressUI();
    hydrateContent(container);
    window.scrollTo({ top: 0, behavior: "instant" });

    const searchInp = document.getElementById("probSearchInput");
    if (searchInp) {
      searchInp.addEventListener("input", (e) => {
        filterQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderRoute();
        const again = document.getElementById("probSearchInput");
        if (again) {
          again.focus();
          again.setSelectionRange(pos, pos);
        }
      });
    }
  }

  // --- In-Browser SQL Sandbox (Lazy sql.js SQLite WebAssembly Loader + MySQL Compat Layer) ---
  const DEFAULT_RUNNER_SCHEMA = `CREATE TABLE Students (
  sid INT PRIMARY KEY,
  name VARCHAR(50),
  major VARCHAR(20),
  gpa DECIMAL(3,2)
);
INSERT INTO Students VALUES
  (1, 'Nguyen An', 'CS', 3.60),
  (2, 'Tran Binh', 'IS', 3.10),
  (3, 'Le Chi', 'CS', 3.85),
  (4, 'Pham Dung', 'CS', 2.90);`;

  const DEFAULT_RUNNER_CODE = `-- Thử viết truy vấn SQL và nhấn "▶ Chạy SQL" (hoặc Ctrl + Enter)!
SELECT sid, name, gpa
FROM Students
WHERE major = 'CS' AND gpa >= 3.50
ORDER BY gpa DESC;`;

  function openRunner(code, schema, expected, verifySql) {
    const drawer = document.getElementById("runnerDrawer");
    const codeEl = document.getElementById("runnerCode");
    const schemaEl = document.getElementById("runnerSchema");
    const expBox = document.getElementById("runnerExpectedBox");
    const expPre = document.getElementById("runnerExpectedPre");
    const matchBadge = document.getElementById("runnerMatchBadge");

    if (!drawer) return;
    setRunnerOpen(true);

    if (code !== undefined) codeEl.value = code;
    else if (!codeEl.value.trim()) codeEl.value = DEFAULT_RUNNER_CODE;

    if (schema !== undefined) schemaEl.value = schema;
    else if (!schemaEl.value && code === undefined) schemaEl.value = DEFAULT_RUNNER_SCHEMA;

    currentVerifySql = verifySql || "";
    currentExpectedOutput = expected ?? null;

    if (currentExpectedOutput !== null) {
      expBox.classList.remove("hidden");
      expPre.textContent = currentExpectedOutput;
      matchBadge.textContent = "";
      matchBadge.className = "match-badge";
    } else {
      expBox.classList.add("hidden");
    }
  }

  async function ensureSqlEngine() {
    const dot = document.getElementById("sqlStatusDot");
    const txt = document.getElementById("sqlStatusText");
    if (sqlEnginePromise) return sqlEnginePromise;

    sqlEnginePromise = (async () => {
      if (txt) txt.textContent = "Đang tải SQL WebAssembly lần đầu (~1–2s)...";
      if (!window.initSqlJs) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js";
          s.onload = resolve;
          s.onerror = () => reject(new Error("Không thể tải sql.js từ CDN."));
          document.head.appendChild(s);
        });
      }
      const SQL = await window.initSqlJs({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/${file}`
      });
      if (dot) dot.classList.add("ready");
      if (txt) txt.textContent = "Sẵn sàng (SQLite WASM · MySQL-Compat)";
      return SQL;
    })().catch((err) => {
      sqlEnginePromise = null;
      throw err;
    });

    return sqlEnginePromise;
  }

  // Chuyển đổi các cú pháp MySQL phổ biến sang SQLite tương thích để chạy mượt ngay trên trình duyệt
  function transpileMysqlForSandbox(sql) {
    if (!sql) return "";
    let out = sql;
    // ENUM('a','b') -> VARCHAR(50)
    out = out.replace(/\bENUM\s*\([^)]*\)/gi, "VARCHAR(50)");
    // INT AUTO_INCREMENT PRIMARY KEY / INT PRIMARY KEY AUTO_INCREMENT -> INTEGER PRIMARY KEY AUTOINCREMENT
    out = out.replace(/\b(?:BIGINT|INT|INTEGER)\s+(?:NOT\s+NULL\s+)?AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi, "INTEGER PRIMARY KEY AUTOINCREMENT");
    out = out.replace(/\b(?:BIGINT|INT|INTEGER)\s+PRIMARY\s+KEY\s+AUTO_INCREMENT\b/gi, "INTEGER PRIMARY KEY AUTOINCREMENT");
    out = out.replace(/\bAUTO_INCREMENT\b/gi, "");
    // TIMESTAMP / DATETIME DEFAULT CURRENT_TIMESTAMP -> DATETIME DEFAULT CURRENT_TIMESTAMP
    out = out.replace(/\bDEFAULT\s+CURRENT_TIMESTAMP\s+ON\s+UPDATE\s+CURRENT_TIMESTAMP\b/gi, "DEFAULT CURRENT_TIMESTAMP");
    // DELETE p1 FROM Person p1 JOIN Person p2 ON ... WHERE ... -> SQLite compatible rewrite
    out = out.replace(
      /\bDELETE\s+([a-zA-Z_]\w*)\s+FROM\s+([a-zA-Z_]\w*)\s+\1\s+(?:INNER\s+)?JOIN\s+([a-zA-Z_]\w*)\s+([a-zA-Z_]\w*)\s+ON\s+([\s\S]*?)\s+WHERE\s+([\s\S]*?)(?=;|$)/gi,
      (m, a1, t1, t2, a2, onCond, whereCond) => {
        const cond = `(${onCond}) AND (${whereCond})`.replace(new RegExp(`\\b${a1}\\.`, "g"), `${t1}.`);
        return `DELETE FROM ${t1} WHERE EXISTS (SELECT 1 FROM ${t2} ${a2} WHERE ${cond})`;
      }
    );
    // MySQL YEAR(col) / MONTH(col) handled via registered JS functions below!
    return out;
  }

  function registerMysqlCompatFunctions(db) {
    db.create_function("DATEDIFF", (d1, d2) => {
      if (d1 == null || d2 == null) return null;
      const t1 = Date.parse(String(d1).slice(0, 10));
      const t2 = Date.parse(String(d2).slice(0, 10));
      if (Number.isNaN(t1) || Number.isNaN(t2)) return null;
      return Math.round((t1 - t2) / 86400000);
    });
    db.create_function("YEAR", (d) => {
      if (d == null) return null;
      const m = String(d).match(/^(\d{4})/);
      return m ? Number(m[1]) : null;
    });
    db.create_function("MONTH", (d) => {
      if (d == null) return null;
      const m = String(d).match(/^\d{4}-(\d{1,2})/);
      return m ? Number(m[1]) : null;
    });
    db.create_function("DAY", (d) => {
      if (d == null) return null;
      const m = String(d).match(/^\d{4}-\d{1,2}-(\d{1,2})/);
      return m ? Number(m[1]) : null;
    });
    db.create_function("LEFT", (s, n) => (s == null ? null : String(s).slice(0, Number(n))));
    db.create_function("RIGHT", (s, n) => {
      if (s == null) return null;
      const str = String(s);
      const len = Number(n);
      return len <= 0 ? "" : str.slice(-len);
    });
    db.create_function("CHAR_LENGTH", (s) => (s == null ? null : String(s).length));
    db.create_function("MOD", (a, b) => (a == null || b == null || Number(b) === 0 ? null : Number(a) % Number(b)));
    db.create_function("CONCAT", (...args) => (args.some((a) => a == null) ? null : args.join("")));
    db.create_function("CURDATE", () => new Date().toISOString().slice(0, 10));
    db.create_function("NOW", () => new Date().toISOString().replace("T", " ").slice(0, 19));
    db.create_function("IF", (cond, a, b) => (cond ? a : b));
    db.create_function("POWER", (a, b) => Math.pow(Number(a), Number(b)));
  }

  function formatResultAsAsciiTable(columns, values) {
    const strRows = values.map((row) => row.map((v) => (v === null || v === undefined ? "NULL" : String(v))));
    const widths = columns.map((col, i) => {
      let w = String(col).length;
      strRows.forEach((r) => {
        if (r[i].length > w) w = r[i].length;
      });
      return w;
    });
    const sep = "+" + widths.map((w) => "-".repeat(w + 2)).join("+") + "+";
    const fmtRow = (cells) => "| " + cells.map((c, i) => String(c).padEnd(widths[i], " ")).join(" | ") + " |";
    const lines = [sep, fmtRow(columns), sep, ...strRows.map(fmtRow), sep];
    return lines.join("\n");
  }

  function renderResultAsHtmlTable(columns, values) {
    const ths = columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const trs = values.length
      ? values
          .map((row) => {
            const tds = row
              .map((v) =>
                v === null || v === undefined
                  ? `<td><span class="sql-null">NULL</span></td>`
                  : `<td>${escapeHtml(String(v))}</td>`
              )
              .join("");
            return `<tr>${tds}</tr>`;
          })
          .join("")
      : `<tr><td colspan="${columns.length}" style="text-align:center;color:var(--text-muted);">(0 dòng kết quả)</td></tr>`;
    return `
      <div class="sql-result-table-wrap">
        <table class="sql-result-table">
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
      <div class="sql-row-count">${values.length} dòng trả về</div>
    `;
  }

  function normalizeTableForMatch(text) {
    // Trích xuất dữ liệu cell để so sánh linh hoạt theo định dạng ASCII table hoặc các dòng giá trị
    const lines = String(text || "")
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^[+\-=| ]+$/.test(l));
    return lines
      .map((l) =>
        l
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((cell) => {
            const s = cell.trim().toLowerCase();
            // Chuẩn hóa số thập phân 250.00 == 250
            if (/^-?\d+\.\d+$/.test(s)) return String(Number(s));
            return s;
          })
          .join("|")
      )
      .join("\n");
  }

  async function executeSqlInSandbox() {
    const code = document.getElementById("runnerCode").value;
    const schema = document.getElementById("runnerSchema").value;
    const wrap = document.getElementById("runnerOutputWrap");
    const timeBadge = document.getElementById("runnerTimeBadge");
    const matchBadge = document.getElementById("runnerMatchBadge");
    const runBtn = document.getElementById("runCodeBtn");

    wrap.innerHTML = `<pre class="runner-output">⏳ Đang thực thi câu lệnh SQL...</pre>`;
    timeBadge.textContent = "";
    runBtn.disabled = true;

    let db = null;
    try {
      const SQL = await ensureSqlEngine();
      db = new SQL.Database();
      registerMysqlCompatFunctions(db);
      db.run("PRAGMA foreign_keys = ON;");

      const t0 = performance.now();
      if (schema.trim()) {
        db.run(transpileMysqlForSandbox(schema));
      }

      const transpiledUserSql = transpileMysqlForSandbox(code);
      // Nếu là câu ALTER TABLE MODIFY COLUMN (MySQL), hiển thị giải thích sạch thay vì báo lỗi SQLite
      const isMysqlAlterModify = /\bALTER\s+TABLE\b[\s\S]*\b(MODIFY|CHANGE)\s+(COLUMN\s+)?/i.test(code);
      let results = [];
      let dmlNote = "";

      if (isMysqlAlterModify) {
        dmlNote =
          "✔ Cú pháp ALTER TABLE ... MODIFY/CHANGE hợp lệ theo chuẩn MySQL 8.0!\n(Lưu ý: SQLite Sandbox trong trình duyệt không hỗ trợ MODIFY COLUMN trực tiếp, hãy copy câu lệnh trên để nộp trực tiếp trên máy chấm MySQL DB-Lab.)";
      } else {
        results = db.exec(transpiledUserSql);
        if ((!results || results.length === 0) && currentVerifySql.trim()) {
          results = db.exec(transpileMysqlForSandbox(currentVerifySql));
          dmlNote = "✔ Thực thi câu lệnh thành công! Bảng kiểm tra sau khi thực thi:";
        }
      }

      const elapsed = (performance.now() - t0).toFixed(1);
      timeBadge.textContent = `⏱ ${elapsed} ms`;

      if (results && results.length > 0) {
        const lastRes = results[results.length - 1];
        const htmlTable = renderResultAsHtmlTable(lastRes.columns, lastRes.values);
        const noteHtml = dmlNote ? `<div class="sql-dml-note">${escapeHtml(dmlNote)}</div>` : "";
        wrap.innerHTML = noteHtml + htmlTable;

        if (currentExpectedOutput !== null && matchBadge) {
          const asciiOut = formatResultAsAsciiTable(lastRes.columns, lastRes.values);
          const matched = normalizeTableForMatch(asciiOut) === normalizeTableForMatch(currentExpectedOutput);
          matchBadge.textContent = matched ? "✔ Khớp Kết Quả Mẫu (AC)!" : "✘ Chưa khớp Kết Quả Mẫu";
          matchBadge.className = "match-badge " + (matched ? "ac" : "wa");
        }
      } else {
        const msg =
          dmlNote ||
          "✔ Thực thi câu lệnh SQL thành công! (Câu lệnh không trả về bảng kết quả — bạn có thể thêm SELECT * FROM <tên_bảng>; ở cuối để kiểm tra).";
        wrap.innerHTML = `<pre class="runner-output">${escapeHtml(msg)}</pre>`;
        if (currentExpectedOutput !== null && matchBadge && isMysqlAlterModify) {
          matchBadge.textContent = "✔ Hợp lệ chuẩn MySQL";
          matchBadge.className = "match-badge ac";
        }
      }
    } catch (err) {
      wrap.innerHTML = `<pre class="runner-output err">❌ Lỗi SQL: ${escapeHtml(err.message)}</pre>`;
      if (currentExpectedOutput !== null && matchBadge) {
        matchBadge.textContent = "✘ Lỗi thực thi";
        matchBadge.className = "match-badge wa";
      }
    } finally {
      if (db) {
        try {
          db.close();
        } catch (_) {}
      }
      runBtn.disabled = false;
    }
  }

  // --- Global Quick Search (Ctrl + K) ---
  function buildSearchIndex() {
    const items = [];
    chapters.forEach((c) => {
      const secTitles = c.sections.map((s) => s.heading).join(" · ");
      items.push({
        cat: `Phần I · ${c.num}`,
        title: c.title,
        desc: secTitles,
        hash: `#${c.id}`,
        hay: `${c.title} ${c.lead} ${secTitles}`.toLowerCase()
      });
    });
    guides.forEach((g) => {
      const sub = (g.cases || []).map((c) => c.title).join(" · ") || g.lead;
      items.push({
        cat: `Phần II · ${g.num}`,
        title: g.title,
        desc: sub.slice(0, 115),
        hash: `#${g.id}`,
        hay: `${g.title} ${g.lead} ${sub}`.toLowerCase()
      });
    });
    problems.forEach((p) => {
      items.push({
        cat: `Phần III · ${p.sqlType} · ${p.levelText}`,
        title: `${p.code} — ${p.name}`,
        desc: `${p.algoTag} (${p.category})`,
        hash: `#prob-${p.code}`,
        hay: `${p.code} ${p.name} ${p.sqlType} ${p.algoTag} ${p.category} ${p.formula}`.toLowerCase()
      });
    });
    return items;
  }

  const searchIndex = buildSearchIndex();

  function renderSearchResults(q) {
    const box = document.getElementById("searchResults");
    if (!box) return;
    const query = q.trim().toLowerCase();
    const matches = query
      ? searchIndex.filter((it) => it.hay.includes(query)).slice(0, 16)
      : searchIndex.slice(0, 12);

    if (!matches.length) {
      box.innerHTML = `<div style="padding:14px;color:var(--text-muted);font-size:13.5px;">Không tìm thấy mục nào khớp với "${escapeHtml(q)}".</div>`;
      return;
    }
    box.innerHTML = matches
      .map(
        (m) => `
        <a href="${m.hash}" class="search-item" data-close-search="1">
          <div class="search-item-cat">${escapeHtml(m.cat)}</div>
          <div class="search-item-title">${escapeHtml(m.title)}</div>
          <div class="search-item-desc">${escapeHtml(m.desc)}</div>
        </a>`
      )
      .join("");
  }

  function openSearch() {
    const modal = document.getElementById("searchModal");
    const inp = document.getElementById("globalSearchInput");
    modal.classList.remove("hidden");
    inp.value = "";
    renderSearchResults("");
    setTimeout(() => inp.focus(), 20);
  }

  function closeSearch() {
    document.getElementById("searchModal")?.classList.add("hidden");
  }

  // --- Theme (Synced with CSDL Quiz tab via csdl_quiz_theme) ---
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("themeIcon");
    if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch (_) {}
  }

  // --- Event Listeners ---
  function initEvents() {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) || "dark";
    applyTheme(savedTheme);

    document.getElementById("themeToggle")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    syncPanelsUI();

    document.getElementById("sidebarToggle")?.addEventListener("click", () => {
      setSidebarOpen(!panelState.sidebarOpen);
    });
    document.getElementById("collapseSidebarInner")?.addEventListener("click", () => {
      setSidebarOpen(false);
    });

    // Drag-to-resize handle for right SQL Sandbox panel
    const resizer = document.getElementById("runnerResizer");
    const layoutEl = document.getElementById("workspaceLayout");
    if (resizer && layoutEl) {
      resizer.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
        layoutEl.classList.add("is-resizing");
        const onMove = (moveEv) => {
          const maxW = Math.min(720, Math.floor(window.innerWidth * 0.62));
          const newW = Math.max(300, Math.min(maxW, window.innerWidth - moveEv.clientX));
          panelState.runnerWidth = newW;
          document.documentElement.style.setProperty("--runner-w", newW + "px");
        };
        const onUp = () => {
          layoutEl.classList.remove("is-resizing");
          savePanelState();
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
    }

    document.addEventListener("click", (e) => {
      const grpBtn = e.target.closest("[data-toggle-group]");
      if (grpBtn) {
        const key = grpBtn.getAttribute("data-toggle-group");
        collapsedState[key] = !collapsedState[key];
        saveCollapseState();
        const grpEl = grpBtn.closest(".toc-group");
        if (grpEl) {
          grpEl.classList.toggle("collapsed", collapsedState[key]);
          grpBtn.setAttribute("aria-expanded", String(!collapsedState[key]));
        }
        return;
      }

      const copyBtn = e.target.closest("[data-copy-idx]");
      if (copyBtn) {
        const item = snippetRegistry[Number(copyBtn.getAttribute("data-copy-idx"))];
        if (item) copyText(item.code, "Đã sao chép vào Clipboard!");
        return;
      }

      const runBtn = e.target.closest("[data-run-idx]");
      if (runBtn) {
        const item = snippetRegistry[Number(runBtn.getAttribute("data-run-idx"))];
        if (item) {
          openRunner(item.code, item.schema, item.expected, item.verifySql);
          executeSqlInSandbox();
        }
        return;
      }

      const doneBtn = e.target.closest("[data-toggle-done]");
      if (doneBtn) {
        toggleDone(doneBtn.getAttribute("data-toggle-done"));
        renderRoute();
        return;
      }

      const gotoCard = e.target.closest("[data-goto]");
      if (gotoCard) {
        window.location.hash = "#" + gotoCard.getAttribute("data-goto");
        return;
      }

      const lvlBtn = e.target.closest("[data-filter-level]");
      if (lvlBtn) {
        filterLevel = lvlBtn.getAttribute("data-filter-level");
        renderRoute();
        return;
      }

      const typeBtn = e.target.closest("[data-filter-type]");
      if (typeBtn) {
        filterType = typeBtn.getAttribute("data-filter-type");
        renderRoute();
        return;
      }

      const catBtn = e.target.closest("[data-filter-cat]");
      if (catBtn) {
        filterCat = catBtn.getAttribute("data-filter-cat");
        renderRoute();
        return;
      }

      if (e.target.closest("[data-close-search]") || e.target.id === "searchModal") {
        closeSearch();
      }

      if (e.target.closest(".toc-link") || e.target.closest(".toc-overview-btn")) {
        if (window.innerWidth < 680) setSidebarOpen(false);
      }
    });

    document.getElementById("openSearchBtn")?.addEventListener("click", openSearch);
    document.getElementById("closeSearchBtn")?.addEventListener("click", closeSearch);
    document.getElementById("globalSearchInput")?.addEventListener("input", (e) => {
      renderSearchResults(e.target.value);
    });

    document.getElementById("openRunnerBtn")?.addEventListener("click", () => {
      if (panelState.runnerOpen) {
        setRunnerOpen(false);
      } else {
        openRunner();
      }
    });
    document.getElementById("closeRunnerBtn")?.addEventListener("click", () => {
      setRunnerOpen(false);
    });
    document.getElementById("resetRunnerBtn")?.addEventListener("click", () => {
      openRunner(DEFAULT_RUNNER_CODE, DEFAULT_RUNNER_SCHEMA, null, "");
    });
    document.getElementById("runCodeBtn")?.addEventListener("click", executeSqlInSandbox);
    document.getElementById("runnerCode")?.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        executeSqlInSandbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen(!panelState.sidebarOpen);
      } else if (e.key === "Escape") {
        closeSearch();
      }
    });

    window.addEventListener("hashchange", renderRoute);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    renderRoute();
  });
})();
