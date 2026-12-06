/* ===== js/shortcuts.js — Phím tắt desktop + bảng phím tắt (phiếu 028) =====
   Claude viết ngày 06/12/2026 (listener keydown trong js/main.js là vùng nhạy cảm, xem AGENTS.md 7.2).
   Phím mới: ? bảng phím tắt · P bật/tắt Pinyin toàn bài. Space lật thẻ · ←/→ thẻ trước/sau · 1–4 chọn đáp án đã có sẵn trong chuỗi keydown cũ (js/main.js);
   tệp này thêm chốt "có cửa sổ đang mở thì các phím đó không tác động lên trang phía sau".
   Chỉ có tác dụng khi: không giữ Ctrl/Alt/Meta, không đang gõ (input/textarea/select/contenteditable), không có cửa sổ nào đang mở
   (trừ chính bảng phím tắt). Phím chỉ BẤM HỘ nút đang hiện trên màn hình, không đổi state trực tiếp (nên XP/SRS/tiến độ đi đúng đường cũ).
   Dùng tên của tệp khác: escapeHtml. Cấp ngoài chỉ khai báo. Thêm phím mới: thêm dòng vào SHORTCUT_LIST (hiện trong bảng)
   và một nhánh trong handleShortcutKeydown (trả về true khi đã xử lý). */
const SHORTCUT_LIST = [
  ["?", "Mở bảng phím tắt này"],
  ["Space", "Lật thẻ nhớ (tab Từ vựng, chế độ Thẻ nhớ)"],
  ["← / →", "Thẻ trước / thẻ sau"],
  ["1 – 4", "Chọn đáp án (Trắc nghiệm)"],
  ["P", "Bật / tắt Pinyin toàn bài"],
  ["Ctrl + K", "Tìm bài & tra từ"],
  ["Esc", "Đóng cửa sổ đang mở"],
];

/* ===== Hướng dẫn lần đầu 4 bước (phiếu 028) — lưu riêng ở localStorage["tdh_tour_v1"], KHÔNG ghi vào state ===== */
const TOUR_STORE_KEY = "tdh_tour_v1";
const TOUR_STEPS = [
  {
    seal: "测",
    kicker: "Bước 1 / 4 · Chọn trình độ",
    title: "Biết ngay mình nên học từ bài nào",
    body: "Nếu từng học qua tiếng Trung, bạn làm bài Test trình độ 3 phút (12–15 câu) để nhảy thẳng vào đúng bài. Mới tinh thì bắt đầu luôn từ HSK 1 · Bài 01.",
    ctaLabel: "Làm Test trình độ 3 phút →",
    go: "placement",
  },
  {
    seal: "标",
    kicker: "Bước 2 / 4 · Đặt mục tiêu",
    title: "Chọn HSK mục tiêu, ngày thi và số phút mỗi ngày",
    body: "Đặt lịch 10–45 phút mỗi ngày và ngày thi (nếu có) để Trang chủ hiện vòng tiến độ XP và nhịp số bài cần học mỗi ngày.",
    ctaLabel: "Mở thẻ Đặt mục tiêu →",
    go: "goal",
  },
  {
    seal: "学",
    kicker: "Bước 3 / 4 · Mở bài đầu tiên",
    title: "Một bài học gồm 5 tab gọn gàng",
    body: "Mỗi bài đi theo thứ tự tự nhiên: Bài khóa (có đọc mẫu & Memo) → Từ vựng (6 chế độ) → Ngữ pháp truyện tranh → Bài tập → Kỹ năng.",
    ctaLabel: "Mở HSK 1 · Bài 01 →",
    go: "lesson",
  },
  {
    seal: "字",
    kicker: "Bước 4 / 4 · Tra nhanh chữ Hán",
    title: "Chạm vào bất kỳ chữ Hán nào để xem nét viết & họ chữ",
    body: "Trong bài khóa, truyện tranh hay hộp đọc, bấm một chữ Hán để mở thứ tự nét viết động, âm Hán-Việt và bản đồ “Học 1 biết 5”. Thử bấm một chữ bên dưới:",
    ctaLabel: "Thử tra chữ 好 →",
    go: "char",
    sampleChars: ["你", "好", "学"],
  },
];

function tourLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(TOUR_STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return {
        done: Boolean(raw.done),
        skipped: Boolean(raw.skipped),
        step: Math.max(0, Math.min(TOUR_STEPS.length - 1, Number(raw.step) || 0)),
      };
    }
  } catch (e) {}
  return { done: false, skipped: false, step: 0 };
}

function tourSavePrefs(prefs) {
  try { localStorage.setItem(TOUR_STORE_KEY, JSON.stringify(prefs)); } catch (e) {}
}

function tourIsHidden() {
  const p = tourLoadPrefs();
  return p.done || p.skipped;
}

function ensureTourModalEl() {
  let m = document.getElementById("tdhTourModal");
  if (m) return m;
  m = document.createElement("div");
  m.id = "tdhTourModal";
  m.className = "modal-backdrop hidden";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-labelledby", "lblTourTitle");
  m.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <strong id="lblTourTitle">Hướng dẫn nhanh (4 bước)</strong>
        <button type="button" class="btn-pill" id="btnCloseTour">✕ Đóng</button>
      </div>
      <div class="modal-body" id="tdhTourModalBody"></div>
    </div>`;
  document.body.appendChild(m);
  return m;
}

function isTourModalOpen() {
  const m = document.getElementById("tdhTourModal");
  return !!m && !m.classList.contains("hidden");
}

function closeTourModal() {
  const m = document.getElementById("tdhTourModal");
  if (m) m.classList.add("hidden");
}

function renderTourModal() {
  ensureTourModalEl();
  const body = document.getElementById("tdhTourModalBody");
  if (!body) return;
  const p = tourLoadPrefs();
  const idx = p.step;
  const st = TOUR_STEPS[idx] || TOUR_STEPS[0];
  const dots = TOUR_STEPS.map((_, i) => `
    <button type="button" class="tdh-tour-dot${i === idx ? " is-active" : (i < idx ? " is-done" : "")}" data-tour-step="${i}" aria-label="Bước ${i + 1}">${i + 1}</button>`).join("");
  const charsHtml = Array.isArray(st.sampleChars)
    ? `<div class="tdh-tour-chars">${st.sampleChars.map((ch) => `<button type="button" class="tdh-tour-char-btn zh" data-inspect-char="${escapeHtml(ch)}" title="Bấm để tra chữ ${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join("")}</div>`
    : "";
  const isLast = idx >= TOUR_STEPS.length - 1;
  body.innerHTML = `
    <div class="tdh-tour-modal">
      <div class="tdh-tour-dots" role="tablist" aria-label="4 bước làm quen">${dots}</div>
      <div class="tdh-tour-card">
        <div class="tdh-tour-card-head">
          <span class="tdh-seal sm">${escapeHtml(st.seal)}</span>
          <div>
            <div class="tdh-tour-kicker">${escapeHtml(st.kicker)}</div>
            <h3 class="tdh-tour-title">${escapeHtml(st.title)}</h3>
          </div>
        </div>
        <p class="tdh-tour-body">${escapeHtml(st.body)}</p>
        ${charsHtml}
        <div class="tdh-tour-action">
          <button type="button" class="tdh-cta" data-tour-go="${escapeHtml(st.go)}">${escapeHtml(st.ctaLabel)}</button>
        </div>
      </div>
      <div class="tdh-tour-foot">
        <button type="button" class="tdh-mini-link" data-tour-act="skip">Bỏ qua hướng dẫn</button>
        <div class="tdh-tour-nav">
          <button type="button" class="btn-pill" data-tour-act="prev" ${idx <= 0 ? "disabled" : ""}>← Trước</button>
          ${isLast
            ? `<button type="button" class="btn-pill primary" data-tour-act="finish">Hoàn tất ✓</button>`
            : `<button type="button" class="btn-pill primary" data-tour-act="next">Tiếp →</button>`}
        </div>
      </div>
    </div>`;
}

function openTourModal(stepIdx) {
  const p = tourLoadPrefs();
  if (typeof stepIdx === "number" && stepIdx >= 0 && stepIdx < TOUR_STEPS.length) p.step = stepIdx;
  tourSavePrefs(p);
  closeShortcutHelp();
  const m = ensureTourModalEl();
  renderTourModal();
  m.classList.remove("hidden");
}

// Dải gợi ý 4 bước trên Trang chủ cho người mới tinh (tạo #tdhTourHost lười; KHÔNG dùng .tdh-cta).
function renderHomeTourBanner() {
  const wrap = document.querySelector("#viewHome .tdh-continue-wrap");
  if (!wrap) return;
  let host = document.getElementById("tdhTourHost");
  if (!host) {
    host = document.createElement("div");
    host.id = "tdhTourHost";
    host.className = "tdh-srs-home-host";
    wrap.appendChild(host);
  }
  const hasHistory = typeof tdhHomeTarget === "function" ? tdhHomeTarget().hasHistory : false;
  if (hasHistory || tourIsHidden()) {
    host.innerHTML = "";
    return;
  }
  host.innerHTML = `
    <div class="tdh-tour-banner" role="region" aria-label="Hướng dẫn làm quen 4 bước">
      <div class="tdh-tour-banner-head">
        <span class="tdh-tour-badge"><span class="zh">新</span> Hướng dẫn lần đầu</span>
        <button type="button" class="tdh-tour-skip" data-tour-act="skip" title="Ẩn hướng dẫn này">Bỏ qua</button>
      </div>
      <div class="tdh-tour-banner-title">4 bước làm quen web trong 2 phút</div>
      <div class="tdh-tour-pills">
        <span>1. Chọn trình độ</span>
        <span>2. Đặt mục tiêu</span>
        <span>3. Mở bài đầu</span>
        <span>4. Tra chữ Hán</span>
      </div>
      <button type="button" class="tdh-tour-start-btn" data-tour-act="open">Bắt đầu hướng dẫn →</button>
    </div>`;
}

function shortcutIsTyping(e) {
  const t = e.target;
  if (!t || !t.tagName) return false;
  const tag = t.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable === true;
}

function isShortcutHelpOpen() {
  const m = document.getElementById("shortcutModal");
  return !!m && !m.classList.contains("hidden");
}

function closeShortcutHelp() {
  const m = document.getElementById("shortcutModal");
  if (m) m.classList.add("hidden");
}

function openShortcutHelp() {
  const m = document.getElementById("shortcutModal");
  const body = document.getElementById("shortcutModalBody");
  if (!m || !body) return;
  body.innerHTML = `<div class="tdh-kbd-list">${SHORTCUT_LIST.map(([k, d]) => `
      <div class="tdh-kbd-row"><span class="tdh-kbd-keys">${k.split(" ").map((p) => (p === "+" || p === "/" || p === "–") ? `<span class="tdh-kbd-sep">${escapeHtml(p)}</span>` : `<kbd class="tdh-kbd">${escapeHtml(p)}</kbd>`).join("")}</span><span class="tdh-kbd-desc">${escapeHtml(d)}</span></div>`).join("")}</div>
    <p class="tdh-kbd-note">Phím tắt chỉ chạy khi bạn không đang gõ chữ và không có cửa sổ khác đang mở.</p>
    <div class="tdh-kbd-tour-row"><button type="button" class="tdh-mini-link" data-tour-act="open">Xem lại hướng dẫn người mới (4 bước) →</button></div>`;
  m.classList.remove("hidden");
}

// Có cửa sổ nào (ngoài bảng phím tắt) đang mở không?
function shortcutOtherModalOpen() {
  return Array.from(document.querySelectorAll(".modal-backdrop:not(.hidden)")).some((el) => el.id !== "shortcutModal");
}

// Phím mà chuỗi xử lý cũ trong js/main.js (Space/←/→/↑/↓ thẻ nhớ, 1–4 trắc nghiệm, A/D/X/Z, R/P/V của Shadowing) dùng.
// Chuỗi cũ không biết có cửa sổ đang mở, nên khi có cửa sổ mở ta "nuốt" các phím này (không preventDefault, trình duyệt vẫn làm việc mặc định).
const SHORTCUT_LEGACY_KEYS = new Set([" ", "arrowleft", "arrowright", "arrowup", "arrowdown", "1", "2", "3", "4", "a", "d", "x", "z", "r", "p", "v"]);

// Bấm hộ một nút nếu có, đang hiện và chưa bị disabled. Trả về true nếu đã bấm.
function shortcutClick(selector) {
  const el = document.querySelector(selector);
  if (!el || el.disabled || el.offsetParent === null) return false;
  el.click();
  return true;
}

// Gọi từ listener keydown trong initMain() (js/main.js), sau các handler modal. Trả về true khi đã xử lý (hoặc cố ý nuốt) phím.
// Space/←/→/1–4 trên thẻ nhớ và trắc nghiệm đã có sẵn trong chuỗi keydown cũ ở js/main.js: ở đây chỉ chặn chúng khi có cửa sổ mở.
function handleShortcutKeydown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (shortcutIsTyping(e)) return false;
  if (isTourModalOpen()) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeTourModal();
      return true;
    }
    return SHORTCUT_LEGACY_KEYS.has(String(e.key).toLowerCase());
  }
  if (isShortcutHelpOpen()) {
    if (e.key === "?" || e.key === "Escape") {
      e.preventDefault();
      closeShortcutHelp();
      return true;
    }
    return SHORTCUT_LEGACY_KEYS.has(String(e.key).toLowerCase());
  }
  if (shortcutOtherModalOpen()) return SHORTCUT_LEGACY_KEYS.has(String(e.key).toLowerCase());
  if (e.repeat) return false;
  if (e.key === "?") {
    e.preventDefault();
    openShortcutHelp();
    return true;
  }
  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
  const onControl = tag === "button" || tag === "a" || tag === "summary";
  // P: Pinyin toàn bài (chỉ khi nút đang hiện; ở Shadowing nút này ẩn nên phím P cũ của Shadowing vẫn chạy).
  if ((e.key === "p" || e.key === "P") && !onControl) {
    if (shortcutClick("#btnGlobalPinyin")) { e.preventDefault(); return true; }
  }
  return false;
}

// Click: nút đóng bảng phím tắt & Hướng dẫn lần đầu 4 bước (phiếu 028). Trả về true khi đã xử lý (xem quy tắc ở AGENTS.md mục 2b).
function handleShortcutClick(e) {
  if (e.target.id === "btnCloseShortcuts" || e.target.id === "shortcutModal") {
    closeShortcutHelp();
    return true;
  }
  if (e.target.id === "btnCloseTour" || e.target.id === "tdhTourModal") {
    closeTourModal();
    return true;
  }
  const tourAct = e.target.closest("[data-tour-act]");
  if (tourAct) {
    const act = tourAct.dataset.tourAct;
    if (act === "open") {
      openTourModal();
    } else if (act === "skip") {
      const p = tourLoadPrefs();
      p.skipped = true;
      tourSavePrefs(p);
      closeTourModal();
      renderHomeTourBanner();
    } else if (act === "prev") {
      const p = tourLoadPrefs();
      p.step = Math.max(0, p.step - 1);
      tourSavePrefs(p);
      renderTourModal();
    } else if (act === "next") {
      const p = tourLoadPrefs();
      p.step = Math.min(TOUR_STEPS.length - 1, p.step + 1);
      tourSavePrefs(p);
      renderTourModal();
    } else if (act === "finish") {
      const p = tourLoadPrefs();
      p.done = true;
      tourSavePrefs(p);
      closeTourModal();
      renderHomeTourBanner();
    }
    return true;
  }
  const stepBtn = e.target.closest("[data-tour-step]");
  if (stepBtn && e.target.closest("#tdhTourModal")) {
    const p = tourLoadPrefs();
    p.step = Math.max(0, Math.min(TOUR_STEPS.length - 1, Number(stepBtn.dataset.tourStep) || 0));
    tourSavePrefs(p);
    renderTourModal();
    return true;
  }
  const goBtn = e.target.closest("[data-tour-go]");
  if (goBtn) {
    const go = goBtn.dataset.tourGo;
    const p = tourLoadPrefs();
    if (go === "char") p.done = true;
    else p.step = Math.min(TOUR_STEPS.length - 1, p.step + 1);
    tourSavePrefs(p);
    closeTourModal();
    renderHomeTourBanner();
    if (go === "placement" && typeof openPlacementModal === "function") {
      openPlacementModal();
    } else if (go === "goal") {
      const editBtn = document.querySelector("[data-goal-edit]");
      if (editBtn) editBtn.click();
      else if (typeof renderSettingsModal === "function") {
        renderSettingsModal();
        document.getElementById("settingsModal")?.classList.remove("hidden");
      }
    } else if (go === "lesson" && typeof selectBook === "function") {
      selectBook("hsk1", 1, "lesson");
    } else if (go === "char" && typeof openCharModal === "function") {
      openCharModal("好");
    }
    return true;
  }
  return false;
}
