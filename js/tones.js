/* ===== js/tones.js — Phòng luyện thanh điệu (phiếu 024) =====
   KHUNG do Claude nối dây ngày 06/12/2026; phần ruột (3 bài luyện, chấm, XP, giao diện) do Antigravity điền.
   Tệp này chứa: trạng thái toneLab, mở/đóng cửa sổ #toneLabModal, nạp lười data/tone_drills.js (window.TONE_DRILLS),
   handleToneLabClick (cuối danh sách click trong js/main.js), initTones (gọi trong initHoanguApp).
   Dùng tên của tệp khác: loadDataScriptOnce, escapeHtml, speak, pickZhVoice, addXp, ico, shuffleArr (js/core.js, js/lesson.js).
   Nối dây ĐÃ XONG, KHÔNG cần sửa: index.html (modal #toneLabModal, nút [data-open-tonelab] trong #toolsModal, thẻ <script>),
   js/main.js (handleToneLabClick, initTones, phím Escape), sw.js (APP_SHELL). Khi điền ruột chỉ sửa tệp này + css (tiền tố .tdh-tone-*) + data/tone_drills.js.
   Quy tắc: cấp ngoài chỉ khai báo; XP chỉ qua addXp() (1 XP/câu đúng lần đầu, tối đa 20/buổi); không ghi vào state mới. */
let toneLab = null; // gán trong initTones()

const TONE_MAX_XP_SESSION = 20;
const TONE_INFO = {
  1: { name: "Thanh 1", contour: "Ngang cao (55)", svg: '<path d="M4 7H28" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', cls: "tone-1" },
  2: { name: "Thanh 2", contour: "Lên cao (35)", svg: '<path d="M5 17L27 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', cls: "tone-2" },
  3: { name: "Thanh 3", contour: "Xuống rồi lên (214)", svg: '<path d="M4 11L15 19L28 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', cls: "tone-3" },
  4: { name: "Thanh 4", contour: "Xuống mạnh (51)", svg: '<path d="M5 6L27 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>', cls: "tone-4" },
  5: { name: "Thanh nhẹ", contour: "Ngắn, nhẹ", svg: '<circle cx="16" cy="12" r="3" fill="currentColor"/>', cls: "tone-5" },
};

function initTones() {
  toneLab = {
    status: "idle", // idle | loading | ready | nodata
    data: null,
    screen: "menu", // menu | play | summary
    mode: "single", // single | pairs | type
    pairFilter: "all", // all | tone3 | light
    queue: [],
    idx: 0,
    origTotal: 0,
    firstTryOk: 0,
    xpEarned: 0,
    answered: null, // { correct, chosen, expected, isSandhiOk, retryQueued }
    inputVal: "",
    confusions: {}, // "expected -> chosen" => count
    missed: [],
    voiceWarn: false,
  };
  const modal = document.getElementById("toneLabModal");
  if (modal) {
    modal.addEventListener("keydown", handleToneLabKeydown);
    modal.addEventListener("input", (e) => {
      if (e.target && e.target.id === "toneTypeInput" && toneLab) {
        toneLab.inputVal = e.target.value;
      }
    });
  }
}

function isToneLabOpen() {
  const m = document.getElementById("toneLabModal");
  return !!m && !m.classList.contains("hidden");
}

function closeToneLabModal() {
  const m = document.getElementById("toneLabModal");
  if (m) m.classList.add("hidden");
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function toneCheckVoiceWarning() {
  if (!("speechSynthesis" in window)) return true;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (Array.isArray(voices) && voices.length > 0 && typeof pickZhVoice === "function" && !pickZhVoice()) {
      return true;
    }
  } catch (e) {
    return true;
  }
  return false;
}

function toneStripMarks(py) {
  const map = {
    ā: "a", á: "a", ǎ: "a", à: "a",
    ē: "e", é: "e", ě: "e", è: "e",
    ī: "i", í: "i", ǐ: "i", ì: "i",
    ō: "o", ó: "o", ǒ: "o", ò: "o",
    ū: "u", ú: "u", ǔ: "u", ù: "u",
    ǖ: "ü", ǘ: "ü", ǚ: "ü", ǜ: "ü",
    Ā: "A", Á: "A", Ǎ: "A", À: "A",
    Ē: "E", É: "E", Ě: "E", È: "E",
    Ī: "I", Í: "I", Ǐ: "I", Ì: "I",
    Ō: "O", Ó: "O", Ǒ: "O", Ò: "O",
    Ū: "U", Ú: "U", Ǔ: "U", Ù: "U",
  };
  return String(py || "").replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]/g, (ch) => map[ch] || ch);
}

function toneShuffle(arr) {
  if (typeof shuffleArr === "function") return shuffleArr(arr);
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toneSpeakCurrent(rate) {
  if (!toneLab || toneLab.screen !== "play") return;
  const q = toneLab.queue[toneLab.idx];
  if (!q || !q.hz) return;
  if ("speechSynthesis" in window && typeof speak === "function") {
    speak(q.hz, rate);
  }
}

function toneFormatPairCode(code) {
  const parts = String(code || "").split("-");
  if (parts.length !== 2) return escapeHtml(code);
  const a = Number(parts[0]), b = Number(parts[1]);
  const ta = TONE_INFO[a] ? TONE_INFO[a].cls : "";
  const tb = TONE_INFO[b] ? TONE_INFO[b].cls : "";
  return `<span class="${ta}">Thanh ${a}</span> + <span class="${tb}">${b === 5 ? "Thanh nhẹ (5)" : `Thanh ${b}`}</span>`;
}

function toneBuildPairDistractors(targetCode, allCodes) {
  const [a, b] = targetCode.split("-").map(Number);
  const candidates = [];
  const push = (c) => {
    if (c && c !== targetCode && allCodes.includes(c) && !candidates.includes(c)) candidates.push(c);
  };
  if (a !== b) push(`${b}-${a}`);
  [1, 2, 3, 4].forEach((x) => { if (x !== a) push(`${x}-${b}`); });
  [1, 2, 3, 4, 5].forEach((y) => { if (y !== b) push(`${a}-${y}`); });
  const rest = toneShuffle(allCodes.filter((c) => c !== targetCode && !candidates.includes(c)));
  const pool = toneShuffle(candidates.slice(0, 6)).concat(rest);
  return toneShuffle([targetCode].concat(pool.slice(0, 3)));
}

function toneStartSession(mode) {
  if (!toneLab || !toneLab.data) return;
  const d = toneLab.data;
  const singleList = Array.isArray(d.single) ? d.single : [];
  const pairsObj = d.pairs && typeof d.pairs === "object" ? d.pairs : {};
  const allCodes = Object.keys(pairsObj);

  let queue = [];
  if (mode === "single") {
    // 12 câu cân bằng 4 thanh (3 câu mỗi thanh 1..4)
    const picks = [];
    [1, 2, 3, 4].forEach((t) => {
      const grp = toneShuffle(singleList.filter((x) => Number(x.tone) === t));
      picks.push(...grp.slice(0, 3));
    });
    queue = toneShuffle(picks).map((item) => ({
      kind: "single",
      hz: item.hz,
      pyMark: item.pyMark,
      py: item.py,
      vi: item.vi,
      expected: String(item.tone),
      options: ["1", "2", "3", "4"],
      isRetry: false,
    }));
  } else if (mode === "pairs") {
    let codes = allCodes.slice();
    if (toneLab.pairFilter === "tone3") codes = codes.filter((c) => c.startsWith("3-") || c.endsWith("-3"));
    else if (toneLab.pairFilter === "light") codes = codes.filter((c) => c.endsWith("-5"));
    if (!codes.length) codes = allCodes.slice();

    const picks = [];
    // Bảo đảm có ít nhất 1 cặp "3-3" (biến điệu) khi chọn Tất cả hoặc Biến điệu 3-3
    if ((toneLab.pairFilter === "all" || toneLab.pairFilter === "tone3") && Array.isArray(pairsObj["3-3"]) && pairsObj["3-3"].length) {
      const it33 = toneShuffle(pairsObj["3-3"])[0];
      picks.push({ code: "3-3", item: it33 });
    }
    const pool = [];
    codes.forEach((c) => {
      const list = Array.isArray(pairsObj[c]) ? pairsObj[c] : [];
      if (!list.length) return;
      const picked = toneShuffle(list)[0];
      if (!picks.some((p) => p.item.hz === picked.hz)) pool.push({ code: c, item: picked });
    });
    const more = [];
    codes.forEach((c) => {
      const list = Array.isArray(pairsObj[c]) ? pairsObj[c] : [];
      list.forEach((it) => {
        if (!picks.some((p) => p.item.hz === it.hz) && !pool.some((p) => p.item.hz === it.hz)) {
          more.push({ code: c, item: it });
        }
      });
    });
    const chosen = picks.concat(toneShuffle(pool)).concat(toneShuffle(more)).slice(0, 12);
    queue = toneShuffle(chosen).map(({ code, item }) => ({
      kind: "pairs",
      hz: item.hz,
      pyMark: item.py,
      vi: item.vi,
      level: item.level || "",
      sandhi: item.sandhi || "",
      expected: code,
      options: toneBuildPairDistractors(code, allCodes),
      isRetry: false,
    }));
  } else {
    // type: 10 từ 2 âm tiết (gõ số thanh, luôn có 1 từ "3-3")
    const picks = [];
    if (Array.isArray(pairsObj["3-3"]) && pairsObj["3-3"].length) {
      picks.push({ code: "3-3", item: toneShuffle(pairsObj["3-3"])[0] });
    }
    const rest = [];
    allCodes.forEach((c) => {
      (pairsObj[c] || []).forEach((it) => {
        if (!picks.some((p) => p.item.hz === it.hz)) rest.push({ code: c, item: it });
      });
    });
    const chosen = picks.concat(toneShuffle(rest)).slice(0, 10);
    queue = toneShuffle(chosen).map(({ code, item }) => ({
      kind: "type",
      hz: item.hz,
      pyMark: item.py,
      pyBase: toneStripMarks(item.py),
      vi: item.vi,
      level: item.level || "",
      sandhi: item.sandhi || "",
      expected: code,
      isRetry: false,
    }));
  }

  toneLab.mode = mode;
  toneLab.screen = "play";
  toneLab.queue = queue;
  toneLab.idx = 0;
  toneLab.origTotal = queue.length;
  toneLab.firstTryOk = 0;
  toneLab.xpEarned = 0;
  toneLab.answered = null;
  toneLab.inputVal = "";
  toneLab.confusions = {};
  toneLab.missed = [];
  toneLab.voiceWarn = toneCheckVoiceWarning();
  renderToneLabModal();
  if (queue.length && "speechSynthesis" in window) {
    setTimeout(() => { if (isToneLabOpen() && toneLab.screen === "play") toneSpeakCurrent(0.95); }, 120);
  }
}

function toneNormalizeTyped(raw) {
  const digits = String(raw || "").replace(/0/g, "5").replace(/[^1-5]/g, "");
  if (digits.length === 2) return `${digits[0]}-${digits[1]}`;
  return "";
}

function toneSubmitAnswer(rawVal) {
  if (!toneLab || toneLab.screen !== "play" || toneLab.answered) return;
  const q = toneLab.queue[toneLab.idx];
  if (!q) return;

  let chosen = "";
  let correct = false;
  let isSandhiOk = false;

  if (q.kind === "type") {
    chosen = toneNormalizeTyped(rawVal);
    if (!chosen) return;
    if (chosen === q.expected) {
      correct = true;
    } else if (q.expected === "3-3" && chosen === "2-3") {
      correct = true;
      isSandhiOk = true;
    }
  } else {
    chosen = String(rawVal || "");
    correct = chosen === q.expected;
  }

  let retryQueued = false;
  if (!q.isRetry) {
    if (correct) {
      toneLab.firstTryOk += 1;
      if (toneLab.xpEarned < TONE_MAX_XP_SESSION && typeof addXp === "function") {
        addXp(1);
        toneLab.xpEarned += 1;
      }
    } else {
      const confKey = `${q.expected} → ${chosen}`;
      toneLab.confusions[confKey] = (toneLab.confusions[confKey] || 0) + 1;
      if (!toneLab.missed.some((m) => m.hz === q.hz && m.expected === q.expected)) {
        toneLab.missed.push({ hz: q.hz, pyMark: q.pyMark, vi: q.vi, expected: q.expected, sandhi: q.sandhi || "" });
      }
      toneLab.queue.push(Object.assign({}, q, { isRetry: true }));
      retryQueued = true;
    }
  }

  toneLab.answered = { correct, chosen, expected: q.expected, isSandhiOk, retryQueued };
  if (typeof playSfx === "function") playSfx(correct ? "ok" : "bad");
  renderToneLabModal();
}

function toneNextQuestion() {
  if (!toneLab || toneLab.screen !== "play") return;
  if (toneLab.idx + 1 >= toneLab.queue.length) {
    toneLab.screen = "summary";
    toneLab.answered = null;
    renderToneLabModal();
    return;
  }
  toneLab.idx += 1;
  toneLab.answered = null;
  toneLab.inputVal = "";
  renderToneLabModal();
  if ("speechSynthesis" in window) {
    setTimeout(() => { if (isToneLabOpen() && toneLab.screen === "play") toneSpeakCurrent(0.95); }, 100);
  }
}

function toneConfusionTip(pairKey) {
  if (/3.*2|2.*3/.test(pairKey)) return "Thanh 2 đi thẳng lên; Thanh 3 xuống đáy cổ rồi mới bật nhẹ lên.";
  if (/1.*4|4.*1/.test(pairKey)) return "Thanh 1 giữ phẳng cao đều; Thanh 4 rơi nhanh dứt khoát từ cao xuống thấp.";
  if (/5/.test(pairKey)) return "Thanh nhẹ (5) đọc rất ngắn, nhẹ và buông hơi, không kéo dài như thanh 1–4.";
  return "Bấm 🐢 Chậm 0.7× để nghe rõ đường cong lên xuống của từng âm tiết.";
}

function renderToneLabModal() {
  const host = document.getElementById("toneLabModalBody");
  if (!host || !toneLab) return;
  if (toneLab.status === "loading") {
    host.innerHTML = `<p class="tdh-tone-note">Đang tải dữ liệu luyện thanh điệu...</p>`;
    return;
  }
  if (toneLab.status === "nodata") {
    host.innerHTML = `<p class="tdh-tone-note">Chưa có dữ liệu luyện thanh điệu (data/tone_drills.js). Hãy thử lại khi có mạng.</p>`;
    return;
  }

  const d = toneLab.data || {};
  const nSingle = Array.isArray(d.single) ? d.single.length : 0;
  const nPairs = d.pairs ? Object.keys(d.pairs).length : 0;
  const voiceWarnHtml = toneLab.voiceWarn
    ? `<div class="tdh-tone-voice-warn" role="status">
        <strong>Máy chưa có giọng đọc tiếng Trung (zh-CN):</strong> bạn vẫn xem được ký hiệu, Pinyin và gõ kiểm tra thanh điệu; để nghe âm thanh, hãy cài gói giọng <i>Chinese (Simplified, China)</i> trong Cài đặt ngôn ngữ của hệ điều hành hoặc mở bằng Chrome/Edge có TTS.
      </div>`
    : "";

  if (toneLab.screen === "menu") {
    const filters = [
      ["all", "Tất cả 20 cặp"],
      ["tone3", "Biến điệu 3-3 & thanh 3"],
      ["light", "Thanh nhẹ (5)"],
    ];
    host.innerHTML = `
      ${voiceWarnHtml}
      <div class="tdh-tone-menu">
        <div class="tdh-tone-hero">
          <div>
            <span class="tdh-tone-kicker"><span class="zh">声调</span> 4 thanh + thanh nhẹ</span>
            <h3 class="tdh-tone-title">Nghe chuẩn thanh điệu ngay từ đầu</h3>
            <p class="tdh-tone-note">Kho luyện sẵn sàng: <b>${nSingle} âm tiết đơn</b> và <b>${nPairs} cặp thanh</b> HSK 1–2 (có biến điệu 3-3). Câu sai tự quay lại cuối lượt · +1 XP/câu đúng lần đầu (tối đa ${TONE_MAX_XP_SESSION} XP/buổi).</p>
          </div>
          <div class="tdh-tone-legend">
            ${[1, 2, 3, 4].map((t) => `<span class="tdh-tone-pill ${TONE_INFO[t].cls}"><svg viewBox="0 0 32 24" aria-hidden="true">${TONE_INFO[t].svg}</svg>${TONE_INFO[t].name}</span>`).join("")}
          </div>
        </div>

        <div class="tdh-tone-modes">
          <div class="tdh-tone-mode-card">
            <div class="tdh-tone-mode-head"><span class="tdh-seal sm">听</span><b>1. Nghe chọn thanh</b></div>
            <p>Phân biệt 4 thanh trên 1 âm tiết đơn (12 câu cân bằng 4 thanh). Nghe thật chậm để cảm nhận cao độ.</p>
            <button type="button" class="tdh-cta" data-tone-start="single">Luyện 1 âm tiết →</button>
          </div>

          <div class="tdh-tone-mode-card">
            <div class="tdh-tone-mode-head"><span class="tdh-seal sm">调</span><b>2. Cặp thanh (20 tổ hợp)</b></div>
            <p>Nghe từ ghép 2 chữ trong HSK 1–2, gồm thanh nhẹ (5) và quy tắc biến điệu <b>3-3 → đọc thành 2-3</b>.</p>
            <div class="tdh-tone-filters" role="group" aria-label="Lọc cặp thanh">
              ${filters.map(([k, lbl]) => `<button type="button" class="btn-pill${toneLab.pairFilter === k ? " is-active" : ""}" data-tone-filter="${k}">${escapeHtml(lbl)}</button>`).join("")}
            </div>
            <button type="button" class="btn-pill primary" data-tone-start="pairs">Luyện cặp thanh →</button>
          </div>

          <div class="tdh-tone-mode-card">
            <div class="tdh-tone-mode-head"><span class="tdh-seal sm">写</span><b>3. Gõ số thanh</b></div>
            <p>Nghe và nhìn Pinyin đã bỏ dấu, tự gõ 2 số thanh (ví dụ <code>23</code> cho <i>méi yǒu</i>, thanh nhẹ gõ <code>5</code>).</p>
            <button type="button" class="btn-pill primary" data-tone-start="type">Luyện gõ số thanh →</button>
          </div>
        </div>
      </div>`;
    return;
  }

  if (toneLab.screen === "summary") {
    const pct = toneLab.origTotal ? Math.round((toneLab.firstTryOk / toneLab.origTotal) * 100) : 0;
    const confEntries = Object.entries(toneLab.confusions).sort((a, b) => b[1] - a[1]);
    const modeTitle = toneLab.mode === "single" ? "Nghe chọn thanh" : toneLab.mode === "pairs" ? "Cặp thanh (2 âm tiết)" : "Gõ số thanh";
    host.innerHTML = `
      ${voiceWarnHtml}
      <div class="tdh-tone-summary">
        <div class="tdh-srs-done-hero">
          <div class="tdh-srs-stamp-seal">调<small>XONG</small></div>
          <div>
            <div class="tdh-srs-done-kicker">${escapeHtml(modeTitle)}</div>
            <h3 class="tdh-srs-done-title">${toneLab.missed.length === 0 ? "Tai nghe cực chuẩn!" : "Đã luyện xong một lượt!"}</h3>
            <p class="tdh-srs-done-sub">Đúng ngay lần đầu ${toneLab.firstTryOk}/${toneLab.origTotal} câu (${pct}%) · nhận <b>+${toneLab.xpEarned} XP</b>.</p>
          </div>
        </div>

        <div class="tdh-srs-summary-grid">
          <div class="tdh-srs-stat-box"><b>${toneLab.firstTryOk} / ${toneLab.origTotal}</b><span>Đúng lần đầu</span></div>
          <div class="tdh-srs-stat-box"><b>+${toneLab.xpEarned} XP</b><span>Điểm buổi này</span></div>
          <div class="tdh-srs-stat-box"><b>${toneLab.missed.length} câu</b><span>Đã ôn lại cuối lượt</span></div>
        </div>

        ${confEntries.length ? `
          <div class="tdh-tone-conf-box">
            <h4>Cặp / thanh hay nhầm nhất</h4>
            <ul class="tdh-tone-conf-list">
              ${confEntries.slice(0, 4).map(([k, cnt]) => `
                <li>
                  <div class="tdh-tone-conf-top"><b>${escapeHtml(k)}</b><span>${cnt} lần</span></div>
                  <p>${escapeHtml(toneConfusionTip(k))}</p>
                </li>`).join("")}
            </ul>
          </div>` : `<div class="tdh-tone-conf-box is-clean"><b>Không có thanh nào bị nhầm lần đầu!</b> Bạn phân biệt các thanh rất chắc.</div>`}

        ${toneLab.missed.length ? `
          <div class="tdh-tone-missed-box">
            <h4>Các từ cần nghe lại</h4>
            <div class="tdh-tone-missed-list">
              ${toneLab.missed.map((m) => `
                <div class="tdh-tone-missed-row">
                  <div>
                    <span class="zh tdh-tone-missed-hz">${escapeHtml(m.hz)}</span>
                    <span class="tdh-tone-missed-py">${escapeHtml(m.pyMark)}</span>
                    <span class="tdh-tone-missed-vi">${escapeHtml(m.vi)}${m.sandhi ? ` · biến điệu đọc ${escapeHtml(m.sandhi)}` : ""}</span>
                  </div>
                  <button type="button" class="audio-btn" data-speak="${escapeHtml(m.hz)}" title="Nghe lại">${ico("volume")}</button>
                </div>`).join("")}
            </div>
          </div>` : ""}

        <div class="tdh-tone-sum-acts">
          <button type="button" class="tdh-cta" data-tone-start="${escapeHtml(toneLab.mode)}">Luyện lại bài này</button>
          <button type="button" class="btn-pill" data-tone-act="menu">← Chọn bài khác</button>
          <button type="button" class="btn-pill" id="btnCloseToneLabFoot" data-tone-act="close">Đóng</button>
        </div>
      </div>`;
    return;
  }

  // screen === "play"
  const q = toneLab.queue[toneLab.idx];
  if (!q) return;
  const a = toneLab.answered;
  const total = toneLab.queue.length;
  const pct = Math.round(((toneLab.idx + (a ? 1 : 0)) / Math.max(1, total)) * 100);
  const hasSpeech = "speechSynthesis" in window;

  let bodyHtml = "";
  if (q.kind === "single") {
    const showAns = !!a;
    bodyHtml = `
      <div class="tdh-tone-stem">
        <div class="tdh-tone-stem-hint">${q.isRetry ? '<span class="tdh-srs-retry-tag">Ôn lại cuối lượt</span> ' : ""}Nghe âm tiết và chọn đúng thanh điệu (1–4)</div>
        ${hasSpeech ? `
          <div class="tdh-srs-audio-row">
            <button type="button" class="tdh-srs-audio-main" data-tone-speak="0.95">${ico("volume")} Nghe âm tiết</button>
            <button type="button" class="tdh-srs-audio-sub" data-tone-speak="0.7">Chậm 0.7×</button>
          </div>` : ""}
        <div class="tdh-tone-word-reveal">
          <span class="zh tdh-tone-big-hz">${escapeHtml(q.hz)}</span>
          <span class="tdh-tone-sub-py">${showAns ? `<b class="${TONE_INFO[Number(q.expected)]?.cls || ""}">${escapeHtml(q.pyMark)}</b> · ${escapeHtml(q.vi)}` : `Âm gốc: <code>${escapeHtml(q.py.replace(/[1-5]/g, ""))}</code> · ${escapeHtml(q.vi)}`}</span>
        </div>
      </div>
      <div class="tdh-tone-opts is-single">
        ${q.options.map((tStr, i) => {
          const t = Number(tStr);
          const info = TONE_INFO[t];
          let cls = "";
          if (a) {
            if (tStr === a.expected) cls = " is-correct";
            else if (tStr === a.chosen) cls = " is-wrong";
            else cls = " is-dim";
          }
          return `
            <button type="button" class="tdh-tone-opt${cls}" data-tone-opt="${i}" data-tone-val="${tStr}" ${a ? "disabled" : ""}>
              <span class="tdh-tone-opt-num">${i + 1}</span>
              <svg class="tdh-tone-svg ${info.cls}" viewBox="0 0 32 24" aria-hidden="true">${info.svg}</svg>
              <span class="tdh-tone-opt-txt"><b>${info.name}</b><small>${info.contour}</small></span>
            </button>`;
        }).join("")}
      </div>`;
  } else if (q.kind === "pairs") {
    const showAns = !!a;
    bodyHtml = `
      <div class="tdh-tone-stem">
        <div class="tdh-tone-stem-hint">${q.isRetry ? '<span class="tdh-srs-retry-tag">Ôn lại cuối lượt</span> ' : ""}Nghe từ ghép 2 âm tiết và chọn đúng cặp thanh</div>
        ${hasSpeech ? `
          <div class="tdh-srs-audio-row">
            <button type="button" class="tdh-srs-audio-main" data-tone-speak="0.95">${ico("volume")} Nghe từ ghép</button>
            <button type="button" class="tdh-srs-audio-sub" data-tone-speak="0.7">Chậm 0.7×</button>
          </div>` : ""}
        <div class="tdh-tone-word-reveal">
          <span class="zh tdh-tone-big-hz">${escapeHtml(q.hz)}</span>
          <span class="tdh-tone-sub-py">${showAns ? `<b>${escapeHtml(q.pyMark)}</b> · ${escapeHtml(q.vi)}` : `${escapeHtml(q.vi)}${q.level ? ` · ${escapeHtml(q.level)}` : ""}`}</span>
        </div>
      </div>
      <div class="tdh-tone-opts is-pairs">
        ${q.options.map((code, i) => {
          let cls = "";
          if (a) {
            if (code === a.expected) cls = " is-correct";
            else if (code === a.chosen) cls = " is-wrong";
            else cls = " is-dim";
          }
          return `
            <button type="button" class="tdh-tone-opt${cls}" data-tone-opt="${i}" data-tone-val="${escapeHtml(code)}" ${a ? "disabled" : ""}>
              <span class="tdh-tone-opt-num">${i + 1}</span>
              <span class="tdh-tone-opt-txt"><b>Cặp ${escapeHtml(code)}</b><small>${toneFormatPairCode(code)}</small></span>
            </button>`;
        }).join("")}
      </div>`;
  } else {
    // type
    bodyHtml = `
      <div class="tdh-tone-stem">
        <div class="tdh-tone-stem-hint">${q.isRetry ? '<span class="tdh-srs-retry-tag">Ôn lại cuối lượt</span> ' : ""}Nghe và gõ 2 số thanh (1–4, thanh nhẹ gõ 5)</div>
        ${hasSpeech ? `
          <div class="tdh-srs-audio-row">
            <button type="button" class="tdh-srs-audio-main" data-tone-speak="0.95">${ico("volume")} Nghe từ ghép</button>
            <button type="button" class="tdh-srs-audio-sub" data-tone-speak="0.7">Chậm 0.7×</button>
          </div>` : ""}
        <div class="tdh-tone-word-reveal">
          <span class="zh tdh-tone-big-hz">${escapeHtml(q.hz)}</span>
          <span class="tdh-tone-sub-py">${a ? `<b>${escapeHtml(q.pyMark)}</b> · ${escapeHtml(q.vi)}` : `<code>${escapeHtml(q.pyBase)}</code> · ${escapeHtml(q.vi)}`}</span>
        </div>
      </div>
      <div class="tdh-tone-type-box">
        <div class="tdh-tone-type-row">
          <input type="text" id="toneTypeInput" class="tdh-tone-type-input" maxlength="5" inputmode="numeric" autocomplete="off" placeholder="VD: 23" aria-label="Gõ 2 số thanh điệu" value="${escapeHtml(toneLab.inputVal)}" ${a ? "disabled" : ""} />
          ${a ? "" : `<button type="button" class="tdh-cta" data-tone-act="type-check">Kiểm tra</button>`}
        </div>
        ${a ? "" : `
          <div class="tdh-tone-keypad" role="group" aria-label="Phím bấm số thanh">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="btn-pill tdh-tone-key" data-tone-key="${n}">${n === 5 ? "5 (nhẹ)" : n}</button>`).join("")}
            <button type="button" class="btn-pill tdh-tone-key" data-tone-key="bk" aria-label="Xóa một số">⌫</button>
          </div>`}
      </div>`;
  }

  let fbHtml = "";
  if (a) {
    const sandhiNote = q.sandhi
      ? `<p class="tdh-tone-sandhi"><b>Quy tắc biến điệu 3-3:</b> hai thanh 3 đi liền nhau, âm tiết đầu đọc thành thanh 2 → <b>${escapeHtml(q.sandhi)}</b> (gốc vẫn ký hiệu 3-3: <i>${escapeHtml(q.pyMark)}</i>).</p>`
      : "";
    const msg = a.correct
      ? (a.isSandhiOk ? "Chính xác theo cách đọc biến điệu 3-3 → 2-3!" : (q.isRetry ? "Đúng rồi! Lần sau sẽ nhớ chắc hơn." : "Chính xác! (+1 XP)"))
      : `Chưa đúng — đáp án là <b>${escapeHtml(a.expected)}</b> (${escapeHtml(q.pyMark)}). Câu này sẽ quay lại cuối lượt.`;
    fbHtml = `
      <div class="tdh-tone-fb ${a.correct ? "is-ok" : "is-bad"}">
        <div>${msg}</div>
        ${sandhiNote}
      </div>`;
  }

  const isLast = toneLab.idx >= total - 1;
  host.innerHTML = `
    ${voiceWarnHtml}
    <div class="tdh-tone-play">
      <div class="tdh-srs-top">
        <div class="tdh-srs-top-row">
          <button type="button" class="btn-pill" data-tone-act="menu" style="padding:4px 10px;font-size:12px;">← Đổi bài</button>
          <span>Câu ${toneLab.idx + 1} / ${total} · Đúng ${toneLab.firstTryOk} · +${toneLab.xpEarned} XP</span>
        </div>
        <div class="tdh-srs-bar"><i style="width:${pct}%"></i></div>
      </div>
      ${bodyHtml}
      ${fbHtml}
      <div class="tdh-srs-foot">
        <span class="tdh-srs-card-meta">${a ? "Bấm Enter hoặc nút bên phải để tiếp" : (q.kind === "type" ? "Gõ 2 số rồi bấm Enter" : "Phím 1–4 chọn nhanh")}</span>
        ${a ? `<button type="button" class="tdh-cta" data-tone-act="next">${isLast ? "Xem kết quả" : "Câu tiếp theo"} →</button>` : ""}
      </div>
    </div>`;

  if (!a && q.kind === "type") {
    const inp = document.getElementById("toneTypeInput");
    if (inp) inp.focus();
  }
}

function handleToneLabKeydown(e) {
  if (!isToneLabOpen() || !toneLab || toneLab.screen !== "play") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const q = toneLab.queue[toneLab.idx];
  if (!q) return;

  if (toneLab.answered) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      toneNextQuestion();
    }
    return;
  }

  if (q.kind === "type") {
    if (e.key === "Enter" && !e.isComposing) {
      const inp = document.getElementById("toneTypeInput");
      if (inp && toneNormalizeTyped(inp.value)) {
        e.preventDefault();
        e.stopPropagation();
        toneSubmitAnswer(inp.value);
      }
      return;
    }
    const isInput = e.target && e.target.id === "toneTypeInput";
    if (!isInput && /^[1-5]$/.test(e.key)) {
      e.preventDefault();
      const inp = document.getElementById("toneTypeInput");
      if (inp) {
        const cur = String(inp.value || "").replace(/[^1-5]/g, "");
        if (cur.length < 2) {
          inp.value = cur + e.key;
          toneLab.inputVal = inp.value;
        }
      }
    }
    return;
  }

  if (/^[1-4]$/.test(e.key)) {
    const optBtn = document.querySelector(`#toneLabModalBody [data-tone-opt="${Number(e.key) - 1}"]`);
    if (optBtn && !optBtn.disabled) {
      e.preventDefault();
      e.stopPropagation();
      toneSubmitAnswer(optBtn.dataset.toneVal);
    }
  }
}

function openToneLabModal() {
  const m = document.getElementById("toneLabModal");
  if (!m || !toneLab) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  toneLab.screen = "menu";
  toneLab.voiceWarn = toneCheckVoiceWarning();
  m.classList.remove("hidden");
  if (window.TONE_DRILLS) {
    toneLab.data = window.TONE_DRILLS;
    toneLab.status = "ready";
    renderToneLabModal();
    return;
  }
  toneLab.status = "loading";
  renderToneLabModal();
  loadDataScriptOnce("data/tone_drills.js").then(() => {
    if (window.TONE_DRILLS) {
      toneLab.data = window.TONE_DRILLS;
      toneLab.status = "ready";
    } else {
      toneLab.status = "nodata";
      _lazyScriptCache["data/tone_drills.js"] = null; // cho phép thử lại
    }
    if (isToneLabOpen()) renderToneLabModal();
  });
}

// Click: mở/đóng và thao tác trong Phòng luyện thanh điệu. Trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleToneLabClick(e) {
  if (e.target.closest("[data-open-tonelab]")) {
    openToneLabModal();
    return true;
  }
  if (e.target.id === "btnCloseToneLab" || e.target.id === "toneLabModal") {
    closeToneLabModal();
    return true;
  }
  if (!e.target.closest("#toneLabModal")) return false;

  const startBtn = e.target.closest("[data-tone-start]");
  if (startBtn) {
    toneStartSession(startBtn.dataset.toneStart);
    return true;
  }
  const filterBtn = e.target.closest("[data-tone-filter]");
  if (filterBtn && toneLab) {
    toneLab.pairFilter = filterBtn.dataset.toneFilter || "all";
    renderToneLabModal();
    return true;
  }
  const optBtn = e.target.closest("[data-tone-opt]");
  if (optBtn && !optBtn.disabled) {
    toneSubmitAnswer(optBtn.dataset.toneVal);
    return true;
  }
  const speakBtn = e.target.closest("[data-tone-speak]");
  if (speakBtn) {
    toneSpeakCurrent(Number(speakBtn.dataset.toneSpeak) || 0.95);
    return true;
  }
  const keyBtn = e.target.closest("[data-tone-key]");
  if (keyBtn && toneLab) {
    const inp = document.getElementById("toneTypeInput");
    if (inp && !inp.disabled) {
      const k = keyBtn.dataset.toneKey;
      const cur = String(inp.value || "").replace(/[^1-5]/g, "");
      inp.value = k === "bk" ? cur.slice(0, -1) : (cur.length < 2 ? cur + k : cur);
      toneLab.inputVal = inp.value;
      inp.focus();
    }
    return true;
  }
  const actBtn = e.target.closest("[data-tone-act]");
  if (actBtn && toneLab) {
    const act = actBtn.dataset.toneAct;
    if (act === "menu") {
      toneLab.screen = "menu";
      toneLab.answered = null;
      renderToneLabModal();
    } else if (act === "next") {
      toneNextQuestion();
    } else if (act === "type-check") {
      const inp = document.getElementById("toneTypeInput");
      if (inp && toneNormalizeTyped(inp.value)) toneSubmitAnswer(inp.value);
    } else if (act === "close") {
      closeToneLabModal();
    }
    return true;
  }
  return false;
}
