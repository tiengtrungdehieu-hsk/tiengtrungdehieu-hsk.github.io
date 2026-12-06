/* ===== js/reader.js — Hộp "Đọc bất kỳ" (phiếu 026) =====
   KHUNG do Claude nối dây ngày 06/12/2026; phần ruột (dán đoạn văn, Pinyin trên từng chữ, Hán-Việt, % từ đã biết,
   đọc to, lưu Sổ tay) do Antigravity điền.
   Tệp này chứa: trạng thái readerState, mở/đóng cửa sổ #readerModal, handleReaderClick (cuối danh sách click trong js/main.js),
   initReader (gọi trong initHoanguApp). Gợi ý tái dùng: segmentChineseWithDict, renderDictClickableChinese (js/tools.js),
   renderRubyHanzi (js/home.js), getLearnerKnownVocab (js/shadowing.js), HANVIET_CHAR_MAP (data/hanviet_data.js), speak (js/core.js).
   Nối dây ĐÃ XONG, KHÔNG cần sửa: index.html (modal #readerModal, nút [data-open-reader] trong #toolsModal, thẻ <script>),
   js/main.js (handleReaderClick, initReader, phím Escape), sw.js (APP_SHELL).
   Đoạn gần nhất lưu ở localStorage["tdh_reader_v1"] (khóa riêng, KHÔNG vào state). Mọi chuỗi người dùng nhập phải qua escapeHtml.
   Thư viện truyện theo cấp (Claude 06/12, phiếu 036): nút "📚 Thư viện truyện" nạp lười data/graded_stories.js (window.TDH_STORIES),
   lọc theo HSK, bấm truyện là đưa zh vào ô đọc (dùng lại toàn bộ Pinyin/Hán-Việt/% từ đã biết/đọc to) + thẻ tên truyện có bản dịch. */
const READER_STORE_KEY = "tdh_reader_v1";
const READER_MAX_CHARS = 2000;
const READER_SAMPLE_TEXT = "今天早上天气很暖和，我和同学一起去学校图书馆学习汉语。我们用HSK词典查了几个新词：比如“图书馆”和“练习”。每天坚持读十五分钟，阅读能力一定会提高很多！";
// Tập chữ Phồn thể phổ biến không trùng Giản thể để nhắc nhẹ khi người dùng dán đoạn Phồn thể.
const READER_STORIES_SRC = "data/graded_stories.js";
const READER_TRAD_RE = /[臺灣學習這為說時會國來對過們個開關點問書寫聽讀見覺認話語請謝買賣錢車東門馬鳥魚龍風雲電飛機體醫藥廣萬與無發後裡麵隻麼愛實當產長見觀]/;

let readerState = null; // gán trong initReader()
let _readerWordMetaCache = new Map();
let _readerInputWired = false;

function readerLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(READER_STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return {
        text: String(raw.text || "").slice(0, READER_MAX_CHARS),
        showPinyin: raw.showPinyin !== false,
        showHanViet: Boolean(raw.showHanViet),
        highlightUnknown: raw.highlightUnknown !== false,
        rate: Number(raw.rate) === 0.8 ? 0.8 : 1.0,
        storyId: String(raw.storyId || "").slice(0, 60),
      };
    }
  } catch (e) {}
  return { text: "", showPinyin: true, showHanViet: false, highlightUnknown: true, rate: 1.0, storyId: "" };
}

function readerSavePrefs() {
  if (!readerState) return;
  try {
    localStorage.setItem(READER_STORE_KEY, JSON.stringify({
      text: String(readerState.text || "").slice(0, READER_MAX_CHARS),
      showPinyin: Boolean(readerState.showPinyin),
      showHanViet: Boolean(readerState.showHanViet),
      highlightUnknown: Boolean(readerState.highlightUnknown),
      rate: Number(readerState.rate) === 0.8 ? 0.8 : 1.0,
      storyId: String(readerState.storyId || ""),
    }));
  } catch (e) {}
}

function readerStopSpeech() {
  if (readerState) {
    readerState.speaking = false;
    readerState.speakSeq = (readerState.speakSeq || 0) + 1;
  }
  if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function readerSpeakSentenceList(sentences, rate) {
  readerStopSpeech();
  const list = (sentences || []).map((s) => String(s || "").trim()).filter((s) => /[\u4e00-\u9fff]/.test(s));
  if (!list.length || !readerState) return;
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    speak(list.join(" "), rate);
    return;
  }
  const seq = ++readerState.speakSeq;
  readerState.speaking = true;
  const spd = Number(rate) === 0.8 ? 0.8 : 1.0;
  const voice = typeof pickZhVoice === "function" ? pickZhVoice() : null;
  let i = 0;
  const next = () => {
    if (!readerState || readerState.speakSeq !== seq || i >= list.length) {
      if (readerState && readerState.speakSeq === seq) {
        readerState.speaking = false;
        const btn = document.querySelector("[data-rd-act='speak-all']");
        if (btn) btn.textContent = "▶ Đọc cả đoạn";
      }
      return;
    }
    const u = new SpeechSynthesisUtterance(list[i++]);
    u.lang = "zh-CN";
    u.rate = spd;
    if (voice) u.voice = voice;
    u.onend = next;
    u.onerror = next;
    try { window.speechSynthesis.speak(u); } catch (e) { next(); }
  };
  const btn = document.querySelector("[data-rd-act='speak-all']");
  if (btn) btn.textContent = "■ Dừng đọc";
  next();
}

function initReader() {
  const p = readerLoadPrefs();
  readerState = {
    text: p.text,
    renderedText: p.text,
    showPinyin: p.showPinyin,
    showHanViet: p.showHanViet,
    highlightUnknown: p.highlightUnknown,
    rate: p.rate,
    speaking: false,
    speakSeq: 0,
    sentences: [],
    storyId: p.storyId,
    libOpen: false,
    libLevel: 0,
  };
  if (!_readerInputWired) {
    _readerInputWired = true;
    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "readerTextInput" && readerState) {
        let val = String(e.target.value || "");
        if (val.length > READER_MAX_CHARS) {
          val = val.slice(0, READER_MAX_CHARS);
          e.target.value = val;
        }
        readerState.text = val;
        readerSavePrefs();
        refreshReaderCounter();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.target && e.target.id === "readerTextInput" && (e.ctrlKey || e.metaKey) && e.key === "Enter" && readerState) {
        e.preventDefault();
        readerState.text = String(e.target.value || "").slice(0, READER_MAX_CHARS);
        readerState.renderedText = readerState.text;
        readerSavePrefs();
        renderReaderOutputOnly();
      }
    });
  }
}

function isReaderOpen() {
  const m = document.getElementById("readerModal");
  return !!m && !m.classList.contains("hidden");
}

function closeReaderModal() {
  readerStopSpeech();
  if (typeof closeWordPeekPopover === "function") closeWordPeekPopover();
  const m = document.getElementById("readerModal");
  if (m) m.classList.add("hidden");
}

function refreshReaderCounter() {
  const el = document.getElementById("readerCharCount");
  if (!el || !readerState) return;
  const len = (readerState.text || "").length;
  el.textContent = `${len.toLocaleString("vi-VN")} / 2.000 chữ`;
  el.classList.toggle("is-full", len >= READER_MAX_CHARS);
}

// Lấy thông tin đã tách sẵn (âm tiết pinyin + class thanh điệu + Hán-Việt) và cache theo từ.
function readerGetWordMeta(word, entry, charIdx) {
  const key = entry ? `${word}|${entry.pinyin || ""}` : `|${word}`;
  let cached = _readerWordMetaCache.get(key);
  if (cached) return cached;
  const chars = Array.from(word);
  let syls = [];
  if (entry && entry.pinyin) {
    const primaryPy = String(entry.pinyin).split("/")[0].trim();
    const cleanPy = typeof stripMatchedLatinFromPinyin === "function"
      ? stripMatchedLatinFromPinyin(word, primaryPy)
      : primaryPy;
    const rawSyls = cleanPy.match(PY_SYL_RE) || [];
    const cjkChars = chars.filter((c) => /[\u4e00-\u9fff]/.test(c));
    const exp = typeof expandErhuaSyls === "function" ? expandErhuaSyls(rawSyls, cjkChars) : rawSyls;
    if (exp.length === cjkChars.length) syls = exp;
    else if (cjkChars.length === 1) syls = [primaryPy];
  }
  const hvMap = window.HANVIET_CHAR_MAP || {};
  const phHints = charIdx && charIdx.pinyinHints ? charIdx.pinyinHints : null;
  let si = 0;
  const perChar = chars.map((ch) => {
    const isCjk = /[\u4e00-\u9fff]/.test(ch);
    if (!isCjk) return { ch, isCjk: false, py: "", tone: "", hv: "" };
    let py = syls[si] || "";
    si++;
    if (!py && phHints && phHints[ch] && phHints[ch][0]) py = phHints[ch][0];
    const tone = py && typeof detectToneClass === "function" ? detectToneClass(py) : "tone-t0";
    const hv = hvMap[ch] || "";
    return { ch, isCjk: true, py, tone, hv };
  });
  cached = { chars: perChar, hvWord: perChar.map((p) => p.hv).filter(Boolean).join(" ") };
  if (_readerWordMetaCache.size > 4000) _readerWordMetaCache.clear();
  _readerWordMetaCache.set(key, cached);
  return cached;
}

// Tách đoạn thành từng dòng/câu giữ nguyên dấu ngắt câu.
function readerSplitSentences(rawText) {
  const paras = String(rawText || "").split(/\r?\n/);
  const result = [];
  paras.forEach((p) => {
    if (!p.trim()) {
      result.push([]);
      return;
    }
    const parts = [];
    const re = /[^。！？!?；;]+[。！？!?；;]*/g;
    let m;
    while ((m = re.exec(p)) !== null) {
      if (m[0]) parts.push(m[0]);
    }
    result.push(parts.length ? parts : [p]);
  });
  return result;
}

function renderReaderOutputHtml() {
  const text = String((readerState && readerState.renderedText) || "").trim();
  if (!text) {
    readerState.sentences = [];
    return `
      <div class="tdh-empty tdh-reader-empty">
        <span class="tdh-seal sm">读</span>
        <p class="tdh-empty-msg">Dán một đoạn bài báo, truyện ngắn hay hội thoại tiếng Trung vào ô trên (tối đa 2.000 chữ) rồi bấm <b>Hiện Pinyin</b>.</p>
      </div>`;
  }
  if (!window.EXTENDED_DICT || !window.HANVIET_CHAR_MAP) {
    Promise.all([
      typeof ensureExtendedDict === "function" ? ensureExtendedDict() : Promise.resolve(true),
      typeof ensureHanVietData === "function" ? ensureHanVietData() : Promise.resolve(true),
    ]).then(() => {
      _readerWordMetaCache.clear();
      if (isReaderOpen()) renderReaderOutputOnly();
    });
    return `<div class="tdh-empty tdh-reader-empty"><span class="tdh-seal sm">读</span><p class="tdh-empty-msg">Đang nạp từ điển &amp; âm Hán-Việt…</p></div>`;
  }

  const dictMap = typeof getDictLookupMap === "function" ? getDictLookupMap() : new Map();
  const charIdx = typeof getCharIndex === "function" ? getCharIndex() : null;
  const known = typeof getLearnerKnownVocab === "function"
    ? getLearnerKnownVocab()
    : { words: new Set(), chars: new Set(), hasAny: false };
  const hasTrad = READER_TRAD_RE.test(text);
  const paras = readerSplitSentences(text);

  let totalWords = 0;
  let knownWords = 0;
  let totalChars = 0;
  const unknownList = [];
  const unknownSeen = new Set();
  const sentencesForSpeech = [];
  const paraHtmlParts = [];

  for (let pi = 0; pi < paras.length; pi++) {
    const sents = paras[pi];
    if (!sents.length) {
      paraHtmlParts.push('<div class="tdh-rd-gap"></div>');
      continue;
    }
    const sentHtmlParts = [];
    for (let si = 0; si < sents.length; si++) {
      const sentStr = sents[si];
      const hasCjk = /[\u4e00-\u9fff]/.test(sentStr);
      let speakIdx = -1;
      if (hasCjk) {
        speakIdx = sentencesForSpeech.length;
        sentencesForSpeech.push(sentStr);
      }
      const toks = typeof segmentChineseWithDict === "function"
        ? segmentChineseWithDict(sentStr)
        : [{ text: sentStr, isWord: false }];
      const tokHtmlParts = [];
      for (let ti = 0; ti < toks.length; ti++) {
        const tk = toks[ti];
        if (!tk.isWord && !/[\u4e00-\u9fff]/.test(tk.text)) {
          tokHtmlParts.push(`<span class="tdh-rd-plain">${escapeHtml(tk.text)}</span>`);
          continue;
        }
        const entry = dictMap.get(tk.text) || null;
        const meta = readerGetWordMeta(tk.text, entry, charIdx);
        const cjkCount = meta.chars.filter((c) => c.isCjk).length;
        totalChars += cjkCount;
        totalWords += 1;
        const isKnown = known.hasAny && (known.words.has(tk.text) || (cjkCount > 0 && meta.chars.every((c) => !c.isCjk || known.chars.has(c.ch))));
        if (isKnown) {
          knownWords += 1;
        } else if (entry && !unknownSeen.has(tk.text) && unknownList.length < 60) {
          unknownSeen.add(tk.text);
          unknownList.push({ hanzi: tk.text, pinyin: entry.pinyin || "", vi: entry.vi || "", hv: meta.hvWord });
        }

        const charSpans = [];
        for (let ci = 0; ci < meta.chars.length; ci++) {
          const item = meta.chars[ci];
          if (!item.isCjk) {
            charSpans.push(`<span class="tdh-rd-cell"><span class="tdh-rd-hz">${escapeHtml(item.ch)}</span></span>`);
          } else {
            const pyHtml = readerState.showPinyin
              ? `<span class="tdh-rd-py ${item.tone || "tone-t0"}">${escapeHtml(item.py || "")}</span>`
              : "";
            const hvHtml = readerState.showHanViet
              ? `<span class="tdh-rd-hv">${escapeHtml(item.hv || "·")}</span>`
              : "";
            charSpans.push(`<span class="tdh-rd-cell">${pyHtml}<span class="tdh-rd-hz zh ${item.tone || "tone-t0"}">${escapeHtml(item.ch)}</span>${hvHtml}</span>`);
          }
        }
        const unknownCls = (!isKnown && readerState.highlightUnknown) ? " is-unknown" : "";
        if (tk.isWord && entry) {
          tokHtmlParts.push(`<span class="hz-dict-word tdh-rd-tok${unknownCls}" data-dict-word="${escapeHtml(tk.text)}" title="Chạm xem nghĩa &amp; lưu: ${escapeHtml(tk.text)}">${charSpans.join("")}</span>`);
        } else {
          const firstCh = (meta.chars.find((c) => c.isCjk) || {}).ch || tk.text;
          tokHtmlParts.push(`<span class="tdh-rd-tok is-nodict${unknownCls}" data-inspect-char="${escapeHtml(firstCh)}" title="Bấm xem chữ ${escapeHtml(firstCh)}">${charSpans.join("")}</span>`);
        }
      }

      const speakBtn = speakIdx >= 0
        ? `<button type="button" class="tdh-rd-sent-play" data-rd-speak-sent="${speakIdx}" title="Đọc câu này" aria-label="Đọc câu ${speakIdx + 1}">🔊</button>`
        : "";
      sentHtmlParts.push(`<span class="tdh-rd-sent">${tokHtmlParts.join("")}${speakBtn}</span>`);
    }
    paraHtmlParts.push(`<div class="tdh-rd-para">${sentHtmlParts.join("")}</div>`);
  }

  readerState.sentences = sentencesForSpeech;
  const pctKnown = totalWords > 0 ? Math.round((knownWords / totalWords) * 100) : 0;
  const tradWarn = hasTrad
    ? `<div class="tdh-rd-warn" role="status">⚠ Phát hiện chữ <b>Phồn thể</b> — web ưu tiên giáo trình HSK Giản thể nên chưa hỗ trợ đầy đủ, nhưng vẫn tách các từ có trong từ điển.</div>`
    : "";

  const unknownCards = unknownList.length ? `
    <section class="tdh-rd-unknown-box">
      <div class="tdh-rd-unknown-head">
        <strong>Từ mới trong đoạn (${unknownList.length}${unknownList.length >= 60 ? "+" : ""} từ)</strong>
        <span class="tdh-rd-unknown-sub">Bấm ☆ để lưu vào Sổ tay tự ôn</span>
      </div>
      <div class="tdh-rd-unknown-grid">
        ${unknownList.map((w) => {
          const saved = typeof isWordSaved === "function" && isWordSaved(w.hanzi);
          return `
            <div class="tdh-rd-uitem">
              <div class="tdh-rd-uitem-main" data-dict-word="${escapeHtml(w.hanzi)}">
                <span class="tdh-rd-uhz zh">${escapeHtml(w.hanzi)}</span>
                <span class="tdh-rd-upy">${escapeHtml(w.pinyin)}</span>
                ${readerState.showHanViet && w.hv ? `<span class="tdh-rd-uhv">${escapeHtml(w.hv)}</span>` : ""}
                <span class="tdh-rd-uvi">${escapeHtml(w.vi)}</span>
              </div>
              <div class="tdh-rd-uitem-acts">
                <button type="button" class="tdh-rd-mini-btn" data-rd-speak-word="${escapeHtml(w.hanzi)}" title="Nghe đọc ${escapeHtml(w.hanzi)}" aria-label="Nghe đọc">🔊</button>
                <button type="button" class="tdh-rd-save-btn${saved ? " is-saved" : ""}" data-rd-save="${escapeHtml(w.hanzi)}" title="${saved ? "Bỏ khỏi Sổ tay" : "Lưu vào Sổ tay"}" aria-label="Lưu vào Sổ tay">${saved ? "★" : "☆"}</button>
              </div>
            </div>`;
        }).join("")}
      </div>
    </section>` : "";

  return `
    <div class="tdh-rd-stats">
      <div class="tdh-rd-known-pill" id="readerKnownBadge">
        Bạn biết <b>${pctKnown}%</b> từ <span class="tdh-rd-known-detail">(${knownWords}/${totalWords} cụm từ · ${totalChars} chữ Hán)</span>
      </div>
      <div class="tdh-rd-opts">
        <label class="tdh-rd-chk"><input type="checkbox" id="rdOptPinyin" ${readerState.showPinyin ? "checked" : ""}> Pinyin</label>
        <label class="tdh-rd-chk"><input type="checkbox" id="rdOptHanViet" ${readerState.showHanViet ? "checked" : ""}> Hán-Việt</label>
        <label class="tdh-rd-chk"><input type="checkbox" id="rdOptUnknown" ${readerState.highlightUnknown ? "checked" : ""}> Tô nhạt từ mới</label>
        <div class="tdh-rd-rate">
          <button type="button" class="btn-pill${readerState.rate === 0.8 ? " active" : ""}" data-rd-rate="0.8">0.8×</button>
          <button type="button" class="btn-pill${readerState.rate === 1.0 ? " active" : ""}" data-rd-rate="1.0">1.0×</button>
        </div>
        <button type="button" class="btn-pill primary" data-rd-act="speak-all" ${sentencesForSpeech.length ? "" : "disabled"}>${readerState.speaking ? "■ Dừng đọc" : "▶ Đọc cả đoạn"}</button>
      </div>
    </div>
    ${tradWarn}
    <article class="tdh-rd-paper" id="readerRenderedPaper" aria-label="Văn bản có Pinyin">
      ${paraHtmlParts.join("")}
    </article>
    <p class="tdh-rd-hint">Mẹo: chạm bất kỳ từ nào để xem nghĩa + lưu Sổ tay, hoặc bấm 🔊 cuối mỗi câu để nghe riêng câu đó.</p>
    ${unknownCards}`;
}

function renderReaderOutputOnly() {
  const out = document.getElementById("readerOutputHost");
  if (!out || !readerState) return;
  out.innerHTML = renderReaderOutputHtml();
  const head = document.getElementById("readerStoryHost");
  if (head) head.innerHTML = renderReaderStoryHeadHtml();
}

// ===== Thư viện truyện theo cấp (phiếu 036) =====
function readerStories() {
  return Array.isArray(window.TDH_STORIES) ? window.TDH_STORIES : null;
}

function readerFindStory(id) {
  const list = readerStories();
  return (list && id && list.find((st) => st && st.id === id)) || null;
}

function readerHanCount(str) {
  return Array.from(String(str || "")).filter((c) => /[\u4e00-\u9fff]/.test(c)).length;
}

function renderReaderLibraryHtml() {
  if (!readerState || !readerState.libOpen) return "";
  const list = readerStories();
  if (!list) return `<div class="tdh-rd-lib"><p class="tdh-rd-lib-empty">Đang tải thư viện truyện…</p></div>`;
  const lv = readerState.libLevel;
  const counts = [1, 2, 3, 4].map((L) => list.filter((st) => Number(st.level) === L).length);
  const chips = [0, 1, 2, 3, 4].map((L) => `<button type="button" class="btn-pill${lv === L ? " active" : ""}" data-rd-lib-level="${L}">${L ? `HSK ${L} · ${counts[L - 1]}` : `Tất cả · ${list.length}`}</button>`).join("");
  const shown = list.filter((st) => !lv || Number(st.level) === lv);
  const cards = shown.map((st) => `
      <button type="button" class="tdh-rd-story-card${st.id === readerState.storyId ? " is-active" : ""}" data-rd-story="${escapeHtml(st.id)}">
        <span class="tdh-rd-story-lv">HSK ${Number(st.level) || "?"}</span>
        <span class="tdh-rd-story-zh zh">${escapeHtml(st.title || "")}</span>
        <span class="tdh-rd-story-vi">${escapeHtml(st.titleVi || "")}</span>
        <span class="tdh-rd-story-len">${readerHanCount(st.zh)} chữ</span>
      </button>`).join("");
  return `
    <div class="tdh-rd-lib">
      <div class="tdh-rd-lib-head"><strong>Thư viện truyện theo cấp</strong><span>Chọn truyện đúng cấp của bạn, bấm để đọc có Pinyin.</span></div>
      <div class="tdh-rd-lib-chips">${chips}</div>
      <div class="tdh-rd-lib-grid">${cards || '<p class="tdh-rd-lib-empty">Cấp này chưa có truyện.</p>'}</div>
    </div>`;
}

function renderReaderStoryHeadHtml() {
  const st = readerState && readerFindStory(readerState.storyId);
  if (!st || String(readerState.renderedText || "") !== String(st.zh || "")) return "";
  return `
    <div class="tdh-rd-story-head">
      <span class="tdh-rd-story-lv">HSK ${Number(st.level) || "?"}</span>
      <strong class="zh">${escapeHtml(st.title || "")}</strong>
      <span>${escapeHtml(st.titleVi || "")}</span>
      <details class="tdh-rd-story-trans"><summary>Xem bản dịch tiếng Việt</summary><p>${escapeHtml(st.vi || "")}</p></details>
    </div>`;
}

function renderReaderLibraryOnly() {
  const lib = document.getElementById("readerLibHost");
  if (lib) lib.innerHTML = renderReaderLibraryHtml();
  const head = document.getElementById("readerStoryHost");
  if (head) head.innerHTML = renderReaderStoryHeadHtml();
}

function readerEnsureStories() {
  if (readerStories()) return Promise.resolve(true);
  return loadDataScriptOnce(READER_STORIES_SRC).then(() => !!readerStories(), () => false);
}

function renderReaderModal() {
  const host = document.getElementById("readerModalBody");
  if (!host || !readerState) return;
  const len = (readerState.text || "").length;
  host.innerHTML = `
    <div class="tdh-reader-wrap">
      <div class="tdh-reader-editor">
        <div class="tdh-reader-ed-head">
          <label for="readerTextInput" class="tdh-reader-label">Dán đoạn tiếng Trung (tối đa 2.000 chữ)</label>
          <span class="tdh-reader-count${len >= READER_MAX_CHARS ? " is-full" : ""}" id="readerCharCount">${len.toLocaleString("vi-VN")} / 2.000 chữ</span>
        </div>
        <textarea id="readerTextInput" class="tdh-reader-textarea" maxlength="${READER_MAX_CHARS}" rows="4" placeholder="Ví dụ: 今天早上我和朋友一起去公园散步… (Ctrl+Enter để hiện Pinyin ngay)">${escapeHtml(readerState.text || "")}</textarea>
        <div class="tdh-reader-ed-actions">
          <div class="tdh-reader-ed-left">
            <button type="button" class="btn-pill primary" data-rd-act="render">Hiện Pinyin</button>
            <button type="button" class="btn-pill" data-rd-act="library" aria-expanded="${readerState.libOpen ? "true" : "false"}">📚 Thư viện truyện</button>
            <button type="button" class="btn-pill" data-rd-act="sample">Nạp đoạn mẫu</button>
            <button type="button" class="btn-pill" data-rd-act="clear">Xóa</button>
          </div>
          <span class="tdh-reader-saved-note">Tự lưu nháp trên máy</span>
        </div>
      </div>
      <div id="readerLibHost">${renderReaderLibraryHtml()}</div>
      <div id="readerStoryHost">${renderReaderStoryHeadHtml()}</div>
      <div id="readerOutputHost" class="tdh-reader-output">
        ${renderReaderOutputHtml()}
      </div>
    </div>`;
}

function openReaderModal() {
  const m = document.getElementById("readerModal");
  if (!m || !readerState) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  m.classList.remove("hidden");
  renderReaderModal();
  if (readerState.storyId && !readerStories()) readerEnsureStories().then(() => { if (isReaderOpen()) renderReaderLibraryOnly(); });
  if (!window.EXTENDED_DICT || !window.HANVIET_CHAR_MAP) {
    Promise.all([
      typeof ensureExtendedDict === "function" ? ensureExtendedDict() : Promise.resolve(true),
      typeof ensureHanVietData === "function" ? ensureHanVietData() : Promise.resolve(true),
    ]).then(() => {
      _readerWordMetaCache.clear();
      if (isReaderOpen()) renderReaderOutputOnly();
    });
  }
}

// Click: mở/đóng hộp Đọc bất kỳ và các nút trong #readerModal. Trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleReaderClick(e) {
  if (e.target.closest("[data-open-reader]")) {
    openReaderModal();
    return true;
  }
  if (e.target.id === "btnCloseReader" || e.target.id === "readerModal") {
    closeReaderModal();
    return true;
  }
  if (!readerState || !isReaderOpen()) return false;

  const chk = e.target.closest("#rdOptPinyin, #rdOptHanViet, #rdOptUnknown");
  if (chk) {
    if (chk.id === "rdOptPinyin") readerState.showPinyin = chk.checked;
    else if (chk.id === "rdOptHanViet") readerState.showHanViet = chk.checked;
    else readerState.highlightUnknown = chk.checked;
    readerSavePrefs();
    renderReaderOutputOnly();
    return true;
  }

  const rateBtn = e.target.closest("[data-rd-rate]");
  if (rateBtn) {
    readerState.rate = Number(rateBtn.dataset.rdRate) === 0.8 ? 0.8 : 1.0;
    readerSavePrefs();
    renderReaderOutputOnly();
    return true;
  }

  const sentBtn = e.target.closest("[data-rd-speak-sent]");
  if (sentBtn) {
    const idx = Number(sentBtn.dataset.rdSpeakSent);
    const txt = readerState.sentences && readerState.sentences[idx];
    if (txt) speak(txt, readerState.rate);
    return true;
  }

  const wordSpeakBtn = e.target.closest("[data-rd-speak-word]");
  if (wordSpeakBtn) {
    speak(wordSpeakBtn.dataset.rdSpeakWord, readerState.rate);
    return true;
  }

  const saveBtn = e.target.closest("[data-rd-save]");
  if (saveBtn) {
    const hz = saveBtn.dataset.rdSave;
    if (hz) {
      const idx = state.savedWords.findIndex((w) => w.hanzi === hz);
      if (idx >= 0) {
        state.savedWords.splice(idx, 1);
      } else {
        const entry = typeof lookupDictEntry === "function" ? lookupDictEntry(hz) : null;
        state.savedWords.unshift({
          hanzi: hz,
          pinyin: entry ? entry.pinyin : "",
          vi: entry ? entry.vi : "",
          source: "Đọc bất kỳ",
        });
      }
      saveState();
      updateHeaderStats();
      renderReaderOutputOnly();
    }
    return true;
  }

  const lvBtn = e.target.closest("[data-rd-lib-level]");
  if (lvBtn) {
    const L = Number(lvBtn.dataset.rdLibLevel);
    readerState.libLevel = [1, 2, 3, 4].includes(L) ? L : 0;
    renderReaderLibraryOnly();
    return true;
  }

  const storyBtn = e.target.closest("[data-rd-story]");
  if (storyBtn) {
    const st = readerFindStory(storyBtn.dataset.rdStory);
    if (st) {
      readerStopSpeech();
      readerState.text = String(st.zh || "").slice(0, READER_MAX_CHARS);
      readerState.renderedText = readerState.text;
      readerState.storyId = st.id;
      readerState.libOpen = false;
      const inp = document.getElementById("readerTextInput");
      if (inp) inp.value = readerState.text;
      const libBtn = document.querySelector("[data-rd-act='library']");
      if (libBtn) libBtn.setAttribute("aria-expanded", "false");
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderLibraryOnly();
      renderReaderOutputOnly();
      const head = document.getElementById("readerStoryHost");
      if (head && typeof head.scrollIntoView === "function") head.scrollIntoView({ block: "start" });
    }
    return true;
  }

  const actBtn = e.target.closest("[data-rd-act]");
  if (actBtn) {
    const act = actBtn.dataset.rdAct;
    const inp = document.getElementById("readerTextInput");
    if (act === "render") {
      readerStopSpeech();
      const raw = inp ? inp.value : readerState.text;
      readerState.text = String(raw || "").slice(0, READER_MAX_CHARS);
      readerState.renderedText = readerState.text;
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "sample") {
      readerStopSpeech();
      readerState.text = READER_SAMPLE_TEXT;
      readerState.renderedText = READER_SAMPLE_TEXT;
      if (inp) inp.value = READER_SAMPLE_TEXT;
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "clear") {
      readerStopSpeech();
      readerState.text = "";
      readerState.renderedText = "";
      if (inp) inp.value = "";
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "library") {
      readerState.libOpen = !readerState.libOpen;
      actBtn.setAttribute("aria-expanded", readerState.libOpen ? "true" : "false");
      renderReaderLibraryOnly();
      if (readerState.libOpen && !readerStories()) {
        readerEnsureStories().then(() => { if (isReaderOpen()) renderReaderLibraryOnly(); });
      }
    } else if (act === "speak-all") {
      if (readerState.speaking) {
        readerStopSpeech();
        actBtn.textContent = "▶ Đọc cả đoạn";
      } else {
        readerSpeakSentenceList(readerState.sentences, readerState.rate);
      }
    }
    return true;
  }

  return false;
}
