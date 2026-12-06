/* ===== js/weekly.js — Báo cáo tuần & thẻ khoe tuần (phiếu 023) =====
   Hàm số liệu getWeeklyReport() do Claude viết ngày 06/12/2026 (chỉ ĐỌC state, thuần, không ghi gì).
   Phần giao diện (mục "Tuần qua" trong Tiến độ, thẻ thứ Hai ở Trang chủ, thẻ PNG "khoe tuần") do Antigravity điền.
   Móc đã nối sẵn (KHÔNG cần sửa js/home.js, js/tools.js, index.html, js/main.js, sw.js):
     - renderHomeWeeklyCard()  : js/home.js gọi trong renderHomeView(); vẽ vào #tdhWeeklyHost (rỗng thì host tự ẩn).
     - weeklyProgressHtml()    : js/tools.js nối vào cuối renderProgressModal(); trả về chuỗi HTML (rỗng = không hiện).
     - handleWeeklyClick(e)    : cuối danh sách click trong js/main.js.
     - initWeekly()            : gọi trong initHoanguApp.
   Dấu "đã xem thẻ tuần" lưu ở localStorage["tdh_weekly_v1"] (khóa riêng, KHÔNG vào state/Cloud).
   Lưu ý số liệu: state.completed không có ngày hoàn thành nên báo cáo KHÔNG đếm được "bài đóng dấu trong tuần" từ state;
   muốn có thì phải thêm trường mới và chuẩn hóa ở loadState (quy trình AGENTS.md mục 7.2), hoặc bỏ chỉ số này. */

// Thứ Hai đầu tuần (YYYY-MM-DD, giờ máy) của ngày dateKey (mặc định hôm nay).
function getWeekStartKey(dateKey) {
  const key = dateKey || getLocalDateKey();
  const dt = parseGoalDateKey(key);
  if (!dt) return getLocalDateKey();
  return shiftLocalDateKey(key, -((dt.getDay() + 6) % 7));
}

// Số liệu 1 tuần (Thứ Hai → Chủ Nhật). weekStartKey phải là Thứ Hai; không truyền = tuần này.
// Trả về { start, end, days:[{key,xp,studied}], xp, activeDays, reviewDays, wordsReviewed, mistakesFixed, prev:{xp,activeDays}, deltaXp, deltaDays, isEmpty, isFirstWeek }.
// Tuần trống / tuần đầu tiên / qua năm mới đều cho kết quả hợp lệ (0, không NaN).
function getWeeklyReport(weekStartKey) {
  const start = getWeekStartKey(weekStartKey);
  const dailyXp = (state && state.dailyXp) || {};
  const studyDays = (state && state.studyDays) || {};
  const reviewDone = (state && state.dailyReviewDone) || {};
  const sumWeek = (s) => {
    const days = [];
    let xp = 0, active = 0;
    for (let i = 0; i < 7; i++) {
      const key = shiftLocalDateKey(s, i);
      const dx = Math.max(0, Number(dailyXp[key]) || 0);
      const studied = dx > 0 || !!studyDays[key];
      xp += dx;
      if (studied) active += 1;
      days.push({ key, xp: dx, studied });
    }
    return { days, xp, active };
  };
  const cur = sumWeek(start);
  const prevStart = shiftLocalDateKey(start, -7);
  const prev = sumWeek(prevStart);
  const end = shiftLocalDateKey(start, 6);
  const s0 = parseGoalDateKey(start);
  const t0 = s0 ? s0.getTime() : 0;
  const t1 = t0 + 7 * 86400000;
  const inWeek = (t) => Number(t) >= t0 && Number(t) < t1;
  let wordsReviewed = 0;
  Object.keys((state && state.vocabSrs) || {}).forEach((k) => {
    const e = normalizeSrsEntry(state.vocabSrs[k]);
    if (e.b > 0 && inWeek(e.t)) wordsReviewed += 1;
  });
  let mistakesFixed = 0;
  Object.keys((state && state.mistakes) || {}).forEach((k) => {
    const e = normalizeSrsEntry(state.mistakes[k]);
    if (e.r > 0 && inWeek(e.t)) mistakesFixed += 1;
  });
  let reviewDays = 0;
  cur.days.forEach((d) => { if (reviewDone[d.key]) reviewDays += 1; });
  const firstKeys = Object.keys(studyDays).concat(Object.keys(dailyXp)).filter((k) => parseGoalDateKey(k)).sort();
  const isFirstWeek = !firstKeys.length || firstKeys[0] >= start;
  return {
    start, end, days: cur.days, xp: cur.xp, activeDays: cur.active, reviewDays, wordsReviewed, mistakesFixed,
    prev: { start: prevStart, xp: prev.xp, activeDays: prev.active },
    deltaXp: cur.xp - prev.xp, deltaDays: cur.active - prev.active,
    isEmpty: cur.xp === 0 && cur.active === 0, isFirstWeek,
  };
}

const WEEKLY_STORE_KEY = "tdh_weekly_v1";
const WEEKLY_DAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

let weeklyUi = null; // gán trong initWeekly()

function weeklyLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(WEEKLY_STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return { seenWeek: String(raw.seenWeek || "") };
    }
  } catch (e) {}
  return { seenWeek: "" };
}

function weeklySavePrefs(p) {
  try {
    localStorage.setItem(WEEKLY_STORE_KEY, JSON.stringify({
      seenWeek: String((p && p.seenWeek) || ""),
    }));
  } catch (e) {}
}

function weeklyFmtDdMm(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || "").trim());
  if (!m) return String(dateKey || "");
  return `${m[3]}/${m[2]}`;
}

function weeklyDeltaBadgeHtml(rep) {
  if (!rep) return "";
  if (rep.isFirstWeek) {
    return `<span class="tdh-weekly-delta is-neutral">Tuần đầu tiên</span>`;
  }
  const dx = Number(rep.deltaXp) || 0;
  if (dx > 0) {
    return `<span class="tdh-weekly-delta is-up">▲ +${dx.toLocaleString("vi-VN")} XP so tuần trước</span>`;
  }
  if (dx < 0) {
    return `<span class="tdh-weekly-delta is-down">▼ ${dx.toLocaleString("vi-VN")} XP so tuần trước</span>`;
  }
  return `<span class="tdh-weekly-delta is-neutral">= Bằng tuần trước</span>`;
}

function buildWeeklySharePayload(weekStartKey) {
  const start = getWeekStartKey(weekStartKey);
  const rep = getWeeklyReport(start);
  return {
    kind: "weekly",
    weekStart: rep.start,
    weekEnd: rep.end,
    rangeLabel: `${weeklyFmtDdMm(rep.start)} – ${weeklyFmtDdMm(rep.end)}`,
    xp: rep.xp,
    activeDays: rep.activeDays,
    reviewDays: rep.reviewDays,
    wordsReviewed: rep.wordsReviewed,
    mistakesFixed: rep.mistakesFixed,
    deltaXp: rep.deltaXp,
    deltaDays: rep.deltaDays,
    isFirstWeek: rep.isFirstWeek,
    isEmpty: rep.isEmpty,
    days: rep.days,
    dateStr: typeof scFormatDateVi === "function" ? scFormatDateVi() : rep.end,
  };
}

function initWeekly() {
  weeklyUi = { shown: false, weekOffset: 0, nowOverride: null };
}

// Thẻ Thứ Hai trên Trang chủ (chỉ hiện vào Thứ Hai khi tuần trước có học & chưa bấm đóng; KHÔNG dùng .tdh-cta).
function renderHomeWeeklyCard(nowOverride) {
  const host = document.getElementById("tdhWeeklyHost");
  if (!host) return;
  const nowRef = nowOverride || (weeklyUi && weeklyUi.nowOverride) || new Date();
  const now = nowRef instanceof Date && !Number.isNaN(nowRef.getTime()) ? nowRef : new Date(nowRef);
  if (Number.isNaN(now.getTime()) || now.getDay() !== 1) {
    host.innerHTML = "";
    return;
  }
  const todayKey = getLocalDateKey(now);
  const thisStart = getWeekStartKey(todayKey);
  const prevStart = shiftLocalDateKey(thisStart, -7);
  const prefs = weeklyLoadPrefs();
  if (prefs.seenWeek === prevStart) {
    host.innerHTML = "";
    return;
  }
  const rep = getWeeklyReport(prevStart);
  if (!rep || rep.isEmpty) {
    host.innerHTML = "";
    return;
  }
  const rangeTxt = `${weeklyFmtDdMm(rep.start)} – ${weeklyFmtDdMm(rep.end)}`;
  host.innerHTML = `
    <div class="tdh-weekly-banner" role="region" aria-label="Tổng kết tuần qua" data-weekly-seen-key="${escapeHtml(prevStart)}">
      <div class="tdh-weekly-banner-head">
        <span class="tdh-weekly-badge"><span class="zh">周</span> Tổng kết tuần qua · ${escapeHtml(rangeTxt)}</span>
        <button type="button" class="tdh-weekly-dismiss" data-weekly-act="dismiss" title="Đóng thẻ tuần này" aria-label="Đóng tổng kết tuần">✕</button>
      </div>
      <div class="tdh-weekly-banner-title">+${rep.xp.toLocaleString("vi-VN")} XP · Học ${rep.activeDays}/7 ngày ${weeklyDeltaBadgeHtml(rep)}</div>
      <div class="tdh-weekly-banner-meta">Ôn ${rep.wordsReviewed} từ SRS · Sửa ${rep.mistakesFixed} câu lỗi</div>
      <div class="tdh-weekly-banner-acts">
        <button type="button" class="btn-pill primary" data-weekly-act="open-progress">Xem báo cáo →</button>
        <button type="button" class="btn-pill" data-weekly-act="share-prev">Lưu ảnh khoe tuần</button>
      </div>
    </div>`;
}

// Mục "Tuần qua" trong cửa sổ Tiến độ (tuyệt đối KHÔNG ghi localStorage; trả rỗng khi người mới chưa có dữ liệu).
function weeklyProgressHtml() {
  if (typeof progIsEmptyState === "function" && progIsEmptyState()) return "";
  const off = weeklyUi && weeklyUi.weekOffset === -1 ? -1 : 0;
  const nowRef = (weeklyUi && weeklyUi.nowOverride) || new Date();
  const baseKey = getWeekStartKey(getLocalDateKey(nowRef));
  const targetStart = off === -1 ? shiftLocalDateKey(baseKey, -7) : baseKey;
  const rep = getWeeklyReport(targetStart);
  const maxXp = Math.max(30, ...rep.days.map((d) => Number(d.xp) || 0));
  const rangeTxt = `${weeklyFmtDdMm(rep.start)} – ${weeklyFmtDdMm(rep.end)}`;
  const daysDeltaTxt = rep.isFirstWeek
    ? `${rep.reviewDays} ngày Hộp Ôn`
    : (rep.deltaDays > 0
      ? `▲ +${rep.deltaDays} ngày so tuần trước`
      : (rep.deltaDays < 0 ? `▼ ${rep.deltaDays} ngày so tuần trước` : `Bằng số ngày tuần trước`));

  return `
    <section class="prog-sec tdh-weekly-sec" id="tdhWeeklyProgressSec">
      <div class="tdh-weekly-head">
        <div>
          <div class="prog-sec-t" style="margin-bottom:2px;">Báo cáo tuần · ${escapeHtml(rangeTxt)}</div>
          <div class="tdh-weekly-subrow">${weeklyDeltaBadgeHtml(rep)}</div>
        </div>
        <div class="tdh-weekly-controls">
          <div class="tdh-weekly-tabs" role="tablist" aria-label="Chọn tuần xem báo cáo">
            <button type="button" class="btn-pill${off === 0 ? " active" : ""}" data-weekly-offset="0">Tuần này</button>
            <button type="button" class="btn-pill${off === -1 ? " active" : ""}" data-weekly-offset="-1">Tuần trước</button>
          </div>
          <button type="button" class="btn-pill primary" data-weekly-act="share" data-weekly-start="${escapeHtml(rep.start)}">Lưu ảnh khoe tuần</button>
        </div>
      </div>

      <div class="tdh-weekly-stats">
        <div class="tdh-weekly-stat">
          <div class="tdh-weekly-stat-v">${rep.activeDays}<span class="tdh-weekly-unit">/7</span></div>
          <div class="tdh-weekly-stat-l">Ngày học</div>
          <div class="tdh-weekly-stat-s">${escapeHtml(daysDeltaTxt)}</div>
        </div>
        <div class="tdh-weekly-stat">
          <div class="tdh-weekly-stat-v">${rep.xp.toLocaleString("vi-VN")}</div>
          <div class="tdh-weekly-stat-l">XP trong tuần</div>
          <div class="tdh-weekly-stat-s">${rep.prev.xp > 0 ? `Tuần trước: ${rep.prev.xp.toLocaleString("vi-VN")} XP` : "Mốc 7 ngày T2–CN"}</div>
        </div>
        <div class="tdh-weekly-stat">
          <div class="tdh-weekly-stat-v">${rep.wordsReviewed.toLocaleString("vi-VN")}</div>
          <div class="tdh-weekly-stat-l">Từ đã ôn SRS</div>
          <div class="tdh-weekly-stat-s">Cập nhật trong tuần</div>
        </div>
        <div class="tdh-weekly-stat">
          <div class="tdh-weekly-stat-v">${rep.mistakesFixed.toLocaleString("vi-VN")}</div>
          <div class="tdh-weekly-stat-l">Câu lỗi đã sửa</div>
          <div class="tdh-weekly-stat-s">Ôn đúng từ Sổ lỗi sai</div>
        </div>
      </div>

      <div class="tdh-weekly-bars" aria-label="XP từng ngày trong tuần">
        ${rep.days.map((d, idx) => {
          const hPct = d.xp > 0 ? Math.max(12, Math.round((d.xp / maxXp) * 100)) : (d.studied ? 10 : 0);
          const cls = d.xp > 0 ? " is-active" : (d.studied ? " is-soft" : "");
          return `
            <div class="tdh-weekly-col" title="${escapeHtml(weeklyFmtDdMm(d.key))}: ${d.xp} XP">
              <div class="tdh-weekly-col-xp">${d.xp > 0 ? d.xp : ""}</div>
              <div class="tdh-weekly-bar-track"><div class="tdh-weekly-bar${cls}" style="height:${hPct}%"></div></div>
              <div class="tdh-weekly-col-lbl">${WEEKLY_DAY_LABELS[idx]}</div>
            </div>`;
        }).join("")}
      </div>
      ${rep.isEmpty ? `<p class="tdh-weekly-empty-note">Tuần này chưa có hoạt động học nào — mở Hộp Ôn 5 phút hoặc 1 bài HSK 3.0 để bắt đầu.</p>` : ""}
    </section>`;
}

// Click: đổi tuần báo cáo, mở báo cáo từ thẻ Trang chủ, đóng thẻ Thứ Hai, mở Share Card khoe tuần.
function handleWeeklyClick(e) {
  const offBtn = e.target.closest("[data-weekly-offset]");
  if (offBtn) {
    if (!weeklyUi) weeklyUi = { shown: false, weekOffset: 0, nowOverride: null };
    weeklyUi.weekOffset = Number(offBtn.dataset.weeklyOffset) === -1 ? -1 : 0;
    if (typeof renderProgressModal === "function") renderProgressModal();
    return true;
  }

  const actBtn = e.target.closest("[data-weekly-act]");
  if (!actBtn) return false;
  const act = actBtn.dataset.weeklyAct;
  if (act === "open-progress") {
    if (!weeklyUi) weeklyUi = { shown: false, weekOffset: -1, nowOverride: null };
    weeklyUi.weekOffset = -1;
    const pm = document.getElementById("progressModal");
    if (pm && typeof renderProgressModal === "function") {
      pm.classList.remove("hidden");
      renderProgressModal();
    }
    return true;
  }
  if (act === "dismiss") {
    const hostCard = actBtn.closest("[data-weekly-seen-key]");
    const seenWeek = hostCard ? hostCard.dataset.weeklySeenKey : "";
    if (seenWeek) weeklySavePrefs({ seenWeek });
    renderHomeWeeklyCard();
    return true;
  }
  if (act === "share" || act === "share-prev") {
    const nowRef = (weeklyUi && weeklyUi.nowOverride) || new Date();
    const baseKey = getWeekStartKey(getLocalDateKey(nowRef));
    const wk = actBtn.dataset.weeklyStart || (act === "share-prev" ? shiftLocalDateKey(baseKey, -7) : baseKey);
    if (typeof openShareCardModal === "function") {
      openShareCardModal(buildWeeklySharePayload(wk));
    }
    return true;
  }
  return false;
}
