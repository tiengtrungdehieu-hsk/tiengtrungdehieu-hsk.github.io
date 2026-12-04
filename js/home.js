// Tiếng Trung Dễ Hiểu · js/home.js — Trang chủ REDESIGN 2026-11 (renderHomeView, tdhHomeTarget, Sổ dấu, TDH_BOOK_STYLE), renderRubyHanzi, syncTopNav, renderBookView, renderLessonView, renderHero, isWordSaved. Cuối tệp: xử lý click của mảng này (handleHomeNavClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: stripMatchedLatinFromPinyin, PY_SYL_RE, expandErhuaSyls, escapeHtml, state, detectToneClass … (+19)
//   - ui.js: tr, applyAppearance, closeMobileDrawer
//   - cloud.js: authSession, getAuthDisplayName
//   - shadowing.js: getShadowingVideos, hydrateLessonShadowingRecs
//   - exams.js: getAllExamDrafts
"use strict";

// ===== REDESIGN 2026-11: trang chủ "Giấy, mực & con dấu" =====
const TDH_BOOK_STYLE = {
  hsk1: { bg: "#283041", ink: "#f65c62", num: "1", part: "", level: "Sơ cấp" },
  hsk2: { bg: "#353b4d", ink: "#e8b314", num: "2", part: "", level: "Sơ cấp" },
  hsk3: { bg: "#1d1f2b", ink: "#f25625", num: "3", part: "", level: "Trung cấp" },
  hsk4a: { bg: "#1f56b8", ink: "#a0da4b", num: "4", part: "Thượng", level: "Trung cao" },
  hsk4b: { bg: "#263222", ink: "#2fc35f", num: "4", part: "Hạ", level: "Trung cao" },
};

function tdhZhNumeral(n) {
  const d = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  n = Number(n) || 0;
  if (n <= 10) return n === 10 ? "十" : d[n];
  if (n < 20) return "十" + d[n - 10];
  const t = Math.floor(n / 10), u = n % 10;
  return d[t] + "十" + (u ? d[u] : "");
}

// Pinyin nằm trên từng chữ (thẻ <ruby>). Trả về "" nếu không căn được âm tiết để nơi gọi dùng cách hiển thị cũ.
function renderRubyHanzi(hanziStr, pinyinStr, opts = {}) {
  const str = String(hanziStr || "");
  const py = String(pinyinStr || "");
  if (!str || !py || /\d/.test(str)) return "";
  const chars = Array.from(str);
  const hParts = str.split(/([，。？！；：、,.?!;:…—]+)/);
  const pParts = py.split(/([,;.!?:…—]+(?:\s*|$))/);
  const hClauses = hParts.filter((_, i) => i % 2 === 0 && hParts[i].trim() !== "");
  const pClauses = pParts.filter((_, i) => i % 2 === 0 && pParts[i].trim() !== "");
  const sylByPos = {};
  const alignPart = (part, pyPart, offset) => {
    const pc = Array.from(part);
    const cjk = [];
    pc.forEach((ch, i) => { if (/[一-鿿]/.test(ch)) cjk.push(i); });
    if (!cjk.length) return true;
    const clean = stripMatchedLatinFromPinyin(part, pyPart);
    const raw = clean.match(PY_SYL_RE) || [];
    const exp = expandErhuaSyls(raw, cjk.map((i) => pc[i]));
    if (exp.length !== cjk.length) return false;
    cjk.forEach((pos, k) => { sylByPos[offset + pos] = exp[k]; });
    return true;
  };
  let ok = true;
  if (hClauses.length > 1 && hClauses.length === pClauses.length) {
    let offset = 0, c = 0;
    hParts.forEach((part, idx) => {
      if (idx % 2 === 0 && part.trim() !== "") ok = alignPart(part, pClauses[c++] || "", offset) && ok;
      offset += Array.from(part).length;
    });
  } else {
    ok = alignPart(str, py, 0);
  }
  if (!ok) return "";
  const clickable = opts.clickable !== false;
  return chars.map((ch, idx) => {
    const syl = sylByPos[idx];
    if (syl === undefined) return `<span class="tdh-rb punct"><span class="tdh-py" aria-hidden="true">&nbsp;</span><span>${escapeHtml(ch)}</span></span>`;
    const toneCls = state.toneColors ? detectToneClass(syl) : "";
    const hzAttr = clickable ? ` class="tdh-hz hz-char-link" data-inspect-char="${ch}" title="Bấm để tra nhanh chữ ${ch}"` : ` class="tdh-hz"`;
    return `<span class="tdh-rb"><span class="tdh-py ${toneCls}">${escapeHtml(syl)}</span><span${hzAttr}>${ch}</span></span>`;
  }).join("");
}

function tdhHomeTarget() {
  const completed = state.completed || {};
  const hasHistory = Object.keys(completed).length > 0 || (state.xp || 0) > 0 || state.lessonNum > 1 || state.bookId !== "hsk1";
  const bookId = BOOK_META[state.bookId] ? state.bookId : "hsk1";
  const meta = BOOK_META[bookId];
  let num = Math.max(1, Math.min(meta.totalLessons, state.lessonNum || 1));
  let isNext = false;
  if (completed[lessonKey(bookId, num)] && num < meta.totalLessons) { num += 1; isNext = true; }
  return { hasHistory, bookId, meta, num, isNext };
}

function renderHomeView() {
  const host = document.getElementById("viewHome");
  if (!host) return;
  const completed = state.completed || {};
  const name = (authSession && authSession.user) ? getAuthDisplayName() : "";
  const eyebrow = document.getElementById("tdhEyebrow");
  if (eyebrow) {
    eyebrow.innerHTML = `<span class="tdh-seal sm">懂</span><span>${name ? `Chào ${escapeHtml(name)}, học tiếp nhé` : "Theo lộ trình HSK 3.0, từ HSK 1 đến HSK 4"}</span>`;
  }

  // Số liệu thật
  const totalLessons = BOOK_ORDER.reduce((sum, id) => sum + ((BOOK_META[id] && BOOK_META[id].totalLessons) || 0), 0);
  const exManifest = Array.isArray(window.HSK_EXAMS_MANIFEST) ? window.HSK_EXAMS_MANIFEST : null;
  const exTotal = exManifest ? exManifest.length : 15;
  const shList = getShadowingVideos();
  const shTotal = shList.length || 56;
  const statsEl = document.getElementById("tdhStats");
  if (statsEl) {
    statsEl.innerHTML = `<div><b>${totalLessons}</b><span>bài học</span></div><div><b>${exTotal}</b><span>đề thi thử</span></div><div><b>${shTotal}</b><span>video shadowing</span></div>`;
  }

  // Thẻ "Học tiếp"
  const tgt = tdhHomeTarget();
  const resumeHost = document.getElementById("resumeBannerHost");
  if (resumeHost) {
    const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
    if (!tgt.hasHistory) {
      resumeHost.innerHTML = `
              <div class="tdh-continue-head"><span class="tdh-kicker">Mới bắt đầu?</span></div>
              <p class="tdh-ruby-title zh">${renderRubyHanzi("你好", "nǐ hǎo", { clickable: false }) || "你好"}</p>
              <div style="font-size:16px;line-height:1.55;margin-top:-6px;color:#e6d5c2;">Bài 01 của HSK 1 bắt đầu từ câu chào này. Chưa biết pinyin cũng không sao, bài sẽ dẫn bạn đi từ đầu.</div>
              <button type="button" class="tdh-cta on-dark" data-tdh-book="hsk1" data-tdh-lesson="1">Học bài đầu tiên ${arrow}</button>
              <button type="button" class="tdh-link-quiet" data-open-modal="roadmap">Đã học rồi? Xem lộ trình để chọn bài</button>
            `;
    } else {
      const bookData = curriculum[tgt.bookId];
      const l = bookData && bookData.lessons ? bookData.lessons.find((x) => x.lesson === tgt.num) : null;
      const disp = formatLessonDisplayNum(tgt.bookId, tgt.num);
      const totalDisp = (tgt.meta.lessonOffset || 0) + tgt.meta.totalLessons;
      if (!l) {
        resumeHost.innerHTML = `
                <div class="tdh-continue-head"><span class="tdh-kicker">${tgt.isNext ? "Bài tiếp theo" : "Học tiếp"}</span><small>${escapeHtml(tgt.meta.shortName)}, bài ${disp} trên ${totalDisp}</small></div>
                <div style="color:#cdbba6;">Đang tải bài học...</div>
                <button type="button" class="tdh-cta on-dark" data-tdh-book="${tgt.bookId}" data-tdh-lesson="${tgt.num}">Vào bài ${disp} ${arrow}</button>
              `;
        if (typeof ensureBookLoaded === "function") {
          ensureBookLoaded(tgt.bookId).then(() => { if (state.view === "home") renderHomeView(); }).catch(() => {});
        }
      } else {
        const texts = (window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[`${tgt.bookId}-${tgt.num}`]) || null;
        const nTexts = texts ? texts.length : 0;
        const nVocab = Array.isArray(l.vocab) ? l.vocab.length : 0;
        const nGram = Array.isArray(l.grammarPoints) ? l.grammarPoints.length : 0;
        const ruby = renderRubyHanzi(l.title, l.pinyinTitle, { clickable: false });
        resumeHost.innerHTML = `
                <div class="tdh-continue-head"><span class="tdh-kicker">${tgt.isNext ? "Bài tiếp theo" : "Học tiếp"}</span><small>${escapeHtml(tgt.meta.shortName)}, bài ${disp} trên ${totalDisp}</small></div>
                <p class="tdh-ruby-title zh">${ruby || escapeHtml(l.title)}</p>
                ${ruby ? "" : `<div style="color:#cdbba6;margin-top:-10px;">${escapeHtml(l.pinyinTitle || "")}</div>`}
                <div class="tdh-continue-vi">${escapeHtml(l.viTitle || "")}</div>
                <div class="tdh-continue-meta">
                  ${nTexts ? `<span><b>${nTexts}</b> bài khóa</span>` : ""}
                  ${nVocab ? `<span><b>${nVocab}</b> từ mới</span>` : ""}
                  ${nGram ? `<span><b>${nGram}</b> điểm ngữ pháp</span>` : ""}
                </div>
                <button type="button" class="tdh-cta on-dark" data-tdh-book="${tgt.bookId}" data-tdh-lesson="${tgt.num}">Vào bài ${disp} ${arrow}</button>
              `;
      }
    }
  }

  // Chuỗi ngày học (tuần này)
  const streakHost = document.getElementById("tdhStreakHost");
  if (streakHost) {
    const today = getLocalDateKey();
    const hist = Math.max(computeHistoryStreak(state.dailyXp, state.studyDays, today), Number(state.streak) || 0);
    const isActive = (k) => !!((state.dailyXp && state.dailyXp[k] > 0) || (state.studyDays && state.studyDays[k]));
    const dow = (new Date().getDay() + 6) % 7;
    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const weekHtml = labels.map((lab, i) => {
      const key = shiftLocalDateKey(today, i - dow);
      let cls = "tdh-day";
      let inner = "";
      if (i <= dow && isActive(key)) { cls += " done"; inner = "学"; }
      else if (i === dow) cls += " today";
      return `<div><span class="${cls}" aria-hidden="true">${inner}</span><span>${lab}</span></div>`;
    }).join("");
    const todayDone = isActive(today) && (state.dailyXp && state.dailyXp[today] > 0);
    streakHost.innerHTML = `
            <div class="tdh-streak-num"><b>${hist}</b><span>ngày học liên tiếp</span></div>
            <div class="tdh-week" role="img" aria-label="Các ngày đã học trong tuần này">${weekHtml}</div>
            <p class="tdh-note">${todayDone ? "Hôm nay bạn đã có dấu rồi. Mai quay lại để giữ chuỗi nhé." : "Hôm nay chưa có dấu. Học một bài hoặc ôn vài từ để giữ chuỗi."}</p>
          `;
  }

  // Sổ dấu
  const stampHost = document.getElementById("tdhStampHost");
  if (stampHost) {
    const anyDone = Object.keys(completed).some((k) => completed[k]);
    const ids = anyDone ? BOOK_ORDER : BOOK_ORDER.slice(0, 1);
    stampHost.innerHTML = ids.map((id) => {
      const meta = BOOK_META[id];
      if (!meta) return "";
      const st = TDH_BOOK_STYLE[id] || {};
      const doneCount = countCompletedForBook(id);
      const bookData = curriculum[id];
      const cells = Array.from({ length: meta.totalLessons }, (_, i) => {
        const n = i + 1;
        const disp = formatLessonDisplayNum(id, n);
        const isDone = !!completed[lessonKey(id, n)];
        const isNext = !isDone && id === tgt.bookId && n === tgt.num && tgt.hasHistory;
        const l = bookData && bookData.lessons ? bookData.lessons.find((x) => x.lesson === n) : null;
        const title = `${meta.shortName}, bài ${disp}${l ? `: ${l.title}` : ""}${isDone ? " (đã học)" : ""}`;
        const cls = isDone ? `tdh-stamp done r${i % 5}` : (isNext ? "tdh-stamp next" : "tdh-stamp");
        const label = isDone ? tdhZhNumeral(parseInt(disp, 10)) : disp;
        return `<button type="button" class="${cls}" data-tdh-book="${id}" data-tdh-lesson="${n}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">${label}</button>`;
      }).join("");
      const label = st.part ? `HSK ${st.num} ${st.part}` : meta.shortName;
      return `<div class="tdh-stamp-row"><div class="tdh-stamp-label"><b>${escapeHtml(label)}</b><span>${doneCount}/${meta.totalLessons} bài</span></div><div class="tdh-stamp-cells">${cells}</div></div>`;
    }).join("") + (anyDone ? "" : `<p class="tdh-note">Các quyển sau sẽ hiện ra khi bạn có con dấu đầu tiên.</p>`);
  }

  // Thẻ quyển
  const grid = document.getElementById("bookshelfGrid");
  if (grid) {
    grid.innerHTML = BOOK_ORDER.map((id) => {
      const b = BOOK_META[id];
      if (!b) return "";
      const st = TDH_BOOK_STYLE[id] || { bg: "#2b2b2b", ink: "#f0b85d", num: "", part: "", level: "" };
      const doneCount = countCompletedForBook(id);
      const pct = Math.round((doneCount / b.totalLessons) * 100);
      const name = st.part ? `HSK ${st.num} ${st.part}` : b.shortName;
      return `
              <button type="button" class="tdh-book" data-book="${id}" aria-label="Mở ${escapeHtml(name)}, ${b.totalLessons} bài">
                <span class="tdh-book-cover" style="background:${st.bg};">
                  <span class="tdh-book-spine" style="background:${st.ink};"></span>
                  <span class="tdh-book-kicker">HSK</span>
                  <span class="tdh-book-num"><b style="color:${st.ink};">${st.num}</b><span style="color:${st.ink};">${st.part}</span></span>
                  <span class="tdh-book-tag">${b.totalLessons} bài</span>
                </span>
                <span class="tdh-book-info">
                  <span class="row"><b>${escapeHtml(name)}</b><span>${escapeHtml(st.level)}</span></span>
                  <span class="tdh-bar"><i style="width:${pct}%"></i></span>
                  <span>${doneCount ? `Đã học ${doneCount} trên ${b.totalLessons} bài` : "Chưa bắt đầu"}</span>
                </span>
              </button>
            `;
    }).join("");
  }

  // Luyện thêm
  const examStatEl = document.getElementById("homeExamStat");
  if (examStatEl) {
    const exProgMap = (state.examProgress && typeof state.examProgress === "object") ? state.examProgress : {};
    const exDone = Object.values(exProgMap).filter((p) => p && p.attempts > 0).length;
    const exDraftCount = typeof getAllExamDrafts === "function" ? Object.keys(getAllExamDrafts()).length : 0;
    examStatEl.textContent = `Đã làm ${exDone} trên ${exTotal} đề${exDraftCount > 0 ? `, ${exDraftCount} đề đang làm dở` : ""}`;
  }
  const shProgMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
  const shDone = Object.values(shProgMap).filter((p) => p && typeof p.bestScorePct === "number").length;
  const shStat = document.getElementById("tdhShStat");
  if (shStat) shStat.textContent = `Đã luyện ${shDone} trên ${shTotal} video`;
  const wave = document.getElementById("tdhWave");
  if (wave) {
    const hs = [8, 14, 22, 12, 26, 18, 9, 16, 28, 20, 11, 24, 15, 7, 19, 27, 13, 21, 10, 25, 17, 8, 23, 14, 29, 12, 18, 9];
    const on = Math.round((shDone / shTotal) * hs.length);
    wave.innerHTML = hs.map((h, i) => `<i class="${i < Math.max(on, 1) ? "on" : ""}" style="height:${h}px"></i>`).join("");
  }
}

function syncTopNav() {
  const v = ["book", "lesson"].includes(state.view) ? "home" : state.view;
  document.querySelectorAll("[data-tdh-nav]").forEach((el) => {
    const on = el.dataset.tdhNav === v;
    el.classList.toggle("active", on);
    if (on) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
  });
}

function renderBookView() {
  const host = document.getElementById("viewBook");
  if (!host) return;
  const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
  const b = curriculum[meta.id];
  const doneCount = countCompletedForBook(meta.id);
  const pct = Math.round((doneCount / meta.totalLessons) * 100);

  const switchHtml = BOOK_ORDER.map((id) => {
    const bm = BOOK_META[id];
    return `<button type="button" class="btn-pill ${meta.id === id ? "primary" : ""}" data-book="${id}">${escapeHtml(bm.shortName)}</button>`;
  }).join("");

  let lessonsHtml = "";
  if (!b || !b.lessons) {
    lessonsHtml = `<div class="section-card" style="text-align:center;padding:32px;color:var(--ink-500-aa);">Đang tải danh sách bài ${escapeHtml(meta.shortName)}...</div>`;
  } else {
    lessonsHtml = `
            <div class="lesson-grid">
              ${b.lessons.map((l) => {
          const active = l.lesson === state.lessonNum;
          const done = !!state.completed[lessonKey(meta.id, l.lesson)];
          return `
                  <button type="button" class="lesson-card ${active ? "active" : ""} ${done ? "done" : ""}" data-lesson="${l.lesson}">
                    <span class="lesson-num">${done ? "✓" : formatLessonDisplayNum(meta.id, l.lesson)}</span>
                    <div class="lesson-meta">
                      <div class="lesson-zh">${escapeHtml(l.title)}</div>
                      <div class="lesson-vi">${escapeHtml(l.viTitle)}</div>
                    </div>
                  </button>
                `;
        }).join("")}
            </div>
          `;
  }

  host.innerHTML = `
          <div class="book-top-bar">
            <button type="button" class="btn-pill" data-view="home">← Trang chủ</button>
            <div class="book-switch-pills">${switchHtml}</div>
          </div>

          <div class="neo-card book-banner">
            <div style="display:flex;align-items:center;gap:14px;">
              <div class="book-mini-cover" data-book-theme="${meta.id}" aria-hidden="true"><span class="mini-book-kicker">HSK</span><span class="mini-book-num">${escapeHtml((TDH_BOOK_STYLE[meta.id] || {}).num || meta.id.replace("hsk", ""))}</span></div>
              <div>
                <h1 style="margin:0 0 6px;font-size:21px;"><span class="title-highlight">${escapeHtml(meta.shortName)}</span></h1>
                <div style="font-size:13px;color:var(--ink-500-aa);font-weight:700;">${escapeHtml(((TDH_BOOK_STYLE[meta.id] || {}).level) || meta.badge)}, ${meta.totalLessons} bài học</div>
              </div>
            </div>
            <div style="min-width:200px;flex:0 1 260px;">
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="progress-label"><span>${doneCount} / ${meta.totalLessons} ${tr("completedSuffix")}</span><span>${pct}%</span></div>
            </div>
          </div>

          <div class="section-pill-hdr">
            <span class="section-pill-bar"></span>
            <h2 style="margin:0;font-size:17px;font-weight:800;">Danh sách bài học</h2>
          </div>
          ${lessonsHtml}

          <div class="mixed-book-card">
            <div>
              <strong style="font-size:15px;display:block;">Ôn nhiều bài</strong>
              <span style="font-size:13px;color:var(--ink-500-aa);">Chọn vài bài để trộn từ vựng ôn cùng lúc.</span>
            </div>
            <button type="button" class="btn-pill primary" data-open-mixed-book="${meta.id}">Chọn bài</button>
          </div>
        `;
}

function renderLessonView() {
  const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
  const b = curriculum[meta.id];
  const l = b && getCurrentLesson();
  const crumb = document.getElementById("lessonCrumb");
  if (crumb) crumb.textContent = `${meta.shortName} · Bài ${formatLessonDisplayNum(state.bookId, state.lessonNum)} / ${(meta.lessonOffset || 0) + meta.totalLessons}`;
  const prevBtn = document.getElementById("btnPrevLessonMini");
  const nextBtn = document.getElementById("btnNextLessonMini");
  if (prevBtn) prevBtn.disabled = state.lessonNum <= 1;
  if (nextBtn) nextBtn.disabled = state.lessonNum >= meta.totalLessons;
  if (!b || !l) {
    const host = document.getElementById("tabContent");
    if (host) host.innerHTML = `<div class="section-card" style="text-align:center;padding:32px;color:var(--ink-500-aa);">Đang tải giáo trình ${escapeHtml(meta.shortName)}...</div>`;
    return;
  }
  renderHero();
  renderTabContent();
}

function renderHero() {
  const b = getCurrentBook();
  const l = getCurrentLesson();
  if (!b || !l) return;
  const key = lessonKey(b.id, l.lesson);
  const isDone = !!state.completed[key];
  const heroRuby = state.showPinyin !== false ? renderRubyHanzi(l.title, l.pinyinTitle) : "";
  document.getElementById("heroTitleZh").innerHTML = heroRuby || renderClickableHanzi(l.title);
  const heroPyEl = document.getElementById("heroPinyin");
  heroPyEl.textContent = l.pinyinTitle;
  heroPyEl.classList.toggle("hidden", !!heroRuby);
  document.getElementById("heroVi").textContent = l.viTitle;

  const btnComp = document.getElementById("btnToggleComplete");
  btnComp.innerHTML = `${ico("check")} <span>${isDone ? "Đã đóng dấu" : "Đánh dấu đã học"}</span>`;
  btnComp.className = isDone ? "btn-pill tdh-done" : "btn-pill";
  const finishHost = document.getElementById("tdhFinishHost");
  if (finishHost) {
    const disp = formatLessonDisplayNum(b.id, l.lesson);
    const numZh = tdhZhNumeral(parseInt(disp, 10));
    finishHost.innerHTML = isDone ? `
            <div class="tdh-finish">
              <span class="tdh-seal" aria-hidden="true">${numZh}</span>
              <div class="tdh-finish-copy"><b>Bài ${disp} đã được đóng dấu vào Sổ dấu.</b><span>Ôn lại lúc nào cũng được. Sẵn sàng thì sang bài tiếp theo.</span></div>
              <button type="button" class="tdh-cta" data-tdh-next-lesson="1">Sang bài tiếp theo</button>
            </div>` : `
            <div class="tdh-finish">
              <span class="tdh-seal empty" aria-hidden="true">${numZh}</span>
              <div class="tdh-finish-copy"><b>Học xong bài ${disp}?</b><span>Xong bài khóa, từ vựng và bài tập thì đóng dấu nhé.</span></div>
              <button type="button" class="tdh-cta" data-tdh-complete="1">Đóng dấu bài ${disp}</button>
            </div>`;
    finishHost.insertAdjacentHTML("beforeend", '<div id="tdhLessonShadowingHost"></div>');
    if (state.view === "lesson" && typeof hydrateLessonShadowingRecs === "function") hydrateLessonShadowingRecs(b.id, l.lesson);
  }
}

function isWordSaved(hanzi) {
  return state.savedWords.some((w) => w.hanzi === hanzi);
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: điều hướng Trang chủ/Kệ sách/danh sách bài (thẻ Học tiếp, bài trước/sau, Pinyin toàn cục, ngăn kéo, chọn sách/bài/tab).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleHomeNavClick(e) {
  const tdhOpenBtn = e.target.closest("[data-tdh-book]");
  if (tdhOpenBtn) {
    selectBook(tdhOpenBtn.dataset.tdhBook, Number(tdhOpenBtn.dataset.tdhLesson) || 1, "lesson");
    return true;
  }

  if (e.target.closest("#btnResumeStudy")) {
    selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
    return true;
  }

  if (e.target.closest("#btnPrevLessonMini")) {
    if (state.lessonNum > 1) selectLesson(state.lessonNum - 1);
    return true;
  }

  if (e.target.closest("#btnNextLessonMini")) {
    const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
    if (state.lessonNum < meta.totalLessons) selectLesson(state.lessonNum + 1);
    return true;
  }

  if (e.target.closest("#btnGlobalPinyin")) {
    state.showPinyin = state.showPinyin === false;
    saveState();
    applyAppearance();
    if (state.view === "lesson") renderTabContent();
    return true;
  }

  if (e.target.closest("#btnMobileNav")) {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      closeMobileDrawer();
      return true;
    }
    const rail = document.getElementById("appRail");
    const bd = document.getElementById("railBackdrop");
    if (rail) rail.classList.toggle("open");
    if (bd) bd.classList.toggle("hidden", !rail || !rail.classList.contains("open"));
    return true;
  }

  if (e.target.closest("#btnCloseRail") || e.target.id === "railBackdrop") {
    closeMobileDrawer();
    return true;
  }

  const bookBtn = e.target.closest("[data-book]");
  if (bookBtn) { selectBook(bookBtn.dataset.book, 1, "book"); return true; }

  const lessonBtn = e.target.closest("[data-lesson]");
  if (lessonBtn) { selectLesson(Number(lessonBtn.dataset.lesson)); return true; }

  const tabBtn = e.target.closest("[data-tab]");
  if (tabBtn) {
    stopDialoguePlayback(true);
    state.activeTab = tabBtn.dataset.tab;
    saveState();
    renderTabContent();
    return true;
  }
  return false;
}
