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
        saveDeck: String(raw.saveDeck || "").slice(0, 80),
        saveDeckFor: String(raw.saveDeckFor || "").slice(0, 60),
      };
    }
  } catch (e) {}
  return { text: "", showPinyin: true, showHanViet: false, highlightUnknown: true, rate: 1.0, storyId: "", saveDeck: "", saveDeckFor: "" };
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
      saveDeck: String(readerState.saveDeck || "").slice(0, 80),
      saveDeckFor: String(readerState.saveDeckFor || "").slice(0, 60),
    }));
  } catch (e) {}
}

function readerPassageKey(text) {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, 48);
}

function readerDefaultDeckName() {
  if (!readerState) return "Đọc bất kỳ";
  const txt = String(readerState.renderedText || readerState.text || "").trim();
  const st = readerFindStory(readerState.storyId);
  if (st && st.title && String(readerState.renderedText || "") === String(st.zh || "")) {
    return `Bài đọc: ${st.title}`;
  }
  if (!txt) return "Đọc bất kỳ";
  const firstLine = txt.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || txt;
  const cleaned = firstLine.replace(/^[“"「『《【(\s]+/, "").trim();
  const clauseMatch = cleaned.match(/^([^。！？!?；;，,]{3,16})/);
  const snippet = (clauseMatch ? clauseMatch[1] : cleaned.slice(0, 14)).trim();
  return snippet ? `Bài đọc: ${snippet}${cleaned.length > snippet.length && !clauseMatch ? "…" : ""}` : "Đọc bất kỳ";
}

function readerGetSaveDeckName() {
  if (!readerState) return "Đọc bất kỳ";
  const curKey = readerPassageKey(readerState.renderedText || readerState.text);
  const custom = String(readerState.saveDeck || "").trim();
  if (custom && (!readerState.saveDeckFor || readerState.saveDeckFor === curKey)) {
    return custom;
  }
  return readerDefaultDeckName();
}

function readerSetSaveDeckName(name) {
  if (!readerState) return;
  const clean = String(name || "").trim().slice(0, 80);
  readerState.saveDeck = clean;
  readerState.saveDeckFor = clean ? readerPassageKey(readerState.renderedText || readerState.text) : "";
  readerSavePrefs();
  readerSyncDeckBarUi();
}

function readerCountWordsInDeck(deckName) {
  const target = String(deckName || "").trim();
  if (!target || typeof getAllNotebookWords !== "function") return 0;
  return getAllNotebookWords().filter((w) => (String(w.source || "Tự thêm").trim() || "Tự thêm") === target).length;
}

function readerSyncDeckBarUi() {
  if (!readerState || !isReaderOpen()) return;
  const deck = readerGetSaveDeckName();
  const inp = document.getElementById("rdSaveDeckInput");
  if (inp && document.activeElement !== inp) inp.value = deck;
  const btn = document.getElementById("rdOpenDeckNbBtn");
  if (btn) {
    const cnt = readerCountWordsInDeck(deck);
    btn.textContent = cnt ? `Xem bài (${cnt})` : "Mở Sổ tay";
  }
}

function readerPickZhVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  // Ưu tiên giọng zh-CN cài sẵn trên máy (localService) vì hỗ trợ onboundary khớp từng từ 100% và chạy offline.
  const localCn = voices.find((v) => v.localService && /^zh(-cn|-hans)?$/i.test(v.lang || ""));
  if (localCn) return localCn;
  const localZh = voices.find((v) => v.localService && /^zh\b/i.test(v.lang || ""));
  if (localZh) return localZh;
  return typeof pickZhVoice === "function"
    ? pickZhVoice()
    : (voices.find((v) => /^zh/i.test(v.lang || "")) || null);
}

function readerSyncSpeechUi() {
  if (!readerState) return;
  const isAll = Boolean(readerState.speaking && readerState.speakMode === "all");
  const playBtn = document.querySelector("[data-rd-act='speak-all']");
  if (playBtn) {
    playBtn.textContent = isAll ? "■ Dừng đọc" : "▶ Đọc cả đoạn";
    playBtn.classList.toggle("is-speaking", isAll);
    playBtn.setAttribute("aria-pressed", isAll ? "true" : "false");
  }
  document.querySelectorAll("[data-rd-rate]").forEach((btn) => {
    const isAct = Number(btn.dataset.rdRate) === readerState.rate;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-pressed", isAct ? "true" : "false");
  });
}

function readerClearSpeechHighlight() {
  const paper = document.getElementById("readerRenderedPaper");
  if (paper) {
    paper.querySelectorAll(".tdh-rd-sent.is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    paper.querySelectorAll(".tdh-rd-sent-play.is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    paper.querySelectorAll(".is-reading").forEach((el) => el.classList.remove("is-reading"));
  }
  if (readerState) {
    readerState.activeSentIdx = -1;
    readerState.activeCharStart = -1;
    readerState.activeCharEnd = -1;
  }
}

function readerScrollElIntoViewIfNeeded(el) {
  if (!el || typeof el.getBoundingClientRect !== "function") return;
  const modalCard = document.querySelector("#readerModal .modal-card");
  const rect = el.getBoundingClientRect();
  if (modalCard) {
    const cRect = modalCard.getBoundingClientRect();
    const padTop = 76;
    const padBot = 36;
    if (rect.top < cRect.top + padTop || rect.bottom > cRect.bottom - padBot) {
      try { el.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
  } else if (rect.top < 60 || rect.bottom > window.innerHeight - 40) {
    try { el.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
  }
}

function readerApplySpeechHighlight(sentIdx, charStart, charEnd, shouldScroll) {
  if (!readerState) return;
  readerState.activeSentIdx = sentIdx;
  readerState.activeCharStart = typeof charStart === "number" ? charStart : -1;
  readerState.activeCharEnd = typeof charEnd === "number" ? charEnd : -1;

  const paper = document.getElementById("readerRenderedPaper");
  if (!paper) return;

  const sentEl = paper.querySelector(`.tdh-rd-sent[data-rd-sent-idx="${sentIdx}"]`);
  paper.querySelectorAll(".tdh-rd-sent.is-speaking").forEach((el) => {
    if (el !== sentEl) el.classList.remove("is-speaking");
  });
  paper.querySelectorAll(".tdh-rd-sent-play.is-speaking").forEach((el) => el.classList.remove("is-speaking"));
  if (!sentEl) return;
  sentEl.classList.add("is-speaking");
  const sentPlayBtn = sentEl.querySelector(".tdh-rd-sent-play");
  if (sentPlayBtn) sentPlayBtn.classList.add("is-speaking");

  if (typeof charStart !== "number" || charStart < 0) {
    paper.querySelectorAll(".is-reading").forEach((el) => el.classList.remove("is-reading"));
    if (shouldScroll) readerScrollElIntoViewIfNeeded(sentEl.querySelector("[data-rd-cs]") || sentEl);
    return;
  }

  let rangeStart = charStart;
  let rangeEnd = typeof charEnd === "number" && charEnd > charStart ? charEnd : charStart;
  const units = sentEl.querySelectorAll(".tdh-rd-cell[data-rd-cs], .tdh-rd-plain-word[data-rd-cs]");
  const matched = [];

  if (rangeEnd > rangeStart) {
    for (let i = 0; i < units.length; i++) {
      const cs = Number(units[i].dataset.rdCs);
      const ce = Number(units[i].dataset.rdCe);
      if (cs < rangeEnd && ce > rangeStart) matched.push(units[i]);
    }
  } else {
    // Fallback khi trình duyệt phát onboundary nhưng không trả về charLength (>0)
    const toks = sentEl.querySelectorAll(".tdh-rd-tok[data-rd-cs]");
    for (let i = 0; i < toks.length; i++) {
      const tcs = Number(toks[i].dataset.rdCs);
      const tce = Number(toks[i].dataset.rdCe);
      if (tcs === rangeStart && tce > tcs) {
        rangeEnd = tce;
        break;
      }
    }
    for (let i = 0; i < units.length; i++) {
      const cs = Number(units[i].dataset.rdCs);
      const ce = Number(units[i].dataset.rdCe);
      if (rangeEnd > rangeStart) {
        if (cs < rangeEnd && ce > rangeStart) matched.push(units[i]);
      } else if (cs <= rangeStart && rangeStart < ce) {
        matched.push(units[i]);
      }
    }
  }

  if (!matched.length) return;
  paper.querySelectorAll(".is-reading").forEach((el) => el.classList.remove("is-reading"));
  for (let i = 0; i < matched.length; i++) matched[i].classList.add("is-reading");
  if (shouldScroll) readerScrollElIntoViewIfNeeded(matched[0]);
}

function readerStopSpeech() {
  if (readerState) {
    readerState.speaking = false;
    readerState.speakMode = "";
    readerState.speakSeq = (readerState.speakSeq || 0) + 1;
    readerState._activeUtter = null;
    if (readerState._speakTimer) {
      clearTimeout(readerState._speakTimer);
      readerState._speakTimer = null;
    }
  }
  readerClearSpeechHighlight();
  readerSyncSpeechUi();
  if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function readerSpeakFrom(startIdx, singleOnly) {
  readerStopSpeech();
  if (!readerState) return;
  const list = Array.isArray(readerState.sentences) ? readerState.sentences : [];
  const start = Math.max(0, Number(startIdx) || 0);
  if (!list.length || start >= list.length) return;

  const spd = Number(readerState.rate) === 0.8 ? 0.8 : 1.0;
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    const txt = singleOnly ? list[start] : list.slice(start).join(" ");
    if (typeof speak === "function") speak(txt, spd);
    return;
  }

  if (typeof touchStudyDay === "function") touchStudyDay();
  if (typeof stopDialoguePlayback === "function") stopDialoguePlayback(true);

  const seq = ++readerState.speakSeq;
  readerState.speaking = true;
  readerState.speakMode = singleOnly ? "sent" : "all";
  readerSyncSpeechUi();

  const voice = readerPickZhVoice();
  let curIdx = start;

  const finishIfCurrent = () => {
    if (!readerState || readerState.speakSeq !== seq) return;
    readerState.speaking = false;
    readerState.speakMode = "";
    readerState._activeUtter = null;
    readerClearSpeechHighlight();
    readerSyncSpeechUi();
  };

  const speakNext = () => {
    if (!readerState || readerState.speakSeq !== seq) return;
    if (curIdx >= list.length || (singleOnly && curIdx > start)) {
      finishIfCurrent();
      return;
    }
    const idx = curIdx;
    const text = String(list[idx] || "");
    if (!/[\u4e00-\u9fff]/.test(text)) {
      curIdx += 1;
      speakNext();
      return;
    }

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = spd;
    if (voice) u.voice = voice;
    readerState._activeUtter = u;

    u.onstart = () => {
      if (!readerState || readerState.speakSeq !== seq) return;
      readerApplySpeechHighlight(idx, -1, -1, true);
    };
    u.onboundary = (ev) => {
      if (!readerState || readerState.speakSeq !== seq) return;
      if (ev && ev.name === "sentence") return;
      const ci = ev && typeof ev.charIndex === "number" ? ev.charIndex : -1;
      if (ci < 0) return;
      const cl = ev && typeof ev.charLength === "number" && ev.charLength > 0 ? ev.charLength : 0;
      readerApplySpeechHighlight(idx, ci, cl > 0 ? ci + cl : ci, true);
    };
    u.onend = () => {
      if (!readerState || readerState.speakSeq !== seq) return;
      curIdx += 1;
      if (singleOnly || curIdx >= list.length) {
        finishIfCurrent();
      } else {
        readerState._speakTimer = setTimeout(speakNext, 45);
      }
    };
    u.onerror = () => {
      if (!readerState || readerState.speakSeq !== seq) return;
      curIdx += 1;
      if (singleOnly || curIdx >= list.length) {
        finishIfCurrent();
      } else {
        readerState._speakTimer = setTimeout(speakNext, 45);
      }
    };

    try {
      window.speechSynthesis.speak(u);
    } catch (e) {
      finishIfCurrent();
    }
  };

  readerState._speakTimer = setTimeout(speakNext, 35);
}

function readerSpeakSentenceList(sentences, rate) {
  if (!readerState) return;
  if (typeof rate === "number") readerState.rate = rate === 0.8 ? 0.8 : 1.0;
  if (Array.isArray(sentences) && sentences !== readerState.sentences) {
    readerState.sentences = sentences.map((s) => String(s || ""));
  }
  readerSpeakFrom(0, false);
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
    speakMode: "",
    speakSeq: 0,
    activeSentIdx: -1,
    activeCharStart: -1,
    activeCharEnd: -1,
    _activeUtter: null,
    _speakTimer: null,
    sentences: [],
    storyId: p.storyId,
    saveDeck: p.saveDeck || "",
    saveDeckFor: p.saveDeckFor || "",
    libOpen: false,
    libLevel: 0,
  };
  if (!_readerInputWired) {
    _readerInputWired = true;
    document.addEventListener("input", (e) => {
      if (!e.target || !readerState) return;
      if (e.target.id === "readerTextInput") {
        let val = String(e.target.value || "");
        if (val.length > READER_MAX_CHARS) {
          val = val.slice(0, READER_MAX_CHARS);
          e.target.value = val;
        }
        readerState.text = val;
        readerSavePrefs();
        refreshReaderCounter();
      } else if (e.target.id === "rdSaveDeckInput") {
        const clean = String(e.target.value || "").slice(0, 80);
        readerState.saveDeck = clean;
        readerState.saveDeckFor = clean.trim() ? readerPassageKey(readerState.renderedText || readerState.text) : "";
        readerSavePrefs();
        const btn = document.getElementById("rdOpenDeckNbBtn");
        if (btn) {
          const cnt = readerCountWordsInDeck(readerGetSaveDeckName());
          btn.textContent = cnt ? `Xem bài (${cnt})` : "Mở Sổ tay";
        }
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
      let utf16Offset = 0;
      for (let ti = 0; ti < toks.length; ti++) {
        const tk = toks[ti];
        if (!tk.isWord && !/[\u4e00-\u9fff]/.test(tk.text)) {
          const segRe = /[A-Za-z0-9]+|[^A-Za-z0-9]+/g;
          let sm;
          while ((sm = segRe.exec(tk.text)) !== null) {
            const part = sm[0];
            const cs = utf16Offset;
            const ce = cs + part.length;
            utf16Offset = ce;
            if (/^[A-Za-z0-9]+$/.test(part)) {
              tokHtmlParts.push(`<span class="tdh-rd-plain tdh-rd-plain-word" data-rd-cs="${cs}" data-rd-ce="${ce}">${escapeHtml(part)}</span>`);
            } else {
              tokHtmlParts.push(`<span class="tdh-rd-plain">${escapeHtml(part)}</span>`);
            }
          }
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

        const tokStart = utf16Offset;
        const charSpans = [];
        for (let ci = 0; ci < meta.chars.length; ci++) {
          const item = meta.chars[ci];
          const cs = utf16Offset;
          const ce = cs + item.ch.length;
          utf16Offset = ce;
          if (!item.isCjk) {
            charSpans.push(`<span class="tdh-rd-cell" data-rd-cs="${cs}" data-rd-ce="${ce}"><span class="tdh-rd-hz">${escapeHtml(item.ch)}</span></span>`);
          } else {
            const pyHtml = readerState.showPinyin
              ? `<span class="tdh-rd-py ${item.tone || "tone-t0"}">${escapeHtml(item.py || "")}</span>`
              : "";
            const hvHtml = readerState.showHanViet
              ? `<span class="tdh-rd-hv">${escapeHtml(item.hv || "·")}</span>`
              : "";
            charSpans.push(`<span class="tdh-rd-cell" data-rd-cs="${cs}" data-rd-ce="${ce}">${pyHtml}<span class="tdh-rd-hz zh ${item.tone || "tone-t0"}">${escapeHtml(item.ch)}</span>${hvHtml}</span>`);
          }
        }
        const tokEnd = utf16Offset;
        const unknownCls = (!isKnown && readerState.highlightUnknown) ? " is-unknown" : "";
        if (tk.isWord && entry) {
          tokHtmlParts.push(`<span class="hz-dict-word tdh-rd-tok${unknownCls}" data-rd-cs="${tokStart}" data-rd-ce="${tokEnd}" data-dict-word="${escapeHtml(tk.text)}" title="Chạm xem nghĩa &amp; lưu: ${escapeHtml(tk.text)}">${charSpans.join("")}</span>`);
        } else {
          const firstCh = (meta.chars.find((c) => c.isCjk) || {}).ch || tk.text;
          tokHtmlParts.push(`<span class="tdh-rd-tok is-nodict${unknownCls}" data-rd-cs="${tokStart}" data-rd-ce="${tokEnd}" data-inspect-char="${escapeHtml(firstCh)}" title="Bấm xem chữ ${escapeHtml(firstCh)}">${charSpans.join("")}</span>`);
        }
      }

      const speakBtn = speakIdx >= 0
        ? `<button type="button" class="tdh-rd-sent-play" data-rd-speak-sent="${speakIdx}" title="Đọc câu này" aria-label="Đọc câu ${speakIdx + 1}">🔊</button>`
        : "";
      const sentAttr = speakIdx >= 0 ? ` data-rd-sent-idx="${speakIdx}"` : "";
      sentHtmlParts.push(`<span class="tdh-rd-sent"${sentAttr}>${tokHtmlParts.join("")}${speakBtn}</span>`);
    }
    paraHtmlParts.push(`<div class="tdh-rd-para">${sentHtmlParts.join("")}</div>`);
  }

  readerState.sentences = sentencesForSpeech;
  const pctKnown = totalWords > 0 ? Math.round((knownWords / totalWords) * 100) : 0;
  const tradWarn = hasTrad
    ? `<div class="tdh-rd-warn" role="status">⚠ Phát hiện chữ <b>Phồn thể</b> — web ưu tiên giáo trình HSK Giản thể nên chưa hỗ trợ đầy đủ, nhưng vẫn tách các từ có trong từ điển.</div>`
    : "";

  const activeSaveDeck = readerGetSaveDeckName();
  const savedInDeckCount = readerCountWordsInDeck(activeSaveDeck);
  const deckSuggestions = typeof getNotebookDeckNames === "function" ? getNotebookDeckNames() : [];
  const deckBarHtml = `
    <div class="tdh-rd-deckbar">
      <label class="tdh-rd-deckbar-lbl" for="rdSaveDeckInput">📁 Lưu từ bài này vào:</label>
      <div class="tdh-rd-deckbar-ctrl">
        <input type="text" id="rdSaveDeckInput" class="text-input tdh-rd-deck-input" list="rdDeckDatalist" value="${escapeHtml(activeSaveDeck)}" placeholder="Nhập tên bài riêng trong Sổ tay..." maxlength="80" autocomplete="off" />
        <datalist id="rdDeckDatalist">${deckSuggestions.map((d) => `<option value="${escapeHtml(d)}">`).join("")}</datalist>
        <button type="button" class="btn-pill tdh-rd-new-deck-btn" data-rd-act="new-deck" title="Tạo tên bài mới cho bài đọc này">＋ Bài mới</button>
        <button type="button" class="btn-pill tdh-rd-open-nb-btn" id="rdOpenDeckNbBtn" data-rd-act="open-deck-nb" title="Mở bài này trong Sổ tay">${savedInDeckCount ? `Xem bài (${savedInDeckCount})` : "Mở Sổ tay"}</button>
      </div>
    </div>`;

  const unknownCards = unknownList.length ? `
    <section class="tdh-rd-unknown-box">
      <div class="tdh-rd-unknown-head">
        <strong>Từ mới trong đoạn (${unknownList.length}${unknownList.length >= 60 ? "+" : ""} từ)</strong>
        <span class="tdh-rd-unknown-sub">Bấm ☆ để lưu ngay vào bài “<b>${escapeHtml(activeSaveDeck)}</b>”</span>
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
                <button type="button" class="tdh-rd-save-btn${saved ? " is-saved" : ""}" data-rd-save="${escapeHtml(w.hanzi)}" title="${saved ? "Bỏ khỏi Sổ tay" : `Lưu vào bài “${escapeHtml(activeSaveDeck)}”`}" aria-label="Lưu vào Sổ tay">${saved ? "★" : "☆"}</button>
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
        <div class="tdh-rd-rate" role="group" aria-label="Tốc độ đọc">
          <button type="button" class="btn-pill tdh-rd-rate-btn${readerState.rate === 0.8 ? " active" : ""}" data-rd-rate="0.8" aria-pressed="${readerState.rate === 0.8 ? "true" : "false"}" title="Đọc chậm 0.8×">0.8×</button>
          <button type="button" class="btn-pill tdh-rd-rate-btn${readerState.rate === 1.0 ? " active" : ""}" data-rd-rate="1.0" aria-pressed="${readerState.rate === 1.0 ? "true" : "false"}" title="Đọc bình thường 1.0×">1.0×</button>
        </div>
        <button type="button" class="btn-pill primary${readerState.speaking && readerState.speakMode === "all" ? " is-speaking" : ""}" data-rd-act="speak-all" aria-pressed="${readerState.speaking && readerState.speakMode === "all" ? "true" : "false"}" ${sentencesForSpeech.length ? "" : "disabled"}>${readerState.speaking && readerState.speakMode === "all" ? "■ Dừng đọc" : "▶ Đọc cả đoạn"}</button>
      </div>
    </div>
    ${deckBarHtml}
    ${tradWarn}
    <article class="tdh-rd-paper" id="readerRenderedPaper" aria-label="Văn bản có Pinyin">
      ${paraHtmlParts.join("")}
    </article>
    <p class="tdh-rd-hint">Mẹo: chạm bất kỳ từ nào để xem nghĩa + chọn/tạo bài lưu Sổ tay, hoặc bấm 🔊 cuối mỗi câu để nghe riêng câu đó.</p>
    ${unknownCards}`;
}

function renderReaderOutputOnly() {
  const out = document.getElementById("readerOutputHost");
  if (!out || !readerState) return;
  out.innerHTML = renderReaderOutputHtml();
  const head = document.getElementById("readerStoryHost");
  if (head) head.innerHTML = renderReaderStoryHeadHtml();
  if (readerState.speaking && readerState.activeSentIdx >= 0) {
    readerApplySpeechHighlight(readerState.activeSentIdx, readerState.activeCharStart, readerState.activeCharEnd, false);
  }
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
    const nextRate = Number(rateBtn.dataset.rdRate) === 0.8 ? 0.8 : 1.0;
    const changed = readerState.rate !== nextRate;
    readerState.rate = nextRate;
    readerSavePrefs();
    readerSyncSpeechUi();
    if (changed && readerState.speaking && readerState.activeSentIdx >= 0) {
      readerSpeakFrom(readerState.activeSentIdx, readerState.speakMode === "sent");
    }
    return true;
  }

  const sentBtn = e.target.closest("[data-rd-speak-sent]");
  if (sentBtn) {
    const idx = Number(sentBtn.dataset.rdSpeakSent);
    if (readerState.speaking && readerState.speakMode === "sent" && readerState.activeSentIdx === idx) {
      readerStopSpeech();
    } else if (readerState.sentences && readerState.sentences[idx]) {
      readerSpeakFrom(idx, true);
    }
    return true;
  }

  const wordSpeakBtn = e.target.closest("[data-rd-speak-word]");
  if (wordSpeakBtn) {
    readerStopSpeech();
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
        const deckName = readerGetSaveDeckName();
        state.savedWords.unshift({
          hanzi: hz,
          pinyin: entry ? entry.pinyin : "",
          vi: entry ? entry.vi : "",
          source: deckName,
          addedAt: Date.now(),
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
      readerState.saveDeck = "";
      readerState.saveDeckFor = "";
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
      const nextText = String(raw || "").slice(0, READER_MAX_CHARS);
      if (readerPassageKey(nextText) !== readerPassageKey(readerState.renderedText)) {
        readerState.saveDeck = "";
        readerState.saveDeckFor = "";
      }
      readerState.text = nextText;
      readerState.renderedText = nextText;
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "sample") {
      readerStopSpeech();
      readerState.text = READER_SAMPLE_TEXT;
      readerState.renderedText = READER_SAMPLE_TEXT;
      readerState.saveDeck = "";
      readerState.saveDeckFor = "";
      if (inp) inp.value = READER_SAMPLE_TEXT;
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "clear") {
      readerStopSpeech();
      readerState.text = "";
      readerState.renderedText = "";
      readerState.saveDeck = "";
      readerState.saveDeckFor = "";
      if (inp) inp.value = "";
      readerSavePrefs();
      refreshReaderCounter();
      renderReaderOutputOnly();
    } else if (act === "new-deck") {
      const dInp = document.getElementById("rdSaveDeckInput");
      if (dInp) {
        dInp.value = "";
        dInp.focus();
        dInp.placeholder = "Gõ tên bài mới (vd: Bài đọc 1)...";
      }
      readerState.saveDeck = "";
      readerState.saveDeckFor = "";
      readerSavePrefs();
    } else if (act === "open-deck-nb") {
      const targetDeck = readerGetSaveDeckName();
      closeReaderModal();
      if (typeof nbOpenDeckInNotebook === "function") {
        nbOpenDeckInNotebook(readerCountWordsInDeck(targetDeck) ? targetDeck : "");
      } else {
        const openBtn = document.getElementById("btnOpenNotebook");
        if (openBtn) openBtn.click();
      }
    } else if (act === "library") {
      readerState.libOpen = !readerState.libOpen;
      actBtn.setAttribute("aria-expanded", readerState.libOpen ? "true" : "false");
      renderReaderLibraryOnly();
      if (readerState.libOpen && !readerStories()) {
        readerEnsureStories().then(() => { if (isReaderOpen()) renderReaderLibraryOnly(); });
      }
    } else if (act === "speak-all") {
      if (readerState.speaking && readerState.speakMode === "all") {
        readerStopSpeech();
      } else {
        readerSpeakFrom(0, false);
      }
    }
    return true;
  }

  return false;
}
