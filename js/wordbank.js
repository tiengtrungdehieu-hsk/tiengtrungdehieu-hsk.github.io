/* ===== js/wordbank.js — Kho từ HSK 3.0 cấp 1–4 (Claude, 06/12/2026) =====
   - Dữ liệu: data/wordbank/hsk{1..4}.js (scripts/build_wordbank.mjs), nạp lười theo cấp bằng loadDataScriptOnce.
     window.TDH_WORDBANK[cấp].words[i] = [hz, py, vi, ref ("hsk1-3" | ""), exZh, exPy, exVi].
   - Chia gói 20 từ. Học thẻ: lật thẻ → "Chưa nhớ / Nhớ / Dễ" ghi lịch ôn riêng của từ ở state.vocabSrs["u:<chữ>"]
     qua recordVocabSrs (cùng khuôn {b,d,r,l,t}, cùng luật gộp 2 máy của phiếu 027: mergeVocabSrs trong cloud.js).
     KHÔNG thêm trường mới vào state. Nút "+ Lịch ôn" dùng setUserSrsEnrolled.
   - "Ôn từ đến hạn": mọi khóa "u:" đến hạn (cả từ Sổ tay), không giới hạn 3 từ như Hộp Ôn 5 phút.
   - XP chỉ qua addXp(): +5 mỗi phiên chấm ≥ 10 thẻ, tối đa 4 phiên có XP mỗi ngày (đếm ở localStorage["tdh_wordbank_v1"]).
   - Học thẻ: chạm thẻ để lật/úp; xem lại được thẻ trước (‹ / phím ←, không chấm lại); 3 mini-game Đoán nhanh / Ghép cặp / Điền vào câu
     (wbkStartGame) chơi trên từ của gói, phiên vừa học hoặc chủ đề.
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

// Mini-game "vừa chơi vừa học" (06/12): dùng từ của gói / phiên / chủ đề đang mở. Từ trả lời sai → recordVocabSrs("again") 1 lần mỗi ván.
// XP dùng chung hạn mức với học thẻ (wbkGrantXp). Kỷ lục điểm ở localStorage["tdh_wordbank_v1"].best.
const WBK_GAMES = {
  quiz: { ico: "⚡", name: "Đoán nhanh", desc: "Nhìn chữ, đọc nghĩa hoặc nghe âm — chọn đáp án đúng, giữ chuỗi combo" },
  match: { ico: "🧩", name: "Ghép cặp", desc: "Nối chữ Hán với nghĩa, càng nhanh càng nhiều điểm" },
  cloze: { ico: "✍️", name: "Điền vào câu", desc: "Chọn từ còn thiếu trong câu ví dụ" },
};
const WBK_GAME_MIN = 4;
const WBK_GAME_MAX = 20;
const WBK_MATCH_ROUND = 5;

let wbk = null; // gán trong initWordBank()

function wbkLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(WBK_STORE_KEY) || "{}");
    const p = raw && typeof raw === "object" ? raw : {};
    return {
      level: WBK_LEVELS.includes(Number(p.level)) ? Number(p.level) : 1,
      xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
      xpCount: Math.max(0, Number(p.xpCount) || 0),
      clozePy: p.clozePy !== false,
      best: p.best && typeof p.best === "object" && !Array.isArray(p.best) ? p.best : {},
    };
  } catch (e) {
    return { level: 1, xpDay: "", xpCount: 0, clozePy: true, best: {} };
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
      ? `<p class="tdh-wbk-count">${list.length} từ${list.length > WBK_LIST_MAX ? ` · hiện ${WBK_LIST_MAX} từ đầu` : ""}${studyBtn}</p>${wbk.topic ? wbkGamesHtml("topic", list.map(wbkWord)) : ""}<ul class="tdh-wbk-list">${list.slice(0, WBK_LIST_MAX).map(wbkRowHtml).join("")}</ul>`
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
    ${wbkGamesHtml("deck", rows.map(wbkWord))}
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
      <button type="button" class="btn-pill tdh-wbk-mini tdh-wbk-prev" data-wbk-prev ${s.idx > 0 ? "" : "disabled"} title="Xem lại thẻ trước (phím ←)">‹ Thẻ trước</button>
    </div>
    <div class="tdh-wbk-bar"><i style="width:${pct}%"></i></div>
    <div class="tdh-wbk-card${s.flipped ? " is-flipped" : ""}" title="Chạm để lật thẻ">
      <div class="tdh-wbk-card-hz zh">${escapeHtml(w.hz)}</div>
      ${s.flipped ? `
        <div class="tdh-wbk-card-py">${escapeHtml(w.py)}</div>
        ${hv ? `<div class="tdh-wbk-card-hv">${escapeHtml(hv)}</div>` : ""}
        <div class="tdh-wbk-card-vi">${escapeHtml(w.vi)}</div>
        ${wbkExampleHtml(w)}
        <button type="button" class="btn-pill tdh-wbk-mini" data-wbk-say="${escapeHtml(w.hz)}">🔊 Nghe từ</button>
        <p class="tdh-wbk-card-hint tdh-wbk-card-hint-back">Chạm vào thẻ để úp lại</p>
      ` : `<p class="tdh-wbk-card-hint">Nhớ nghĩa và cách đọc chưa? Chạm vào thẻ (hoặc phím Cách) để lật.</p>`}
    </div>
    <div class="tdh-wbk-rate">
      ${s.flipped && card.outcome ? `
        <span class="tdh-wbk-rated">Bạn đã chấm: <b>${card.outcome === "again" ? "Chưa nhớ" : card.outcome === "easy" ? "Quá dễ" : "Nhớ"}</b></span>
        <button type="button" class="btn-pill tdh-cta" data-wbk-fwd>Thẻ tiếp ›</button>
      ` : s.flipped ? `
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
      ${wbkGamesHtml("session", s.cards.map((c) => c.w), "🎮 Chơi một ván với các từ vừa học để nhớ lâu hơn")}
    </div>`;
}

function wbkRender() {
  const body = document.getElementById("wordBankBody");
  if (!body || !wbk) return;
  let html;
  if (wbk.screen === "study" && wbk.session && wbk.session.cards.length) html = wbkStudyHtml();
  else if (wbk.screen === "done" && wbk.session) html = wbkDoneHtml();
  else if (wbk.screen === "game" && wbk.game) html = wbkGameHtml();
  else if (wbk.screen === "gameover" && wbk.game) html = wbkGameOverHtml();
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
  const reqLv = Number(opts.level);
  if (WBK_LEVELS.includes(reqLv)) {
    if (reqLv !== wbk.level || wbk.screen === "deck") {
      wbk.screen = "home";
      wbk.topic = "";
    }
    wbk.level = reqLv;
  }
  if (wbk.screen === "study" || wbk.screen === "done") wbk.screen = "home";
  if (wbk.screen === "game" || wbk.screen === "gameover") wbkLeaveGame(true);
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
    if (wbk.screen === "game" || wbk.screen === "gameover") wbkLeaveGame(true);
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
  if (card.outcome) return wbkStudyStep(1);
  card.outcome = outcome;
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

// Xem lại thẻ trước / đi tiếp tới thẻ đã chấm (không chấm lại lần hai).
function wbkStudyStep(dir) {
  const s = wbk.session;
  if (!s) return;
  const to = s.idx + dir;
  if (to < 0) return;
  if (dir > 0 && !s.cards[s.idx].outcome) return;
  if (to >= s.cards.length) return wbkFinish();
  s.idx = to;
  s.flipped = dir < 0 || !!s.cards[to].outcome;
  wbkRender();
}

// +XP chung cho học thẻ và mini-game: phiên ≥ WBK_MIN_CARDS_FOR_XP câu/thẻ, tối đa WBK_DAILY_XP_SESSIONS lần mỗi ngày.
function wbkGrantXp(count, prefs) {
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) { prefs.xpDay = today; prefs.xpCount = 0; }
  if (count < WBK_MIN_CARDS_FOR_XP || prefs.xpCount >= WBK_DAILY_XP_SESSIONS) return 0;
  prefs.xpCount += 1;
  addXp(WBK_SESSION_XP);
  return WBK_SESSION_XP;
}

function wbkFinish() {
  const s = wbk.session;
  const prefs = wbkLoadPrefs();
  s.xpGain = wbkGrantXp(s.rated, prefs);
  prefs.level = wbk.level;
  wbkSavePrefs(prefs);
  wbk.screen = "done";
  wbkRender();
  if (typeof renderHomeWordBankCard === "function") renderHomeWordBankCard();
}

// ===== Mini-game "Vừa chơi vừa học" =====
function wbkShortVi(vi) {
  return String(vi || "").split(/[;；]/)[0].trim();
}
function wbkUniqueWords(words) {
  const seen = new Set();
  return (words || []).filter((w) => w && w.hz && w.vi && !seen.has(w.hz) && seen.add(w.hz));
}
function wbkClozeOk(w) {
  return !!(w.exZh && w.exZh.indexOf(w.hz) >= 0);
}
function wbkFmtTime(ms) {
  const sec = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function wbkGamesHtml(src, words, title) {
  const list = wbkUniqueWords(words);
  const clozeN = list.filter(wbkClozeOk).length;
  const btns = Object.keys(WBK_GAMES).map((k) => {
    const m = WBK_GAMES[k];
    const ok = (k === "cloze" ? clozeN : list.length) >= WBK_GAME_MIN;
    return `<button type="button" class="tdh-wbk-gamebtn" data-wbk-game="${k}" data-wbk-game-src="${src}" ${ok ? "" : `disabled title="Cần ít nhất ${WBK_GAME_MIN} từ"`}>
        <span class="tdh-wbk-gamebtn-ico" aria-hidden="true">${m.ico}</span><b>${m.name}</b><small>${m.desc}</small></button>`;
  }).join("");
  return `<div class="tdh-wbk-games"><p class="tdh-wbk-games-title">${title || "🎮 Vừa chơi vừa học với các từ này"}</p><div class="tdh-wbk-games-grid">${btns}</div></div>`;
}

function wbkGameSource(src) {
  if (src === "again" && wbk.gameSrc) return wbk.gameSrc;
  if (src === "deck") return { back: "deck", title: `HSK ${wbk.level} · Gói ${wbk.deckIdx + 1}`, words: wbkDeckRows().map(wbkWord) };
  if (src === "session" && wbk.session) return { back: "done", title: wbk.session.title, words: wbk.session.cards.map((c) => c.w) };
  if (src === "topic") return { back: "home", title: `HSK ${wbk.level} · ${wbkTopicLabel(wbk.topic)}`, words: wbkFilteredRows(wbk.level).map(wbkWord) };
  return null;
}

// 3 đáp án nhiễu: ưu tiên từ cùng gói, rồi từ cùng cấp. field "vi" so theo nghĩa ngắn, "hz" theo chữ.
function wbkDistractors(w, field, g) {
  const keyOf = (x) => (field === "vi" ? wbkShortVi(x.vi) : x.hz);
  const seen = new Set([keyOf(w)]);
  const levelWords = shuffleArr(wbkData(wbk.level) || []).slice(0, 80).map(wbkWord);
  const out = [];
  for (const x of shuffleArr(g.pool).concat(levelWords)) {
    const k = keyOf(x);
    if (!k || seen.has(k) || x.hz === w.hz) continue;
    if (field === "vi" && wbkShortVi(x.vi) === wbkShortVi(w.vi)) continue;
    if (g.kind === "cloze" && w.exZh.indexOf(x.hz) >= 0) continue;
    seen.add(k);
    out.push(x);
    if (out.length === 3) break;
  }
  return out;
}

function wbkMakeQ(w, kind, g, retry) {
  const field = kind === "hz2vi" ? "vi" : "hz";
  const opts = shuffleArr([w].concat(wbkDistractors(w, field, g)));
  return { w, kind, field, opts, answer: opts.indexOf(w), picked: -1, retry: !!retry, pts: 0 };
}

function wbkQuizKinds() {
  const kinds = ["hz2vi", "vi2hz"];
  if ("speechSynthesis" in window) kinds.push("audio");
  return kinds;
}

function wbkStartGame(kind, src) {
  if (!WBK_GAMES[kind] || !src) return;
  let words = wbkUniqueWords(src.words);
  if (kind === "cloze") words = words.filter(wbkClozeOk);
  if (words.length < WBK_GAME_MIN) return;
  words = shuffleArr(words).slice(0, WBK_GAME_MAX);
  wbkStopTimer();
  const g = {
    kind, words, pool: wbkUniqueWords(src.words), qs: [], idx: 0, score: 0, combo: 0, best: 0, right: 0, wrong: 0,
    answered: 0, missed: {}, t0: Date.now(), t1: 0, bonus: 0, xpGain: 0, isRecord: false, tick: 0,
    rounds: [], round: 0, left: [], right_: [], mL: new Set(), mR: new Set(), sel: null, bad: null, lock: false,
  };
  if (kind === "match") {
    for (let i = 0; i < words.length; i += WBK_MATCH_ROUND) g.rounds.push(words.slice(i, i + WBK_MATCH_ROUND));
    const last = g.rounds[g.rounds.length - 1];
    if (g.rounds.length > 1 && last.length < 3) g.rounds[g.rounds.length - 2] = g.rounds[g.rounds.length - 2].concat(g.rounds.pop());
    wbkMatchRound(g, 0);
  } else {
    const kinds = shuffleArr(wbkQuizKinds());
    g.qs = words.map((w, i) => wbkMakeQ(w, kind === "cloze" ? "cloze" : kinds[i % kinds.length], g, false));
  }
  wbk.gameSrc = src;
  wbk.game = g;
  wbk.screen = "game";
  wbkRender();
  const body = document.getElementById("wordBankBody");
  if (body) body.scrollTop = 0;
  if (kind === "match") wbkStartTimer();
  else wbkAutoSpeakQ();
}

function wbkAutoSpeakQ() {
  const g = wbk.game;
  const q = g && g.qs[g.idx];
  if (q && q.kind === "audio") speak(q.w.hz);
}

function wbkMatchRound(g, r) {
  g.round = r;
  const ws = g.rounds[r];
  g.left = shuffleArr(ws);
  g.right_ = shuffleArr(ws);
  g.mL = new Set();
  g.mR = new Set();
  g.sel = null;
  g.bad = null;
  g.lock = false;
}

function wbkStartTimer() {
  wbkStopTimer();
  wbk.timer = setInterval(() => {
    const el = document.getElementById("wbkGameTime");
    if (!el || !wbk.game || wbk.screen !== "game") return wbkStopTimer();
    el.textContent = wbkFmtTime(Date.now() - wbk.game.t0);
  }, 1000);
}
function wbkStopTimer() {
  if (wbk && wbk.timer) { clearInterval(wbk.timer); wbk.timer = null; }
}

function wbkGameMiss(w) {
  const g = wbk.game;
  if (!w || g.missed[w.hz]) return;
  g.missed[w.hz] = w;
  recordVocabSrs(SRS_USER_PREFIX + w.hz, "again");
}

function wbkGameHit() {
  const g = wbk.game;
  g.combo += 1;
  g.best = Math.max(g.best, g.combo);
  g.right += 1;
  const pts = 10 * Math.min(g.combo, 5);
  g.score += pts;
  return pts;
}

function wbkGamePick(i) {
  const g = wbk.game;
  const q = g && g.qs[g.idx];
  if (!q || q.picked >= 0 || !q.opts[i]) return;
  q.picked = i;
  const ok = i === q.answer;
  if (!q.retry) g.answered += 1;
  if (ok) q.pts = wbkGameHit();
  else {
    g.combo = 0;
    g.wrong += 1;
    wbkGameMiss(q.w);
    // Câu sai quay lại cuối ván một lần, đổi dạng câu hỏi để nhớ từ nhiều phía.
    if (!q.retry) {
      const kinds = wbkQuizKinds().filter((k) => k !== q.kind);
      g.qs.push(wbkMakeQ(q.w, q.kind === "cloze" ? "cloze" : kinds[Math.floor(Math.random() * kinds.length)], g, true));
    }
  }
  speak(q.kind === "cloze" ? q.w.exZh : q.w.hz);
  // Không tự chuyển câu: người học đọc xong đáp án + giải thích rồi bấm "Câu tiếp" (Enter).
  wbkRender();
  wbkScrollGameTop();
}

function wbkScrollGameTop() {
  const card = document.querySelector("#wordBankBody .tdh-wbk-gcard");
  if (card && card.scrollIntoView) card.scrollIntoView({ block: "nearest" });
}

// Câu ví dụ có pinyin từng chữ; trước khi trả lời thì chữ của từ cần điền (cả pinyin) thay bằng ô trống.
function wbkClozeSentHtml(w, done) {
  const at = w.exZh.indexOf(w.hz);
  const len = Array.from(w.hz).length;
  const from = Array.from(w.exZh.slice(0, at)).length;
  const ruby = typeof renderRubyHanzi === "function" ? renderRubyHanzi(w.exZh, w.exPy, { clickable: false }) : "";
  if (!ruby) {
    return done ? escapeHtml(w.exZh)
      : `${escapeHtml(w.exZh.slice(0, at))}<span class="tdh-wbk-gblank">？</span>${escapeHtml(w.exZh.slice(at + w.hz.length))}`;
  }
  const box = document.createElement("div");
  box.innerHTML = ruby;
  const parts = Array.from(box.children);
  if (done) {
    parts.slice(from, from + len).forEach((el) => el.classList.add("is-target"));
    return box.innerHTML;
  }
  const blank = document.createElement("span");
  blank.className = "tdh-rb tdh-wbk-gblank-rb";
  blank.innerHTML = `<span class="tdh-py" aria-hidden="true">&nbsp;</span><span class="tdh-wbk-gblank">？</span>`;
  if (parts[from]) box.insertBefore(blank, parts[from]);
  parts.slice(from, from + len).forEach((el) => el.remove());
  return box.innerHTML;
}

function wbkGameNext() {
  const g = wbk.game;
  const q = g && g.qs[g.idx];
  if (!q || q.picked < 0) return;
  g.tick += 1;
  g.idx += 1;
  if (g.idx >= g.qs.length) return wbkGameOver();
  wbkRender();
  wbkAutoSpeakQ();
}

function wbkMatchTap(side, hz) {
  const g = wbk.game;
  if (!g || g.kind !== "match" || g.lock) return;
  const set = side === "L" ? g.mL : g.mR;
  if (set.has(hz)) return;
  if (!g.sel || g.sel.side === side) {
    g.sel = { side, hz };
    if (side === "L") speak(hz);
    return wbkRender();
  }
  const lHz = side === "L" ? hz : g.sel.hz;
  const rHz = side === "R" ? hz : g.sel.hz;
  const ws = g.rounds[g.round];
  const lw = ws.find((w) => w.hz === lHz);
  const rw = ws.find((w) => w.hz === rHz);
  // Hai từ cùng nghĩa ngắn thì ghép chéo vẫn tính đúng.
  if (lw && rw && (lHz === rHz || wbkShortVi(lw.vi) === wbkShortVi(rw.vi))) {
    g.mL.add(lHz);
    g.mR.add(rHz);
    g.answered += 1;
    wbkGameHit();
    g.sel = null;
    speak(lHz);
    if (g.mL.size >= ws.length) {
      g.lock = true;
      wbkRender();
      setTimeout(() => {
        if (wbk.game !== g || wbk.screen !== "game") return;
        if (g.round + 1 < g.rounds.length) { wbkMatchRound(g, g.round + 1); wbkRender(); }
        else wbkGameOver();
      }, 650);
      return;
    }
    return wbkRender();
  }
  g.combo = 0;
  g.wrong += 1;
  wbkGameMiss(ws.find((w) => w.hz === g.sel.hz));
  g.bad = [`L:${lHz}`, `R:${rHz}`];
  g.sel = null;
  g.lock = true;
  wbkRender();
  setTimeout(() => {
    if (wbk.game !== g || wbk.screen !== "game") return;
    g.bad = null;
    g.lock = false;
    wbkRender();
  }, 600);
}

function wbkGameOver() {
  const g = wbk.game;
  wbkStopTimer();
  g.t1 = Date.now();
  if (g.kind === "match") {
    const sec = Math.round((g.t1 - g.t0) / 1000);
    g.bonus = Math.max(0, g.words.length * 5 - sec);
    g.score += g.bonus;
  }
  const prefs = wbkLoadPrefs();
  g.xpGain = wbkGrantXp(g.answered, prefs);
  const prev = Number(prefs.best[g.kind]) || 0;
  if (g.score > prev) { prefs.best[g.kind] = g.score; g.isRecord = prev > 0; }
  g.prevBest = prev;
  wbkSavePrefs(prefs);
  wbk.screen = "gameover";
  wbkRender();
  if (typeof renderHomeWordBankCard === "function") renderHomeWordBankCard();
}

function wbkLeaveGame(silent) {
  wbkStopTimer();
  const back = wbk.gameSrc ? wbk.gameSrc.back : "home";
  wbk.screen = back === "deck" && wbkData(wbk.level) ? "deck" : back === "done" && wbk.session ? "done" : "home";
  if (wbk.game) wbk.game.tick += 1;
  if (!silent) wbkRender();
}

function wbkGameHeadHtml(g) {
  const m = WBK_GAMES[g.kind];
  const isMatch = g.kind === "match";
  const pos = isMatch ? `Vòng ${g.round + 1}/${g.rounds.length}` : `Câu ${Math.min(g.idx + 1, g.qs.length)}/${g.qs.length}`;
  const pct = isMatch ? Math.round(((g.round + g.mL.size / g.rounds[g.round].length) / g.rounds.length) * 100) : Math.round((g.idx / g.qs.length) * 100);
  return `
    <div class="tdh-wbk-studyhead">
      <button type="button" class="btn-pill" data-wbk-game-quit>← Dừng</button>
      <span>${m.ico} ${m.name} · ${pos}</span>
      <span class="tdh-wbk-gscore"><b>${g.score}</b> điểm${g.combo >= 2 ? ` <em class="tdh-wbk-combo">🔥 x${Math.min(g.combo, 5)}</em>` : ""}${isMatch ? ` · ⏱ <span id="wbkGameTime">${wbkFmtTime(Date.now() - g.t0)}</span>` : ""}</span>
    </div>
    <div class="tdh-wbk-bar"><i style="width:${pct}%"></i></div>`;
}

function wbkWordInfoHtml(w) {
  const hv = wbkHvLabel(w.hz);
  return `<div class="tdh-wbk-ginfo"><b class="zh">${escapeHtml(w.hz)}</b> <span>${escapeHtml(w.py)}</span>${hv ? ` <span class="tdh-wbk-card-hv">${escapeHtml(hv)}</span>` : ""} <span>— ${escapeHtml(w.vi)}</span></div>`;
}

function wbkQuizHtml(g) {
  const q = g.qs[g.idx];
  const w = q.w;
  const done = q.picked >= 0;
  const ok = done && q.picked === q.answer;
  let prompt;
  if (q.kind === "hz2vi") prompt = `<div class="tdh-wbk-card-hz zh">${escapeHtml(w.hz)}</div>${done ? "" : `<p class="tdh-wbk-gask">Từ này nghĩa là gì?</p>`}`;
  else if (q.kind === "vi2hz") prompt = `<div class="tdh-wbk-gvi">${escapeHtml(wbkShortVi(w.vi))}</div>${done ? "" : `<p class="tdh-wbk-gask">Chọn chữ Hán đúng</p>`}`;
  else if (q.kind === "audio") prompt = `<button type="button" class="tdh-wbk-gaudio" data-wbk-say="${escapeHtml(w.hz)}" aria-label="Nghe lại">🔊</button>${done ? "" : `<p class="tdh-wbk-gask">Nghe và chọn từ đúng (bấm loa để nghe lại)</p>`}`;
  else {
    const pyOn = wbk.clozePy !== false;
    prompt = `
      <button type="button" class="btn-pill tdh-wbk-mini tdh-wbk-pytoggle${pyOn ? " is-on" : ""}" data-wbk-cloze-py aria-pressed="${pyOn}">拼 Pinyin: ${pyOn ? "Bật" : "Tắt"}</button>
      <div class="tdh-wbk-gsent zh${pyOn ? "" : " no-py"}">${wbkClozeSentHtml(w, done)}</div>
      <p class="tdh-wbk-gask">${escapeHtml(w.exVi)}</p>
      ${done ? `<button type="button" class="btn-pill tdh-wbk-mini" data-wbk-say="${escapeHtml(w.exZh)}">🔊 Nghe câu</button>` : ""}`;
  }
  const opts = q.opts.map((o, i) => {
    let cls = "";
    if (done && i === q.answer) cls = " is-right";
    else if (done && i === q.picked) cls = " is-wrong";
    const label = q.field === "vi" ? escapeHtml(wbkShortVi(o.vi)) : `<span class="zh">${escapeHtml(o.hz)}</span>`;
    return `<button type="button" class="tdh-wbk-opt${q.field === "hz" ? " is-zh" : ""}${cls}" data-wbk-pick="${i}" ${done ? "disabled" : ""}><kbd>${i + 1}</kbd>${label}</button>`;
  }).join("");
  // Đáp án + giải thích nằm ngay trong khung câu hỏi (luôn ở đầu màn), không bị khuất dưới các nút đáp án.
  const fb = done ? `
    <div class="tdh-wbk-gfb ${ok ? "is-ok" : "is-bad"}" role="status">
      <strong>${ok ? `✓ Chính xác! +${q.pts}` : "✗ Chưa đúng — nhớ từ này nhé:"}</strong>
      ${wbkWordInfoHtml(w)}
      <button type="button" class="btn-pill tdh-cta" data-wbk-gnext>${g.idx + 1 < g.qs.length ? "Câu tiếp ›" : "Xem kết quả ›"} <kbd>Enter</kbd></button>
    </div>` : "";
  return `
    ${wbkGameHeadHtml(g)}
    <div class="tdh-wbk-gcard${done ? " is-answered" : ""}">${prompt}${fb}</div>
    <div class="tdh-wbk-opts">${opts}</div>`;
}

function wbkMatchHtml(g) {
  const tile = (side, w) => {
    const key = `${side}:${w.hz}`;
    const done = (side === "L" ? g.mL : g.mR).has(w.hz);
    const sel = g.sel && g.sel.side === side && g.sel.hz === w.hz;
    const bad = g.bad && g.bad.includes(key);
    const cls = done ? " is-done" : bad ? " is-bad" : sel ? " is-sel" : "";
    const label = side === "L" ? `<span class="zh">${escapeHtml(w.hz)}</span>` : escapeHtml(wbkShortVi(w.vi));
    return `<button type="button" class="tdh-wbk-tile${side === "L" ? " is-zh" : ""}${cls}" data-wbk-tile="${side}" data-wbk-tile-hz="${escapeHtml(w.hz)}" ${done ? "disabled" : ""}>${label}</button>`;
  };
  return `
    ${wbkGameHeadHtml(g)}
    <p class="tdh-wbk-gask">Bấm một chữ Hán rồi bấm nghĩa của nó (hoặc ngược lại).</p>
    <div class="tdh-wbk-match">
      <div class="tdh-wbk-match-col">${g.left.map((w) => tile("L", w)).join("")}</div>
      <div class="tdh-wbk-match-col">${g.right_.map((w) => tile("R", w)).join("")}</div>
    </div>`;
}

function wbkGameHtml() {
  const g = wbk.game;
  return g.kind === "match" ? wbkMatchHtml(g) : wbkQuizHtml(g);
}

function wbkGameOverHtml() {
  const g = wbk.game;
  const m = WBK_GAMES[g.kind];
  const missed = Object.values(g.missed);
  const back = wbk.gameSrc && wbk.gameSrc.back;
  const backLabel = back === "deck" ? "← Về gói từ" : back === "done" && wbk.session ? "← Về kết quả học thẻ" : "← Về kho từ";
  const others = Object.keys(WBK_GAMES).filter((k) => k !== g.kind).map((k) =>
    `<button type="button" class="btn-pill" data-wbk-game="${k}" data-wbk-game-src="again">${WBK_GAMES[k].ico} ${WBK_GAMES[k].name}</button>`).join("");
  return `
    <div class="tdh-wbk-done">
      <div class="tdh-wbk-done-seal zh" aria-hidden="true">${missed.length ? "练" : "赢"}</div>
      <h3>${m.ico} ${m.name}: ${g.score} điểm${g.isRecord ? " · 🏆 Kỷ lục mới!" : g.prevBest ? ` <small class="tdh-wbk-gbest">(kỷ lục ${Math.max(g.prevBest, g.score)})</small>` : ""}</h3>
      <p>Đúng <b>${g.right}</b> · Sai <b>${g.wrong}</b> · Combo dài nhất <b>${g.best}</b> · ⏱ ${wbkFmtTime(g.t1 - g.t0)}${g.bonus ? ` · thưởng tốc độ <b>+${g.bonus}</b>` : ""}${g.xpGain ? ` · <b>+${g.xpGain} XP</b>` : ""}</p>
      ${missed.length ? `
        <div class="tdh-wbk-missed">
          <p>Từ bạn còn nhầm — đã đưa vào lịch ôn ngày mai:</p>
          <ul>${missed.map((w) => `<li><button type="button" class="tdh-wbk-hz zh" data-wbk-say="${escapeHtml(w.hz)}" title="Nghe đọc">${escapeHtml(w.hz)}</button><span>${escapeHtml(w.py)}</span><span>${escapeHtml(w.vi)}</span></li>`).join("")}</ul>
        </div>` : `<p class="tdh-wbk-done-sub">Không nhầm từ nào. Tuyệt vời! 🎉</p>`}
      <div class="tdh-wbk-deckacts">
        <button type="button" class="btn-pill tdh-cta" data-wbk-game="${g.kind}" data-wbk-game-src="again">🔁 Chơi lại</button>
        ${others}
        <button type="button" class="btn-pill" data-wbk-game-back>${backLabel}</button>
      </div>
    </div>`;
}

// Thẻ showcase ở Trang chủ (#tdhWordBankHost, trong mục #tdhOutsideSec). Không dùng .tdh-cta (Trang chủ chỉ có 1 nút chính). Chỉ đọc state.
function renderHomeWordBankCard() {
  const host = document.getElementById("tdhWordBankHost");
  if (!host || !state) return;
  const enrolled = wbkEnrolledCount();
  const due = wbkDueKeys().length;
  const fallbackCounts = { 1: 446, 2: 790, 3: 986, 4: 987 };
  const statusPill = due
    ? `<span class="tdh-wbk-sc-status is-due">${due} từ đến hạn hôm nay</span>`
    : enrolled
      ? `<span class="tdh-wbk-sc-status is-on">Đang ôn ${enrolled} từ</span>`
      : `<span class="tdh-wbk-sc-status">Gói 20 từ · 12 chủ đề · 3 mini-game</span>`;
  const desc = enrolled
    ? `Bạn đang ôn <b>${enrolled} từ</b>${due ? ` · <b>${due} từ đến hạn hôm nay</b>` : " · hôm nay không có từ đến hạn"}. Đủ từ vựng thi HSK 1–4 kể cả ngoài giáo trình, có câu ví dụ và 3 mini-game.`
    : "Đủ toàn bộ từ vựng thi HSK 1–4, gồm cả những từ giáo trình không dạy. Chia gói 20 từ dễ học, lọc theo chủ đề, thẻ lật SRS và 3 mini-game.";
  const lvlTiles = WBK_LEVELS.map((L) => {
    const rows = wbkData(L);
    const cnt = rows ? rows.length : fallbackCounts[L];
    return `<button type="button" class="tdh-wbk-lvl-tile" data-open-wordbank="${L}"><b>HSK ${L}</b><span>${cnt} từ</span></button>`;
  }).join("");
  const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  host.innerHTML = `
    <div class="tdh-wbk-showcase">
      <div class="tdh-wbk-sc-head">
        <span class="tdh-wbk-sc-badge"><span class="zh" aria-hidden="true">词</span>Kho từ HSK 3.0 · 3.209 từ</span>
        ${statusPill}
      </div>
      <h3 class="tdh-wbk-sc-title">Kho từ HSK 3.0 trọn bộ</h3>
      <p class="tdh-wbk-sc-desc">${desc}</p>
      <div class="tdh-wbk-lvl-pills">${lvlTiles}</div>
      <div class="tdh-wbk-sc-foot">
        <div class="tdh-wbk-sc-perks">
          <span>Thẻ lật SRS</span>
          <span>12 chủ đề</span>
          <span>Đoán nhanh · Ghép cặp · Điền câu</span>
        </div>
        <button type="button" class="tdh-wbk-open-btn" data-open-wordbank><span>${due ? `Mở Kho từ (${due} đến hạn)` : "Mở Kho từ"}</span>${arrow}</button>
      </div>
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
  const gameBtn = e.target.closest("[data-wbk-game]");
  if (gameBtn) {
    if (!gameBtn.disabled) wbkStartGame(gameBtn.dataset.wbkGame, wbkGameSource(gameBtn.dataset.wbkGameSrc));
    return true;
  }
  const pick = e.target.closest("[data-wbk-pick]");
  if (pick) {
    wbkGamePick(Number(pick.dataset.wbkPick));
    return true;
  }
  if (e.target.closest("[data-wbk-gnext]")) {
    wbkGameNext();
    return true;
  }
  const tile = e.target.closest("[data-wbk-tile]");
  if (tile) {
    if (!tile.disabled) wbkMatchTap(tile.dataset.wbkTile, tile.dataset.wbkTileHz);
    return true;
  }
  if (e.target.closest("[data-wbk-game-quit]")) {
    if (wbk.game && wbk.game.answered >= WBK_GAME_MIN) wbkGameOver();
    else wbkLeaveGame();
    return true;
  }
  if (e.target.closest("[data-wbk-game-back]")) {
    wbkLeaveGame();
    return true;
  }
  if (e.target.closest("[data-wbk-prev]")) {
    wbkStudyStep(-1);
    return true;
  }
  if (e.target.closest("[data-wbk-fwd]")) {
    wbkStudyStep(1);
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
  // Chạm mặt sau thẻ (không trúng nút) là úp lại.
  if (wbk.screen === "study" && wbk.session && wbk.session.flipped && e.target.closest(".tdh-wbk-card") && !e.target.closest("button, a")) {
    wbk.session.flipped = false;
    wbkRender();
    return true;
  }
  if (e.target.closest("[data-wbk-cloze-py]")) {
    wbk.clozePy = wbk.clozePy === false;
    const prefs = wbkLoadPrefs();
    prefs.clozePy = wbk.clozePy;
    wbkSavePrefs(prefs);
    wbkRender();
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
  wbk = { level: wbkLoadPrefs().level, screen: "home", deckIdx: 0, filter: "all", topic: "", query: "", session: null, runId: 0, game: null, gameSrc: null, timer: null };
  wbk.clozePy = wbkLoadPrefs().clozePy;
  // Phím trong phiên học thẻ: Cách/Enter lật, 1–3 chấm. Bắt ở pha capture để phím cũ của thẻ nhớ không chạy.
  document.addEventListener("keydown", (ev) => {
    if (!wbkIsOpen()) return;
    if (ev.key === "Escape") {
      closeWordBankModal();
      return;
    }
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (wbk.screen === "game" && wbk.game) {
      const q = wbk.game.kind !== "match" ? wbk.game.qs[wbk.game.idx] : null;
      if (!q) return;
      if (/^[1-4]$/.test(ev.key) && q.picked < 0) {
        ev.preventDefault();
        ev.stopPropagation();
        wbkGamePick(Number(ev.key) - 1);
      } else if ((ev.key === "Enter" || ev.key === " " || ev.key === "ArrowRight") && q.picked >= 0) {
        ev.preventDefault();
        ev.stopPropagation();
        wbkGameNext();
      }
      return;
    }
    if (wbk.screen !== "study" || !wbk.session) return;
    const cur = wbk.session.cards[wbk.session.idx];
    if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      ev.stopPropagation();
      wbkStudyStep(-1);
    } else if ((ev.key === "ArrowRight" || ev.key === "Enter") && cur && cur.outcome) {
      ev.preventDefault();
      ev.stopPropagation();
      wbkStudyStep(1);
    } else if ((ev.key === " " || ev.key === "Enter") && !wbk.session.flipped) {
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
