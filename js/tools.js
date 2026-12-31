// Tiếng Trung Dễ Hiểu · js/tools.js — Công cụ & cửa sổ: memo vẽ trên bài + listener pointerdown/move/up/cancel (gắn trong initTools), Bảng tra Pinyin/bộ thủ, Tìm kiếm, Sổ tay, tra chữ & từ điển, nét viết động, cửa sổ chữ Hán, Print Studio, Cài đặt, Lộ trình, Tiến độ. Cuối tệp: xử lý click của mảng này (handleWordPeekClick, handleSaveWordClick, handleMemoClick, handleCharModalClick, handlePrintStudioClick, handleSettingsClick, handleProgressClick, handleRoadmapClick, handleRefToolsClick, handleSearchClick, handleNotebookClick), gọi từ listener click trong main.js. Hộp Ôn 5 phút SRS (phiếu 014: openDailyReviewModal, buildDailyReviewQueue, handleDailyReviewClick, handleDailyReviewKeydown) nằm sau handlePlacementClick.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: lessonKey, state, studyTextState, memoStore, memoState, ico … (+30),
//     loadDataScriptOnce, recordVocabSrs, computeSrsNext, normalizeSrsEntry, pruneDailyReviewDone, collectSrsLearnedWords (phiếu 014)
//   - ui.js: UI_LANG_OPTIONS, FONT_VI_OPTIONS, FONT_ZH_OPTIONS, updateHeaderStats, closeMobileDrawer, applyAppearance … (+1)
//   - home.js: isWordSaved, renderHomeView, tdhCollectHomeAlexTips, tdhDailyAlexTipBase (phiếu 014)
//   - lesson.js: shuffleArr, formatGrammarInline (phiếu 014)
//   - vocab.js: writeDrawing, writeKey, writeStore, canvasPoint, redrawWritePad
//   - shadowing.js: getActiveShadowingVideo, renderShadowingVocabStripHtml
//   - ai.js: getAiFabMode, setAiFabMode, openAiTutorPanel (phiếu 015, hàng Trợ lý AI trong Cài đặt)
//   - mistakes.js: mkPickDailyMistakes, mkDataReady, mkEnsureData, mkResolveItem, mkQuestionParts, mkIsCorrect, mkIsTyping,
//     mkSpeakItem, recordMistakeSrs (phiếu 018: Hộp Ôn trộn tối đa 2 câu lỗi sai đến hạn)
"use strict";

/* Study Memo Overlay Drawing */
let memoDrawingActive = false;
let charMiniDrawing = false;
let charPairDrawingSlot = -1;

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

function redrawCharPairPad(slot) {
  const cv = document.getElementById(`charPairPad_${slot}`);
  if (!cv) return;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 11;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim() || "#111";
  const list = (charInspectorState.pairStrokes && charInspectorState.pairStrokes[slot]) || [];
  list.forEach((st) => {
    ctx.beginPath();
    st.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y);
    ctx.stroke();
  });
}

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initTools())
const endWriteStroke = () => {
  const endedWriteKey = writeDrawing;
  writeDrawing = null;
  if (endedWriteKey) onWriteStrokeEnd(endedWriteKey); // chấm nét viết tay (js/vocab.js)
  if (memoDrawingActive) {
    memoDrawingActive = false;
    saveMemoStore();
  }
  charMiniDrawing = false;
  charPairDrawingSlot = -1;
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

/* Notebook Modal + Print A4 (renderNotebook & handleNotebookClick đã chuyển sang js/notebook.js) */
function getAllNotebookWords() {
  return [
    ...state.customWords.map((w, i) => ({ ...w, custom: true, idx: i })),
    ...state.savedWords.map((w, i) => ({ ...w, custom: false, idx: i })),
  ];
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
const wordPeekState = { word: "", saveOpen: false, draftDeck: "", lastDeck: "", anchorEl: null };

function findNotebookWordByHanzi(hanzi) {
  const hz = String(hanzi || "").trim();
  if (!hz) return null;
  const savedIdx = Array.isArray(state.savedWords) ? state.savedWords.findIndex((w) => w && w.hanzi === hz) : -1;
  if (savedIdx >= 0) return { kind: "saved", idx: savedIdx, word: state.savedWords[savedIdx] };
  const customIdx = Array.isArray(state.customWords) ? state.customWords.findIndex((w) => w && w.hanzi === hz) : -1;
  if (customIdx >= 0) return { kind: "custom", idx: customIdx, word: state.customWords[customIdx] };
  return null;
}

function getNotebookDeckNames() {
  const map = new Map();
  getAllNotebookWords().forEach((w, orderIdx) => {
    const name = String(w && w.source ? w.source : "Tự thêm").trim() || "Tự thêm";
    const ts = Number(w && w.addedAt) || 0;
    const prev = map.get(name);
    if (!prev) map.set(name, { name, lastAt: ts, firstOrder: orderIdx });
    else if (ts > prev.lastAt) prev.lastAt = ts;
  });
  return Array.from(map.values())
    .sort((a, b) => (b.lastAt - a.lastAt) || (a.firstOrder - b.firstOrder))
    .map((d) => d.name);
}

function getContextReadingDeckName(entry) {
  if (typeof isReaderOpen === "function" && isReaderOpen() && typeof readerGetSaveDeckName === "function") {
    return readerGetSaveDeckName();
  }
  if (state && state.view === "shadowing" && typeof getActiveShadowingVideo === "function") {
    const vid = getActiveShadowingVideo();
    if (vid && vid.title) {
      const shortT = String(vid.title).trim().slice(0, 32);
      return `Shadowing: ${shortT}${String(vid.title).trim().length > 32 ? "…" : ""}`;
    }
    return "Shadowing";
  }
  if (state && state.view === "lesson") {
    const b = typeof getCurrentBook === "function" ? getCurrentBook() : null;
    const l = typeof getCurrentLesson === "function" ? getCurrentLesson() : null;
    if (b && l) {
      return `${b.shortName} B${formatLessonDisplayNum(b.id, l.lesson)}`;
    }
  }
  if (wordPeekState.lastDeck) return wordPeekState.lastDeck;
  if (entry && entry.source) return entry.source;
  return "Tra nhanh";
}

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
  wordPeekState.saveOpen = false;
  wordPeekState.draftDeck = "";
  wordPeekState.anchorEl = null;
  document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
  const pop = document.getElementById("wordPeekPopover");
  if (pop) pop.classList.add("hidden");
}

function repositionWordPeekPopover() {
  const pop = document.getElementById("wordPeekPopover");
  if (!pop || pop.classList.contains("hidden")) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const popRect = pop.getBoundingClientRect();
  const pw = popRect.width || 330;
  const ph = popRect.height || 180;
  const anchorEl = wordPeekState.anchorEl;
  let left = Math.round((vw - pw) / 2);
  let top = Math.round(vh * 0.22);
  if (anchorEl && anchorEl.getBoundingClientRect && document.body.contains(anchorEl)) {
    const r = anchorEl.getBoundingClientRect();
    left = Math.max(12, Math.min(vw - pw - 12, Math.round(r.left + r.width / 2 - pw / 2)));
    top = r.bottom + 8;
    if (top + ph > vh - 12) {
      top = Math.max(12, r.top - ph - 8);
    }
  } else {
    top = Math.max(12, Math.min(vh - ph - 12, top));
  }
  if (top + ph > vh - 12) top = Math.max(12, vh - ph - 12);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

function commitPeekSaveWord(rawDeckName) {
  const word = wordPeekState.word;
  if (!word) return;
  const entry = lookupDictEntry(word);
  const deckName = String(rawDeckName || "").trim().slice(0, 80) || getContextReadingDeckName(entry) || "Tự thêm";
  const found = findNotebookWordByHanzi(word);
  const now = Date.now();
  if (found) {
    found.word.source = deckName;
    found.word.addedAt = now;
  } else {
    state.savedWords.unshift({
      hanzi: word,
      pinyin: entry ? entry.pinyin : "",
      vi: entry ? entry.vi : "",
      source: deckName,
      addedAt: now,
    });
    addXp(5);
  }
  wordPeekState.lastDeck = deckName;
  wordPeekState.saveOpen = false;
  wordPeekState.draftDeck = deckName;
  if (typeof isReaderOpen === "function" && isReaderOpen() && typeof readerSetSaveDeckName === "function") {
    readerSetSaveDeckName(deckName);
  }
  saveState();
  updateHeaderStats();
  if (typeof isReaderOpen === "function" && isReaderOpen() && typeof renderReaderOutputOnly === "function") {
    renderReaderOutputOnly();
  }
  if (state.view === "lesson") renderTabContent();
  if (state.view === "shadowing") {
    const vStrip = document.getElementById("shVocabStripCard");
    const activeVid = typeof getActiveShadowingVideo === "function" ? getActiveShadowingVideo() : null;
    if (vStrip && activeVid) vStrip.innerHTML = renderShadowingVocabStripHtml(activeVid);
    if (typeof refreshShadowingCoverageUi === "function") refreshShadowingCoverageUi();
  }
  const pop = document.getElementById("wordPeekPopover");
  if (pop && !pop.classList.contains("hidden")) {
    pop.innerHTML = renderWordPeekHtml(word);
    repositionWordPeekPopover();
  }
}

function unsavePeekWord() {
  const word = wordPeekState.word;
  if (!word) return;
  const sIdx = state.savedWords.findIndex((w) => w && w.hanzi === word);
  if (sIdx >= 0) state.savedWords.splice(sIdx, 1);
  else {
    const cIdx = state.customWords.findIndex((w) => w && w.hanzi === word);
    if (cIdx >= 0) state.customWords.splice(cIdx, 1);
  }
  wordPeekState.saveOpen = false;
  saveState();
  updateHeaderStats();
  if (typeof isReaderOpen === "function" && isReaderOpen() && typeof renderReaderOutputOnly === "function") {
    renderReaderOutputOnly();
  }
  if (state.view === "lesson") renderTabContent();
  const pop = document.getElementById("wordPeekPopover");
  if (pop && !pop.classList.contains("hidden")) {
    pop.innerHTML = renderWordPeekHtml(word);
    repositionWordPeekPopover();
  }
}

function renderWordPeekHtml(word) {
  const entry = lookupDictEntry(word);
  const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const firstCh = chars[0] || word;
  const found = findNotebookWordByHanzi(word);
  const saved = Boolean(found);
  const savedDeck = found ? (String(found.word.source || "Tự thêm").trim() || "Tự thêm") : "";
  const suggestedDeck = getContextReadingDeckName(entry);
  const draftDeck = wordPeekState.saveOpen ? (wordPeekState.draftDeck !== "" ? wordPeekState.draftDeck : (savedDeck || suggestedDeck)) : (savedDeck || suggestedDeck);
  const existingDecks = getNotebookDeckNames();
  const quickDecks = [];
  if (suggestedDeck && !quickDecks.includes(suggestedDeck)) quickDecks.push(suggestedDeck);
  existingDecks.forEach((d) => {
    if (quickDecks.length < 6 && !quickDecks.includes(d)) quickDecks.push(d);
  });

  const charChips = chars.length > 1 ? `
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
            <span style="font-size:11.5px;color:var(--text-muted);align-self:center;">Xem nét:</span>
            <button type="button" class="btn-pill tdh-peek-pair-chip" data-inspect-word="${escapeHtml(word)}" style="padding:2px 8px;font-size:12px;" title="Xem nét ${chars.length} chữ cùng lúc"><span class="zh" style="font-weight:700;">${escapeHtml(chars.slice(0, 2).join("·"))}${chars.length > 2 ? "…" : ""}</span> <span style="font-size:10.5px;">(${chars.length} chữ)</span></button>
            ${chars.map((c) => {
        const ce = lookupDictEntry(c);
        return `<button type="button" class="btn-pill" data-inspect-char="${escapeHtml(c)}" data-inspect-word-ctx="${escapeHtml(word)}" style="padding:2px 8px;font-size:12px;" title="${ce ? escapeHtml(ce.pinyin + " — " + ce.vi) : "Xem chữ " + c}"><span class="zh" style="font-weight:700;">${escapeHtml(c)}</span>${ce && ce.pinyin ? ` <span style="color:var(--primary);font-size:11px;">${escapeHtml(ce.pinyin)}</span>` : ""}</button>`;
      }).join("")}
          </div>
        ` : "";

  const savedBadgeHtml = saved && !wordPeekState.saveOpen ? `
          <div class="tdh-peek-saved-row">
            <span class="tdh-peek-saved-badge" title="Đang lưu trong bài ${escapeHtml(savedDeck)}">📁 ${escapeHtml(savedDeck)}</span>
            <button type="button" class="tdh-peek-link-btn" data-peek-open-nb="${escapeHtml(savedDeck)}">Mở bài →</button>
          </div>
        ` : "";

  const savePanelHtml = wordPeekState.saveOpen ? `
          <div class="tdh-peek-save-panel">
            <div class="tdh-peek-save-head">
              <label for="peekSaveDeckInput">${saved ? "Chuyển từ sang bài:" : "Lưu vào bài riêng:"}</label>
              <button type="button" class="tdh-peek-new-btn" data-peek-new-deck="1" title="Đặt tên bài mới">＋ Bài mới</button>
            </div>
            <input type="text" id="peekSaveDeckInput" class="text-input tdh-peek-deck-input" value="${escapeHtml(draftDeck)}" placeholder="Nhập tên bài mới (vd: Bài đọc 1)..." maxlength="80" autocomplete="off" />
            ${quickDecks.length ? `
              <div class="tdh-peek-deck-chips">
                ${quickDecks.map((d) => `<button type="button" class="tdh-peek-dchip${d === draftDeck ? " is-active" : ""}" data-peek-pick-deck="${escapeHtml(d)}">${escapeHtml(d)}</button>`).join("")}
              </div>` : ""}
            <div class="tdh-peek-save-acts">
              <button type="button" class="btn-pill primary" data-peek-save-confirm="1">${saved ? "✓ Lưu chuyển bài" : "✓ Lưu vào bài này"}</button>
              ${saved ? `<button type="button" class="btn-pill tdh-peek-unsave-btn" data-peek-unsave="1">Bỏ lưu</button>` : ""}
              <button type="button" class="btn-pill" data-peek-save-cancel="1">Hủy</button>
            </div>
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
          ${savedBadgeHtml}
          <div class="toolbar-row" style="margin-top:10px;justify-content:space-between;">
            <div class="toolbar-row" style="gap:6px;">
              <button type="button" class="audio-btn" data-speak="${escapeHtml(word)}" style="padding:4px 10px;font-size:12px;">Nghe</button>
              <button type="button" class="btn-pill ${saved ? "" : "primary"}" data-peek-save-open="1" style="padding:4px 10px;font-size:12px;">${saved ? "★ Đổi bài" : "☆ Lưu Sổ tay"}</button>
            </div>
            ${chars.length > 1
              ? `<button type="button" class="btn-pill tdh-peek-pair-btn" data-inspect-word="${escapeHtml(word)}" style="padding:4px 10px;font-size:12px;" title="Xem thứ tự nét viết ${chars.length} chữ cùng lúc">Nét viết (${chars.length})</button>`
              : `<button type="button" class="btn-pill" data-inspect-char="${escapeHtml(firstCh)}" style="padding:4px 10px;font-size:12px;">Nét viết</button>`}
          </div>
          ${savePanelHtml}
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
        repositionWordPeekPopover();
      }
    });
  }
  document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
  if (anchorEl && anchorEl.classList) anchorEl.classList.add("active-peek");
  wordPeekState.word = word;
  wordPeekState.saveOpen = false;
  wordPeekState.draftDeck = "";
  wordPeekState.anchorEl = anchorEl || null;
  pop.innerHTML = renderWordPeekHtml(word);
  pop.classList.remove("hidden");
  repositionWordPeekPopover();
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
let pairStrokeAnim = { rafIds: [0, 0], timerIds: [0, 0], runId: 0 };

function stopPairStrokeAnim() {
  pairStrokeAnim.runId += 1;
  [0, 1].forEach((slot) => {
    if (pairStrokeAnim.rafIds[slot]) {
      cancelAnimationFrame(pairStrokeAnim.rafIds[slot]);
      pairStrokeAnim.rafIds[slot] = 0;
    }
    if (pairStrokeAnim.timerIds[slot]) {
      clearTimeout(pairStrokeAnim.timerIds[slot]);
      pairStrokeAnim.timerIds[slot] = 0;
    }
  });
}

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
  stopPairStrokeAnim();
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

function getCharPairPages(wordChars) {
  const arr = Array.isArray(wordChars) ? wordChars : [];
  const pages = [];
  for (let i = 0; i < arr.length; i += 2) {
    pages.push(arr.slice(i, i + 2));
  }
  return pages;
}

function getCharPairSlice() {
  const pages = getCharPairPages(charInspectorState.wordChars);
  if (!pages.length) return [];
  const p = Math.max(0, Math.min(pages.length - 1, charInspectorState.pairPage || 0));
  charInspectorState.pairPage = p;
  return pages[p];
}

function getCharWordMeta(word) {
  if (!word) return null;
  const entry = lookupDictEntry(word);
  const srcLabel = entry ? (entry.source || entry.level || "Tra nhanh") : "Tra nhanh";
  return {
    word,
    pinyin: entry ? entry.pinyin : "",
    vi: entry ? entry.vi : "",
    level: entry ? entry.level : "",
    source: srcLabel,
    saved: isWordSaved(word),
  };
}

function buildPairStrokeStepStripHtml(ch, activeIdx, slot) {
  const d = getCharStrokeData(ch);
  if (!d || !Array.isArray(d.s) || !d.s.length) return "";
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const prevCol = isDark ? "#94a3b8" : "#334155";
  const newCol = "#c2410c";
  const ghostCol = isDark ? "#334155" : "#cbd5e1";

  return `
    <div class="char-pair-strip-wrap">
      <div class="char-pair-strip-head">
        <strong>Thứ tự nét (${d.s.length})</strong>
        <span>${d.r && d.r.length ? "Cam: nét bộ thủ · " : ""}Chạm từng ô để xem</span>
      </div>
      <div class="char-pair-strip">
        ${d.s.map((_, step) => {
          const isAct = step === activeIdx;
          return `
            <button type="button" class="stroke-step-box char-pair-step-box ${isAct ? "active" : ""}" data-pair-stroke-slot="${slot}" data-pair-stroke-step="${step}" title="Xem nét ${step + 1} của ${escapeHtml(ch)}">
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

function setPairStripActive(slot, activeIdx) {
  document.querySelectorAll(`[data-pair-stroke-slot="${slot}"]`).forEach((btn) => {
    btn.classList.toggle("active", Number(btn.getAttribute("data-pair-stroke-step")) === activeIdx);
  });
}

function animatePairSlot(runId, slot, ch, startIdx, playAll, onDone) {
  const d = getCharStrokeData(ch);
  const hostId = `charPairHost_${slot}`;
  const labelId = `charPairLabel_${slot}`;
  const hostEl = document.getElementById(hostId);
  if (!d || !Array.isArray(d.s) || !d.s.length || !hostEl) {
    if (hostEl) renderStrokeFrame(hostEl, ch, 0, 1);
    if (onDone && pairStrokeAnim.runId === runId) onDone();
    return;
  }
  const total = d.s.length;
  const start = Math.max(0, Math.min(total - 1, startIdx || 0));

  function stepStroke(cur) {
    if (pairStrokeAnim.runId !== runId) return;
    const h = document.getElementById(hostId);
    if (!h) return;
    if (!charInspectorState.pairSteps) charInspectorState.pairSteps = [0, 0];
    charInspectorState.pairSteps[slot] = cur;
    const lbl = document.getElementById(labelId);
    if (lbl) lbl.textContent = `Nét ${cur + 1}/${total}`;
    setPairStripActive(slot, cur);
    const mLen = medianLength(d.m[cur] || []);
    const dur = Math.max(320, Math.min(680, Math.round(mLen * 0.6)));
    const t0 = performance.now();

    function frame(now) {
      if (pairStrokeAnim.runId !== runId) return;
      const curHost = document.getElementById(hostId);
      if (!curHost) return;
      const t = Math.min(1, (now - t0) / dur);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      renderStrokeFrame(curHost, ch, cur, eased);
      if (t < 1) {
        pairStrokeAnim.rafIds[slot] = requestAnimationFrame(frame);
      } else if (playAll && cur + 1 < total) {
        pairStrokeAnim.timerIds[slot] = setTimeout(() => stepStroke(cur + 1), 130);
      } else if (onDone) {
        pairStrokeAnim.timerIds[slot] = setTimeout(() => {
          if (pairStrokeAnim.runId === runId) onDone();
        }, 160);
      }
    }
    pairStrokeAnim.rafIds[slot] = requestAnimationFrame(frame);
  }

  stepStroke(start);
}

function playPairStrokeSequence(mode, opts) {
  const pairChars = getCharPairSlice();
  if (!pairChars.length) return;
  if (mode === "single") {
    const slot = opts && Number.isInteger(opts.slot) ? opts.slot : 0;
    const ch = pairChars[slot];
    if (!ch) return;
    if (pairStrokeAnim.rafIds[slot]) {
      cancelAnimationFrame(pairStrokeAnim.rafIds[slot]);
      pairStrokeAnim.rafIds[slot] = 0;
    }
    if (pairStrokeAnim.timerIds[slot]) {
      clearTimeout(pairStrokeAnim.timerIds[slot]);
      pairStrokeAnim.timerIds[slot] = 0;
    }
    const runId = pairStrokeAnim.runId;
    animatePairSlot(runId, slot, ch, opts.startIdx || 0, Boolean(opts.playAll));
    return;
  }

  stopStrokeAnim();
  const runId = pairStrokeAnim.runId;
  // Reset both stages to clean initial frame before starting
  pairChars.forEach((ch, slot) => {
    const card = document.querySelector(`[data-pair-card="${slot}"]`);
    if (card) card.classList.remove("is-animating");
  });

  if (mode === "sync") {
    pairChars.forEach((ch, slot) => {
      const card = document.querySelector(`[data-pair-card="${slot}"]`);
      if (card) card.classList.add("is-animating");
      animatePairSlot(runId, slot, ch, 0, true, () => {
        const c = document.querySelector(`[data-pair-card="${slot}"]`);
        if (c) c.classList.remove("is-animating");
      });
    });
    return;
  }

  // Sequential: write slot 0 first, then slot 1
  pairChars.forEach((ch, slot) => {
    const d = getCharStrokeData(ch);
    const h = document.getElementById(`charPairHost_${slot}`);
    const lbl = document.getElementById(`charPairLabel_${slot}`);
    if (slot > 0 && d && h) {
      charInspectorState.pairSteps[slot] = 0;
      renderStrokeFrame(h, ch, 0, 0);
      if (lbl) lbl.textContent = `Chờ viết · ${d.s.length} nét`;
      setPairStripActive(slot, -1);
    }
  });

  function playNext(slot) {
    if (pairStrokeAnim.runId !== runId || slot >= pairChars.length) return;
    const card = document.querySelector(`[data-pair-card="${slot}"]`);
    if (card) card.classList.add("is-animating");
    animatePairSlot(runId, slot, pairChars[slot], 0, true, () => {
      const c = document.querySelector(`[data-pair-card="${slot}"]`);
      if (c) c.classList.remove("is-animating");
      playNext(slot + 1);
    });
  }
  playNext(0);
}

function renderCharWordBarHtml() {
  const wc = charInspectorState.wordChars || [];
  if (wc.length < 2) return "";
  const pages = getCharPairPages(wc);
  const meta = getCharWordMeta(charInspectorState.word || wc.join(""));
  const isPair = charInspectorState.viewMode === "pair";
  const curPage = charInspectorState.pairPage || 0;
  const curCh = charInspectorState.char;
  const uniqueChars = [];
  wc.forEach((c) => { if (!uniqueChars.includes(c)) uniqueChars.push(c); });

  return `
    <div class="tdh-char-word-bar">
      <div class="tdh-char-word-info">
        <span class="zh tdh-char-word-zh">${escapeHtml(meta.word)}</span>
        ${meta.pinyin ? `<span class="tdh-char-word-py">${renderColoredPinyin(meta.pinyin)}</span>` : ""}
        ${meta.vi ? `<span class="tdh-char-word-vi">${escapeHtml(meta.vi)}</span>` : ""}
        <button type="button" class="tdh-char-mini-audio" data-speak="${escapeHtml(meta.word)}" title="Nghe cả từ ${escapeHtml(meta.word)}" aria-label="Nghe cả từ ${escapeHtml(meta.word)}">${ico("volume")}</button>
      </div>
      <div class="tdh-char-word-tabs" role="tablist" aria-label="Chế độ xem nét chữ ghép">
        ${pages.map((pg, pi) => {
          const isAct = isPair && curPage === pi;
          const label = pg.join(" · ");
          return `<button type="button" class="tdh-char-wtab is-pair ${isAct ? "active" : ""}" data-char-pair-page="${pi}" role="tab" aria-selected="${isAct ? "true" : "false"}" title="Xem nét ${escapeHtml(pg.join(" và "))} cùng lúc"><span class="zh">${escapeHtml(label)}</span>${pg.length > 1 ? ` <small>2 chữ</small>` : ""}</button>`;
        }).join("")}
        <span class="tdh-char-wtab-sep" aria-hidden="true"></span>
        ${uniqueChars.map((c) => {
          const isAct = !isPair && curCh === c;
          return `<button type="button" class="tdh-char-wtab ${isAct ? "active" : ""}" data-char-single="${escapeHtml(c)}" role="tab" aria-selected="${isAct ? "true" : "false"}" title="Xem chi tiết, bộ thủ &amp; họ chữ của ${escapeHtml(c)}"><span class="zh">${escapeHtml(c)}</span></button>`;
        }).join("")}
      </div>
    </div>
  `;
}

function renderCharPairModalBody() {
  const host = document.getElementById("charModalBody");
  if (!host) return;
  const pairChars = getCharPairSlice();
  const idxData = getCharIndex();
  const wordStr = charInspectorState.word || (charInspectorState.wordChars || []).join("");
  const meta = getCharWordMeta(wordStr);
  const savePayload = escapeHtml(JSON.stringify({
    hanzi: meta.word,
    pinyin: meta.pinyin,
    vi: meta.vi,
    source: (typeof isReaderOpen === "function" && isReaderOpen() && typeof readerGetSaveDeckName === "function")
      ? readerGetSaveDeckName()
      : meta.source,
  }));
  const curLesson = getCurrentLesson();
  const inCurVocabIdx = curLesson ? curLesson.vocab.findIndex((v) => v.hanzi === wordStr || v.hanzi.includes(wordStr)) : -1;
  const anyStroke = pairChars.some((c) => {
    const info = getCharStrokeData(c);
    return Boolean(info && info.s && info.s.length);
  });
  const isDrawAll = charInspectorState.mode === "draw" || !anyStroke;
  const playMode = charInspectorState.pairPlayMode || "seq";

  const cardsHtml = pairChars.map((ch, slot) => {
    const rad = idxData.radicalByChar[ch];
    const singleEntry = idxData.wordExact[ch];
    const pyList = singleEntry
      ? [singleEntry.pinyin]
      : (idxData.pinyinHints[ch] || (rad ? [rad.py] : []));
    const hv = getFamilyCharHanViet(ch) || (rad && rad.hv ? String(rad.hv).toUpperCase() : "");
    const strokeInfo = getCharStrokeData(ch);
    const hasStrokeData = Boolean(strokeInfo && strokeInfo.s && strokeInfo.s.length);
    const isStroke = !isDrawAll && hasStrokeData;
    const stepIdx = (charInspectorState.pairSteps && charInspectorState.pairSteps[slot]) || 0;
    const subParts = [];
    if (hasStrokeData) subParts.push(`${strokeInfo.s.length} nét`);
    if (rad) subParts.push(`Bộ ${rad.hv} (${rad.ex ? String(rad.ex).slice(0, 1) : ""})`);
    else if (singleEntry && singleEntry.vi) subParts.push(singleEntry.vi.split(/[;,/]/)[0].trim());

    return `
      <article class="char-pair-card" data-pair-card="${slot}">
        <div class="char-pair-card-head">
          <div class="char-pair-card-title">
            <span class="zh char-pair-glyph">${escapeHtml(ch)}</span>
            <div class="char-pair-meta">
              <div class="char-pair-py-row">
                <span class="char-pair-py">${pyList.length ? renderColoredPinyin(pyList[0]) : '<span style="color:var(--text-muted);font-size:12px;">—</span>'}</span>
                ${hv ? `<span class="tdh-char-hv-pill">${escapeHtml(hv)}</span>` : ""}
              </div>
              <div class="char-pair-sub">${escapeHtml(subParts.join(" · ") || "Chữ Hán")}</div>
            </div>
          </div>
          <div class="char-pair-head-btns">
            <button type="button" class="audio-btn char-pair-icon-btn" data-speak="${escapeHtml(ch)}" title="Nghe chữ ${escapeHtml(ch)}" aria-label="Nghe chữ ${escapeHtml(ch)}">${ico("volume")}</button>
            <button type="button" class="btn-pill char-pair-detail-btn" data-char-single="${escapeHtml(ch)}" title="Xem chi tiết, bộ thủ &amp; họ chữ của ${escapeHtml(ch)}">Chi tiết →</button>
          </div>
        </div>

        <div class="char-mini-stage char-pair-stage">
          ${isStroke
            ? `<span class="char-stroke-pill" id="charPairLabel_${slot}">Nét ${Math.min(strokeInfo.s.length, stepIdx + 1)}/${strokeInfo.s.length}</span>
               <div id="charPairHost_${slot}" class="char-pair-svg-host"></div>`
            : `${charInspectorState.showGhost ? `<div class="char-mini-ghost char-pair-ghost">${escapeHtml(ch)}</div>` : ""}
               <canvas class="char-pair-pad" id="charPairPad_${slot}" data-pair-pad="${slot}" width="380" height="380"></canvas>`}
        </div>

        <div class="char-pair-card-ctrl">
          ${isStroke ? `
            <button type="button" class="btn-pill" data-pair-replay="${slot}">▶ Viết lại</button>
            <button type="button" class="btn-pill" data-pair-step="${slot}">⏭ Nét tiếp</button>
          ` : `
            <button type="button" class="btn-pill" data-pair-clear="${slot}">Xóa nét</button>
            ${!hasStrokeData && !isDrawAll ? `<span class="char-pair-nodata">Chưa có nét mẫu</span>` : `<button type="button" class="btn-pill" data-pair-ghost="1">${charInspectorState.showGhost ? "Ẩn mờ" : "Hiện mờ"}</button>`}
          `}
        </div>

        ${hasStrokeData ? buildPairStrokeStepStripHtml(ch, isStroke ? stepIdx : -1, slot) : ""}
      </article>
    `;
  }).join("");

  host.innerHTML = `
    ${renderCharWordBarHtml()}
    <div class="char-pair-toolbar">
      <div class="char-pair-toolbar-group">
        ${anyStroke ? `
          <button type="button" class="btn-pill ${!isDrawAll && playMode === "seq" ? "primary" : ""}" id="btnPairPlaySeq">▶ Viết lần lượt</button>
          <button type="button" class="btn-pill ${!isDrawAll && playMode === "sync" ? "primary" : ""}" id="btnPairPlaySync">⚡ Viết song song</button>
          <button type="button" class="btn-pill ${isDrawAll ? "primary" : ""}" id="btnPairToggleMode">${isDrawAll ? "▶ Xem nét viết" : "Tự tập tô"}</button>
        ` : `<button type="button" class="btn-pill" data-pair-ghost="1">${charInspectorState.showGhost ? "Ẩn chữ mờ" : "Hiện chữ mờ"}</button>`}
      </div>
      <div class="char-pair-toolbar-actions">
        <button type="button" class="btn-pill ${meta.saved ? "" : "primary"}" data-save-word="${savePayload}">${meta.saved ? "★ Đã lưu Sổ tay" : `☆ Lưu “${escapeHtml(meta.word)}”`}</button>
        ${inCurVocabIdx >= 0 ? `<button type="button" class="btn-pill" id="btnPairJumpWrite" data-vidx="${inCurVocabIdx}">Mở Tập Viết bài này</button>` : ""}
      </div>
    </div>

    <div class="char-pair-grid ${pairChars.length === 1 ? "is-single" : ""}">
      ${cardsHtml}
    </div>
  `;

  pairChars.forEach((ch, slot) => {
    const strokeInfo = getCharStrokeData(ch);
    const hasStrokeData = Boolean(strokeInfo && strokeInfo.s && strokeInfo.s.length);
    if (!isDrawAll && hasStrokeData) {
      const stepIdx = (charInspectorState.pairSteps && charInspectorState.pairSteps[slot]) || 0;
      renderStrokeFrame(document.getElementById(`charPairHost_${slot}`), ch, stepIdx, 1);
    } else {
      redrawCharPairPad(slot);
    }
  });
}

function renderCharModalBody() {
  if (charInspectorState.viewMode === "pair" && (charInspectorState.wordChars || []).length > 1) {
    renderCharPairModalBody();
    return;
  }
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
          ${renderCharWordBarHtml()}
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

function openCharModal(target, opts) {
  const chars = Array.from(String(target || "")).filter((c) => /[\u4e00-\u9fff]/.test(c));
  if (!chars.length) return;
  touchStudyDay();
  stopStrokeAnim();
  const modal = document.getElementById("charModal");
  const wasOpen = modal && !modal.classList.contains("hidden");
  const isBack = Boolean(opts && opts.fromBack);
  const optWord = opts && opts.word ? String(opts.word) : "";
  const ctxChars = optWord ? Array.from(optWord).filter((c) => /[\u4e00-\u9fff]/.test(c)) : [];
  const wantsPair = Boolean((opts && opts.viewMode === "pair" && chars.length > 1) || (chars.length > 1 && !(opts && opts.viewMode === "single")));
  const ch = chars[0];

  if (!wasOpen) {
    charFamilyUiState.history = [];
  } else if (!isBack && charInspectorState.viewMode === "single" && !wantsPair && charInspectorState.char && charInspectorState.char !== ch) {
    charFamilyUiState.history.push(charInspectorState.char);
    if (charFamilyUiState.history.length > 8) charFamilyUiState.history.shift();
  }
  charFamilyUiState.filter = "all";
  charFamilyUiState.expanded = false;

  if (wantsPair) {
    charInspectorState.word = String(target);
    charInspectorState.wordChars = chars;
    charInspectorState.viewMode = "pair";
    charInspectorState.pairPage = 0;
    charInspectorState.pairSteps = [0, 0];
    charInspectorState.pairStrokes = [[], []];
    charInspectorState.char = ch;
    const anyStroke = chars.some((c) => !!getCharStrokeData(c));
    charInspectorState.mode = anyStroke ? "stroke" : "draw";
  } else {
    charInspectorState.viewMode = "single";
    if (ctxChars.length > 1) {
      charInspectorState.word = optWord;
      charInspectorState.wordChars = ctxChars;
      const pos = ctxChars.indexOf(ch);
      charInspectorState.pairPage = pos >= 0 ? Math.floor(pos / 2) : 0;
    } else if (!isBack && !(opts && opts.keepWordCtx)) {
      charInspectorState.word = "";
      charInspectorState.wordChars = [];
      charInspectorState.pairPage = 0;
    }
    charInspectorState.char = ch;
    charInspectorState.mode = getCharStrokeData(ch) ? "stroke" : "draw";
  }
  charInspectorState.stepIdx = 0;
  charInspectorState.strokes = [];

  const loadChars = wantsPair ? chars : (ctxChars.length > 1 ? ctxChars : [ch]);
  const needLazy = !strokeDataReadyFor(loadChars) || !window.EXTENDED_DICT || !window.PINYIN_REF || !window.HANVIET_CHAR_MAP || BOOK_ORDER.some((id) => !curriculum[id]);
  renderCharModalBody();
  if (modal) {
    modal.classList.remove("hidden");
    const bodyEl = document.getElementById("charModalBody");
    if (bodyEl) bodyEl.scrollTop = 0;
  }
  if (charInspectorState.mode === "stroke") {
    if (wantsPair) {
      playPairStrokeSequence(charInspectorState.pairPlayMode || "seq");
    } else {
      playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", ch, 0, true);
    }
  }
  if (needLazy) {
    const hadStrokes = wantsPair ? chars.some((c) => !!getCharStrokeData(c)) : !!getCharStrokeData(ch);
    Promise.all([ensureStrokeData(loadChars), ensureExtendedDict(), ensureReferenceData(), ensureHanVietData(), ensureAllBooksLoaded()]).then(() => {
      const curModal = document.getElementById("charModal");
      if (!curModal || curModal.classList.contains("hidden")) return;
      if (wantsPair) {
        if (charInspectorState.viewMode !== "pair" || charInspectorState.word !== String(target)) return;
        const nowHas = chars.some((c) => !!getCharStrokeData(c));
        const hasUserInk = charInspectorState.pairStrokes && (charInspectorState.pairStrokes[0].length || charInspectorState.pairStrokes[1].length);
        if (!hadStrokes && nowHas && !hasUserInk) {
          charInspectorState.mode = "stroke";
          charInspectorState.pairSteps = [0, 0];
        }
        renderCharModalBody();
        if (charInspectorState.mode === "stroke" && !hadStrokes && nowHas) {
          playPairStrokeSequence(charInspectorState.pairPlayMode || "seq");
        }
        return;
      }
      if (charInspectorState.viewMode !== "single" || charInspectorState.char !== ch) return;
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
// Thẻ "Mục tiêu của tôi" trong Cài đặt (phiếu 022): HSK mục tiêu, ngày thi (có thể bỏ trống), phút mỗi ngày.
function renderSettingsGoalCard() {
  const g = normalizeGoal(state.goal);
  const pace = getGoalPace();
  const hskBtns = [1, 2, 3, 4].map((n) => `<button type="button" class="tdh-set-seg-btn ${g.hsk === n ? "is-active" : ""}" data-goal-hsk="${n}" aria-pressed="${g.hsk === n ? "true" : "false"}">HSK ${n}</button>`).join("")
    + `<button type="button" class="tdh-set-seg-btn ${!g.hsk ? "is-active" : ""}" data-goal-hsk="0" aria-pressed="${!g.hsk ? "true" : "false"}">Chưa chọn</button>`;
  const minBtns = GOAL_MINUTE_OPTIONS.map((m) => `<button type="button" class="tdh-set-seg-btn ${g.minutes === m ? "is-active" : ""}" data-goal-min="${m}" aria-pressed="${g.minutes === m ? "true" : "false"}">${m} phút</button>`).join("");
  return `
          <div class="tdh-set-card tdh-goal-set" id="tdhGoalSettings">
            <div class="tdh-set-col">
              <span class="tdh-set-k">Mục tiêu của tôi</span>
              <div class="tdh-set-seg" role="group" aria-label="HSK mục tiêu">${hskBtns}</div>
            </div>
            <div class="tdh-set-col">
              <span class="tdh-set-k">Ngày thi (bỏ trống nếu chưa có)</span>
              <div class="tdh-goal-date-row">
                <input type="date" id="goalExamDate" class="tdh-goal-date" value="${escapeHtml(g.examDate)}" aria-label="Ngày thi HSK">
                ${g.examDate ? `<button type="button" class="btn-pill" data-goal-clear-date>Xóa ngày</button>` : ""}
              </div>
            </div>
            <div class="tdh-set-col">
              <span class="tdh-set-k">Học mỗi ngày (mục tiêu ~${GOAL_MINUTES_TO_XP[g.minutes]} XP)</span>
              <div class="tdh-set-seg" role="group" aria-label="Số phút học mỗi ngày">${minBtns}</div>
            </div>
            <p class="tdh-goal-set-note">${pace.status === "none" ? "Chọn HSK mục tiêu để xem cần học bao nhiêu bài mỗi ngày." : goalPaceText(pace)}</p>
          </div>`;
}

function renderSettingsModal() {
  const host = document.getElementById("settingsModalBody");
  if (!host) return;
  FONT_VI_OPTIONS.forEach((f) => ensureOptionalFontLoaded(f.id));
  FONT_ZH_OPTIONS.forEach((f) => ensureOptionalFontLoaded(f.id));
  const activeFontVi = (FONT_VI_OPTIONS.find((f) => f.id === state.fontVi) || FONT_VI_OPTIONS[0]).id;
  const activeFontZh = (FONT_ZH_OPTIONS.find((f) => f.id === state.fontZh) || FONT_ZH_OPTIONS[0]).id;
  const scales = [100, 110, 120, 130];
  const activeScale = scales.includes(Number(state.fontScale)) ? Number(state.fontScale) : 100;
  const rates = [
    [0.65, "0.65×", "Chậm"],
    [0.85, "0.85×", "Vừa"],
    [1.0, "1.0×", "Chuẩn"],
    [1.25, "1.25×", "Nhanh"],
  ];
  const activeRateMatch = rates.find(([r]) => Math.abs(Number(state.speechRate) - r) < 0.01);
  const activeRate = activeRateMatch ? activeRateMatch[0] : 1.0;
  const isDark = state.theme === "dark";
  const sfxOn = state.sfx !== false;
  const aiFabOn = typeof getAiFabMode !== "function" || getAiFabMode() !== "hidden";
  host.innerHTML = `
          <div class="tdh-set-card tdh-set-quick">
            <div class="tdh-set-col">
              <span class="tdh-set-k">Giao diện</span>
              <div class="tdh-set-seg" role="group" aria-label="Giao diện Sáng hoặc Tối">
                <button type="button" class="tdh-set-seg-btn ${!isDark ? "is-active" : ""}" data-set-theme="light" aria-pressed="${!isDark ? "true" : "false"}">${ico("sun")} <span>Sáng</span></button>
                <button type="button" class="tdh-set-seg-btn ${isDark ? "is-active" : ""}" data-set-theme="dark" aria-pressed="${isDark ? "true" : "false"}">${ico("moon")} <span>Tối</span></button>
              </div>
            </div>
            <div class="tdh-set-col">
              <span class="tdh-set-k">Cỡ chữ</span>
              <div class="tdh-set-seg" role="group" aria-label="Cỡ chữ hiển thị">
                ${scales.map((s) => `<button type="button" class="tdh-set-seg-btn ${activeScale === s ? "is-active" : ""}" data-set-scale="${s}" aria-pressed="${activeScale === s ? "true" : "false"}">${s}%</button>`).join("")}
              </div>
            </div>
          </div>

          ${renderSettingsGoalCard()}
          ${typeof renderNudgeSettingsCard === "function" ? renderNudgeSettingsCard() : ""}

          <div class="tdh-set-card tdh-set-fonts">
            <div>
              <span class="tdh-set-k">Font chữ tiếng Việt</span>
              <div class="tdh-set-font-grid">
                ${FONT_VI_OPTIONS.map((f) => `
                  <button type="button" class="tdh-set-font ${activeFontVi === f.id ? "active" : ""}" data-set-fontvi="${f.id}" aria-pressed="${activeFontVi === f.id ? "true" : "false"}">
                    <div class="tdh-set-font-top">
                      <div>
                        <div class="tdh-set-font-name">${escapeHtml(f.name)}</div>
                        <div class="tdh-set-font-desc">${escapeHtml(f.desc)}</div>
                      </div>
                      <span class="tdh-set-check" aria-hidden="true">${ico("check")}</span>
                    </div>
                    <div class="tdh-set-font-sample" style="font-family:${escapeHtml(f.css)};">Aa Tiếng Việt 123</div>
                  </button>
                `).join("")}
              </div>
            </div>
            <div class="tdh-set-divider" aria-hidden="true"></div>
            <div>
              <span class="tdh-set-k">Font chữ Hán</span>
              <div class="tdh-set-font-grid">
                ${FONT_ZH_OPTIONS.map((f) => `
                  <button type="button" class="tdh-set-font is-zh ${activeFontZh === f.id ? "active" : ""}" data-set-fontzh="${f.id}" aria-pressed="${activeFontZh === f.id ? "true" : "false"}">
                    <div class="tdh-set-font-top">
                      <div>
                        <div class="tdh-set-font-name">${escapeHtml(f.name)}</div>
                        <div class="tdh-set-font-desc">${escapeHtml(f.desc)}</div>
                      </div>
                      <span class="tdh-set-check" aria-hidden="true">${ico("check")}</span>
                    </div>
                    <div class="tdh-set-font-sample is-zh" style="font-family:${escapeHtml(f.css)};">汉字书写</div>
                  </button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="tdh-set-card tdh-set-audio">
            <div class="tdh-set-row">
              <div class="tdh-set-row-info">
                <div class="tdh-set-row-title">Tốc độ đọc mẫu</div>
                <div class="tdh-set-row-sub">Áp dụng cho bài khóa, từ vựng và ví dụ</div>
              </div>
              <div class="tdh-set-seg is-rate" role="group" aria-label="Tốc độ đọc mẫu">
                ${rates.map(([r, val, lbl]) => `<button type="button" class="tdh-set-seg-btn ${activeRate === r ? "is-active" : ""}" data-set-rate="${r}" aria-pressed="${activeRate === r ? "true" : "false"}"><strong>${val}</strong><span>${lbl}</span></button>`).join("")}
              </div>
            </div>
            <div class="tdh-set-row is-switch">
              <div class="tdh-set-row-info">
                <div class="tdh-set-row-title">Âm thanh phản hồi</div>
                <div class="tdh-set-row-sub">Tiếng báo nhẹ khi làm bài tập và thẻ từ</div>
              </div>
              <button type="button" class="tdh-set-switch ${sfxOn ? "is-on" : ""}" role="switch" aria-checked="${sfxOn ? "true" : "false"}" data-set-sfx="toggle">
                <span class="tdh-set-switch-track" aria-hidden="true"><span class="tdh-set-switch-thumb"></span></span>
                <span class="tdh-set-switch-txt">${sfxOn ? "Bật" : "Tắt"}</span>
              </button>
            </div>
            <div class="tdh-set-row is-switch tdh-set-ai-row">
              <div class="tdh-set-row-info">
                <div class="tdh-set-row-title">Nút Trợ lý AI nổi</div>
                <div class="tdh-set-row-sub">Ẩn để màn hình gọn hơn; vẫn mở được từ đây</div>
              </div>
              <div class="tdh-set-ai-controls">
                <button type="button" class="tdh-set-switch ${aiFabOn ? "is-on" : ""}" role="switch" aria-checked="${aiFabOn ? "true" : "false"}" aria-label="Nút Trợ lý AI nổi" data-set-ai-fab="toggle">
                  <span class="tdh-set-switch-track" aria-hidden="true"><span class="tdh-set-switch-thumb"></span></span>
                  <span class="tdh-set-switch-txt">${aiFabOn ? "Hiện" : "Ẩn"}</span>
                </button>
                <button type="button" class="tdh-set-ai-open-btn" data-open-ai-from-settings>Mở AI ngay</button>
              </div>
            </div>
          </div>

          <div class="tdh-set-foot">
            <span class="tdh-set-foot-k">Ngôn ngữ giao diện</span>
            <div class="tdh-set-foot-v">
              <span class="tdh-set-lang-chip">${escapeHtml(UI_LANG_OPTIONS[0].label)}</span>
              <span class="tdh-set-foot-note">Bài học song ngữ Trung – Việt</span>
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

          <div class="tdh-pl-roadmap-strip">
            <span><b>Chưa biết chọn quyển nào?</b> Làm bài test 12–15 câu, khoảng 3 phút, để biết nên vào từ bài nào.</span>
            <button type="button" class="btn-pill primary" data-open-modal="placement">测 Test trình độ 3 phút</button>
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

// Phiếu 019: ba khối biểu đồ trong cửa sổ Tiến độ. Chỉ ĐỌC state, không ghi.
function progLongestStreak(dailyXp, studyDays) {
  const act = {};
  Object.keys(dailyXp || {}).forEach((k) => { if (dailyXp[k] > 0 && SRS_DATE_RE.test(k)) act[k] = true; });
  Object.keys(studyDays || {}).forEach((k) => { if (studyDays[k] && SRS_DATE_RE.test(k)) act[k] = true; });
  const keys = Object.keys(act).sort();
  let best = 0, run = 0, prev = "";
  keys.forEach((k) => {
    run = prev && diffLocalDays(prev, k) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = k;
  });
  return best;
}

function progIsEmptyState() {
  const d = state.dailyXp || {};
  const vs = state.vocabSrs && typeof state.vocabSrs === "object" && !Array.isArray(state.vocabSrs) ? state.vocabSrs : {};
  const hasSrs = Object.keys(vs).some((k) => normalizeSrsEntry(vs[k]).b > 0);
  const ms = state.mistakes && typeof state.mistakes === "object" && !Array.isArray(state.mistakes) ? state.mistakes : {};
  const hasMk = Object.keys(ms).some((k) => (typeof mkParseKey !== "function" || mkParseKey(k)) && normalizeSrsEntry(ms[k]).b > 0);
  // touchStudyDay(true) luôn đánh dấu hôm nay, nên "chưa học gì" = không có XP, chưa xong bài, chưa có thẻ ôn/lỗi sai và tối đa 1 ngày truy cập.
  return !Object.keys(d).some((k) => d[k] > 0) && !Object.keys(state.completed || {}).length && Object.keys(state.studyDays || {}).length <= 1 && !hasSrs && !hasMk;
}

function progXpChartHtml(todayKey) {
  const daily = state.dailyXp || {};
  const goal = getDailyGoalXp();
  const days = [];
  let max = goal;
  for (let off = 29; off >= 0; off--) {
    const k = shiftLocalDateKey(todayKey, -off);
    const v = Math.max(0, Number(daily[k]) || 0);
    if (v > max) max = v;
    days.push({ k, v, off });
  }
  const W = 600, H = 150, padT = 8, padB = 18, bw = W / 30;
  const plotH = H - padT - padB;
  const total = days.reduce((s, d) => s + d.v, 0);
  const activeN = days.filter((d) => d.v > 0).length;
  const goalY = padT + plotH - (goal / max) * plotH;
  const bars = days.map((d, i) => {
    const h = d.v > 0 ? Math.max(2, (d.v / max) * plotH) : 0;
    const x = i * bw + 2;
    const cls = d.off === 0 ? "tdh-prog-bar is-today" : "tdh-prog-bar";
    const hit = `<rect class="tdh-prog-bar-hit" x="${(i * bw).toFixed(1)}" y="${padT}" width="${bw.toFixed(1)}" height="${plotH}" fill="transparent"><title>${d.k}: ${d.v} XP</title></rect>`;
    return `<g>${h ? `<rect class="${cls}" x="${x.toFixed(1)}" y="${(padT + plotH - h).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${d.k}: ${d.v} XP</title></rect>` : `<rect class="tdh-prog-bar is-zero" x="${x.toFixed(1)}" y="${padT + plotH - 1}" width="${(bw - 4).toFixed(1)}" height="1"><title>${d.k}: 0 XP</title></rect>`}${hit}</g>`;
  }).join("");
  const startKey = shiftLocalDateKey(todayKey, -29);
  const sp = startKey.split("-");
  const startLbl = sp.length === 3 ? `${sp[2]}/${sp[1]}` : startKey.slice(5);
  const label = `Cột XP 30 ngày gần nhất: tổng ${total} XP, học ${activeN}/30 ngày, mục tiêu ${goal} XP mỗi ngày`;
  return `
    <div class="tdh-prog-block">
      <strong class="tdh-prog-title">XP 30 ngày gần nhất</strong>
      <svg class="tdh-prog-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(label)}" preserveAspectRatio="none">
        ${bars}
        <line class="tdh-prog-goal" x1="0" x2="${W}" y1="${goalY.toFixed(1)}" y2="${goalY.toFixed(1)}"></line>
      </svg>
      <div class="tdh-prog-axis"><span>${startLbl}</span><span>Hôm nay</span></div>
      <div class="tdh-prog-note">Tổng <strong>${total} XP</strong> · học <strong>${activeN}/30</strong> ngày · đường nét đứt là mục tiêu ${goal} XP/ngày</div>
    </div>`;
}

function progHeatmapHtml(todayKey) {
  const daily = state.dailyXp || {};
  const studyDays = state.studyDays || {};
  const tp = todayKey.split("-").map(Number);
  const dow = (new Date(tp[0], tp[1] - 1, tp[2]).getDay() + 6) % 7; // 0 = Thứ Hai
  const start = shiftLocalDateKey(todayKey, -(dow + 77));
  const cells = [];
  for (let i = 0; i < 84; i++) {
    const k = shiftLocalDateKey(start, i);
    if (diffLocalDays(todayKey, k) > 0) { cells.push(`<i class="tdh-prog-cell is-future" aria-hidden="true"></i>`); continue; }
    const v = Math.max(0, Number(daily[k]) || 0);
    const studied = !!studyDays[k];
    const lvl = v >= 40 ? 4 : v >= 15 ? 3 : v > 0 ? 2 : studied ? 1 : 0;
    cells.push(`<i class="tdh-prog-cell l${lvl}${k === todayKey ? " is-today" : ""}" title="${k}: ${v} XP${studied && !v ? " (có học)" : ""}"></i>`);
  }
  const longest = progLongestStreak(daily, studyDays);
  return `
    <div class="tdh-prog-block">
      <strong class="tdh-prog-title">Lịch học 12 tuần</strong>
      <div class="tdh-prog-scroll"><div class="tdh-prog-heat" role="img" aria-label="Lịch học 12 tuần gần nhất, chuỗi dài nhất ${longest} ngày">${cells.join("")}</div></div>
      <div class="tdh-prog-note">Chuỗi dài nhất: <strong>${longest} ngày</strong> · ô đậm hơn là nhiều XP hơn</div>
    </div>`;
}

function progSrsHtml(todayKey) {
  const boxes = [0, 0, 0, 0, 0, 0];
  const mBoxes = [0, 0, 0, 0, 0, 0];
  const due = [0, 0, 0, 0, 0, 0, 0];
  const add = (e, arr) => {
    if (!e.b) return;
    arr[e.b] += 1;
    if (e.d) {
      const off = Math.max(0, diffLocalDays(todayKey, e.d));
      if (off <= 6) due[off] += 1;
    }
  };
  const vs = state.vocabSrs && typeof state.vocabSrs === "object" ? state.vocabSrs : {};
  Object.keys(vs).forEach((k) => add(normalizeSrsEntry(vs[k]), boxes));
  const ms = state.mistakes && typeof state.mistakes === "object" && !Array.isArray(state.mistakes) ? state.mistakes : {};
  Object.keys(ms).forEach((k) => { if (typeof mkParseKey === "function" && !mkParseKey(k)) return; add(normalizeSrsEntry(ms[k]), mBoxes); });
  const vTotal = boxes.reduce((a, b) => a + b, 0);
  const mTotal = mBoxes.reduce((a, b) => a + b, 0);
  const row = (arr) => {
    const maxN = Math.max(1, arr[1], arr[2], arr[3], arr[4], arr[5]);
    return [1, 2, 3, 4, 5].map((b) => {
      const pct = arr[b] > 0 ? Math.max(6, Math.round((arr[b] / maxN) * 100)) : 0;
      return `<div class="tdh-prog-box" title="Hộp ${b}: ${arr[b]}"><span class="tdh-prog-box-n">${arr[b]}</span><span class="tdh-prog-box-bar"><i style="height:${pct}%"></i></span><span class="tdh-prog-box-l">Hộp ${b}</span></div>`;
    }).join("");
  };
  const dueMax = Math.max(1, ...due);
  const vi = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const dueCols = due.map((n, i) => {
    const k = shiftLocalDateKey(todayKey, i);
    const p = k.split("-").map(Number);
    const lbl = i === 0 ? "Nay" : vi[new Date(p[0], p[1] - 1, p[2]).getDay()];
    const pct = n > 0 ? Math.max(6, Math.round((n / dueMax) * 100)) : 0;
    return `<div class="tdh-prog-due${i === 0 ? " is-today" : ""}" title="${k}: ${n} mục đến hạn${i === 0 ? " (gồm quá hạn)" : ""}"><span class="tdh-prog-due-n">${n}</span><span class="tdh-prog-due-bar"><i style="height:${pct}%"></i></span><span class="tdh-prog-box-l">${lbl}</span></div>`;
  }).join("");
  const dueTotal = due.reduce((a, b) => a + b, 0);
  return `
    <div class="tdh-prog-block">
      <strong class="tdh-prog-title">Lịch ôn</strong>
      <div class="tdh-prog-srs">
        <div><div class="tdh-prog-sub">Từ vựng theo hộp (<span id="progVocabTotal">${vTotal}</span>)</div><div class="tdh-prog-boxes" id="progVocabBoxes">${row(boxes)}</div></div>
        <div><div class="tdh-prog-sub">Câu sai theo hộp (<span id="progMistakeTotal">${mTotal}</span>)</div><div class="tdh-prog-boxes" id="progMistakeBoxes">${row(mBoxes)}</div></div>
      </div>
      <div class="tdh-prog-sub" style="margin-top:12px">Đến hạn 7 ngày tới (<span id="progDueTotal">${dueTotal}</span>, quá hạn gộp vào hôm nay)</div>
      <div class="tdh-prog-dues" id="progDueCols">${dueCols}</div>
    </div>`;
}

function progChartsHtml(todayKey) {
  if (progIsEmptyState()) {
    return `
      <div class="tdh-prog-block tdh-prog-empty tdh-empty" id="progEmpty">
        <span class="tdh-seal sm">学</span>
        <p class="tdh-empty-msg">Học bài đầu tiên để thấy biểu đồ.</p>
        <button type="button" class="btn-pill primary" data-prog-empty-go="1">Học bài đầu tiên →</button>
      </div>`;
  }
  return progXpChartHtml(todayKey) + progHeatmapHtml(todayKey) + progSrsHtml(todayKey);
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
  const dailyGoal = getDailyGoalXp();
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

          ${progChartsHtml(todayKey)}
          ${typeof weeklyProgressHtml === "function" ? weeklyProgressHtml() : ""}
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
    } else if (ev.target.classList && ev.target.classList.contains("char-pair-pad")) {
      ev.preventDefault();
      const slot = Number(ev.target.dataset.pairPad);
      if (slot === 0 || slot === 1) {
        try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
        if (!charInspectorState.pairStrokes) charInspectorState.pairStrokes = [[], []];
        charInspectorState.pairStrokes[slot].push([canvasPoint(ev.target, ev)]);
        charPairDrawingSlot = slot;
        redrawCharPairPad(slot);
      }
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
    } else if (charPairDrawingSlot >= 0 && ev.target.id === `charPairPad_${charPairDrawingSlot}`) {
      const arr = charInspectorState.pairStrokes && charInspectorState.pairStrokes[charPairDrawingSlot];
      if (!arr || !arr.length) return;
      arr[arr.length - 1].push(canvasPoint(ev.target, ev));
      redrawCharPairPad(charPairDrawingSlot);
    }
  });
  document.addEventListener("pointerup", endWriteStroke);
  document.addEventListener("pointercancel", endWriteStroke);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      const scModal = document.getElementById("shareCardModal");
      if (scModal && !scModal.classList.contains("hidden")) closeShareCardModal();
    } else if (ev.key === "Enter" && ev.target && ev.target.id === "peekSaveDeckInput") {
      ev.preventDefault();
      commitPeekSaveWord(ev.target.value);
    }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.id === "peekSaveDeckInput") {
      wordPeekState.draftDeck = String(ev.target.value || "").slice(0, 80);
      return;
    }
    if (ev.target && ev.target.id === "shareCardNameInput") {
      shareCardState.nameTouched = true;
      shareCardState.learnerName = String(ev.target.value || "").slice(0, 28);
      shareCardState.statusMsg = "";
      const stEl = document.getElementById("shareCardStatusMsg");
      if (stEl) stEl.textContent = "";
      const cvs = document.getElementById("shareCardCanvas");
      if (cvs && shareCardState.payload) {
        renderShareCardToCanvas(cvs, shareCardState.payload, {
          format: shareCardState.format,
          learnerName: shareCardState.learnerName,
        });
      }
    }
  });
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: ô tra nhanh từ (word peek) và nút tra từ điển; đóng ô tra khi bấm ra ngoài.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleWordPeekClick(e) {
  if (e.target.closest("#btnCloseWordPeek")) {
    closeWordPeekPopover();
    return true;
  }
  if (e.target.closest("[data-peek-save-open]")) {
    if (!wordPeekState.word) return true;
    const found = findNotebookWordByHanzi(wordPeekState.word);
    const entry = lookupDictEntry(wordPeekState.word);
    wordPeekState.saveOpen = !wordPeekState.saveOpen;
    if (wordPeekState.saveOpen) {
      wordPeekState.draftDeck = found
        ? (String(found.word.source || "Tự thêm").trim() || "Tự thêm")
        : getContextReadingDeckName(entry);
    }
    const pop = document.getElementById("wordPeekPopover");
    if (pop) {
      pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
      repositionWordPeekPopover();
      if (wordPeekState.saveOpen) {
        const inp = document.getElementById("peekSaveDeckInput");
        if (inp) { inp.focus(); inp.select(); }
      }
    }
    return true;
  }
  if (e.target.closest("[data-peek-new-deck]")) {
    wordPeekState.draftDeck = "";
    const inp = document.getElementById("peekSaveDeckInput");
    if (inp) {
      inp.value = "";
      inp.focus();
      inp.placeholder = "Gõ tên bài mới (vd: Bài đọc 1)...";
    }
    document.querySelectorAll("#wordPeekPopover .tdh-peek-dchip.is-active").forEach((el) => el.classList.remove("is-active"));
    return true;
  }
  const pickDeckBtn = e.target.closest("[data-peek-pick-deck]");
  if (pickDeckBtn) {
    const val = pickDeckBtn.dataset.peekPickDeck || "";
    wordPeekState.draftDeck = val;
    const inp = document.getElementById("peekSaveDeckInput");
    if (inp) { inp.value = val; inp.focus(); }
    document.querySelectorAll("#wordPeekPopover .tdh-peek-dchip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.peekPickDeck === val);
    });
    return true;
  }
  if (e.target.closest("[data-peek-save-confirm]")) {
    const inp = document.getElementById("peekSaveDeckInput");
    commitPeekSaveWord(inp ? inp.value : wordPeekState.draftDeck);
    return true;
  }
  if (e.target.closest("[data-peek-save-cancel]")) {
    wordPeekState.saveOpen = false;
    const pop = document.getElementById("wordPeekPopover");
    if (pop && wordPeekState.word) {
      pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
      repositionWordPeekPopover();
    }
    return true;
  }
  if (e.target.closest("[data-peek-unsave]")) {
    unsavePeekWord();
    return true;
  }
  const openNbDeckBtn = e.target.closest("[data-peek-open-nb]");
  if (openNbDeckBtn) {
    const targetDeck = openNbDeckBtn.dataset.peekOpenNb || "";
    closeWordPeekPopover();
    if (typeof isReaderOpen === "function" && isReaderOpen() && typeof closeReaderModal === "function") {
      closeReaderModal();
    }
    if (typeof nbOpenDeckInNotebook === "function") {
      nbOpenDeckInNotebook(targetDeck);
    } else {
      const nbBtn = document.getElementById("btnOpenNotebook");
      if (nbBtn) nbBtn.click();
    }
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
      if (!obj.source) obj.source = getContextReadingDeckName(obj) || "Tra nhanh";
      if (!obj.addedAt) obj.addedAt = Date.now();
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
    if (typeof isReaderOpen === "function" && isReaderOpen() && typeof renderReaderOutputOnly === "function") {
      renderReaderOutputOnly();
    }
    if (!document.getElementById("charModal").classList.contains("hidden")) renderCharModalBody();
    const pop = document.getElementById("wordPeekPopover");
    if (pop && !pop.classList.contains("hidden") && wordPeekState.word) {
      pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
      repositionWordPeekPopover();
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
  // Compound word multi-character stroke inspector
  const wordSpan = e.target.closest("[data-inspect-word]");
  if (wordSpan) {
    closeWordPeekPopover();
    openCharModal(wordSpan.dataset.inspectWord, { viewMode: "pair" });
    return true;
  }
  // Character Quick Inspector controls
  const charSpan = e.target.closest("[data-inspect-char]");
  if (charSpan) {
    const wordCtx = charSpan.dataset.inspectWordCtx || "";
    closeWordPeekPopover();
    openCharModal(charSpan.dataset.inspectChar, wordCtx ? { word: wordCtx, viewMode: "single" } : undefined);
    return true;
  }
  if (e.target.id === "btnCloseCharModal" || e.target.id === "charModal") {
    stopStrokeAnim();
    charFamilyUiState.history = [];
    document.getElementById("charModal").classList.add("hidden");
    return true;
  }
  const pairPageBtn = e.target.closest("[data-char-pair-page]");
  if (pairPageBtn) {
    stopStrokeAnim();
    charInspectorState.viewMode = "pair";
    charInspectorState.pairPage = Number(pairPageBtn.dataset.charPairPage) || 0;
    charInspectorState.pairSteps = [0, 0];
    charInspectorState.pairStrokes = [[], []];
    const slice = getCharPairSlice();
    const anyStroke = slice.some((c) => !!getCharStrokeData(c));
    charInspectorState.mode = anyStroke ? "stroke" : "draw";
    renderCharModalBody();
    if (charInspectorState.mode === "stroke") {
      playPairStrokeSequence(charInspectorState.pairPlayMode || "seq");
    }
    return true;
  }
  const singleTabBtn = e.target.closest("[data-char-single]");
  if (singleTabBtn) {
    const targetCh = singleTabBtn.dataset.charSingle;
    if (targetCh) {
      stopStrokeAnim();
      charInspectorState.viewMode = "single";
      charInspectorState.char = targetCh;
      charInspectorState.stepIdx = 0;
      charInspectorState.strokes = [];
      charInspectorState.mode = getCharStrokeData(targetCh) ? "stroke" : "draw";
      charFamilyUiState.filter = "all";
      charFamilyUiState.expanded = false;
      renderCharModalBody();
      if (charInspectorState.mode === "stroke") {
        playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", targetCh, 0, true);
      } else if (!strokeDataReadyFor(targetCh)) {
        ensureStrokeData(targetCh).then(() => {
          const curModal = document.getElementById("charModal");
          if (!curModal || curModal.classList.contains("hidden") || charInspectorState.viewMode !== "single" || charInspectorState.char !== targetCh) return;
          if (getCharStrokeData(targetCh) && !charInspectorState.strokes.length) {
            charInspectorState.mode = "stroke";
            renderCharModalBody();
            playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", targetCh, 0, true);
          }
        });
      }
    }
    return true;
  }
  if (e.target.closest("#btnPairPlaySeq")) {
    charInspectorState.pairPlayMode = "seq";
    if (charInspectorState.mode !== "stroke") {
      charInspectorState.mode = "stroke";
      charInspectorState.pairSteps = [0, 0];
      renderCharModalBody();
    } else {
      document.getElementById("btnPairPlaySeq")?.classList.add("primary");
      document.getElementById("btnPairPlaySync")?.classList.remove("primary");
    }
    playPairStrokeSequence("seq");
    return true;
  }
  if (e.target.closest("#btnPairPlaySync")) {
    charInspectorState.pairPlayMode = "sync";
    if (charInspectorState.mode !== "stroke") {
      charInspectorState.mode = "stroke";
      charInspectorState.pairSteps = [0, 0];
      renderCharModalBody();
    } else {
      document.getElementById("btnPairPlaySync")?.classList.add("primary");
      document.getElementById("btnPairPlaySeq")?.classList.remove("primary");
    }
    playPairStrokeSequence("sync");
    return true;
  }
  if (e.target.closest("#btnPairToggleMode")) {
    stopStrokeAnim();
    charInspectorState.mode = charInspectorState.mode === "draw" ? "stroke" : "draw";
    renderCharModalBody();
    if (charInspectorState.mode === "stroke") {
      playPairStrokeSequence(charInspectorState.pairPlayMode || "seq");
    }
    return true;
  }
  const pairReplayBtn = e.target.closest("[data-pair-replay]");
  if (pairReplayBtn) {
    const slot = Number(pairReplayBtn.dataset.pairReplay);
    if (slot === 0 || slot === 1) {
      playPairStrokeSequence("single", { slot, startIdx: 0, playAll: true });
    }
    return true;
  }
  const pairStepBtn = e.target.closest("[data-pair-step]");
  if (pairStepBtn) {
    const slot = Number(pairStepBtn.dataset.pairStep);
    const ch = getCharPairSlice()[slot];
    const d = getCharStrokeData(ch);
    if ((slot === 0 || slot === 1) && d && d.s.length) {
      const cur = (charInspectorState.pairSteps && charInspectorState.pairSteps[slot]) || 0;
      const nextIdx = (cur + 1) % d.s.length;
      playPairStrokeSequence("single", { slot, startIdx: nextIdx, playAll: false });
    }
    return true;
  }
  const pairClearBtn = e.target.closest("[data-pair-clear]");
  if (pairClearBtn) {
    const slot = Number(pairClearBtn.dataset.pairClear);
    if ((slot === 0 || slot === 1) && charInspectorState.pairStrokes) {
      charInspectorState.pairStrokes[slot] = [];
      redrawCharPairPad(slot);
    }
    return true;
  }
  if (e.target.closest("[data-pair-ghost]")) {
    charInspectorState.showGhost = !charInspectorState.showGhost;
    renderCharModalBody();
    return true;
  }
  const pairStrokeStepBtn = e.target.closest("[data-pair-stroke-step]");
  if (pairStrokeStepBtn) {
    const slot = Number(pairStrokeStepBtn.dataset.pairStrokeSlot);
    const step = Number(pairStrokeStepBtn.dataset.pairStrokeStep);
    if (slot === 0 || slot === 1) {
      if (charInspectorState.mode !== "stroke") {
        charInspectorState.mode = "stroke";
        charInspectorState.pairSteps[slot] = step;
        renderCharModalBody();
      }
      playPairStrokeSequence("single", { slot, startIdx: step, playAll: false });
    }
    return true;
  }
  if (e.target.closest("#btnPairJumpWrite")) {
    const btn = e.target.closest("#btnPairJumpWrite");
    const vIdx = Number(btn.dataset.vidx);
    const l = getCurrentLesson();
    if (l && l.vocab[vIdx]) {
      vocabLabState.writeIdx = vIdx;
      vocabLabState.writeCharIdx = 0;
    }
    stopStrokeAnim();
    vocabLabState.subMode = "write";
    state.activeTab = "vocab";
    document.getElementById("charModal").classList.add("hidden");
    saveState();
    renderTabContent();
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
      const ctxDeck = (typeof isReaderOpen === "function" && isReaderOpen() && typeof readerGetSaveDeckName === "function")
        ? readerGetSaveDeckName()
        : "Tra chữ nhanh";
      state.savedWords.unshift({ hanzi: ch, pinyin: py, vi, source: ctxDeck, addedAt: Date.now() });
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

// Click: cửa sổ Cài đặt (giao diện, cỡ chữ, font Việt/Hán, tốc độ đọc, âm thanh phản hồi).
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
  const goalHskBtn = e.target.closest("[data-goal-hsk]");
  if (goalHskBtn) {
    const n = Number(goalHskBtn.dataset.goalHsk);
    setGoal({ hsk: n >= 1 && n <= 4 ? n : null });
    renderSettingsModal();
    if (state.view === "home") renderHomeView();
    return true;
  }
  const goalMinBtn = e.target.closest("[data-goal-min]");
  if (goalMinBtn) {
    setGoal({ minutes: Number(goalMinBtn.dataset.goalMin) });
    renderSettingsModal();
    if (state.view === "home") renderHomeView();
    return true;
  }
  if (e.target.closest("[data-goal-clear-date]")) {
    setGoal({ examDate: "" });
    renderSettingsModal();
    if (state.view === "home") renderHomeView();
    return true;
  }
  if (e.target.closest("[data-goal-edit]")) {
    renderSettingsModal();
    document.getElementById("settingsModal").classList.remove("hidden");
    const card = document.getElementById("tdhGoalSettings");
    if (card && card.scrollIntoView) card.scrollIntoView({ block: "center" });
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
  const setSfxBtn = e.target.closest("[data-set-sfx]");
  if (setSfxBtn) {
    state.sfx = state.sfx === false;
    if (state.sfx) playSfx("ok");
    saveState();
    renderSettingsModal();
    return true;
  }
  if (e.target.closest("[data-set-ai-fab]")) {
    setAiFabMode(getAiFabMode() === "hidden" ? "fab" : "hidden");
    renderSettingsModal();
    return true;
  }
  if (e.target.closest("[data-open-ai-from-settings]")) {
    document.getElementById("settingsModal").classList.add("hidden");
    openAiTutorPanel();
    return true;
  }
  return false;
}

// Click: cửa sổ Tiến độ.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleProgressClick(e) {
  if (handleShareCardClick(e)) return true;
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
  if (e.target.closest("[data-prog-empty-go]")) {
    document.getElementById("progressModal").classList.add("hidden");
    selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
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

/* ========================================================================
   Test trình độ HSK 3.0 nhanh trong 3 phút (phiếu tasks/011, 2026-12-04)
   - Chỉ ĐỌC window.HSK_PLACEMENT_TEST (nạp lười qua loadDataScriptOnce khi mở cửa sổ).
   - KHÔNG chạm state / STORE_KEY / addXp / saveState / cloud: kết quả gần nhất lưu riêng ở PLACEMENT_STORE_KEY.
   - Nút "Vào đúng lộ trình" chỉ gọi selectBook(...) (không đổi completed/xp/streak).
   ======================================================================== */
const PLACEMENT_STORE_KEY = "tdh_placement_v1";
const PLACEMENT_SKILL_ORDER = ["listening", "vocab", "grammar"];
const PLACEMENT_PRESETS = { beginner: 1.4, basic: 2.3, intermediate: 3.2 };
let placementState = {
  step: "intro", // "intro" | "question" | "result"
  loadStatus: "idle", // "idle" | "loading" | "ready" | "error"
  preset: "basic",
  ability: 2.3,
  targetTotal: 12,
  answers: [],
  current: null,
  selected: -1,
  showTranscript: false,
  startedAt: 0,
  elapsedSec: 0,
  result: null,
  timerId: 0,
};

function loadLastPlacementResult() {
  try {
    const raw = localStorage.getItem(PLACEMENT_STORE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v === "object" && v.bookId && v.label ? v : null;
  } catch (_) {
    return null;
  }
}

function saveLastPlacementResult(res) {
  try {
    localStorage.setItem(PLACEMENT_STORE_KEY, JSON.stringify({
      ts: Date.now(),
      bandId: res.band.id,
      label: res.band.label,
      bookId: res.band.bookId,
      lessonNum: res.band.lessonNum,
      correct: res.correct,
      total: res.total,
      skills: res.skills.map((s) => ({ id: s.id, pct: s.pct })),
    }));
  } catch (_) { /* bỏ qua: không lưu được vẫn dùng bình thường */ }
}

function stopPlacementAudio() {
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch (_) { /* ignore */ }
}

function speakPlacementText(text, rate) {
  if (!("speechSynthesis" in window) || !text) return false;
  try {
    stopDialoguePlayback(true);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = rate || 1.0;
    const v = pickZhVoice();
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
    return true;
  } catch (_) {
    return false;
  }
}

function stopPlacementTimer() {
  if (placementState.timerId) {
    clearInterval(placementState.timerId);
    placementState.timerId = 0;
  }
}

function formatPlacementClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function getPlacementQuestion(id) {
  const D = window.HSK_PLACEMENT_TEST;
  return D && D.questions ? D.questions.find((q) => q.id === id) || null : null;
}

function openPlacementModal() {
  closeMobileDrawer();
  stopStrokeAnim();
  ["roadmapModal", "searchModal", "notebookModal", "toolsModal", "settingsModal", "progressModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  const modal = document.getElementById("placementModal");
  if (!modal) return;
  stopPlacementTimer();
  stopPlacementAudio();
  placementState.step = "intro";
  placementState.result = null;
  placementState.current = null;
  modal.classList.remove("hidden");
  if (window.HSK_PLACEMENT_TEST) {
    placementState.loadStatus = "ready";
    renderPlacementModal();
    return;
  }
  placementState.loadStatus = "loading";
  renderPlacementModal();
  loadDataScriptOnce("data/placement_test.js").then((ok) => {
    placementState.loadStatus = ok && window.HSK_PLACEMENT_TEST ? "ready" : "error";
    if (!modal.classList.contains("hidden")) renderPlacementModal();
  });
}

function closePlacementModal() {
  stopPlacementTimer();
  stopPlacementAudio();
  const modal = document.getElementById("placementModal");
  if (modal) modal.classList.add("hidden");
}

function isPlacementOpen() {
  const modal = document.getElementById("placementModal");
  return !!modal && !modal.classList.contains("hidden");
}

function startPlacementTest(preset) {
  const D = window.HSK_PLACEMENT_TEST;
  if (!D) return;
  const key = PLACEMENT_PRESETS[preset] ? preset : "basic";
  placementState.preset = key;
  placementState.ability = PLACEMENT_PRESETS[key];
  placementState.targetTotal = D.minQuestions || 12;
  placementState.answers = [];
  placementState.result = null;
  placementState.startedAt = Date.now();
  placementState.elapsedSec = 0;
  placementState.step = "question";
  placementState.selected = -1;
  placementState.showTranscript = !("speechSynthesis" in window);
  placementState.current = pickNextPlacementQuestion();
  stopPlacementTimer();
  placementState.timerId = setInterval(() => {
    const el = document.getElementById("plTimer");
    if (!el || !isPlacementOpen()) { stopPlacementTimer(); return; }
    el.textContent = formatPlacementClock((Date.now() - placementState.startedAt) / 1000);
  }, 1000);
  renderPlacementModal();
}

function pickNextPlacementQuestion() {
  const D = window.HSK_PLACEMENT_TEST;
  const ps = placementState;
  const skill = PLACEMENT_SKILL_ORDER[ps.answers.length % 3];
  const asked = ps.answers.map((a) => a.id);
  const targetLevel = Math.max(1, Math.min(4, Math.round(ps.ability)));
  const pos = Math.max(0, Math.min(1, ps.ability - targetLevel + 0.5));
  const targetTier = pos < 0.35 ? 1 : pos <= 0.7 ? 2 : 3;
  const dist = (q) => Math.abs(q.level - targetLevel) * 10 + Math.abs(q.tier - targetTier);
  let pool = D.questions.filter((q) => !asked.includes(q.id) && q.skill === skill);
  if (!pool.length) pool = D.questions.filter((q) => !asked.includes(q.id));
  pool.sort((a, b) => dist(a) - dist(b));
  return pool[0] || null;
}

function submitPlacementAnswer(choiceIdx, skipped) {
  const ps = placementState;
  const q = ps.current;
  if (!q) return;
  const correct = !skipped && choiceIdx === q.answer;
  const early = ps.answers.length < 6;
  const base = early ? 0.45 : 0.28;
  if (correct) {
    ps.ability += base + (q.level > ps.ability ? 0.08 : 0);
  } else {
    ps.ability -= base + (q.level < ps.ability ? 0.08 : 0);
  }
  ps.ability = Math.max(1.0, Math.min(5.0, ps.ability));
  ps.answers.push({ id: q.id, skill: q.skill, level: q.level, choice: skipped ? -1 : choiceIdx, skipped: !!skipped, correct });
  stopPlacementAudio();

  const D = window.HSK_PLACEMENT_TEST;
  const minQ = D.minQuestions || 12;
  const maxQ = D.maxQuestions || 15;
  if (ps.answers.length === minQ && ps.targetTotal === minQ) {
    // Vùng biên giữa 2 nấc + 4 câu cuối lẫn đúng/sai → hỏi thêm 1 vòng 3 câu để phân định.
    const rating = computePlacementResult().rating;
    const nearEdge = D.bands.slice(0, -1).some((b) => Math.abs(rating - b.maxRating) <= 0.12);
    const last4 = ps.answers.slice(-4);
    const mixed = last4.some((a) => a.correct) && last4.some((a) => !a.correct);
    if (nearEdge && mixed) ps.targetTotal = maxQ;
  }
  if (ps.answers.length >= ps.targetTotal) {
    finishPlacementTest();
    return;
  }
  ps.selected = -1;
  ps.showTranscript = !("speechSynthesis" in window);
  ps.current = pickNextPlacementQuestion();
  if (!ps.current) { finishPlacementTest(); return; }
  renderPlacementModal();
}

function computePlacementResult() {
  const D = window.HSK_PLACEMENT_TEST;
  const answers = placementState.answers;
  const total = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  const weighted = total
    ? answers.reduce((s, a) => s + (a.correct ? a.level + 0.8 : a.level - 0.8), 0) / total
    : 1;
  let rating = 0.65 * placementState.ability + 0.35 * Math.max(1, Math.min(5, weighted));
  if (total && correct === 0) rating = 1.0;
  else if (total && correct === total && answers.some((a) => a.level === 4)) rating = Math.max(rating, 4.8);
  rating = Math.max(1.0, Math.min(5.0, rating));
  const band = D.bands.find((b) => rating >= b.minRating && rating < b.maxRating) || D.bands[D.bands.length - 1];
  const skills = PLACEMENT_SKILL_ORDER.map((id) => {
    const list = answers.filter((a) => a.skill === id);
    const ok = list.filter((a) => a.correct).length;
    const pct = list.length ? Math.round((ok / list.length) * 100) : 0;
    const tier = pct >= 75 ? "high" : pct >= 45 ? "mid" : "low";
    const word = tier === "high" ? "Khá vững" : tier === "mid" ? "Đang lên" : "Cần củng cố";
    return { id, ok, total: list.length, pct, tier, word };
  });
  return { rating, band, correct, total, skills };
}

function finishPlacementTest() {
  const ps = placementState;
  stopPlacementTimer();
  ps.elapsedSec = Math.round((Date.now() - ps.startedAt) / 1000);
  ps.result = computePlacementResult();
  ps.step = "result";
  ps.current = null;
  saveLastPlacementResult(ps.result);
  renderPlacementModal();
}

function renderPlacementReview() {
  const D = window.HSK_PLACEMENT_TEST;
  const letters = ["A", "B", "C", "D"];
  return placementState.answers.map((a, i) => {
    const q = getPlacementQuestion(a.id);
    if (!q) return "";
    const sk = D.skills[q.skill] || {};
    const isViStem = q.skill !== "listening" && !/[\u4e00-\u9fff]/.test(q.zh || "");
    const stem = q.skill === "listening"
      ? `<div class="tdh-pl-rv-zh">${escapeHtml(q.audioText || "")}</div>${q.audioPinyin ? `<div class="tdh-pl-rv-py">${escapeHtml(q.audioPinyin)}</div>` : ""}`
      : `<div class="tdh-pl-rv-zh${isViStem ? " is-vi" : ""}">${escapeHtml(q.zh || "")}</div>`;
    const mine = a.skipped ? "Bạn chọn: chưa biết" : `Bạn chọn: ${letters[a.choice]}. ${escapeHtml(q.options[a.choice].text)}`;
    return `
        <div class="tdh-pl-rv-item ${a.correct ? "ok" : "bad"}">
          <div class="tdh-pl-rv-head"><b>${i + 1}. <span class="zh">${escapeHtml(sk.zh || "")}</span> ${escapeHtml(sk.label || "")}</b><span>${a.correct ? "✓ Đúng" : "✗ Sai"}</span></div>
          <div class="tdh-pl-rv-prompt">${escapeHtml(q.prompt)}</div>
          ${stem}
          <div class="tdh-pl-rv-ans">${mine} · Đáp án: ${letters[q.answer]}. ${escapeHtml(q.options[q.answer].text)}</div>
          <div class="tdh-pl-rv-exp">${escapeHtml(q.explain || "")} <em>(${escapeHtml(q.ref ? q.ref.label : "")})</em></div>
        </div>`;
  }).join("");
}

function renderPlacementModal() {
  const host = document.getElementById("placementModalBody");
  const titleEl = document.getElementById("lblPlacementTitle");
  if (!host) return;
  const ps = placementState;
  const D = window.HSK_PLACEMENT_TEST;
  const arrow = "→";
  if (titleEl) titleEl.innerHTML = `<span class="tdh-seal sm">${ps.step === "result" ? "印" : "测"}</span>${ps.step === "result" ? "Kết quả xếp trình độ" : "Test trình độ HSK 3.0"}`;

  if (ps.loadStatus === "loading") {
    host.innerHTML = `<div class="tdh-pl-state">Đang tải bài test trình độ...</div>`;
    return;
  }
  if (ps.loadStatus === "error" || !D) {
    host.innerHTML = `<div class="tdh-pl-state">Chưa tải được bài test (kiểm tra kết nối nếu đang học bản web).<br><button type="button" class="btn-pill" data-pl-act="retry-load" style="margin-top:12px;">Thử lại</button></div>`;
    return;
  }

  if (ps.step === "intro") {
    const last = loadLastPlacementResult();
    const lastHtml = last ? `
            <div class="tdh-pl-last">
              <span>Lần test gần nhất: <b>${escapeHtml(last.label)}</b> (${last.correct}/${last.total} câu đúng, ${new Date(last.ts).toLocaleDateString("vi-VN")})</span>
              <button type="button" class="btn-pill" data-pl-act="go-last">Vào lộ trình này</button>
            </div>` : "";
    const presets = [
      ["beginner", "Mới tinh", "Chưa học hoặc biết vài câu chào"],
      ["basic", "Biết cơ bản", "Đọc được câu ngắn HSK 1–2"],
      ["intermediate", "Khá vững", "Từng học HSK 3 trở lên"],
    ];
    host.innerHTML = `
            <div class="tdh-pl-intro-hero">
              <h3>Biết chính xác bạn nên học từ bài nào trong 3 phút</h3>
              <p>Bài test tự điều chỉnh độ khó theo từng câu trả lời (12–15 câu), không cần đăng nhập và không ảnh hưởng tiến độ cũ của bạn.</p>
              <div class="tdh-pl-meta-pills">
                ${PLACEMENT_SKILL_ORDER.map((id) => `<span class="tdh-pl-pill"><span class="zh">${escapeHtml(D.skills[id].zh)}</span>${escapeHtml(D.skills[id].label)}</span>`).join("")}
              </div>
            </div>
            ${lastHtml}
            <div class="tdh-pl-start-pick">
              <label>Bạn tự ước lượng mình đang ở đâu? (để chọn câu mở màn)</label>
              <div class="tdh-pl-level-choices">
                ${presets.map(([k, t, d]) => `<button type="button" class="tdh-pl-lv-btn ${ps.preset === k ? "active" : ""}" data-pl-preset="${k}" aria-pressed="${ps.preset === k}"><b>${t}</b><span>${d}</span></button>`).join("")}
              </div>
            </div>
            <button type="button" class="tdh-cta" data-pl-act="start" style="width:calc(100% - 4px);">Bắt đầu test (3 phút) ${arrow}</button>`;
    return;
  }

  if (ps.step === "question" && ps.current) {
    const q = ps.current;
    const sk = D.skills[q.skill];
    const n = ps.answers.length + 1;
    const pct = Math.round((ps.answers.length / ps.targetTotal) * 100);
    const letters = ["A", "B", "C", "D"];
    const hasSpeech = "speechSynthesis" in window;
    let stem = "";
    if (q.skill === "listening") {
      stem = `
              <div class="tdh-pl-audio-box">
                ${hasSpeech ? `<button type="button" class="tdh-pl-audio-main" data-pl-act="speak" data-pl-rate="1">▶ Nghe câu tiếng Trung</button>
                <button type="button" class="tdh-pl-audio-sub" data-pl-act="speak" data-pl-rate="0.8">Chậm 0.8×</button>` : ""}
              </div>
              ${ps.showTranscript
          ? `<p class="tdh-pl-zh">${escapeHtml(q.audioText)}</p>${q.level === 1 && q.audioPinyin ? `<p class="tdh-pl-py">${escapeHtml(q.audioPinyin)}</p>` : ""}`
          : `<button type="button" class="tdh-pl-audio-help" data-pl-act="transcript">Không nghe thấy loa? Hiện chữ để đọc thay</button>`}`;
    } else {
      const isViStem = !/[\u4e00-\u9fff]/.test(q.zh || "");
      stem = `<p class="tdh-pl-zh${isViStem ? " is-vi" : ""}">${escapeHtml(q.zh || "")}</p>${q.showPinyinInStem && q.py ? `<p class="tdh-pl-py">${escapeHtml(q.py)}</p>` : ""}`;
    }
    host.innerHTML = `
            <div class="tdh-pl-top">
              <div class="tdh-pl-top-row">
                <span class="tdh-pl-skill-tag"><span class="zh">${escapeHtml(sk.zh)}</span>${escapeHtml(sk.label)}</span>
                <span><b>Câu ${n} / ${ps.targetTotal}</b> · <span id="plTimer">${formatPlacementClock((Date.now() - ps.startedAt) / 1000)}</span></span>
              </div>
              <div class="tdh-pl-bar"><i style="width:${pct}%;"></i></div>
            </div>
            <div class="tdh-pl-stem">
              <p class="tdh-pl-prompt">${escapeHtml(q.prompt)}</p>
              ${stem}
            </div>
            <div class="tdh-pl-opts">
              ${q.options.map((o, i) => `
              <button type="button" class="tdh-pl-opt ${ps.selected === i ? "selected" : ""}" data-pl-opt="${i}" aria-pressed="${ps.selected === i}">
                <span class="tdh-pl-opt-key">${letters[i]}</span>
                <span class="tdh-pl-opt-txt"><b>${escapeHtml(o.text)}</b>${q.showPinyinInStem && o.py ? `<span>${escapeHtml(o.py)}</span>` : ""}</span>
              </button>`).join("")}
            </div>
            <div class="tdh-pl-foot">
              <button type="button" class="tdh-pl-skip" data-pl-act="skip">Mình chưa biết câu này</button>
              <button type="button" class="tdh-cta" data-pl-act="next" ${ps.selected < 0 ? "disabled" : ""} style="min-height:44px;padding:0 18px;font-size:14.5px;">${ps.answers.length + 1 >= ps.targetTotal ? "Xem kết quả" : "Câu tiếp theo"} ${arrow}</button>
            </div>`;
    return;
  }

  if (ps.step === "result" && ps.result) {
    const r = ps.result;
    const b = r.band;
    host.innerHTML = `
            <div class="tdh-pl-res-hero">
              <span class="tdh-seal" style="flex:none;">${escapeHtml(b.seal)}</span>
              <div>
                <div class="tdh-pl-res-kicker">Bạn đang ở</div>
                <div class="tdh-pl-res-level">${escapeHtml(b.label)}</div>
                <p class="tdh-pl-res-sub"><b>${escapeHtml(b.title)}</b> — ${escapeHtml(b.summary)}</p>
              </div>
            </div>
            <div class="tdh-pl-skills">
              ${r.skills.map((s) => `
              <div class="tdh-pl-sk-row">
                <div class="tdh-pl-sk-head"><b><span class="zh" style="color:var(--seal);margin-right:4px;">${escapeHtml(D.skills[s.id].zh)}</span>${escapeHtml(D.skills[s.id].label)}</b><span>${s.ok}/${s.total} đúng · ${s.pct}% · ${s.word}</span></div>
                <div class="tdh-pl-sk-track"><i class="tier-${s.tier}" style="width:${s.pct}%;"></i></div>
              </div>`).join("")}
            </div>
            <div class="tdh-pl-res-tip"><b>Gợi ý bước đầu:</b> ${escapeHtml(b.nextTip)}</div>
            <div class="tdh-pl-res-actions">
              <button type="button" class="tdh-cta" data-pl-act="go">Vào đúng lộ trình: ${escapeHtml(b.label)} ${arrow}</button>
              <div class="tdh-pl-res-sub-acts">
                ${renderPlacementGoalButton(b)}
                <button type="button" class="btn-pill" data-pl-act="restart">↺ Làm lại bài test</button>
                <span style="font-size:12px;color:var(--ink-500-aa);">${r.correct}/${r.total} câu đúng · ${formatPlacementClock(ps.elapsedSec)}</span>
              </div>
            </div>
            <details class="tdh-pl-review">
              <summary>Xem lại ${r.total} câu vừa làm &amp; giải thích</summary>
              ${renderPlacementReview()}
            </details>`;
  }
}

// Gợi ý HSK mục tiêu từ kết quả Test trình độ (phiếu 022): trình độ hiện tại + 1, tối đa HSK 4.
function placementSuggestedGoalHsk(bookId) {
  const m = /^hsk(\d)/.exec(String(bookId || ""));
  const level = m ? Number(m[1]) : 1;
  return Math.min(4, level + 1);
}

function renderPlacementGoalButton(band) {
  const hsk = placementSuggestedGoalHsk(band && band.bookId);
  const cur = normalizeGoal(state.goal);
  if (cur.t > 0 && cur.hsk === hsk) return `<span style="font-size:12px;color:var(--ink-500-aa);">Mục tiêu hiện tại: HSK ${hsk}</span>`;
  return `<button type="button" class="btn-pill" data-pl-act="set-goal" data-pl-goal-hsk="${hsk}">🎯 Đặt HSK ${hsk} làm mục tiêu</button>`;
}

function goToPlacementLesson(bookId, lessonNum) {
  closePlacementModal();
  selectBook(bookId, lessonNum, "lesson");
}

// Phím tắt trong cửa sổ Test trình độ: 1–4 chọn phương án, Enter sang câu kế. Trả về true khi đã xử lý.
function handlePlacementKeydown(e) {
  if (!isPlacementOpen() || placementState.step !== "question" || !placementState.current) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (e.key >= "1" && e.key <= "4") {
    const i = Number(e.key) - 1;
    if (i < placementState.current.options.length) {
      e.preventDefault();
      placementState.selected = i;
      renderPlacementModal();
      return true;
    }
  } else if (e.key === "Enter" && placementState.selected >= 0) {
    e.preventDefault();
    submitPlacementAnswer(placementState.selected, false);
    return true;
  }
  return false;
}

// Click: cửa sổ Test trình độ HSK 3.0 (mở bằng [data-open-modal="placement"] nằm ở handleQuickModalClick).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handlePlacementClick(e) {
  if (e.target.id === "btnClosePlacement" || e.target.id === "placementModal") {
    closePlacementModal();
    return true;
  }
  if (!e.target.closest("#placementModal")) return false;
  const presetBtn = e.target.closest("[data-pl-preset]");
  if (presetBtn) {
    placementState.preset = presetBtn.dataset.plPreset;
    renderPlacementModal();
    return true;
  }
  const optBtn = e.target.closest("[data-pl-opt]");
  if (optBtn) {
    placementState.selected = Number(optBtn.dataset.plOpt);
    renderPlacementModal();
    return true;
  }
  const actBtn = e.target.closest("[data-pl-act]");
  if (actBtn) {
    const act = actBtn.dataset.plAct;
    if (act === "start") {
      startPlacementTest(placementState.preset);
    } else if (act === "restart") {
      placementState.step = "intro";
      renderPlacementModal();
    } else if (act === "next") {
      if (placementState.selected >= 0) submitPlacementAnswer(placementState.selected, false);
    } else if (act === "skip") {
      submitPlacementAnswer(-1, true);
    } else if (act === "speak") {
      const q = placementState.current;
      if (q) speakPlacementText(q.audioText, Number(actBtn.dataset.plRate) || 1.0);
    } else if (act === "transcript") {
      placementState.showTranscript = true;
      renderPlacementModal();
    } else if (act === "set-goal") {
      const n = Number(actBtn.dataset.plGoalHsk);
      if (n >= 1 && n <= 4) {
        setGoal({ hsk: n });
        renderPlacementModal();
        if (state.view === "home") renderHomeView();
      }
    } else if (act === "go" && placementState.result) {
      goToPlacementLesson(placementState.result.band.bookId, placementState.result.band.lessonNum);
    } else if (act === "go-last") {
      const last = loadLastPlacementResult();
      if (last && BOOK_META[last.bookId]) goToPlacementLesson(last.bookId, last.lessonNum);
    } else if (act === "retry-load") {
      _lazyScriptCache["data/placement_test.js"] = null;
      openPlacementModal();
    }
    return true;
  }
  return false;
}

/* ========================================================================
   Hộp Ôn 5 phút hôm nay — phiên ôn SRS 8–10 câu (phiếu tasks/014)
   - Lõi dữ liệu ở js/core.js: recordVocabSrs, computeSrsNext, normalizeSrsEntry, pruneDailyReviewDone,
     collectSrsLearnedWords, getDailyReviewSummary. Gộp 2 máy ở js/cloud.js (mergeVocabSrs, mergeDailyReviewDone).
   - Nguồn từ: HANZI_FAMILY_INDEX (nạp sẵn) + sách đã nạp + Sổ tay/từ tự thêm. Không nạp thêm hsk2..4b.
   - Bẫy ngữ pháp: cặp Sai ↔ Chuẩn từ tdhCollectHomeAlexTips() (home.js); thiếu dữ liệu thì bù câu từ vựng.
   - XP: lần hoàn thành đầu tiên trong ngày addXp(20); lượt ôn thêm cùng ngày không cộng XP.
   ======================================================================== */
let dailyReviewState = {
  status: "idle", // "idle" | "loading" | "question" | "done"
  mode: "normal", // "normal" | "starter"
  day: "",
  queue: [],
  idx: 0,
  origTotal: 0,
  answered: null,
  showHint: false,
  firstTryOk: 0,
  touched: {},
  touchOrder: 0,
  result: null,
  sessionNo: 0,
  runId: 0,
  owner: "", // state.ownerUserId lúc tạo phiên: phiên dở chỉ được làm tiếp bởi đúng tài khoản đó
};
let _drIndexLookup = null;
// Phiếu 018: câu lỗi sai trộn vào Hộp Ôn vẽ bằng mkQuestionParts (js/mistakes.js) với tên nút/ô gõ riêng của cửa sổ này.
const DR_MK_CFG = { opt: "data-dr-mkopt", act: "data-dr-mkact", inputId: "drMkFillInput" };
const DR_MISTAKE_MAX = 2;
const DR_USER_MAX = 3; // phiếu 027: tối đa 3 từ tự thêm (khóa "u:") đến hạn trong mỗi phiên

function isDailyReviewOpen() {
  const modal = document.getElementById("dailyReviewModal");
  return !!modal && !modal.classList.contains("hidden");
}

// Bỏ phiên ôn đang làm dở trên RAM (gọi khi đổi tài khoản / khôi phục sao lưu), để tiến độ của
// người khác không bị làm tiếp hay ghi sang vocabSrs/dailyReviewDone của tài khoản mới.
function resetDailyReviewSession() {
  const ds = dailyReviewState;
  closeDailyReviewModal();
  ds.runId += 1; // lượt nạp truyện tranh đang chờ (startDailyReviewSession) tự bỏ
  ds.status = "idle";
  ds.mode = "normal";
  ds.day = "";
  ds.queue = [];
  ds.idx = 0;
  ds.origTotal = 0;
  ds.answered = null;
  ds.showHint = false;
  ds.firstTryOk = 0;
  ds.touched = {};
  ds.touchOrder = 0;
  ds.result = null;
  ds.owner = "";
}

// Âm Hán-Việt cho khung phản hồi: hanviet_data.js nạp lười nên có thể chưa có khi mở từ Trang chủ;
// khi đó tra HANZI_FAMILY_INDEX (nạp sẵn ở <head>, có .o từ đa âm và .c từng chữ).
function drHanVietLabel(hanzi) {
  return getHanVietLabel(hanzi) || getFamilyWordHanViet(hanzi);
}

function stopDailyReviewAudio() {
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch (_) { /* ignore */ }
}

// Đọc chữ Hán bằng giọng zh-CN. Không gọi speak() vì speak() ghi state (touchStudyDay) trước khi học viên trả lời.
function speakDailyReviewText(text, rate) {
  if (!("speechSynthesis" in window) || !text) return false;
  try {
    stopDialoguePlayback(true);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = rate || 1.0;
    const v = pickZhVoice();
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
    return true;
  } catch (_) {
    return false;
  }
}

// Bảng tra từ từ HANZI_FAMILY_INDEX (tĩnh, tạo 1 lần). Từ ghép dạng "上去 / 下去" của bài học cũng tra được.
function getDailyReviewIndexLookup() {
  if (_drIndexLookup) return _drIndexLookup;
  const map = new Map();
  const idx = window.HANZI_FAMILY_INDEX;
  if (!idx || !Array.isArray(idx.w) || !Array.isArray(idx.b)) return map;
  const combos = new Map();
  idx.w.forEach((row) => {
    if (!row || !row[0] || !row[2]) return;
    const info = { hanzi: String(row[0]), pinyin: String(row[1] || ""), vi: String(row[2]), bookId: idx.b[row[3]] || "hsk1", lessonNum: Number(row[4]) || 1 };
    if (!map.has(info.hanzi)) map.set(info.hanzi, info);
    if (row[5]) {
      const list = combos.get(row[5]) || [];
      list.push(info);
      combos.set(row[5], list);
    }
  });
  combos.forEach((list, orig) => {
    if (map.has(orig)) return;
    map.set(orig, {
      hanzi: orig,
      pinyin: list.map((x) => x.pinyin).join(" / "),
      vi: list.map((x) => x.vi).join(" / "),
      bookId: list[0].bookId,
      lessonNum: list[0].lessonNum,
      combo: true,
    });
  });
  _drIndexLookup = map;
  return map;
}

// Bảng tra đầy đủ cho 1 phiên: chỉ mục + các sách đã nạp + Sổ tay + từ tự thêm.
function getDailyReviewLookup() {
  const map = new Map(getDailyReviewIndexLookup());
  BOOK_ORDER.forEach((bookId) => {
    const book = curriculum && curriculum[bookId];
    if (!book || !Array.isArray(book.lessons)) return;
    book.lessons.forEach((l) => {
      (l.vocab || []).forEach((v) => {
        if (!v || !v.hanzi || !v.vi || map.has(v.hanzi)) return;
        map.set(String(v.hanzi), { hanzi: String(v.hanzi), pinyin: String(v.pinyin || ""), vi: String(v.vi), bookId, lessonNum: l.lesson, combo: /\//.test(v.hanzi) });
      });
    });
  });
  [].concat(Array.isArray(state.savedWords) ? state.savedWords : [], Array.isArray(state.customWords) ? state.customWords : []).forEach((w) => {
    if (!w || !w.hanzi || !w.vi || map.has(String(w.hanzi))) return;
    map.set(String(w.hanzi), { hanzi: String(w.hanzi), pinyin: String(w.pinyin || ""), vi: String(w.vi), bookId: "", lessonNum: 0, custom: true });
  });
  // Từ của Kho từ HSK 3.0 (js/wordbank.js) đã vào lịch ôn "u:": tra trong các cấp kho từ đã nạp.
  if (window.TDH_WORDBANK && typeof wbkLookupRow === "function") {
    Object.keys(state.vocabSrs || {}).forEach((k) => {
      if (!k.startsWith(SRS_USER_PREFIX)) return;
      const hz = k.slice(SRS_USER_PREFIX.length);
      const row = map.has(hz) ? null : wbkLookupRow(hz);
      if (row) map.set(hz, { hanzi: hz, pinyin: String(row[1] || ""), vi: String(row[2] || ""), bookId: "", lessonNum: 0, custom: true });
    });
  }
  return map;
}

// Có từ "u:" đến hạn mà chưa tra được nghĩa (từ Kho từ HSK 3.0 khi chưa nạp kho) → cần nạp kho từ trước khi bốc câu.
function drNeedsWordBank() {
  if (typeof wbkEnsureAll !== "function") return false;
  const today = getLocalDateKey();
  const srs = state.vocabSrs || {};
  const lookup = getDailyReviewLookup();
  return Object.keys(srs).some((k) => {
    if (!k.startsWith(SRS_USER_PREFIX)) return false;
    const e = normalizeSrsEntry(srs[k]);
    return e.b > 0 && e.d && e.d <= today && !lookup.has(k.slice(SRS_USER_PREFIX.length));
  });
}

function drNormVi(s) {
  return String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
}

// 4 phương án: đáp án + 3 từ nhiễu (ưu tiên cùng quyển), khác chữ Hán và khác nghĩa.
function buildDailyReviewOptions(target, pool) {
  const usedHz = new Set([target.hanzi]);
  const usedVi = new Set([drNormVi(target.vi)]);
  const picks = [];
  const tryAdd = (list) => {
    for (const w of list) {
      if (picks.length >= 3) break;
      const nv = drNormVi(w.vi);
      if (!w.vi || w.combo || usedHz.has(w.hanzi) || usedVi.has(nv)) continue;
      usedHz.add(w.hanzi);
      usedVi.add(nv);
      picks.push(w);
    }
  };
  if (target.bookId) tryAdd(shuffleArr(pool.filter((w) => w.bookId === target.bookId)));
  if (picks.length < 3) tryAdd(shuffleArr(pool));
  return shuffleArr([Object.assign({}, target, { isTarget: true })].concat(picks.map((w) => Object.assign({}, w, { isTarget: false }))));
}

function drCjkCount(s) {
  return (String(s || "").match(/[一-鿿]/g) || []).length;
}

// Chọn 1–2 bẫy ngữ pháp HSK 1 (ưu tiên bài đã học / đang học), xoay vòng theo ngày và số lượt ôn.
function pickDailyReviewGrammarTips(count, starter) {
  if (!count || !(window.GRAMMAR_COMICS && window.GRAMMAR_COMICS["hsk1-1"]) || typeof tdhCollectHomeAlexTips !== "function") return [];
  let tips = [];
  try {
    tips = tdhCollectHomeAlexTips().filter((t) => t.mode === "trap" && t.wrongBubble && t.wrongBubble.zh && t.goodBubble && t.goodBubble.zh && t.wrongBubble.zh !== t.goodBubble.zh);
  } catch (_) {
    tips = [];
  }
  if (!tips.length) return [];
  let pref;
  if (starter) {
    pref = tips.filter((t) => t.lessonNum === 1);
  } else {
    const completed = state.completed || {};
    pref = tips.filter((t) => completed[`hsk1-${t.lessonNum}`] || (state.bookId === "hsk1" && t.lessonNum === state.lessonNum));
  }
  if (pref.length < count) pref = tips;
  const base = tdhDailyAlexTipBase(pref.length) + 1 + (dailyReviewState.sessionNo || 0) * count;
  const out = [];
  for (let i = 0; i < count && i < pref.length; i++) out.push(pref[(base + i) % pref.length]);
  return out;
}

function buildDailyReviewGrammarItem(tip) {
  const w = tip.wrongBubble;
  const g = tip.goodBubble;
  return {
    kind: "grammar",
    tip,
    options: shuffleArr([
      { zh: String(w.zh), py: String(w.py || ""), vi: String(w.vi || ""), isGood: false },
      { zh: String(g.zh), py: String(g.py || ""), vi: String(g.vi || ""), isGood: true },
    ]),
  };
}

// Bốc 8–10 câu: 5 từ vựng SRS + 2 nghe ngắn + 2 bẫy ngữ pháp (người mới tinh: 1 bẫy, tổng 8).
// mkPicks (phiếu 018): tối đa 2 câu lỗi sai đến hạn (mkPickDailyMistakes) đã nạp dữ liệu; mỗi câu dựng được thay 1 câu từ vựng.
function buildDailyReviewQueue(mkPicks) {
  const today = getLocalDateKey();
  const lookup = getDailyReviewLookup();
  const pool = Array.from(getDailyReviewIndexLookup().values()).filter((w) => !w.combo);
  const learned = collectSrsLearnedWords();
  const starter = learned.size === 0 && !Object.keys(state.completed || {}).length;
  const srs = state.vocabSrs || {};
  const savedSet = new Set((Array.isArray(state.savedWords) ? state.savedWords : []).map((w) => w && w.hanzi).filter(Boolean));

  const cands = [];
  learned.forEach((hz) => {
    const info = lookup.get(hz);
    if (!info || !info.vi || !drCjkCount(info.hanzi)) return;
    if (isUserSrsEnrolled(hz)) return; // đã vào lịch ôn riêng ("u:"), chọn ở userPicks bên dưới
    const e = srs[hz] ? normalizeSrsEntry(srs[hz]) : null;
    let score;
    let reason;
    if (e && e.b > 0 && e.d && e.d <= today) {
      const overdue = Math.max(0, diffLocalDays(e.d, today));
      score = 1000 + overdue * 20 + e.l * 35 + (6 - e.b) * 15;
      reason = e.l > 0 ? "weak-due" : overdue > 0 ? "overdue" : "due";
    } else if (e && e.b > 0 && (e.l > 0 || e.b <= 1)) {
      score = 500 + e.l * 30;
      reason = e.l > 0 ? "weak" : "fresh";
    } else if (!e || !e.b) {
      const bi = Math.max(0, BOOK_ORDER.indexOf(info.bookId));
      score = 200 + (savedSet.has(hz) ? 50 : 0) + (info.bookId ? (bi * 20 + (Number(info.lessonNum) || 0)) * 0.4 : 0);
      reason = savedSet.has(hz) ? "saved" : "new";
    } else {
      const ahead = Math.max(0, diffLocalDays(today, e.d));
      score = 100 - Math.min(60, ahead) - e.b * 0.5;
      reason = "ahead";
    }
    cands.push({ info, score: score + Math.random() * 0.5, reason });
  });
  cands.sort((a, b) => b.score - a.score);

  // Từ tự tạo đến hạn (phiếu 027): tối đa DR_USER_MAX từ, từ quá hạn/hay quên lên trước.
  const userPicks = [];
  Object.keys(srs).forEach((k) => {
    if (!k.startsWith(SRS_USER_PREFIX)) return;
    const hz = k.slice(SRS_USER_PREFIX.length);
    const e = normalizeSrsEntry(srs[k]);
    const info = lookup.get(hz);
    if (!e.b || !e.d || e.d > today || !info || !info.vi || !drCjkCount(info.hanzi)) return;
    const overdue = Math.max(0, diffLocalDays(e.d, today));
    userPicks.push({ info: Object.assign({}, info, { srsKey: k }), score: overdue * 20 + e.l * 35 + (6 - e.b) * 15 + Math.random() * 0.5, reason: "user" });
  });
  userPicks.sort((a, b) => b.score - a.score);
  userPicks.length = Math.min(userPicks.length, DR_USER_MAX);

  const grammarWant = starter ? 1 : 2;
  const tips = pickDailyReviewGrammarTips(grammarWant, starter);
  const vocabN = 5 + (grammarWant - tips.length);
  const listenN = 2;

  // Từ bù khi chưa đủ (người mới tinh / ít từ): HSK 1 · Bài 01–02, rồi các bài đầu trong chỉ mục.
  const fillers = [];
  const h1 = curriculum && curriculum.hsk1;
  if (h1 && Array.isArray(h1.lessons)) {
    h1.lessons.slice(0, 2).forEach((l) => (l.vocab || []).forEach((v) => {
      if (v && v.hanzi && v.vi && drCjkCount(v.hanzi) && !/\//.test(v.hanzi)) {
        fillers.push(lookup.get(v.hanzi) && !lookup.get(v.hanzi).combo ? lookup.get(v.hanzi) : { hanzi: v.hanzi, pinyin: v.pinyin || "", vi: v.vi, bookId: "hsk1", lessonNum: l.lesson });
      }
    }));
  }
  const fillOrdered = shuffleArr(fillers).concat(pool);

  const used = new Set();
  const take = (list, pred) => {
    const i = list.findIndex((c) => !used.has(c.info.hanzi) && (!pred || pred(c)));
    if (i < 0) return null;
    used.add(list[i].info.hanzi);
    return list[i];
  };
  const fillList = fillOrdered.map((info) => ({ info, reason: starter ? "starter" : "fill" }));
  const vocabPicks = [];
  userPicks.forEach((c) => { used.add(c.info.hanzi); vocabPicks.push(c); });
  for (let i = vocabPicks.length; i < vocabN; i++) {
    const c = take(cands) || take(fillList);
    if (c) vocabPicks.push(c);
  }
  const listenPicks = [];
  for (let i = 0; i < listenN; i++) {
    const rest = cands.filter((c) => !used.has(c.info.hanzi) && !c.info.combo);
    const windowed = rest.slice(0, 6);
    const multi = windowed.find((c) => drCjkCount(c.info.hanzi) >= 2);
    let c = multi || rest[0] || null;
    if (c) used.add(c.info.hanzi);
    else c = take(fillList, (x) => drCjkCount(x.info.hanzi) >= 2 && !x.info.combo) || take(fillList, (x) => !x.info.combo);
    if (c) listenPicks.push(c);
  }

  const mkVocab = (c, i) => ({
    kind: "vocab",
    dir: c.info.combo || i % 2 === 0 ? "zh_to_vi" : "vi_to_zh",
    word: c.info,
    reason: c.reason,
    options: buildDailyReviewOptions(c.info, pool),
  });
  const mkListen = (c) => ({ kind: "listen", word: c.info, reason: c.reason, options: buildDailyReviewOptions(c.info, pool) });
  const M = (Array.isArray(mkPicks) && typeof mkResolveItem === "function" ? mkPicks.map(mkResolveItem).filter(Boolean) : [])
    .slice(0, DR_MISTAKE_MAX).map((mk) => ({ kind: "mistake", mk }));
  const V = vocabPicks.map(mkVocab).slice(0, Math.max(3, vocabPicks.length - M.length));
  const L = listenPicks.map(mkListen);
  const G = tips.map(buildDailyReviewGrammarItem);
  // Thứ tự: V V V L V V L (V bù…) G G — câu dễ vào nhịp trước, bẫy ngữ pháp chốt cuối.
  const items = [];
  V.slice(0, 3).forEach((x) => items.push(x));
  if (L[0]) items.push(L[0]);
  V.slice(3, 5).forEach((x) => items.push(x));
  if (L[1]) items.push(L[1]);
  V.slice(5).forEach((x) => items.push(x));
  M.forEach((x) => items.push(x));
  G.forEach((x) => items.push(x));
  return { items, mode: starter ? "starter" : "normal" };
}

function openDailyReviewModal() {
  closeMobileDrawer();
  stopStrokeAnim();
  closePlacementModal();
  ["roadmapModal", "searchModal", "notebookModal", "toolsModal", "settingsModal", "progressModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  const modal = document.getElementById("dailyReviewModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  const ds = dailyReviewState;
  // Đóng giữa chừng rồi mở lại trong cùng ngày: làm tiếp câu đang dở.
  if (ds.status === "question" && ds.day === getLocalDateKey() && ds.idx < ds.queue.length && ds.owner === (state.ownerUserId || "")) {
    renderDailyReviewModal();
    return;
  }
  startDailyReviewSession();
}

function closeDailyReviewModal() {
  stopDailyReviewAudio();
  const modal = document.getElementById("dailyReviewModal");
  if (modal) modal.classList.add("hidden");
}

function startDailyReviewSession() {
  const ds = dailyReviewState;
  stopDailyReviewAudio();
  ds.runId += 1;
  ds.sessionNo += 1;
  const runId = ds.runId;
  // Phiếu 018: câu lỗi sai đến hạn (đề thi trước) cần dữ liệu đề / sách: nạp lười cùng lúc với truyện tranh.
  // Bốc dư 2 câu dự phòng: câu nào không dựng được (đề/sách không còn, nạp lỗi) thì câu sau thế chỗ.
  const mkPicks = typeof mkPickDailyMistakes === "function" ? mkPickDailyMistakes(DR_MISTAKE_MAX + 2) : [];
  const needComics = !(window.GRAMMAR_COMICS && window.GRAMMAR_COMICS["hsk1-1"]);
  const needMk = mkPicks.length > 0 && !mkDataReady(mkPicks);
  const needWbk = drNeedsWordBank();
  if (!needComics && !needMk && !needWbk) {
    beginDailyReviewQueue(mkPicks);
    return;
  }
  ds.status = "loading";
  renderDailyReviewModal();
  // Mất mạng / tải lỗi: sau tối đa 5 giây vẫn mở phiên, bù câu từ vựng thay bẫy ngữ pháp / câu lỗi chưa nạp được.
  const timeout = new Promise((resolve) => setTimeout(() => resolve(false), 5000));
  const jobs = [];
  if (needComics) jobs.push(ensureGrammarComics("hsk1").catch(() => false));
  if (needMk) jobs.push(mkEnsureData(mkPicks).catch(() => false));
  if (needWbk) jobs.push(wbkEnsureAll().catch(() => false));
  Promise.race([Promise.all(jobs), timeout]).then(() => {
    if (runId !== ds.runId) return;
    beginDailyReviewQueue(mkPicks);
  });
}

function beginDailyReviewQueue(mkPicks) {
  const ds = dailyReviewState;
  const built = buildDailyReviewQueue(mkPicks);
  ds.status = "question";
  ds.mode = built.mode;
  ds.day = getLocalDateKey();
  ds.owner = state.ownerUserId || "";
  ds.queue = built.items;
  ds.idx = 0;
  ds.origTotal = built.items.length;
  ds.answered = null;
  ds.showHint = !("speechSynthesis" in window);
  ds.firstTryOk = 0;
  ds.touched = {};
  ds.touchOrder = 0;
  ds.result = null;
  if (!ds.queue.length) {
    ds.status = "idle";
  }
  if (isDailyReviewOpen()) {
    renderDailyReviewModal();
    const first = ds.queue[0];
    if (first && first.kind === "listen") speakDailyReviewText(first.word.hanzi, 1.0);
  }
}

function drTouchWord(word, res, forgot) {
  const ds = dailyReviewState;
  let t = ds.touched[word.hanzi];
  if (!t) {
    ds.touchOrder += 1;
    t = ds.touched[word.hanzi] = { word, startBox: res.prevBox, order: ds.touchOrder, forgot: false, res };
  }
  t.res = res;
  if (forgot) t.forgot = true;
}

function submitDailyReviewAnswer(choiceIdx, skipped) {
  const ds = dailyReviewState;
  if (ds.status !== "question" || ds.answered) return;
  const item = ds.queue[ds.idx];
  if (!item) return;
  if (item.kind === "grammar") {
    const correct = !skipped && !!(item.options[choiceIdx] && item.options[choiceIdx].isGood);
    if (correct) ds.firstTryOk += 1;
    ds.answered = { choice: skipped ? -1 : choiceIdx, correct, skipped: !!skipped };
    playSfx(correct ? "ok" : "bad");
    renderDailyReviewModal();
    return;
  }
  const key = item.word.hanzi;
  const srsKey = item.word.srsKey || key; // từ tự tạo ("u:...") có lịch riêng (phiếu 027)
  const raw = state.vocabSrs && state.vocabSrs[srsKey];
  const prevEntry = raw && typeof raw === "object" ? Object.assign({}, raw) : null;
  const correct = !skipped && !!(item.options[choiceIdx] && item.options[choiceIdx].isTarget);
  let srs = null;
  let canRate = false;
  if (!item.isRetry) {
    if (correct) ds.firstTryOk += 1;
    srs = recordVocabSrs(srsKey, correct ? "good" : "again");
    if (srs) drTouchWord(item.word, srs, !correct);
    canRate = correct && !!srs;
    if (!correct) {
      // Đẩy lại 1 lần cuối phiên (không cộng XP, không ghi SRS lần 2).
      const retry = Object.assign({}, item, { isRetry: true, options: buildDailyReviewOptions(item.word, Array.from(getDailyReviewIndexLookup().values()).filter((w) => !w.combo)) });
      ds.queue.push(retry);
    }
  }
  ds.answered = { choice: skipped ? -1 : choiceIdx, correct, skipped: !!skipped, prevEntry, srs, rating: correct ? "good" : "again", canRate };
  playSfx(correct ? "ok" : "bad");
  renderDailyReviewModal();
  speakDailyReviewText(key, 1.0);
}

// Phiếu 018: trả lời câu lỗi sai trong Hộp Ôn. value: id phương án hoặc chữ đã gõ. Ghi vào state.mistakes
// (recordMistakeSrs), KHÔNG ghi vocabSrs, không cộng XP riêng (XP Hộp Ôn vẫn chỉ ở finishDailyReviewSession).
function submitDailyReviewMistake(value, skipped) {
  const ds = dailyReviewState;
  if (ds.status !== "question" || ds.answered) return;
  const item = ds.queue[ds.idx];
  if (!item || item.kind !== "mistake") return;
  const correct = !skipped && mkIsCorrect(item.mk, value);
  let srs = null;
  if (!item.isRetry) {
    if (correct) ds.firstTryOk += 1;
    srs = recordMistakeSrs(item.mk.key, correct ? "good" : "again");
    if (!correct) {
      // Đẩy lại 1 lần cuối phiên (không ghi lịch ôn lần 2).
      ds.queue.push(Object.assign({}, item, { isRetry: true, mk: Object.assign({}, item.mk, { isRetry: true }) }));
    }
  }
  ds.answered = { choice: -1, value: skipped ? "" : String(value == null ? "" : value), correct, skipped: !!skipped, srs };
  playSfx(correct ? "ok" : "bad");
  renderDailyReviewModal();
}

// Nút chỉnh nhịp sau câu đúng: tính lại từ bản trước câu hỏi nên r không bị cộng đúp.
function adjustDailyReviewSrs(rating) {
  const ds = dailyReviewState;
  const a = ds.answered;
  const item = ds.queue[ds.idx];
  if (!a || !a.canRate || !item || !item.word || !["hard", "good", "easy"].includes(rating)) return;
  if (a.rating === rating) return;
  const res = recordVocabSrs(item.word.srsKey || item.word.hanzi, rating, { base: a.prevEntry });
  if (!res) return;
  a.srs = res;
  a.rating = rating;
  drTouchWord(item.word, res, false);
  renderDailyReviewModal();
}

function advanceDailyReview() {
  const ds = dailyReviewState;
  if (ds.status !== "question" || !ds.answered) return;
  stopDailyReviewAudio();
  ds.idx += 1;
  ds.answered = null;
  ds.showHint = !("speechSynthesis" in window);
  if (ds.idx >= ds.queue.length) {
    finishDailyReviewSession();
    return;
  }
  renderDailyReviewModal();
  const it = ds.queue[ds.idx];
  if (it && it.kind === "listen") speakDailyReviewText(it.word.hanzi, 1.0);
}

function finishDailyReviewSession() {
  const ds = dailyReviewState;
  const today = getLocalDateKey();
  if (!state.dailyReviewDone || typeof state.dailyReviewDone !== "object" || Array.isArray(state.dailyReviewDone)) state.dailyReviewDone = {};
  const prev = state.dailyReviewDone[today];
  const alreadyDoneToday = Boolean(prev);
  const prevC = prev ? Number(prev.c) || 0 : 0;
  const prevOk = prev ? Number(prev.ok) || 0 : 0;
  state.dailyReviewDone[today] = { c: Math.max(prevC, ds.origTotal), ok: Math.max(prevOk, ds.firstTryOk), at: Date.now() };
  state.dailyReviewDone = pruneDailyReviewDone(state.dailyReviewDone);
  if (!alreadyDoneToday) {
    addXp(20); // touchStudyDay + sổ syncLedger + saveState + updateHeaderStats
  } else {
    saveState();
  }
  const tomorrow = shiftLocalDateKey(today, 1);
  const rows = Object.values(ds.touched).sort((a, b) => a.order - b.order);
  ds.result = {
    firstTime: !alreadyDoneToday,
    ok: ds.firstTryOk,
    total: ds.origTotal,
    up: rows.filter((t) => !t.forgot && t.res && t.res.nextBox > t.startBox).length,
    tomorrow: rows.filter((t) => t.res && t.res.due === tomorrow).length,
    rows,
    streak: Number(state.streak) || 1,
  };
  ds.status = "done";
  ds.answered = null;
  renderDailyReviewModal();
  if (state.view === "home") renderHomeView();
  updateHeaderStats();
}

function drColoredHanzi(hanzi, pinyin) {
  const syls = splitVocabPinyinForChars(hanzi, pinyin);
  let i = 0;
  return Array.from(String(hanzi || "")).map((ch) => {
    if (!/[一-鿿]/.test(ch)) return escapeHtml(ch);
    const syl = syls[i++] || "";
    const cls = state.toneColors && syl ? detectToneClass(syl) : "";
    return cls ? `<span class="${cls}">${escapeHtml(ch)}</span>` : escapeHtml(ch);
  }).join("");
}

function drDaysLabel(days) {
  return days <= 1 ? "ngày mai" : `${days} ngày nữa`;
}

function drSourceLabel(item) {
  const w = item.word;
  const meta = w.bookId && BOOK_META[w.bookId];
  const where = meta ? `${meta.shortName} · Bài ${formatLessonDisplayNum(w.bookId, w.lessonNum)}` : "Sổ tay";
  const raw = state.vocabSrs && state.vocabSrs[w.srsKey || w.hanzi];
  const e = raw ? normalizeSrsEntry(raw) : null;
  const today = dailyReviewState.day || getLocalDateKey();
  let why = "";
  let warn = false;
  if (item.isRetry) { why = "Nhắc lại cuối phiên"; warn = true; }
  else if (item.reason === "weak-due" || item.reason === "weak") { why = `Hay sai (${e ? e.l : 1} lần)`; warn = true; }
  else if (item.reason === "overdue") { why = `Quá hạn ${Math.max(1, diffLocalDays(e && e.d ? e.d : today, today))} ngày`; warn = true; }
  else if (item.reason === "due") why = "Đến hạn hôm nay";
  else if (item.reason === "fresh") why = "Mới vào hộp ôn";
  else if (item.reason === "user") why = e && e.l > 0 ? `Từ của bạn · hay quên (${e.l} lần)` : "Từ của bạn (Sổ tay)";
  else if (item.reason === "saved") why = "Từ trong Sổ tay";
  else if (item.reason === "new") why = "Từ đã học";
  else if (item.reason === "ahead") why = "Ôn trước hạn";
  else if (item.reason === "starter") why = "Khởi động";
  else why = "Từ cơ bản";
  return { text: `${where} · ${why}`, warn };
}

function drBoxDotsHtml(hanzi) {
  const raw = state.vocabSrs && state.vocabSrs[hanzi];
  const b = raw ? normalizeSrsEntry(raw).b : 0;
  if (!b) return `<span class="tdh-srs-box-dots" title="Từ chưa có lịch ôn">Từ mới <i></i><i></i><i></i><i></i><i></i></span>`;
  return `<span class="tdh-srs-box-dots" title="Bậc nhớ SRS ${b}/5">Hộp ${b}/5 ${[1, 2, 3, 4, 5].map((n) => `<i${n <= b ? ' class="on"' : ""}></i>`).join("")}</span>`;
}

function renderDailyReviewModal() {
  const host = document.getElementById("dailyReviewModalBody");
  if (!host) return;
  const ds = dailyReviewState;
  const arrow = "→";
  const hasSpeech = "speechSynthesis" in window;
  const vol = ico("volume");

  if (ds.status === "loading") {
    host.innerHTML = `<p class="tdh-srs-card-sub">Đang bốc câu cho hộp ôn hôm nay…</p>`;
    return;
  }
  if (ds.status === "done" && ds.result) {
    const r = ds.result;
    const sub = r.firstTime
      ? `+20 XP · Chuỗi học ${r.streak} ngày liên tiếp. Hôm nay bạn đã có dấu trên Sổ chuỗi ngày rồi.`
      : "Hoàn thành lượt ôn thêm · Đã giữ chuỗi hôm nay rồi (lượt ôn thêm không cộng XP, lịch ôn các từ vẫn được cập nhật).";
    const rowsHtml = r.rows.map((t) => {
      const due = t.forgot
        ? `<span class="tdh-srs-rv-due is-reset">Quên · Ôn lại mai</span>`
        : `<span class="tdh-srs-rv-due${t.res.nextBox > t.startBox ? " is-up" : ""}">Hộp ${t.res.nextBox} · ${t.res.days <= 1 ? "mai" : `+${t.res.days} ngày`}</span>`;
      return `
              <div class="tdh-srs-rv-row">
                <div class="tdh-srs-rv-main"><span class="zh">${escapeHtml(t.word.hanzi)}</span><span>${escapeHtml(t.word.pinyin)} · ${escapeHtml(t.word.vi)}</span></div>
                ${due}
              </div>`;
    }).join("");
    host.innerHTML = `
            <div class="tdh-srs-done-hero">
              <div class="tdh-srs-stamp-seal">温<small>ĐÃ KÝ</small></div>
              <div>
                <div class="tdh-srs-done-kicker">${r.firstTime ? "Hoàn thành hộp ôn hôm nay" : "Lượt ôn thêm"}</div>
                <h3 class="tdh-srs-done-title">${r.firstTime ? "Đã đóng dấu giữ chuỗi!" : "Ôn thêm xong, nhớ chắc hơn!"}</h3>
                <p class="tdh-srs-done-sub" id="drDoneSub">${sub}</p>
              </div>
            </div>
            <div class="tdh-srs-summary-grid">
              <div class="tdh-srs-stat-box"><b>${r.ok} / ${r.total}</b><span>Câu đúng</span></div>
              <div class="tdh-srs-stat-box"><b>${r.up} từ</b><span>Lên bậc nhớ</span></div>
              <div class="tdh-srs-stat-box"><b>${r.tomorrow} từ</b><span>Hẹn ôn ngày mai</span></div>
            </div>
            ${r.rows.length ? `<details class="tdh-srs-review-list">
              <summary>Xem lịch ôn tiếp theo của ${r.rows.length} từ vừa luyện</summary>
              ${rowsHtml}
            </details>` : ""}
            <div class="tdh-srs-done-acts">
              <button type="button" class="tdh-cta" data-dr-act="home">Về Trang chủ</button>
              <div class="tdh-srs-done-sub-acts">
                <button type="button" class="tdh-mini-link" data-dr-act="again">Ôn thêm 1 lượt nữa</button>
                <button type="button" class="tdh-mini-link" data-dr-act="mixed">Mở Tổng ôn nhiều bài ${arrow}</button>
              </div>
            </div>`;
    return;
  }
  const item = ds.status === "question" ? ds.queue[ds.idx] : null;
  if (!item) {
    host.innerHTML = `<p class="tdh-srs-card-sub">Chưa bốc được câu ôn nào. Học thêm một bài rồi quay lại nhé.</p>`;
    return;
  }

  const a = ds.answered;
  const letters = ["A", "B", "C", "D"];
  const n = ds.idx + 1;
  const total = ds.queue.length;
  const pct = Math.round(((ds.idx + (a ? 1 : 0)) / Math.max(1, total)) * 100);
  const kind = item.kind === "mistake" ? ["错", "Câu từng sai"] : item.kind === "grammar" ? ["法", "Bẫy ngữ pháp"] : item.kind === "listen" ? ["听", "Nghe ngắn"] : ["词", "Từ vựng SRS"];
  const top = `
            <div class="tdh-srs-top">
              <div class="tdh-srs-top-row">
                <span class="tdh-srs-kind-wrap">
                  <span class="tdh-srs-kind-tag"><span class="zh">${kind[0]}</span>${kind[1]}</span>
                  ${item.isRetry ? `<span class="tdh-srs-retry-tag">Nhắc lại</span>` : ""}
                </span>
                <span id="drCounter">Câu ${n} / ${total} · Đúng ${ds.firstTryOk}</span>
              </div>
              <div class="tdh-srs-bar"><i style="width:${pct}%"></i></div>
            </div>`;

  const optState = (isRight, i) => {
    if (!a) return "";
    if (isRight) return " is-correct";
    if (i === a.choice) return " is-wrong";
    return " is-dim";
  };

  let stem = "";
  let opts = "";
  let fb = "";
  let mkTyping = false;
  if (item.kind === "mistake") {
    const q = mkQuestionParts(item.mk, a ? { value: a.value, correct: a.correct, skipped: a.skipped, srs: a.srs } : null, ds.showHint, DR_MK_CFG);
    stem = q.stem;
    opts = q.opts;
    fb = q.fb;
    mkTyping = q.typing;
  } else if (item.kind === "grammar") {
    const t = item.tip;
    stem = `
            <div class="tdh-srs-stem">
              <div class="tdh-srs-stem-top"><span class="tdh-srs-source">HSK 1 · Bài ${escapeHtml(t.lessonDisp)} · ${escapeHtml(t.title)}</span></div>
              <p class="tdh-srs-prompt">Câu nào nói đúng, tự nhiên theo điểm ngữ pháp này?</p>
            </div>`;
    opts = item.options.map((o, i) => `
              <button type="button" class="tdh-srs-opt${optState(o.isGood, i)}" data-dr-opt="${i}" ${a ? "disabled" : ""}>
                <span class="tdh-srs-opt-key">${letters[i]}</span>
                <span class="tdh-srs-opt-txt"><b class="zh">${escapeHtml(o.zh)}</b>${a && (o.py || o.vi) ? `<span>${escapeHtml([o.py, o.vi].filter(Boolean).join(" · "))}</span>` : ""}</span>
              </button>`).join("");
    if (a) {
      const good = item.options.find((o) => o.isGood);
      fb = `
            <div class="tdh-srs-fb ${a.correct ? "is-ok" : "is-bad"}">
              <div class="tdh-srs-fb-head">
                <span class="tdh-srs-fb-verdict">${a.correct ? "✓ Chuẩn rồi, không dính bẫy!" : a.skipped ? "Cùng xem câu chuẩn nhé" : "✗ Dính bẫy rồi!"}</span>
                <button type="button" class="tdh-srs-audio-sub" data-dr-act="speak-good" data-dr-text="${escapeHtml(good ? good.zh : "")}">${vol} Nghe câu chuẩn</button>
              </div>
              <p class="tdh-srs-fb-note"><strong>*Mẹo Thầy Alex:</strong> ${formatGrammarInline(t.note)}</p>
            </div>`;
    }
  } else {
    const w = item.word;
    const src = drSourceLabel(item);
    const stemTop = `<div class="tdh-srs-stem-top"><span class="tdh-srs-source${src.warn ? " is-warn" : ""}">${escapeHtml(src.text)}</span>${drBoxDotsHtml(w.srsKey || w.hanzi)}</div>`;
    if (item.kind === "listen") {
      stem = `
            <div class="tdh-srs-stem">
              ${stemTop}
              <p class="tdh-srs-prompt">Nghe phát âm và chọn đúng từ bạn nghe được:</p>
              ${hasSpeech ? `<div class="tdh-srs-audio-row">
                <button type="button" class="tdh-srs-audio-main" data-dr-act="speak" data-dr-speed="1">${vol} Nghe mẫu (1.0×)</button>
                <button type="button" class="tdh-srs-audio-sub" data-dr-act="speak" data-dr-speed="0.75">Chậm 0.75×</button>
              </div>` : ""}
              ${ds.showHint || a
          ? `<p class="tdh-srs-py" id="drPinyinHint">Gợi ý Pinyin: ${escapeHtml(w.pinyin)}</p>`
          : `<button type="button" class="tdh-srs-audio-help" data-dr-act="hint">Không nghe thấy loa? Hiện Pinyin gợi ý</button>`}
            </div>`;
      opts = item.options.map((o, i) => `
              <button type="button" class="tdh-srs-opt${optState(o.isTarget, i)}" data-dr-opt="${i}" ${a ? "disabled" : ""}>
                <span class="tdh-srs-opt-key">${letters[i]}</span>
                <span class="tdh-srs-opt-txt"><b class="zh">${escapeHtml(o.hanzi)}</b><span>${escapeHtml(a ? `${o.pinyin} · ${o.vi}` : o.vi)}</span></span>
              </button>`).join("");
    } else if (item.dir === "vi_to_zh") {
      stem = `
            <div class="tdh-srs-stem">
              ${stemTop}
              <p class="tdh-srs-prompt">Chọn chữ Hán đúng với nghĩa:</p>
              <p class="tdh-srs-zh is-vi">${escapeHtml(w.vi)}</p>
            </div>`;
      opts = item.options.map((o, i) => `
              <button type="button" class="tdh-srs-opt${optState(o.isTarget, i)}" data-dr-opt="${i}" ${a ? "disabled" : ""}>
                <span class="tdh-srs-opt-key">${letters[i]}</span>
                <span class="tdh-srs-opt-txt"><b class="zh">${escapeHtml(o.hanzi)}</b>${a ? `<span>${escapeHtml(`${o.pinyin} · ${o.vi}`)}</span>` : ""}</span>
              </button>`).join("");
    } else {
      stem = `
            <div class="tdh-srs-stem">
              ${stemTop}
              <p class="tdh-srs-prompt">Chọn nghĩa tiếng Việt đúng của từ sau:</p>
              <div class="tdh-srs-zh-row">
                <p class="tdh-srs-zh">${drColoredHanzi(w.hanzi, w.pinyin)}</p>
                ${hasSpeech ? `<button type="button" class="tdh-srs-audio-sub" data-dr-act="speak" data-dr-speed="1">${vol} Nghe</button>` : ""}
              </div>
            </div>`;
      opts = item.options.map((o, i) => `
              <button type="button" class="tdh-srs-opt${optState(o.isTarget, i)}" data-dr-opt="${i}" ${a ? "disabled" : ""}>
                <span class="tdh-srs-opt-key">${letters[i]}</span>
                <span class="tdh-srs-opt-txt"><b>${escapeHtml(o.vi)}</b>${a ? `<span>${escapeHtml(`${o.hanzi} · ${o.pinyin}`)}</span>` : ""}</span>
              </button>`).join("");
    }
    if (a) {
      const hv = drHanVietLabel(w.hanzi);
      let rateRow = "";
      if (a.canRate && a.srs) {
        const base = normalizeSrsEntry(a.prevEntry);
        const pv = (o) => computeSrsNext(base, o).days;
        const btn = (o, label) => `<button type="button" class="tdh-srs-rate-btn${a.rating === o ? " is-active" : ""}" data-dr-rate="${o}" aria-pressed="${a.rating === o}">${label} (${pv(o) <= 1 ? "1 ngày" : `${pv(o)} ngày`})</button>`;
        rateRow = `
              <div class="tdh-srs-rate-row">
                <span class="tdh-srs-rate-label" id="drRateLabel">Lịch ôn lại: <strong>${drDaysLabel(a.srs.days)}</strong> · Hộp ${a.srs.nextBox}/5</span>
                <div class="tdh-srs-rate-pills">${btn("hard", "Hơi khó")}${btn("good", "Tốt")}${btn("easy", "Quá dễ")}</div>
              </div>`;
      } else if (!a.correct) {
        rateRow = `<p class="tdh-srs-fb-note">${item.isRetry ? "Từ này vẫn hẹn ôn lại vào ngày mai." : "Đã đặt lại về Hộp 1, hẹn ôn ngày mai. Từ này sẽ quay lại 1 lần ở cuối phiên."}</p>`;
      } else {
        rateRow = `<p class="tdh-srs-fb-note">Nhớ lại rồi! Từ này vẫn hẹn ôn ngày mai cho chắc.</p>`;
      }
      fb = `
            <div class="tdh-srs-fb ${a.correct ? "is-ok" : "is-bad"}">
              <div class="tdh-srs-fb-head">
                <span class="tdh-srs-fb-verdict">${a.correct ? "✓ Chính xác!" : a.skipped ? "Đã ghi: cần ôn lại từ này" : "✗ Chưa đúng"}</span>
                ${hv ? `<span class="tdh-srs-fb-hv">${escapeHtml(hv.toUpperCase())}</span>` : ""}
              </div>
              <div class="tdh-srs-fb-word">
                <span class="zh">${drColoredHanzi(w.hanzi, w.pinyin)}</span>
                <span>${escapeHtml(w.pinyin)} — ${escapeHtml(w.vi)}</span>
              </div>
              ${rateRow}
            </div>`;
    }
  }

  const isLast = ds.idx >= ds.queue.length - 1;
  const foot = a
    ? `<div class="tdh-srs-foot">
              <span class="tdh-srs-card-meta">Bấm Enter để ${isLast ? "xem kết quả" : "sang câu kế"}</span>
              <button type="button" class="tdh-cta" data-dr-act="next">${isLast ? "Xem kết quả &amp; Đóng dấu" : "Câu tiếp theo"} ${arrow}</button>
            </div>`
    : `<div class="tdh-srs-foot">
              <button type="button" class="tdh-srs-skip-btn" data-dr-act="skip">${item.kind === "grammar" ? "Mình chưa chắc câu này" : item.kind === "mistake" ? "Mình quên câu này" : "Mình quên từ này"}</button>
              ${mkTyping ? `<span class="tdh-srs-card-meta">Gõ xong bấm Enter hoặc Kiểm tra</span>` : `<button type="button" class="tdh-cta" disabled>Chọn đáp án để tiếp</button>`}
            </div>`;

  host.innerHTML = `${top}${stem}<div class="tdh-srs-opts">${opts}</div>${fb}${foot}`;
  if (!a && mkTyping) {
    const inp = document.getElementById(DR_MK_CFG.inputId);
    if (inp) inp.focus();
  }
}

// Phím tắt trong Hộp Ôn: 1–4 chọn phương án, Enter sang câu kế. Trả về true khi đã xử lý.
function handleDailyReviewKeydown(e) {
  if (!isDailyReviewOpen() || dailyReviewState.status !== "question") return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea") {
    // Phiếu 018: Enter trong ô gõ của câu lỗi sai = Kiểm tra (bỏ qua khi bộ gõ đang soạn chữ).
    if (e.target.id === DR_MK_CFG.inputId && e.key === "Enter" && !dailyReviewState.answered && !e.isComposing) {
      e.preventDefault();
      if (String(e.target.value).trim()) submitDailyReviewMistake(e.target.value, false);
      return true;
    }
    return false;
  }
  const item = dailyReviewState.queue[dailyReviewState.idx];
  if (!item) return false;
  if (item.kind === "mistake") {
    if (!dailyReviewState.answered && !mkIsTyping(item.mk) && e.key >= "1" && e.key <= "4") {
      const c = item.mk.choices[Number(e.key) - 1];
      if (c) {
        e.preventDefault();
        submitDailyReviewMistake(c.id, false);
        return true;
      }
    } else if (dailyReviewState.answered && e.key === "Enter") {
      e.preventDefault();
      advanceDailyReview();
      return true;
    }
    return false;
  }
  if (!dailyReviewState.answered && e.key >= "1" && e.key <= "4") {
    const i = Number(e.key) - 1;
    if (i < item.options.length) {
      e.preventDefault();
      submitDailyReviewAnswer(i, false);
      return true;
    }
  } else if (dailyReviewState.answered && e.key === "Enter") {
    e.preventDefault();
    advanceDailyReview();
    return true;
  }
  return false;
}

// Click: Hộp Ôn 5 phút (mở bằng [data-open-modal="daily-review"] ở handleQuickModalClick, js/main.js).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleDailyReviewClick(e) {
  if (e.target.id === "btnCloseDailyReview" || e.target.id === "dailyReviewModal") {
    closeDailyReviewModal();
    return true;
  }
  if (!e.target.closest("#dailyReviewModal")) return false;
  // Phiếu 018: nút của câu lỗi sai trộn trong Hộp Ôn.
  const mkOptBtn = e.target.closest("[data-dr-mkopt]");
  if (mkOptBtn) {
    if (!mkOptBtn.disabled) submitDailyReviewMistake(mkOptBtn.dataset.drMkopt, false);
    return true;
  }
  const mkActBtn = e.target.closest("[data-dr-mkact]");
  if (mkActBtn) {
    const ds = dailyReviewState;
    const item = ds.queue[ds.idx];
    const act = mkActBtn.dataset.drMkact;
    if (act === "speak") {
      if (item && item.mk) mkSpeakItem(item.mk, Number(mkActBtn.dataset.mkSpeed) || 0.95);
    } else if (act === "show-text") {
      ds.showHint = true;
      renderDailyReviewModal();
    } else if (act === "fill-check") {
      const inp = document.getElementById(DR_MK_CFG.inputId);
      if (inp && String(inp.value).trim()) submitDailyReviewMistake(inp.value, false);
    }
    return true;
  }
  const optBtn = e.target.closest("[data-dr-opt]");
  if (optBtn) {
    if (!optBtn.disabled) submitDailyReviewAnswer(Number(optBtn.dataset.drOpt), false);
    return true;
  }
  const rateBtn = e.target.closest("[data-dr-rate]");
  if (rateBtn) {
    adjustDailyReviewSrs(rateBtn.dataset.drRate);
    return true;
  }
  const actBtn = e.target.closest("[data-dr-act]");
  if (actBtn) {
    const act = actBtn.dataset.drAct;
    const ds = dailyReviewState;
    const item = ds.queue[ds.idx];
    if (act === "next") {
      advanceDailyReview();
    } else if (act === "skip") {
      if (item && item.kind === "mistake") submitDailyReviewMistake("", true);
      else submitDailyReviewAnswer(-1, true);
    } else if (act === "speak") {
      if (item && item.word) speakDailyReviewText(item.word.hanzi, Number(actBtn.dataset.drSpeed) || 1.0);
    } else if (act === "speak-good") {
      speakDailyReviewText(actBtn.dataset.drText || "", 1.0);
    } else if (act === "hint") {
      ds.showHint = true;
      renderDailyReviewModal();
    } else if (act === "home") {
      closeDailyReviewModal();
      if (state.view !== "home") setView("home");
    } else if (act === "again") {
      startDailyReviewSession();
    } else if (act === "mixed") {
      closeDailyReviewModal();
      const mrBtn = document.getElementById("btnOpenMixedReview");
      if (mrBtn) mrBtn.click();
    }
    return true;
  }
  return false;
}

/* ========================================================================
   Thẻ khoe thành tích đóng dấu đỏ — Xuất ảnh PNG 1 chạm (phiếu tasks/012)
   - Vẽ 100% bằng HTML Canvas 2D thuần (vector + chữ + con dấu), KHÔNG vẽ ảnh ngoài
     để tải PNG 100% offline qua file:/// không bao giờ bị lỗi Tainted Canvas.
   - 2 khổ ảnh: Vuông 1:1 (1080×1080) & Story 9:16 (1080×1920).
   - 3 loại thẻ: "stamp" (Sổ dấu), "grammar" (Thẻ Ngữ pháp / Truyện tranh),
     "exam" (Chứng nhận Đề thi HSK 3.0 — Claude nối nút từ js/exams.js).
   - KHÔNG chạm state / STORE_KEY / addXp / saveState / cloud.
   ======================================================================== */
const SC_FONT_VI = '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif';
const SC_FONT_ZH = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", "Heiti SC", sans-serif';
const SC_FONT_SEAL = '"KaiTi", "STKaiti", "Kaiti SC", "DFKai-SB", "Noto Serif SC", "Microsoft YaHei", serif';
const SC_LEVEL_ACCENTS = {
  1: { badgeBg: "#cb3a3a", badgeFg: "#fffaf4", ring: "#e06b5c", tag: "HSK 1" },
  2: { badgeBg: "#b97714", badgeFg: "#fffaf4", ring: "#f0b85d", tag: "HSK 2" },
  3: { badgeBg: "#b84326", badgeFg: "#fffaf4", ring: "#db8a6a", tag: "HSK 3" },
  4: { badgeBg: "#2554a6", badgeFg: "#fffaf4", ring: "#61a4d3", tag: "HSK 4" },
};
const SHARE_CARD_FORMATS = {
  square: { id: "square", label: "Vuông 1:1", sub: "Facebook / Zalo", w: 1080, h: 1080 },
  story: { id: "story", label: "Story 9:16", sub: "Story / Reels", w: 1080, h: 1920 },
};
let shareCardState = {
  payload: null,
  format: "square",
  stampScope: "all",
  learnerName: "",
  nameTouched: false,
  statusMsg: "",
};
let _scBrandLogoImg = null;
let _scBrandLogoPromise = null;
let _scFontsPromise = null;

function scRedrawOpenModal() {
  const modal = document.getElementById("shareCardModal");
  const cvs = document.getElementById("shareCardCanvas");
  if (!modal || modal.classList.contains("hidden") || !cvs || !shareCardState.payload) return;
  renderShareCardToCanvas(cvs, shareCardState.payload, {
    format: shareCardState.format,
    learnerName: shareCardState.learnerName,
  });
}

function scEnsureFonts() {
  if (typeof document === "undefined" || !document.fonts || typeof document.fonts.load !== "function") {
    return Promise.resolve(false);
  }
  if (_scFontsPromise) return _scFontsPromise;
  const sample = "Tiếng Trung Dễ Hiểu CẦN LUYỆN THÊM ĐẠT CHUẨN HSK Đề mô phỏng số 1";
  const jobs = [500, 600, 700, 800].map((w) =>
    document.fonts.load(`${w} 24px "Inter"`, sample).catch(() => [])
  );
  const timeout = new Promise((resolve) => setTimeout(() => resolve(false), 1400));
  _scFontsPromise = Promise.race([Promise.all(jobs).then(() => true), timeout]).catch(() => false);
  return _scFontsPromise;
}

function scLoadImageSrc(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function scEnsureBrandLogo() {
  if (_scBrandLogoImg) return Promise.resolve(_scBrandLogoImg);
  if (_scBrandLogoPromise) return _scBrandLogoPromise;
  const loadData = window.TDH_BRAND_LOGO_DATA
    ? Promise.resolve(true)
    : (typeof loadDataScriptOnce === "function"
        ? loadDataScriptOnce("data/brand_logo_data.js")
        : Promise.resolve(false));
  _scBrandLogoPromise = loadData.then(async () => {
    if (window.TDH_BRAND_LOGO_DATA) {
      const img = await scLoadImageSrc(window.TDH_BRAND_LOGO_DATA);
      if (img) {
        _scBrandLogoImg = img;
        return img;
      }
    }
    if (typeof location !== "undefined" && /^https?:$/i.test(location.protocol || "")) {
      const fallbackImg = await scLoadImageSrc("assets/logo_avatar.jpg");
      if (fallbackImg) {
        _scBrandLogoImg = fallbackImg;
        return fallbackImg;
      }
    }
    _scBrandLogoPromise = null;
    return null;
  }).catch(() => {
    _scBrandLogoPromise = null;
    return null;
  });
  return _scBrandLogoPromise;
}

function scDrawBrandLogo(ctx, cx, cy, diameter, opts = {}) {
  const r = diameter / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.fillStyle = opts.ringBg || "#fcf3ea";
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (_scBrandLogoImg && _scBrandLogoImg.naturalWidth > 0) {
    ctx.drawImage(_scBrandLogoImg, cx - r, cy - r, diameter, diameter);
  } else {
    ctx.fillStyle = "#f1e2d1";
    ctx.fillRect(cx - r, cy - r, diameter, diameter);
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = opts.borderColor || "#2b2b2b";
  ctx.lineWidth = opts.borderWidth || Math.max(2, diameter * 0.045);
  ctx.stroke();
  ctx.restore();
}

function scRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function scStripMd(str) {
  return String(str || "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function scWrapLines(ctx, text, maxWidth, maxLines) {
  const raw = String(text || "").replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
  if (!raw) return [];
  const tokens = raw.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]\s*|[^\s\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+\s*/g) || [raw];
  const lines = [];
  let cur = "";
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = cur ? cur + tok : tok.trimStart();
    if (ctx.measureText(next.trimEnd()).width <= maxWidth) {
      cur = next;
    } else if (!cur) {
      let chunk = "";
      for (const ch of Array.from(tok)) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          lines.push(chunk.trimEnd());
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      cur = chunk;
    } else {
      lines.push(cur.trimEnd());
      cur = tok.trimStart();
    }
    if (maxLines && lines.length >= maxLines) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = last + "…";
      return lines.slice(0, maxLines);
    }
  }
  if (cur.trim()) {
    if (maxLines && lines.length >= maxLines) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = last + "…";
    } else {
      lines.push(cur.trimEnd());
    }
  }
  return maxLines ? lines.slice(0, maxLines) : lines;
}

function scFormatDateVi(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const dd = String(safe.getDate()).padStart(2, "0");
  const mm = String(safe.getMonth() + 1).padStart(2, "0");
  const yyyy = safe.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function scFormatDuration(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function scDrawPaperBg(ctx, W, H) {
  ctx.fillStyle = "#fcf3ea";
  ctx.fillRect(0, 0, W, H);

  const step = 32;
  ctx.save();
  ctx.strokeStyle = "rgba(122, 107, 93, 0.085)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < W; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = step; y < H; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();

  ctx.fillStyle = "#bb3a30";
  ctx.fillRect(0, 0, W, 10);

  const m = 34;
  ctx.strokeStyle = "rgba(187, 58, 48, 0.24)";
  ctx.lineWidth = 2;
  scRoundRect(ctx, m, m + 6, W - m * 2, H - m * 2 - 6, 22);
  ctx.stroke();

  ctx.strokeStyle = "rgba(43, 43, 43, 0.12)";
  ctx.lineWidth = 1;
  scRoundRect(ctx, m + 9, m + 15, W - (m + 9) * 2, H - (m + 9) * 2 - 6, 16);
  ctx.stroke();
  ctx.restore();
}

function scDrawSeal(ctx, cx, cy, size, text, opts = {}) {
  const angle = opts.angle !== undefined ? opts.angle : -0.11;
  const color = opts.color || "#bb3a30";
  const style = opts.style || "solid";
  const sub = opts.sub || "";
  const half = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  if (style === "solid") {
    scRoundRect(ctx, -half, -half, size, size, Math.round(size * 0.14));
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(252, 243, 234, 0.55)";
    ctx.lineWidth = Math.max(2, size * 0.032);
    scRoundRect(ctx, -half + size * 0.075, -half + size * 0.075, size * 0.85, size * 0.85, Math.round(size * 0.09));
    ctx.stroke();
    ctx.fillStyle = "#fcf3ea";
  } else {
    scRoundRect(ctx, -half, -half, size, size, Math.round(size * 0.14));
    ctx.fillStyle = opts.fillBg || "rgba(252, 243, 234, 0.92)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(4, size * 0.055);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.8, size * 0.02);
    scRoundRect(ctx, -half + size * 0.09, -half + size * 0.09, size * 0.82, size * 0.82, Math.round(size * 0.08));
    ctx.stroke();
    ctx.fillStyle = color;
  }

  const chars = Array.from(String(text || "印"));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const zhFont = SC_FONT_SEAL;
  if (chars.length === 1) {
    ctx.font = `900 ${Math.round(size * 0.56)}px ${zhFont}`;
    ctx.fillText(chars[0], 0, sub ? -size * 0.08 : size * 0.03);
  } else if (chars.length === 2) {
    ctx.font = `900 ${Math.round(size * (sub ? 0.34 : 0.40))}px ${zhFont}`;
    ctx.fillText(chars.join(""), 0, sub ? -size * 0.12 : size * 0.03);
  } else {
    ctx.font = `900 ${Math.round(size * 0.28)}px ${zhFont}`;
    ctx.fillText(chars.slice(0, 2).join(""), 0, -size * 0.18);
    ctx.fillText(chars.slice(2, 4).join(""), 0, size * 0.18);
  }

  if (sub) {
    ctx.font = `800 ${Math.round(size * 0.125)}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText(sub, 0, size * 0.27);
  }

  ctx.fillStyle = style === "solid" ? "rgba(252, 243, 234, 0.22)" : "rgba(252, 243, 234, 0.28)";
  for (let i = 0; i < 18; i++) {
    const px = (((i * 73 + 17) % 100) / 100 - 0.5) * size * 0.88;
    const py = (((i * 41 + 29) % 100) / 100 - 0.5) * size * 0.88;
    const pr = ((i % 3) + 1) * (size / 140);
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function scDrawCatMascot(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "#1c1a18";
  ctx.beginPath();
  ctx.moveTo(16, 34); ctx.lineTo(22, 4); ctx.lineTo(40, 22); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(76, 34); ctx.lineTo(70, 4); ctx.lineTo(52, 22); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#db8a6a";
  ctx.beginPath();
  ctx.moveTo(21, 14); ctx.lineTo(24, 6); ctx.lineTo(31, 16); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(71, 14); ctx.lineTo(68, 6); ctx.lineTo(61, 16); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#1c1a18";
  ctx.beginPath();
  ctx.ellipse(46, 40, 32, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f0b85d";
  ctx.beginPath(); ctx.ellipse(34, 36, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(58, 36, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#1c1a18";
  scRoundRect(ctx, 33, 31, 2.2, 10, 1.1); ctx.fill();
  scRoundRect(ctx, 57, 31, 2.2, 10, 1.1); ctx.fill();

  ctx.fillStyle = "#db8a6a";
  ctx.beginPath();
  ctx.moveTo(43, 46); ctx.lineTo(49, 46); ctx.lineTo(46, 49); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#1c1a18";
  ctx.strokeStyle = "#4a453f";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(26, 58, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(66, 58, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.restore();
}

function scDrawMiniAvatar(ctx, cx, cy, r, role) {
  ctx.save();
  ctx.translate(cx, cy);
  if (role === "mao") {
    ctx.fillStyle = "#f1e2d1";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b2b2b"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#1c1a18";
    ctx.beginPath(); ctx.moveTo(-r * 0.56, -r * 0.1); ctx.lineTo(-r * 0.44, -r * 0.78); ctx.lineTo(-r * 0.08, -r * 0.42); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.56, -r * 0.1); ctx.lineTo(r * 0.44, -r * 0.78); ctx.lineTo(r * 0.08, -r * 0.42); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, r * 0.12, r * 0.58, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f0b85d";
    ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.06, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.2, r * 0.06, r * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1a18";
    ctx.fillRect(-r * 0.22, -r * 0.02, r * 0.04, r * 0.16);
    ctx.fillRect(r * 0.18, -r * 0.02, r * 0.04, r * 0.16);
  } else {
    ctx.fillStyle = "#2b2b2b";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#bb3a30"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#f6d8be";
    ctx.beginPath(); ctx.arc(0, r * 0.04, r * 0.54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b2b2b";
    ctx.beginPath(); ctx.arc(0, -r * 0.18, r * 0.54, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.strokeStyle = "#2b2b2b"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.04, r * 0.17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.2, r * 0.04, r * 0.17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.03, r * 0.04); ctx.lineTo(r * 0.03, r * 0.04); ctx.stroke();
    ctx.strokeStyle = "#bb3a30"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, r * 0.22, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

function scDrawWatermarkFooter(ctx, W, H, dateStr, learnerName, opts = {}) {
  const fy = H - 94;
  ctx.save();
  ctx.strokeStyle = "#e3d2bf";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, fy - 20);
  ctx.lineTo(W - 72, fy - 20);
  ctx.stroke();

  const hideLogo = Boolean(opts && opts.hideLogo);
  const leftX = hideLogo ? 72 : 140;
  if (!hideLogo) {
    scDrawBrandLogo(ctx, 100, fy + 16, 52, { borderWidth: 2 });
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${hideLogo ? 21 : 23}px ${SC_FONT_VI}`;
  ctx.fillText(
    hideLogo ? "Tiếng Trung Dễ Hiểu · tiengtrungdehieu-hsk.github.io" : "Tiếng Trung Dễ Hiểu",
    leftX,
    fy + 13
  );

  ctx.fillStyle = "#7a6e63";
  ctx.font = `600 16px ${SC_FONT_VI}`;
  ctx.fillText("Lộ trình HSK 3.0 chuẩn giáo trình · Tự học 100% miễn phí", leftX, fy + 38);

  ctx.textAlign = "right";
  const rightTop = learnerName ? learnerName : "HSK 3.0 · 新HSK教程";
  ctx.fillStyle = "#524a42";
  ctx.font = `700 17px ${SC_FONT_VI}`;
  ctx.fillText(rightTop, W - 72, fy + 13);

  ctx.fillStyle = "#8c7f73";
  ctx.font = `600 15.5px ${SC_FONT_VI}`;
  ctx.fillText(dateStr || scFormatDateVi(), W - 72, fy + 38);
  ctx.restore();
}

function scDrawStampCard(ctx, W, H, payload, opts) {
  const isStory = H > W;
  const padX = 76;
  const contentW = W - padX * 2;
  const learner = String(opts.learnerName || payload.learnerName || "").trim();
  const dateStr = payload.dateStr || scFormatDateVi();

  const scope = payload.scope || "all";
  const books = Array.isArray(payload.books) ? payload.books : [];
  const activeBook = scope !== "all" ? books.find((b) => b.id === scope) : null;
  const shownDone = activeBook ? activeBook.doneCount : (payload.totalDone || 0);
  const shownTotal = activeBook ? activeBook.totalLessons : (payload.totalLessons || 68);
  const pct = shownTotal > 0 ? Math.round((shownDone / shownTotal) * 100) : 0;
  const isComplete = shownTotal > 0 && shownDone >= shownTotal;

  let y = isStory ? 124 : 96;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const eyebrowTxt = activeBook
    ? `SỔ DẤU HSK 3.0 · ${activeBook.label.toUpperCase()}`
    : "SỔ DẤU HÀNH TRÌNH HSK 3.0";
  ctx.fillStyle = "#bb3a30";
  ctx.font = '800 20px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif';
  ctx.fillText(eyebrowTxt, padX, y);

  const sealChar = isComplete ? "满印" : "印";
  const sealSub = isComplete ? "HOÀN THÀNH" : `${pct}%`;
  scDrawSeal(ctx, W - padX - 66, y + (isStory ? 62 : 44), isStory ? 136 : 118, sealChar, {
    angle: -0.1,
    style: isComplete ? "solid" : "outline",
    sub: sealSub,
  });

  y += isStory ? 62 : 52;
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 54 : 46}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
  const titleText = activeBook
    ? (isComplete ? `Hoàn thành ${activeBook.label}!` : `Sổ dấu ${activeBook.label}`)
    : (isComplete ? "Đầy sổ HSK 1 → 4!" : "Từng con dấu, từng bước tiến");
  const titleLines = scWrapLines(ctx, titleText, contentW - 156, 2);
  titleLines.forEach((ln) => {
    ctx.fillText(ln, padX, y);
    y += isStory ? 64 : 54;
  });

  ctx.fillStyle = "#62584f";
  ctx.font = `600 ${isStory ? 24 : 21}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
  const subTxt = learner
    ? `${learner} · Đã đóng ${shownDone}/${shownTotal} con dấu bài học`
    : (activeBook
      ? `${activeBook.level} · Đã hoàn thành ${shownDone} trên ${shownTotal} bài giáo trình`
      : `Đã chinh phục ${shownDone} trên ${shownTotal} bài chuẩn giáo trình 新HSK教程`);
  ctx.fillText(subTxt, padX, y + 2);

  y += isStory ? 44 : 30;
  const kpiGap = 18;
  const kpiW = (contentW - kpiGap * 2) / 3;
  const kpiH = isStory ? 118 : 96;
  const kpis = [
    { val: `${shownDone}/${shownTotal}`, lbl: "Bài đã đóng dấu", accent: "#bb3a30" },
    { val: `${payload.streak || 0} ngày`, lbl: "Chuỗi học liên tiếp", accent: "#2b2b2b" },
    { val: activeBook ? `${pct}%` : `${payload.xp || 0} XP`, lbl: activeBook ? "Tiến độ quyển" : "Điểm tích lũy", accent: "#b87614" },
  ];
  kpis.forEach((k, idx) => {
    const kx = padX + idx * (kpiW + kpiGap);
    scRoundRect(ctx, kx, y, kpiW, kpiH, 16);
    ctx.fillStyle = "#fffcf7";
    ctx.fill();
    ctx.strokeStyle = "#e3d2bf";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = k.accent;
    ctx.font = `800 ${isStory ? 38 : 33}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText(k.val, kx + 22, y + (isStory ? 58 : 48));

    ctx.fillStyle = "#7a6e63";
    ctx.font = `600 ${isStory ? 19 : 17}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText(k.lbl, kx + 22, y + (isStory ? 92 : 76));
  });

  y += kpiH + (isStory ? 54 : 34);
  const footerTop = H - 134;
  const catExtraSpace = isStory ? 140 : 0;
  const bookCardH = footerTop - y - catExtraSpace;

  scDrawCatMascot(ctx, W - padX - 132, y - 48, 1.05);

  scRoundRect(ctx, padX, y, contentW, bookCardH, 22);
  ctx.fillStyle = "#fffcf7";
  ctx.fill();
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.save();
  scRoundRect(ctx, padX + 2, y + 2, contentW - 4, bookCardH - 4, 20);
  ctx.clip();
  ctx.strokeStyle = "rgba(122, 107, 93, 0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = padX + 28; gx < padX + contentW; gx += 28) {
    ctx.moveTo(gx, y); ctx.lineTo(gx, y + bookCardH);
  }
  for (let gy = y + 28; gy < y + bookCardH; gy += 28) {
    ctx.moveTo(padX, gy); ctx.lineTo(padX + contentW, gy);
  }
  ctx.stroke();

  if (activeBook) {
    const innerPad = 36;
    const bx = padX + innerPad;
    const by = y + innerPad;
    const bw = contentW - innerPad * 2;

    ctx.fillStyle = activeBook.spineColor || "#bb3a30";
    scRoundRect(ctx, bx, by, 10, 46, 5);
    ctx.fill();
    ctx.fillStyle = "#2b2b2b";
    ctx.font = `800 ${isStory ? 34 : 28}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText(activeBook.label, bx + 24, by + 32);

    ctx.textAlign = "right";
    ctx.fillStyle = "#7a6e63";
    ctx.font = `700 ${isStory ? 24 : 20}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText(`${activeBook.doneCount}/${activeBook.totalLessons} bài (${pct}%)`, bx + bw, by + 30);
    ctx.textAlign = "left";

    const barY = by + 62;
    scRoundRect(ctx, bx, barY, bw, 12, 6);
    ctx.fillStyle = "#f1e2d1";
    ctx.fill();
    if (pct > 0) {
      scRoundRect(ctx, bx, barY, Math.max(16, (bw * pct) / 100), 12, 6);
      ctx.fillStyle = "#bb3a30";
      ctx.fill();
    }

    const cells = activeBook.cells || [];
    const cols = cells.length <= 10 ? 5 : (isStory ? 4 : 5);
    const rows = Math.ceil(cells.length / cols);
    const gridTop = barY + (isStory ? 54 : 34);
    const availH = y + bookCardH - innerPad - gridTop;
    const gap = isStory ? 26 : 18;
    const maxCellW = Math.floor((bw - gap * (cols - 1)) / cols);
    const maxCellH = Math.floor((availH - gap * (rows - 1)) / rows);
    const cellSize = Math.max(54, Math.min(maxCellW, maxCellH, isStory ? 172 : 112));
    const totalGridW = cols * cellSize + (cols - 1) * gap;
    const totalGridH = rows * cellSize + (rows - 1) * gap;
    const startX = bx + Math.floor((bw - totalGridW) / 2);
    const startY = gridTop + Math.max(0, Math.floor((availH - totalGridH) / 2));

    const angles = [-0.09, 0.06, -0.04, 0.08, -0.07];
    cells.forEach((cell, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const cx = startX + c * (cellSize + gap);
      const cy = startY + r * (cellSize + gap);
      if (cell.done) {
        scDrawSeal(ctx, cx + cellSize / 2, cy + cellSize / 2, cellSize, cell.zhNum, {
          angle: angles[idx % angles.length],
          style: "solid",
        });
      } else {
        ctx.save();
        scRoundRect(ctx, cx, cy, cellSize, cellSize, Math.round(cellSize * 0.14));
        ctx.fillStyle = "rgba(252, 243, 234, 0.72)";
        ctx.fill();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "#cbbba8";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#9d8e7e";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `700 ${Math.round(cellSize * 0.28)}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
        ctx.fillText(cell.disp, cx + cellSize / 2, cy + cellSize / 2 + 1);
        ctx.restore();
      }
    });
  } else {
    const innerPadX = 30;
    const innerPadY = isStory ? 34 : 24;
    const rowCount = books.length || 5;
    const availH = bookCardH - innerPadY * 2;
    const rowH = Math.floor(availH / rowCount);
    const labelW = isStory ? 186 : 162;
    const cellsAreaW = contentW - innerPadX * 2 - labelW - 14;
    const angles = [-0.09, 0.06, -0.04, 0.08, -0.07];

    books.forEach((b, bIdx) => {
      const ry = y + innerPadY + bIdx * rowH;
      if (bIdx > 0) {
        ctx.strokeStyle = "rgba(227, 210, 191, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padX + innerPadX, ry - 4);
        ctx.lineTo(padX + contentW - innerPadX, ry - 4);
        ctx.stroke();
      }

      ctx.fillStyle = b.spineColor || "#bb3a30";
      scRoundRect(ctx, padX + innerPadX, ry + 10, 7, isStory ? 54 : 44, 3);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#2b2b2b";
      ctx.font = `800 ${isStory ? 24 : 20}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
      ctx.fillText(b.label, padX + innerPadX + 18, ry + (isStory ? 36 : 30));

      ctx.fillStyle = b.doneCount >= b.totalLessons ? "#2f7d52" : "#7a6e63";
      ctx.font = `700 ${isStory ? 19 : 16}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
      ctx.fillText(`${b.doneCount}/${b.totalLessons} bài`, padX + innerPadX + 18, ry + (isStory ? 62 : 52));

      const cells = b.cells || [];
      const maxPerRow = isStory ? 9 : 10;
      const gap = isStory ? 10 : 7;
      const cellSz = Math.min(
        Math.floor((cellsAreaW - gap * (maxPerRow - 1)) / maxPerRow),
        isStory ? 62 : 37
      );
      const startX = padX + innerPadX + labelW + 10;
      const numRows = Math.ceil(cells.length / maxPerRow);
      const blockH = numRows * cellSz + (numRows - 1) * gap;
      const startY = ry + Math.max(6, Math.floor((rowH - 8 - blockH) / 2));

      cells.forEach((cell, cIdx) => {
        const col = cIdx % maxPerRow;
        const row = Math.floor(cIdx / maxPerRow);
        const cx = startX + col * (cellSz + gap);
        const cy = startY + row * (cellSz + gap);
        if (cell.done) {
          ctx.save();
          ctx.translate(cx + cellSz / 2, cy + cellSz / 2);
          ctx.rotate(angles[cIdx % angles.length]);
          scRoundRect(ctx, -cellSz / 2, -cellSz / 2, cellSz, cellSz, Math.round(cellSz * 0.16));
          ctx.fillStyle = "#bb3a30";
          ctx.fill();
          ctx.fillStyle = "#fcf3ea";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `900 ${Math.round(cellSz * (cell.zhNum.length > 1 ? 0.42 : 0.56))}px "Noto Serif SC", "Microsoft YaHei", serif`;
          ctx.fillText(cell.zhNum, 0, 1);
          ctx.restore();
        } else {
          ctx.save();
          scRoundRect(ctx, cx, cy, cellSz, cellSz, Math.round(cellSz * 0.16));
          ctx.fillStyle = "rgba(252, 243, 234, 0.65)";
          ctx.fill();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "#d2c2af";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#a39485";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `600 ${Math.round(cellSz * 0.34)}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
          ctx.fillText(cell.disp, cx + cellSz / 2, cy + cellSz / 2 + 1);
          ctx.restore();
        }
      });
    });
  }
  ctx.restore();

  if (isStory) {
    const qy = y + bookCardH + 28;
    scRoundRect(ctx, padX, qy, contentW, 88, 16);
    ctx.fillStyle = "#2b2b2b";
    ctx.fill();
    ctx.fillStyle = "#f0b85d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 23px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif';
    ctx.fillText("“Học xong bài nào, đóng dấu bài đó. Đầy sổ là xong HSK 4.”", W / 2, qy + 45);
  }

  scDrawWatermarkFooter(ctx, W, H, dateStr, learner);
}

function scDrawGrammarCard(ctx, W, H, payload, opts) {
  const isStory = H > W;
  const padX = 72;
  const contentW = W - padX * 2;
  const learner = String(opts.learnerName || payload.learnerName || "").trim();
  const dateStr = payload.dateStr || scFormatDateVi();

  let y = isStory ? 118 : 92;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const metaTag = `MẸO NGỮ PHÁP · ${String(payload.bookName || "HSK").toUpperCase()} · BÀI ${payload.lessonDisp || "01"}`;
  ctx.fillStyle = "#bb3a30";
  ctx.font = '800 20px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif';
  ctx.fillText(metaTag, padX, y);

  scDrawSeal(ctx, W - padX - 54, y + 32, isStory ? 104 : 92, "法", {
    angle: -0.08,
    style: "solid",
    sub: payload.comic ? "TRUYỆN" : "HSK 3.0",
  });

  y += isStory ? 54 : 46;
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 44 : 38}px "Inter", "Segoe UI", -apple-system, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif`;
  const titleLines = scWrapLines(ctx, payload.title || "Điểm ngữ pháp", contentW - 126, 2);
  titleLines.forEach((ln) => {
    ctx.fillText(ln, padX, y);
    y += isStory ? 54 : 46;
  });

  if (payload.formula) {
    y += 4;
    ctx.font = `700 ${isStory ? 24 : 21}px "Inter", "Segoe UI", -apple-system, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif`;
    const fLines = scWrapLines(ctx, payload.formula, contentW - 44, 2);
    const fH = fLines.length * (isStory ? 32 : 28) + 24;
    scRoundRect(ctx, padX, y, contentW, fH, 12);
    ctx.fillStyle = "#2b2b2b";
    ctx.fill();
    ctx.fillStyle = "#f0b85d";
    fLines.forEach((ln, li) => {
      ctx.fillText(ln, padX + 22, y + 32 + li * (isStory ? 32 : 28));
    });
    y += fH + (isStory ? 24 : 18);
  } else {
    y += isStory ? 16 : 10;
  }

  const footerTop = H - 134;
  const comic = payload.comic;

  if (comic && Array.isArray(comic.panels) && comic.panels.length) {
    const panels = comic.panels.slice(0, 4);
    const noteText = (comic.footnotes && comic.footnotes[0] && scStripMd(comic.footnotes[0].text))
      || scStripMd(payload.trap || payload.explanation || "");
    const noteH = noteText ? (isStory ? 154 : 112) : 0;
    const gridH = footerTop - y - (noteH ? noteH + 20 : 0);

    const cols = isStory && panels.length <= 3 ? 1 : (panels.length === 3 && !isStory ? 3 : 2);
    const rows = Math.ceil(panels.length / cols);
    const gap = isStory ? 22 : 16;
    const pw = Math.floor((contentW - gap * (cols - 1)) / cols);
    const ph = Math.floor((gridH - gap * (rows - 1)) / rows);

    panels.forEach((p, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const px = padX + col * (pw + gap);
      const py = y + row * (ph + gap);

      scRoundRect(ctx, px, py, pw, ph, 14);
      ctx.fillStyle = "#fffcf7";
      ctx.fill();
      ctx.strokeStyle = "#2b2b2b";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      scRoundRect(ctx, px + 12, py + 12, 34, 34, 8);
      ctx.fillStyle = "#2b2b2b";
      ctx.fill();
      ctx.fillStyle = "#fcf3ea";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '800 18px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif';
      ctx.fillText(String(idx + 1), px + 29, py + 30);

      if (p.stamp) {
        ctx.font = '800 16px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif';
        const stW = Math.min(pw - 76, ctx.measureText(p.stamp).width + 24);
        scRoundRect(ctx, px + pw - stW - 12, py + 14, stW, 30, 6);
        ctx.fillStyle = "rgba(187, 58, 48, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "#bb3a30";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = "#bb3a30";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.stamp, px + pw - stW / 2 - 12, py + 29);
      }

      const avatarR = isStory ? 38 : (cols === 3 ? 21 : 22);
      const castY = py + ph - avatarR - 10;
      const chars = Array.isArray(p.chars) && p.chars.length ? p.chars : ["alex_teach"];
      if (chars.length >= 2) {
        scDrawMiniAvatar(ctx, px + pw * 0.27, castY, avatarR, String(chars[0]).startsWith("mao_") ? "mao" : "alex");
        scDrawMiniAvatar(ctx, px + pw * 0.73, castY, avatarR, String(chars[1]).startsWith("mao_") ? "mao" : "alex");
      } else {
        scDrawMiniAvatar(ctx, px + pw * 0.5, castY, avatarR, String(chars[0]).startsWith("mao_") ? "mao" : "alex");
      }

      const bubbles = Array.isArray(p.bubbles) ? p.bubbles.slice(0, 2) : [];
      const bubTop = py + 50;
      const bubMaxBottom = castY - avatarR - 8;
      const bubAvailH = Math.max(76, bubMaxBottom - bubTop);
      const bubGap = isStory ? 16 : 6;
      const bx = px + 14;
      const bw = pw - 28;
      const padB = isStory ? 18 : 11;
      const textW = bw - padB * 2;
      const zhSize = isStory ? 28 : (cols === 3 ? 18 : 19.5);
      const pySize = isStory ? 19 : 13;
      const viSize = isStory ? 21 : (cols === 3 ? 14 : 14.5);

      // Đo chiều cao thực của từng bong bóng để ôm sát nội dung, không dư trắng và luôn hiện đủ Pinyin
      const measured = bubbles.map((b) => {
        let zLines = [];
        let pLines = [];
        let vLines = [];
        if (b.zh) {
          ctx.font = `800 ${zhSize}px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
          zLines = scWrapLines(ctx, (b.wrong ? "✗ " : "") + b.zh, textW, 2);
        }
        if (!b.wrong && b.py) {
          ctx.font = `700 ${pySize}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
          pLines = scWrapLines(ctx, b.py, textW, 1);
        }
        const viRaw = scStripMd(b.sayVi || b.vi || "");
        if (viRaw) {
          ctx.font = `${b.sayVi ? "700" : "600"} ${viSize}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
          vLines = scWrapLines(ctx, viRaw, textW, 2);
        }
        const padV = isStory ? 16 : 7;
        const gapLine = isStory ? 4 : 3;
        const h = padV * 2
          + zLines.length * (zhSize + gapLine)
          + pLines.length * (pySize + gapLine)
          + vLines.length * (viSize + gapLine);
        return { b, zLines, pLines, vLines, padV, gapLine, h };
      });
      const totalBubH = measured.reduce((s, m) => s + m.h, 0) + Math.max(0, measured.length - 1) * bubGap;
      let curBy = bubTop + Math.max(0, Math.floor((bubAvailH - totalBubH) / 2));

      measured.forEach((m) => {
        const b = m.b;
        const bh = Math.min(m.h, bubMaxBottom - curBy);
        if (bh < 26) return;
        scRoundRect(ctx, bx, curBy, bw, bh, 11);
        ctx.fillStyle = b.wrong ? "#fff3f1" : "#ffffff";
        ctx.fill();
        ctx.strokeStyle = b.wrong ? "#bb3a30" : "#2b2b2b";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        let ty = curBy + m.padV + (m.zLines.length ? zhSize * 0.85 : viSize * 0.85);

        if (m.zLines.length) {
          ctx.font = `800 ${zhSize}px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
          ctx.fillStyle = b.wrong ? "#bb3a30" : "#2b2b2b";
          m.zLines.forEach((zl) => {
            ctx.fillText(zl, bx + padB, ty);
            if (b.wrong) {
              const zw = ctx.measureText(zl).width;
              ctx.strokeStyle = "#bb3a30";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(bx + padB + 22, ty - zhSize * 0.34);
              ctx.lineTo(bx + padB + zw, ty - zhSize * 0.34);
              ctx.stroke();
            }
            ty += zhSize + m.gapLine;
          });
        }
        if (m.pLines.length && ty <= curBy + bh - 5) {
          ctx.font = `700 ${pySize}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
          ctx.fillStyle = "#bb3a30";
          m.pLines.forEach((pl) => {
            ctx.fillText(pl, bx + padB, ty);
            ty += pySize + m.gapLine;
          });
        }
        if (m.vLines.length && ty <= curBy + bh - 4) {
          ctx.font = `${b.sayVi ? "700" : "600"} ${viSize}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
          ctx.fillStyle = b.sayVi ? "#2b2b2b" : "#5a5047";
          m.vLines.forEach((vl) => {
            if (ty <= curBy + bh - 4) ctx.fillText(vl, bx + padB, ty);
            ty += viSize + m.gapLine;
          });
        }
        curBy += bh + bubGap;
      });
    });

    if (noteText) {
      const ny = footerTop - noteH;
      scRoundRect(ctx, padX, ny, contentW, noteH, 14);
      ctx.fillStyle = "#f1e2d1";
      ctx.fill();
      ctx.fillStyle = "#bb3a30";
      scRoundRect(ctx, padX, ny, 8, noteH, 4);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#bb3a30";
      ctx.font = `800 ${isStory ? 19 : 16}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
      ctx.fillText("GHI NHỚ NHANH · THẦY ALEX & TIỂU MAO", padX + 24, ny + (isStory ? 34 : 28));

      ctx.fillStyle = "#2b2b2b";
      ctx.font = `600 ${isStory ? 22 : 18.5}px "Inter", "Segoe UI", -apple-system, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif`;
      const nLines = scWrapLines(ctx, noteText, contentW - 44, isStory ? 4 : 3);
      nLines.forEach((ln, li) => {
        ctx.fillText(ln, padX + 24, ny + (isStory ? 66 : 54) + li * (isStory ? 28 : 24));
      });
    }
  } else {
    const availH = footerTop - y;
    const gap = isStory ? 26 : 18;
    const expH = Math.round(availH * (isStory ? 0.25 : 0.27));
    const trapH = Math.round(availH * (isStory ? 0.23 : 0.24));
    const exH = availH - expH - trapH - gap * 2;

    scRoundRect(ctx, padX, y, contentW, expH, 18);
    ctx.fillStyle = "#fffcf7";
    ctx.fill();
    ctx.strokeStyle = "#e3d2bf";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#bb3a30";
    ctx.font = `800 ${isStory ? 20 : 17}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText("CÁCH DÙNG", padX + 28, y + (isStory ? 40 : 32));

    ctx.fillStyle = "#2b2b2b";
    ctx.font = `600 ${isStory ? 26 : 22}px "Inter", "Segoe UI", -apple-system, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif`;
    const expLines = scWrapLines(ctx, payload.explanation || "", contentW - 56, isStory ? 6 : 4);
    expLines.forEach((ln, li) => {
      ctx.fillText(ln, padX + 28, y + (isStory ? 80 : 66) + li * (isStory ? 36 : 30));
    });

    const exY = y + expH + gap;
    scRoundRect(ctx, padX, exY, contentW, exH, 18);
    ctx.fillStyle = "#fffcf7";
    ctx.fill();
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = "#2b2b2b";
    ctx.font = `800 ${isStory ? 20 : 17}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText("VÍ DỤ CHUẨN GIÁO TRÌNH", padX + 28, exY + (isStory ? 40 : 32));

    const examples = Array.isArray(payload.examples) ? payload.examples.slice(0, isStory ? 3 : 2) : [];
    let ey = exY + (isStory ? 86 : 70);
    const exStep = examples.length ? Math.floor((exH - (isStory ? 96 : 76)) / examples.length) : 120;
    examples.forEach((ex, eIdx) => {
      if (eIdx > 0) {
        ctx.strokeStyle = "#eadccb";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padX + 28, ey - (isStory ? 34 : 26));
        ctx.lineTo(padX + contentW - 28, ey - (isStory ? 34 : 26));
        ctx.stroke();
      }
      ctx.fillStyle = "#2b2b2b";
      ctx.font = `800 ${isStory ? 36 : 30}px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
      const zhL = scWrapLines(ctx, ex.hanzi || "", contentW - 56, 1);
      ctx.fillText(zhL[0] || "", padX + 28, ey);

      ctx.fillStyle = "#bb3a30";
      ctx.font = `700 ${isStory ? 23 : 19}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
      const pyL = scWrapLines(ctx, ex.pinyin || "", contentW - 56, 1);
      ctx.fillText(pyL[0] || "", padX + 28, ey + (isStory ? 34 : 28));

      ctx.fillStyle = "#5a5047";
      ctx.font = `600 ${isStory ? 23 : 19}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
      const viL = scWrapLines(ctx, ex.vi || "", contentW - 56, 1);
      ctx.fillText(viL[0] || "", padX + 28, ey + (isStory ? 66 : 54));

      ey += exStep;
    });

    const trapY = exY + exH + gap;
    scRoundRect(ctx, padX, trapY, contentW, trapH, 18);
    ctx.fillStyle = "#fdf0eb";
    ctx.fill();
    ctx.strokeStyle = "rgba(187, 58, 48, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#bb3a30";
    scRoundRect(ctx, padX, trapY, 10, trapH, 5);
    ctx.fill();

    scDrawCatMascot(ctx, W - padX - 118, trapY - 42, 0.92);

    ctx.fillStyle = "#bb3a30";
    ctx.font = `800 ${isStory ? 20 : 17}px "Inter", "Segoe UI", -apple-system, Roboto, sans-serif`;
    ctx.fillText("LƯU Ý · BẪY HAY SAI", padX + 30, trapY + (isStory ? 40 : 32));

    ctx.fillStyle = "#2b2b2b";
    ctx.font = `600 ${isStory ? 25 : 21}px "Inter", "Segoe UI", -apple-system, Roboto, "PingFang SC", "Microsoft YaHei", sans-serif`;
    const trapLines = scWrapLines(ctx, payload.trap || "Luyện đặt thêm 2 câu ví dụ với cấu trúc này nhé!", contentW - 60, isStory ? 5 : 3);
    trapLines.forEach((ln, li) => {
      ctx.fillText(ln, padX + 30, trapY + (isStory ? 80 : 64) + li * (isStory ? 34 : 28));
    });
  }

  scDrawWatermarkFooter(ctx, W, H, dateStr, learner);
}

function scDrawCertificateFrame(ctx, W, H, accent) {
  ctx.fillStyle = "#fcf3ea";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  const gGlow = ctx.createRadialGradient(W * 0.84, H * 0.14, 30, W * 0.84, H * 0.14, W * 0.65);
  gGlow.addColorStop(0, "rgba(240, 184, 93, 0.16)");
  gGlow.addColorStop(1, "rgba(252, 243, 234, 0)");
  ctx.fillStyle = gGlow;
  ctx.fillRect(0, 0, W, H);

  const step = 32;
  ctx.strokeStyle = "rgba(122, 107, 93, 0.065)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < W; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = step; y < H; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();

  ctx.fillStyle = "#bb3a30";
  ctx.fillRect(0, 0, W, 10);
  ctx.fillStyle = "#f0b85d";
  ctx.fillRect(0, 10, W, 3);

  const m = 30;
  ctx.strokeStyle = "rgba(187, 58, 48, 0.25)";
  ctx.lineWidth = 2;
  scRoundRect(ctx, m, m + 8, W - m * 2, H - m * 2 - 8, 22);
  ctx.stroke();

  ctx.strokeStyle = "rgba(43, 43, 43, 0.12)";
  ctx.lineWidth = 1;
  scRoundRect(ctx, m + 10, m + 18, W - (m + 10) * 2, H - (m + 10) * 2 - 8, 15);
  ctx.stroke();

  const cPad = m + 14;
  const cLen = 18;
  ctx.strokeStyle = (accent && accent.badgeBg) || "#bb3a30";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cPad, cPad + 8 + cLen); ctx.lineTo(cPad, cPad + 8); ctx.lineTo(cPad + cLen, cPad + 8);
  ctx.moveTo(W - cPad - cLen, cPad + 8); ctx.lineTo(W - cPad, cPad + 8); ctx.lineTo(W - cPad, cPad + 8 + cLen);
  ctx.moveTo(cPad, H - cPad - cLen); ctx.lineTo(cPad, H - cPad); ctx.lineTo(cPad + cLen, H - cPad);
  ctx.moveTo(W - cPad - cLen, H - cPad); ctx.lineTo(W - cPad, H - cPad); ctx.lineTo(W - cPad, H - cPad - cLen);
  ctx.stroke();

  ctx.fillStyle = "rgba(187, 58, 48, 0.032)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${H > W ? 300 : 250}px ${SC_FONT_SEAL}`;
  ctx.fillText("考", W * 0.82, H * 0.78);
  ctx.restore();
}

function scFormatSectionLabel(rawTitle, secId) {
  const t = String(rawTitle || "").trim();
  const id = String(secId || "").toLowerCase();
  let mark = "题";
  let zh = "";
  let vi = t;
  if (id === "listening" || /nghe|听力/i.test(t)) {
    mark = "听";
    zh = "听力";
  } else if (id === "reading" || /đọc|阅读/i.test(t)) {
    mark = "读";
    zh = "阅读";
  } else if (id === "writing" || /viết|书写/i.test(t)) {
    mark = "写";
    zh = "书写";
  }
  if (t.includes("·")) {
    vi = t.split("·").pop().trim();
  } else {
    vi = t.replace(/\([^)]*[\u4e00-\u9fff][^)]*\)/g, "").trim();
  }
  if (!vi) vi = t;
  return { mark, vi, zh };
}

function scBuildExamInsight(payload, sections, passed) {
  const totalScore = Number(payload.totalScore) || 0;
  const maxScore = Number(payload.maxScore) || 200;
  const passScore = Number(payload.passScore) || Math.round(maxScore * 0.6);
  const sorted = (sections || []).slice().sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
  const best = sorted[0];
  const weak = sorted[sorted.length - 1];
  const bestLbl = best ? scFormatSectionLabel(best.title, best.id).vi : "";
  const weakLbl = weak ? scFormatSectionLabel(weak.title, weak.id).vi : "";
  if (passed) {
    const head = best
      ? `Vượt chuẩn ${totalScore - passScore} điểm · Điểm mạnh: ${bestLbl} (${Number(best.score) || 0}/100)`
      : `Chúc mừng bạn đã vượt ngưỡng chuẩn ${passScore}/${maxScore} điểm!`;
    const body = weak && (Number(weak.score) || 0) < 75
      ? `Có thể ôn thêm câu sai ở phần ${weakLbl} trước khi lên đề tiếp theo.`
      : "Phong độ rất ổn định — sẵn sàng chinh phục đề kế tiếp trong kho đề!";
    return { head, body };
  }
  const need = Math.max(1, passScore - totalScore);
  if (best && (Number(best.score) || 0) >= 60 && weak && best !== weak) {
    return {
      head: `Đã giữ vững ${bestLbl} (${Number(best.score) || 0}/100) · Cần thêm ${need} điểm nữa`,
      body: `Mở Sổ lỗi sai để ôn lại phần ${weakLbl} — làm lại đề sẽ bật điểm rất nhanh!`,
    };
  }
  return {
    head: `Bước khởi động tốt · Mục tiêu kế tiếp: đạt ${passScore}/${maxScore} điểm`,
    body: "Đọc kỹ giải thích từng câu và ôn lại trong Sổ lỗi sai rồi thi lại để tăng tốc nhé!",
  };
}

function scDrawExamCard(ctx, W, H, payload, opts) {
  const isStory = H > W;
  const padX = 72;
  const contentW = W - padX * 2;
  const learner = String(opts.learnerName || payload.learnerName || "").trim();
  const dateStr = scFormatDateVi(payload.attemptAt || payload.dateStr);
  const passed = Boolean(payload.passed);
  const totalScore = Number(payload.totalScore) || 0;
  const maxScore = Math.max(1, Number(payload.maxScore) || 200);
  const passScore = Number(payload.passScore) || Math.round(maxScore * 0.6);
  const levelNum = Math.min(4, Math.max(1, Number(payload.levelNum) || 1));
  const accent = SC_LEVEL_ACCENTS[levelNum] || SC_LEVEL_ACCENTS[1];
  const levelLabel = String(payload.level || accent.tag).toUpperCase();
  const examTitle = String(payload.examTitle || `${levelLabel} · Đề thi mô phỏng`);
  const sections = Array.isArray(payload.sections) ? payload.sections : [];
  const scorePct = Math.round((totalScore / maxScore) * 100);
  const passRatio = Math.min(1, Math.max(0, passScore / maxScore));
  const scoreRatio = Math.min(1, Math.max(0, totalScore / maxScore));

  // 1. Đầu Chứng nhận: 1 Logo tròn đồng nhất + Tên web + Badge cấp độ
  let y = isStory ? 84 : 62;
  const logoDia = isStory ? 76 : 64;
  const logoCx = padX + logoDia / 2;
  const logoCy = y + logoDia / 2;
  scDrawBrandLogo(ctx, logoCx, logoCy, logoDia, { borderColor: "#2b2b2b", borderWidth: 2.5 });

  const brandTextX = padX + logoDia + 18;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 26 : 22}px ${SC_FONT_VI}`;
  ctx.fillText("TIẾNG TRUNG DỄ HIỂU", brandTextX, y + (isStory ? 31 : 26));

  ctx.fillStyle = "#bb3a30";
  ctx.font = `800 ${isStory ? 16 : 14}px ${SC_FONT_VI}`;
  ctx.fillText("CHỨNG NHẬN LUYỆN ĐỀ HSK 3.0", brandTextX, y + (isStory ? 57 : 49));

  ctx.font = `800 ${isStory ? 20 : 18}px ${SC_FONT_VI}`;
  const lvlW = ctx.measureText(levelLabel).width + 38;
  const lvlH = isStory ? 44 : 38;
  const lvlY = logoCy - lvlH / 2;
  scRoundRect(ctx, W - padX - lvlW, lvlY, lvlW, lvlH, 12);
  ctx.fillStyle = accent.badgeBg;
  ctx.fill();
  ctx.fillStyle = accent.badgeFg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(levelLabel, W - padX - lvlW / 2, lvlY + lvlH / 2 + 1);

  const sepY = y + logoDia + (isStory ? 22 : 16);
  ctx.strokeStyle = "#e3d2bf";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, sepY);
  ctx.lineTo(W - padX, sepY);
  ctx.stroke();

  // 2. Tên đề & Thông tin thí sinh (có khoảng thở rõ với hộp điểm)
  y = sepY + (isStory ? 52 : 42);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 42 : 34}px ${SC_FONT_VI}`;
  const exTitleLines = scWrapLines(ctx, examTitle, contentW, 2);
  exTitleLines.forEach((ln) => {
    ctx.fillText(ln, padX, y);
    y += isStory ? 50 : 41;
  });

  const pillY = y - (isStory ? 14 : 12);
  const pillH = isStory ? 38 : 34;
  let metaCursorX = padX;
  if (learner) {
    const lTxt = `Thí sinh: ${learner}`;
    ctx.font = `700 ${isStory ? 20 : 17.5}px ${SC_FONT_VI}`;
    const lW = Math.min(contentW - 220, ctx.measureText(lTxt).width + 28);
    scRoundRect(ctx, metaCursorX, pillY, lW, pillH, 999);
    ctx.fillStyle = "#f1e2d1";
    ctx.fill();
    ctx.strokeStyle = "#dcc7af";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#2b2b2b";
    ctx.textBaseline = "middle";
    const fitLearner = scWrapLines(ctx, lTxt, lW - 24, 1)[0] || lTxt;
    ctx.fillText(fitLearner, metaCursorX + 14, pillY + pillH / 2 + 1);
    metaCursorX += lW + 12;
  }
  ctx.font = `600 ${isStory ? 19 : 17}px ${SC_FONT_VI}`;
  ctx.fillStyle = "#625549";
  ctx.textBaseline = "middle";
  ctx.fillText(`Ngày làm bài: ${dateStr}`, metaCursorX + (learner ? 2 : 0), pillY + pillH / 2 + 1);

  // 3. Khối Điểm chính (Dark Sumi Ink Plaque)
  y = pillY + pillH + (isStory ? 26 : 18);
  const heroH = isStory ? 336 : 264;
  scRoundRect(ctx, padX, y, contentW, heroH, 24);
  const inkGrad = ctx.createLinearGradient(padX, y, padX + contentW, y + heroH);
  inkGrad.addColorStop(0, "#2c2824");
  inkGrad.addColorStop(1, "#1c1916");
  ctx.fillStyle = inkGrad;
  ctx.fill();

  ctx.save();
  scRoundRect(ctx, padX, y, contentW, heroH, 24);
  ctx.clip();
  const sealGlow = ctx.createRadialGradient(padX + contentW - 140, y + heroH * 0.42, 16, padX + contentW - 140, y + heroH * 0.42, 230);
  sealGlow.addColorStop(0, passed ? "rgba(224, 80, 68, 0.18)" : "rgba(240, 184, 93, 0.18)");
  sealGlow.addColorStop(1, "rgba(28, 25, 22, 0)");
  ctx.fillStyle = sealGlow;
  ctx.fillRect(padX, y, contentW, heroH);
  ctx.restore();

  ctx.strokeStyle = "rgba(240, 184, 93, 0.36)";
  ctx.lineWidth = 1.8;
  scRoundRect(ctx, padX + 11, y + 11, contentW - 22, heroH - 22, 17);
  ctx.stroke();

  const statusText = passed ? "ĐẠT CHUẨN HSK" : "CẦN LUYỆN THÊM";
  ctx.font = `800 ${isStory ? 20 : 17.5}px ${SC_FONT_VI}`;
  const stW = ctx.measureText(statusText).width + 34;
  const stH = isStory ? 40 : 35;
  const stX = padX + 34;
  const stY = y + (isStory ? 34 : 26);
  scRoundRect(ctx, stX, stY, stW, stH, 999);
  ctx.fillStyle = passed ? "#248554" : "#c43f34";
  ctx.fill();
  ctx.fillStyle = "#fffaf4";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(statusText, stX + stW / 2, stY + stH / 2 + 1);

  const tierTxt = passed
    ? (scorePct >= 90 ? `${scorePct}% · Xuất sắc` : `${scorePct}% · Đạt chuẩn`)
    : (scorePct >= 45 ? `${scorePct}% · Sắp đạt chuẩn` : `${scorePct}% · Đang khởi động`);
  ctx.font = `700 ${isStory ? 18 : 16}px ${SC_FONT_VI}`;
  const trW = ctx.measureText(tierTxt).width + 26;
  const trX = stX + stW + 12;
  scRoundRect(ctx, trX, stY, trW, stH, 999);
  ctx.fillStyle = "rgba(252, 243, 234, 0.1)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 184, 93, 0.32)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "#f0b85d";
  ctx.fillText(tierTxt, trX + trW / 2, stY + stH / 2 + 1);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const scoreY = y + (isStory ? 188 : 150);
  ctx.fillStyle = "#fcf3ea";
  ctx.font = `800 ${isStory ? 124 : 98}px ${SC_FONT_VI}`;
  const scoreStr = String(totalScore);
  ctx.fillText(scoreStr, stX, scoreY);
  const scoreW = ctx.measureText(scoreStr).width;

  ctx.fillStyle = "#f0b85d";
  ctx.font = `700 ${isStory ? 40 : 32}px ${SC_FONT_VI}`;
  ctx.fillText(`/ ${maxScore}`, stX + scoreW + 12, scoreY - 4);

  // Thanh tiến độ tổng điểm kèm mốc chuẩn
  const meterY = scoreY + (isStory ? 24 : 18);
  const sealSize = isStory ? 184 : 152;
  const meterW = Math.min(480, contentW - sealSize - 110);
  const meterH = isStory ? 11 : 9;
  scRoundRect(ctx, stX, meterY, meterW, meterH, meterH / 2);
  ctx.fillStyle = "rgba(252, 243, 234, 0.14)";
  ctx.fill();
  if (scoreRatio > 0) {
    scRoundRect(ctx, stX, meterY, Math.max(meterH, meterW * scoreRatio), meterH, meterH / 2);
    ctx.fillStyle = passed ? "#48b878" : "#f0b85d";
    ctx.fill();
  }
  const markX = stX + meterW * passRatio;
  ctx.fillStyle = "#fcf3ea";
  scRoundRect(ctx, markX - 1.5, meterY - 3, 3, meterH + 6, 1.5);
  ctx.fill();

  scDrawSeal(ctx, padX + contentW - sealSize / 2 - 34, y + (heroH - 52) * 0.5, sealSize, passed ? "合格" : "加油", {
    angle: -0.13,
    style: "outline",
    fillBg: "rgba(32, 29, 26, 0.92)",
    color: passed ? "#e85d4f" : "#f0b85d",
    sub: passed ? "ĐẠT CHUẨN" : "CỐ LÊN",
  });

  // Dải 3 chỉ số ở đáy Plaque
  const stripH = isStory ? 60 : 52;
  const stripY = y + heroH - stripH;
  ctx.save();
  scRoundRect(ctx, padX, y, contentW, heroH, 24);
  ctx.clip();
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  ctx.fillRect(padX, stripY, contentW, stripH);
  ctx.strokeStyle = "rgba(240, 184, 93, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, stripY);
  ctx.lineTo(padX + contentW, stripY);
  ctx.stroke();

  const qCorrect = typeof payload.correctCount === "number" ? payload.correctCount : 0;
  const qTotal = typeof payload.totalQuestions === "number" ? payload.totalQuestions : 0;
  const plaqueStats = [
    { lbl: "Ngưỡng đạt", val: `${passScore}/${maxScore}` },
    { lbl: "Thời gian", val: scFormatDuration(payload.elapsedSec) },
    { lbl: "Câu đúng", val: qTotal > 0 ? `${qCorrect}/${qTotal} câu` : "Hoàn thành" },
  ];
  const colW = contentW / plaqueStats.length;
  plaqueStats.forEach((st, idx) => {
    const cx = padX + colW * idx + colW / 2;
    if (idx > 0) {
      ctx.strokeStyle = "rgba(252, 243, 234, 0.14)";
      ctx.beginPath();
      ctx.moveTo(padX + colW * idx, stripY + 12);
      ctx.lineTo(padX + colW * idx, stripY + stripH - 12);
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#d9c8b4";
    ctx.font = `600 ${isStory ? 18 : 15.5}px ${SC_FONT_VI}`;
    const lblText = `${st.lbl}: `;
    ctx.font = `800 ${isStory ? 19 : 16.5}px ${SC_FONT_VI}`;
    const valW = ctx.measureText(st.val).width;
    ctx.font = `600 ${isStory ? 18 : 15.5}px ${SC_FONT_VI}`;
    const lblW = ctx.measureText(lblText).width;
    const totalW = lblW + valW;
    const sx = cx - totalW / 2;
    ctx.textAlign = "left";
    ctx.fillText(lblText, sx, stripY + stripH / 2 + 1);
    ctx.fillStyle = "#fcf3ea";
    ctx.font = `800 ${isStory ? 19 : 16.5}px ${SC_FONT_VI}`;
    ctx.fillText(st.val, sx + lblW, stripY + stripH / 2 + 1);
  });
  ctx.restore();

  y += heroH + (isStory ? 28 : 22);

  // 4. Story 9:16: Dải 3 thẻ KPI phụ
  if (isStory) {
    const accPct = qTotal > 0 ? Math.round((qCorrect / qTotal) * 100) : scorePct;
    const gapVal = passed ? `+${totalScore - passScore} điểm` : `Thiếu ${passScore - totalScore} điểm`;
    const secPerQ = qTotal > 0 && Number(payload.elapsedSec) > 0 ? `${Math.max(1, Math.round(Number(payload.elapsedSec) / qTotal))} giây/câu` : "—";
    const kpiItems = [
      { k: "ĐỘ CHÍNH XÁC", v: `${accPct}%`, c: passed ? "#1f7a4c" : "#bb3a30" },
      { k: passed ? "VƯỢT NGƯỠNG" : "MỤC TIÊU ĐẠT", v: gapVal, c: passed ? "#1f7a4c" : "#b97714" },
      { k: "NHỊP LÀM BÀI", v: secPerQ, c: "#2b2b2b" },
    ];
    const kGap = 16;
    const kW = (contentW - kGap * 2) / 3;
    const kH = 104;
    kpiItems.forEach((kp, ki) => {
      const kx = padX + ki * (kW + kGap);
      scRoundRect(ctx, kx, y, kW, kH, 16);
      ctx.fillStyle = "#fffcf7";
      ctx.fill();
      ctx.strokeStyle = "#e3d2bf";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#7a6e63";
      ctx.font = `800 14px ${SC_FONT_VI}`;
      ctx.fillText(kp.k, kx + 20, y + 34);

      ctx.fillStyle = kp.c;
      ctx.font = `800 26px ${SC_FONT_VI}`;
      ctx.fillText(kp.v, kx + 20, y + 76);
    });
    y += kH + 26;
  }

  // 5. Khối Chi tiết điểm từng kỹ năng + Hộp nhận xét thông minh (không để trống đáy)
  const footerTop = H - 122;
  const count = Math.max(1, sections.length);
  const idealStorySecH = 102 + count * 130;
  const secCardH = isStory
    ? Math.min(footerTop - y - 200, Math.max(250, idealStorySecH))
    : Math.max(200, footerTop - y);

  scRoundRect(ctx, padX, y, contentW, secCardH, 22);
  ctx.fillStyle = "#fffcf7";
  ctx.fill();
  ctx.strokeStyle = "#e3d2bf";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 22 : 18.5}px ${SC_FONT_VI}`;
  ctx.fillText("CHI TIẾT ĐIỂM TỪNG KỸ NĂNG", padX + 30, y + (isStory ? 46 : 38));

  ctx.textAlign = "right";
  ctx.fillStyle = "#7a6e63";
  ctx.font = `600 ${isStory ? 17 : 15}px ${SC_FONT_VI}`;
  ctx.fillText("Mốc đạt tham khảo: 60 / 100", padX + contentW - 30, y + (isStory ? 46 : 38));
  ctx.textAlign = "left";

  const insight = scBuildExamInsight(payload, sections, passed);
  const inlineInsightH = isStory ? 0 : (count <= 2 ? 78 : 66);
  const listTop = y + (isStory ? 76 : 62);
  const listBottom = y + secCardH - (isStory ? 16 : (inlineInsightH + 24));
  const rowStep = Math.floor((listBottom - listTop) / count);

  sections.forEach((sec, sIdx) => {
    const sy = listTop + sIdx * rowStep;
    const sc = Math.max(0, Math.min(100, Number(sec.score) || 0));
    const subInfo = sec.objTotal > 0 ? `${sec.objCorrect}/${sec.objTotal} câu đúng` : "Tự luận đối chiếu mẫu";
    const lbl = scFormatSectionLabel(sec.title, sec.id);
    const scColor = sc >= 80 ? "#1f7a4c" : (sc >= 60 ? "#c47d17" : "#bb3a30");

    const iconSz = isStory ? 48 : 40;
    const ix = padX + 30;
    const iy = sy + 2;
    scRoundRect(ctx, ix, iy, iconSz, iconSz, 11);
    ctx.fillStyle = sc >= 60 ? "#e8f5ee" : "#fdf0ed";
    ctx.fill();
    ctx.strokeStyle = sc >= 60 ? "#9ed3b6" : "#ecc1ba";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = scColor;
    ctx.font = `800 ${isStory ? 24 : 20}px ${SC_FONT_ZH}`;
    ctx.fillText(lbl.mark, ix + iconSz / 2, iy + iconSz / 2 + 1);

    const tx = ix + iconSz + 14;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#2b2b2b";
    ctx.font = `800 ${isStory ? 26 : 21.5}px ${SC_FONT_VI}`;
    ctx.fillText(lbl.vi, tx, iy + (isStory ? 22 : 18));
    const viW = ctx.measureText(lbl.vi).width;
    if (lbl.zh) {
      ctx.fillStyle = "#8c7f73";
      ctx.font = `600 ${isStory ? 20 : 17}px ${SC_FONT_ZH}`;
      ctx.fillText(`· ${lbl.zh}`, tx + viW + 8, iy + (isStory ? 22 : 18));
    }

    ctx.fillStyle = "#625549";
    ctx.font = `600 ${isStory ? 18 : 15.5}px ${SC_FONT_VI}`;
    ctx.fillText(subInfo, tx, iy + (isStory ? 48 : 40));

    ctx.textAlign = "right";
    ctx.fillStyle = scColor;
    ctx.font = `800 ${isStory ? 32 : 26}px ${SC_FONT_VI}`;
    ctx.fillText(`${sc} / 100`, padX + contentW - 30, iy + (isStory ? 30 : 25));
    ctx.textAlign = "left";

    const barY = iy + (isStory ? 66 : 52);
    const barW = contentW - 60;
    const barH = isStory ? 16 : 12;
    scRoundRect(ctx, ix, barY, barW, barH, barH / 2);
    ctx.fillStyle = "#f1e2d1";
    ctx.fill();
    if (sc > 0) {
      scRoundRect(ctx, ix, barY, Math.max(barH, (barW * sc) / 100), barH, barH / 2);
      ctx.fillStyle = scColor;
      ctx.fill();
    }
    const p60X = ix + barW * 0.6;
    ctx.fillStyle = "rgba(43, 43, 43, 0.28)";
    ctx.fillRect(p60X - 1, barY - 2, 2, barH + 4);
  });

  if (!isStory && inlineInsightH > 0) {
    const boxY = y + secCardH - inlineInsightH - 16;
    const boxX = padX + 26;
    const boxW = contentW - 52;
    scRoundRect(ctx, boxX, boxY, boxW, inlineInsightH, 14);
    ctx.fillStyle = passed ? "#eef7f1" : "#f7ebe0";
    ctx.fill();
    ctx.fillStyle = passed ? "#1f7a4c" : "#bb3a30";
    scRoundRect(ctx, boxX, boxY, 7, inlineInsightH, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#2b2b2b";
    ctx.font = `800 17px ${SC_FONT_VI}`;
    ctx.fillText(insight.head, boxX + 20, boxY + (inlineInsightH >= 74 ? 30 : 26));

    ctx.fillStyle = "#524a42";
    ctx.font = `600 15.5px ${SC_FONT_VI}`;
    const inLine = scWrapLines(ctx, insight.body, boxW - 36, 1)[0] || insight.body;
    ctx.fillText(inLine, boxX + 20, boxY + (inlineInsightH >= 74 ? 56 : 50));
  }

  if (isStory) {
    const qy = y + secCardH + 38;
    const availStoryBot = footerTop - qy - 16;
    const showQuoteBar = availStoryBot >= 380;
    const quoteBarH = showQuoteBar ? 82 : 0;
    const qh = Math.min(showQuoteBar ? 316 : availStoryBot, availStoryBot - quoteBarH - (showQuoteBar ? 24 : 0));
    scDrawCatMascot(ctx, W - padX - 122, qy - 44, 0.96);
    scRoundRect(ctx, padX, qy, contentW, qh, 20);
    ctx.fillStyle = "#f4e6d7";
    ctx.fill();
    ctx.strokeStyle = "#e3d2bf";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = passed ? "#1f7a4c" : "#bb3a30";
    scRoundRect(ctx, padX, qy, 9, qh, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = passed ? "#1f7a4c" : "#bb3a30";
    ctx.font = `800 18px ${SC_FONT_VI}`;
    ctx.fillText("GỢI Ý ÔN TẬP TỪ TIỂU MAO & THẦY ALEX", padX + 28, qy + 38);

    ctx.fillStyle = "#2b2b2b";
    ctx.font = `800 24px ${SC_FONT_VI}`;
    const headLines = scWrapLines(ctx, insight.head, contentW - 156, 2);
    let ty = qy + 76;
    headLines.forEach((ln) => {
      ctx.fillText(ln, padX + 28, ty);
      ty += 32;
    });

    ctx.fillStyle = "#524a42";
    ctx.font = `600 20px ${SC_FONT_VI}`;
    const cLines = scWrapLines(ctx, insight.body, contentW - 60, 2);
    cLines.forEach((ln) => {
      ctx.fillText(ln, padX + 28, ty + 6);
      ty += 28;
    });

    if (qh >= 230) {
      const tips = passed
        ? [
            "1. Lưu giữ chứng nhận này hoặc thử đề tiếp theo để nâng điểm tối đa.",
            "2. Ôn lại các câu đánh dấu cờ và xem giải thích chi tiết trong đề.",
            "3. Kết hợp luyện Shadowing mỗi ngày để giữ phản xạ Nghe tự nhiên.",
          ]
        : [
            "1. Mở Sổ lỗi sai trên Trang chủ để ôn lại đúng các câu vừa sai.",
            "2. Đọc kỹ Lời thoại Nghe và Giải thích chi tiết ngay dưới từng câu.",
            "3. Làm lại đề ở chế độ Luyện tập để kiểm tra đáp án tức thì từng câu.",
          ];
      const sepTipY = ty + 20;
      ctx.strokeStyle = "rgba(122, 107, 93, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padX + 28, sepTipY);
      ctx.lineTo(padX + contentW - 28, sepTipY);
      ctx.stroke();

      let tipY = sepTipY + 34;
      ctx.font = `600 18.5px ${SC_FONT_VI}`;
      ctx.fillStyle = "#4a453f";
      tips.forEach((tp) => {
        if (tipY <= qy + qh - 20) {
          ctx.fillText(tp, padX + 28, tipY);
          tipY += 36;
        }
      });
    }

    if (showQuoteBar) {
      const barY = footerTop - quoteBarH - 18;
      scRoundRect(ctx, padX, barY, contentW, quoteBarH, 16);
      ctx.fillStyle = "#2b2b2b";
      ctx.fill();
      ctx.fillStyle = "#f0b85d";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 22px ${SC_FONT_VI}`;
      ctx.fillText("“Từng đề thi thử · Từng bước vững vàng chinh phục HSK 3.0”", W / 2, barY + quoteBarH / 2 + 1);
    }
  }

  scDrawWatermarkFooter(ctx, W, H, dateStr, learner, { hideLogo: true });
}

function buildStampSharePayload(scope) {
  const completed = (state && state.completed) || {};
  const today = getLocalDateKey();
  const streak = Math.max(computeHistoryStreak(state.dailyXp, state.studyDays, today), Number(state.streak) || 0);
  let totalDone = 0;
  let totalLessons = 0;
  const books = BOOK_ORDER.map((id) => {
    const meta = BOOK_META[id];
    const st = (typeof TDH_BOOK_STYLE !== "undefined" && TDH_BOOK_STYLE[id]) || {};
    const doneCount = countCompletedForBook(id);
    totalDone += doneCount;
    totalLessons += meta.totalLessons;
    const cells = Array.from({ length: meta.totalLessons }, (_, i) => {
      const n = i + 1;
      const disp = formatLessonDisplayNum(id, n);
      const isDone = Boolean(completed[lessonKey(id, n)]);
      const zhNum = typeof tdhZhNumeral === "function" ? tdhZhNumeral(parseInt(disp, 10)) : disp;
      return { lesson: n, disp, zhNum, done: isDone };
    });
    return {
      id,
      label: st.part ? `HSK ${st.num} ${st.part}` : meta.shortName,
      level: st.level || meta.badge || "",
      spineColor: st.ink || "#bb3a30",
      doneCount,
      totalLessons: meta.totalLessons,
      cells,
    };
  });
  return {
    kind: "stamp",
    scope: scope && (scope === "all" || BOOK_META[scope]) ? scope : "all",
    books,
    totalDone,
    totalLessons,
    streak,
    xp: Number(state.xp) || 0,
    dateStr: scFormatDateVi(),
  };
}

function buildGrammarSharePayload(grammarIdx) {
  const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
  const l = getCurrentLesson();
  if (!l || !Array.isArray(l.grammarPoints)) return null;
  const idx = Math.max(0, Math.min(l.grammarPoints.length - 1, Number(grammarIdx) || 0));
  const g = l.grammarPoints[idx];
  if (!g) return null;
  const key = lessonKey(state.bookId, l.lesson);
  const comics = window.GRAMMAR_COMICS && window.GRAMMAR_COMICS[key];
  const comic = Array.isArray(comics) && comics[idx] ? comics[idx] : null;
  const st = (typeof TDH_BOOK_STYLE !== "undefined" && TDH_BOOK_STYLE[state.bookId]) || {};
  return {
    kind: "grammar",
    bookId: state.bookId,
    bookName: st.part ? `HSK ${st.num} ${st.part}` : meta.shortName,
    lessonDisp: formatLessonDisplayNum(state.bookId, l.lesson),
    lessonTitle: l.title || "",
    grammarIndex: idx,
    title: g.title || "",
    formula: (comic && comic.formula) || "",
    explanation: g.explanation || "",
    trap: g.trap || "",
    examples: Array.isArray(g.examples) ? g.examples.slice(0, 3) : [],
    comic,
    dateStr: scFormatDateVi(),
  };
}

function scDrawWeeklyCard(ctx, W, H, payload, opts) {
  const isStory = H > W;
  const padX = 76;
  const contentW = W - padX * 2;
  const learner = String((opts && opts.learnerName) || "").trim();
  const days = Array.isArray(payload.days) ? payload.days : [];
  const dayNames = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const xp = Number(payload.xp) || 0;
  const activeDays = Number(payload.activeDays) || 0;
  const wordsReviewed = Number(payload.wordsReviewed) || 0;
  const mistakesFixed = Number(payload.mistakesFixed) || 0;
  const deltaXp = Number(payload.deltaXp) || 0;
  const isFirst = Boolean(payload.isFirstWeek);

  // 1. Đầu thẻ: 1 Logo tròn đồng nhất + Tên web + Nhãn tuần
  let y = isStory ? 96 : 64;
  const logoDia = isStory ? 78 : 66;
  const logoCx = padX + logoDia / 2;
  const logoCy = y + logoDia / 2;
  scDrawBrandLogo(ctx, logoCx, logoCy, logoDia, { borderColor: "#2b2b2b", borderWidth: 2.5 });

  const brandX = padX + logoDia + 18;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2b2b2b";
  ctx.font = `800 ${isStory ? 26 : 22}px ${SC_FONT_VI}`;
  ctx.fillText("TIẾNG TRUNG DỄ HIỂU", brandX, y + (isStory ? 31 : 26));

  ctx.fillStyle = "#bb3a30";
  ctx.font = `800 ${isStory ? 17 : 14.5}px ${SC_FONT_VI}`;
  ctx.fillText("BÁO CÁO TUẦN · LỘ TRÌNH HSK 3.0", brandX, y + (isStory ? 59 : 50));

  const rangeStr = String(payload.rangeLabel || `${payload.weekStart || ""} – ${payload.weekEnd || ""}`);
  ctx.font = `800 ${isStory ? 20 : 17}px ${SC_FONT_VI}`;
  const pillW = Math.min(280, ctx.measureText(rangeStr).width + 36);
  const pillH = isStory ? 44 : 38;
  const pillX = W - padX - pillW;
  const pillY = logoCy - pillH / 2;
  scRoundRect(ctx, pillX, pillY, pillW, pillH, 12);
  ctx.fillStyle = "#f9ece7";
  ctx.fill();
  ctx.strokeStyle = "#bb3a30";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = "#bb3a30";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(rangeStr, pillX + pillW / 2, pillY + pillH / 2 + 1);

  y += logoDia + (isStory ? 42 : 28);

  if (learner) {
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#5a5047";
    ctx.font = `700 ${isStory ? 26 : 21}px ${SC_FONT_VI}`;
    const hello = scWrapLines(ctx, `Tổng kết tuần của ${learner}`, contentW, 1)[0] || "";
    ctx.fillText(hello, padX, y + (isStory ? 18 : 14));
    y += isStory ? 48 : 34;
  }

  // 2. Thẻ Hero XP + So sánh tuần trước
  const heroH = isStory ? 250 : 200;
  scRoundRect(ctx, padX + 5, y + 6, contentW, heroH, 22);
  ctx.fillStyle = "#2b2b2b";
  ctx.fill();
  scRoundRect(ctx, padX, y, contentW, heroH, 22);
  ctx.fillStyle = "#fffcf7";
  ctx.fill();
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#5a5047";
  ctx.font = `700 ${isStory ? 22 : 18}px ${SC_FONT_VI}`;
  ctx.fillText("TỔNG XP TUẦN NÀY", padX + 34, y + (isStory ? 54 : 44));

  ctx.fillStyle = "#bb3a30";
  ctx.font = `800 ${isStory ? 90 : 74}px ${SC_FONT_VI}`;
  ctx.fillText(`+${xp.toLocaleString("vi-VN")} XP`, padX + 34, y + (isStory ? 148 : 122));

  const deltaTxt = isFirst
    ? "Tuần khởi đầu"
    : (deltaXp > 0
      ? `▲ +${deltaXp.toLocaleString("vi-VN")} XP so tuần trước`
      : (deltaXp < 0 ? `▼ ${deltaXp.toLocaleString("vi-VN")} XP so tuần trước` : "= Bằng tuần trước"));
  const deltaBg = isFirst ? "#efe5d8" : (deltaXp >= 0 ? "#dcfce7" : "#fef3c7");
  const deltaFg = isFirst ? "#5a5047" : (deltaXp >= 0 ? "#166534" : "#92400e");
  ctx.font = `700 ${isStory ? 22 : 18}px ${SC_FONT_VI}`;
  const dW = Math.min(contentW - 68, ctx.measureText(deltaTxt).width + 32);
  const dH = isStory ? 44 : 36;
  const dY = y + heroH - (isStory ? 66 : 54);
  scRoundRect(ctx, padX + 34, dY, dW, dH, 999);
  ctx.fillStyle = deltaBg;
  ctx.fill();
  ctx.fillStyle = deltaFg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(deltaTxt, padX + 34 + dW / 2, dY + dH / 2 + 1);

  y += heroH + (isStory ? 34 : 24);

  // 3. 3 ô chỉ số học tập
  const statGap = 18;
  const statW = (contentW - statGap * 2) / 3;
  const statH = isStory ? 176 : 142;
  const stats = [
    { val: `${activeDays}/7`, lbl: "Ngày có học", accent: "#2b2b2b" },
    { val: wordsReviewed.toLocaleString("vi-VN"), lbl: "Từ đã ôn SRS", accent: "#1d4ed8" },
    { val: mistakesFixed.toLocaleString("vi-VN"), lbl: "Câu lỗi đã sửa", accent: "#15803d" },
  ];
  stats.forEach((st, idx) => {
    const sx = padX + idx * (statW + statGap);
    scRoundRect(ctx, sx, y, statW, statH, 18);
    ctx.fillStyle = "#fffcf7";
    ctx.fill();
    ctx.strokeStyle = "#d9c6b0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = st.accent;
    ctx.font = `800 ${isStory ? 50 : 42}px ${SC_FONT_VI}`;
    ctx.fillText(st.val, sx + statW / 2, y + (isStory ? 92 : 76));

    ctx.fillStyle = "#5a5047";
    ctx.font = `700 ${isStory ? 21 : 17}px ${SC_FONT_VI}`;
    ctx.fillText(st.lbl, sx + statW / 2, y + (isStory ? 140 : 114));
  });

  y += statH + (isStory ? 36 : 24);

  // 4. Biểu đồ cột 7 ngày T2 -> CN
  const footerTop = H - (isStory ? 190 : 128);
  const chartH = isStory ? Math.min(480, footerTop - y - 165) : Math.max(240, footerTop - y - 22);
  scRoundRect(ctx, padX, y, contentW, chartH, 20);
  ctx.fillStyle = "#fffcf7";
  ctx.fill();
  ctx.strokeStyle = "#d9c6b0";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#bb3a30";
  ctx.font = `800 ${isStory ? 21 : 17}px ${SC_FONT_VI}`;
  ctx.fillText("NHỊP HỌC 7 NGÀY (THỨ HAI → CHỦ NHẬT)", padX + 30, y + (isStory ? 44 : 36));

  const maxDayXp = Math.max(30, ...days.map((d) => Number(d.xp) || 0));
  const innerX = padX + 36;
  const innerW = contentW - 72;
  const colW = innerW / 7;
  const barMaxH = chartH - (isStory ? 140 : 116);
  const barBottom = y + chartH - (isStory ? 54 : 44);

  for (let i = 0; i < 7; i++) {
    const d = days[i] || { xp: 0, studied: false };
    const cx = innerX + colW * i + colW / 2;
    const bw = Math.min(58, colW * 0.52);
    const dx = Number(d.xp) || 0;
    const bh = dx > 0 ? Math.max(20, Math.round((dx / maxDayXp) * barMaxH)) : (d.studied ? 14 : 6);
    const by = barBottom - bh;

    scRoundRect(ctx, cx - bw / 2, by, bw, bh, 10);
    ctx.fillStyle = dx > 0 ? "#bb3a30" : (d.studied ? "#d97706" : "#eadbc9");
    ctx.fill();

    if (dx > 0) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#2b2b2b";
      ctx.font = `700 ${isStory ? 20 : 16}px ${SC_FONT_VI}`;
      ctx.fillText(String(dx), cx, by - 10);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#5a5047";
    ctx.font = `800 ${isStory ? 22 : 18}px ${SC_FONT_VI}`;
    ctx.fillText(dayNames[i], cx, barBottom + (isStory ? 34 : 28));
  }

  if (isStory) {
    const stripY = y + chartH + 34;
    const stripH = Math.min(110, footerTop - stripY - 22);
    if (stripH >= 70) {
      scRoundRect(ctx, padX, stripY, contentW, stripH, 16);
      ctx.fillStyle = "#f1e2d1";
      ctx.fill();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#2b2b2b";
      ctx.font = `700 25px ${SC_FONT_VI}, ${SC_FONT_ZH}`;
      ctx.fillText("Tích tiểu thành đại · 坚持就是胜利", W / 2, stripY + stripH / 2);
    }
  }

  scDrawWatermarkFooter(ctx, W, H, payload.dateStr || scFormatDateVi(), learner, { hideLogo: true });
}

function renderShareCardToCanvas(canvas, payload, opts = {}) {
  if (!canvas || !payload) return false;
  const fmt = SHARE_CARD_FORMATS[opts.format] || SHARE_CARD_FORMATS.square;
  canvas.width = fmt.w;
  canvas.height = fmt.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  if (payload.kind === "exam") {
    const lv = Math.min(4, Math.max(1, Number(payload.levelNum) || 1));
    scDrawCertificateFrame(ctx, fmt.w, fmt.h, SC_LEVEL_ACCENTS[lv]);
    scDrawExamCard(ctx, fmt.w, fmt.h, payload, opts);
  } else {
    scDrawPaperBg(ctx, fmt.w, fmt.h);
    if (payload.kind === "stamp") {
      scDrawStampCard(ctx, fmt.w, fmt.h, payload, opts);
    } else if (payload.kind === "grammar") {
      scDrawGrammarCard(ctx, fmt.w, fmt.h, payload, opts);
    } else if (payload.kind === "weekly") {
      scDrawWeeklyCard(ctx, fmt.w, fmt.h, payload, opts);
    }
  }
  return true;
}

function scBuildFilename(payload, formatId) {
  const suf = formatId === "story" ? "story-9x16" : "vuong-1x1";
  if (!payload) return `tieng-trung-de-hieu-${suf}.png`;
  if (payload.kind === "stamp") {
    const sc = payload.scope && payload.scope !== "all" ? payload.scope : "tat-ca";
    return `tieng-trung-de-hieu-so-dau-${sc}-${suf}.png`;
  }
  if (payload.kind === "grammar") {
    const bk = String(payload.bookId || "hsk").replace(/[^a-z0-9]/gi, "");
    const ls = String(payload.lessonDisp || "01").replace(/[^0-9]/g, "");
    const gi = (Number(payload.grammarIndex) || 0) + 1;
    return `tieng-trung-de-hieu-ngu-phap-${bk}-b${ls}-${gi}-${suf}.png`;
  }
  if (payload.kind === "exam") {
    const eid = String(payload.examId || payload.level || "hsk").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return `tieng-trung-de-hieu-chung-nhan-${eid}-${suf}.png`;
  }
  if (payload.kind === "weekly") {
    const wk = String(payload.weekStart || "tuan").replace(/[^0-9-]+/g, "");
    return `tieng-trung-de-hieu-bao-cao-tuan-${wk}-${suf}.png`;
  }
  return `tieng-trung-de-hieu-${suf}.png`;
}

function renderShareCardModal() {
  const host = document.getElementById("shareCardModalBody");
  const titleEl = document.getElementById("lblShareCardTitle");
  const payload = shareCardState.payload;
  if (!host || !payload) return;

  const titles = {
    stamp: "Lưu ảnh Sổ dấu thành tích",
    grammar: "Lưu ảnh Thẻ Ngữ pháp",
    exam: "Lưu ảnh Chứng nhận Đề thi HSK",
    weekly: "Lưu ảnh Báo cáo tuần",
  };
  if (titleEl) titleEl.textContent = titles[payload.kind] || "Lưu ảnh thành tích";

  const fmt = SHARE_CARD_FORMATS[shareCardState.format] || SHARE_CARD_FORMATS.square;
  const scopeHtml = payload.kind === "stamp"
    ? `<div class="tdh-sc-group">
        <span class="tdh-sc-lbl">Hiển thị Sổ dấu</span>
        <div class="tdh-sc-pills">
          <button type="button" class="tdh-sc-pill ${shareCardState.stampScope === "all" ? "active" : ""}" data-sc-scope="all" aria-pressed="${shareCardState.stampScope === "all"}">Tất cả 5 quyển</button>
          ${BOOK_ORDER.map((id) => {
            const st = (typeof TDH_BOOK_STYLE !== "undefined" && TDH_BOOK_STYLE[id]) || {};
            const lbl = st.part ? `HSK ${st.num} ${st.part}` : BOOK_META[id].shortName;
            const on = shareCardState.stampScope === id;
            return `<button type="button" class="tdh-sc-pill ${on ? "active" : ""}" data-sc-scope="${id}" aria-pressed="${on}">${escapeHtml(lbl)}</button>`;
          }).join("")}
        </div>
      </div>`
    : "";

  const canShareOrCopy = (typeof navigator !== "undefined" && (typeof navigator.share === "function" || (navigator.clipboard && typeof window.ClipboardItem === "function")));

  host.innerHTML = `
    <div class="tdh-sc-controls">
      <div class="tdh-sc-group">
        <span class="tdh-sc-lbl">Khổ ảnh PNG</span>
        <div class="tdh-sc-pills">
          ${Object.values(SHARE_CARD_FORMATS).map((f) => `
            <button type="button" class="tdh-sc-pill ${shareCardState.format === f.id ? "active" : ""}" data-sc-format="${f.id}" aria-pressed="${shareCardState.format === f.id}">
              <b>${f.label}</b><span>${f.sub}</span>
            </button>
          `).join("")}
        </div>
      </div>
      ${scopeHtml}
      <div class="tdh-sc-group">
        <label class="tdh-sc-lbl" for="shareCardNameInput">Tên trên thẻ (tùy chọn)</label>
        <input type="text" id="shareCardNameInput" class="text-input tdh-sc-name-input" maxlength="28" value="${escapeHtml(shareCardState.learnerName)}" placeholder="VD: Minh Anh (để trống nếu không cần)" />
      </div>
    </div>

    <div class="tdh-sc-stage is-${fmt.id}">
      <canvas id="shareCardCanvas" class="tdh-sc-canvas" aria-label="Xem trước ảnh thành tích ${fmt.label}"></canvas>
    </div>

    <div class="tdh-sc-actions">
      <button type="button" class="tdh-cta" id="btnShareCardDownload" data-sc-act="download">↓ Tải ảnh PNG (${fmt.w}×${fmt.h})</button>
      ${canShareOrCopy ? `<button type="button" class="btn-pill tdh-sc-sec-btn" id="btnShareCardCopy" data-sc-act="share">Chia sẻ / Chép ảnh</button>` : ""}
    </div>
    <div class="tdh-sc-foot-note">
      <span id="shareCardStatusMsg" class="tdh-sc-status" role="status" aria-live="polite">${escapeHtml(shareCardState.statusMsg || "")}</span>
      <span>Ảnh PNG độ nét cao, vẽ trực tiếp trên trình duyệt — dùng được cả khi mất mạng.</span>
    </div>
  `;

  const cvs = document.getElementById("shareCardCanvas");
  renderShareCardToCanvas(cvs, payload, {
    format: shareCardState.format,
    learnerName: shareCardState.learnerName,
  });
  if (!_scBrandLogoImg) {
    scEnsureBrandLogo().then(() => scRedrawOpenModal());
  }
  scEnsureFonts().then(() => scRedrawOpenModal());
}

function openShareCardModal(payload) {
  if (!payload || !payload.kind) return false;
  closeMobileDrawer();
  const modal = document.getElementById("shareCardModal");
  if (!modal) return false;
  if (!shareCardState.nameTouched && !shareCardState.learnerName && typeof authSession !== "undefined" && authSession && authSession.user && typeof getAuthDisplayName === "function") {
    shareCardState.learnerName = String(getAuthDisplayName() || "").slice(0, 28);
  }
  if (payload.kind === "stamp") {
    shareCardState.stampScope = payload.scope || "all";
  }
  shareCardState.payload = payload;
  shareCardState.statusMsg = "";
  modal.classList.remove("hidden");
  renderShareCardModal();
  const body = document.getElementById("shareCardModalBody");
  if (body) body.scrollTop = 0;
  return true;
}

function closeShareCardModal() {
  const modal = document.getElementById("shareCardModal");
  if (modal) modal.classList.add("hidden");
}

async function scPrepareCanvasAssets() {
  if (!_scBrandLogoImg) {
    await Promise.race([
      Promise.all([scEnsureBrandLogo(), scEnsureFonts()]),
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
    scRedrawOpenModal();
  }
}

async function downloadShareCardPng() {
  const cvs = document.getElementById("shareCardCanvas");
  if (!cvs) return false;
  await scPrepareCanvasAssets();
  const filename = scBuildFilename(shareCardState.payload, shareCardState.format);
  const setStatus = (msg) => {
    shareCardState.statusMsg = msg;
    const el = document.getElementById("shareCardStatusMsg");
    if (el) el.textContent = msg;
  };
  const triggerLink = (href, revokeAfter) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revokeAfter) setTimeout(() => URL.revokeObjectURL(href), 2000);
    setStatus(`✓ Đã tải ảnh ${filename}`);
  };
  try {
    if (typeof cvs.toBlob === "function") {
      cvs.toBlob((blob) => {
        if (blob) {
          triggerLink(URL.createObjectURL(blob), true);
        } else {
          triggerLink(cvs.toDataURL("image/png"), false);
        }
      }, "image/png");
    } else {
      triggerLink(cvs.toDataURL("image/png"), false);
    }
    return true;
  } catch (err) {
    setStatus("Không xuất được ảnh trên trình duyệt này. Bạn hãy thử bấm giữ ảnh để lưu.");
    return false;
  }
}

async function copyOrShareCardPng() {
  const cvs = document.getElementById("shareCardCanvas");
  if (!cvs) return;
  await scPrepareCanvasAssets();
  const filename = scBuildFilename(shareCardState.payload, shareCardState.format);
  const setStatus = (msg) => {
    shareCardState.statusMsg = msg;
    const el = document.getElementById("shareCardStatusMsg");
    if (el) el.textContent = msg;
  };
  if (typeof cvs.toBlob !== "function") {
    downloadShareCardPng();
    return;
  }
  cvs.toBlob(async (blob) => {
    if (!blob) {
      downloadShareCardPng();
      return;
    }
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof File === "function") {
        const file = new File([blob], filename, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "Tiếng Trung Dễ Hiểu · Thành tích HSK 3.0",
            files: [file],
          });
          setStatus("✓ Đã mở bảng chia sẻ ảnh!");
          return;
        }
      }
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.write === "function" && typeof window.ClipboardItem === "function") {
        await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
        setStatus("✓ Đã sao chép ảnh PNG vào bộ nhớ tạm!");
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
    downloadShareCardPng();
  }, "image/png");
}

// Click: nút mở thẻ chia sẻ (Sổ dấu, Ngữ pháp) và các điều khiển trong #shareCardModal.
// Gọi từ handleProgressClick(e) (js/tools.js); trả về true khi đã xử lý xong.
function handleShareCardClick(e) {
  if (e.target.id === "btnCloseShareCard" || e.target.id === "shareCardModal") {
    closeShareCardModal();
    return true;
  }
  const stampShareBtn = e.target.closest("[data-share-card]");
  if (stampShareBtn) {
    const kind = stampShareBtn.dataset.shareCard;
    if (kind === "stamp") {
      const scope = stampShareBtn.dataset.shareScope || "all";
      openShareCardModal(buildStampSharePayload(scope));
      return true;
    }
  }
  const gmShareBtn = e.target.closest("[data-share-grammar]");
  if (gmShareBtn) {
    const payload = buildGrammarSharePayload(Number(gmShareBtn.dataset.shareGrammar) || 0);
    if (payload) openShareCardModal(payload);
    return true;
  }
  if (!e.target.closest("#shareCardModal")) return false;
  const fmtBtn = e.target.closest("[data-sc-format]");
  if (fmtBtn) {
    const f = fmtBtn.dataset.scFormat;
    if (SHARE_CARD_FORMATS[f]) {
      shareCardState.format = f;
      shareCardState.statusMsg = "";
      renderShareCardModal();
    }
    return true;
  }
  const scopeBtn = e.target.closest("[data-sc-scope]");
  if (scopeBtn && shareCardState.payload && shareCardState.payload.kind === "stamp") {
    const sc = scopeBtn.dataset.scScope || "all";
    shareCardState.stampScope = sc;
    shareCardState.payload = buildStampSharePayload(sc);
    shareCardState.statusMsg = "";
    renderShareCardModal();
    return true;
  }
  const actBtn = e.target.closest("[data-sc-act]");
  if (actBtn) {
    const act = actBtn.dataset.scAct;
    if (act === "download") downloadShareCardPng();
    else if (act === "share") copyOrShareCardPng();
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
// handleNotebookClick đã chuyển sang js/notebook.js (Personal Vocab Studio).
