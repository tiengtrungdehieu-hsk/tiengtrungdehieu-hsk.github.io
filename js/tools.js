// Tiếng Trung Dễ Hiểu · js/tools.js — Công cụ & cửa sổ: memo vẽ trên bài + listener pointerdown/move/up/cancel (gắn trong initTools), Bảng tra Pinyin/bộ thủ, Tìm kiếm, Sổ tay, tra chữ & từ điển, nét viết động, cửa sổ chữ Hán, Print Studio, Cài đặt, Lộ trình, Tiến độ. Cuối tệp: xử lý click của mảng này (handleWordPeekClick, handleSaveWordClick, handleMemoClick, handleCharModalClick, handlePrintStudioClick, handleSettingsClick, handleProgressClick, handleRoadmapClick, handleRefToolsClick, handleSearchClick, handleNotebookClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: lessonKey, state, studyTextState, memoStore, memoState, ico … (+30)
//   - ui.js: UI_LANG_OPTIONS, FONT_VI_OPTIONS, FONT_ZH_OPTIONS, updateHeaderStats, closeMobileDrawer, applyAppearance … (+1)
//   - home.js: isWordSaved
//   - vocab.js: writeDrawing, writeKey, writeStore, canvasPoint, redrawWritePad
//   - shadowing.js: getActiveShadowingVideo, renderShadowingVocabStripHtml
"use strict";

/* Study Memo Overlay Drawing */
let memoDrawingActive = false;
let charMiniDrawing = false;

function memoKey() {
  return `${lessonKey(state.bookId, state.lessonNum)}-t${studyTextState.textIdx || 0}`;
}

function memoToolConfig(tool) {
  if (tool === "pen-black") return { color: "#1f2937", width: 3.5, alpha: 1, comp: "source-over" };
  if (tool === "pen-red") return { color: "#dc2626", width: 3.5, alpha: 1, comp: "source-over" };
  if (tool === "pen-blue") return { color: "#2563eb", width: 3.5, alpha: 1, comp: "source-over" };
  if (tool === "pen-green") return { color: "#16a34a", width: 3.5, alpha: 1, comp: "source-over" };
  if (tool === "highlight") return { color: "#facc15", width: 22, alpha: 0.36, comp: "source-over" };
  if (tool === "eraser") return { color: "#000000", width: 26, alpha: 1, comp: "destination-out" };
  return { color: "#dc2626", width: 3.5, alpha: 1, comp: "source-over" };
}

function renderFloatingMemoDock() {
  const host = document.getElementById("floatingMemoHost");
  if (!host) return;
  const activeOnRead = state.view === "lesson" && state.activeTab === "study" && studyTextState.subMode === "read";
  if (!activeOnRead) {
    host.classList.add("hidden");
    host.innerHTML = "";
    return;
  }
  host.classList.remove("hidden");
  const cnt = (memoStore[memoKey()] || []).length;
  if (!memoState.open) {
    host.innerHTML = `
            <button type="button" class="floating-memo-fab" id="btnToggleMemo" title="Mở bảng vẽ chú thích trực tiếp lên bài đọc">
              ${ico("pen")} <span>Mở memo${cnt ? ` (${cnt})` : ""}</span>
            </button>
          `;
    return;
  }
  const swatches = [
    ["pen-black", "#1f2937", "Mực đen"],
    ["pen-red", "#dc2626", "Mực đỏ"],
    ["pen-blue", "#2563eb", "Mực xanh dương"],
    ["pen-green", "#16a34a", "Mực xanh lá"],
    ["highlight", "#f59e0b", "Bút nhớ dòng vàng"],
  ];
  host.innerHTML = `
          <div class="floating-memo-dock" id="memoToolbar" role="toolbar" aria-label="Bảng vẽ Memo">
            ${swatches.map(([tId, hex, title]) => `
              <button type="button" class="memo-swatch ${memoState.tool === tId ? "active" : ""}" data-memo-tool="${tId}" style="background:${hex};" title="${title}" aria-label="${title}"></button>
            `).join("")}
            <button type="button" class="memo-icon-btn ${memoState.tool === "cursor" ? "active" : ""}" data-memo-tool="cursor" title="Con trỏ — cuộn và bấm tra chữ bình thường">↖</button>
            <button type="button" class="memo-icon-btn ${memoState.tool === "eraser" ? "active" : ""}" data-memo-tool="eraser" title="Tẩy nét vẽ">⌫</button>
            <button type="button" class="memo-icon-btn" id="btnMemoUndo" title="Hoàn tác 1 nét">↶</button>
            <button type="button" class="memo-icon-btn" id="btnMemoClear" title="Xóa hết nét trên trang này">🗑</button>
            <button type="button" class="memo-icon-btn close-black" id="btnCloseMemo" title="Đóng bảng vẽ Memo">✕</button>
          </div>
        `;
}

function redrawStudyMemo() {
  const cv = document.getElementById("studyMemoCanvas");
  const shell = document.getElementById("studyMemoShell");
  if (!cv || !shell) return;
  const w = Math.max(100, shell.clientWidth);
  const h = Math.max(200, shell.clientHeight);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const strokes = memoStore[memoKey()] || [];
  strokes.forEach((st) => {
    if (!st.pts || !st.pts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = st.comp || "source-over";
    ctx.globalAlpha = typeof st.alpha === "number" ? st.alpha : 1;
    ctx.strokeStyle = st.color || "#dc2626";
    ctx.lineWidth = st.width || 3.5;
    ctx.beginPath();
    st.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    if (st.pts.length === 1) ctx.lineTo(st.pts[0][0] + 0.2, st.pts[0][1]);
    ctx.stroke();
    ctx.restore();
  });
}

function redrawCharMiniPad() {
  const cv = document.getElementById("charMiniPad");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 11;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim() || "#111";
  charInspectorState.strokes.forEach((st) => {
    ctx.beginPath();
    st.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y);
    ctx.stroke();
  });
}

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initTools())
const endWriteStroke = () => {
  writeDrawing = null;
  if (memoDrawingActive) {
    memoDrawingActive = false;
    saveMemoStore();
  }
  charMiniDrawing = false;
};

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initTools())

/* Reference Tools Modal: Pinyin 410, 214 Radicals & Han-Viet Rules */
function getPinyinRef() {
  return window.PINYIN_REF || { initials: [], finals: [], wholeSyllables: [], syllables: {}, radicals: [], hanVietRules: [] };
}

function isHanziChar(s) {
  return /^[\u4e00-\u9fff]$/.test(String(s || ""));
}

function firstPlayableChar(tonesArr) {
  return (tonesArr || []).find((c) => isHanziChar(c)) || "";
}

function renderPinyinInspectorHtml() {
  const ref = getPinyinRef();
  const syl = ref.syllables[toolsState.selectedSyl] ? toolsState.selectedSyl : "ma";
  const entry = ref.syllables[syl] || ["m", "a", ["妈", "麻", "马", "骂"], false];
  const [ini, fin, tones, isWhole] = entry;
  const fallback = firstPlayableChar(tones);
  const toneNames = ["Thanh 1 (55 · Cao ngang)", "Thanh 2 (35 · Đi lên)", "Thanh 3 (214 · Xuống lên)", "Thanh 4 (51 · Xuống mạnh)"];

  return `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Âm tiết đang chọn:</span>
              <strong style="font-size:21px;color:var(--primary);margin-left:6px;">${escapeHtml(syl)}</strong>
              <span style="font-size:12.5px;color:var(--text-muted);margin-left:6px;">
                (Thanh mẫu: <strong>${escapeHtml(ini || "∅ không âm đầu")}</strong> + Vận mẫu: <strong>${escapeHtml(fin)}</strong>${isWhole ? " · <strong>Âm đọc liền 整体认读</strong>" : ""})
              </span>
            </div>
            ${fallback ? `<button class="audio-btn" data-speak="${escapeHtml(fallback)}">Nghe mẫu âm ${escapeHtml(syl)}</button>` : ""}
          </div>
          <div class="tone-pills-row">
            ${[0, 1, 2, 3].map((i) => {
        const tPy = applyToneToSyllable(syl, i + 1);
        const tChar = tones[i] || "";
        const playable = isHanziChar(tChar) ? tChar : fallback;
        return `
                <button type="button" class="tone-pill-btn" ${playable ? `data-speak="${escapeHtml(playable)}"` : "disabled"} title="${toneNames[i]}">
                  <div>
                    <div style="font-size:11px;color:var(--text-soft);">${toneNames[i].split("·")[0]}</div>
                    <div class="tone-pill-py">${escapeHtml(tPy)}</div>
                  </div>
                  <div class="tone-pill-hz">${isHanziChar(tChar) ? escapeHtml(tChar) : '<span style="font-size:11px;color:var(--text-soft);font-family:var(--font-vi);">(hiếm)</span>'}</div>
                </button>
              `;
      }).join("")}
          </div>
        `;
}

function renderPinyinGridHtml() {
  const ref = getPinyinRef();
  const q = toolsState.pinyinSearch.trim().toLowerCase().replace(/v/g, "ü");
  if (q || toolsState.pinyinGroup === "whole") {
    const items = Object.entries(ref.syllables).filter(([syl, meta]) => {
      if (toolsState.pinyinGroup === "whole" && !meta[3]) return false;
      if (!q) return true;
      return syl.includes(q) || meta[2].some((c) => c.includes(q));
    });
    if (!items.length) return '<p style="color:var(--text-muted);text-align:center;padding:18px;">Không tìm thấy âm tiết phù hợp.</p>';
    return `
            <div class="pinyin-cards-grid">
              ${items.map(([syl, meta]) => {
          const sample = firstPlayableChar(meta[2]);
          const isActive = toolsState.selectedSyl === syl;
          return `
                  <button type="button" class="py-card-btn ${isActive ? "active" : ""}" data-pick-syl="${escapeHtml(syl)}">
                    <div style="font-size:15px;font-weight:800;color:${meta[3] ? "var(--accent)" : "var(--primary)"};">${escapeHtml(syl)}</div>
                    <div class="zh" style="font-size:16px;font-weight:700;">${escapeHtml(sample || "—")}</div>
                    ${meta[3] ? '<div style="font-size:10px;color:var(--text-soft);">Đọc liền</div>' : ""}
                  </button>
                `;
        }).join("")}
            </div>
          `;
  }

  // Build fast lookup (ini + fin) -> syllable
  const lookup = {};
  Object.entries(ref.syllables).forEach(([syl, meta]) => {
    lookup[`${meta[0]}|${meta[1]}`] = { syl, isWhole: meta[3] };
  });

  return `
          <div class="pinyin-matrix-wrap">
            <table class="pinyin-matrix">
              <thead>
                <tr>
                  <th>TM \\ VM</th>
                  ${ref.finals.map((f) => `<th>${escapeHtml(f)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${ref.initials.map((ini) => `
                  <tr>
                    <th>${escapeHtml(ini || "∅")}</th>
                    ${ref.finals.map((fin) => {
                const cell = lookup[`${ini}|${fin}`];
                if (!cell) return "<td></td>";
                const active = toolsState.selectedSyl === cell.syl;
                return `<td><button type="button" class="py-cell-btn ${cell.isWhole ? "whole" : ""} ${active ? "active" : ""}" data-pick-syl="${escapeHtml(cell.syl)}">${escapeHtml(cell.syl)}</button></td>`;
              }).join("")}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
            Chữ <strong style="color:var(--accent);">màu cam</strong> là 16 âm tiết đọc liền. Bấm ô bất kỳ để nghe 4 thanh.
          </div>
        `;
}

function renderRadicalsGridHtml() {
  const ref = getPinyinRef();
  const q = toolsState.radicalSearch.trim().toLowerCase();
  const sf = toolsState.radicalStrokes;
  const filtered = ref.radicals.filter((item) => {
    if (sf === "6-8" && (item.s < 6 || item.s > 8)) return false;
    else if (sf === "9+" && item.s < 9) return false;
    else if (!["all", "6-8", "9+"].includes(sf) && item.s !== Number(sf)) return false;
    if (!q) return true;
    return (
      String(item.id) === q ||
      item.r.toLowerCase().includes(q) ||
      item.hv.toLowerCase().includes(q) ||
      item.py.toLowerCase().includes(q) ||
      item.vi.toLowerCase().includes(q) ||
      item.ex.toLowerCase().includes(q)
    );
  });
  if (!filtered.length) return '<p style="color:var(--text-muted);text-align:center;padding:18px;">Không tìm thấy bộ thủ phù hợp.</p>';
  return `
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Hiển thị <strong>${filtered.length}</strong> / 214 bộ thủ · Bấm vào thẻ để nghe phát âm ví dụ</div>
          <div class="radicals-grid">
            ${filtered.map((item) => {
        const speakSample = (item.ex || "").split(/\s+/).slice(0, 2).join(" ");
        return `
                <button type="button" class="radical-card" data-speak="${escapeHtml(speakSample)}">
                  <div class="radical-top">
                    <span>#${item.id}</span>
                    <span>${item.s} nét</span>
                  </div>
                  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;">
                    <span class="radical-glyph">${escapeHtml(item.r)}</span>
                    <span style="font-size:12.5px;color:var(--text-soft);">${escapeHtml(item.py)}</span>
                  </div>
                  <div class="radical-meta">Hán-Việt: ${escapeHtml(item.hv)}</div>
                  <div class="radical-meaning">${escapeHtml(item.vi)}</div>
                  <div class="radical-ex">VD: ${escapeHtml(item.ex)}</div>
                </button>
              `;
      }).join("")}
          </div>
        `;
}

function renderToolsModalBody() {
  const host = document.getElementById("toolsModalBody");
  if (!host) return;
  document.querySelectorAll("[data-tools-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.toolsTab === toolsState.tab);
  });

  const ref = getPinyinRef();
  if (toolsState.tab === "pinyin") {
    const totalSyl = Object.keys(ref.syllables).length;
    host.innerHTML = `
            <div class="pinyin-inspector" id="pinyinInspectorHost">${renderPinyinInspectorHtml()}</div>
            <div class="ime-hint-bar" style="margin-bottom:10px;">
              <span><strong>Thử Bộ Gõ Pinyin (Số ➔ Dấu):</strong> Gõ <code>ni3 hao3</code>, <code>lv4 se4</code>, <code>xie4 xie5</code> ngay dưới đây:</span>
              <input type="text" class="text-input" id="toolsPinyinSandbox" data-pinyin-ime="true" value="${escapeHtml(toolsState.sandboxText)}" placeholder="Gõ thử Pinyin kèm số 1-5 tại đây..." style="margin:6px 0 0;font-family:var(--font-vi);" />
            </div>
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
              <input type="text" class="text-input" id="pinyinSearchInput" value="${escapeHtml(toolsState.pinyinSearch)}" placeholder="Tìm nhanh âm tiết Pinyin hoặc chữ Hán (vd: zhuang, xue, 妈)..." style="margin:0;flex:1;min-width:220px;font-family:var(--font-vi);" />
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${toolsState.pinyinGroup === "all" ? "primary" : ""}" data-py-group="all">Bảng Ma Trận (${totalSyl} âm)</button>
                <button type="button" class="btn-pill ${toolsState.pinyinGroup === "whole" ? "primary" : ""}" data-py-group="whole">16 Âm Đọc Liền</button>
              </div>
            </div>
            <div id="pinyinGridHost">${renderPinyinGridHtml()}</div>
          `;
  } else if (toolsState.tab === "radicals") {
    const strokeOpts = [
      ["all", "Tất cả (214)"],
      ["1", "1 nét"],
      ["2", "2 nét"],
      ["3", "3 nét"],
      ["4", "4 nét"],
      ["5", "5 nét"],
      ["6-8", "6–8 nét"],
      ["9+", "9+ nét"],
    ];
    host.innerHTML = `
            <input type="text" class="text-input" id="radicalSearchInput" value="${escapeHtml(toolsState.radicalSearch)}" placeholder="Tìm bộ thủ theo số thứ tự, chữ Hán, Hán-Việt hoặc nghĩa (vd: thủy, nước, 氵, tâm, 149)..." style="font-family:var(--font-vi);" />
            <div class="toolbar-row" style="margin-bottom:12px;">
              ${strokeOpts.map(([val, label]) => `<button type="button" class="btn-pill ${toolsState.radicalStrokes === val ? "primary" : ""}" data-rad-stroke="${val}">${label}</button>`).join("")}
            </div>
            <div id="radicalsGridHost">${renderRadicalsGridHtml()}</div>
          `;
  } else {
    host.innerHTML = ref.hanVietRules.map((rule) => `
            <div class="hv-rule-card">
              <strong style="font-size:15.5px;color:var(--primary);">${escapeHtml(rule.title)}</strong>
              <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">${escapeHtml(rule.desc)}</div>
              <table class="hv-table">
                <thead>
                  <tr><th>Tiếng Trung / Pinyin</th><th>Chuyển âm / Quy tắc</th><th>Ví dụ đối chiếu</th></tr>
                </thead>
                <tbody>
                  ${rule.rows.map((r) => `
                    <tr>
                      <td><strong>${escapeHtml(r[0])}</strong></td>
                      <td>${escapeHtml(r[1])}</td>
                      <td><span class="zh" style="font-size:14.5px;">${escapeHtml(r[2])}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `).join("");
  }
}

/* Global Search Modal */
function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const box = document.getElementById("searchResults");
  const matches = [];
  BOOK_ORDER.forEach((bId) => {
    const b = curriculum[bId];
    if (!b) return;
    b.lessons.forEach((l) => {
      const titleMatch = !q ||
        l.title.toLowerCase().includes(q) ||
        l.pinyinTitle.toLowerCase().includes(q) ||
        l.viTitle.toLowerCase().includes(q);
      const vocabHit = q && l.vocab.find((v) =>
        v.hanzi.toLowerCase().includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        v.vi.toLowerCase().includes(q)
      );
      const gramHit = q && l.grammarPoints.find((g) => g.title.toLowerCase().includes(q));
      if (titleMatch || vocabHit || gramHit) {
        matches.push({
          bookId: bId,
          bookShort: b.shortName,
          lesson: l.lesson,
          title: l.title,
          viTitle: l.viTitle,
          hint: vocabHit ? `Từ vựng: ${vocabHit.hanzi} (${vocabHit.vi})` : gramHit ? `Ngữ pháp: ${gramHit.title}` : "",
        });
      }
    });
  });

  const extHits = [];
  if (q && window.EXTENDED_DICT) {
    const seenZh = new Set(matches.filter((m) => m.vocabHanzi).map((m) => m.vocabHanzi));
    for (const [w, meta] of Object.entries(window.EXTENDED_DICT)) {
      if (seenZh.has(w)) continue;
      const p = (meta.p || "").toLowerCase();
      const v = (meta.v || "").toLowerCase();
      if (w.toLowerCase().includes(q) || p.includes(q) || v.includes(q)) {
        extHits.push({ hanzi: w, pinyin: meta.p || "", vi: meta.v || "", level: meta.l || "HSK 3.0" });
        if (extHits.length >= 15) break;
      }
    }
  }

  if (!matches.length && !extHits.length) {
    box.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Không tìm thấy bài học hoặc từ vựng phù hợp.</p>';
    return;
  }
  box.innerHTML = matches.slice(0, 25).map((m) => `
          <button class="search-result-row" data-jump-book="${m.bookId}" data-jump-lesson="${m.lesson}">
            <div>
              <div class="zh" style="font-size:17px;font-weight:700;">${escapeHtml(m.title)}</div>
              <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(m.viTitle)}${m.hint ? `, <strong>${escapeHtml(m.hint)}</strong>` : ""}</div>
            </div>
            <span class="drill-idx">${escapeHtml(m.bookShort)} · B${formatLessonDisplayNum(m.bookId, m.lesson)}</span>
          </button>
        `).join("") + (extHits.length ? `
          <div style="margin:10px 0 6px;font-size:12px;font-weight:700;color:var(--text-muted);">Từ điển mở rộng (${extHits.length} kết quả):</div>
          ${extHits.map((d) => `
            <button class="search-result-row" data-search-dict-word="${escapeHtml(d.hanzi)}">
              <div>
                <div class="zh" style="font-size:17px;font-weight:700;">${escapeHtml(d.hanzi)} <span style="font-size:13px;font-weight:600;color:var(--primary);margin-left:4px;">${escapeHtml(d.pinyin)}</span></div>
                <div style="font-size:12.5px;color:var(--text-muted);">${escapeHtml(d.vi)}</div>
              </div>
              <span class="drill-idx">${escapeHtml(d.level)}</span>
            </button>
          `).join("")}
        ` : "");
}

/* Notebook Modal + Print A4 */
function getAllNotebookWords() {
  return [
    ...state.customWords.map((w, i) => ({ ...w, custom: true, idx: i })),
    ...state.savedWords.map((w, i) => ({ ...w, custom: false, idx: i })),
  ];
}

function renderNotebook() {
  const words = getAllNotebookWords();
  const box = document.getElementById("notebookList");
  if (!words.length) {
    box.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Chưa có từ nào. Bấm ☆ trên thẻ từ để lưu vào đây.</p>';
    return;
  }
  box.innerHTML = `<div class="vocab-grid">` + words.map((w) => `
          <div class="vocab-card">
            <div class="vocab-top">
              <div>
                <div class="vocab-zh">${escapeHtml(w.hanzi)}</div>
                <div class="vocab-py">${escapeHtml(w.pinyin)}</div>
              </div>
              <div class="toolbar-row">
                <button class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe phát âm ${escapeHtml(w.hanzi)}">🔊</button>
                <button class="btn-pill" data-del-notebook="${w.custom ? "custom" : "saved"}" data-idx="${w.idx}" style="padding:3px 8px;" aria-label="Xóa từ ${escapeHtml(w.hanzi)} khỏi sổ tay">✕</button>
              </div>
            </div>
            <div class="vocab-vi">${escapeHtml(w.vi)}</div>
            <div style="font-size:11.5px;color:var(--text-soft);">${escapeHtml(w.source || "Tự thêm")}</div>
          </div>
        `).join("") + `</div>`;
}

/* Package 3: Character Inspector across 68 lessons */
let _charIndexCache = null;
function getCharIndex() {
  if (_charIndexCache) return _charIndexCache;
  const wordsByChar = {};
  const wordExact = {};
  const radicalByChar = {};
  const pinyinHints = {};

  const addPyHint = (ch, py) => {
    if (!ch || !py) return;
    if (!pinyinHints[ch]) pinyinHints[ch] = [];
    if (!pinyinHints[ch].includes(py)) pinyinHints[ch].push(py);
  };

  BOOK_ORDER.forEach((bId) => {
    const b = curriculum[bId];
    if (!b || !b.lessons) return;
    b.lessons.forEach((l) => {
      (l.vocab || []).forEach((v) => {
        const item = {
          hanzi: v.hanzi,
          pinyin: v.pinyin,
          vi: v.vi,
          pos: v.pos,
          bookId: bId,
          bookShort: b.shortName,
          lesson: l.lesson,
        };
        if (!wordExact[v.hanzi]) wordExact[v.hanzi] = item;
        const chars = Array.from(v.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
        if (chars.length === 1) addPyHint(chars[0], v.pinyin);
        chars.forEach((c) => {
          if (!wordsByChar[c]) wordsByChar[c] = [];
          if (!wordsByChar[c].some((x) => x.hanzi === item.hanzi)) {
            wordsByChar[c].push(item);
          }
        });
      });
    });
  });

  const ref = getPinyinRef();
  (ref.radicals || []).forEach((rad) => {
    Array.from(rad.r || "").forEach((c) => {
      if (/[\u4e00-\u9fff]/.test(c) && !radicalByChar[c]) {
        radicalByChar[c] = rad;
      }
    });
  });
  Object.entries(ref.syllables || {}).forEach(([syl, meta]) => {
    (meta[2] || []).forEach((ch, idx) => {
      if (isHanziChar(ch)) addPyHint(ch, applyToneToSyllable(syl, idx + 1));
    });
  });

  const extDict = window.EXTENDED_DICT || {};
  Object.entries(extDict).forEach(([w, meta]) => {
    if (!w || !meta) return;
    const py = meta.p || "";
    const vi = meta.v || "";
    const lvl = meta.l || "Mở rộng";
    const chars = Array.from(w).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (chars.length === 1) addPyHint(chars[0], py);
    if (!wordExact[w]) {
      wordExact[w] = {
        hanzi: w,
        pinyin: py,
        vi,
        pos: "",
        bookId: "",
        bookShort: lvl,
        lesson: null,
        isExtended: true,
      };
    }
    chars.forEach((c) => {
      if (!wordsByChar[c]) wordsByChar[c] = [];
      if (wordsByChar[c].length < 28 && !wordsByChar[c].some((x) => x.hanzi === w)) {
        wordsByChar[c].push(wordExact[w]);
      }
    });
  });

  Object.keys(wordsByChar).forEach((ch) => {
    wordsByChar[ch].sort((a, b) => (a.hanzi.length - b.hanzi.length));
  });

  _charIndexCache = { wordsByChar, wordExact, radicalByChar, pinyinHints };
  return _charIndexCache;
}

/* Extended Chinese-Vietnamese Dictionary Lookup & Tap-to-Peek Popover */
let _dictMapCache = null;
const wordPeekState = { word: "" };

function getDictLookupMap() {
  if (_dictMapCache) return _dictMapCache;
  const map = new Map();
  BOOK_ORDER.forEach((bId) => {
    const b = curriculum[bId];
    if (!b || !b.lessons) return;
    b.lessons.forEach((l) => {
      (l.vocab || []).forEach((v) => {
        if (!v.hanzi) return;
        if (!map.has(v.hanzi)) {
          map.set(v.hanzi, {
            hanzi: v.hanzi,
            pinyin: v.pinyin || "",
            vi: v.vi || "",
            level: `${b.shortName} · B${formatLessonDisplayNum(bId, l.lesson)}`,
            source: `${b.shortName} B${formatLessonDisplayNum(bId, l.lesson)}`,
            bookId: bId,
            lesson: l.lesson,
            isExtended: false,
          });
        }
      });
    });
  });
  const ext = window.EXTENDED_DICT || {};
  Object.entries(ext).forEach(([w, meta]) => {
    if (!w || !meta || map.has(w)) return;
    map.set(w, {
      hanzi: w,
      pinyin: meta.p || "",
      vi: meta.v || "",
      level: meta.l || "Mở rộng",
      source: meta.l || "Từ điển mở rộng",
      bookId: "",
      lesson: null,
      isExtended: true,
    });
  });
  _dictMapCache = map;
  return map;
}

function lookupDictEntry(word) {
  if (!word) return null;
  const map = getDictLookupMap();
  if (map.has(word)) return map.get(word);
  const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
  if (chars.length === 1) {
    const idx = getCharIndex();
    const rad = idx.radicalByChar[chars[0]];
    const py = (idx.pinyinHints[chars[0]] || []).join(" / ");
    if (py || rad) {
      return {
        hanzi: chars[0],
        pinyin: py || "Chưa có phiên âm",
        vi: rad ? `Bộ #${rad.id} (${rad.hv}): ${rad.vi}` : "Chưa có nghĩa đơn trong từ điển",
        level: rad ? "Bộ thủ" : "Chữ Hán",
        source: "Tra cứu chữ Hán",
        isExtended: true,
      };
    }
  }
  return null;
}

function segmentChineseWithDict(text) {
  const s = String(text || "");
  const map = getDictLookupMap();
  const tokens = [];
  let i = 0;
  let plainBuf = "";
  const flushPlain = () => {
    if (plainBuf) {
      tokens.push({ text: plainBuf, isWord: false });
      plainBuf = "";
    }
  };
  while (i < s.length) {
    const ch = s[i];
    if (!/[\u4e00-\u9fff]/.test(ch)) {
      plainBuf += ch;
      i += 1;
      continue;
    }
    flushPlain();
    let matched = ch;
    const maxLen = Math.min(6, s.length - i);
    for (let len = maxLen; len >= 2; len -= 1) {
      const sub = s.slice(i, i + len);
      if (!/^[\u4e00-\u9fff]+$/.test(sub)) continue;
      if (map.has(sub)) {
        matched = sub;
        break;
      }
    }
    tokens.push({ text: matched, isWord: true });
    i += matched.length;
  }
  flushPlain();
  return tokens;
}

function renderDictClickableChinese(text) {
  return segmentChineseWithDict(text).map((tok) => (
    tok.isWord
      ? `<span class="hz-dict-word zh" data-dict-word="${escapeHtml(tok.text)}" title="Chạm để xem Pinyin &amp; nghĩa của ${escapeHtml(tok.text)}">${escapeHtml(tok.text)}</span>`
      : escapeHtml(tok.text)
  )).join("");
}

function closeWordPeekPopover() {
  wordPeekState.word = "";
  document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
  const pop = document.getElementById("wordPeekPopover");
  if (pop) pop.classList.add("hidden");
}

function renderWordPeekHtml(word) {
  const entry = lookupDictEntry(word);
  const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const firstCh = chars[0] || word;
  const saved = isWordSaved(word);
  const savePayload = escapeHtml(JSON.stringify({
    hanzi: word,
    pinyin: entry ? entry.pinyin : "",
    vi: entry ? entry.vi : "",
    source: entry ? (entry.source || "Tra nhanh") : "Tra nhanh",
  }));
  const charChips = chars.length > 1 ? `
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
            <span style="font-size:11.5px;color:var(--text-muted);align-self:center;">Xem nét:</span>
            ${chars.map((c) => {
        const ce = lookupDictEntry(c);
        return `<button type="button" class="btn-pill" data-inspect-char="${escapeHtml(c)}" style="padding:2px 8px;font-size:12px;" title="${ce ? escapeHtml(ce.pinyin + " — " + ce.vi) : "Xem chữ " + c}"><span class="zh" style="font-weight:700;">${escapeHtml(c)}</span>${ce && ce.pinyin ? ` <span style="color:var(--primary);font-size:11px;">${escapeHtml(ce.pinyin)}</span>` : ""}</button>`;
      }).join("")}
          </div>
        ` : "";

  return `
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
            <div>
              <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">
                <span class="zh" style="font-size:26px;font-weight:700;line-height:1.15;">${escapeHtml(word)}</span>
                <span class="pos-tag" style="font-size:11px;">${escapeHtml(entry ? entry.level : "Ngoài giáo trình")}</span>
              </div>
              <div style="font-size:15px;font-weight:700;margin-top:2px;">${entry && entry.pinyin ? renderColoredPinyin(entry.pinyin) : '<span style="color:var(--text-muted);">Chưa có Pinyin</span>'}</div>
            </div>
            <button type="button" class="btn-pill" id="btnCloseWordPeek" style="padding:2px 8px;font-size:12px;" title="Đóng">✕</button>
          </div>
          <div style="margin-top:8px;font-size:14px;line-height:1.45;font-weight:600;color:var(--text-main);">
            ${escapeHtml(entry ? entry.vi : "Chưa có nghĩa sẵn trong từ điển — bấm Xem nét để tra từng chữ.")}
          </div>
          ${charChips}
          <div class="toolbar-row" style="margin-top:10px;justify-content:space-between;">
            <div class="toolbar-row" style="gap:6px;">
              <button type="button" class="audio-btn" data-speak="${escapeHtml(word)}" style="padding:4px 10px;font-size:12px;">Nghe</button>
              <button type="button" class="btn-pill ${saved ? "" : "primary"}" data-save-word="${savePayload}" style="padding:4px 10px;font-size:12px;">${saved ? "★ Đã lưu" : "☆ Lưu Sổ tay"}</button>
            </div>
            <button type="button" class="btn-pill" data-inspect-char="${escapeHtml(firstCh)}" style="padding:4px 10px;font-size:12px;">Nét viết</button>
          </div>
        `;
}

function openWordPeekPopover(word, anchorEl) {
  if (!word) return;
  touchStudyDay();
  const pop = document.getElementById("wordPeekPopover");
  if (!pop) return;
  if (!window.EXTENDED_DICT) {
    ensureExtendedDict().then((ok) => {
      const curPop = document.getElementById("wordPeekPopover");
      if (ok && curPop && !curPop.classList.contains("hidden") && wordPeekState.word === word) {
        curPop.innerHTML = renderWordPeekHtml(word);
      }
    });
  }
  document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
  if (anchorEl && anchorEl.classList) anchorEl.classList.add("active-peek");
  wordPeekState.word = word;
  pop.innerHTML = renderWordPeekHtml(word);
  pop.classList.remove("hidden");

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const popRect = pop.getBoundingClientRect();
  const pw = popRect.width || 330;
  const ph = popRect.height || 180;
  let left = Math.round((vw - pw) / 2);
  let top = Math.round(vh * 0.22);
  if (anchorEl && anchorEl.getBoundingClientRect) {
    const r = anchorEl.getBoundingClientRect();
    left = Math.max(12, Math.min(vw - pw - 12, Math.round(r.left + r.width / 2 - pw / 2)));
    top = r.bottom + 8;
    if (top + ph > vh - 12) {
      top = Math.max(12, r.top - ph - 8);
    }
  }
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

/* Phiếu 009: Bản đồ "Học 1 biết 5" (Họ chữ HSK 1-4B & Hán-Việt) */
const charFamilyUiState = {
  filter: "all", // "all" | "learned" | "upcoming"
  expanded: false,
  history: [],
};

function getFamilyCharHanViet(ch) {
  const fam = window.HANZI_FAMILY_INDEX;
  if (fam && fam.c && fam.c[ch] && fam.c[ch][0]) return fam.c[ch][0];
  const hvMap = window.HANVIET_CHAR_MAP;
  if (hvMap && hvMap[ch]) return hvMap[ch];
  return "";
}

function getFamilyWordHanViet(hanzi) {
  if (!hanzi) return "";
  const fam = window.HANZI_FAMILY_INDEX;
  if (fam && fam.o && fam.o[hanzi]) return fam.o[hanzi];
  if (window.HANVIET_WORD_MAP && Array.isArray(window.HANVIET_WORD_MAP[hanzi])) {
    return window.HANVIET_WORD_MAP[hanzi].join(" ");
  }
  const chars = Array.from(String(hanzi)).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const parts = chars.map((c) => getFamilyCharHanViet(c)).filter(Boolean);
  return parts.length === chars.length ? parts.join(" ") : parts.join(" · ");
}

function getFamilyWordStatus(item) {
  if (!item) return "upcoming";
  const mastered = state && state.masteredWords;
  if (mastered && (mastered[item.hanzi] || (item.origHanzi && mastered[item.origHanzi]))) {
    return "learned";
  }
  const doneKey = lessonKey(item.bookId, item.lesson);
  if (state && state.completed && state.completed[doneKey]) {
    return "learned";
  }
  if (state && state.view === "lesson" && state.bookId === item.bookId && Number(state.lessonNum) === Number(item.lesson)) {
    return "current";
  }
  return "upcoming";
}

function getHanziFamilyItems(ch) {
  const fam = window.HANZI_FAMILY_INDEX;
  if (fam && fam.c && fam.w && fam.b) {
    const entry = fam.c[ch];
    if (!entry || !Array.isArray(entry[1]) || !entry[1].length) return [];
    return entry[1].map((wid) => {
      const row = fam.w[wid];
      if (!row) return null;
      const bookId = fam.b[row[3]] || "hsk1";
      const lesson = Number(row[4] || 1);
      const bookShort = (BOOK_META[bookId] && BOOK_META[bookId].shortName) || bookId.toUpperCase();
      const item = {
        hanzi: row[0],
        pinyin: row[1] || "",
        vi: row[2] || "",
        bookId,
        bookShort,
        lesson,
        lessonDisplay: formatLessonDisplayNum(bookId, lesson),
        origHanzi: row[5] || "",
        hv: getFamilyWordHanViet(row[0]),
      };
      item.status = getFamilyWordStatus(item);
      return item;
    }).filter(Boolean);
  }
  // Fallback when HANZI_FAMILY_INDEX is unavailable: scan loaded curriculum books
  const seen = new Set();
  const list = [];
  BOOK_ORDER.forEach((bId) => {
    const b = curriculum[bId];
    if (!b || !b.lessons) return;
    b.lessons.forEach((l) => {
      (l.vocab || []).forEach((v) => {
        if (!v.hanzi || !v.hanzi.includes(ch) || seen.has(v.hanzi)) return;
        if (/[…\.+×A-Za-z，,/]/.test(v.hanzi)) return;
        seen.add(v.hanzi);
        const item = {
          hanzi: v.hanzi,
          pinyin: v.pinyin || "",
          vi: v.vi || "",
          bookId: bId,
          bookShort: b.shortName,
          lesson: l.lesson,
          lessonDisplay: formatLessonDisplayNum(bId, l.lesson),
          origHanzi: "",
          hv: getFamilyWordHanViet(v.hanzi),
        };
        item.status = getFamilyWordStatus(item);
        list.push(item);
      });
    });
  });
  return list;
}

function renderHighlightedFamilyHanzi(word, rootCh) {
  return Array.from(String(word || "")).map((c) => (
    c === rootCh
      ? `<mark class="tdh-fam-hl">${escapeHtml(c)}</mark>`
      : escapeHtml(c)
  )).join("");
}

function renderFamilySiblingChips(word, rootCh) {
  const sibs = [];
  Array.from(String(word || "")).forEach((c) => {
    if (/[\u4e00-\u9fff]/.test(c) && c !== rootCh && !sibs.includes(c)) sibs.push(c);
  });
  if (!sibs.length) return "";
  return sibs.slice(0, 3).map((c) => {
    const shv = getFamilyCharHanViet(c);
    const title = shv ? `Xem họ chữ của ${c} (${shv})` : `Xem họ chữ của ${c}`;
    return `<button type="button" class="tdh-fam-sib" data-inspect-char="${escapeHtml(c)}" title="${escapeHtml(title)}"><span class="zh">${escapeHtml(c)}</span>${shv ? `<span class="tdh-fam-sib-hv">${escapeHtml(shv)}</span>` : ""}</button>`;
  }).join("");
}

function renderHanziFamilySection(ch, rad, pyList) {
  const allItems = getHanziFamilyItems(ch);
  const hv = getFamilyCharHanViet(ch) || (rad && rad.hv ? String(rad.hv).toUpperCase() : "");
  const total = allItems.length;
  const learnedCount = allItems.filter((w) => w.status === "learned").length;
  const upcomingCount = total - learnedCount;
  const pct = total ? Math.round((learnedCount / total) * 100) : 0;

  if (!total) {
    return `
      <section class="tdh-fam-section tdh-fam-empty-wrap" id="tdhFamHost" aria-label="Bản đồ Học 1 biết 5">
        <div class="tdh-fam-head">
          <div>
            <div class="tdh-fam-eyebrow">HỌC 1 BIẾT 5 · GIÁO TRÌNH HSK 1–4</div>
            <h3 class="tdh-fam-title">Họ chữ “<span class="zh">${escapeHtml(ch)}</span>”${hv ? ` · <span class="tdh-fam-title-hv">${escapeHtml(hv)}</span>` : ""}</h3>
          </div>
        </div>
        <p class="tdh-fam-empty">Chữ “<span class="zh">${escapeHtml(ch)}</span>”${hv ? ` (Hán-Việt: <strong>${escapeHtml(hv)}</strong>)` : ""} xuất hiện trong bài đọc/hội thoại và chưa nằm trong danh mục từ mới chính thức của 68 bài HSK 1–4. Xem các từ ghép mở rộng ở mục từ điển bên dưới.</p>
      </section>
    `;
  }

  const filter = charFamilyUiState.filter || "all";
  const filtered = filter === "learned"
    ? allItems.filter((w) => w.status === "learned")
    : filter === "upcoming"
    ? allItems.filter((w) => w.status !== "learned")
    : allItems;

  const limit = 6;
  const visible = charFamilyUiState.expanded ? filtered : filtered.slice(0, limit);
  const remain = Math.max(0, filtered.length - visible.length);
  const eyebrowText = total >= 2
    ? `HỌC 1 BIẾT ${total} · HỌ CHỮ HSK 1–4`
    : "HỌ CHỮ TRONG GIÁO TRÌNH HSK 1–4";

  const cardsHtml = visible.length
    ? `<div class="tdh-fam-grid">${visible.map((w) => {
        const isSaved = isWordSaved(w.hanzi);
        const srcLabel = `${w.bookShort} B${w.lessonDisplay}`;
        const statusHtml = w.status === "learned"
          ? `<span class="tdh-fam-status is-learned">✓ Đã học</span>`
          : w.status === "current"
          ? `<span class="tdh-fam-status is-current">● Đang học</span>`
          : `<span class="tdh-fam-status is-upcoming">Sắp gặp</span>`;
        const sibHtml = renderFamilySiblingChips(w.hanzi, ch);
        return `
          <article class="tdh-fam-card is-${w.status}">
            <div class="tdh-fam-card-top">
              <div class="tdh-fam-word-wrap">
                <span class="tdh-fam-word zh">${renderHighlightedFamilyHanzi(w.hanzi, ch)}</span>
                <span class="tdh-fam-py">${w.pinyin ? renderColoredPinyin(w.pinyin) : ""}</span>
              </div>
              ${statusHtml}
            </div>
            <div class="tdh-fam-meaning">
              ${w.hv ? `<span class="tdh-fam-hv">${escapeHtml(w.hv)}</span>` : ""}
              <span class="tdh-fam-vi">${escapeHtml(w.vi)}</span>
            </div>
            <div class="tdh-fam-card-foot">
              <div class="tdh-fam-foot-left">
                <button type="button" class="tdh-fam-lesson-btn" data-char-jump-book="${escapeHtml(w.bookId)}" data-char-jump-lesson="${w.lesson}" title="Mở ${escapeHtml(w.bookShort)} Bài ${escapeHtml(w.lessonDisplay)}">${escapeHtml(w.bookShort)} · B${escapeHtml(w.lessonDisplay)}</button>
                ${sibHtml}
              </div>
              <div class="tdh-fam-foot-right">
                <button type="button" class="tdh-fam-act-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe phát âm ${escapeHtml(w.hanzi)}" title="Nghe phát âm">${ico("volume")}</button>
                <button type="button" class="star-btn tdh-fam-star ${isSaved ? "saved" : ""}" data-save-word='${escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi, source: srcLabel }))}' aria-label="Lưu từ ${escapeHtml(w.hanzi)} vào sổ tay" title="${isSaved ? "Đã lưu trong Sổ tay" : "Lưu vào Sổ tay"}">${isSaved ? "★" : "☆"}</button>
              </div>
            </div>
          </article>
        `;
      }).join("")}</div>`
    : `<div class="tdh-fam-empty">${filter === "learned"
        ? `Bạn chưa đóng dấu bài chứa chữ “<span class="zh">${escapeHtml(ch)}</span>”. Hãy xem mục <strong>Sắp gặp (${upcomingCount})</strong> để biết trước các từ sẽ học nhé!`
        : `Tuyệt vời! Bạn đã học trọn bộ <strong>${total}/${total}</strong> từ họ “<span class="zh">${escapeHtml(ch)}</span>” trong giáo trình HSK 1–4.`}</div>`;

  const moreBtnHtml = filtered.length > limit
    ? `<div class="tdh-fam-more-row"><button type="button" class="btn-pill tdh-fam-more-btn" data-fam-expand="1">${charFamilyUiState.expanded ? "Thu gọn bớt" : `Xem thêm ${remain} từ cùng họ (${filtered.length} từ)`}</button></div>`
    : "";

  return `
    <section class="tdh-fam-section" id="tdhFamHost" aria-label="Bản đồ Học 1 biết 5">
      <div class="tdh-fam-head">
        <div>
          <div class="tdh-fam-eyebrow">${eyebrowText}</div>
          <h3 class="tdh-fam-title">Bản đồ họ chữ “<span class="zh">${escapeHtml(ch)}</span>”${hv ? ` · <span class="tdh-fam-title-hv">${escapeHtml(hv)}</span>` : ""}</h3>
        </div>
        ${total >= 2 ? `
          <div class="tdh-fam-filters" role="tablist" aria-label="Lọc theo trạng thái học">
            <button type="button" class="tdh-fam-pill ${filter === "all" ? "active" : ""}" data-fam-filter="all">Tất cả <span>${total}</span></button>
            <button type="button" class="tdh-fam-pill is-learned-tab ${filter === "learned" ? "active" : ""}" data-fam-filter="learned">Đã học <span>${learnedCount}</span></button>
            <button type="button" class="tdh-fam-pill is-upcoming-tab ${filter === "upcoming" ? "active" : ""}" data-fam-filter="upcoming">Sắp gặp <span>${upcomingCount}</span></button>
          </div>
        ` : ""}
      </div>

      <div class="tdh-fam-tree">
        <div class="tdh-fam-root-col">
          <button type="button" class="tdh-fam-root" data-speak="${escapeHtml(ch)}" title="Bấm để nghe phát âm ${escapeHtml(ch)}">
            <span class="tdh-fam-seal zh">${escapeHtml(ch)}</span>
            <div class="tdh-fam-root-meta">
              ${hv ? `<span class="tdh-fam-root-hv">${escapeHtml(hv)}</span>` : ""}
              ${pyList && pyList.length ? `<span class="tdh-fam-root-py">${escapeHtml(pyList[0])}</span>` : ""}
              <span class="tdh-fam-root-stat">Đã học <strong>${learnedCount}/${total}</strong></span>
              <span class="tdh-fam-root-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
            </div>
          </button>
        </div>
        <div class="tdh-fam-branches">
          ${cardsHtml}
          ${moreBtnHtml}
        </div>
      </div>
    </section>
  `;
}

let strokeAnimState = { rafId: 0, timerId: 0, runId: 0 };

function getCharStrokeData(ch) {
  const dict = window.HANZI_STROKE_DATA || {};
  return dict[ch] || null;
}

function stopStrokeAnim() {
  strokeAnimState.runId += 1;
  if (strokeAnimState.rafId) {
    cancelAnimationFrame(strokeAnimState.rafId);
    strokeAnimState.rafId = 0;
  }
  if (strokeAnimState.timerId) {
    clearTimeout(strokeAnimState.timerId);
    strokeAnimState.timerId = 0;
  }
}

function medianPathD(pts) {
  if (!pts || !pts.length) return "";
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
}

function medianLength(pts) {
  if (!pts || pts.length < 2) return 200;
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return Math.max(40, len);
}

function pointAtProgress(pts, t) {
  if (!pts || !pts.length) return [512, 450];
  if (pts.length === 1 || t <= 0) return pts[0];
  if (t >= 1) return pts[pts.length - 1];
  const total = medianLength(pts);
  let target = total * t;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (target <= seg || i === pts.length - 1) {
      const ratio = seg > 0 ? Math.min(1, Math.max(0, target / seg)) : 0;
      return [
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * ratio,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * ratio,
      ];
    }
    target -= seg;
  }
  return pts[pts.length - 1];
}

function renderStrokeFrame(hostEl, ch, activeIdx, progress) {
  if (!hostEl) return;
  const d = getCharStrokeData(ch);
  if (!d) {
    hostEl.innerHTML = `<div style="display:grid;place-items:center;height:100%;font-size:12px;color:var(--text-muted);padding:12px;text-align:center;">Chữ này chưa có dữ liệu nét động. Hãy chuyển sang chế độ Tự viết thử.</div>`;
    return;
  }
  const total = d.s.length;
  const idx = Math.max(0, Math.min(total - 1, activeIdx));
  const radSet = new Set(d.r || []);
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const doneCol = isDark ? "#e2e8f0" : "#1e293b";
  const radCol = isDark ? "#fb923c" : "#b45309";
  const activeCol = isDark ? "#2dd4bf" : "#0f766e";
  const ghostCol = isDark ? "#475569" : "#94a3b8";

  const maskId = "hz_m_" + hostEl.id + "_" + idx;
  const mPts = d.m[idx] || [];
  const mD = medianPathD(mPts);
  const mLen = medianLength(mPts) + 80;
  const dashOffset = mLen * (1 - Math.max(0, Math.min(1, progress)));
  const tipPt = pointAtProgress(mPts, progress);

  const donePaths = d.s.slice(0, idx).map((pathD, i) => {
    const fill = radSet.has(i) ? radCol : doneCol;
    return `<path d="${pathD}" fill="${fill}"/>`;
  }).join("");

  const numBadges = d.m.map((pts, i) => {
    if (i > idx || !pts || !pts.length) return "";
    const p0 = pts[0];
    const nx = Math.max(44, Math.min(980, p0[0]));
    const ny = Math.max(54, Math.min(975, 900 - p0[1]));
    const isCur = i === idx;
    return `
            <circle cx="${nx}" cy="${ny}" r="26" fill="${isCur ? "#c2410c" : "rgba(15,118,110,0.85)"}" stroke="#ffffff" stroke-width="5"/>
            <text x="${nx}" y="${ny + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#ffffff" font-family="sans-serif">${i + 1}</text>
          `;
  }).join("");

  hostEl.innerHTML = `
          <svg viewBox="0 0 1024 1024" style="width:100%;height:100%;display:block;" aria-label="Thứ tự nét chữ ${escapeHtml(ch)}">
            <defs>
              <mask id="${maskId}">
                <rect x="-100" y="-250" width="1224" height="1400" fill="#000"/>
                <path d="${mD}" fill="none" stroke="#fff" stroke-width="230" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${mLen}" stroke-dashoffset="${dashOffset}"/>
              </mask>
            </defs>
            <g transform="scale(1, -1) translate(0, -900)">
              ${d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.20"/>`).join("")}
              ${donePaths}
              ${progress > 0 ? `<path d="${d.s[idx]}" fill="${activeCol}" mask="url(#${maskId})"/>` : ""}
              ${progress > 0.02 && progress < 0.99 ? `<circle cx="${tipPt[0]}" cy="${tipPt[1]}" r="34" fill="#ef4444" opacity="0.88"/>` : ""}
            </g>
            ${numBadges}
          </svg>
        `;
}

let fcStrokeAnim = { rafId: 0, timerId: 0, runId: 0 };

function stopFcStrokeAnim() {
  fcStrokeAnim.runId += 1;
  if (fcStrokeAnim.rafId) {
    cancelAnimationFrame(fcStrokeAnim.rafId);
    fcStrokeAnim.rafId = 0;
  }
  if (fcStrokeAnim.timerId) {
    clearTimeout(fcStrokeAnim.timerId);
    fcStrokeAnim.timerId = 0;
  }
  document.querySelectorAll("#flashcardBox .tianzige-box.is-writing").forEach((el) => {
    el.classList.remove("is-writing");
  });
}

function renderFcTianziStrokeFrame(boxEl, ch, mode, activeIdx, progress, runId, boxIdx) {
  if (!boxEl) return;
  const d = getCharStrokeData(ch);
  if (!d || !Array.isArray(d.s) || !d.s.length) return;
  boxEl.classList.add("has-stroke-svg");

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const ghostCol = isDark ? "#475569" : "#94a3b8";
  const doneCol = isDark ? "#e6ddd0" : "#1e293b";
  const radCol = isDark ? "#fb923c" : "#b45309";
  const activeCol = isDark ? "#2dd4bf" : "#0f766e";
  const radSet = new Set(d.r || []);

  const ghostLayer = d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.18"/>`).join("");

  if (mode === "ghost") {
    boxEl.innerHTML = `<svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${ghostLayer}</g></svg>`;
    return;
  }

  if (mode === "done") {
    const fullLayer = d.s.map((p, i) => `<path d="${p}" fill="${radSet.has(i) ? radCol : doneCol}"/>`).join("");
    boxEl.innerHTML = `<svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${ghostLayer}${fullLayer}</g></svg>`;
    return;
  }

  const total = d.s.length;
  const idx = Math.max(0, Math.min(total - 1, activeIdx));
  const maskId = `fc_m_${runId}_${boxIdx}_${idx}`;
  const mPts = (d.m && d.m[idx]) || [];
  const mD = medianPathD(mPts);
  const mLen = medianLength(mPts) + 80;
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset = mLen * (1 - clamped);
  const tipPt = pointAtProgress(mPts, clamped);
  const donePaths = d.s.slice(0, idx).map((p, i) => `<path d="${p}" fill="${radSet.has(i) ? radCol : doneCol}"/>`).join("");

  boxEl.innerHTML = `
          <svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true">
            <defs>
              <mask id="${maskId}">
                <rect x="-100" y="-250" width="1224" height="1400" fill="#000"/>
                <path d="${mD}" fill="none" stroke="#fff" stroke-width="230" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${mLen}" stroke-dashoffset="${dashOffset}"/>
              </mask>
            </defs>
            <g transform="scale(1, -1) translate(0, -900)">
              ${ghostLayer}
              ${donePaths}
              ${clamped > 0 ? `<path d="${d.s[idx]}" fill="${activeCol}" mask="url(#${maskId})"/>` : ""}
              ${clamped > 0.02 && clamped < 0.99 ? `<circle cx="${tipPt[0]}" cy="${tipPt[1]}" r="44" fill="#ef4444" opacity="0.92"/>` : ""}
            </g>
          </svg>
        `;
}

function estimateFcWordStrokeDurationMs(v) {
  if (!v || !v.hanzi) return 2600;
  const chars = Array.from(String(v.hanzi)).filter((c) => /[\u4e00-\u9fff]/.test(c));
  let totalStrokes = 0;
  chars.forEach((ch) => {
    const d = getCharStrokeData(ch);
    totalStrokes += d && Array.isArray(d.s) ? d.s.length : 5;
  });
  return Math.min(7500, Math.max(3000, totalStrokes * 340 + 950));
}

function startFlashcardStrokeAnimation(delayMs = 260) {
  stopFcStrokeAnim();
  const runId = fcStrokeAnim.runId;
  if (state.view !== "lesson" || state.activeTab !== "vocab" || vocabLabState.subMode !== "flashcard" || !vocabLabState.flipped) {
    return;
  }
  const rawBoxes = Array.from(document.querySelectorAll("#flashcardBox .flashcard-back .tianzige-box[data-inspect-char]"));
  const fcChars = rawBoxes.map((el) => el.dataset.inspectChar || "");
  if (!strokeDataReadyFor(fcChars)) {
    ensureStrokeData(fcChars).then((ok) => {
      if (ok && fcStrokeAnim.runId === runId && state.view === "lesson" && state.activeTab === "vocab" && vocabLabState.subMode === "flashcard" && vocabLabState.flipped) {
        startFlashcardStrokeAnimation(40);
      }
    });
    return;
  }

  const boxes = rawBoxes.filter((el) => !!getCharStrokeData(el.dataset.inspectChar));
  if (!boxes.length) return;

  boxes.forEach((el, bi) => {
    el.classList.remove("is-writing");
    renderFcTianziStrokeFrame(el, el.dataset.inspectChar, "ghost", 0, 0, runId, bi);
  });

  function animateCharAt(boxPos) {
    if (fcStrokeAnim.runId !== runId || !vocabLabState.flipped || state.activeTab !== "vocab") return;
    if (boxPos >= boxes.length) return;

    const el = boxes[boxPos];
    if (!el || !el.isConnected) return;
    const ch = el.dataset.inspectChar;
    const d = getCharStrokeData(ch);
    if (!d || !Array.isArray(d.s) || !d.s.length) {
      animateCharAt(boxPos + 1);
      return;
    }

    el.classList.add("is-writing");
    const total = d.s.length;

    function animateStroke(sIdx) {
      if (fcStrokeAnim.runId !== runId || !el.isConnected || !vocabLabState.flipped) return;
      const mPts = (d.m && d.m[sIdx]) || [];
      const mLen = medianLength(mPts);
      const dur = Math.max(220, Math.min(440, Math.round(mLen * 0.44)));
      const t0 = performance.now();

      function step(now) {
        if (fcStrokeAnim.runId !== runId || !el.isConnected || !vocabLabState.flipped) return;
        const t = Math.min(1, (now - t0) / dur);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        renderFcTianziStrokeFrame(el, ch, "draw", sIdx, eased, runId, boxPos);
        if (t < 1) {
          fcStrokeAnim.rafId = requestAnimationFrame(step);
        } else if (sIdx + 1 < total) {
          fcStrokeAnim.timerId = setTimeout(() => animateStroke(sIdx + 1), 85);
        } else {
          renderFcTianziStrokeFrame(el, ch, "done", total - 1, 1, runId, boxPos);
          el.classList.remove("is-writing");
          if (boxPos + 1 < boxes.length) {
            fcStrokeAnim.timerId = setTimeout(() => animateCharAt(boxPos + 1), 160);
          }
        }
      }
      fcStrokeAnim.rafId = requestAnimationFrame(step);
    }

    animateStroke(0);
  }

  if (delayMs > 0) {
    fcStrokeAnim.timerId = setTimeout(() => animateCharAt(0), delayMs);
  } else {
    animateCharAt(0);
  }
}

function buildStrokeStepStripHtml(ch, activeIdx, dataAttrName) {
  const d = getCharStrokeData(ch);
  if (!d) return "";
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const prevCol = isDark ? "#94a3b8" : "#334155";
  const newCol = "#c2410c";
  const ghostCol = isDark ? "#334155" : "#cbd5e1";

  return `
          <div class="char-stroke-strip-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;">
              <strong>Thứ tự từng nét viết “<span class="zh">${escapeHtml(ch)}</span>” (${d.s.length} nét${d.r && d.r.length ? " · màu cam là nét bộ thủ" : ""}):</strong>
              <span style="color:var(--text-muted);font-size:11.5px;">Bấm vào từng ô để xem cách viết nét đó</span>
            </div>
            <div class="char-stroke-strip">
              ${d.s.map((_, step) => {
          const isAct = step === activeIdx;
          return `
                  <button type="button" class="stroke-step-box ${isAct ? "active" : ""}" ${dataAttrName}="${step}" title="Xem nét ${step + 1}">
                    <span class="stroke-step-num">${step + 1}</span>
                    <svg viewBox="0 0 1024 1024" style="width:100%;height:100%;display:block;">
                      <g transform="scale(1, -1) translate(0, -900)">
                        ${d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.35"/>`).join("")}
                        ${d.s.slice(0, step).map((p) => `<path d="${p}" fill="${prevCol}"/>`).join("")}
                        <path d="${d.s[step]}" fill="${newCol}"/>
                      </g>
                    </svg>
                  </button>
                `;
        }).join("")}
            </div>
          </div>
        `;
}

function playStrokeSequence(hostId, labelId, stripAttr, ch, startIdx, playAll, onFinish) {
  stopStrokeAnim();
  const runId = strokeAnimState.runId;
  const d = getCharStrokeData(ch);
  const hostEl = document.getElementById(hostId);
  const labelEl = labelId ? document.getElementById(labelId) : null;
  if (!d || !hostEl) {
    if (hostEl) renderStrokeFrame(hostEl, ch, 0, 1);
    return;
  }
  const total = d.s.length;
  let idx = Math.max(0, Math.min(total - 1, startIdx));

  function highlightStep(cur) {
    if (labelEl) labelEl.textContent = `Nét ${cur + 1}/${total}`;
    if (stripAttr) {
      document.querySelectorAll(`[${stripAttr}]`).forEach((btn) => {
        btn.classList.toggle("active", Number(btn.getAttribute(stripAttr)) === cur);
      });
    }
  }

  function animateOne(cur) {
    if (strokeAnimState.runId !== runId || !document.getElementById(hostId)) return;
    highlightStep(cur);
    if (hostId === "charStrokeHost") charInspectorState.stepIdx = cur;
    const mLen = medianLength(d.m[cur] || []);
    const dur = Math.max(360, Math.min(760, Math.round(mLen * 0.68)));
    const t0 = performance.now();

    function frame(now) {
      if (strokeAnimState.runId !== runId) return;
      const h = document.getElementById(hostId);
      if (!h) return;
      const t = Math.min(1, (now - t0) / dur);
      // Smooth ease-in-out
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      renderStrokeFrame(h, ch, cur, eased);
      if (t < 1) {
        strokeAnimState.rafId = requestAnimationFrame(frame);
      } else if (playAll && cur + 1 < total) {
        strokeAnimState.timerId = setTimeout(() => animateOne(cur + 1), 160);
      } else if (onFinish) {
        strokeAnimState.timerId = setTimeout(() => {
          if (strokeAnimState.runId === runId) onFinish();
        }, 450);
      }
    }
    strokeAnimState.rafId = requestAnimationFrame(frame);
  }

  animateOne(idx);
}

function renderCharModalBody() {
  const ch = charInspectorState.char;
  const idxData = getCharIndex();
  const rad = idxData.radicalByChar[ch];
  const compounds = idxData.wordsByChar[ch] || [];
  const singleEntry = idxData.wordExact[ch];
  const pyList = singleEntry
    ? [singleEntry.pinyin]
    : (idxData.pinyinHints[ch] || (rad ? [rad.py] : []));
  const hv = getFamilyCharHanViet(ch) || (rad && rad.hv ? String(rad.hv).toUpperCase() : "");
  const familyItems = getHanziFamilyItems(ch);
  const familyWordSet = new Set(familyItems.map((w) => w.hanzi));
  const familyOrigSet = new Set(familyItems.map((w) => w.origHanzi).filter(Boolean));
  const learnedFamCount = familyItems.filter((w) => w.status === "learned").length;
  const upcomingFamCount = familyItems.length - learnedFamCount;
  const extraCompounds = compounds.filter((w) => !familyWordSet.has(w.hanzi) && !familyOrigSet.has(w.hanzi));
  const savedSingle = isWordSaved(ch);
  const curLesson = getCurrentLesson();
  const inCurVocabIdx = curLesson ? curLesson.vocab.findIndex((v) => v.hanzi.includes(ch)) : -1;
  const strokeInfo = getCharStrokeData(ch);
  const hasStrokeData = Boolean(strokeInfo && strokeInfo.s && strokeInfo.s.length);
  const isStrokeMode = charInspectorState.mode !== "draw" && hasStrokeData;
  const prevCh = charFamilyUiState.history.length ? charFamilyUiState.history[charFamilyUiState.history.length - 1] : "";
  const prevHv = prevCh ? getFamilyCharHanViet(prevCh) : "";

  const host = document.getElementById("charModalBody");
  host.innerHTML = `
          ${prevCh ? `
            <div class="tdh-char-nav-bar">
              <button type="button" class="btn-pill tdh-char-back-btn" data-char-back="1">← Quay lại chữ <span class="zh">${escapeHtml(prevCh)}</span>${prevHv ? ` (${escapeHtml(prevHv)})` : ""}</button>
              <span class="tdh-char-trail">Đang duyệt mạng họ chữ · ${charFamilyUiState.history.map((c) => `<span class="zh">${escapeHtml(c)}</span>`).join(" → ")} → <strong class="zh">${escapeHtml(ch)}</strong></span>
            </div>
          ` : ""}
          <div class="char-top-layout">
            <div style="text-align:center;">
              <div class="char-mini-stage">
                ${isStrokeMode
            ? `<span class="char-stroke-pill" id="charStrokeLabel">Nét ${(charInspectorState.stepIdx || 0) + 1}/${strokeInfo.s.length}</span>
                     <div id="charStrokeHost" style="position:absolute;inset:0;"></div>`
            : `${charInspectorState.showGhost ? `<div class="char-mini-ghost">${escapeHtml(ch)}</div>` : ""}
                     <canvas id="charMiniPad" width="380" height="380"></canvas>`}
              </div>
              <div class="toolbar-row" style="justify-content:center;gap:5px;">
                ${isStrokeMode ? `
                  <button type="button" class="btn-pill primary" id="btnCharReplayStroke" style="font-size:12px;padding:5px 10px;">▶ Viết mẫu</button>
                  <button type="button" class="btn-pill" id="btnCharStepStroke" style="font-size:12px;padding:5px 10px;">⏭ Nét tiếp</button>
                  <button type="button" class="btn-pill" id="btnCharToggleMode" style="font-size:12px;padding:5px 10px;">Tự tập tô</button>
                ` : `
                  ${hasStrokeData ? `<button type="button" class="btn-pill primary" id="btnCharToggleMode" style="font-size:12px;padding:5px 10px;">▶ Xem nét viết</button>` : ""}
                  <button type="button" class="btn-pill" id="btnCharMiniClear" style="font-size:12px;padding:5px 10px;">Xóa nét</button>
                  <button type="button" class="btn-pill" id="btnCharMiniGhost" style="font-size:12px;padding:5px 10px;">${charInspectorState.showGhost ? "Ẩn mờ" : "Hiện mờ"}</button>
                `}
              </div>
            </div>

            <div>
              <div class="tdh-char-head-row">
                <span class="zh tdh-char-glyph">${escapeHtml(ch)}</span>
                <div class="tdh-char-head-meta">
                  <div class="tdh-char-py-row">
                    <span class="tdh-char-py">${pyList.length ? renderColoredPinyin(pyList.join(" · ")) : '<span style="color:var(--text-muted);font-weight:600;font-size:14px;">Chưa có phiên âm đơn</span>'}</span>
                    ${hv ? `<span class="tdh-char-hv-pill" title="Âm Hán-Việt">${escapeHtml(hv)}</span>` : ""}
                  </div>
                  ${singleEntry ? `<div class="tdh-char-gloss">Nghĩa gốc: <strong>${escapeHtml(singleEntry.vi)}</strong> <span class="pos-tag">${escapeHtml(singleEntry.lesson ? `${singleEntry.bookShort} B${formatLessonDisplayNum(singleEntry.bookId, singleEntry.lesson)}` : (singleEntry.bookShort || "Mở rộng"))}</span></div>` : ""}
                </div>
              </div>

              ${rad ? `
                <div class="ime-hint-bar" style="margin:10px 0;">
                  <span><strong>Là Bộ Thủ #${rad.id} (${escapeHtml(rad.hv)}):</strong> ${rad.s} nét · Nghĩa: <strong>${escapeHtml(rad.vi)}</strong> · VD: <span class="zh">${escapeHtml(rad.ex)}</span></span>
                </div>
              ` : ""}

              <div class="toolbar-row" style="margin-top:10px;">
                <button type="button" class="audio-btn" data-speak="${escapeHtml(ch)}">Nghe phát âm</button>
                <button type="button" class="btn-pill ${savedSingle ? "" : "primary"}" id="btnCharSaveNotebook">
                  ${savedSingle ? "★ Đã lưu Sổ tay" : "☆ Lưu chữ vào Sổ tay"}
                </button>
                ${inCurVocabIdx >= 0 ? `<button type="button" class="btn-pill" id="btnCharJumpWrite" data-vidx="${inCurVocabIdx}">Mở bảng Tập Viết bài này</button>` : ""}
              </div>

              ${familyItems.length ? `
                <div class="tdh-char-fam-brief">
                  <span class="tdh-fam-brief-dot" aria-hidden="true"></span>
                  <span>Học 1 chữ <strong class="zh">${escapeHtml(ch)}</strong>${hv ? ` (<strong>${escapeHtml(hv)}</strong>)` : ""} → mở khoá <strong>${familyItems.length} từ</strong> HSK 1–4 (<strong>${learnedFamCount}</strong> đã học · <strong>${upcomingFamCount}</strong> sắp gặp).</span>
                </div>
              ` : ""}
            </div>
          </div>

          ${hasStrokeData ? buildStrokeStepStripHtml(ch, isStrokeMode ? (charInspectorState.stepIdx || 0) : -1, "data-stroke-step") : ""}

          ${renderHanziFamilySection(ch, rad, pyList)}

          ${extraCompounds.length ? `
            <details class="tdh-fam-extra" ${familyItems.length ? "" : "open"}>
              <summary class="tdh-fam-extra-sum">
                <strong>Từ ghép mở rộng trong từ điển (${extraCompounds.length} từ ngoài giáo trình HSK 1–4)</strong>
                <span>Bấm để mở rộng</span>
              </summary>
              <div class="tdh-fam-extra-list">
                ${extraCompounds.slice(0, 36).map((w) => {
                  const isSaved = isWordSaved(w.hanzi);
                  const srcLabel = w.lesson ? `${w.bookShort} B${formatLessonDisplayNum(w.bookId, w.lesson)}` : (w.bookShort || "HSK 3.0");
                  const wHv = getFamilyWordHanViet(w.hanzi);
                  return `
                    <div class="char-compound-row">
                      <div>
                        <span class="zh" style="font-size:18px;font-weight:700;">${renderHighlightedFamilyHanzi(w.hanzi, ch)}</span>
                        <span style="font-size:13px;font-weight:700;margin-left:6px;">${w.pinyin ? renderColoredPinyin(w.pinyin) : ""}</span>
                        ${wHv ? `<span class="tdh-fam-hv-mini">${escapeHtml(wHv)}</span>` : ""}
                        <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(w.vi)}</div>
                      </div>
                      <div class="toolbar-row">
                        ${w.lesson
                          ? `<button type="button" class="btn-pill" data-char-jump-book="${w.bookId}" data-char-jump-lesson="${w.lesson}" style="padding:3px 9px;font-size:11.5px;">${escapeHtml(w.bookShort)} · B${formatLessonDisplayNum(w.bookId, w.lesson)}</button>`
                          : `<span class="pos-tag" style="font-size:11px;">${escapeHtml(srcLabel)}</span>`}
                        <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe phát âm ${escapeHtml(w.hanzi)}">🔊</button>
                        <button type="button" class="star-btn ${isSaved ? "saved" : ""}" data-save-word='${escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi, source: srcLabel }))}' aria-label="Lưu từ ${escapeHtml(w.hanzi)} vào sổ tay">${isSaved ? "★" : "☆"}</button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </details>
          ` : ""}
        `;
  if (isStrokeMode) {
    renderStrokeFrame(document.getElementById("charStrokeHost"), ch, charInspectorState.stepIdx || 0, 1);
  } else {
    redrawCharMiniPad();
  }
}

function openCharModal(ch, opts) {
  if (!ch || !/[\u4e00-\u9fff]/.test(ch)) return;
  touchStudyDay();
  stopStrokeAnim();
  const modal = document.getElementById("charModal");
  const wasOpen = modal && !modal.classList.contains("hidden");
  const isBack = Boolean(opts && opts.fromBack);
  if (!wasOpen) {
    charFamilyUiState.history = [];
  } else if (!isBack && charInspectorState.char && charInspectorState.char !== ch) {
    charFamilyUiState.history.push(charInspectorState.char);
    if (charFamilyUiState.history.length > 8) charFamilyUiState.history.shift();
  }
  charFamilyUiState.filter = "all";
  charFamilyUiState.expanded = false;
  charInspectorState.char = ch;
  const needLazy = !strokeDataReadyFor(ch) || !window.EXTENDED_DICT || !window.PINYIN_REF || !window.HANVIET_CHAR_MAP || BOOK_ORDER.some((id) => !curriculum[id]);
  charInspectorState.mode = getCharStrokeData(ch) ? "stroke" : "draw";
  charInspectorState.stepIdx = 0;
  charInspectorState.strokes = [];
  renderCharModalBody();
  if (modal) {
    modal.classList.remove("hidden");
    const bodyEl = document.getElementById("charModalBody");
    if (bodyEl) bodyEl.scrollTop = 0;
  }
  if (charInspectorState.mode === "stroke") {
    playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", ch, 0, true);
  }
  if (needLazy) {
    const hadStrokes = !!getCharStrokeData(ch);
    Promise.all([ensureStrokeData(ch), ensureExtendedDict(), ensureReferenceData(), ensureHanVietData(), ensureAllBooksLoaded()]).then(() => {
      const curModal = document.getElementById("charModal");
      if (!curModal || curModal.classList.contains("hidden") || charInspectorState.char !== ch) return;
      if (!hadStrokes && getCharStrokeData(ch) && !charInspectorState.strokes.length) {
        charInspectorState.mode = "stroke";
        charInspectorState.stepIdx = 0;
      }
      renderCharModalBody();
      if (charInspectorState.mode === "stroke" && !hadStrokes) {
        playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", ch, 0, true);
      }
    });
  }
}

/* Package 3: Multi-template Print Studio A4 */
function buildGridSvgDataUri(gridType, colorHex) {
  const stroke = colorHex || "#16a34a";
  let lines = "";
  if (gridType === "tian") {
    lines = `<line x1="50" y1="0" x2="50" y2="100" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="50" x2="100" y2="50" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/>`;
  } else if (gridType === "mi") {
    lines = `<line x1="50" y1="0" x2="50" y2="100" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="50" x2="100" y2="50" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="0" x2="100" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.4"/><line x1="100" y1="0" x2="0" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.4"/>`;
  } else if (gridType === "hui") {
    lines = `<rect x="24" y="24" width="52" height="52" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.55"/>`;
  } else if (gridType === "jiu") {
    lines = `<line x1="33.3" y1="0" x2="33.3" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="66.6" y1="0" x2="66.6" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="0" y1="33.3" x2="100" y2="33.3" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="0" y1="66.6" x2="100" y2="66.6" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${lines}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getPrintStudioWords() {
  if (printStudioState.source === "notebook") {
    return getAllNotebookWords();
  }
  if (printStudioState.source === "custom") {
    const idxData = getCharIndex();
    const lines = String(printStudioState.customText || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const list = [];
    lines.forEach((line) => {
      if (line.includes("|")) {
        const parts = line.split("|").map((p) => p.trim());
        if (parts[0]) list.push({ hanzi: parts[0], pinyin: parts[1] || "", vi: parts[2] || "" });
      } else {
        const match = idxData.wordExact[line];
        list.push(match || { hanzi: line, pinyin: "", vi: "" });
      }
    });
    return list;
  }
  const l = getCurrentLesson();
  return (l ? l.vocab : []).map((v) => ({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi }));
}

function buildPrintWorksheetHtml() {
  const list = getPrintStudioWords();
  const b = getCurrentBook(), l = getCurrentLesson();
  const svgBg = buildGridSvgDataUri(printStudioState.gridType, printStudioState.gridColor);
  const boxStyle = `border-color:${printStudioState.gridColor};background-image:url('${svgBg}');`;
  const cols = Number(printStudioState.cols) || 10;
  const fadedCols = Number(printStudioState.fadedCols) || 4;
  const opacity = (Number(printStudioState.opacityPct) || 28) / 100;
  const srcLabel = printStudioState.source === "notebook"
    ? "Sổ tay cá nhân"
    : printStudioState.source === "custom"
    ? "Danh sách tự nhập"
    : `${b.shortName} · Bài ${formatLessonDisplayNum(b.id, l.lesson)}: ${l.viTitle}`;

  const headerHtml = printStudioState.showHeader ? `
          <div class="ps-header">
            <div>
              <strong style="font-size:16px;">Tiếng Trung Dễ Hiểu · Phiếu Luyện Chữ &amp; Từ Vựng HSK 3.0</strong>
              <div style="font-size:11.5px;color:#4b5563;">Nguồn: ${escapeHtml(srcLabel)} (${list.length} mục)</div>
            </div>
            <div style="font-size:11.5px;color:#374151;">Họ tên: ______________________ &nbsp; Ngày: ____/____/202__</div>
          </div>
        ` : "";

  if (!list.length) {
    const emptyMsg = printStudioState.source === "notebook"
      ? "Sổ tay cá nhân hiện đang trống. Hãy bấm dấu ☆ ở thẻ từ vựng hoặc tự thêm từ vào Sổ tay trước nhé!"
      : "Chưa có từ vựng nào trong nguồn đã chọn.";
    return `<div class="ps-page">${headerHtml}<p style="color:#6b7280;text-align:center;padding:24px;">${emptyMsg}</p></div>`;
  }

  if (printStudioState.template === "vocab_check") {
    return `
            <div class="ps-page">
              ${headerHtml}
              <table class="ps-quiz-table">
                <thead>
                  <tr>
                    <th style="width:36px;">STT</th>
                    <th style="width:24%;">Chữ Hán (汉字)</th>
                    <th style="width:24%;">Tự điền Pinyin</th>
                    <th style="width:30%;">Tự điền Nghĩa Tiếng Việt</th>
                    <th>Kiểm tra</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map((w, i) => `
                    <tr>
                      <td>${i + 1}</td>
                      <td style="font-family:var(--font-zh);font-size:18px;font-weight:700;">${escapeHtml(w.hanzi)}</td>
                      <td style="color:#9ca3af;font-size:11px;">${printStudioState.showPinyin ? escapeHtml(w.pinyin) : "____________________"}</td>
                      <td style="color:#9ca3af;font-size:11px;">${printStudioState.showVi ? escapeHtml(w.vi) : "________________________"}</td>
                      <td>☐ Đạt</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `;
  }

  const rowsHtml = list.map((w) => {
    const chars = Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const displayChars = chars.length ? chars : Array.from(w.hanzi);
    if (printStudioState.template === "pinyin_write") {
      const boxCount = Math.max(displayChars.length, Math.min(cols, Math.max(6, displayChars.length * 2)));
      return `
              <div class="ps-row">
                <div class="ps-word-meta">
                  ${printStudioState.showPinyin && w.pinyin ? `<strong style="font-size:13.5px;color:#0f766e;">${escapeHtml(w.pinyin)}</strong>` : ""}
                  ${printStudioState.showVi && w.vi ? `<span style="font-size:12px;color:#374151;">— ${escapeHtml(w.vi)}</span>` : ""}
                </div>
                <div class="ps-grid-line">
                  ${Array.from({ length: boxCount }).map(() => `<div class="ps-box" style="${boxStyle}"></div>`).join("")}
                </div>
              </div>
            `;
    }

    // Default: "trace" (chữ mẫu + ô tô mờ + ô trống)
    const charLines = displayChars.map((ch) => {
      const cells = Array.from({ length: cols }).map((_, ci) => {
        if (ci === 0) {
          return `<div class="ps-box ps-char-solid" style="${boxStyle}"><span>${escapeHtml(ch)}</span></div>`;
        }
        if (ci <= fadedCols) {
          if (printStudioState.traceStyle === "hollow") {
            return `<div class="ps-box" style="${boxStyle}"><span class="ps-char-hollow">${escapeHtml(ch)}</span></div>`;
          }
          return `<div class="ps-box" style="${boxStyle}"><span class="ps-char-faded" style="opacity:${opacity};">${escapeHtml(ch)}</span></div>`;
        }
        return `<div class="ps-box" style="${boxStyle}"></div>`;
      }).join("");
      return `<div class="ps-grid-line" style="margin-bottom:3px;">${cells}</div>`;
    }).join("");

    return `
            <div class="ps-row">
              <div class="ps-word-meta">
                <strong style="font-family:var(--font-zh);font-size:17px;">${escapeHtml(w.hanzi)}</strong>
                ${printStudioState.showPinyin && w.pinyin ? `<span style="font-size:12.5px;color:#0f766e;font-weight:700;">${escapeHtml(w.pinyin)}</span>` : ""}
                ${printStudioState.showVi && w.vi ? `<span style="font-size:12px;color:#4b5563;">· ${escapeHtml(w.vi)}</span>` : ""}
              </div>
              ${charLines}
            </div>
          `;
  }).join("");

  return `<div class="ps-page">${headerHtml}${rowsHtml}</div>`;
}

function renderPrintStudioModal() {
  const host = document.getElementById("printStudioBody");
  if (!host) return;
  const gridTypes = [
    ["tian", "Điền tự (田)"],
    ["mi", "Mễ tự (米)"],
    ["square", "Ô vuông (口)"],
    ["hui", "Hồi cung (回)"],
    ["jiu", "Cửu cung (井)"],
  ];
  const gridColors = [
    ["#16a34a", "Xanh lá"],
    ["#dc2626", "Đỏ chu sa"],
    ["#2563eb", "Xanh dương"],
    ["#9ca3af", "Xám tiết kiệm mực"],
  ];

  host.innerHTML = `
          <div class="print-studio-grid">
            <div class="print-controls">
              <div>
                <span class="print-ctrl-label">1. Nguồn từ vựng</span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill ${printStudioState.source === "lesson" ? "primary" : ""}" data-ps-prop="source" data-ps-val="lesson">Bài đang học</button>
                  <button type="button" class="btn-pill ${printStudioState.source === "notebook" ? "primary" : ""}" data-ps-prop="source" data-ps-val="notebook">Sổ tay</button>
                  <button type="button" class="btn-pill ${printStudioState.source === "custom" ? "primary" : ""}" data-ps-prop="source" data-ps-val="custom">Tự nhập</button>
                </div>
                ${printStudioState.source === "custom" ? `
                  <textarea class="text-area" id="psCustomTextarea" style="margin-top:8px;min-height:86px;font-size:12.5px;" placeholder="Mỗi dòng 1 từ, có thể ghi: chữ Hán | pinyin | nghĩa">${escapeHtml(printStudioState.customText)}</textarea>
                ` : ""}
              </div>

              <div>
                <span class="print-ctrl-label">2. Mẫu phiếu A4</span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill ${printStudioState.template === "trace" ? "primary" : ""}" data-ps-prop="template" data-ps-val="trace">Tô mờ tập viết</button>
                  <button type="button" class="btn-pill ${printStudioState.template === "pinyin_write" ? "primary" : ""}" data-ps-prop="template" data-ps-val="pinyin_write">Nhìn Pinyin viết Hán</button>
                  <button type="button" class="btn-pill ${printStudioState.template === "vocab_check" ? "primary" : ""}" data-ps-prop="template" data-ps-val="vocab_check">Bảng tự kiểm tra</button>
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">3. Kiểu ô lưới</span>
                <div class="toolbar-row">
                  ${gridTypes.map(([v, lbl]) => `<button type="button" class="btn-pill ${printStudioState.gridType === v ? "primary" : ""}" data-ps-prop="gridType" data-ps-val="${v}">${lbl}</button>`).join("")}
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">4. Màu ô lưới</span>
                <div class="toolbar-row">
                  ${gridColors.map(([v, lbl]) => `<button type="button" class="btn-pill ${printStudioState.gridColor === v ? "primary" : ""}" data-ps-prop="gridColor" data-ps-val="${v}">${lbl}</button>`).join("")}
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">5. Kiểu chữ tô &amp; Số ô</span>
                <div class="toolbar-row" style="margin-bottom:6px;">
                  <button type="button" class="btn-pill ${printStudioState.traceStyle === "faded" ? "primary" : ""}" data-ps-prop="traceStyle" data-ps-val="faded">Tô mờ (${printStudioState.opacityPct}%)</button>
                  <button type="button" class="btn-pill ${printStudioState.traceStyle === "hollow" ? "primary" : ""}" data-ps-prop="traceStyle" data-ps-val="hollow">Chữ rỗng viền</button>
                </div>
                <div style="display:flex;gap:8px;align-items:center;font-size:12px;">
                  <label>Số ô/dòng: <select id="psColsSel" style="padding:3px 6px;border-radius:6px;">
                    ${[8, 10, 12].map((n) => `<option value="${n}" ${Number(printStudioState.cols) === n ? "selected" : ""}>${n}</option>`).join("")}
                  </select></label>
                  <label>Ô tô mờ: <select id="psFadedSel" style="padding:3px 6px;border-radius:6px;">
                    ${[0, 3, 4, 6, 9].map((n) => `<option value="${n}" ${Number(printStudioState.fadedCols) === n ? "selected" : ""}>${n}</option>`).join("")}
                  </select></label>
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">6. Hiển thị thêm</span>
                <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px;">
                  <label><input type="checkbox" data-ps-chk="showHeader" ${printStudioState.showHeader ? "checked" : ""}/> Tiêu đề + Họ tên / Ngày</label>
                  <label><input type="checkbox" data-ps-chk="showPinyin" ${printStudioState.showPinyin ? "checked" : ""}/> Hiện Pinyin</label>
                  <label><input type="checkbox" data-ps-chk="showVi" ${printStudioState.showVi ? "checked" : ""}/> Hiện Nghĩa tiếng Việt</label>
                </div>
              </div>
            </div>

            <div class="print-preview-frame">
              <div style="font-size:12px;color:#374151;font-weight:700;margin-bottom:8px;">Xem trước khổ giấy A4:</div>
              <div class="print-preview-sheet" id="printPreviewHost">${buildPrintWorksheetHtml()}</div>
            </div>
          </div>
        `;
}

function openPrintStudio(defaultSource) {
  if (defaultSource) printStudioState.source = defaultSource;
  renderPrintStudioModal();
  document.getElementById("printStudioModal").classList.remove("hidden");
}

function executePrintA4() {
  document.getElementById("printSheet").innerHTML = buildPrintWorksheetHtml();
  window.print();
}

function printNotebookA4() {
  const nb = getAllNotebookWords();
  openPrintStudio(nb.length ? "notebook" : "lesson");
}

/* Settings Modal Renderer */
function renderSettingsModal() {
  const host = document.getElementById("settingsModalBody");
  if (!host) return;
  const scales = [100, 110, 120, 130];
  const rates = [
    [0.65, "0.65x Chậm"],
    [0.85, "0.85x Vừa"],
    [1.0, "1.0x Chuẩn"],
    [1.25, "1.25x Nhanh"],
  ];
  host.innerHTML = `
          <div class="settings-group">
            <span class="settings-label">Ngôn ngữ hiển thị giao diện (UI Language)</span>
            <div class="toolbar-row">
              ${UI_LANG_OPTIONS.map((opt) => `
                <button type="button" class="btn-pill ${state.uiLang === opt.id ? "primary" : ""}" data-set-lang="${opt.id}">${opt.label}</button>
              `).join("")}
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:6px;">Chỉ đổi ngôn ngữ của nút và nhãn, bài học vẫn song ngữ Trung–Việt.</div>
          </div>

          <div class="settings-group">
            <span class="settings-label">Font chữ Giao diện (UI Typography)</span>
            <div class="font-choice-grid">
              ${FONT_VI_OPTIONS.map((f) => `
                <button type="button" class="font-choice-card ${state.fontVi === f.id ? "active" : ""}" data-set-fontvi="${f.id}">
                  <div style="font-size:13px;font-weight:800;color:var(--primary);">${escapeHtml(f.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(f.desc)}</div>
                  <div style="font-family:${escapeHtml(f.css)};font-size:14.5px;font-weight:600;">Aa Bb Tiếng Việt 123</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="settings-group">
            <span class="settings-label">🈷️ Font chữ Chữ Hán (Hanzi Font Style)</span>
            <div class="font-choice-grid">
              ${FONT_ZH_OPTIONS.map((f) => `
                <button type="button" class="font-choice-card ${state.fontZh === f.id ? "active" : ""}" data-set-fontzh="${f.id}">
                  <div style="font-size:13px;font-weight:800;color:var(--primary);">${escapeHtml(f.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(f.desc)}</div>
                  <div style="font-family:${escapeHtml(f.css)};font-size:22px;font-weight:600;">汉字书写 好学</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="settings-group" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
            <div>
              <span class="settings-label">Phong cách thẩm mỹ (Dual Skin)</span>
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${(state.uiStyle !== "sketch" && state.uiStyle !== "clean") ? "primary" : ""}" data-set-style="neo">Neo (Nổi khối)</button>
                <button type="button" class="btn-pill ${(state.uiStyle === "sketch" || state.uiStyle === "clean") ? "primary" : ""}" data-set-style="sketch">Vẽ tay (Sketch)</button>
              </div>
            </div>
            <div>
              <span class="settings-label">Cỡ chữ hiển thị</span>
              <div class="toolbar-row">
                ${scales.map((s) => `<button type="button" class="btn-pill ${Number(state.fontScale) === s ? "primary" : ""}" data-set-scale="${s}">${s}%</button>`).join("")}
              </div>
            </div>
            <div>
              <span class="settings-label">Giao diện Sáng / Tối</span>
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${state.theme === "light" ? "primary" : ""}" data-set-theme="light">Sáng</button>
                <button type="button" class="btn-pill ${state.theme === "dark" ? "primary" : ""}" data-set-theme="dark">Tối</button>
              </div>
            </div>
            <div>
              <span class="settings-label">Tốc độ đọc &amp; Âm thanh Game</span>
              <div class="toolbar-row" style="margin-bottom:6px;">
                ${rates.map(([r, lbl]) => `<button type="button" class="btn-pill ${Number(state.speechRate) === r ? "primary" : ""}" data-set-rate="${r}">${lbl}</button>`).join("")}
              </div>
              <button type="button" class="btn-pill ${state.sfx !== false ? "primary" : ""}" data-set-sfx="toggle">${state.sfx !== false ? "Âm thanh Đúng/Sai: Bật" : "Âm thanh Đúng/Sai: Tắt"}</button>
            </div>
          </div>
        `;
}

/* Progress Dashboard & 16-Week Heatmap Modal */
function getScholarRank(xp) {
  if (xp >= 1500) return { title: "Trạng Nguyên", level: "Cấp 5", minXp: 1500, nextXp: null };
  if (xp >= 700) return { title: "Tiến Sĩ", level: "Cấp 4", minXp: 700, nextXp: 1500 };
  if (xp >= 300) return { title: "Cử Nhân", level: "Cấp 3", minXp: 300, nextXp: 700 };
  if (xp >= 100) return { title: "Tú Tài", level: "Cấp 2", minXp: 100, nextXp: 300 };
  return { title: "Nhập môn", level: "Cấp 1", minXp: 0, nextXp: 100 };
}

function renderRoadmapModal() {
  const host = document.getElementById("roadmapModalBody");
  if (!host) return;
  const checks = state.onboardingChecks || {};

  const dailySteps = [
    {
      num: "Bước 1",
      time: "5–10 phút",
      title: "Phát âm",
      desc: "Mới học thì nghe thử 4 thanh trong bảng Pinyin.",
      action: "tools",
      btnLabel: "Mở bảng Pinyin",
    },
    {
      num: "Bước 2",
      time: "10 phút",
      title: "Bài khóa",
      desc: "Nghe cả đoạn, đọc theo. Bấm chữ để xem cách viết.",
      action: "study",
      btnLabel: "Vào bài khóa",
    },
    {
      num: "Bước 3",
      time: "10–15 phút",
      title: "Từ vựng",
      desc: "Lật thẻ, ghép cặp, rồi tập viết chữ.",
      action: "vocab",
      btnLabel: "Học từ vựng",
    },
    {
      num: "Bước 4",
      time: "10 phút",
      title: "Bài tập",
      desc: "Làm mục 1 đến 4 trước, quen rồi làm 5 đến 7.",
      action: "workbook",
      btnLabel: "Làm bài tập",
    },
    {
      num: "Bước 5",
      time: "5–10 phút",
      title: "Kỹ năng",
      desc: "Nghe chép câu dài, xong thì đóng dấu bài.",
      action: "skills",
      btnLabel: "Luyện kỹ năng",
    },
  ];

  const onboardItems = [
    { id: "c1", text: "Nghe thử 4 thanh điệu trong bảng Pinyin" },
    { id: "c2", text: "Bấm một chữ Hán để xem cách viết" },
    { id: "c3", text: "Lật 5 thẻ từ vựng" },
    { id: "c4", text: "Làm thử một bài tập điền từ" },
    { id: "c5", text: "Học xong bài 01 và đóng dấu" },
  ];
  const chkDone = onboardItems.filter((x) => !!checks[x.id]).length;

  const stageDetails = {
    hsk1: {
      pace: "Khoảng 3–4 tuần",
      goal: "Chào hỏi, gia đình, thời gian, mua sắm.",
    },
    hsk2: {
      pace: "Khoảng 4–5 tuần",
      goal: "Sinh hoạt, thời tiết, đi khám, gọi món.",
    },
    hsk3: {
      pace: "Khoảng 5–6 tuần",
      goal: "Câu 把/被, bổ ngữ, đoạn văn dài.",
    },
    hsk4a: {
      pace: "Khoảng 4–5 tuần",
      goal: "Nêu quan điểm, liên từ văn viết. Bài 1 đến 10.",
    },
    hsk4b: {
      pace: "Khoảng 4–5 tuần",
      goal: "Câu bị động, nói ngắn, viết đoạn 80 chữ. Bài 11 đến 20.",
    },
  };

  host.innerHTML = `
          <div style="margin-bottom:16px;padding:12px 14px;border-radius:10px;background:var(--primary-soft);border:2px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="color:var(--ink-900);font-size:15px;">Mỗi bài 5 bước, 30 đến 45 phút một ngày.</strong>
            </div>
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">Mỗi bài học thế nào</strong>
          <div class="guide-steps-grid">
            ${dailySteps.map((s) => `
              <div class="guide-step-card">
                <div class="guide-step-head">
                  <span class="guide-step-num">${s.num}</span>
                  <span style="font-size:11.5px;color:var(--text-muted);font-weight:700;">${s.time}</span>
                </div>
                <strong style="font-size:14px;">${escapeHtml(s.title)}</strong>
                <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;flex:1;">${escapeHtml(s.desc)}</div>
                <button type="button" class="btn-pill primary" data-roadmap-action="${s.action}" style="align-self:flex-start;font-size:12px;padding:5px 11px;">${s.btnLabel}</button>
              </div>
            `).join("")}
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">Làm quen ${chkDone}/${onboardItems.length}</strong>
          <div class="guide-checklist">
            ${onboardItems.map((it) => {
        const ok = !!checks[it.id];
        return `
                <label class="guide-check-item ${ok ? "checked" : ""}">
                  <input type="checkbox" data-onboard-chk="${it.id}" ${ok ? "checked" : ""} style="margin-top:3px;accent-color:var(--primary);" />
                  <span>${escapeHtml(it.text)}</span>
                </label>
              `;
      }).join("")}
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">5 quyển, ${TOTAL_LESSONS} bài</strong>
          <div class="stage-roadmap-list">
            ${BOOK_ORDER.map((bId, idx) => {
        const b = BOOK_META[bId] || curriculum[bId];
        if (!b) return "";
        const info = stageDetails[bId] || { pace: "", goal: b.subtitle || "" };
        const doneLessons = countCompletedForBook(bId);
        const pct = Math.round((doneLessons / b.totalLessons) * 100);
        return `
                <div class="stage-roadmap-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="color:var(--ink-900);">${escapeHtml(b.shortName)}</strong>
                    <span class="drill-idx">${doneLessons}/${b.totalLessons} bài</span>
                  </div>
                  <div style="font-size:12px;font-weight:600;color:var(--ink-500-aa);">${escapeHtml(info.pace)}</div>
                  <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;flex:1;">${escapeHtml(info.goal)}</div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <button type="button" class="btn-pill ${state.bookId === bId ? "primary" : ""}" data-roadmap-book="${bId}" style="margin-top:4px;">${doneLessons > 0 ? "Học tiếp" : "Bắt đầu"}</button>
                </div>
              `;
      }).join("")}
          </div>
        `;
}

function renderProgressModal() {
  const host = document.getElementById("progressModalBody");
  if (!host) return;
  touchStudyDay(true);
  const xp = Number(state.xp) || 0;
  const rank = getScholarRank(xp);
  const totalMastered = Object.keys(state.masteredWords || {}).length;
  const totalLessonsDone = Object.keys(state.completed || {}).length;
  const daily = state.dailyXp || {};
  const studyDays = state.studyDays || {};
  const todayKey = getLocalDateKey();
  const todayXp = daily[todayKey] || 0;
  const dailyGoal = Number(state.dailyGoalXp) || 30;
  const goalPct = Math.min(100, Math.round((todayXp / dailyGoal) * 100));
  const rankSpan = rank.nextXp ? (rank.nextXp - rank.minXp) : 1;
  const rankPct = rank.nextXp ? Math.min(100, Math.max(4, Math.round(((xp - rank.minXp) / rankSpan) * 100))) : 100;

  const needBookStats = BOOK_ORDER.some((id) => !curriculum[id]);
  if (needBookStats) {
    ensureAllBooksLoaded().then(() => {
      const m = document.getElementById("progressModal");
      if (m && !m.classList.contains("hidden")) renderProgressModal();
    });
  }
  const bookCardsHtml = BOOK_ORDER.map((bId) => {
    const meta = BOOK_META[bId] || curriculum[bId];
    if (!meta) return "";
    const b = curriculum[bId];
    const doneLessons = countCompletedForBook(bId);
    const pct = Math.round((doneLessons / meta.totalLessons) * 100);
    let bookWords = 0, bookMastered = 0;
    if (b && b.lessons) {
      b.lessons.forEach((l) => (l.vocab || []).forEach((v) => {
        bookWords++;
        if (state.masteredWords && state.masteredWords[v.hanzi]) bookMastered++;
      }));
    }
    return `
            <div class="roadmap-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${escapeHtml(meta.shortName)}</strong>
                <span class="drill-idx">${doneLessons}/${meta.totalLessons} bài</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(meta.badge)}</div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div style="font-size:12px;color:var(--text-muted);">Từ đã thuộc: <strong>${b ? bookMastered : "—"}</strong>${b ? `/${bookWords}` : ""}</div>
              <button type="button" class="btn-pill primary" data-prog-jump="${bId}" style="margin-top:auto;">Vào học ${ico("arrowRight")}</button>
            </div>
          `;
  }).join("");

  // Build 7-day rolling streak strip ending today (local calendar days)
  const viDays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const weekStripHtml = [];
  for (let offset = 6; offset >= 0; offset--) {
    const key = shiftLocalDateKey(todayKey, -offset);
    const dParts = key.split("-").map(Number);
    const dObj = new Date(dParts[0], dParts[1] - 1, dParts[2]);
    const dayLbl = offset === 0 ? "Nay" : viDays[dObj.getDay()];
    const pts = daily[key] || 0;
    const active = pts > 0 || !!studyDays[key];
    weekStripHtml.push(`
            <div class="week-day-pill ${active ? "active" : ""} ${offset === 0 ? "is-today" : ""}" title="${key}${pts ? `: ${pts} XP` : ""}">
              <span class="week-day-lbl">${dayLbl}</span>
              <span class="week-day-dot">${active ? ico("check") : ""}</span>
              <span class="week-day-xp">${pts > 0 ? `${pts}xp` : active ? "Có học" : "—"}</span>
            </div>
          `);
  }

  // Build 16-week (112-day) local calendar heatmap ending today — aligned cleanly without overflow
  const cellsHtml = [];
  for (let offset = 111; offset >= 0; offset--) {
    const iso = shiftLocalDateKey(todayKey, -offset);
    const pts = daily[iso] || 0;
    const studied = !!studyDays[iso];
    const lvl = pts >= 40 ? "hm-l3" : pts >= 15 ? "hm-l2" : (pts > 0 || studied) ? "hm-l1" : "";
    const todayCls = offset === 0 ? "is-today" : "";
    cellsHtml.push(`<div class="hm-cell ${lvl} ${todayCls}" title="${iso}: ${pts} XP${studied && !pts ? " (đã truy cập)" : ""}"></div>`);
  }

  host.innerHTML = `
          <div class="rank-banner">
            <div style="flex:1;min-width:220px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                <span class="pos-tag" style="background:var(--primary-soft);color:var(--primary);">${rank.level}</span>
                <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">Danh hiệu</span>
              </div>
              <div style="font-size:23px;font-weight:800;letter-spacing:-0.02em;">${rank.title}</div>
              <div style="font-size:12.5px;color:var(--text-muted);margin:3px 0 8px;">
                ${rank.nextXp ? `Còn <strong>${rank.nextXp - xp} XP</strong> để lên cấp tiếp theo` : "Đã đạt danh hiệu cao nhất"}
              </div>
              <div class="progress-track" style="height:6px;max-width:260px;"><div class="progress-fill" style="width:${rankPct}%"></div></div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px;">Mục tiêu hôm nay: <strong>${todayXp}/${dailyGoal} XP</strong> (${goalPct}%)</div>
            </div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;text-align:center;">
              <div>
                <div style="font-size:22px;font-weight:800;color:var(--accent);display:flex;align-items:center;justify-content:center;gap:4px;">${ico("flame", "flame-ico")} ${state.streak}</div>
                <div style="font-size:11.5px;color:var(--text-muted);">Chuỗi ngày</div>
                <div style="font-size:11px;color:var(--text-soft);">Kỷ lục: ${state.longestStreak || state.streak}</div>
              </div>
              <div><div style="font-size:22px;font-weight:800;color:var(--primary);">${xp}</div><div style="font-size:11.5px;color:var(--text-muted);">Tổng XP</div></div>
              <div><div style="font-size:22px;font-weight:800;color:var(--success);">${totalMastered}</div><div style="font-size:11.5px;color:var(--text-muted);">Từ đã thuộc</div></div>
              <div><div style="font-size:22px;font-weight:800;">${totalLessonsDone}/${TOTAL_LESSONS}</div><div style="font-size:11.5px;color:var(--text-muted);">Bài đã học</div></div>
            </div>
          </div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">7 ngày gần nhất</strong>
          <div class="week-strip">${weekStripHtml.join("")}</div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">Lộ trình ${BOOK_ORDER.length} tập HSK 3.0</strong>
          <div class="roadmap-grid">${bookCardsHtml}</div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">Nhật ký học tập 16 tuần gần nhất</strong>
          <div class="heatmap-wrap">
            <div class="heatmap-grid">${cellsHtml.join("")}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:11.5px;color:var(--text-muted);margin-top:8px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span>Ít</span>
                <span class="hm-cell"></span>
                <span class="hm-cell hm-l1"></span>
                <span class="hm-cell hm-l2"></span>
                <span class="hm-cell hm-l3"></span>
                <span>Nhiều XP</span>
              </div>
              <span>Ô viền cam là hôm nay (${todayKey})</span>
            </div>
          </div>
        `;
}

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initTools() {
  document.addEventListener("pointerdown", (ev) => {
    if (!ev.target) return;
    if (ev.target.id === "writePad") {
      ev.preventDefault();
      stopStrokeAnim();
      const ov = document.getElementById("writeStrokeOverlay");
      if (ov) ov.classList.add("hidden");
      try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
      const k = writeKey();
      (writeStore[k] = writeStore[k] || []).push([canvasPoint(ev.target, ev)]);
      writeDrawing = k;
      redrawWritePad();
    } else if (ev.target.id === "studyMemoCanvas" && memoState.open && memoState.tool !== "cursor") {
      ev.preventDefault();
      try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
      const r = ev.target.getBoundingClientRect();
      const pt = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      const cfg = memoToolConfig(memoState.tool);
      const k = memoKey();
      (memoStore[k] = memoStore[k] || []).push({
        color: cfg.color,
        width: cfg.width,
        alpha: cfg.alpha,
        comp: cfg.comp,
        pts: [[Math.round(pt.x), Math.round(pt.y)]],
      });
      memoDrawingActive = true;
      redrawStudyMemo();
    } else if (ev.target.id === "charMiniPad") {
      ev.preventDefault();
      try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
      charInspectorState.strokes.push([canvasPoint(ev.target, ev)]);
      charMiniDrawing = true;
      redrawCharMiniPad();
    }
  });
  document.addEventListener("pointermove", (ev) => {
    if (!ev.target) return;
    if (writeDrawing && ev.target.id === "writePad") {
      const arr = writeStore[writeDrawing];
      if (!arr || !arr.length) return;
      arr[arr.length - 1].push(canvasPoint(ev.target, ev));
      redrawWritePad();
    } else if (memoDrawingActive && ev.target.id === "studyMemoCanvas") {
      const arr = memoStore[memoKey()];
      if (!arr || !arr.length) return;
      const r = ev.target.getBoundingClientRect();
      const pt = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      arr[arr.length - 1].pts.push([Math.round(pt.x), Math.round(pt.y)]);
      redrawStudyMemo();
    } else if (charMiniDrawing && ev.target.id === "charMiniPad") {
      const arr = charInspectorState.strokes;
      if (!arr.length) return;
      arr[arr.length - 1].push(canvasPoint(ev.target, ev));
      redrawCharMiniPad();
    }
  });
  document.addEventListener("pointerup", endWriteStroke);
  document.addEventListener("pointercancel", endWriteStroke);
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: ô tra nhanh từ (word peek) và nút tra từ điển; đóng ô tra khi bấm ra ngoài.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleWordPeekClick(e) {
  if (e.target.closest("#btnCloseWordPeek")) {
    closeWordPeekPopover();
    return true;
  }
  const dictWordEl = e.target.closest("[data-dict-word]");
  if (dictWordEl) {
    e.stopPropagation();
    openWordPeekPopover(dictWordEl.dataset.dictWord, dictWordEl);
    return true;
  }
  if (!e.target.closest("#wordPeekPopover")) {
    closeWordPeekPopover();
  }
  const searchDictBtn = e.target.closest("[data-search-dict-word]");
  if (searchDictBtn) {
    document.getElementById("searchModal").classList.add("hidden");
    openWordPeekPopover(searchDictBtn.dataset.searchDictWord, null);
    return true;
  }
  return false;
}

// Click: nút sao lưu từ vào Sổ tay [data-save-word].
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleSaveWordClick(e) {
  // Save vocab star
  const starBtn = e.target.closest("[data-save-word]");
  if (starBtn) {
    const obj = JSON.parse(starBtn.dataset.saveWord);
    const idx = state.savedWords.findIndex((w) => w.hanzi === obj.hanzi);
    if (idx >= 0) state.savedWords.splice(idx, 1);
    else {
      state.savedWords.unshift(obj);
      addXp(5);
    }
    saveState();
    updateHeaderStats();
    renderTabContent();
    if (state.view === "shadowing") {
      const vStrip = document.getElementById("shVocabStripCard");
      const activeVid = getActiveShadowingVideo();
      if (vStrip && activeVid) vStrip.innerHTML = renderShadowingVocabStripHtml(activeVid);
      if (typeof refreshShadowingCoverageUi === "function") refreshShadowingCoverageUi();
    }
    if (!document.getElementById("charModal").classList.contains("hidden")) renderCharModalBody();
    const pop = document.getElementById("wordPeekPopover");
    if (pop && !pop.classList.contains("hidden") && wordPeekState.word) {
      pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
    }
    return true;
  }
  return false;
}

// Click: memo vẽ trên bài (mở/đóng, chọn bút, hoàn tác, xoá).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleMemoClick(e) {
  // Study Memo Overlay controls (Floating Right-Edge Dock + Canvas)
  if (e.target.closest("#btnToggleMemo") || e.target.closest("#btnCloseMemo")) {
    memoState.open = Boolean(e.target.closest("#btnToggleMemo")) ? !memoState.open : false;
    renderTabContent();
    return true;
  }
  const memoToolBtn = e.target.closest("[data-memo-tool]");
  if (memoToolBtn) {
    memoState.tool = memoToolBtn.dataset.memoTool;
    renderFloatingMemoDock();
    const cv = document.getElementById("studyMemoCanvas");
    if (cv) cv.classList.toggle("cursor-mode", !memoState.open || memoState.tool === "cursor");
    return true;
  }
  if (e.target.closest("#btnMemoUndo")) {
    const k = memoKey();
    if (memoStore[k] && memoStore[k].length) {
      memoStore[k].pop();
      saveMemoStore();
      redrawStudyMemo();
    }
    return true;
  }
  if (e.target.closest("#btnMemoClear")) {
    delete memoStore[memoKey()];
    saveMemoStore();
    redrawStudyMemo();
    return true;
  }
  return false;
}

// Click: cửa sổ tra chữ Hán (mở, nét viết động, ô viết mini, lưu Sổ tay, nhảy tới bài).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleCharModalClick(e) {
  // Character Quick Inspector controls
  const charSpan = e.target.closest("[data-inspect-char]");
  if (charSpan) {
    closeWordPeekPopover();
    openCharModal(charSpan.dataset.inspectChar);
    return true;
  }
  if (e.target.id === "btnCloseCharModal" || e.target.id === "charModal") {
    stopStrokeAnim();
    charFamilyUiState.history = [];
    document.getElementById("charModal").classList.add("hidden");
    return true;
  }
  if (e.target.closest("[data-char-back]")) {
    const prev = charFamilyUiState.history.pop();
    if (prev) openCharModal(prev, { fromBack: true });
    return true;
  }
  const famFilterBtn = e.target.closest("[data-fam-filter]");
  if (famFilterBtn) {
    charFamilyUiState.filter = famFilterBtn.dataset.famFilter || "all";
    charFamilyUiState.expanded = false;
    const famHost = document.getElementById("tdhFamHost");
    if (famHost) {
      const ch = charInspectorState.char;
      const idxData = getCharIndex();
      const rad = idxData.radicalByChar[ch];
      const singleEntry = idxData.wordExact[ch];
      const pyList = singleEntry ? [singleEntry.pinyin] : (idxData.pinyinHints[ch] || (rad ? [rad.py] : []));
      famHost.outerHTML = renderHanziFamilySection(ch, rad, pyList);
    }
    return true;
  }
  if (e.target.closest("[data-fam-expand]")) {
    charFamilyUiState.expanded = !charFamilyUiState.expanded;
    const famHost = document.getElementById("tdhFamHost");
    if (famHost) {
      const ch = charInspectorState.char;
      const idxData = getCharIndex();
      const rad = idxData.radicalByChar[ch];
      const singleEntry = idxData.wordExact[ch];
      const pyList = singleEntry ? [singleEntry.pinyin] : (idxData.pinyinHints[ch] || (rad ? [rad.py] : []));
      famHost.outerHTML = renderHanziFamilySection(ch, rad, pyList);
    }
    return true;
  }
  if (e.target.id === "btnCharReplayStroke") {
    charInspectorState.mode = "stroke";
    charInspectorState.stepIdx = 0;
    playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
    return true;
  }
  if (e.target.id === "btnCharStepStroke") {
    const d = getCharStrokeData(charInspectorState.char);
    if (d && d.s.length) {
      const nextIdx = (charInspectorState.stepIdx + 1) % d.s.length;
      charInspectorState.mode = "stroke";
      playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, nextIdx, false);
    }
    return true;
  }
  if (e.target.id === "btnCharToggleMode") {
    stopStrokeAnim();
    charInspectorState.mode = charInspectorState.mode === "draw" ? "stroke" : "draw";
    renderCharModalBody();
    if (charInspectorState.mode === "stroke") {
      playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
    }
    return true;
  }
  const strokeStepBtn = e.target.closest("[data-stroke-step]");
  if (strokeStepBtn) {
    const step = Number(strokeStepBtn.dataset.strokeStep);
    if (charInspectorState.mode !== "stroke") {
      charInspectorState.mode = "stroke";
      charInspectorState.stepIdx = step;
      renderCharModalBody();
    }
    playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, step, false);
    return true;
  }
  if (e.target.id === "btnWriteAnimate" || e.target.closest("[data-write-step]")) {
    const l = getCurrentLesson();
    const wv = l && l.vocab[vocabLabState.writeIdx % l.vocab.length];
    const wchars = wv ? Array.from(wv.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch)) : [];
    const curCh = wchars[vocabLabState.writeCharIdx] || wchars[0];
    const ov = document.getElementById("writeStrokeOverlay");
    const stepBtn = e.target.closest("[data-write-step]");
    if (curCh && ov) {
      ov.classList.remove("hidden");
      if (stepBtn) {
        playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, Number(stepBtn.dataset.writeStep), false, () => ov.classList.add("hidden"));
      } else {
        playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, 0, true, () => ov.classList.add("hidden"));
      }
    }
    return true;
  }
  if (e.target.id === "btnCharMiniClear") {
    charInspectorState.strokes = [];
    redrawCharMiniPad();
    return true;
  }
  if (e.target.id === "btnCharMiniGhost") {
    charInspectorState.showGhost = !charInspectorState.showGhost;
    renderCharModalBody();
    return true;
  }
  if (e.target.id === "btnCharSaveNotebook") {
    const ch = charInspectorState.char;
    const idxData = getCharIndex();
    const ex = idxData.wordExact[ch];
    const rad = idxData.radicalByChar[ch];
    const py = ex ? ex.pinyin : ((idxData.pinyinHints[ch] && idxData.pinyinHints[ch][0]) || (rad ? rad.py : "—"));
    const vi = ex ? ex.vi : (rad ? `Bộ ${rad.hv}: ${rad.vi}` : "Chữ Hán tra nhanh");
    const existingIdx = state.savedWords.findIndex((w) => w.hanzi === ch);
    if (existingIdx >= 0) state.savedWords.splice(existingIdx, 1);
    else {
      state.savedWords.unshift({ hanzi: ch, pinyin: py, vi, source: "Tra chữ nhanh" });
      addXp(5);
    }
    saveState();
    updateHeaderStats();
    renderCharModalBody();
    return true;
  }
  if (e.target.id === "btnCharJumpWrite") {
    const vIdx = Number(e.target.dataset.vidx);
    const l = getCurrentLesson();
    if (l && l.vocab[vIdx]) {
      const wchars = Array.from(l.vocab[vIdx].hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
      const cIdx = Math.max(0, wchars.indexOf(charInspectorState.char));
      vocabLabState.writeIdx = vIdx;
      vocabLabState.writeCharIdx = cIdx;
    }
    vocabLabState.subMode = "write";
    state.activeTab = "vocab";
    document.getElementById("charModal").classList.add("hidden");
    saveState();
    renderTabContent();
    return true;
  }
  const charJumpBtn = e.target.closest("[data-char-jump-book]");
  if (charJumpBtn) {
    document.getElementById("charModal").classList.add("hidden");
    selectBook(charJumpBtn.dataset.charJumpBook, Number(charJumpBtn.dataset.charJumpLesson), "lesson");
    return true;
  }
  return false;
}

// Click: Print Studio A4.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handlePrintStudioClick(e) {
  // Print Studio A4 controls
  const openPsBtn = e.target.closest("[data-open-print-studio]");
  if (openPsBtn) {
    openPrintStudio(openPsBtn.dataset.openPrintStudio);
    return true;
  }
  if (e.target.id === "btnClosePrintStudio" || e.target.id === "printStudioModal") {
    document.getElementById("printStudioModal").classList.add("hidden");
    return true;
  }
  if (e.target.id === "btnExecutePrintA4") {
    executePrintA4();
    return true;
  }
  const psPropBtn = e.target.closest("[data-ps-prop]");
  if (psPropBtn) {
    printStudioState[psPropBtn.dataset.psProp] = psPropBtn.dataset.psVal;
    renderPrintStudioModal();
    return true;
  }
  return false;
}

// Click: cửa sổ Cài đặt (ngôn ngữ, font, cỡ chữ, giao diện, tốc độ, kiểu, âm hiệu ứng).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleSettingsClick(e) {
  // Settings Modal controls
  if (e.target.closest("#btnOpenSettings")) {
    closeMobileDrawer();
    renderSettingsModal();
    document.getElementById("settingsModal").classList.remove("hidden");
    return true;
  }
  if (e.target.id === "btnCloseSettings" || e.target.id === "settingsModal") {
    document.getElementById("settingsModal").classList.add("hidden");
    return true;
  }
  const setLangBtn = e.target.closest("[data-set-lang]");
  if (setLangBtn) {
    state.uiLang = setLangBtn.dataset.setLang;
    saveState();
    renderAll();
    renderSettingsModal();
    return true;
  }
  const setFontViBtn = e.target.closest("[data-set-fontvi]");
  if (setFontViBtn) {
    state.fontVi = setFontViBtn.dataset.setFontvi;
    saveState();
    applyAppearance();
    renderSettingsModal();
    return true;
  }
  const setFontZhBtn = e.target.closest("[data-set-fontzh]");
  if (setFontZhBtn) {
    state.fontZh = setFontZhBtn.dataset.setFontzh;
    saveState();
    applyAppearance();
    renderSettingsModal();
    return true;
  }
  const setScaleBtn = e.target.closest("[data-set-scale]");
  if (setScaleBtn) {
    state.fontScale = Number(setScaleBtn.dataset.setScale);
    saveState();
    applyAppearance();
    renderSettingsModal();
    return true;
  }
  const setThemeBtn = e.target.closest("[data-set-theme]");
  if (setThemeBtn) {
    state.theme = setThemeBtn.dataset.setTheme;
    saveState();
    applyTheme();
    renderSettingsModal();
    return true;
  }
  const setRateBtn = e.target.closest("[data-set-rate]");
  if (setRateBtn) {
    state.speechRate = Number(setRateBtn.dataset.setRate);
    saveState();
    renderSettingsModal();
    if (state.activeTab === "study") renderTabContent();
    return true;
  }
  const setStyleBtn = e.target.closest("[data-set-style]");
  if (setStyleBtn) {
    state.uiStyle = setStyleBtn.dataset.setStyle;
    saveState();
    applyAppearance();
    renderSettingsModal();
    return true;
  }
  const setSfxBtn = e.target.closest("[data-set-sfx]");
  if (setSfxBtn) {
    state.sfx = state.sfx === false;
    if (state.sfx) playSfx("ok");
    saveState();
    renderSettingsModal();
    return true;
  }
  return false;
}

// Click: cửa sổ Tiến độ.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleProgressClick(e) {
  // Progress Dashboard & Heatmap controls
  if (e.target.closest("#streakBadge") || e.target.closest("#btnOpenProgressRail")) {
    closeMobileDrawer();
    renderProgressModal();
    document.getElementById("progressModal").classList.remove("hidden");
    return true;
  }
  if (e.target.id === "btnCloseProgress" || e.target.id === "progressModal") {
    document.getElementById("progressModal").classList.add("hidden");
    return true;
  }
  const progJumpBtn = e.target.closest("[data-prog-jump]");
  if (progJumpBtn) {
    document.getElementById("progressModal").classList.add("hidden");
    selectBook(progJumpBtn.dataset.progJump, 1, "book");
    return true;
  }
  return false;
}

// Click: cửa sổ Lộ trình.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleRoadmapClick(e) {
  // Beginner Study Roadmap Modal controls
  if (e.target.closest("#btnOpenRoadmap")) {
    closeMobileDrawer();
    renderRoadmapModal();
    document.getElementById("roadmapModal").classList.remove("hidden");
    return true;
  }
  if (e.target.id === "btnCloseRoadmap" || e.target.id === "roadmapModal") {
    document.getElementById("roadmapModal").classList.add("hidden");
    return true;
  }
  const rmActionBtn = e.target.closest("[data-roadmap-action]");
  if (rmActionBtn) {
    const act = rmActionBtn.dataset.roadmapAction;
    document.getElementById("roadmapModal").classList.add("hidden");
    if (act === "tools") {
      const thost = document.getElementById("toolsModalBody");
      if (!window.PINYIN_REF && thost) {
        thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
      } else {
        renderToolsModalBody();
      }
      document.getElementById("toolsModal").classList.remove("hidden");
      if (!window.PINYIN_REF) ensureReferenceData().then(() => renderToolsModalBody());
    } else {
      state.activeTab = act;
      selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
    }
    return true;
  }
  const rmBookBtn = e.target.closest("[data-roadmap-book]");
  if (rmBookBtn) {
    document.getElementById("roadmapModal").classList.add("hidden");
    selectBook(rmBookBtn.dataset.roadmapBook, 1, "book");
    return true;
  }
  return false;
}

// Click: cửa sổ Công cụ (Bảng tra Pinyin, bộ thủ).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleRefToolsClick(e) {
  // Reference Tools Modal controls
  if (e.target.closest("#btnOpenTools")) {
    closeMobileDrawer();
    const thost = document.getElementById("toolsModalBody");
    if (!window.PINYIN_REF && thost) {
      thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
      document.getElementById("toolsModal").classList.remove("hidden");
      ensureReferenceData().then(() => renderToolsModalBody());
    } else {
      renderToolsModalBody();
      document.getElementById("toolsModal").classList.remove("hidden");
    }
    return true;
  }
  if (e.target.id === "btnCloseTools" || e.target.id === "toolsModal") {
    document.getElementById("toolsModal").classList.add("hidden");
    return true;
  }
  const toolsTabBtn = e.target.closest("[data-tools-tab]");
  if (toolsTabBtn) {
    toolsState.tab = toolsTabBtn.dataset.toolsTab;
    renderToolsModalBody();
    return true;
  }
  const pickSylBtn = e.target.closest("[data-pick-syl]");
  if (pickSylBtn) {
    const syl = pickSylBtn.dataset.pickSyl;
    toolsState.selectedSyl = syl;
    const insp = document.getElementById("pinyinInspectorHost");
    if (insp) insp.innerHTML = renderPinyinInspectorHtml();
    const grid = document.getElementById("pinyinGridHost");
    if (grid) grid.innerHTML = renderPinyinGridHtml();
    const entry = getPinyinRef().syllables[syl];
    const ch = entry ? firstPlayableChar(entry[2]) : "";
    if (ch) speak(ch);
    return true;
  }
  const pyGrpBtn = e.target.closest("[data-py-group]");
  if (pyGrpBtn) {
    toolsState.pinyinGroup = pyGrpBtn.dataset.pyGroup;
    renderToolsModalBody();
    return true;
  }
  const radStrokeBtn = e.target.closest("[data-rad-stroke]");
  if (radStrokeBtn) {
    toolsState.radicalStrokes = radStrokeBtn.dataset.radStroke;
    document.querySelectorAll("[data-rad-stroke]").forEach((b) => {
      b.classList.toggle("primary", b.dataset.radStroke === toolsState.radicalStrokes);
    });
    const host = document.getElementById("radicalsGridHost");
    if (host) host.innerHTML = renderRadicalsGridHtml();
    return true;
  }
  return false;
}

// Click: cửa sổ Tìm kiếm.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleSearchClick(e) {
  // Search Modal controls
  if (e.target.closest("#btnOpenSearch")) {
    closeMobileDrawer();
    document.getElementById("searchModal").classList.remove("hidden");
    const sInp = document.getElementById("searchInput");
    sInp.value = "";
    renderSearchResults("");
    sInp.focus();
    if (!window.EXTENDED_DICT || BOOK_ORDER.some((id) => !curriculum[id])) {
      Promise.all([ensureExtendedDict(), ensureAllBooksLoaded()]).then(() => {
        if (!document.getElementById("searchModal").classList.contains("hidden")) {
          renderSearchResults(sInp.value || "");
        }
      });
    }
    return true;
  }
  if (e.target.id === "btnCloseSearch" || e.target.id === "searchModal") {
    document.getElementById("searchModal").classList.add("hidden");
    return true;
  }
  const jumpBtn = e.target.closest("[data-jump-book]");
  if (jumpBtn) {
    document.getElementById("searchModal").classList.add("hidden");
    selectBook(jumpBtn.dataset.jumpBook, Number(jumpBtn.dataset.jumpLesson), "lesson");
    return true;
  }
  return false;
}

// Click: cửa sổ Sổ tay.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleNotebookClick(e) {
  // Notebook Modal controls
  if (e.target.closest("#btnOpenNotebook")) {
    closeMobileDrawer();
    renderNotebook();
    document.getElementById("notebookModal").classList.remove("hidden");
    return true;
  }
  if (e.target.id === "btnCloseNotebook" || e.target.id === "notebookModal") {
    document.getElementById("notebookModal").classList.add("hidden");
    return true;
  }
  if (e.target.id === "btnPrintNotebook") {
    printNotebookA4();
    return true;
  }
  const delNb = e.target.closest("[data-del-notebook]");
  if (delNb) {
    const kind = delNb.dataset.delNotebook;
    const idx = Number(delNb.dataset.idx);
    if (kind === "custom") state.customWords.splice(idx, 1);
    else state.savedWords.splice(idx, 1);
    saveState();
    updateHeaderStats();
    renderNotebook();
    if (state.activeTab === "study" || state.activeTab === "vocab") renderTabContent();
    return true;
  }
  return false;
}
