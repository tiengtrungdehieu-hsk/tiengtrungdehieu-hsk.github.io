// Tiếng Trung Dễ Hiểu · js/home.js — Trang chủ REDESIGN 2026-11 (renderHomeView, tdhHomeTarget, Sổ dấu, TDH_BOOK_STYLE), renderRubyHanzi, syncTopNav, renderBookView, renderLessonView, renderHero, isWordSaved. Cuối tệp: xử lý click của mảng này (handleHomeNavClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: stripMatchedLatinFromPinyin, PY_SYL_RE, expandErhuaSyls, escapeHtml, state, detectToneClass … (+21),
//     getDailyReviewSummary (phiếu 014: thẻ Hộp Ôn 5 phút renderHomeDailyReviewCard)
//   - lesson.js: grammarCharSrc, formatGrammarInline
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
let tdhAlexTipOffset = 0;

function tdhCollectHomeAlexTips() {
  const book = curriculum && curriculum.hsk1;
  const comicsMap = window.GRAMMAR_COMICS;
  if (!book || !Array.isArray(book.lessons) || !comicsMap) return [];
  const list = [];
  book.lessons.forEach((l) => {
    const key = `hsk1-${l.lesson}`;
    const comics = comicsMap[key];
    if (!Array.isArray(comics)) return;
    (l.grammarPoints || []).forEach((g, gIdx) => {
      const c = comics[gIdx];
      if (!c || !Array.isArray(c.panels) || !c.panels.length) return;
      const trapIdx = c.panels.findIndex((p) => (p.bubbles || []).some((b) => b.wrong));
      let mode = "trap";
      let leftStamp = "";
      let rightStamp = "Nói chuẩn ✓";
      let leftChar = "mao_confused";
      let rightChar = "alex_teach";
      let wrongBubble = null;
      let fixHint = "";
      let goodBubble = null;

      if (trapIdx >= 0) {
        const tp = c.panels[trapIdx];
        leftStamp = tp.stamp || "Hay nhầm";
        wrongBubble = (tp.bubbles || []).find((b) => b.wrong) || null;
        const paired = (tp.bubbles || []).find((b) => !b.wrong) || null;
        leftChar = (tp.chars && tp.chars[0]) || "mao_confused";
        if (paired && paired.zh && !paired.wrong && paired.py) {
          goodBubble = paired;
          rightChar = (tp.chars && tp.chars[1]) || "alex_teach";
        } else {
          if (paired && paired.sayVi) fixHint = paired.sayVi;
          const rest = c.panels.slice(trapIdx + 1).concat(c.panels.slice(0, trapIdx));
          const gp = rest.find((p) => (p.bubbles || []).some((b) => b.zh && !b.wrong && b.py));
          if (gp) {
            goodBubble = (gp.bubbles || []).find((b) => b.zh && !b.wrong && b.py) || null;
            const gChars = gp.chars || [];
            rightChar = gChars.find((ch) => String(ch).startsWith("alex_")) || gChars[gChars.length - 1] || "alex_teach";
          }
        }
      } else {
        mode = "pair";
        const p0 = c.panels[0];
        const p1 = c.panels[1] || c.panels[0];
        leftStamp = p0.stamp || "Mẹo 1";
        rightStamp = p1.stamp || "Mẹo 2";
        leftChar = (p0.chars && p0.chars[0]) || "mao_confused";
        rightChar = (p1.chars && p1.chars[0]) || "alex_glasses";
        wrongBubble = (p0.bubbles || [])[0] || null;
        goodBubble = (p1.bubbles || [])[0] || null;
      }

      if (!wrongBubble || !goodBubble) return;
      const note = (c.footnotes && c.footnotes[0] && c.footnotes[0].text) || g.trap || g.explanation || "";
      list.push({
        lessonNum: l.lesson,
        lessonDisp: formatLessonDisplayNum("hsk1", l.lesson),
        gIdx,
        title: g.title || "",
        formula: c.formula || "",
        mode,
        leftStamp,
        rightStamp,
        leftChar,
        rightChar,
        wrongBubble,
        fixHint,
        goodBubble,
        note,
      });
    });
  });
  return list;
}

function tdhDailyAlexTipBase(total) {
  if (!total) return 0;
  const key = getLocalDateKey();
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) % 1000003;
  }
  return h % total;
}

function renderHomeAlexTip() {
  const host = document.getElementById("tdhAlexTipHost");
  if (!host) return;
  const counterEl = document.getElementById("tdhAlexTipCounter");
  const loaded = !!(window.GRAMMAR_COMICS && window.GRAMMAR_COMICS["hsk1-1"]);
  if (!loaded) {
    host.innerHTML = `<div class="tdh-alex-loading">Đang mở sổ tay mẹo ngữ pháp của Thầy Alex…</div>`;
    if (typeof ensureGrammarComics === "function") {
      ensureGrammarComics("hsk1").then((ok) => {
        if (ok && state.view === "home") renderHomeAlexTip();
      }).catch(() => {});
    }
    return;
  }

  const tips = tdhCollectHomeAlexTips();
  if (!tips.length) return;
  const baseIdx = tdhDailyAlexTipBase(tips.length);
  const idx = ((baseIdx + tdhAlexTipOffset) % tips.length + tips.length) % tips.length;
  const tip = tips[idx];
  if (counterEl) {
    counterEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${tips.length}`;
  }

  const leftIsTrap = tip.mode === "trap";
  const leftBubbleHtml = leftIsTrap
    ? `
      <div class="gm-speech align-center has-tail tail-center tdh-alex-bubble-wrong">
        <div class="gm-zh is-wrong">${escapeHtml(tip.wrongBubble.zh || "")}</div>
        ${tip.wrongBubble.vi ? `<div class="gm-vi">${formatGrammarInline(tip.wrongBubble.vi)}</div>` : ""}
        ${tip.fixHint ? `<div class="tdh-alex-hint-line"><span>Thầy Alex:</span> ${formatGrammarInline(tip.fixHint)}</div>` : ""}
      </div>`
    : `
      <div class="gm-speech align-center has-tail tail-center">
        <div class="gm-line-top">
          <div class="gm-zh">${renderColoredHanzi(tip.wrongBubble.zh, tip.wrongBubble.py)}</div>
          <button type="button" class="gm-audio-mini" data-speak="${escapeHtml(tip.wrongBubble.zh)}" title="Nghe câu mẫu" aria-label="Nghe câu mẫu">${ico("volume")}</button>
        </div>
        ${tip.wrongBubble.py ? `<div class="gm-py pinyin-aux">${renderColoredPinyin(tip.wrongBubble.py)}</div>` : ""}
        ${tip.wrongBubble.vi ? `<div class="gm-vi">${formatGrammarInline(tip.wrongBubble.vi)}</div>` : ""}
      </div>`;

  const rightBubbleHtml = `
    <div class="gm-speech align-center has-tail tail-center tdh-alex-bubble-good">
      <div class="gm-line-top">
        <div class="gm-zh">${renderColoredHanzi(tip.goodBubble.zh, tip.goodBubble.py)}</div>
        <button type="button" class="gm-audio-mini" data-speak="${escapeHtml(tip.goodBubble.zh)}" title="Nghe câu mẫu chuẩn" aria-label="Nghe câu mẫu chuẩn">${ico("volume")}</button>
      </div>
      ${tip.goodBubble.py ? `<div class="gm-py pinyin-aux">${renderColoredPinyin(tip.goodBubble.py)}</div>` : ""}
      ${tip.goodBubble.vi ? `<div class="gm-vi">${formatGrammarInline(tip.goodBubble.vi)}</div>` : ""}
    </div>`;

  const leftAlt = String(tip.leftChar).startsWith("mao_") ? "Tiểu Mao" : "Thầy Alex";
  const rightAlt = String(tip.rightChar).startsWith("mao_") ? "Tiểu Mao" : "Thầy Alex";
  const leftCls = String(tip.leftChar).startsWith("mao_") ? "is-mao" : "is-alex";
  const rightCls = String(tip.rightChar).startsWith("mao_") ? "is-mao" : "is-alex";
  const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

  host.innerHTML = `
    <div class="tdh-alex-card-top">
      <div class="tdh-alex-meta">
        <span class="tdh-alex-badge">HSK 1 · Bài ${escapeHtml(tip.lessonDisp)}</span>
        <h3 class="tdh-alex-title">${escapeHtml(tip.title)}</h3>
      </div>
      ${tip.formula ? `<div class="tdh-alex-formula">${escapeHtml(tip.formula)}</div>` : ""}
    </div>

    <div class="tdh-alex-strip">
      <div class="gm-panel tdh-alex-panel${leftIsTrap ? " is-trap" : ""}">
        <span class="gm-koma-num">${leftIsTrap ? "✗" : "1"}</span>
        <span class="gm-stamp">${escapeHtml(tip.leftStamp)}</span>
        <div class="gm-bubbles has-stamp">${leftBubbleHtml}</div>
        <div class="gm-cast"><img class="${leftCls}" src="${grammarCharSrc(tip.leftChar)}" alt="${leftAlt}" loading="lazy"></div>
      </div>

      <div class="gm-panel tdh-alex-panel is-good">
        <span class="gm-koma-num is-good">${leftIsTrap ? "✓" : "2"}</span>
        <span class="gm-stamp is-good">${escapeHtml(tip.rightStamp)}</span>
        <div class="gm-bubbles has-stamp">${rightBubbleHtml}</div>
        <div class="gm-cast"><img class="${rightCls}" src="${grammarCharSrc(tip.rightChar)}" alt="${rightAlt}" loading="lazy"></div>
      </div>
    </div>

    <div class="tdh-alex-foot">
      <p class="tdh-alex-note"><span class="gm-fn-mark">*Mẹo</span>${formatGrammarInline(tip.note)}</p>
      <button type="button" class="tdh-alex-open-btn" data-alex-tip-open="${tip.lessonNum}">
        <span>Xem trọn truyện Bài ${escapeHtml(tip.lessonDisp)}</span>${arrow}
      </button>
    </div>
  `;
}

// Chữ dòng đếm ngược ngày thi (phiếu 022). Dùng chung Trang chủ + Cài đặt. Luôn trả chuỗi đã escape/an toàn.
function goalPaceText(pace) {
  const hskTxt = pace.hsk ? `HSK ${pace.hsk}` : "";
  if (pace.status === "none") return "Chưa chọn HSK mục tiêu.";
  if (pace.status === "done") return `Bạn đã học xong toàn bộ bài của ${hskTxt}. Ôn lại và luyện đề nhé.`;
  if (pace.status === "nodate") return `Mục tiêu ${hskTxt}: còn ${pace.remaining} bài. Đặt ngày thi để biết nên học mấy bài mỗi ngày.`;
  if (pace.status === "past") return `Ngày thi đã qua. Còn ${pace.remaining} bài của ${hskTxt}. Bạn có thể đặt ngày thi mới.`;
  if (pace.status === "today") return `Hôm nay là ngày thi ${hskTxt}. Chúc bạn làm bài tốt!`;
  return `Còn <b>${pace.daysLeft} ngày</b> đến kỳ thi ${hskTxt}, cần khoảng <b>${pace.perDay} bài/ngày</b> (còn ${pace.remaining} bài).`;
}

// Thẻ "Mục tiêu hôm nay" (phiếu 022): vòng XP hôm nay / mục tiêu + dòng đếm ngược. Chỉ đọc state.
function renderHomeGoalCard() {
  const host = document.getElementById("tdhGoalHost");
  if (!host) return;
  const goalXp = getDailyGoalXp();
  const todayXp = Math.max(0, Number((state.dailyXp || {})[getLocalDateKey()]) || 0);
  const pct = Math.min(100, Math.round((todayXp / goalXp) * 100));
  const pace = getGoalPace();
  const C = 2 * Math.PI * 26;
  const off = (C * (1 - pct / 100)).toFixed(1);
  const g = normalizeGoal(state.goal);
  const line = pace.status === "none"
    ? `Đặt HSK mục tiêu và ngày thi để biết mỗi ngày nên học bao nhiêu.`
    : goalPaceText(pace);
  host.innerHTML = `
          <div class="tdh-goal-card">
            <div class="tdh-goal-ring" role="img" aria-label="Mục tiêu hôm nay: ${todayXp} trên ${goalXp} XP">
              <svg viewBox="0 0 64 64" aria-hidden="true"><circle class="tdh-goal-ring-bg" cx="32" cy="32" r="26"/><circle class="tdh-goal-ring-fg" cx="32" cy="32" r="26" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off}" transform="rotate(-90 32 32)"/></svg>
              <span class="tdh-goal-ring-n">${pct}%</span>
            </div>
            <div class="tdh-goal-body">
              <div class="tdh-goal-title">Mục tiêu hôm nay: <b>${todayXp}/${goalXp} XP</b>${g.t > 0 ? ` <small>(~${g.minutes} phút/ngày)</small>` : ""}</div>
              <div class="tdh-goal-line">${line}</div>
            </div>
            <button type="button" class="tdh-goal-edit" data-goal-edit>${pace.status === "none" ? "Đặt mục tiêu" : "Sửa"}</button>
          </div>`;
}

// Thẻ "Hộp Ôn 5 phút hôm nay" (phiếu 014). Chỉ đọc state + dữ liệu đã nạp sẵn (getDailyReviewSummary trong core.js).
// Nút mở dùng .tdh-srs-open-btn (không dùng .tdh-cta: Trang chủ chỉ có 1 nút chính là thẻ Học tiếp).
function renderHomeDailyReviewCard() {
  const host = document.getElementById("tdhDailyReviewHost");
  if (!host) return;
  const sum = getDailyReviewSummary();
  const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const head = (title, pillCls, pillText) => `
          <div class="tdh-srs-card-head">
            <div class="tdh-srs-card-title-row"><span class="tdh-seal sm">温</span><h3>${title}</h3></div>
            <span class="tdh-srs-due-pill ${pillCls}">${pillText}</span>
          </div>`;
  const p = sum.plan;
  if (sum.done) {
    const d = sum.done;
    host.innerHTML = `
        <div class="tdh-srs-card is-done" data-dr-card="done">
          ${head("Hộp Ôn 5 phút hôm nay", "is-done", "✓ Đã đóng dấu")}
          <p class="tdh-srs-card-sub">Hôm nay bạn đã ôn xong ${d.ok}/${d.c} câu và giữ chuỗi ngày học. ${sum.dueTomorrow ? `Mai có ${sum.dueTomorrow} từ đến hạn, hộp ôn sẽ bốc sẵn cho bạn.` : "Mai hộp ôn sẽ tự lên lịch tiếp."}</p>
          <div class="tdh-srs-mix-pills"><span><b>${sum.strong}</b> từ nhớ vững</span><span><b>${sum.dueTomorrow}</b> từ hẹn mai</span></div>
          <div class="tdh-srs-card-foot">
            <span class="tdh-srs-card-meta">Đã nhận +20 XP giữ chuỗi hôm nay</span>
            <button type="button" class="tdh-srs-open-btn is-quiet" data-open-modal="daily-review">Ôn thêm 1 lượt</button>
          </div>
        </div>`;
    return;
  }
  if (sum.isStarter) {
    host.innerHTML = `
        <div class="tdh-srs-card is-starter" data-dr-card="starter">
          ${head("Khởi động 5 phút", "is-starter", "HSK 1 · Bài 01")}
          <p class="tdh-srs-card-sub">Làm thử ${p.total} câu chào hỏi cơ bản để mở chuỗi ngày đầu tiên. Học thêm bài nào, từ sẽ tự vào hộp ôn.</p>
          <div class="tdh-srs-mix-pills"><span><b>${p.vocab}</b> từ cơ bản</span><span><b>${p.listen}</b> nghe ngắn</span><span><b>${p.grammar}</b> bẫy chào hỏi</span></div>
          <div class="tdh-srs-card-foot">
            <span class="tdh-srs-card-meta">${p.total} câu · ~3 phút · +20 XP</span>
            <button type="button" class="tdh-srs-open-btn" data-open-modal="daily-review">Thử ngay ${arrow}</button>
          </div>
        </div>`;
    return;
  }
  const pill = sum.due ? `${sum.due} từ đến hạn` : sum.weak ? `${sum.weak} từ hay quên` : "Ôn giữ chuỗi";
  const sub = sum.weak
    ? `Ưu tiên ${sum.weak} từ bạn hay sai gần đây, thêm nghe ngắn &amp; bẫy ngữ pháp. Hoàn thành để giữ chuỗi ngày hôm nay.`
    : sum.due
      ? "Bốc gọn các từ đến hạn ôn + nghe ngắn &amp; bẫy ngữ pháp. Xong là đóng dấu giữ chuỗi hôm nay."
      : "Chưa có từ đến hạn: ôn nhanh các từ vừa học để nhớ lâu hơn. Xong là đóng dấu giữ chuỗi hôm nay.";
  host.innerHTML = `
        <div class="tdh-srs-card" data-dr-card="due">
          ${head("Hộp Ôn 5 phút hôm nay", "is-due", pill)}
          <p class="tdh-srs-card-sub">${sub}</p>
          <div class="tdh-srs-mix-pills"><span><b>${p.vocab}</b> từ SRS</span><span><b>${p.listen}</b> nghe ngắn</span><span><b>${p.grammar}</b> bẫy ngữ pháp</span></div>
          <div class="tdh-srs-card-foot">
            <span class="tdh-srs-card-meta">${p.total} câu · ~5 phút · +20 XP</span>
            <button type="button" class="tdh-srs-open-btn" data-open-modal="daily-review">Mở hộp ôn ${arrow}</button>
          </div>
        </div>`;
}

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
  const shTotal = shList.length || 76;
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
              <button type="button" class="tdh-link-quiet" data-open-modal="placement">Chưa biết học từ đâu? Test trình độ 3 phút</button>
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

  // Hộp Ôn 5 phút hôm nay (phiếu 014), ngay dưới thẻ Học tiếp
  renderHomeDailyReviewCard();
  // Sổ lỗi sai (phiếu 016, js/mistakes.js): chỉ hiện khi sổ có câu
  renderHomeMistakeCard();
  // Mục tiêu hôm nay + đếm ngược ngày thi (phiếu 022)
  renderHomeGoalCard();
  // Khung V3 (js/nudge.js, js/weekly.js): dải nhắc giữ chuỗi + thẻ tuần
  if (typeof renderHomeNudgeStrip === "function") renderHomeNudgeStrip();
  if (typeof renderHomeWeeklyCard === "function") renderHomeWeeklyCard();
  if (typeof renderHomeGameCard === "function") renderHomeGameCard();
  if (typeof renderHomeWordBankCard === "function") renderHomeWordBankCard();
  if (typeof renderHomeTourBanner === "function") renderHomeTourBanner();

  // Mẹo 15 giây hôm nay của Thầy Alex (phiếu 013)
  renderHomeAlexTip();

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
    }).join("") + (anyDone ? "" : `<p class="tdh-note">Các quyển sau sẽ hiện ra khi bạn có con dấu đầu tiên.</p>`) + (() => {
      const doneBookId = BOOK_ORDER.find((id) => BOOK_META[id] && countCompletedForBook(id) >= BOOK_META[id].totalLessons);
      const defaultScope = doneBookId || (anyDone ? "all" : "hsk1");
      const shareHint = doneBookId
        ? `Chúc mừng bạn đã đóng đầy sổ ${BOOK_META[doneBookId].shortName}! Lưu ảnh khoe ngay.`
        : "Xuất ảnh PNG đóng dấu đỏ (1:1 & Story 9:16) để lưu tiến độ.";
      return `<div class="tdh-stamp-share-bar"><span class="tdh-stamp-share-hint">${escapeHtml(shareHint)}</span><button type="button" class="tdh-share-btn" id="btnShareStampCard" data-share-card="stamp" data-share-scope="${defaultScope}"><svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Lưu ảnh Sổ dấu</span></button></div>`;
    })();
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
  const alexNavBtn = e.target.closest("[data-alex-tip-nav]");
  if (alexNavBtn) {
    tdhAlexTipOffset += alexNavBtn.dataset.alexTipNav === "prev" ? -1 : 1;
    renderHomeAlexTip();
    return true;
  }

  const alexOpenBtn = e.target.closest("[data-alex-tip-open]");
  if (alexOpenBtn) {
    const lNum = Number(alexOpenBtn.dataset.alexTipOpen) || 1;
    grammarTabState.mode = "comic";
    state.activeTab = "grammar";
    selectBook("hsk1", lNum, "lesson");
    return true;
  }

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
