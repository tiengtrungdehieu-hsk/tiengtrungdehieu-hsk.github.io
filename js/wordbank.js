/* ===== js/wordbank.js — Kho từ HSK 3.0 cấp 1–4 (Claude, 06/12/2026) =====
   - Dữ liệu: data/wordbank/hsk{1..4}.js (scripts/build_wordbank.mjs), nạp lười theo cấp bằng loadDataScriptOnce.
     window.TDH_WORDBANK[cấp].words[i] = [hz, py, vi, ref ("hsk1-3" | ""), exZh, exPy, exVi].
   - Chia gói 20 từ. Học thẻ: lật thẻ → "Chưa nhớ / Nhớ / Dễ" ghi lịch ôn riêng của từ ở state.vocabSrs["u:<chữ>"]
     qua recordVocabSrs (cùng khuôn {b,d,r,l,t}, cùng luật gộp 2 máy của phiếu 027: mergeVocabSrs trong cloud.js).
     KHÔNG thêm trường mới vào state. Nút "+ Lịch ôn" dùng setUserSrsEnrolled.
   - "Ôn từ đến hạn": mọi khóa "u:" đến hạn (cả từ Sổ tay), không giới hạn 3 từ như Hộp Ôn 5 phút.
   - XP chỉ qua addXp(): +5 mỗi phiên chấm ≥ 10 thẻ, tối đa 4 phiên có XP mỗi ngày (đếm ở localStorage["tdh_wordbank_v1"]).
   Móc: renderHomeWordBankCard() (js/home.js, vào #tdhWordBankHost), handleWordBankClick(e) (listener click js/main.js),
   initWordBank() (initHoanguApp), closeWordBankModal() (Esc trong js/main.js). Nút mở: [data-open-wordbank].
   Dùng: escapeHtml, speak, addXp, saveState, state, normalizeSrsEntry, recordVocabSrs, setUserSrsEnrolled, isUserSrsEnrolled,
   SRS_USER_PREFIX, getLocalDateKey, getHanVietParts, ensureHanVietData, loadDataScriptOnce, shuffleArr (js/core.js, js/lesson.js),
   renderRubyHanzi (js/home.js). Cấp ngoài chỉ khai báo. */
const WBK_STORE_KEY = "tdh_wordbank_v1";
const WBK_DECK_SIZE = 20;
const WBK_LEVELS = [1, 2, 3, 4];
const WBK_DAILY_XP_SESSIONS = 4;
const WBK_SESSION_XP = 5;
const WBK_MIN_CARDS_FOR_XP = 10;
const WBK_LIST_MAX = 200;
const WBK_BOOK_LABEL = { hsk1: "HSK 1", hsk2: "HSK 2", hsk3: "HSK 3", hsk4a: "HSK 4 Thượng", hsk4b: "HSK 4 Hạ" };
const WBK_FILTERS = [
  ["all", "Tất cả"],
  ["new", "Chưa học"],
  ["learning", "Đang ôn"],
  ["known", "Đã thuộc"],
  ["outside", "Ngoài giáo trình"],
];

// Chủ đề (phiếu 037): mã ở cột 8 của mỗi từ (scripts/wordbank_src/topics.txt). Đồng bộ với TOPIC_CODES trong scripts/build_wordbank.mjs.
const WBK_TOPICS = [
  ["nguoi", "👪 Gia đình & con người"], ["an", "🍜 Ăn uống"], ["mua", "🛒 Mua sắm & tiền"], ["di", "🚌 Đi lại & nơi chốn"],
  ["hoc", "📚 Trường học & ngôn ngữ"], ["viec", "💼 Công việc"], ["khoe", "🩺 Sức khỏe & cơ thể"], ["tg", "⏰ Thời gian, thời tiết & số"],
  ["nha", "🏠 Nhà cửa & đồ dùng"], ["choi", "⚽ Giải trí & thể thao"], ["tam", "💗 Cảm xúc & tính cách"], ["xh", "🧩 Xã hội & khác"],
];
const WBK_TOPIC_STUDY = 20;

let wbk = null; // gán trong initWordBank()

function wbkLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(WBK_STORE_KEY) || "{}");
    const p = raw && typeof raw === "object" ? raw : {};
    return {
      level: WBK_LEVELS.includes(Number(p.level)) ? Number(p.level) : 1,
      xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
      xpCount: Math.max(0, Number(p.xpCount) || 0),
    };
  } catch (e) {
    return { level: 1, xpDay: "", xpCount: 0 };
  }
}
function wbkSavePrefs(p) {
  try { localStorage.setItem(WBK_STORE_KEY, JSON.stringify(p)); } catch (e) {}
}

function wbkData(level) {
  const d = window.TDH_WORDBANK && window.TDH_WORDBANK[level];
  return d && Array.isArray(d.words) ? d.words : null;
}
function wbkEnsureLevel(level) {
  if (wbkData(level)) return Promise.resolve(true);
  return loadDataScriptOnce(`data/wordbank/hsk${level}.js`).then(() => !!wbkData(level));
}
function wbkEnsureAll() {
  return Promise.all(WBK_LEVELS.map(wbkEnsureLevel).concat([ensureHanVietData().catch(() => false)]));
}

// Tra một từ trong các cấp đã nạp (chỉ mục Map dựng lại khi nạp thêm cấp). Hộp Ôn (js/tools.js) dùng hàm này.
let wbkIndexCache = null;
function wbkLookupRow(hz) {
  const loaded = WBK_LEVELS.filter((L) => wbkData(L)).join(",");
  if (!wbkIndexCache || wbkIndexCache.key !== loaded) {
    const m = new Map();
    WBK_LEVELS.forEach((L) => (wbkData(L) || []).forEach((r) => { if (!m.has(r[0])) m.set(r[0], r); }));
    wbkIndexCache = { key: loaded, map: m };
  }
  return wbkIndexCache.map.get(String(hz || "")) || null;
}

function wbkWord(row) {
  return { hz: row[0], py: row[1], vi: row[2], ref: row[3], exZh: row[4], exPy: row[5], exVi: row[6], topic: row[7] || "" };
}

// "new" | "learning" | "known"
function wbkStatus(hz) {
  const srs = (state && state.vocabSrs) || {};
  const e = normalizeSrsEntry(srs[SRS_USER_PREFIX + hz]);
  if (state && state.masteredWords && state.masteredWords[hz]) return "known";
  if (!e.b) return "new";
  return e.b >= 3 ? "known" : "learning";
}

function wbkDueKeys() {
  const today = getLocalDateKey();
  const srs = (state && state.vocabSrs) || {};
  return Object.keys(srs).filter((k) => {
    if (!k.startsWith(SRS_USER_PREFIX)) return false;
    const e = normalizeSrsEntry(srs[k]);
    return e.b > 0 && e.d && e.d <= today;
  });
}

function wbkEnrolledCount() {
  const srs = (state && state.vocabSrs) || {};
  return Object.keys(srs).filter((k) => k.startsWith(SRS_USER_PREFIX) && normalizeSrsEntry(srs[k]).b > 0).length;
}

function wbkLevelStats(level) {
  const rows = wbkData(level) || [];
  let learning = 0, known = 0;
  rows.forEach((r) => {
    const s = wbkStatus(r[0]);
    if (s === "learning") learning += 1;
    else if (s === "known") known += 1;
  });
  return { total: rows.length, learning, known };
}

function wbkFold(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ü/g, "u").replace(/[\s'’-]/g, "");
}

function wbkFilteredRows(level) {
  const rows = wbkData(level) || [];
  const q = String(wbk.query || "").trim();
  const qf = wbkFold(q);
  const qv = q.toLowerCase();
  return rows.filter((r) => {
    if (wbk.topic && r[7] !== wbk.topic) return false;
    if (wbk.filter === "outside" && r[3]) return false;
    if (wbk.filter !== "all" && wbk.filter !== "outside" && wbkStatus(r[0]) !== wbk.filter) return false;
    if (!q) return true;
    return r[0].includes(q) || (qf && wbkFold(r[1]).includes(qf)) || r[2].toLowerCase().includes(qv);
  });
}

function wbkHvLabel(hz) {
  return getHanVietParts(hz).filter(Boolean).join(" ").toUpperCase();
}

function wbkRefLabel(ref) {
  const m = /^([a-z0-9]+)-(\d+)$/.exec(String(ref || ""));
  if (!m) return "";
  return `${WBK_BOOK_LABEL[m[1]] || m[1]} · Bài ${m[2]}`;
}

function wbkExampleHtml(w) {
  if (!w.exZh) return "";
  const ruby = typeof renderRubyHanzi === "function" ? renderRubyHanzi(w.exZh, w.exPy) : "";
  return `
    <div class="tdh-wbk-ex">
      <div class="tdh-wbk-ex-zh zh">${ruby || escapeHtml(w.exZh)}</div>
      ${ruby ? "" : `<div class="tdh-wbk-ex-py">${escapeHtml(w.exPy)}</div>`}
      <div class="tdh-wbk-ex-vi">${escapeHtml(w.exVi)}</div>
      <button type="button" class="btn-pill tdh-wbk-mini" data-wbk-say="${escapeHtml(w.exZh)}" aria-label="Nghe câu ví dụ">🔊 Nghe câu</button>
    </div>`;
}

function wbkRowHtml(row) {
  const w = wbkWord(row);
  const st = wbkStatus(w.hz);
  const on = isUserSrsEnrolled(w.hz);
  const ref = wbkRefLabel(w.ref);
  const stLabel = st === "known" ? "Đã thuộc" : st === "learning" ? "Đang ôn" : "";
  return `
    <li class="tdh-wbk-row is-${st}">
      <div class="tdh-wbk-row-main">
        <button type="button" class="tdh-wbk-hz zh" data-wbk-say="${escapeHtml(w.hz)}" title="Nghe đọc">${escapeHtml(w.hz)}</button>
        <div class="tdh-wbk-row-txt">
          <div class="tdh-wbk-row-top">
            <span class="tdh-wbk-py">${escapeHtml(w.py)}</span>
            <span class="tdh-wbk-hv">${escapeHtml(wbkHvLabel(w.hz))}</span>
            ${stLabel ? `<span class="tdh-wbk-tag is-${st}">${stLabel}</span>` : ""}
            <span class="tdh-wbk-ref${ref ? "" : " is-out"}">${ref ? escapeHtml(ref) : "Ngoài giáo trình"}</span>
          </div>
          <div class="tdh-wbk-vi">${escapeHtml(w.vi)}</div>
        </div>
        <button type="button" class="btn-pill tdh-wbk-mini${on ? " is-on" : ""}" data-wbk-enroll="${escapeHtml(w.hz)}" aria-pressed="${on ? "true" : "false"}">${on ? "✓ Đang ôn" : "＋ Lịch ôn"}</button>
      </div>
      ${wbkExampleHtml(w)}
    </li>`;
}

// ---- Các màn ----
function wbkLevelTabsHtml() {
  return `<div class="tdh-wbk-levels" role="tablist">${WBK_LEVELS.map((L) => {
    const st = wbkData(L) ? wbkLevelStats(L) : null;
    const sub = st ? `${st.learning + st.known}/${st.total}` : "…";
    return `<button type="button" role="tab" class="tdh-wbk-level${wbk.level === L ? " is-active" : ""}" aria-selected="${wbk.level === L}" data-wbk-level="${L}"><b>HSK ${L}</b><span>${sub}</span></button>`;
  }).join("")}</div>`;
}

function wbkHomeHtml() {
  const rows = wbkData(wbk.level);
  if (!rows) return `${wbkLevelTabsHtml()}<p class="tdh-wbk-empty">Đang tải kho từ HSK ${wbk.level}…</p>`;
  const st = wbkLevelStats(wbk.level);
  const due = wbkDueKeys().length;
  const outside = rows.filter((r) => !r[3]).length;
  const filtering = !!String(wbk.query || "").trim() || wbk.filter !== "all" || !!wbk.topic;
  let bodyHtml;
  if (filtering) {
    const list = wbkFilteredRows(wbk.level);
    const toStudy = wbk.topic ? wbkTopicStudyRows(list).length : 0;
    const studyBtn = toStudy ? ` <button type="button" class="btn-pill primary tdh-wbk-mini" data-wbk-topic-study>▶ Học ${toStudy} từ chủ đề này</button>` : "";
    bodyHtml = list.length
      ? `<p class="tdh-wbk-count">${list.length} từ${list.length > WBK_LIST_MAX ? ` · hiện ${WBK_LIST_MAX} từ đầu` : ""}${studyBtn}</p><ul class="tdh-wbk-list">${list.slice(0, WBK_LIST_MAX).map(wbkRowHtml).join("")}</ul>`
      : `<p class="tdh-wbk-empty">Không có từ nào khớp. Thử gõ chữ Hán, pinyin không dấu (vd: <code>xuexi</code>) hoặc nghĩa tiếng Việt.</p>`;
  } else {
    const decks = Math.ceil(rows.length / WBK_DECK_SIZE);
    const cards = [];
    for (let i = 0; i < decks; i++) {
      const part = rows.slice(i * WBK_DECK_SIZE, (i + 1) * WBK_DECK_SIZE);
      const done = part.filter((r) => wbkStatus(r[0]) !== "new").length;
      const pct = Math.round((done / part.length) * 100);
      cards.push(`
        <button type="button" class="tdh-wbk-deck${done === part.length ? " is-done" : ""}" data-wbk-deck="${i}">
          <span class="tdh-wbk-deck-no">Gói ${i + 1}</span>
          <span class="tdh-wbk-deck-words zh">${escapeHtml(part.slice(0, 4).map((r) => r[0]).join(" · "))}</span>
          <span class="tdh-wbk-deck-bar"><i style="width:${pct}%"></i></span>
          <span class="tdh-wbk-deck-sub">${done}/${part.length} từ đã học</span>
        </button>`);
    }
    bodyHtml = `<div class="tdh-wbk-decks">${cards.join("")}</div>`;
  }
  return `
    ${wbkLevelTabsHtml()}
    <div class="tdh-wbk-summary">
      <div><b>${st.total}</b><span>từ HSK ${wbk.level}</span></div>
      <div><b>${outside}</b><span>từ ngoài bài học</span></div>
      <div><b>${st.learning}</b><span>đang ôn</span></div>
      <div><b>${st.known}</b><span>đã thuộc</span></div>
      <button type="button" class="btn-pill tdh-wbk-due${due ? " has-due" : ""}" data-wbk-due ${due ? "" : "disabled"}>⏰ Ôn ${due} từ đến hạn</button>
    </div>
    <div class="tdh-wbk-tools">
      <input type="search" id="wbkSearch" class="tdh-wbk-search" placeholder="Tìm: chữ Hán, pinyin (xuexi) hoặc nghĩa…" value="${escapeHtml(wbk.query || "")}" autocomplete="off" aria-label="Tìm trong kho từ" />
      <div class="tdh-wbk-filters">${WBK_FILTERS.map(([k, label]) => `<button type="button" class="tdh-wbk-chip${wbk.filter === k ? " is-active" : ""}" data-wbk-filter="${k}">${label}</button>`).join("")}</div>
      ${wbkTopicChipsHtml(rows)}
    </div>
    <div id="wbkResults">${bodyHtml}</div>`;
}

// Hàng chip chủ đề: chỉ hiện chủ đề đang có từ ở cấp này (cấp chưa gắn chủ đề thì ẩn cả hàng).
function wbkTopicChipsHtml(rows) {
  const counts = {};
  (rows || []).forEach((r) => { if (r[7]) counts[r[7]] = (counts[r[7]] || 0) + 1; });
  const present = WBK_TOPICS.filter(([k]) => counts[k]);
  if (!present.length) return "";
  const chips = [`<button type="button" class="tdh-wbk-chip${!wbk.topic ? " is-active" : ""}" data-wbk-topic="">Mọi chủ đề</button>`]
    .concat(present.map(([k, label]) => `<button type="button" class="tdh-wbk-chip${wbk.topic === k ? " is-active" : ""}" data-wbk-topic="${k}">${label} <small>${counts[k]}</small></button>`));
  return `<div class="tdh-wbk-topics" aria-label="Lọc theo chủ đề">${chips.join("")}</div>`;
}

// Từ để học thẻ theo chủ đề: ưu tiên từ chưa học, rồi từ đang ôn; bỏ từ đã thuộc.
function wbkTopicStudyRows(list) {
  const fresh = list.filter((r) => wbkStatus(r[0]) === "new");
  const learning = list.filter((r) => wbkStatus(r[0]) === "learning");
  return fresh.concat(learning).slice(0, WBK_TOPIC_STUDY);
}

function wbkTopicLabel(code) {
  const t = WBK_TOPICS.find(([k]) => k === code);
  return t ? t[1].replace(/^\S+\s/, "") : "";
}

function wbkDeckRows() {
  const rows = wbkData(wbk.level) || [];
  return rows.slice(wbk.deckIdx * WBK_DECK_SIZE, (wbk.deckIdx + 1) * WBK_DECK_SIZE);
}

function wbkDeckHtml() {
  const rows = wbkDeckRows();
  const total = Math.ceil((wbkData(wbk.level) || []).length / WBK_DECK_SIZE);
  const allOn = rows.every((r) => isUserSrsEnrolled(r[0]));
  return `
    <div class="tdh-wbk-deckhead">
      <button type="button" class="btn-pill" data-wbk-back>← Các gói</button>
      <strong>HSK ${wbk.level} · Gói ${wbk.deckIdx + 1}/${total}</strong>
      <span class="tdh-wbk-deckhead-nav">
        <button type="button" class="btn-pill tdh-wbk-mini" data-wbk-deck="${wbk.deckIdx - 1}" ${wbk.deckIdx > 0 ? "" : "disabled"} aria-label="Gói trước">‹</button>
        <button type="button" class="btn-pill tdh-wbk-mini" data-wbk-deck="${wbk.deckIdx + 1}" ${wbk.deckIdx + 1 < total ? "" : "disabled"} aria-label="Gói sau">›</button>
      </span>
    </div>
    <div class="tdh-wbk-deckacts">
      <button type="button" class="btn-pill tdh-cta" data-wbk-study>🃏 Học thẻ ${rows.length} từ</button>
      <button type="button" class="btn-pill" data-wbk-enroll-all ${allOn ? "disabled" : ""}>${allOn ? "✓ Cả gói đang trong lịch ôn" : "＋ Thêm cả gói vào lịch ôn"}</button>
    </div>
    <ul class="tdh-wbk-list">${rows.map(wbkRowHtml).join("")}</ul>`;
}

function wbkStudyHtml() {
  const s = wbk.session;
  const card = s.cards[s.idx];
  const w = card.w;
  const pct = Math.round((s.idx / s.cards.length) * 100);
  const hv = wbkHvLabel(w.hz);
  return `
    <div class="tdh-wbk-studyhead">
      <button type="button" class="btn-pill" data-wbk-quit>← Dừng</button>
      <span>${escapeHtml(s.title)} · ${s.idx + 1}/${s.cards.length}</span>
    </div>
    <div class="tdh-wbk-bar"><i style="width:${pct}%"></i></div>
    <div class="tdh-wbk-card${s.flipped ? " is-flipped" : ""}">
      <div class="tdh-wbk-card-hz zh">${escapeHtml(w.hz)}</div>
      ${s.flipped ? `
        <div class="tdh-wbk-card-py">${escapeHtml(w.py)}</div>
        ${hv ? `<div class="tdh-wbk-card-hv">${escapeHtml(hv)}</div>` : ""}
        <div class="tdh-wbk-card-vi">${escapeHtml(w.vi)}</div>
        ${wbkExampleHtml(w)}
        <button type="button" class="btn-pill tdh-wbk-mini" data-wbk-say="${escapeHtml(w.hz)}">🔊 Nghe từ</button>
      ` : `<p class="tdh-wbk-card-hint">Nhớ nghĩa và cách đọc chưa? Bấm lật thẻ (phím Cách) để kiểm tra.</p>`}
    </div>
    <div class="tdh-wbk-rate">
      ${s.flipped ? `
        <button type="button" class="btn-pill tdh-wbk-again" data-wbk-rate="again"><kbd>1</kbd> Chưa nhớ</button>
        <button type="button" class="btn-pill tdh-wbk-good" data-wbk-rate="good"><kbd>2</kbd> Nhớ</button>
        <button type="button" class="btn-pill tdh-wbk-easy" data-wbk-rate="easy"><kbd>3</kbd> Quá dễ</button>
      ` : `<button type="button" class="btn-pill tdh-cta" data-wbk-flip>Lật thẻ</button>`}
    </div>`;
}

function wbkDoneHtml() {
  const s = wbk.session;
  const total = Math.ceil((wbkData(wbk.level) || []).length / WBK_DECK_SIZE);
  const hasNext = s.kind === "deck" && wbk.deckIdx + 1 < total;
  return `
    <div class="tdh-wbk-done">
      <div class="tdh-wbk-done-seal zh" aria-hidden="true">记</div>
      <h3>Xong ${escapeHtml(s.title)}!</h3>
      <p>Nhớ <b>${s.tally.good + s.tally.easy}</b> · Chưa nhớ <b>${s.tally.again}</b>${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
      <p class="tdh-wbk-done-sub">Các từ đã chấm nằm trong lịch ôn của bạn: từ chưa nhớ hẹn ôn lại ngày mai, từ nhớ được giãn dần 3–30 ngày. Chúng cũng được trộn vào Hộp Ôn 5 phút.</p>
      <div class="tdh-wbk-deckacts">
        ${hasNext ? `<button type="button" class="btn-pill tdh-cta" data-wbk-next-deck>Gói ${wbk.deckIdx + 2} →</button>` : ""}
        <button type="button" class="btn-pill" data-wbk-back>Về kho từ</button>
      </div>
    </div>`;
}

function wbkRender() {
  const body = document.getElementById("wordBankBody");
  if (!body || !wbk) return;
  let html;
  if (wbk.screen === "study" && wbk.session && wbk.session.cards.length) html = wbkStudyHtml();
  else if (wbk.screen === "done" && wbk.session) html = wbkDoneHtml();
  else if (wbk.screen === "deck" && wbkData(wbk.level)) html = wbkDeckHtml();
  else html = wbkHomeHtml();
  body.innerHTML = html;
}

// Chỉ vẽ lại danh sách khi gõ tìm (giữ con trỏ trong ô tìm).
function wbkRenderResults() {
  const host = document.getElementById("wbkResults");
  if (!host) return wbkRender();
  const tmp = document.createElement("div");
  tmp.innerHTML = wbkHomeHtml();
  const fresh = tmp.querySelector("#wbkResults");
  host.innerHTML = fresh ? fresh.innerHTML : "";
}

function wbkIsOpen() {
  const m = document.getElementById("wordBankModal");
  return !!(m && !m.classList.contains("hidden"));
}

function openWordBankModal(opts = {}) {
  const m = document.getElementById("wordBankModal");
  if (!m || !wbk) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  if (typeof closeMobileDrawer === "function") closeMobileDrawer();
  if (WBK_LEVELS.includes(Number(opts.level))) wbk.level = Number(opts.level);
  if (wbk.screen === "study" || wbk.screen === "done") wbk.screen = "home";
  m.classList.remove("hidden");
  wbkRender();
  const runId = ++wbk.runId;
  Promise.all([wbkEnsureLevel(wbk.level), ensureHanVietData().catch(() => false)]).then(() => {
    if (runId !== wbk.runId || !wbkIsOpen()) return;
    wbkRender();
    // Nạp ngầm các cấp còn lại để thanh cấp hiện tiến độ.
    WBK_LEVELS.filter((L) => !wbkData(L)).forEach((L) => wbkEnsureLevel(L).then(() => {
      if (wbkIsOpen() && wbk.screen === "home") {
        const tabs = document.querySelector("#wordBankBody .tdh-wbk-levels");
        if (tabs) tabs.outerHTML = wbkLevelTabsHtml();
      }
    }));
  });
}

function closeWordBankModal() {
  const m = document.getElementById("wordBankModal");
  if (m) m.classList.add("hidden");
  if (wbk) {
    wbk.runId += 1;
    if (wbk.screen === "study") wbk.screen = wbk.session && wbk.session.kind === "deck" ? "deck" : "home";
  }
  if (typeof renderHomeWordBankCard === "function") renderHomeWordBankCard();
}

function wbkStartSession(kind, words, title) {
  wbk.session = {
    kind, title,
    cards: words.map((w) => ({ w, recorded: false, requeued: false })),
    idx: 0, flipped: false, tally: { again: 0, good: 0, easy: 0 }, rated: 0, xpGain: 0,
  };
  wbk.screen = words.length ? "study" : "home";
  wbkRender();
}

function wbkStartDeck() {
  wbkStartSession("deck", wbkDeckRows().map(wbkWord), `HSK ${wbk.level} · Gói ${wbk.deckIdx + 1}`);
}

// Ôn mọi từ "u:" đến hạn: tra trong 4 cấp kho từ, rồi Sổ tay / từ tự thêm.
function wbkStartDue() {
  const runId = ++wbk.runId;
  wbkEnsureAll().then(() => {
    if (runId !== wbk.runId || !wbkIsOpen()) return;
    const byHz = new Map();
    [].concat(Array.isArray(state.savedWords) ? state.savedWords : [], Array.isArray(state.customWords) ? state.customWords : []).forEach((x) => {
      if (x && x.hanzi && x.vi && !byHz.has(String(x.hanzi))) byHz.set(String(x.hanzi), { hz: String(x.hanzi), py: String(x.pinyin || ""), vi: String(x.vi), ref: "", exZh: "", exPy: "", exVi: "" });
    });
    const srs = state.vocabSrs || {};
    const words = wbkDueKeys()
      .map((k) => ({ k, e: normalizeSrsEntry(srs[k]) }))
      .sort((a, b) => (a.e.d < b.e.d ? -1 : a.e.d > b.e.d ? 1 : b.e.l - a.e.l))
      .map((x) => {
        const hz = x.k.slice(SRS_USER_PREFIX.length);
        const row = wbkLookupRow(hz);
        return row ? wbkWord(row) : byHz.get(hz);
      })
      .filter(Boolean);
    wbkStartSession("due", words, "Ôn từ đến hạn");
  });
}

function wbkFlip() {
  const s = wbk.session;
  if (!s || s.flipped) return;
  s.flipped = true;
  wbkRender();
  speak(s.cards[s.idx].w.hz);
}

function wbkRate(outcome) {
  const s = wbk.session;
  if (!s || !s.flipped) return;
  const card = s.cards[s.idx];
  if (!card.recorded) {
    card.recorded = true;
    recordVocabSrs(SRS_USER_PREFIX + card.w.hz, outcome);
    s.tally[outcome] = (s.tally[outcome] || 0) + 1;
    s.rated += 1;
  }
  // Thẻ chưa nhớ quay lại cuối phiên một lần (chỉ luyện, không ghi lịch lần hai).
  if (outcome === "again" && !card.requeued) {
    card.requeued = true;
    s.cards.push({ w: card.w, recorded: true, requeued: true });
  }
  s.idx += 1;
  s.flipped = false;
  if (s.idx >= s.cards.length) wbkFinish();
  else wbkRender();
}

function wbkFinish() {
  const s = wbk.session;
  const prefs = wbkLoadPrefs();
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) { prefs.xpDay = today; prefs.xpCount = 0; }
  if (s.rated >= WBK_MIN_CARDS_FOR_XP && prefs.xpCount < WBK_DAILY_XP_SESSIONS) {
    prefs.xpCount += 1;
    s.xpGain = WBK_SESSION_XP;
    addXp(WBK_SESSION_XP);
  }
  prefs.level = wbk.level;
  wbkSavePrefs(prefs);
  wbk.screen = "done";
  wbkRender();
  if (typeof renderHomeWordBankCard === "function") renderHomeWordBankCard();
}

// Thẻ nhỏ ở Trang chủ (#tdhWordBankHost). Không dùng .tdh-cta (Trang chủ chỉ có 1 nút chính). Chỉ đọc state.
function renderHomeWordBankCard() {
  const host = document.getElementById("tdhWordBankHost");
  if (!host || !state) return;
  const enrolled = wbkEnrolledCount();
  const due = wbkDueKeys().length;
  host.innerHTML = `
    <div class="tdh-wbk-home">
      <span class="tdh-wbk-home-ico zh" aria-hidden="true">词</span>
      <div class="tdh-wbk-home-txt">
        <strong>Kho từ HSK 3.0 · 3.200 từ</strong>
        <span>${enrolled ? `Bạn đang ôn ${enrolled} từ${due ? ` · <b>${due} từ đến hạn hôm nay</b>` : " · hôm nay không có từ đến hạn"}` : "Đủ từ vựng thi HSK 1–4, cả những từ giáo trình không dạy. Học theo gói 20 từ, có câu ví dụ."}</span>
      </div>
      <button type="button" class="btn-pill" data-open-wordbank>📚 Mở</button>
    </div>`;
}

// Click: mở/đóng và thao tác trong Kho từ. Trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleWordBankClick(e) {
  const opener = e.target.closest("[data-open-wordbank]");
  if (opener) {
    openWordBankModal({ level: opener.dataset.openWordbank });
    return true;
  }
  if (e.target.id === "btnCloseWordBank" || e.target.id === "wordBankModal") {
    closeWordBankModal();
    return true;
  }
  if (!e.target.closest("#wordBankModal") || !wbk) return false;
  const say = e.target.closest("[data-wbk-say]");
  if (say) {
    speak(say.dataset.wbkSay);
    return true;
  }
  const lv = e.target.closest("[data-wbk-level]");
  if (lv) {
    wbk.level = Number(lv.dataset.wbkLevel);
    wbk.topic = "";
    wbk.screen = "home";
    const prefs = wbkLoadPrefs();
    prefs.level = wbk.level;
    wbkSavePrefs(prefs);
    wbkRender();
    const runId = ++wbk.runId;
    wbkEnsureLevel(wbk.level).then(() => { if (runId === wbk.runId && wbkIsOpen()) wbkRender(); });
    return true;
  }
  const tp = e.target.closest("[data-wbk-topic]");
  if (tp) {
    const code = tp.dataset.wbkTopic || "";
    wbk.topic = WBK_TOPICS.some(([k]) => k === code) ? code : "";
    wbkRender();
    return true;
  }
  if (e.target.closest("[data-wbk-topic-study]")) {
    const rows = wbkTopicStudyRows(wbkFilteredRows(wbk.level));
    wbkStartSession("topic", rows.map(wbkWord), `HSK ${wbk.level} · ${wbkTopicLabel(wbk.topic)}`);
    const body = document.getElementById("wordBankBody");
    if (body) body.scrollTop = 0;
    return true;
  }
  const flt = e.target.closest("[data-wbk-filter]");
  if (flt) {
    wbk.filter = flt.dataset.wbkFilter;
    wbkRender();
    return true;
  }
  const deck = e.target.closest("[data-wbk-deck]");
  if (deck && !deck.disabled) {
    wbk.deckIdx = Math.max(0, Number(deck.dataset.wbkDeck) || 0);
    wbk.screen = "deck";
    wbkRender();
    const body = document.getElementById("wordBankBody");
    if (body) body.scrollTop = 0;
    return true;
  }
  const enroll = e.target.closest("[data-wbk-enroll]");
  if (enroll) {
    const hz = enroll.dataset.wbkEnroll;
    setUserSrsEnrolled(hz, !isUserSrsEnrolled(hz));
    const li = enroll.closest(".tdh-wbk-row");
    const row = wbkLookupRow(hz);
    if (li && row) li.outerHTML = wbkRowHtml(row);
    else wbkRender();
    return true;
  }
  if (e.target.closest("[data-wbk-enroll-all]")) {
    wbkDeckRows().forEach((r) => { if (!isUserSrsEnrolled(r[0])) setUserSrsEnrolled(r[0], true); });
    wbkRender();
    return true;
  }
  if (e.target.closest("[data-wbk-study]")) {
    wbkStartDeck();
    return true;
  }
  if (e.target.closest("[data-wbk-due]")) {
    wbkStartDue();
    return true;
  }
  if (e.target.closest("[data-wbk-flip]") || (wbk.screen === "study" && e.target.closest(".tdh-wbk-card") && !wbk.session.flipped)) {
    wbkFlip();
    return true;
  }
  const rate = e.target.closest("[data-wbk-rate]");
  if (rate) {
    wbkRate(rate.dataset.wbkRate);
    return true;
  }
  if (e.target.closest("[data-wbk-quit]")) {
    if (wbk.session && wbk.session.rated) wbkFinish();
    else {
      wbk.screen = wbk.session && wbk.session.kind === "deck" ? "deck" : "home";
      wbkRender();
    }
    return true;
  }
  if (e.target.closest("[data-wbk-next-deck]")) {
    wbk.deckIdx += 1;
    wbkStartDeck();
    return true;
  }
  if (e.target.closest("[data-wbk-back]")) {
    wbk.screen = "home";
    wbkRender();
    return true;
  }
  return false;
}

function initWordBank() {
  wbk = { level: wbkLoadPrefs().level, screen: "home", deckIdx: 0, filter: "all", topic: "", query: "", session: null, runId: 0 };
  // Phím trong phiên học thẻ: Cách/Enter lật, 1–3 chấm. Bắt ở pha capture để phím cũ của thẻ nhớ không chạy.
  document.addEventListener("keydown", (ev) => {
    if (!wbkIsOpen()) return;
    if (ev.key === "Escape") {
      closeWordBankModal();
      return;
    }
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (wbk.screen !== "study" || !wbk.session) return;
    if ((ev.key === " " || ev.key === "Enter") && !wbk.session.flipped) {
      ev.preventDefault();
      ev.stopPropagation();
      wbkFlip();
    } else if (/^[1-3]$/.test(ev.key) && wbk.session.flipped) {
      ev.preventDefault();
      ev.stopPropagation();
      wbkRate(["again", "good", "easy"][Number(ev.key) - 1]);
    }
  }, true);
  document.addEventListener("input", (ev) => {
    if (!ev.target || ev.target.id !== "wbkSearch" || !wbk) return;
    wbk.query = ev.target.value.slice(0, 40);
    wbkRenderResults();
  });
}
