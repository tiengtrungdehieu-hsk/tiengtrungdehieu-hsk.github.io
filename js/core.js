// Tiếng Trung Dễ Hiểu · js/core.js — Lõi dùng chung: hằng số sách (BOOK_META…), curriculum, nạp dữ liệu lười (loadDataScriptOnce, ensureBookLoaded…), icon ICO, ngày/streak, loadState/state và các biến trạng thái (vocabLabState, toolsState, memoState…), pinyin & thanh điệu, ảnh từ vựng, saveState, escapeHtml, tô màu chữ Hán, âm thanh, touchStudyDay/addXp, trình phát bài khóa, đóng vai, speak, getCurrentBook/Lesson, bộ nhớ đệm bài tập khó; cuối tệp: renderTabContent, setView, selectBook, selectLesson, renderAll, setFirstUnfilledCloze, computeCharDiffHtml.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - ui.js: updateHeaderStats, closeMobileDrawer, applyTheme, applyAppearance, renderStaticUiLabels
//   - home.js: syncTopNav, renderHomeView, renderBookView, renderLessonView
//   - lesson.js: renderStudyTab, renderGrammarTab
//   - vocab.js: renderVocabLabTab, redrawWritePad, resetVocabLabForLesson
//   - workbook.js: renderWorkbookTab, renderSkillsTab
//   - tools.js: _charIndexCache, _dictMapCache, getCharIndex, stopFcStrokeAnim, memoKey, redrawStudyMemo … (+2)
//   - cloud.js: scheduleCloudSync
//   - shadowing.js: teardownShadowingPlayback, openShadowingView, renderShadowingView
//   - exams.js: flushExamDraftNow, teardownExamPlayback, openExamsView, renderExamsView
"use strict";

const STORE_KEY = "hoangu_hsk30_v1";
const BOOK_ORDER = ["hsk1", "hsk2", "hsk3", "hsk4a", "hsk4b"];
const BOOK_META = {
  hsk1:  { id: "hsk1",  shortName: "HSK 1",        name: "HSK 1 (新HSK教程 1)",          badge: "Sơ cấp · Cấp 1",      totalLessons: 15, lessonOffset: 0,  dataSrc: "data/hsk1_data.js",  textSrc: "data/textbook_texts_hsk1.js" },
  hsk2:  { id: "hsk2",  shortName: "HSK 2",        name: "HSK 2 (新HSK教程 2)",          badge: "Sơ cấp · Cấp 2",      totalLessons: 15, lessonOffset: 0,  dataSrc: "data/hsk2_data.js",  textSrc: "data/textbook_texts_hsk2.js" },
  hsk3:  { id: "hsk3",  shortName: "HSK 3",        name: "HSK 3 (新HSK教程 3)",          badge: "Trung cấp · Cấp 3",   totalLessons: 18, lessonOffset: 0,  dataSrc: "data/hsk3_data.js",  textSrc: "data/textbook_texts_hsk3.js" },
  hsk4a: { id: "hsk4a", shortName: "HSK 4 Thượng", name: "HSK 4 Thượng (新HSK教程 4上)", badge: "Trung cao · Cấp 4上", totalLessons: 10, lessonOffset: 0,  dataSrc: "data/hsk4a_data.js", textSrc: "data/textbook_texts_hsk4a.js" },
  hsk4b: { id: "hsk4b", shortName: "HSK 4 Hạ",     name: "HSK 4 Hạ (新HSK教程 4下)",     badge: "Trung cao · Cấp 4下", totalLessons: 10, lessonOffset: 10, dataSrc: "data/hsk4b_data.js", textSrc: "data/textbook_texts_hsk4b.js" },
};
let TOTAL_LESSONS; // trước là const; gán trong initCore() (chạy lúc DOMContentLoaded)
function formatLessonDisplayNum(bookId, lessonNum) {
  const offset = (BOOK_META[bookId] && BOOK_META[bookId].lessonOffset) || 0;
  return String(Number(lessonNum || 1) + offset).padStart(2, "0");
}
let curriculum; // trước là const; gán trong initCore() (chạy lúc DOMContentLoaded)

/* On-demand lazy loader for heavy/per-book offline data scripts (100% file:// safe) */
const DATA_ASSET_VER = "20261231a";
const _lazyScriptCache = {};
function loadDataScriptOnce(src) {
  if (_lazyScriptCache[src]) return _lazyScriptCache[src];
  _lazyScriptCache[src] = new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = (location.protocol !== "file:" && !String(src).includes("?"))
      ? `${src}?v=${DATA_ASSET_VER}`
      : src;
    s.onload = () => {
      if (typeof _charIndexCache !== "undefined") _charIndexCache = null;
      if (typeof _dictMapCache !== "undefined") _dictMapCache = null;
      resolve(true);
    };
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
  return _lazyScriptCache[src];
}
function countCompletedForBook(bookId) {
  const prefix = `${bookId}-`;
  let n = 0;
  if (state && state.completed) {
    for (const k in state.completed) {
      if (k.startsWith(prefix) && state.completed[k]) n++;
    }
  }
  return n;
}
function ensureBookLoaded(bookId) {
  const meta = BOOK_META[bookId];
  if (!meta) return Promise.resolve(false);
  const jobs = [];
  if (!curriculum[bookId]) jobs.push(loadDataScriptOnce(meta.dataSrc));
  if (!(window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[`${bookId}-1`])) {
    jobs.push(loadDataScriptOnce(meta.textSrc));
  }
  return jobs.length ? Promise.all(jobs).then((res) => res.every(Boolean)) : Promise.resolve(true);
}
function ensureAllBooksLoaded() {
  return Promise.all(BOOK_ORDER.map((id) => ensureBookLoaded(id)));
}
function ensureVocabImages() {
  return window.VOCAB_IMAGE_MAP ? Promise.resolve(true) : loadDataScriptOnce("data/vocab_images.js");
}
const GRAMMAR_COMIC_BOOKS = { hsk1: "data/grammar_comics_hsk1.js", hsk2: "data/grammar_comics_hsk2.js", hsk3: "data/grammar_comics_hsk3.js", hsk4a: "data/grammar_comics_hsk4a.js", hsk4b: "data/grammar_comics_hsk4b.js" };
const grammarTabState = { mode: "comic" };
function ensureGrammarComics(bookId) {
  const src = GRAMMAR_COMIC_BOOKS[bookId];
  if (!src) return Promise.resolve(false);
  return (window.GRAMMAR_COMICS && window.GRAMMAR_COMICS[`${bookId}-1`])
    ? Promise.resolve(true)
    : loadDataScriptOnce(src);
}
/* Nét viết chữ Hán chia 64 mảnh data/strokes/sNN.js (phiếu 006, scripts/split_stroke_data.py):
   chữ ch nằm ở mảnh ch.codePointAt(0) % 64. Chỉ nạp mảnh chứa các chữ cần vẽ. */
const STROKE_SHARD_COUNT = 64;
const _strokeShardLoaded = {};
function strokeShardIdsFor(chars) {
  const ids = new Set();
  const text = Array.isArray(chars) ? chars.join("") : String(chars || "");
  for (const ch of text) {
    if (/[一-鿿]/.test(ch)) ids.add(ch.codePointAt(0) % STROKE_SHARD_COUNT);
  }
  return Array.from(ids);
}
// true khi mọi mảnh chứa các chữ này đã nạp xong (chữ không có dữ liệu nét vẫn tính là xong)
function strokeDataReadyFor(chars) {
  return strokeShardIdsFor(chars).every((i) => _strokeShardLoaded[i]);
}
function ensureStrokeData(chars) {
  const ids = strokeShardIdsFor(chars).filter((i) => !_strokeShardLoaded[i]);
  if (!ids.length) return Promise.resolve(true);
  return Promise.all(ids.map((i) => loadDataScriptOnce(`data/strokes/s${String(i).padStart(2, "0")}.js`).then((ok) => {
    if (ok) _strokeShardLoaded[i] = true;
    return ok;
  }))).then((res) => res.every(Boolean));
}
function ensureExtendedDict() {
  return window.EXTENDED_DICT ? Promise.resolve(true) : loadDataScriptOnce("data/extended_dict.js");
}
function ensureReferenceData() {
  return window.PINYIN_REF ? Promise.resolve(true) : loadDataScriptOnce("data/reference_data.js");
}
function ensureHanVietData() {
  return window.HANVIET_CHAR_MAP ? Promise.resolve(true) : loadDataScriptOnce("data/hanviet_data.js");
}
function ensureShadowingData() {
  return window.SHADOWING_VIDEOS ? Promise.resolve(true) : loadDataScriptOnce("data/shadowing_data.js");
}
function ensureExamsManifest() {
  return window.HSK_EXAMS_MANIFEST ? Promise.resolve(true) : loadDataScriptOnce("data/exams_manifest.js");
}
function ensureExamLevelData(examMeta) {
  if (!examMeta || !examMeta.id) return Promise.resolve(false);
  const map = window.HSK_EXAMS_DATA || {};
  if (map[examMeta.id]) return Promise.resolve(true);
  const src = examMeta.dataSrc || `data/exams_hsk${examMeta.levelNum || 1}.js`;
  return loadDataScriptOnce(src);
}
function getHanVietParts(hanzi) {
  const chars = Array.from(String(hanzi || "")).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  if (!chars.length) return [];
  const wordMap = window.HANVIET_WORD_MAP || {};
  if (Array.isArray(wordMap[hanzi]) && wordMap[hanzi].length === chars.length) {
    return wordMap[hanzi];
  }
  const charMap = window.HANVIET_CHAR_MAP || {};
  return chars.map((ch) => charMap[ch] || "");
}
function getHanVietLabel(hanzi) {
  return getHanVietParts(hanzi).filter(Boolean).join(" ");
}
function splitVocabPinyinForChars(hanzi, pinyin) {
  const chars = Array.from(String(hanzi || "")).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  if (!chars.length) return [];
  const primaryPy = String(pinyin || "").split("/")[0].trim();
  const cleanPy = stripMatchedLatinFromPinyin(hanzi, primaryPy);
  const rawSyls = cleanPy.match(PY_SYL_RE) || [];
  const exp = expandErhuaSyls(rawSyls, chars);
  if (exp.length === chars.length) return exp;
  return chars.map((_, idx) => (idx === 0 ? primaryPy : ""));
}

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initCore())

const _loadedOptionalFonts = new Set();
const OPTIONAL_FONT_URLS = {
  nunito: "https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800&display=swap",
  itim: "https://fonts.googleapis.com/css2?family=Itim&display=swap",
  lora: "https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&display=swap",
  "noto-serif": "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@500;600;700&display=swap",
  fangsong: "https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap",
  mashan: "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap",
};
function ensureOptionalFontLoaded(fontId) {
  const href = OPTIONAL_FONT_URLS[fontId];
  if (!href || _loadedOptionalFonts.has(fontId)) return;
  _loadedOptionalFonts.add(fontId);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/* Crisp inline Lucide-style SVG icons (100% offline-safe) */
const ICO = {
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/>',
  chart: '<line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="18" y1="20" x2="18" y2="4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.5-3.5"/>',
  bookmark: '<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21Z"/>',
  flame: '<path d="M12 2.5c.8 3.2 4 5.1 4 8.7a4 4 0 1 1-8 0c0-1.9.8-3.6 2-5.1.1 1.6 1.1 2.4 2 2.4-.6-1.7-.4-4 0-6Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 19.5V5.5"/><path d="M8 7h8"/>',
  layers: '<polygon points="12 3 3 8 12 13 21 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 18 12 23 21 18"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  slow: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  arrowRight: '<path d="M5 12h14"/><polyline points="13 6 19 12 13 18"/>',
  arrowLeft: '<path d="M19 12H5"/><polyline points="11 18 5 12 11 6"/>',
  focus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  repeat: '<polyline points="17 2 21 6 17 10"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.9 10.9 0 0 1 12 18.5C5.5 18.5 2 12 2 12a18 18 0 0 1 5.07-5.66"/><path d="M9.9 5.2A10.4 10.4 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a18 18 0 0 1-3.16 4.19"/><line x1="2" y1="2" x2="22" y2="22"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-6 6-2-2-5 5"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="14.5" cy="9.5" r="1.2"/><circle cx="15" cy="14" r="1.2"/>',
  puzzle: '<path d="M19.4 14.5A2.5 2.5 0 0 1 17 17h-2v2.4a1.6 1.6 0 0 1-3.2 0V17H9a2 2 0 0 1-2-2v-2.4H4.6a1.6 1.6 0 0 1 0-3.2H7V7a2 2 0 0 1 2-2h2.4V2.6a1.6 1.6 0 0 1 3.2 0V5H17a2 2 0 0 1 2 2v2.4h2.4a1.6 1.6 0 0 1 0 3.2H19Z"/>',
  headphones: '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M21 15a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h3Z"/><path d="M3 15a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H3Z"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-8.5L23 10"/>',
  menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  cloud: '<path d="M17.5 19H9a6 6 0 1 1 1.6-11.8A4.5 4.5 0 0 1 19.5 10a3.5 3.5 0 0 1-2 9Z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
};
function ico(name, cls) {
  const d = ICO[name] || "";
  return `<svg class="ui-ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* Local-calendar date helpers (prevents UTC midnight drift breaking daily streaks) */
function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return getLocalDateKey(new Date());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dateKeyToUtcDayNum(key) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || "").trim());
  if (!m) return null;
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
}
function diffLocalDays(fromKey, toKey) {
  const a = dateKeyToUtcDayNum(fromKey);
  const b = dateKeyToUtcDayNum(toKey);
  if (a === null || b === null) return 0;
  return b - a;
}
function shiftLocalDateKey(dateKey, deltaDays) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || "").trim());
  if (!m) return getLocalDateKey();
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays);
  return getLocalDateKey(d);
}
function computeHistoryStreak(dailyXp, studyDays, todayKey) {
  const isActive = (k) => !!((dailyXp && dailyXp[k] > 0) || (studyDays && studyDays[k]));
  let cursor = isActive(todayKey) ? todayKey : shiftLocalDateKey(todayKey, -1);
  if (!isActive(cursor)) return 0;
  let count = 0;
  while (isActive(cursor) && count < 3650) {
    count += 1;
    cursor = shiftLocalDateKey(cursor, -1);
  }
  return count;
}

// Trạng thái mặc định của người học mới (dùng cho loadState và khi đổi sang tài khoản khác, xem cloud.js).
function getDefaultState() {
  return {
    view: "home",
    bookId: "hsk1",
    lessonNum: 1,
    activeTab: "study",
    theme: "light",
    showPinyin: true,
    showVi: true,
    speechRate: 1.0,
    dictationIme: false,
    uiLang: "vi",
    uiStyle: "neo",
    toneColors: true,
    sfx: true,
    focusMode: false,
    fontVi: "be-vietnam",
    fontZh: "noto-sans",
    fontScale: 100,
    showVocabImages: true,
    customWordImages: {},
    hideStarterBanner: true,
    onboardingChecks: {},
    dailyXp: {},
    studyDays: {},
    completed: {},
    lessonModesDone: {},
    shadowingProgress: {},
    examProgress: {},
    savedWords: [],
    customWords: [],
    masteredWords: {},
    vocabSrs: {},
    dailyReviewDone: {},
    mistakes: {},
    xp: 0,
    streak: 1,
    longestStreak: 1,
    dailyGoalXp: 30,
    goal: getDefaultGoal(),
    lastStudyDay: getLocalDateKey(),
  };
}

/* ===== Mục tiêu cá nhân (phiếu 022) =====
   state.goal = { hsk: null|1..4, examDate: ""|"YYYY-MM-DD", minutes: 10|20|30|45, t: mốc ms lần sửa cuối }.
   t = 0 nghĩa là chưa từng đặt (dùng dailyGoalXp cũ). Gộp giữa 2 máy: bản có t lớn hơn thắng (mergeGoal, js/cloud.js).
   Mục tiêu là của từng tài khoản (nằm trong PROGRESS_FIELDS, js/cloud.js). Không đụng XP/streak. */
const GOAL_MINUTE_OPTIONS = [10, 20, 30, 45];
const GOAL_MINUTES_TO_XP = { 10: 15, 20: 30, 30: 45, 45: 70 };
const GOAL_HSK_BOOKS = { 1: ["hsk1"], 2: ["hsk1", "hsk2"], 3: ["hsk1", "hsk2", "hsk3"], 4: ["hsk1", "hsk2", "hsk3", "hsk4a", "hsk4b"] };

function getDefaultGoal() {
  return { hsk: null, examDate: "", minutes: 20, t: 0 };
}

function parseGoalDateKey(key) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ""));
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}

// Trả về mục tiêu hợp lệ từ bất kỳ giá trị nào (null, chuỗi, mảng, trường sai kiểu...). Không bao giờ ném lỗi.
function normalizeGoal(g) {
  const out = getDefaultGoal();
  if (!g || typeof g !== "object" || Array.isArray(g)) return out;
  const hsk = Number(g.hsk);
  if (Number.isInteger(hsk) && hsk >= 1 && hsk <= 4) out.hsk = hsk;
  if (parseGoalDateKey(g.examDate)) out.examDate = String(g.examDate);
  const minutes = Number(g.minutes);
  if (GOAL_MINUTE_OPTIONS.includes(minutes)) out.minutes = minutes;
  const t = Number(g.t);
  if (Number.isFinite(t) && t > 0) out.t = Math.floor(t);
  return out;
}

// Mục tiêu XP mỗi ngày: suy ra từ số phút đã chọn; chưa đặt mục tiêu thì dùng dailyGoalXp cũ (mặc định 30).
function getDailyGoalXp() {
  const g = normalizeGoal(state && state.goal);
  if (g.t > 0) return GOAL_MINUTES_TO_XP[g.minutes] || 30;
  return Number(state && state.dailyGoalXp) || 30;
}

// Đổi một phần mục tiêu (patch: {hsk, examDate, minutes}); ghi mốc t mới để gộp đồng bộ thắng đúng bản.
function setGoal(patch) {
  const cur = normalizeGoal(state.goal);
  const next = normalizeGoal(Object.assign({}, cur, patch || {}, { t: Math.max(Date.now(), cur.t + 1) }));
  state.goal = next;
  state.dailyGoalXp = GOAL_MINUTES_TO_XP[next.minutes] || 30;
  saveState();
  return next;
}

// Nhịp học cần có để kịp ngày thi. status: none (chưa chọn HSK) | done (xong hết các quyển mục tiêu) | nodate | today | past | ok
function getGoalPace() {
  const g = normalizeGoal(state && state.goal);
  const res = { status: "none", hsk: g.hsk, examDate: g.examDate, remaining: 0, daysLeft: null, perDay: 0, minutes: g.minutes };
  if (!g.hsk) return res;
  const books = GOAL_HSK_BOOKS[g.hsk] || [];
  const completed = (state && state.completed) || {};
  let remaining = 0;
  books.forEach((id) => {
    const meta = BOOK_META[id];
    if (!meta) return;
    for (let n = 1; n <= meta.totalLessons; n++) {
      if (!completed[lessonKey(id, n)]) remaining += 1;
    }
  });
  res.remaining = remaining;
  if (remaining === 0) { res.status = "done"; return res; }
  const exam = parseGoalDateKey(g.examDate);
  if (!exam) { res.status = "nodate"; return res; }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((exam.getTime() - today.getTime()) / 86400000);
  res.daysLeft = days;
  if (days < 0) { res.status = "past"; return res; }
  if (days === 0) { res.status = "today"; res.perDay = remaining; return res; }
  res.status = "ok";
  res.perDay = Math.max(1, Math.ceil(remaining / days));
  return res;
}

// Phiếu 020: dữ liệu localStorage hỏng/sai kiểu (null, chuỗi, mảng thay vì đối tượng...) không được làm sập web.
// Với mỗi khóa có trong getDefaultState(): sai kiểu thì dùng lại giá trị mặc định; số dạng chuỗi ("120") đổi sang số.
// Khóa không có trong mặc định (ownerUserId, syncLedger, syncClock, posAt...) giữ nguyên, không đụng.
function normalizeLoadedState(merged, defaults) {
  Object.keys(defaults).forEach((key) => {
    const def = defaults[key];
    const val = merged[key];
    if (Array.isArray(def)) {
      if (!Array.isArray(val)) merged[key] = def;
    } else if (def && typeof def === "object") {
      if (!val || typeof val !== "object" || Array.isArray(val)) merged[key] = def;
    } else if (typeof def === "number") {
      if (typeof val === "string" && val.trim() !== "" && Number.isFinite(Number(val))) merged[key] = Number(val);
      else if (typeof val !== "number" || !Number.isFinite(val)) merged[key] = def;
    } else if (typeof def === "string") {
      if (typeof val !== "string") merged[key] = def;
    } else if (typeof def === "boolean") {
      if (typeof val !== "boolean") merged[key] = def;
    }
  });
  return merged;
}

function loadState() {
  const defaults = getDefaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaults;
    const merged = normalizeLoadedState(Object.assign(getDefaultState(), parsed), defaults);
    merged.view = "home";
    // Hộp Ôn 5 phút (phiếu 014): máy dùng bản cũ chưa có 2 trường này, hoặc dữ liệu hỏng → bắt đầu bằng {}.
    if (!merged.vocabSrs || typeof merged.vocabSrs !== "object" || Array.isArray(merged.vocabSrs)) merged.vocabSrs = {};
    if (!merged.dailyReviewDone || typeof merged.dailyReviewDone !== "object" || Array.isArray(merged.dailyReviewDone)) merged.dailyReviewDone = {};
    // Sổ lỗi sai (phiếu 016): máy dùng bản cũ chưa có trường này, hoặc dữ liệu hỏng → bắt đầu bằng {}.
    if (!merged.mistakes || typeof merged.mistakes !== "object" || Array.isArray(merged.mistakes)) merged.mistakes = {};
    // Mục tiêu cá nhân (phiếu 022): máy dùng bản cũ chưa có trường này, hoặc dữ liệu hỏng → mặc định.
    merged.goal = normalizeGoal(merged.goal);
    merged.uiStyle = (merged.uiStyle === "sketch" || merged.uiStyle === "clean") ? "sketch" : "neo";
    return merged;
  } catch (err) {
    return defaults;
  }
}

let state; // trước là const; gán trong initCore() (chạy lúc DOMContentLoaded)
// Ephemeral per-lesson interactive drill states
let activeClozeSlot = null;
const clozeUserAnswers = {};
const scrambleUserTiles = {};
const drillFeedback = {};

const dialoguePlayer = {
  runId: 0,
  active: false,
  paused: false,
  idx: 0,
};

const roleplayState = {
  active: false,
  playing: false,
  userSpeaker: "",
  maskUserText: true,
  turnIdx: 0,
  micListening: false,
  micResult: null,
  runId: 0,
};

const vocabLabState = {
  subMode: "flashcard",
  writeIdx: 0,
  writeCharIdx: 0,
  writeGhost: true,
  fcIndex: 0,
  flipped: false,
  fcShowPinyin: true,
  fcShuffled: false,
  fcOrder: [],
  fcAutoplay: false,
  fcAutoTimer: null,
  onlyUnmastered: false,
  showVocabList: true,
  quizDir: "zh_vi",
  quizList: [],
  quizIdx: 0,
  quizChosen: null,
  quizScore: 0,
  quizCombo: 0,
  quizOrigTotal: 0,
  quizRequeuedCount: 0,
  quizMistakeWords: {},
  quizFinished: false,
  typingList: [],
  typingIdx: 0,
  typingInput: "",
  typingFeedback: null,
  typingHintLevel: 0,
  typingShowHelp: false,
  typingScore: 0,
  typingOrigTotal: 0,
  typingRequeuedCount: 0,
  typingMistakeWords: {},
  typingFinished: false,
  matchTiles: [],
  matchSelected: null,
  matchMatchedIds: {},
  matchWrongPair: null,
  matchStartMs: 0,
  matchElapsedSec: null,
  recallList: [],
  recallIdx: 0,
  recallInput: "",
  recallMode: "hanzi",
  recallShowPinyin: true,
  recallFeedback: null,
};

const mixedReviewState = {
  active: false,
  modalBookId: "hsk1",
  selectedKeys: {},
  startMode: "quiz",
  words: [],
  lessonCount: 0,
  title: "",
};

const toolsState = {
  tab: "pinyin",
  pinyinSearch: "",
  pinyinGroup: "all",
  selectedSyl: "ma",
  sandboxText: "",
  radicalSearch: "",
  radicalStrokes: "all",
};

const MEMO_STORE_KEY = "hoangu_memo_v1";
function loadMemoStore() {
  try {
    const raw = localStorage.getItem(MEMO_STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}
let memoStore; // trước là const; gán trong initCore() (chạy lúc DOMContentLoaded)
const memoState = {
  open: false,
  tool: "pen-red", // "cursor" | "pen-red" | "pen-blue" | "pen-green" | "highlight" | "eraser"
};
function saveMemoStore() {
  try { localStorage.setItem(MEMO_STORE_KEY, JSON.stringify(memoStore)); } catch (e) {}
}

const charInspectorState = {
  char: "好",
  mode: "stroke", // "stroke" | "draw"
  stepIdx: 0,
  showGhost: true,
  strokes: [],
  word: "",
  wordChars: [],
  viewMode: "single", // "single" | "pair"
  pairPage: 0,
  pairSteps: [0, 0],
  pairStrokes: [[], []],
  pairPlayMode: "seq", // "seq" | "sync"
};

const printStudioState = {
  source: "lesson", // "lesson" | "notebook" | "custom"
  template: "trace", // "trace" | "pinyin_write" | "vocab_check"
  gridType: "tian", // "tian" | "mi" | "square" | "hui" | "jiu"
  gridColor: "#16a34a",
  traceStyle: "faded", // "faded" | "hollow"
  opacityPct: 28,
  cols: 10,
  fadedCols: 4,
  showHeader: true,
  showPinyin: true,
  showVi: true,
  customText: "你好 | nǐ hǎo | Xin chào\n谢谢 | xiè xie | Cảm ơn\n学习 | xué xí | Học tập",
};

const TONE_VOWELS = {
  a: ["ā", "á", "ǎ", "à", "a"],
  e: ["ē", "é", "ě", "è", "e"],
  i: ["ī", "í", "ǐ", "ì", "i"],
  o: ["ō", "ó", "ǒ", "ò", "o"],
  u: ["ū", "ú", "ǔ", "ù", "u"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
  A: ["Ā", "Á", "Ǎ", "À", "A"],
  E: ["Ē", "É", "Ě", "È", "E"],
  I: ["Ī", "Í", "Ǐ", "Ì", "I"],
  O: ["Ō", "Ó", "Ǒ", "Ò", "O"],
  U: ["Ū", "Ú", "Ǔ", "Ù", "U"],
  Ü: ["Ǖ", "Ǘ", "Ǚ", "Ǜ", "Ü"],
};
const STRIP_TONE = {};

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initCore())

function stripSyllableTones(syllable) {
  return Array.from(String(syllable || "")).map((ch) => STRIP_TONE[ch] || ch).join("");
}

function applyToneToSyllable(syllable, toneNum) {
  const n = Number(toneNum);
  const clean = stripSyllableTones(String(syllable || ""))
    .replace(/u:/g, "ü")
    .replace(/U:/g, "Ü")
    .replace(/v/g, "ü")
    .replace(/V/g, "Ü");
  if (n === 0 || n === 5) return clean;
  const toneIdx = n - 1;
  if (toneIdx < 0 || toneIdx > 3) return clean;
  const lower = clean.toLowerCase();
  let targetIdx = -1;
  const idxA = lower.indexOf("a");
  const idxE = lower.indexOf("e");
  if (idxA !== -1) targetIdx = idxA;
  else if (idxE !== -1) targetIdx = idxE;
  else if (lower.includes("ou")) targetIdx = lower.indexOf("o");
  else {
    for (let i = lower.length - 1; i >= 0; i--) {
      if ("iouü".includes(lower[i])) {
        targetIdx = i;
        break;
      }
    }
  }
  if (targetIdx === -1) return clean;
  const ch = clean[targetIdx];
  const rep = (TONE_VOWELS[ch] && TONE_VOWELS[ch][toneIdx]) || ch;
  return clean.slice(0, targetIdx) + rep + clean.slice(targetIdx + 1);
}

const PY_CHAR_RE = /[a-zA-ZvüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ:]/;
function convertPinyinNumbers(text) {
  let out = "";
  let current = "";
  const raw = String(text || "");
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (PY_CHAR_RE.test(ch)) {
      if (ch === "v") current += "ü";
      else if (ch === "V") current += "Ü";
      else current += ch;
    } else if (/[0-5]/.test(ch)) {
      if (current) {
        out += applyToneToSyllable(current, Number(ch));
        current = "";
      } else {
        const m = out.match(/([a-zA-ZüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]+)$/);
        if (m) {
          out = out.slice(0, -m[1].length) + applyToneToSyllable(m[1], Number(ch));
        } else {
          out += ch;
        }
      }
    } else {
      out += current + ch;
      current = "";
    }
  }
  return out + current;
}

function bindPinyinIme(inputEl) {
  if (!inputEl) return;
  const raw = inputEl.value;
  const converted = convertPinyinNumbers(raw);
  if (converted !== raw) {
    const pos = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : raw.length;
    const beforeConverted = convertPinyinNumbers(raw.slice(0, pos));
    inputEl.value = converted;
    if (typeof inputEl.setSelectionRange === "function") {
      inputEl.setSelectionRange(beforeConverted.length, beforeConverted.length);
    }
  }
}

function normalizePinyinCompare(str) {
  return convertPinyinNumbers(String(str || ""))
    .toLowerCase()
    .replace(/v/g, "ü")
    .replace(/[\s'’.,!?;:，。！？\-]/g, "")
    .trim();
}

let vocabImgTargetHanzi = "";

const VOCAB_SVG_CACHE = {};
function escSvgText(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function pickVocabScene(v) {
  const hz = String(v.hanzi || "");
  const vi = String(v.vi || "").toLowerCase();
  const pos = String(v.pos || "").toLowerCase();
  const txt = hz + " " + vi + " " + pos;
  if (/(你好|您好|再见|谢谢|不客气|对不起|没关系|请|chào|tạm biệt|cảm ơn|xin lỗi|mời)/.test(txt)) return "greeting";
  if (/(爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|爷爷|奶奶|家|父母|孩子|儿子|女儿|bố|cha|mẹ|anh trai|chị gái|em trai|em gái|gia đình|nhà|con)/.test(txt)) return "family";
  if (/(老师|学生|同学|朋友|医生|工作|公司|职业|bác sĩ|giáo viên|thầy|cô|học sinh|sinh viên|bạn|công việc|làm việc|công ty)/.test(txt)) return "people";
  if (/(吃|喝|茶|咖啡|水|米饭|面条|饺子|包子|苹果|水果|菜|牛奶|鸡蛋|面包|啤酒|ăn|uống|trà|cà phê|cơm|mì|táo|trái cây|nước|sữa|bánh)/.test(txt)) return "food";
  if (/(今天|明天|昨天|年|月|日|号|星期|点|分|早上|上午|中午|下午|晚上|现在|时候|时间|hôm nay|ngày mai|hôm qua|năm|tháng|tuần|thứ|giờ|phút|buổi|thời gian)/.test(txt)) return "time";
  if (/(飞机|火车|汽车|公共汽车|地铁|出租车|机场|车|路|走|来|去|回|旅行|旅游|máy bay|tàu|xe|sân bay|đến|đi|về|du lịch|đường)/.test(txt)) return "travel";
  if (/(学校|医院|商店|饭馆|图书馆|房间|北京|中国|越南|trường|bệnh viện|cửa hàng|nhà hàng|thư viện|phòng|bắc kinh|trung quốc|việt nam)/.test(txt)) return "place";
  if (/(钱|块|元|买|卖|贵|便宜|多少|tiền|đồng|tệ|mua|bán|đắt|rẻ|bao nhiêu)/.test(txt)) return "money";
  if (/(书|学习|写|读|听|说|看|电脑|手机|汉语|中文|考试|题|字|数字|sách|học|viết|đọc|nghe|nói|xem|máy tính|điện thoại|tiếng trung|thi|chữ|số)/.test(txt)) return "study";
  if (/(天气|下雨|下雪|冷|热|风|太阳|山|水|花|树|猫|狗|thời tiết|mưa|tuyết|lạnh|nóng|gió|núi|sông|hoa|cây|mèo|chó)/.test(txt)) return "nature";
  if (/(身体|生病|药|运动|跑步|游泳|篮球|足球|睡觉|休息|sức khỏe|cơ thể|ốm|bệnh|thuốc|thể thao|chạy|bơi|bóng|ngủ|nghỉ ngơi)/.test(txt)) return "health";
  if (/(高兴|快乐|喜欢|爱|好|大|小|多|少|快|慢|新|老|漂亮|vui|thích|yêu|tốt|to|nhỏ|nhiều|ít|nhanh|chậm|mới|cũ|đẹp)/.test(txt)) return "emotion";
  if (/(一|二|三|四|五|六|七|八|九|十|百|千|万|零|两|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm|nghìn)/.test(txt)) return "number";
  if (/(什么|谁|哪|几|怎么|为什么|吗|呢|吧|的|了|着|过|在|和|跟|因为|所以|但是|gì|ai|đâu|nào|sao|trợ từ|lượng từ|giới từ|liên từ|phó từ)/.test(txt)) return "grammar";
  return "concept";
}

function buildVocabIllustrationSvg(v) {
  const key = (v && v.hanzi ? v.hanzi : "") + "|" + (v && v.vi ? v.vi : "");
  if (VOCAB_SVG_CACHE[key]) return VOCAB_SVG_CACHE[key];
  const scene = pickVocabScene(v || {});
  const palettes = {
    greeting: ["#e6f7f2", "#bbf0e2", "#0f766e", "#f59e0b", "Giao tiếp"],
    family:   ["#fff1f2", "#ffd6dc", "#be123c", "#f59e0b", "Gia đình"],
    people:   ["#eff6ff", "#cfe3ff", "#1d4ed8", "#0d9488", "Con người"],
    food:     ["#fff7ed", "#ffdfba", "#c2410c", "#16a34a", "Ẩm thực"],
    time:     ["#f5f3ff", "#ddd6fe", "#6d28d9", "#0891b2", "Thời gian"],
    travel:   ["#ecfeff", "#bae6fd", "#0369a1", "#0f766e", "Di chuyển"],
    place:    ["#f0fdf4", "#bbf7d0", "#15803d", "#ca8a04", "Địa điểm"],
    money:    ["#fefce8", "#fef08a", "#a16207", "#0f766e", "Mua sắm"],
    study:    ["#eef2ff", "#c7d2fe", "#4338ca", "#0d9488", "Học tập"],
    nature:   ["#f0fdfa", "#99f6e4", "#0f766e", "#0284c7", "Tự nhiên"],
    health:   ["#fdf2f8", "#fbcfe8", "#be185d", "#059669", "Sức khỏe"],
    emotion:  ["#fffbeb", "#fde68a", "#b45309", "#e11d48", "Cảm xúc"],
    number:   ["#f0f9ff", "#bae6fd", "#0369a1", "#7c3aed", "Số đếm"],
    grammar:  ["#f8fafc", "#e2e8f0", "#334155", "#0f766e", "Cấu trúc"],
    concept:  ["#f4f7f5", "#d1fae5", "#0f766e", "#b45309", "Từ vựng"]
  };
  const pal = palettes[scene] || palettes.concept;
  const [bg1, bg2, c1, c2, tagLabel] = pal;

  let art = "";
  if (scene === "greeting") {
    art = `
            <rect x="60" y="54" width="90" height="58" rx="16" fill="${c1}" opacity="0.92"/>
            <polygon points="78,110 92,110 74,128" fill="${c1}" opacity="0.92"/>
            <rect x="132" y="76" width="88" height="52" rx="16" fill="#fff" stroke="${c1}" stroke-width="4"/>
            <polygon points="196,126 182,126 202,142" fill="#fff" stroke="${c1}" stroke-width="3"/>
            <circle cx="90" cy="83" r="6" fill="#fff"/><circle cx="106" cy="83" r="6" fill="#fff"/><circle cx="122" cy="83" r="6" fill="#fff"/>
            <path d="M156 104 Q176 118 196 104" fill="none" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>
          `;
  } else if (scene === "food") {
    art = `
            <path d="M72 98 Q140 98 208 98 Q202 152 140 152 Q78 152 72 98 Z" fill="${c1}"/>
            <ellipse cx="140" cy="98" rx="68" ry="12" fill="#fff" stroke="${c1}" stroke-width="4"/>
            <rect x="112" y="150" width="56" height="9" rx="4" fill="${c1}"/>
            <path d="M110 74 Q115 60 110 48 M138 70 Q144 54 138 42 M166 74 Q171 60 166 48" fill="none" stroke="${c2}" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="158" y1="54" x2="216" y2="92" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
            <line x1="168" y1="46" x2="222" y2="86" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
          `;
  } else if (scene === "time") {
    art = `
            <circle cx="140" cy="96" r="56" fill="#fff" stroke="${c1}" stroke-width="6"/>
            <circle cx="140" cy="96" r="6" fill="${c2}"/>
            <line x1="140" y1="96" x2="140" y2="58" stroke="${c1}" stroke-width="6" stroke-linecap="round"/>
            <line x1="140" y1="96" x2="170" y2="108" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>
            <circle cx="140" cy="48" r="3" fill="${c1}"/><circle cx="140" cy="144" r="3" fill="${c1}"/>
            <circle cx="92" cy="96" r="3" fill="${c1}"/><circle cx="188" cy="96" r="3" fill="${c1}"/>
          `;
  } else if (scene === "travel") {
    art = `
            <path d="M52 136 Q140 124 228 136" fill="none" stroke="${c2}" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>
            <path d="M74 96 L124 88 L156 54 L170 56 L152 88 L194 84 L208 70 L218 72 L208 92 L222 100 L206 106 L150 104 L120 124 L106 122 L122 102 L72 104 Z" fill="${c1}"/>
          `;
  } else if (scene === "study") {
    art = `
            <rect x="66" y="54" width="68" height="92" rx="8" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <rect x="134" y="54" width="68" height="92" rx="8" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <line x1="80" y1="76" x2="120" y2="76" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>
            <line x1="80" y1="94" x2="120" y2="94" stroke="${c1}" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>
            <line x1="80" y1="112" x2="112" y2="112" stroke="${c1}" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>
            <line x1="148" y1="76" x2="188" y2="76" stroke="${c1}" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>
            <line x1="148" y1="94" x2="188" y2="94" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>
            <path d="M188 122 L218 92 L226 100 L196 130 L184 134 Z" fill="${c2}"/>
          `;
  } else if (scene === "money") {
    art = `
            <circle cx="118" cy="100" r="42" fill="${c2}" stroke="${c1}" stroke-width="5"/>
            <circle cx="164" cy="90" r="40" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <text x="164" y="106" text-anchor="middle" font-size="46" font-weight="800" fill="${c1}" font-family="sans-serif">¥</text>
            <text x="114" y="114" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="sans-serif">$</text>
          `;
  } else if (scene === "nature") {
    art = `
            <circle cx="196" cy="58" r="20" fill="${c2}"/>
            <polygon points="54,146 116,66 176,146" fill="${c1}" opacity="0.9"/>
            <polygon points="122,146 172,82 224,146" fill="${c1}" opacity="0.72"/>
            <path d="M52 152 Q96 142 140 152 T228 152" fill="none" stroke="#0284c7" stroke-width="5" stroke-linecap="round"/>
          `;
  } else if (scene === "family" || scene === "place") {
    art = `
            <polygon points="140,42 64,98 216,98" fill="${c1}"/>
            <rect x="82" y="96" width="116" height="58" rx="6" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <rect x="124" y="116" width="32" height="38" rx="4" fill="${c2}"/>
            <rect x="94" y="112" width="20" height="20" rx="3" fill="${bg2}" stroke="${c1}" stroke-width="3"/>
            <rect x="166" y="112" width="20" height="20" rx="3" fill="${bg2}" stroke="${c1}" stroke-width="3"/>
          `;
  } else if (scene === "health") {
    art = `
            <rect x="92" y="48" width="96" height="96" rx="24" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <rect x="128" y="68" width="24" height="56" rx="6" fill="${c1}"/>
            <rect x="112" y="84" width="56" height="24" rx="6" fill="${c1}"/>
          `;
  } else if (scene === "emotion") {
    art = `
            <circle cx="140" cy="96" r="52" fill="${bg2}" stroke="${c1}" stroke-width="5"/>
            <circle cx="120" cy="84" r="6" fill="${c1}"/><circle cx="160" cy="84" r="6" fill="${c1}"/>
            <path d="M114 110 Q140 132 166 110" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          `;
  } else if (scene === "people") {
    art = `
            <circle cx="114" cy="72" r="20" fill="${c1}"/>
            <path d="M78 144 C78 112 150 112 150 144 Z" fill="${c1}"/>
            <circle cx="172" cy="78" r="17" fill="${c2}"/>
            <path d="M142 144 C142 118 202 118 202 144 Z" fill="${c2}"/>
          `;
  } else if (scene === "number") {
    art = `
            <rect x="66" y="54" width="66" height="86" rx="14" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <rect x="148" y="54" width="66" height="86" rx="14" fill="${c1}"/>
            <text x="99" y="112" text-anchor="middle" font-size="44" font-weight="800" fill="${c1}" font-family="sans-serif">12</text>
            <text x="181" y="112" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" font-family="sans-serif">一二</text>
          `;
  } else if (scene === "grammar") {
    art = `
            <rect x="52" y="72" width="62" height="44" rx="12" fill="#fff" stroke="${c1}" stroke-width="4.5"/>
            <rect x="166" y="72" width="62" height="44" rx="12" fill="${c2}"/>
            <path d="M120 94 L158 94 M148 84 L160 94 L148 104" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="83" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="${c1}" font-family="sans-serif">A</text>
            <text x="197" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="sans-serif">B</text>
          `;
  } else {
    art = `
            <circle cx="140" cy="96" r="50" fill="#fff" stroke="${c1}" stroke-width="5"/>
            <circle cx="140" cy="96" r="34" fill="${bg2}" opacity="0.55"/>
            <text x="140" y="114" text-anchor="middle" font-size="46" font-weight="800" fill="${c1}" font-family="serif">${escSvgText((v && v.hanzi ? Array.from(v.hanzi)[0] : "文"))}</text>
          `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 200" width="280" height="200">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${bg1}"/>
              <stop offset="100%" stop-color="${bg2}"/>
            </linearGradient>
          </defs>
          <rect width="280" height="200" rx="18" fill="url(#bg)"/>
          <circle cx="44" cy="38" r="26" fill="#fff" opacity="0.45"/>
          <circle cx="242" cy="166" r="36" fill="#fff" opacity="0.36"/>
          ${art}
        </svg>`;
  const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  VOCAB_SVG_CACHE[key] = uri;
  return uri;
}

function getVocabImgSrc(v) {
  if (v && state.customWordImages && state.customWordImages[v.hanzi]) {
    return state.customWordImages[v.hanzi];
  }
  const imgMap = window.VOCAB_IMAGE_MAP || {};
  if (v && imgMap[v.hanzi]) {
    return imgMap[v.hanzi];
  }
  return "";
}

function renderVocabVisualHtml(v, compact) {
  if (!v) return "";
  const src = getVocabImgSrc(v);
  if (src) {
    if (state.showVocabImages === false) return "";
    return `
            <div class="vocab-visual-wrap" data-no-flip="1">
              <div class="vocab-visual-box ${compact ? "compact" : ""}">
                <img class="vocab-visual-img" src="${escapeHtml(src)}" alt="${escapeHtml(v.vi || v.hanzi)}" />
                <button type="button" class="vocab-visual-edit-btn" data-no-flip="1" data-edit-vocab-img="${escapeHtml(v.hanzi)}" title="Thay hoặc tải ảnh riêng cho từ này">Đổi ảnh</button>
              </div>
            </div>
          `;
  }
  if (compact) return "";
  const tip = (window.VOCAB_USAGE_TIPS || {})[v.hanzi];
  if (!tip) return "";
  return `
          <div class="vocab-tip-box" data-no-flip="1">
            <div class="vocab-tip-head">
              <span>Mẹo nhớ nhanh</span>
              <button type="button" class="vocab-tip-add-btn" data-no-flip="1" data-edit-vocab-img="${escapeHtml(v.hanzi)}" title="Tự thêm ảnh minh họa cho từ này">+ Ảnh</button>
            </div>
            <div class="vocab-tip-formula">${escapeHtml(tip.f)}</div>
            <p class="vocab-tip-body">${escapeHtml(tip.t)}</p>
          </div>
        `;
}

function findVocabByHanzi(hanzi) {
  const cur = getCurrentLesson();
  if (cur && Array.isArray(cur.vocab)) {
    const hit = cur.vocab.find((x) => x.hanzi === hanzi);
    if (hit) return hit;
  }
  for (const bid of BOOK_ORDER) {
    const b = curriculum[bid];
    if (!b || !Array.isArray(b.lessons)) continue;
    for (const ls of b.lessons) {
      const hit = (ls.vocab || []).find((x) => x.hanzi === hanzi);
      if (hit) return hit;
    }
  }
  return { hanzi, vi: "", pos: "" };
}

function openVocabImgModal(hanzi) {
  vocabImgTargetHanzi = hanzi;
  const lbl = document.getElementById("vocabImgTargetLabel");
  if (lbl) lbl.textContent = hanzi;
  const pv = document.getElementById("vocabImgPreviewBox");
  const renderPreview = (src) => {
    if (!pv) return;
    if (src) {
      pv.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(hanzi)}" />`;
    } else {
      pv.innerHTML = `<div style="padding:18px;text-align:center;font-size:13px;color:var(--text-muted);line-height:1.5;">Chưa có ảnh mặc định cho từ này.<br/>Bạn có thể tải ảnh từ máy hoặc dán URL ảnh bên dưới.</div>`;
    }
  };
  renderPreview(getVocabImgSrc(findVocabByHanzi(hanzi)));
  const urlIn = document.getElementById("vocabImgUrlInput");
  if (urlIn) urlIn.value = (state.customWordImages && state.customWordImages[hanzi]) || "";
  document.getElementById("vocabImgModal").classList.remove("hidden");
  if (!window.VOCAB_IMAGE_MAP) {
    ensureVocabImages().then((ok) => {
      const m = document.getElementById("vocabImgModal");
      if (ok && m && !m.classList.contains("hidden") && vocabImgTargetHanzi === hanzi) {
        renderPreview(getVocabImgSrc(findVocabByHanzi(hanzi)));
      }
    });
  }
}

function resizeImageFileToDataUrl(file, maxDim, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || maxDim) * scale));
      const h = Math.max(1, Math.round((img.height || maxDim) * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      callback(c.toDataURL("image/jpeg", 0.78));
    };
    img.src = String(reader.result || "");
  };
  reader.readAsDataURL(file);
}

/* Dấu vết đồng bộ (phiếu 005). Ghi trong state để đi theo lên cloud:
   - state.syncLedger: sổ XP theo từng máy { v, base: { xp, daily }, dev: { <mã máy>: { xp, daily } } }.
     XP tổng = base + cộng các máy. Mỗi máy chỉ tự tăng phần của mình, nên khi gộp 2 máy lấy max từng phần
     là không mất XP và không đếm trùng. base = XP cũ có trước khi có sổ này.
   - state.syncClock: mốc thêm/xoá của các mục có thể bị xoá { completed, masteredWords, savedWords, customWords,
     customWordImages }: { <khóa>: số ms }. Số dương = có mặt từ lúc đó, số âm = đã xoá lúc |số|.
     Khi gộp, mốc mới hơn thắng, nên từ đã xoá không tự sống lại.
   - state.posAt: lúc đổi bài đang học (bookId/lessonNum) gần nhất, để máy mới nhận đúng bài đang học dở.
   - state.ownerUserId: tài khoản sở hữu tiến độ trên trình duyệt này (null = chưa từng đăng nhập).
   Các mục được ghi tự động trong saveState() bằng cách so với lần lưu trước (_syncShadow). */
const SYNC_DEVICE_KEY = "hoangu_device_v1";
const SYNC_CLOCK_SETS = ["completed", "masteredWords", "savedWords", "customWords", "customWordImages"];
let _syncDeviceId = "";
let _syncShadow = null;

function getSyncDeviceId() {
  if (_syncDeviceId) return _syncDeviceId;
  let id = "";
  try { id = localStorage.getItem(SYNC_DEVICE_KEY) || ""; } catch (e) {}
  if (!/^[a-z0-9]{6,32}$/.test(id)) {
    id = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).slice(0, 20);
    try { localStorage.setItem(SYNC_DEVICE_KEY, id); } catch (e) {}
  }
  _syncDeviceId = id;
  return id;
}

// Khóa của một mục trong tập (từ vựng theo chữ Hán, còn lại theo khóa object).
function getSyncSetKeys(st, name) {
  const v = st && st[name];
  if (Array.isArray(v)) return v.filter((w) => w && w.hanzi).map((w) => String(w.hanzi));
  if (v && typeof v === "object") return Object.keys(v).filter((k) => v[k]);
  return [];
}

function sumSyncLedger(led) {
  let xp = Number(led.base.xp) || 0;
  const daily = Object.assign({}, led.base.daily);
  Object.values(led.dev).forEach((d) => {
    xp += Number(d.xp) || 0;
    Object.entries(d.daily || {}).forEach(([k, n]) => { daily[k] = (Number(daily[k]) || 0) + (Number(n) || 0); });
  });
  return { xp, daily };
}

// Tạo/chuẩn hoá sổ XP. Nếu xp/dailyXp đang lớn hơn sổ (dữ liệu cũ, bản sao lưu…) thì dồn phần chênh vào base.
function ensureSyncLedger(st) {
  let led = st.syncLedger;
  if (!led || typeof led !== "object" || !led.base || typeof led.base !== "object" || !led.dev || typeof led.dev !== "object") {
    led = { v: 1, base: { xp: Number(st.xp) || 0, daily: {} }, dev: {} };
    Object.entries(st.dailyXp || {}).forEach(([k, n]) => { if (Number(n) > 0) led.base.daily[k] = Number(n); });
    st.syncLedger = led;
  }
  if (!led.base.daily || typeof led.base.daily !== "object") led.base.daily = {};
  const sum = sumSyncLedger(led);
  if ((Number(st.xp) || 0) > sum.xp) led.base.xp = (Number(led.base.xp) || 0) + (Number(st.xp) - sum.xp);
  Object.entries(st.dailyXp || {}).forEach(([k, n]) => {
    const diff = (Number(n) || 0) - (Number(sum.daily[k]) || 0);
    if (diff > 0) led.base.daily[k] = (Number(led.base.daily[k]) || 0) + diff;
  });
  const total = sumSyncLedger(led);
  st.xp = total.xp;
  st.dailyXp = total.daily;
  return led;
}

function refreshSyncShadow() {
  const sh = { pos: `${state.bookId}|${state.lessonNum}` };
  SYNC_CLOCK_SETS.forEach((name) => { sh[name] = new Set(getSyncSetKeys(state, name)); });
  _syncShadow = sh;
}

// So state hiện tại với lần lưu trước, ghi mốc thêm/xoá vào state.syncClock và mốc đổi bài vào state.posAt.
function recordSyncChanges() {
  if (!state) return;
  if (!_syncShadow) { refreshSyncShadow(); return; }
  const now = Date.now();
  if (!state.syncClock || typeof state.syncClock !== "object") state.syncClock = {};
  SYNC_CLOCK_SETS.forEach((name) => {
    const prev = _syncShadow[name];
    const cur = new Set(getSyncSetKeys(state, name));
    let clock = state.syncClock[name];
    cur.forEach((k) => {
      const t = clock && clock[k];
      if (!prev.has(k) || (typeof t === "number" && t < 0)) {
        if (!clock) clock = state.syncClock[name] = {};
        clock[k] = now;
      }
    });
    prev.forEach((k) => {
      if (!cur.has(k)) {
        if (!clock) clock = state.syncClock[name] = {};
        clock[k] = -now;
      }
    });
    _syncShadow[name] = cur;
  });
  const pos = `${state.bookId}|${state.lessonNum}`;
  if (pos !== _syncShadow.pos) {
    state.posAt = now;
    _syncShadow.pos = pos;
  }
}

function saveState(skipCloud = false) {
  recordSyncChanges();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {}
  if (!skipCloud && typeof scheduleCloudSync === "function") {
    scheduleCloudSync();
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderClickableHanzi(text) {
  return Array.from(String(text || "")).map((ch) =>
    /[\u4e00-\u9fff]/.test(ch)
      ? `<span class="hz-char-link" data-inspect-char="${ch}" title="Bấm để tra nhanh chữ ${ch} &amp; xem từ ghép">${ch}</span>`
      : escapeHtml(ch)
  ).join("");
}

const PY_VOWEL_CHARS = "aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
const PY_SYL_RE = new RegExp(
  "(?:[bcdfghjklmnpqrstwxyz]*[" + PY_VOWEL_CHARS + "]+(?:ng(?![" + PY_VOWEL_CHARS + "])|n(?![" + PY_VOWEL_CHARS + "]))?(?:r(?![" + PY_VOWEL_CHARS + "]))?|(?<![a-zA-Z" + PY_VOWEL_CHARS + "])(?:[ńňǹŃŇǸ]g?|[Nn]g|ḿ|Ḿ|[mM][\\u0304\\u0301\\u0300])(?![a-zA-Z" + PY_VOWEL_CHARS + "]))",
  "gi"
);

function detectToneClass(syl) {
  const s = String(syl || "").toLowerCase();
  if (/[āēīōūǖ]/.test(s) || /m\u0304/.test(s)) return "tone-t1";
  if (/[áéíóúǘńḿ]/.test(s) || /m\u0301/.test(s)) return "tone-t2";
  if (/[ǎěǐǒǔǚň]/.test(s) || /m\u030c/.test(s)) return "tone-t3";
  if (/[àèìòùǜǹ]/.test(s) || /m\u0300/.test(s)) return "tone-t4";
  return "tone-t0";
}

function stripMatchedLatinFromPinyin(hzStr, pyStr) {
  let py = String(pyStr || "");
  const lats = String(hzStr || "").match(/[A-Za-z]+/g) || [];
  lats.forEach((lt) => {
    const esc = lt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    py = py.replace(new RegExp("(?<![A-Za-z" + PY_VOWEL_CHARS + "])" + esc + "(?![A-Za-z" + PY_VOWEL_CHARS + "])"), " ");
  });
  return py;
}

function expandErhuaSyls(rawSyls, cjkChars) {
  const exp = [];
  let hi = 0;
  for (let i = 0; i < rawSyls.length; i++) {
    const s = rawSyls[i];
    const sl = s.toLowerCase();
    if (hi + 1 < cjkChars.length && cjkChars[hi + 1] === "儿" && sl.endsWith("r") && !/^[eēéěè]r$/.test(sl)) {
      exp.push(s.slice(0, -1));
      exp.push("r");
      hi += 2;
    } else {
      exp.push(s);
      hi += 1;
    }
  }
  return exp;
}

function estimateDigitSylCount(digitTok, prevChar, nextChar) {
  if (digitTok.length >= 5 || prevChar === "+" || nextChar === "-") return digitTok.length;
  const n = Number(digitTok);
  if (digitTok.length === 1) return 1;
  if (n >= 10 && n <= 19) return n === 10 ? 1 : 2;
  if (n >= 20 && n <= 99) return (n % 10 === 0) ? 2 : 3;
  if (n >= 100 && n <= 999) {
    if (n % 100 === 0) return 2;
    return (n % 10 === 0) ? 4 : 5;
  }
  return digitTok.length;
}

function getCharFallbackToneClass(ch) {
  const ext = window.EXTENDED_DICT || {};
  if (ext[ch] && ext[ch].p) return detectToneClass(ext[ch].p.split(/[,\s/]/)[0]);
  const idx = typeof getCharIndex === "function" ? getCharIndex() : null;
  if (idx && idx.pinyinHints && idx.pinyinHints[ch] && idx.pinyinHints[ch][0]) {
    return detectToneClass(idx.pinyinHints[ch][0]);
  }
  return "tone-t0";
}

function renderColoredPinyin(pinyinStr) {
  const str = String(pinyinStr || "");
  if (!state.toneColors) return escapeHtml(str);
  return str.replace(PY_SYL_RE, (m) => `<span class="${detectToneClass(m)}">${escapeHtml(m)}</span>`);
}

function alignClauseTones(hzClause, pyClause) {
  const chars = Array.from(hzClause);
  const toneByPos = {};
  const cleanPy = stripMatchedLatinFromPinyin(hzClause, pyClause);
  const rawSyls = cleanPy.match(PY_SYL_RE) || [];
  const cjkIndices = [];
  const cjkChars = [];
  chars.forEach((ch, idx) => {
    if (/[\u4e00-\u9fff]/.test(ch)) {
      cjkIndices.push(idx);
      cjkChars.push(ch);
    }
  });
  if (!cjkIndices.length) return toneByPos;

  // If clause has digits, compute digit spans and align syllable stream around them
  const hasDigits = /\d/.test(hzClause);
  if (!hasDigits) {
    const expSyls = expandErhuaSyls(rawSyls, cjkChars);
    if (expSyls.length === cjkChars.length) {
      cjkIndices.forEach((pos, k) => { toneByPos[pos] = detectToneClass(expSyls[k]); });
      return toneByPos;
    }
  } else {
    // Build token stream of CJK chars and digit blocks
    const toks = [];
    for (let i = 0; i < chars.length; i++) {
      if (/[\u4e00-\u9fff]/.test(chars[i])) {
        toks.push({ type: "cjk", pos: i, ch: chars[i] });
      } else if (/\d/.test(chars[i])) {
        let j = i;
        while (j < chars.length && /\d/.test(chars[j])) j++;
        const dStr = chars.slice(i, j).join("");
        const prevC = i > 0 ? chars[i - 1] : "";
        const nextC = j < chars.length ? chars[j] : "";
        toks.push({ type: "num", len: estimateDigitSylCount(dStr, prevC, nextC) });
        i = j - 1;
      }
    }
    // Expand erhua considering num offsets
    const exp = [];
    let ti = 0;
    let si = 0;
    while (si < rawSyls.length && ti < toks.length) {
      const tk = toks[ti];
      if (tk.type === "num") {
        for (let x = 0; x < tk.len && si < rawSyls.length; x++) si++;
        ti++;
        continue;
      }
      const s = rawSyls[si];
      const sl = s.toLowerCase();
      if (ti + 1 < toks.length && toks[ti + 1].type === "cjk" && toks[ti + 1].ch === "儿" && sl.endsWith("r") && !/^[eēéěè]r$/.test(sl)) {
        toneByPos[tk.pos] = detectToneClass(s.slice(0, -1));
        toneByPos[toks[ti + 1].pos] = "tone-t0";
        ti += 2;
        si += 1;
      } else {
        toneByPos[tk.pos] = detectToneClass(s);
        ti += 1;
        si += 1;
      }
    }
    if (ti === toks.length && si === rawSyls.length) return toneByPos;
    // Clear partial misaligned attempt before fallback
    Object.keys(toneByPos).forEach((k) => delete toneByPos[k]);
  }

  // Per-character dictionary fallback so no Chinese text ever renders black
  cjkIndices.forEach((pos) => {
    toneByPos[pos] = getCharFallbackToneClass(chars[pos]);
  });
  return toneByPos;
}

function renderColoredHanzi(hanziStr, pinyinStr) {
  const str = String(hanziStr || "");
  if (!state.toneColors || !pinyinStr) return renderClickableHanzi(str);
  const hChars = Array.from(str);
  const fullToneByPos = {};

  // Try clause-by-clause split first for maximum resilience
  const hParts = str.split(/([，。？！；：、,.?!;:]+)/);
  const pParts = String(pinyinStr).split(/([,;.!?:]+(?:\s*|$))/);
  const hClauses = hParts.filter((_, i) => i % 2 === 0 && hParts[i].trim() !== "");
  const pClauses = pParts.filter((_, i) => i % 2 === 0 && pParts[i].trim() !== "");

  if (hClauses.length > 1 && hClauses.length === pClauses.length) {
    let offset = 0;
    let cIdx = 0;
    hParts.forEach((part, idx) => {
      const partChars = Array.from(part);
      if (idx % 2 === 0 && part.trim() !== "") {
        const map = alignClauseTones(part, pClauses[cIdx++] || "");
        Object.keys(map).forEach((localPos) => {
          fullToneByPos[offset + Number(localPos)] = map[localPos];
        });
      }
      offset += partChars.length;
    });
  } else {
    Object.assign(fullToneByPos, alignClauseTones(str, pinyinStr));
  }

  return hChars.map((ch, idx) => {
    if (/[\u4e00-\u9fff]/.test(ch)) {
      const cls = fullToneByPos[idx] ? `hz-char-link ${fullToneByPos[idx]}` : "hz-char-link";
      return `<span class="${cls}" data-inspect-char="${ch}" title="Bấm để tra nhanh chữ ${ch} &amp; xem từ ghép">${ch}</span>`;
    }
    return escapeHtml(ch);
  }).join("");
}

let _sfxCtx = null;
function playSfx(kind) {
  if (!state.sfx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!_sfxCtx) _sfxCtx = new AC();
    if (_sfxCtx.state === "suspended") _sfxCtx.resume();
    const now = _sfxCtx.currentTime;
    const playTone = (freq, start, dur, vol, type) => {
      const osc = _sfxCtx.createOscillator();
      const g = _sfxCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(_sfxCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };
    if (kind === "ok") {
      playTone(587.33, now, 0.12, 0.08, "triangle");
      playTone(880, now + 0.09, 0.18, 0.09, "triangle");
    } else if (kind === "fanfare") {
      playTone(523.25, now, 0.1, 0.08, "triangle");
      playTone(659.25, now + 0.08, 0.1, 0.08, "triangle");
      playTone(783.99, now + 0.16, 0.12, 0.09, "triangle");
      playTone(1046.5, now + 0.25, 0.25, 0.1, "triangle");
    } else if (kind === "bad") {
      playTone(220, now, 0.16, 0.07, "sine");
      playTone(185, now + 0.1, 0.2, 0.06, "sine");
    }
  } catch (e) {}
}

function normalizeZh(str) {
  return String(str || "")
    .replace(/[\s，。！？、；：“”‘’（）().,!?;:'"…—\-]/g, "")
    .trim();
}

function touchStudyDay(silent = false) {
  const today = getLocalDateKey();
  if (!state.dailyXp || typeof state.dailyXp !== "object") state.dailyXp = {};
  if (!state.studyDays || typeof state.studyDays !== "object") state.studyDays = {};
  Object.keys(state.dailyXp).forEach((k) => {
    if (state.dailyXp[k] > 0) state.studyDays[k] = true;
  });

  const prevStreak = Math.max(1, Number(state.streak) || 1);
  state.longestStreak = Math.max(Number(state.longestStreak) || 1, prevStreak);

  if (!state.lastStudyDay) {
    state.streak = prevStreak;
    state.lastStudyDay = today;
  } else if (state.lastStudyDay !== today) {
    const diff = diffLocalDays(state.lastStudyDay, today);
    if (diff === 1) {
      state.streak = prevStreak + 1;
      state.lastStudyDay = today;
    } else if (diff > 1) {
      state.streak = 1;
      state.lastStudyDay = today;
    } else {
      // Earlier UTC-ahead timestamp or clock skew: normalize to today without breaking streak
      state.streak = prevStreak;
      state.lastStudyDay = today;
    }
  } else {
    state.streak = prevStreak;
  }

  state.studyDays[today] = true;
  const hist = computeHistoryStreak(state.dailyXp, state.studyDays, today);
  if (hist > state.streak) state.streak = hist;
  state.longestStreak = Math.max(Number(state.longestStreak) || 1, state.streak);

  if (!silent) {
    saveState();
    updateHeaderStats();
  }
  return state.streak;
}

function addXp(points) {
  const today = getLocalDateKey();
  touchStudyDay(true);
  // Ghi vào phần XP của máy này trong sổ (phiếu 005) rồi mới cộng tổng, để 2 máy cùng học không mất XP.
  const led = ensureSyncLedger(state);
  const devId = getSyncDeviceId();
  const mine = led.dev[devId] || (led.dev[devId] = { xp: 0, daily: {} });
  if (!mine.daily || typeof mine.daily !== "object") mine.daily = {};
  mine.xp = (Number(mine.xp) || 0) + points;
  mine.daily[today] = (Number(mine.daily[today]) || 0) + points;
  state.xp = (Number(state.xp) || 0) + points;
  state.dailyXp[today] = (state.dailyXp[today] || 0) + points;
  saveState();
  updateHeaderStats();
  playSfx(points >= 20 ? "fanfare" : "ok");
}

/* Hộp Ôn 5 phút hôm nay — lặp lại ngắt quãng theo từng từ (phiếu 014).
   - state.vocabSrs[hanzi] = { b, d, r, l, t }: b = hộp 1..5, d = ngày hẹn ôn (giờ máy, YYYY-MM-DD),
     r = số lần nhớ đúng, l = số lần quên (cả hai chỉ tăng), t = Date.now() lần cập nhật cuối.
     Khóa ngắn để state_json + gói keepalive nhỏ. Không ghi vào syncClock: khi gộp 2 máy, mỗi từ
     tự so mốc t (xem mergeVocabSrs trong cloud.js).
   - state.dailyReviewDone[YYYY-MM-DD] = { c, ok, at }: ngày đã hoàn thành hộp ôn (giữ 180 ngày gần nhất).
   Mọi XP của hộp ôn đi qua addXp(). */
const SRS_BOX_DAYS = [0, 1, 3, 7, 14, 30];
const DAILY_REVIEW_KEEP_DAYS = 180;
const SRS_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function normalizeSrsEntry(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const int = (v) => Math.max(0, Math.floor(Number(v)) || 0);
  return {
    b: Math.min(5, int(o.b)),
    d: SRS_DATE_RE.test(String(o.d || "")) ? String(o.d) : "",
    r: int(o.r),
    l: int(o.l),
    t: int(o.t),
  };
}

// Tính trạng thái kế tiếp (không ghi). cur = normalizeSrsEntry(...); outcome = "again" | "hard" | "good" | "easy".
function computeSrsNext(cur, outcome, todayKey) {
  const today = todayKey || getLocalDateKey();
  let b = cur.b;
  let r = cur.r;
  let l = cur.l;
  let days;
  if (outcome === "again") {
    b = 1;
    l += 1;
    days = 1;
  } else if (outcome === "hard") {
    b = Math.max(1, cur.b);
    r += 1;
    days = b <= 1 ? 1 : Math.max(1, Math.round(SRS_BOX_DAYS[b] * 0.6));
  } else if (outcome === "easy") {
    b = Math.min(5, Math.max(2, (cur.b || 0) + 2));
    r += 1;
    days = SRS_BOX_DAYS[b];
  } else {
    b = Math.min(5, (cur.b || 0) + 1);
    r += 1;
    days = SRS_BOX_DAYS[b];
  }
  return { b, d: shiftLocalDateKey(today, days), r, l, days };
}

// Ghi kết quả ôn một từ. opts.base: tính lại từ bản trước câu hỏi (nút chỉnh Hơi khó/Tốt/Quá dễ, không cộng đúp r);
// opts.skipSave: nơi gọi tự saveState() ngay sau đó.
function recordVocabSrs(hanzi, outcome, opts = {}) {
  const key = String(hanzi || "").trim();
  if (!key || !state) return null;
  if (!state.vocabSrs || typeof state.vocabSrs !== "object" || Array.isArray(state.vocabSrs)) state.vocabSrs = {};
  const today = getLocalDateKey();
  const baseRaw = Object.prototype.hasOwnProperty.call(opts, "base") ? opts.base : state.vocabSrs[key];
  const cur = normalizeSrsEntry(baseRaw);
  const nx = computeSrsNext(cur, outcome, today);
  // Mốc t luôn lớn hơn cả bản đang lưu (khi tính lại từ opts.base trong cùng 1 ms, bản vừa ghi phải bị thay khi gộp 2 máy).
  const stored = state.vocabSrs[key];
  const prevStoredT = (stored && Number(stored.t)) || 0;
  const entry = { b: nx.b, d: nx.d, r: nx.r, l: nx.l, t: Math.max(Date.now(), cur.t + 1, prevStoredT + 1) };
  state.vocabSrs[key] = entry;
  if (!opts.skipSave) saveState();
  return { prevBox: cur.b, nextBox: nx.b, due: nx.d, days: nx.days, entry: Object.assign({}, entry) };
}

// Giữ tối đa DAILY_REVIEW_KEEP_DAYS ngày mới nhất (khóa YYYY-MM-DD so theo chuỗi). Trả về object mới.
function pruneDailyReviewDone(map) {
  const src = map && typeof map === "object" && !Array.isArray(map) ? map : {};
  const keys = Object.keys(src).filter((k) => SRS_DATE_RE.test(k) && src[k] && typeof src[k] === "object").sort();
  const out = {};
  keys.slice(-DAILY_REVIEW_KEEP_DAYS).forEach((k) => {
    const v = src[k];
    out[k] = { c: Math.max(0, Number(v.c) || 0), ok: Math.max(0, Number(v.ok) || 0), at: Math.max(0, Number(v.at) || 0) };
  });
  return out;
}

/* Từ tự tạo vào Hộp Ôn (phiếu 027): từ trong Sổ tay bấm "Thêm vào lịch ôn" có lịch riêng ở state.vocabSrs["u:<chữ Hán>"]
   (cùng khuôn {b,d,r,l,t}). Bỏ khỏi lịch ôn = ghi lại {b:0,...,t mới} (mốc xóa; mergeVocabSrs giữ mốc này cho khóa "u:").
   Mỗi phiên Hộp Ôn trộn tối đa DR_USER_MAX từ "u:" đến hạn (js/tools.js). Không cộng XP riêng. */
const SRS_USER_PREFIX = "u:";
function srsUserKey(hanzi) {
  return SRS_USER_PREFIX + String(hanzi || "").trim();
}
function isUserSrsEnrolled(hanzi) {
  const raw = state && state.vocabSrs && state.vocabSrs[srsUserKey(hanzi)];
  return !!(raw && normalizeSrsEntry(raw).b > 0);
}
// on = true: vào lịch ôn (đến hạn ngay hôm nay, hộp 1); on = false: bỏ khỏi lịch ôn. Trả về true nếu có đổi.
function setUserSrsEnrolled(hanzi, on) {
  const hz = String(hanzi || "").trim();
  if (!hz || !state) return false;
  if (!state.vocabSrs || typeof state.vocabSrs !== "object" || Array.isArray(state.vocabSrs)) state.vocabSrs = {};
  const key = srsUserKey(hz);
  const prev = normalizeSrsEntry(state.vocabSrs[key]);
  if (on === (prev.b > 0)) return false;
  const t = Math.max(Date.now(), prev.t + 1);
  state.vocabSrs[key] = on
    ? { b: 1, d: getLocalDateKey(), r: prev.r, l: prev.l, t }
    : { b: 0, d: "", r: prev.r, l: prev.l, t };
  saveState();
  return true;
}

// Tập chữ Hán học viên đã gặp: từ đã có lịch ôn, từ của các bài đã đánh dấu xong (tra HANZI_FAMILY_INDEX đã nạp sẵn
// + sách đã nạp), Sổ tay, từ tự thêm, từ đã thuộc. Không nạp thêm tệp dữ liệu nào.
function collectSrsLearnedWords() {
  const out = new Set();
  if (!state) return out;
  const add = (hz) => { const k = String(hz || "").trim(); if (k) out.add(k); };
  Object.keys(state.vocabSrs || {}).forEach((k) => { if (!k.startsWith(SRS_USER_PREFIX)) add(k); });
  const completed = state.completed || {};
  const idx = window.HANZI_FAMILY_INDEX;
  if (idx && Array.isArray(idx.w) && Array.isArray(idx.b)) {
    idx.w.forEach((row) => { if (completed[`${idx.b[row[3]]}-${row[4]}`]) add(row[0]); });
  }
  BOOK_ORDER.forEach((bookId) => {
    const book = curriculum && curriculum[bookId];
    if (!book || !Array.isArray(book.lessons)) return;
    book.lessons.forEach((l) => {
      if (completed[lessonKey(bookId, l.lesson)]) (l.vocab || []).forEach((v) => v && add(v.hanzi));
    });
  });
  (Array.isArray(state.savedWords) ? state.savedWords : []).forEach((w) => w && add(w.hanzi));
  (Array.isArray(state.customWords) ? state.customWords : []).forEach((w) => w && add(w.hanzi));
  const mastered = state.masteredWords || {};
  Object.keys(mastered).forEach((k) => { if (mastered[k]) add(k); });
  return out;
}

// Tóm tắt cho thẻ Trang chủ (chỉ đọc state + dữ liệu đã nạp sẵn).
function getDailyReviewSummary(todayKey) {
  const today = todayKey || getLocalDateKey();
  const tomorrow = shiftLocalDateKey(today, 1);
  const srs = (state && state.vocabSrs) || {};
  let due = 0, weak = 0, strong = 0, dueTomorrow = 0, tracked = 0;
  Object.keys(srs).forEach((k) => {
    const e = normalizeSrsEntry(srs[k]);
    if (!e.b) return;
    tracked += 1;
    if (e.d && e.d <= today) due += 1;
    if (e.l > 0 && e.b <= 2) weak += 1;
    if (e.b >= 3) strong += 1;
    if (e.d === tomorrow) dueTomorrow += 1;
  });
  const learnedCount = collectSrsLearnedWords().size;
  const isStarter = learnedCount === 0 && !Object.keys(state.completed || {}).length;
  const doneMap = state.dailyReviewDone || {};
  const done = doneMap[today] && typeof doneMap[today] === "object" ? doneMap[today] : null;
  const plan = isStarter ? { vocab: 5, listen: 2, grammar: 1 } : { vocab: 5, listen: 2, grammar: 2 };
  plan.total = plan.vocab + plan.listen + plan.grammar;
  return { today, due, weak, strong, dueTomorrow, tracked, learnedCount, isStarter, done, plan };
}

function pickZhVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("zh")) || null;
}

const studyTextState = {
  textIdx: 0,
  subMode: "read", // "read" | "comprehension" | "dictation"
  showRefInQuiz: false,
  quizAnswers: {},
  dictInputs: {},
  dictFeedback: {},
};

function getActiveLessonTexts(l) {
  if (!l) return [];
  const key = lessonKey(state.bookId, l.lesson);
  const tb = window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[key];
  if (Array.isArray(tb) && tb.length) return tb;
  return [
    {
      id: 1,
      label: "Bài khóa 1 (课文 1)",
      scene: "",
      sceneVi: "",
      isNarrative: false,
      lines: l.dialogues || [],
      readingQuiz: [],
    },
  ];
}

function getActiveDialogueLines(l) {
  const texts = getActiveLessonTexts(l);
  if (!texts.length) return [];
  const cur = texts[studyTextState.textIdx] || texts[0];
  return cur.lines || [];
}

function updateFloatingPlayerBar() {
  const bar = document.getElementById("floatingPlayerBar");
  const l = getCurrentLesson();
  if (!bar || !l || !dialoguePlayer.active || (state.view === "lesson" && state.activeTab === "study")) {
    if (bar) bar.classList.add("hidden");
    return;
  }
  const activeLines = getActiveDialogueLines(l);
  const curLine = activeLines[dialoguePlayer.idx] || activeLines[0];
  if (!curLine) return;
  bar.classList.remove("hidden");
  bar.innerHTML = `
          <div class="floating-player-meta">
            <div style="font-size:11.5px;font-weight:800;color:var(--primary);">
              ${escapeHtml(curLine.speaker)} · Câu ${dialoguePlayer.idx + 1}/${activeLines.length}
            </div>
            <div class="zh" style="font-size:15.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(curLine.hanzi)}</div>
            <div style="font-size:12px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(curLine.vi)}</div>
          </div>
          <div class="toolbar-row">
            <button type="button" class="btn-pill" id="btnFpPrev" title="Câu trước">⏮</button>
            <button type="button" class="btn-pill primary" id="btnFpPlay">${dialoguePlayer.paused ? "▶ Tiếp" : "⏸ Dừng"}</button>
            <button type="button" class="btn-pill" id="btnFpNext" title="Câu sau">⏭</button>
            <button type="button" class="btn-pill" id="btnToggleRateFp">${state.speechRate}x</button>
            <button type="button" class="btn-pill" id="btnFpStop" style="border-color:var(--danger-border);color:var(--danger);">⏹</button>
          </div>
        `;
}

function updateDialoguePlayerButtons() {
  const playBtn = document.getElementById("btnSpeakAllDialogues");
  const stopBtn = document.getElementById("btnStopDialogues");
  const vnBar = document.getElementById("stickyPlayerVnText");
  const l = getCurrentLesson();
  if (!l) return;
  const lessonTexts = getActiveLessonTexts(l);
  const curText = lessonTexts[studyTextState.textIdx] || lessonTexts[0] || {};
  const activeLines = curText.lines || [];
  const total = activeLines.length;
  const rows = document.querySelectorAll(".dialogue-row");
  const activeIdx = loopPlayer.idx >= 0 ? loopPlayer.idx : (dialoguePlayer.active ? dialoguePlayer.idx : -1);
  rows.forEach((r, i) => r.classList.toggle("speaking", activeIdx >= 0 && i === activeIdx));

  if (playBtn) {
    playBtn.classList.add("primary");
    if (!dialoguePlayer.active) {
      playBtn.innerHTML = `${ico("play")} Phát cả đoạn`;
      if (stopBtn) stopBtn.classList.add("hidden");
    } else if (!dialoguePlayer.paused) {
      playBtn.innerHTML = `Dừng, câu ${dialoguePlayer.idx + 1}/${total}`;
      if (stopBtn) stopBtn.classList.remove("hidden");
    } else {
      playBtn.innerHTML = `${ico("play")} Tiếp (${dialoguePlayer.idx + 1}/${total})`;
      if (stopBtn) stopBtn.classList.remove("hidden");
    }
  }
  if (vnBar) {
    const line = activeIdx >= 0 ? activeLines[activeIdx] : null;
    if (line) {
      const spk = curText.isNarrative ? `Câu ${activeIdx + 1}` : line.speaker;
      vnBar.innerHTML = `<strong>${escapeHtml(spk)} (${activeIdx + 1}/${total}):</strong> ${escapeHtml(line.vi || line.hanzi)}`;
    } else {
      vnBar.innerHTML = "";
    }
  }
  updateFloatingPlayerBar();
}

const loopPlayer = { runId: 0, idx: -1 };

function refreshLoopButtons() {
  document.querySelectorAll(".loop-btn").forEach((b) => {
    const on = Number(b.dataset.loopLine) === loopPlayer.idx;
    b.classList.toggle("active", on);
    b.textContent = on ? "⏹ Dừng lặp" : "Lặp câu";
  });
  document.querySelectorAll(".dialogue-row").forEach((r, i) => {
    if (loopPlayer.idx >= 0) r.classList.toggle("speaking", i === loopPlayer.idx);
  });
}

function loopStep(myRun) {
  const l = getCurrentLesson();
  const activeLines = getActiveDialogueLines(l);
  if (!l || myRun !== loopPlayer.runId || loopPlayer.idx < 0 || !activeLines[loopPlayer.idx]) return;
  const text = activeLines[loopPlayer.idx].hanzi;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = state.speechRate || 1.0;
  const zv = pickZhVoice();
  if (zv) u.voice = zv;
  u.onend = () => {
    if (myRun !== loopPlayer.runId) return;
    setTimeout(() => loopStep(myRun), 1500);
  };
  u.onerror = () => {};
  window.speechSynthesis.speak(u);
}

function toggleLoopLine(idx) {
  if (!("speechSynthesis" in window)) return;
  const wasSame = loopPlayer.idx === idx;
  stopDialoguePlayback(true);
  if (wasSame) {
    refreshLoopButtons();
    document.querySelectorAll(".dialogue-row").forEach((r) => r.classList.remove("speaking"));
    return;
  }
  loopPlayer.idx = idx;
  const myRun = ++loopPlayer.runId;
  refreshLoopButtons();
  setTimeout(() => loopStep(myRun), 40);
}

function stopDialoguePlayback(skipUiUpdate) {
  loopPlayer.runId += 1;
  loopPlayer.idx = -1;
  document.querySelectorAll(".loop-btn").forEach((b) => { b.classList.remove("active"); b.textContent = "Lặp câu"; });
  dialoguePlayer.runId += 1;
  dialoguePlayer.active = false;
  dialoguePlayer.paused = false;
  dialoguePlayer.idx = 0;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  document.querySelectorAll(".dialogue-row").forEach((r) => r.classList.remove("speaking"));
  if (!skipUiUpdate) updateDialoguePlayerButtons();
  else updateFloatingPlayerBar();
}

function playCurrentDialogueLine() {
  const l = getCurrentLesson();
  const activeLines = getActiveDialogueLines(l);
  if (!l || !dialoguePlayer.active || dialoguePlayer.paused) return;
  if (dialoguePlayer.idx >= activeLines.length) {
    stopDialoguePlayback();
    return;
  }
  const myRunId = ++dialoguePlayer.runId;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  const rows = document.querySelectorAll(".dialogue-row");
  rows.forEach((r) => r.classList.remove("speaking"));
  if (rows[dialoguePlayer.idx]) {
    rows[dialoguePlayer.idx].classList.add("speaking");
    rows[dialoguePlayer.idx].scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  updateDialoguePlayerButtons();

  if (!("speechSynthesis" in window)) return;
  const textToSpeak = activeLines[dialoguePlayer.idx].hanzi;
  setTimeout(() => {
    if (myRunId !== dialoguePlayer.runId || !dialoguePlayer.active || dialoguePlayer.paused) return;
    const u = new SpeechSynthesisUtterance(textToSpeak);
    u.lang = "zh-CN";
    u.rate = state.speechRate || 1.0;
    const zv = pickZhVoice();
    if (zv) u.voice = zv;
    u.onend = () => {
      if (myRunId !== dialoguePlayer.runId || !dialoguePlayer.active || dialoguePlayer.paused) return;
      dialoguePlayer.idx += 1;
      if (state.autoPause) {
        setTimeout(() => {
          if (myRunId !== dialoguePlayer.runId || !dialoguePlayer.active || dialoguePlayer.paused) return;
          playCurrentDialogueLine();
        }, 2600);
      } else {
        playCurrentDialogueLine();
      }
    };
    u.onerror = () => {
      if (myRunId !== dialoguePlayer.runId || !dialoguePlayer.active || dialoguePlayer.paused) return;
      stopDialoguePlayback();
    };
    window.speechSynthesis.speak(u);
  }, 35);
}

function startOrToggleDialoguePlayback() {
  const l = getCurrentLesson();
  const activeLines = getActiveDialogueLines(l);
  if (!("speechSynthesis" in window) || !l || !activeLines.length) return;
  if (!dialoguePlayer.active) {
    dialoguePlayer.active = true;
    dialoguePlayer.paused = false;
    dialoguePlayer.idx = 0;
    playCurrentDialogueLine();
  } else if (!dialoguePlayer.paused) {
    dialoguePlayer.runId += 1;
    dialoguePlayer.paused = true;
    window.speechSynthesis.cancel();
    updateDialoguePlayerButtons();
  } else {
    dialoguePlayer.paused = false;
    playCurrentDialogueLine();
  }
}

function stepRoleplay() {
  const l = getCurrentLesson();
  const activeLines = getActiveDialogueLines(l);
  if (!l || !roleplayState.active || !roleplayState.playing) return;
  if (roleplayState.turnIdx >= activeLines.length) {
    roleplayState.playing = false;
    roleplayState.turnIdx = 0;
    roleplayState.micResult = null;
    addXp(20);
    renderTabContent();
    return;
  }
  const line = activeLines[roleplayState.turnIdx];
  roleplayState.micResult = null;
  roleplayState.micListening = false;
  renderTabContent();
  if (line.speaker === roleplayState.userSpeaker) {
    return; // Pause and wait for user turn
  }
  // Partner speaks automatically
  const myRpId = ++roleplayState.runId;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line.hanzi);
    u.lang = "zh-CN";
    u.rate = state.speechRate || 1.0;
    const zv = pickZhVoice();
    if (zv) u.voice = zv;
    u.onend = () => {
      if (myRpId !== roleplayState.runId || !roleplayState.playing) return;
      roleplayState.turnIdx += 1;
      stepRoleplay();
    };
    u.onerror = () => {};
    window.speechSynthesis.speak(u);
  }
}

/* Nhận giọng nói tiếng Trung (zh-CN) một lần và chấm theo câu đúng — dùng chung cho Đóng vai (runRoleplayMic),
   Shadowing (runShadowingSpeechCheck js/shadowing.js) và nút "Nói thử" (runSayTry). Phiếu 025.
   Điểm = phần trăm chữ của câu đúng xuất hiện trong lời nhận được (cách chấm cũ, giữ nguyên).
   cb: { onUnsupported(), onStart(), onResult(spoken, pct), onError(), onEnd(), onFail() } — hàm nào không cần thì bỏ. */
function isSpeechRecognitionSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function scoreSpokenChars(spoken, target) {
  const ref = Array.from(normalizeZh(target));
  const got = normalizeZh(spoken);
  let hits = 0;
  ref.forEach((ch) => { if (got.includes(ch)) hits += 1; });
  return ref.length ? Math.round((hits / ref.length) * 100) : 0;
}

function runSpeechCheck(target, cb) {
  const handlers = cb || {};
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (handlers.onUnsupported) handlers.onUnsupported();
    return;
  }
  if (handlers.onStart) handlers.onStart();
  try {
    const rec = new SR();
    rec.lang = "zh-CN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const spoken = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : "";
      if (handlers.onResult) handlers.onResult(spoken, scoreSpokenChars(spoken, target));
    };
    rec.onerror = () => { if (handlers.onError) handlers.onError(); };
    rec.onend = () => { if (handlers.onEnd) handlers.onEnd(); };
    rec.start();
  } catch (err) {
    if (handlers.onFail) handlers.onFail();
  }
}

function runRoleplayMic() {
  const l = getCurrentLesson();
  const activeLines = getActiveDialogueLines(l);
  if (!l) return;
  const line = activeLines[roleplayState.turnIdx];
  if (!line) return;
  runSpeechCheck(line.hanzi, {
    onUnsupported: () => {
      roleplayState.micResult = "Trình duyệt không hỗ trợ Mic — hãy đọc to rồi bấm '✓ Đã đọc'!";
      renderTabContent();
    },
    onStart: () => {
      roleplayState.micListening = true;
      roleplayState.micResult = "Đang nghe tiếng Trung...";
      renderTabContent();
    },
    onResult: (spoken, pct) => {
      roleplayState.micListening = false;
      roleplayState.micResult = `Nghe được: “${spoken}” · Khớp ${pct}%`;
      if (pct >= 60) {
        addXp(10);
      } else {
        playSfx("bad");
      }
      renderTabContent();
    },
    onError: () => {
      roleplayState.micListening = false;
      roleplayState.micResult = "Không nhận được giọng nói — kiểm tra Micro hoặc bấm '✓ Đã đọc'.";
      renderTabContent();
    },
    onEnd: () => {
      if (roleplayState.micListening) {
        roleplayState.micListening = false;
        renderTabContent();
      }
    },
    onFail: () => {
      roleplayState.micListening = false;
      roleplayState.micResult = "Không thể mở Micro trên tab này.";
      renderTabContent();
    },
  });
}

/* "Nói thử" (phiếu 025): nút 🎤 ở mặt sau Thẻ nhớ và cạnh mỗi câu bài khóa. Nhận giọng zh-CN, tô TỪNG CHỮ của câu đúng
   xanh/đỏ (computeCharDiffHtml) + điểm 0–100. Không cộng XP, không ghi state (tránh bấm lấy điểm). Kết quả chỉ nằm trong
   phần tử .tdh-say-res ngay cạnh nút (vẽ lại tab thì mất, không sao). Trình duyệt không hỗ trợ: hướng dẫn "đọc to rồi tự chấm". */
let sayTryBusy = false;
function runSayTry(btn) {
  const target = btn && btn.dataset ? btn.dataset.sayTry : "";
  const row = btn && btn.closest ? btn.closest(".tdh-say-row") : null;
  const out = row ? row.querySelector("[data-say-res]") : null;
  if (!target || !out || sayTryBusy) return;
  const show = (html) => { out.innerHTML = html; };
  runSpeechCheck(target, {
    onUnsupported: () => show(`<span class="tdh-say-msg">Trình duyệt này chưa nhận được giọng nói. Hãy bấm 🔊 nghe mẫu, đọc to theo rồi tự so với chữ nhé (Chrome/Edge hỗ trợ tốt nhất).</span>`),
    onStart: () => {
      sayTryBusy = true;
      btn.disabled = true;
      if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      show(`<span class="tdh-say-msg">Đang nghe, bạn đọc câu này nhé...</span>`);
    },
    onResult: (spoken, pct) => {
      const cls = pct >= 80 ? "ok" : pct >= 50 ? "mid" : "low";
      show(`<span class="tdh-say-score ${cls}">${pct}</span><span class="tdh-say-diff zh">${computeCharDiffHtml(spoken, target)}</span><span class="tdh-say-heard">Nghe được: “${escapeHtml(spoken)}”</span>`);
    },
    onError: () => show(`<span class="tdh-say-msg">Không thu được giọng rõ ràng. Kiểm tra Micro rồi thử lại, hoặc đọc to rồi tự chấm.</span>`),
    onEnd: () => { sayTryBusy = false; btn.disabled = false; },
    onFail: () => { sayTryBusy = false; btn.disabled = false; show(`<span class="tdh-say-msg">Không thể mở Micro trên tab này.</span>`); },
  });
}

function speak(text, customRate) {
  touchStudyDay();
  if (!("speechSynthesis" in window) || !text) return;
  stopDialoguePlayback();
  setTimeout(() => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-CN";
    utter.rate = customRate || state.speechRate || 1.0;
    const zhVoice = pickZhVoice();
    if (zhVoice) utter.voice = zhVoice;
    window.speechSynthesis.speak(utter);
  }, 25);
}

function getCurrentBook() {
  return curriculum[state.bookId] || curriculum.hsk1;
}

function getCurrentLesson() {
  const b = getCurrentBook();
  if (!b || !b.lessons) return null;
  return b.lessons.find((l) => l.lesson === state.lessonNum) || b.lessons[0];
}

function lessonKey(bookId, lessonNum) {
  return `${bookId}-${lessonNum}`;
}

const hardDrillCache = {};
const hardNoHintInputs = {};
const hardNoHintUsed = {};
const hardScrambleTiles = {};
const hardMcqChosen = {};
const hardTransInputs = {};

function renderTabContent() {
  const l = getCurrentLesson();
  if (!l) return;
  document.querySelectorAll(".mode-tab").forEach((t) => {
    const isAct = t.dataset.tab === state.activeTab;
    t.classList.toggle("active", isAct);
    t.setAttribute("aria-selected", isAct ? "true" : "false");
  });
  const host = document.getElementById("tabContent");
  stopFcStrokeAnim();
  if (state.activeTab === "study") {
    host.innerHTML = renderStudyTab(l);
    updateDialoguePlayerButtons();
    if (studyTextState.subMode === "read" && (memoState.open || (memoStore[memoKey()] || []).length)) {
      redrawStudyMemo();
    }
    if (studyTextState.subMode === "comprehension" && !window.EXTENDED_DICT) {
      ensureExtendedDict().then((ok) => {
        if (ok && state.activeTab === "study" && studyTextState.subMode === "comprehension") renderTabContent();
      });
    }
  } else if (state.activeTab === "vocab") {
    host.innerHTML = renderVocabLabTab(l);
    if (!window.VOCAB_IMAGE_MAP || !window.HANVIET_CHAR_MAP) {
      Promise.all([ensureVocabImages(), ensureHanVietData()]).then((res) => {
        if (res.some(Boolean) && state.activeTab === "vocab") renderTabContent();
      });
    }
    // Chữ đang hiện trên sân khấu: mặt sau thẻ nhớ (ô điền tự) và các nút chữ của Tập viết
    const strokeChars = Array.from(host.querySelectorAll("#flashcardBox .flashcard-back .tianzige-box[data-inspect-char], [data-write-char]"))
      .map((el) => el.dataset.inspectChar || el.textContent || "");
    if (!strokeDataReadyFor(strokeChars)) {
      ensureStrokeData(strokeChars).then((ok) => {
        if (ok && state.view === "lesson" && state.activeTab === "vocab" && vocabLabState.subMode === "flashcard" && vocabLabState.flipped) {
          startFlashcardStrokeAnimation(40);
        }
      });
    }
    if (vocabLabState.subMode === "flashcard" && vocabLabState.flipped) {
      startFlashcardStrokeAnimation(80);
    }
    if (vocabLabState.subMode === "write") {
      redrawWritePad();
      if (!strokeDataReadyFor(strokeChars)) {
        ensureStrokeData(strokeChars).then((ok) => {
          if (ok && state.activeTab === "vocab" && vocabLabState.subMode === "write") renderTabContent();
        });
      }
    }
  } else if (state.activeTab === "grammar") {
    host.innerHTML = renderGrammarTab(l);
    const bid = state.bookId;
    if (GRAMMAR_COMIC_BOOKS[bid] && !(window.GRAMMAR_COMICS && window.GRAMMAR_COMICS[`${bid}-1`])) {
      ensureGrammarComics(bid).then((ok) => {
        if (ok && state.activeTab === "grammar" && state.bookId === bid) renderTabContent();
      });
    }
  } else if (state.activeTab === "workbook") {
    host.innerHTML = renderWorkbookTab(l);
  } else {
    host.innerHTML = renderSkillsTab(l);
  }
  renderFloatingMemoDock();
}

function setView(viewName) {
  stopFcStrokeAnim();
  const nextView = ["home", "book", "lesson", "shadowing", "exams"].includes(viewName) ? viewName : "home";
  if (state.view === "shadowing" && nextView !== "shadowing") {
    teardownShadowingPlayback(true);
  }
  if (state.view === "exams" && nextView !== "exams") {
    if (typeof flushExamDraftNow === "function") flushExamDraftNow();
    if (typeof teardownExamPlayback === "function") teardownExamPlayback(true);
  }
  state.view = nextView;
  closeMobileDrawer();
  syncTopNav();
  if (nextView === "shadowing") {
    openShadowingView();
  } else if (nextView === "exams") {
    openExamsView();
  } else {
    renderAll();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectBook(bookId, targetLessonNum = 1, targetView = "book") {
  const meta = BOOK_META[bookId];
  if (!meta) return;
  stopDialoguePlayback(true);
  if (typeof flushExamDraftNow === "function") flushExamDraftNow();
  if (typeof teardownExamPlayback === "function") teardownExamPlayback(true);
  mixedReviewState.active = false;
  state.bookId = bookId;
  state.lessonNum = targetLessonNum;
  state.view = targetView || "book";
  studyTextState.textIdx = 0;
  studyTextState.subMode = "read";
  studyTextState.showRefInQuiz = false;
  activeClozeSlot = null;
  roleplayState.playing = false; roleplayState.turnIdx = 0; roleplayState.userSpeaker = ""; roleplayState.runId += 1;
  resetVocabLabForLesson();
  closeMobileDrawer();
  saveState();
  const textReady = !!(window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[`${bookId}-1`]);
  if (!curriculum[bookId] || !textReady) {
    renderAll();
    ensureBookLoaded(bookId).then(() => {
      if (state.bookId === bookId) renderAll();
    });
    return;
  }
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectLesson(lessonNum) {
  const b = getCurrentBook();
  if (!b) return;
  stopDialoguePlayback(true);
  if (typeof flushExamDraftNow === "function") flushExamDraftNow();
  if (typeof teardownExamPlayback === "function") teardownExamPlayback(true);
  mixedReviewState.active = false;
  state.lessonNum = lessonNum;
  state.view = "lesson";
  studyTextState.textIdx = 0;
  studyTextState.subMode = "read";
  studyTextState.showRefInQuiz = false;
  activeClozeSlot = null;
  roleplayState.playing = false; roleplayState.turnIdx = 0; roleplayState.userSpeaker = ""; roleplayState.runId += 1;
  resetVocabLabForLesson();
  closeMobileDrawer();
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAll() {
  applyTheme();
  applyAppearance();
  renderStaticUiLabels();
  updateHeaderStats();
  syncTopNav();
  const v = ["home", "book", "lesson", "shadowing", "exams"].includes(state.view) ? state.view : "home";
  const elHome = document.getElementById("viewHome");
  const elBook = document.getElementById("viewBook");
  const elLesson = document.getElementById("viewLesson");
  const elShadowing = document.getElementById("viewShadowing");
  const elExams = document.getElementById("viewExams");
  if (elHome) elHome.classList.toggle("hidden", v !== "home");
  if (elBook) elBook.classList.toggle("hidden", v !== "book");
  if (elLesson) elLesson.classList.toggle("hidden", v !== "lesson");
  if (elShadowing) elShadowing.classList.toggle("hidden", v !== "shadowing");
  if (elExams) elExams.classList.toggle("hidden", v !== "exams");
  const railHome = document.getElementById("railHome");
  const railSh = document.getElementById("railShadowing");
  const railEx = document.getElementById("railExams");
  if (railHome) railHome.classList.toggle("active", v === "home");
  if (railSh) railSh.classList.toggle("active", v === "shadowing");
  if (railEx) railEx.classList.toggle("active", v === "exams");
  if (v === "home") renderHomeView();
  else if (v === "book") renderBookView();
  else if (v === "shadowing") renderShadowingView();
  else if (v === "exams") renderExamsView();
  else renderLessonView();
  renderFloatingMemoDock();
  if (typeof syncAiContextUi === "function") syncAiContextUi();
}

function setFirstUnfilledCloze(l) {
  const prefix = lessonKey(state.bookId, l.lesson);
  for (let idx = 0; idx < l.exercises.cloze.items.length; idx++) {
    const idKey = `${prefix}-cloze-${idx}`;
    const arr = clozeUserAnswers[idKey] || new Array(l.exercises.cloze.items[idx].answers.length).fill("");
    for (let bIdx = 0; bIdx < l.exercises.cloze.items[idx].answers.length; bIdx++) {
      if (!arr[bIdx]) {
        activeClozeSlot = { idKey, blankIdx: bIdx, itemIdx: idx };
        return activeClozeSlot;
      }
    }
  }
  activeClozeSlot = null;
  return null;
}

function computeCharDiffHtml(userText, refText) {
  const uClean = normalizeZh(userText);
  const rClean = normalizeZh(refText);
  if (!rClean) return "";
  // LCS character alignment for clear green/red diff
  const m = uClean.length, n = rClean.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = uClean[i - 1] === rClean[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const matched = new Set();
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (uClean[i - 1] === rClean[j - 1]) {
      matched.add(j - 1);
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  return Array.from(rClean).map((ch, idx) =>
    matched.has(idx)
      ? `<span class="diff-char-ok">${escapeHtml(ch)}</span>`
      : `<span class="diff-char-miss">${escapeHtml(ch)}</span>`
  ).join("");
}

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initCore() {
  TOTAL_LESSONS = BOOK_ORDER.reduce((sum, id) => sum + (BOOK_META[id]?.totalLessons || 0), 0);
  curriculum = window.HSK_CURRICULUM = window.HSK_CURRICULUM || {};
  window.__ensureAllCurriculumData = () => Promise.all([ensureAllBooksLoaded(), ensureVocabImages(), ensureHanVietData()]);
  state = loadState();
  ensureSyncLedger(state);
  refreshSyncShadow();
  memoStore = loadMemoStore();
  Object.entries(TONE_VOWELS).forEach(([base, forms]) => {
    forms.forEach((ch) => { STRIP_TONE[ch] = base; });
  });
}
