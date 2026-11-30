// Tiếng Trung Dễ Hiểu · js/app.js — toàn bộ logic ứng dụng (một hàm initHoanguApp chạy khi DOM sẵn sàng).
    function initHoanguApp() {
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
      const TOTAL_LESSONS = BOOK_ORDER.reduce((sum, id) => sum + (BOOK_META[id]?.totalLessons || 0), 0);
      function formatLessonDisplayNum(bookId, lessonNum) {
        const offset = (BOOK_META[bookId] && BOOK_META[bookId].lessonOffset) || 0;
        return String(Number(lessonNum || 1) + offset).padStart(2, "0");
      }
      const curriculum = window.HSK_CURRICULUM = window.HSK_CURRICULUM || {};

      /* On-demand lazy loader for heavy/per-book offline data scripts (100% file:// safe) */
      const DATA_ASSET_VER = "20261130a";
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
      function ensureStrokeData() {
        return window.HANZI_STROKE_DATA ? Promise.resolve(true) : loadDataScriptOnce("data/stroke_data.js");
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
      window.__ensureAllCurriculumData = () => Promise.all([ensureAllBooksLoaded(), ensureVocabImages(), ensureHanVietData()]);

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

      function loadState() {
        const defaults = {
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
          xp: 0,
          streak: 1,
          longestStreak: 1,
          dailyGoalXp: 30,
          lastStudyDay: getLocalDateKey(),
        };
        try {
          const raw = localStorage.getItem(STORE_KEY);
          if (!raw) return defaults;
          const merged = Object.assign(defaults, JSON.parse(raw));
          merged.view = "home";
          merged.uiStyle = (merged.uiStyle === "sketch" || merged.uiStyle === "clean") ? "sketch" : "neo";
          return merged;
        } catch (err) {
          return defaults;
        }
      }

      const state = loadState();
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
      const memoStore = loadMemoStore();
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
      Object.entries(TONE_VOWELS).forEach(([base, forms]) => {
        forms.forEach((ch) => { STRIP_TONE[ch] = base; });
      });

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

      function saveState(skipCloud = false) {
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
        state.xp = (Number(state.xp) || 0) + points;
        state.dailyXp[today] = (state.dailyXp[today] || 0) + points;
        saveState();
        updateHeaderStats();
        playSfx(points >= 20 ? "fanfare" : "ok");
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

      function runRoleplayMic() {
        const l = getCurrentLesson();
        const activeLines = getActiveDialogueLines(l);
        if (!l) return;
        const line = activeLines[roleplayState.turnIdx];
        if (!line) return;
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          roleplayState.micResult = "Trình duyệt không hỗ trợ Mic — hãy đọc to rồi bấm '✓ Đã đọc'!";
          renderTabContent();
          return;
        }
        try {
          const rec = new SR();
          rec.lang = "zh-CN";
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          roleplayState.micListening = true;
          roleplayState.micResult = "Đang nghe tiếng Trung...";
          renderTabContent();
          rec.onresult = (ev) => {
            const spoken = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : "";
            const ref = normalizeZh(line.hanzi);
            const got = normalizeZh(spoken);
            let match = 0;
            const refArr = Array.from(ref);
            refArr.forEach((ch) => { if (got.includes(ch)) match++; });
            const pct = refArr.length ? Math.round((match / refArr.length) * 100) : 0;
            roleplayState.micListening = false;
            roleplayState.micResult = `Nghe được: “${spoken}” · Khớp ${pct}%`;
            if (pct >= 60) {
              addXp(10);
            } else {
              playSfx("bad");
            }
            renderTabContent();
          };
          rec.onerror = () => {
            roleplayState.micListening = false;
            roleplayState.micResult = "Không nhận được giọng nói — kiểm tra Micro hoặc bấm '✓ Đã đọc'.";
            renderTabContent();
          };
          rec.onend = () => {
            if (roleplayState.micListening) {
              roleplayState.micListening = false;
              renderTabContent();
            }
          };
          rec.start();
        } catch (err) {
          roleplayState.micListening = false;
          roleplayState.micResult = "Không thể mở Micro trên tab này.";
          renderTabContent();
        }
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

      const FONT_VI_OPTIONS = [
        { id: "be-vietnam", name: "Be Vietnam Pro", desc: "Chuẩn hiện đại", css: '"Be Vietnam Pro", "Be Vietnam Pro Fallback", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
        { id: "nunito", name: "Nunito", desc: "Tròn mềm, dễ đọc", css: '"Nunito", "Be Vietnam Pro", "Segoe UI Rounded", sans-serif' },
        { id: "itim", name: "Itim", desc: "Nét viết tay sổ tay", css: '"Itim", "Be Vietnam Pro", "Comic Sans MS", cursive' },
        { id: "lora", name: "Lora", desc: "Chữ in sách cổ điển", css: '"Lora", Georgia, "Times New Roman", serif' },
        { id: "system", name: "Hệ thống", desc: "Nhanh, mặc định máy", css: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
      ];

      const FONT_ZH_OPTIONS = [
        { id: "noto-sans", name: "Chữ in hiện đại (Hệ thống)", desc: "Mặc định sắc nét, tải tức thì", css: '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans SC", "Heiti SC", sans-serif' },
        { id: "noto-serif", name: "Chữ Tống (Serif / SimSun)", desc: "Cổ điển, giống sách giáo trình", css: '"Noto Serif SC", "SimSun", "Songti SC", serif' },
        { id: "kaiti", name: "Khải Thư (KaiTi)", desc: "Nét bút Khải, chuẩn luyện viết", css: '"KaiTi", "STKaiti", "BiauKai", "Noto Serif SC", serif' },
        { id: "fangsong", name: "Phỏng Tống (FangSong)", desc: "Thanh mảnh, chuẩn đề thi giấy", css: '"ZCOOL XiaoWei", "FangSong", "STFangsong", serif' },
        { id: "mashan", name: "Thư Pháp (Ma Shan)", desc: "Nét bút lông nghệ thuật", css: '"Ma Shan Zheng", "KaiTi", "STKaiti", cursive' },
      ];

      const UI_LANG_OPTIONS = [
        { id: "vi", label: "🇻🇳 Tiếng Việt" },
        { id: "en", label: "🇬🇧 English" },
        { id: "zh", label: "🇨🇳 中文 (简体)" },
        { id: "ja", label: "🇯🇵 日本語" },
        { id: "ko", label: "🇰🇷 한국어" },
      ];

      const I18N = {
        vi: {
          brandSub: "Giáo trình HSK 3.0 · 68 Bài",
          navRoadmap: "Lộ trình",
          navTools: "Pinyin",
          navSearch: "Tìm",
          navNotebook: "Sổ tay",
          navLogin: "Đăng nhập",
          navSettings: "Cài đặt",
          btnMobileLessons: "Bài học",
          speakTitle: "Nghe",
          markDone: "Hoàn thành",
          doneState: "Đã học",
          nextLesson: "Bài tiếp →",
          tabStudy: "Bài khóa",
          tabVocab: "Từ vựng",
          tabGrammar: "Ngữ pháp",
          tabWorkbook: "Bài tập",
          tabSkills: "Kỹ năng",
          dayWord: "ngày",
          completedSuffix: "bài đã học",
          wbJumpHard: "Đến mục nâng cao (5–7)",
          wbSec1: "1. Điền từ vào chỗ trống",
          wbSec2: "2. Sắp xếp thành câu",
          wbSec3: "3. Tìm & sửa lỗi sai",
          wbSec4: "4. Phán đoán Đúng / Sai",
          wbSec5: "5. Điền từ không gợi ý",
          wbSec6: "6. Xếp câu từ chữ lẻ",
          wbSec7: "7. Săn lỗi HSK & Dịch",
          settingsTitle: "Cài đặt hiển thị",
        },
        en: {
          brandSub: "HSK 3.0 · 68 Lessons",
          navRoadmap: "Roadmap",
          navTools: "Pinyin",
          navSearch: "Search",
          navNotebook: "Notebook",
          navSettings: "Settings",
          btnMobileLessons: "Lessons",
          speakTitle: "Listen",
          markDone: "Complete",
          doneState: "Completed",
          nextLesson: "Next →",
          tabStudy: "Lesson",
          tabVocab: "Vocabulary",
          tabGrammar: "Grammar",
          tabWorkbook: "Workbook",
          tabSkills: "Skills",
          dayWord: "day(s)",
          completedSuffix: "lessons done",
          wbJumpHard: "Jump to Advanced (5–7)",
          wbSec1: "1. Fill in the Blanks",
          wbSec2: "2. Sentence Ordering",
          wbSec3: "3. Error Correction",
          wbSec4: "4. True / False",
          wbSec5: "5. Blind Cloze",
          wbSec6: "6. Character Scramble",
          wbSec7: "7. Error-Hunt & Translation",
          settingsTitle: "Display Settings",
        },
        zh: {
          brandSub: "新HSK 3.0 教程 · 68课",
          navRoadmap: "学习路线",
          navTools: "拼音部首",
          navSearch: "搜索",
          navNotebook: "生词本",
          navSettings: "设置",
          btnMobileLessons: "课程列表",
          speakTitle: "朗读",
          markDone: "标记已学",
          doneState: "已学完",
          nextLesson: "下一课 →",
          tabStudy: "课文",
          tabVocab: "生词训练",
          tabGrammar: "语法",
          tabWorkbook: "练习册",
          tabSkills: "综合技能",
          dayWord: "天",
          completedSuffix: "课已完成",
          wbJumpHard: "直达进阶题 (5–7)",
          wbSec1: "1. 选词填空",
          wbSec2: "2. 连词成句",
          wbSec3: "3. 改错句",
          wbSec4: "4. 判断题",
          wbSec5: "5. 无提示填空",
          wbSec6: "6. 散字组句",
          wbSec7: "7. 语病与翻译",
          settingsTitle: "显示设置",
        },
        ja: {
          brandSub: "HSK 3.0 · 全68課",
          navRoadmap: "学習計画",
          navTools: "ピンイン",
          navSearch: "検索",
          navNotebook: "単語帳",
          navSettings: "設定",
          btnMobileLessons: "レッスン",
          speakTitle: "音声",
          markDone: "完了にする",
          doneState: "学習済み",
          nextLesson: "次の課 →",
          tabStudy: "本文",
          tabVocab: "単語練習",
          tabGrammar: "文法",
          tabWorkbook: "演習問題",
          tabSkills: "総合練習",
          dayWord: "日",
          completedSuffix: "課完了",
          wbJumpHard: "上級チャレンジ (5–7)",
          wbSec1: "1. 空欄補充",
          wbSec2: "2. 並べ替え",
          wbSec3: "3. 誤文訂正",
          wbSec4: "4. 正誤判断",
          wbSec5: "5. ヒントなし穴埋め",
          wbSec6: "6. 単字並べ替え",
          wbSec7: "7. 誤文選択・翻訳",
          settingsTitle: "表示設定",
        },
        ko: {
          brandSub: "HSK 3.0 · 총 68강",
          navRoadmap: "로드맵",
          navTools: "병음·부수",
          navSearch: "검색",
          navNotebook: "단어장",
          navSettings: "설정",
          btnMobileLessons: "강의 목록",
          speakTitle: "듣기",
          markDone: "학습 완료",
          doneState: "완료됨",
          nextLesson: "다음 강의 →",
          tabStudy: "본문",
          tabVocab: "어휘 학습",
          tabGrammar: "문법",
          tabWorkbook: "워크북",
          tabSkills: "심화 연습",
          dayWord: "일",
          completedSuffix: "강 완료",
          wbJumpHard: "심화 문제 (5–7)",
          wbSec1: "1. 빈칸 채우기",
          wbSec2: "2. 문장 배열",
          wbSec3: "3. 문장 고치기",
          wbSec4: "4. O/X 판단",
          wbSec5: "5. 힌트 없는 쓰기",
          wbSec6: "6. 낱글자 배열",
          wbSec7: "7. 오류 찾기 & 번역",
          settingsTitle: "화면 설정",
        },
      };

      function tr(key) {
        const lang = I18N[state.uiLang] ? state.uiLang : "vi";
        return (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
      }

      function closeMobileDrawer() {
        const rail = document.getElementById("appRail");
        const bd = document.getElementById("railBackdrop");
        if (rail) rail.classList.remove("open");
        if (bd) bd.classList.add("hidden");
      }

      function applyAppearance() {
        const root = document.documentElement;
        const fv = FONT_VI_OPTIONS.find((f) => f.id === state.fontVi) || FONT_VI_OPTIONS[0];
        const fz = FONT_ZH_OPTIONS.find((f) => f.id === state.fontZh) || FONT_ZH_OPTIONS[0];
        ensureOptionalFontLoaded(fv.id);
        ensureOptionalFontLoaded(fz.id);
        root.style.setProperty("--font-vi", fv.css);
        root.style.setProperty("--font-zh", fz.css);
        const scale = Number(state.fontScale) || 100;
        root.style.setProperty("--ui-scale", String(scale / 100));
        root.setAttribute("lang", state.uiLang || "vi");
        const skin = (state.uiStyle === "sketch" || state.uiStyle === "clean") ? "sketch" : "neo";
        root.setAttribute("data-skin", skin);
        root.setAttribute("data-pinyin", state.showPinyin === false ? "off" : "on");
        root.setAttribute("data-font-scale", String(scale));
        const pyBtn = document.getElementById("btnGlobalPinyin");
        if (pyBtn) {
          const on = state.showPinyin !== false;
          pyBtn.classList.toggle("is-off", !on);
          pyBtn.setAttribute("aria-pressed", on ? "true" : "false");
          pyBtn.textContent = on ? "拼 Pinyin: Bật" : "拼 Pinyin: Tắt";
        }
      }

      function renderStaticUiLabels() {
        const setTxt = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
        const setHtml = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
        setHtml("#btnOpenRoadmap", `${ico("compass")} <span class="rail-label" id="lblRoadmapBtn">${escapeHtml(tr("navRoadmap"))}</span>`);
        setHtml("#btnOpenTools", `${ico("grid")} <span class="rail-label">${escapeHtml(tr("navTools"))}</span>`);
        setHtml("#btnOpenSearch", `${ico("search")} <span class="rail-label">${escapeHtml(tr("navSearch"))}</span>`);
        setHtml("#btnOpenSettings", `${ico("settings")} <span class="rail-label">${escapeHtml(tr("navSettings"))}</span>`);
        const nbBtn = document.getElementById("btnOpenNotebook");
        if (nbBtn) {
          const totalSaved = state.savedWords.length + state.customWords.length;
          nbBtn.innerHTML = `${ico("bookmark")} <span class="rail-label">${escapeHtml(tr("navNotebook"))}</span> <span class="rail-badge" id="savedCountBadge">${totalSaved}</span>`;
        }
        setHtml("#btnSpeakTitle", `${ico("volume")} <span>${escapeHtml(tr("speakTitle"))}</span>`);
        setHtml("#btnNextLesson", `<span>${escapeHtml(tr("nextLesson"))}</span>`);
        setHtml('[data-tab="study"]', `${ico("book")} <span>${escapeHtml(tr("tabStudy"))}</span>`);
        setHtml('[data-tab="vocab"]', `${ico("layers")} <span>${escapeHtml(tr("tabVocab"))}</span>`);
        setHtml('[data-tab="grammar"]', `${ico("sparkles")} <span>${escapeHtml(tr("tabGrammar"))}</span>`);
        setHtml('[data-tab="workbook"]', `${ico("pen")} <span>${escapeHtml(tr("tabWorkbook"))}</span>`);
        setHtml('[data-tab="skills"]', `${ico("target")} <span>${escapeHtml(tr("tabSkills"))}</span>`);
        setTxt("#lblSettingsModalTitle", tr("settingsTitle"));
        if (typeof updateAuthButton === "function") updateAuthButton();
      }

      function applyTheme() {
        document.documentElement.setAttribute("data-theme", state.theme);
        const themeBtn = document.getElementById("btnToggleTheme");
        if (themeBtn) {
          themeBtn.innerHTML = `${ico(state.theme === "dark" ? "sun" : "moon")} <span class="rail-label">${state.theme === "dark" ? "Sáng" : "Tối"}</span>`;
        }
      }

      function updateHeaderStats() {
        const totalSaved = state.savedWords.length + state.customWords.length;
        const badge = document.getElementById("savedCountBadge");
        if (badge) badge.textContent = String(totalSaved);
        const sb = document.getElementById("streakBadge");
        if (sb) {
          sb.innerHTML = `${ico("flame", "flame-ico")} <span>${state.streak} ${tr("dayWord")}</span>`;
          sb.title = `${state.streak} ${tr("dayWord")} học liên tiếp, ${state.xp} XP. Bấm để xem tiến độ.`;
        }
        if (badge) badge.dataset.zero = totalSaved ? "0" : "1";
        const tdhNb = document.getElementById("tdhNotebookBadge");
        if (tdhNb) { tdhNb.textContent = String(totalSaved); tdhNb.classList.toggle("hidden", !totalSaved); }
        if (typeof updateAuthButton === "function") updateAuthButton();
      }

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
        const exTotal = exManifest ? exManifest.length : 12;
        const shList = getShadowingVideos();
        const shTotal = shList.length || 30;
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
        }
      }

      function isWordSaved(hanzi) {
        return state.savedWords.some((w) => w.hanzi === hanzi);
      }

      function renderStudyTab(l) {
        const b = getCurrentBook();
        const mKey = lessonKey(b.id, l.lesson);
        const lessonTexts = getActiveLessonTexts(l);
        if (studyTextState.textIdx >= lessonTexts.length) studyTextState.textIdx = 0;
        const curText = lessonTexts[studyTextState.textIdx] || lessonTexts[0];
        const activeLines = curText.lines || [];
        const uniqueSpeakers = [];
        activeLines.forEach((d) => { if (!uniqueSpeakers.includes(d.speaker)) uniqueSpeakers.push(d.speaker); });
        if (roleplayState.active && (!roleplayState.userSpeaker || !uniqueSpeakers.includes(roleplayState.userSpeaker))) {
          roleplayState.userSpeaker = uniqueSpeakers[0] || "";
        }

        const dialoguesHtml = activeLines.map((d, i) => {
          const isRpUserTurn = roleplayState.active && roleplayState.playing && roleplayState.turnIdx === i && d.speaker === roleplayState.userSpeaker;
          const isRpUserRole = roleplayState.active && d.speaker === roleplayState.userSpeaker;
          const shouldMask = isRpUserRole && roleplayState.maskUserText;
          return `
            <div class="dialogue-row ${curText.isNarrative ? "narrative-row" : ""} ${isRpUserTurn ? "user-turn" : ""}" data-d-idx="${i}">
              <div class="speaker-badge">${escapeHtml(curText.isNarrative ? `Câu ${i + 1}` : d.speaker)}${isRpUserRole ? " (Bạn)" : ""}</div>
              <div class="dialogue-body">
                ${(() => {
                  const rubyHtml = (state.showPinyin !== false && !shouldMask) ? renderRubyHanzi(d.hanzi, d.pinyin) : "";
                  return rubyHtml
                    ? `<div class="dialogue-zh tdh-has-ruby">${rubyHtml}</div>`
                    : `<div class="dialogue-zh ${shouldMask ? "masked-role-text" : ""}">${renderColoredHanzi(d.hanzi, d.pinyin)}</div>
                <div class="dialogue-py ${state.showPinyin ? "" : "hidden"} ${shouldMask ? "masked-role-text" : ""}">${renderColoredPinyin(d.pinyin)}</div>`;
                })()}
                <div class="dialogue-vi reading-inline-vi ${state.showVi ? "" : "hidden"}">${escapeHtml(d.vi)}</div>
                ${isRpUserTurn ? `
                  <div class="roleplay-turn-box">
                    <span style="font-size:12.5px;font-weight:800;color:var(--accent);">Đến lượt bạn nói!</span>
                    <button type="button" class="btn-pill primary" id="btnRpMic">${roleplayState.micListening ? "Đang nghe..." : "Đọc bằng Mic"}</button>
                    <button type="button" class="btn-pill" id="btnRpNext">✓ Đã đọc → Câu tiếp</button>
                    ${roleplayState.micResult ? `<span style="font-size:12.5px;font-weight:700;color:var(--primary);">${escapeHtml(roleplayState.micResult)}</span>` : ""}
                  </div>
                ` : ""}
              </div>
              <div class="toolbar-row" style="flex-shrink:0;">
                <button class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" title="Nghe câu này" aria-label="Nghe câu này">${ico("volume")}</button>
                <button class="audio-btn loop-btn" data-loop-line="${i}" title="Lặp lại câu này" aria-label="Lặp lại câu này">${ico("repeat")}</button>
              </div>
            </div>
          `;
        }).join("");

        // Build Reading Comprehension HTML for current Bài khóa
        const rqList = Array.isArray(curText.readingQuiz) ? curText.readingQuiz : [];
        let rqCorrect = 0, rqAnswered = 0;
        rqList.forEach((q, qi) => {
          const qKey = `${mKey}-t${studyTextState.textIdx}-q${qi}`;
          if (studyTextState.quizAnswers[qKey] !== undefined) {
            rqAnswered++;
            if (studyTextState.quizAnswers[qKey] === q.answerIdx) rqCorrect++;
          }
        });
        const readingQuizHtml = rqList.length ? `
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:13px;color:var(--text-muted);"><strong>${escapeHtml(curText.label)}</strong> · Điểm: <strong>${rqCorrect}/${rqList.length}</strong></span>
            <div class="toolbar-row">
              <button type="button" class="btn-pill" id="btnToggleTextRef" style="font-size:12px;padding:4px 10px;">${ico(studyTextState.showRefInQuiz ? "eyeOff" : "eye")} ${studyTextState.showRefInQuiz ? "Ẩn bài khóa" : "Xem bài khóa"}</button>
              ${rqAnswered > 0 ? `<button type="button" class="btn-pill" id="btnResetTextQuiz" style="font-size:12px;padding:4px 10px;">${ico("refresh")} Làm lại</button>` : ""}
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">
            Chạm từ tiếng Trung để tra nghĩa · Chọn A–D để trả lời.
          </div>
          ${studyTextState.showRefInQuiz ? `<div style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);">${activeLines.map((d) => `<div style="margin-bottom:4px;"><strong style="color:var(--primary);">${escapeHtml(d.speaker)}:</strong> <span class="zh" style="font-size:16px;">${renderClickableHanzi(d.hanzi)}</span></div>`).join("")}</div>` : ""}
          ${rqList.map((q, qi) => {
            const qKey = `${mKey}-t${studyTextState.textIdx}-q${qi}`;
            const chosen = studyTextState.quizAnswers[qKey];
            const isAnswered = chosen !== undefined;
            const isOk = isAnswered && chosen === q.answerIdx;
            return `
              <div class="text-quiz-card">
                <div style="font-weight:800;font-size:15px;margin-bottom:6px;display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div><span style="color:var(--primary);margin-right:4px;">Câu ${qi + 1}:</span><span class="zh" style="font-size:17px;font-weight:600;">${renderDictClickableChinese(q.q)}</span></div>
                  <button type="button" class="audio-btn" data-speak="${escapeHtml(q.q)}" style="padding:2px 8px;font-size:11.5px;" title="Nghe câu hỏi">${ico("volume")} Nghe</button>
                </div>
                <div class="text-quiz-opts">
                  ${(q.options || []).map((opt, oi) => {
                    let cls = "text-quiz-opt-row";
                    if (isAnswered) {
                      cls += " disabled";
                      if (oi === q.answerIdx) cls += " correct";
                      else if (oi === chosen) cls += " wrong";
                    }
                    const letter = String.fromCharCode(65 + oi);
                    const optAttrs = isAnswered ? "" : `data-text-quiz-opt="${oi}" data-qidx="${qi}"`;
                    return `
                      <div class="${cls}" ${optAttrs}>
                        <button type="button" class="text-quiz-pick" ${isAnswered ? "disabled" : `data-text-quiz-opt="${oi}" data-qidx="${qi}"`}>${letter}</button>
                        <div class="text-quiz-opt-text zh">${renderDictClickableChinese(opt)}</div>
                      </div>
                    `;
                  }).join("")}
                </div>
                ${isAnswered ? `
                  <div class="feedback-box ${isOk ? "ok" : "bad"}" style="margin-top:8px;">
                    <span class="fb-status">${isOk ? "✓ Chính xác! (+5 XP)" : "✗ Chưa đúng."}</span>
                    <div style="margin-top:2px;"><strong>Giải thích:</strong> ${escapeHtml(q.explanation || "")}</div>
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}
        ` : `<div class="feedback-box info">Bài khóa này chưa có câu hỏi đọc hiểu.</div>`;

        // Build Per-Text Dictation HTML for current Bài khóa
        const textDictationHtml = `
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
            <span style="font-size:13px;color:var(--text-muted);">Nghe từng câu trong <strong>${escapeHtml(curText.label)}</strong> và gõ lại bằng Chữ Hán hoặc Pinyin:</span>
            <button type="button" class="btn-pill ${state.dictationIme ? "primary" : ""}" id="btnToggleTextDictIme" style="font-size:12px;padding:4px 10px;">${state.dictationIme ? "Pinyin số: Bật (ni3 ➔ nǐ)" : "Bật gõ Pinyin số"}</button>
          </div>
          ${activeLines.map((d, di) => {
            const dKey = `${mKey}-t${studyTextState.textIdx}-d${di}`;
            const curVal = studyTextState.dictInputs[dKey] || "";
            const fb = studyTextState.dictFeedback[dKey];
            return `
              <div class="text-dict-card">
                <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                  <span class="drill-idx">Câu ${di + 1}/${activeLines.length} · ${escapeHtml(curText.isNarrative ? "Đoạn văn" : d.speaker)}</span>
                  <div class="toolbar-row">
                    <button type="button" class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" data-speak-rate="1.0">${ico("volume")} 1.0x</button>
                    <button type="button" class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" data-speak-rate="0.65">${ico("slow")} 0.65x</button>
                  </div>
                </div>
                <input type="text" class="text-input" data-text-dict-input="${dKey}" ${state.dictationIme ? 'data-pinyin-ime="true"' : ""} value="${escapeHtml(curVal)}" placeholder="${state.dictationIme ? "Gõ Pinyin có số (vd: ni3 hao3)..." : "Nghe và gõ lại chữ Hán hoặc Pinyin..."}" style="margin-bottom:8px;${state.dictationIme ? "font-family:var(--font-vi);" : ""}" />
                <div class="toolbar-row">
                  <button type="button" class="btn-pill primary" data-text-dict-check="${dKey}" data-didx="${di}">${ico("check")} Kiểm tra</button>
                  <button type="button" class="btn-pill" data-text-dict-reveal="${dKey}" data-didx="${di}">${ico("eye")} Đáp án</button>
                </div>
                ${fb ? renderFeedbackHtml(fb) : ""}
              </div>
            `;
          }).join("")}
        `;

        const memoActiveKey = memoKey();
        const memoStrokesCount = (memoStore[memoActiveKey] || []).length;
        const showMemoCanvas = studyTextState.subMode === "read" && (memoState.open || memoStrokesCount > 0);
        const showPinOn = state.showPinyin !== false;

        return `
          <div class="study-memo-shell" id="studyMemoShell">
            ${showMemoCanvas ? `<canvas id="studyMemoCanvas" class="study-memo-canvas ${(!memoState.open || memoState.tool === "cursor") ? "cursor-mode" : ""}"></canvas>` : ""}

            <div class="section-card">
              <div class="text-part-tabs" role="tablist" aria-label="Chọn bài khóa">
                ${lessonTexts.map((t, ti) => `
                  <button type="button" role="tab" aria-selected="${ti === studyTextState.textIdx ? "true" : "false"}" class="text-part-btn ${ti === studyTextState.textIdx ? "active" : ""}" data-text-part="${ti}">
                    <span>${escapeHtml(String(t.label || `Bài khóa ${ti + 1}`).replace(/\s*[（(][^）)]*[）)]\s*$/, "").replace(/^Bài khóa\s*/, "Bài "))}</span>
                  </button>
                `).join("")}
              </div>

              ${(curText.scene || curText.sceneVi) ? `
                <div class="text-scene-bar">
                  ${curText.sceneVi ? `<div style="color:var(--ink-700);">${escapeHtml(curText.sceneVi)}</div>` : (curText.scene ? `<div class="zh">${renderClickableHanzi(curText.scene)}</div>` : "")}
                </div>
              ` : ""}

              <div class="text-submode-bar">
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "read" ? "active" : ""}" data-text-submode="read">Đọc bài</button>
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "comprehension" ? "active" : ""}" data-text-submode="comprehension">Đọc hiểu</button>
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "dictation" ? "active" : ""}" data-text-submode="dictation">Nghe chép</button>
              </div>

              ${studyTextState.subMode === "read" ? `
                <div class="sticky-reading-player" id="stickyReadingPlayer">
                  <div class="sticky-player-vn ${state.showVi ? "" : "hidden"}" id="stickyPlayerVnText"></div>
                  <div class="sticky-player-controls">
                    <div class="toolbar-row">
                      <button type="button" class="btn-pill soft-btn" id="btnStickyPrev" style="padding:5px 10px;" title="Câu trước" aria-label="Câu trước">⏮</button>
                      <button type="button" class="btn-pill primary" id="btnSpeakAllDialogues">${ico("play")} Phát cả đoạn</button>
                      <button type="button" class="btn-pill soft-btn" id="btnStickyNext" style="padding:5px 10px;" title="Câu sau" aria-label="Câu sau">⏭</button>
                      <button type="button" class="btn-pill hidden" id="btnStopDialogues" style="padding:5px 10px;border-color:var(--danger-border);color:var(--danger);" title="Dừng đọc" aria-label="Dừng đọc">${ico("stop")}</button>
                      <button type="button" class="btn-pill soft-btn" id="btnToggleRate" style="padding:5px 10px;" title="Tốc độ đọc">${state.speechRate}x</button>
                      <button type="button" class="btn-pill soft-btn ${state.autoPause ? "soft-active" : ""}" id="btnToggleAutoPause" style="padding:5px 10px;" title="Dừng một nhịp sau mỗi câu để đọc nhại">${state.autoPause ? "✓ " : ""}Ngắt câu</button>
                      ${!curText.isNarrative ? `<button type="button" class="btn-pill soft-btn ${roleplayState.active ? "soft-active" : ""}" id="btnToggleRoleplay" style="padding:5px 10px;" title="Đóng vai hội thoại">${ico("chat")} Đóng vai</button>` : ""}
                    </div>
                    <div class="toolbar-row">
                      <button type="button" class="btn-pill soft-btn ${showPinOn ? "soft-active" : ""}" id="btnStudyTogglePinyin" style="padding:5px 10px;">${showPinOn ? "✓ " : ""}拼 Pinyin</button>
                      <button type="button" class="btn-pill soft-btn ${state.showVi ? "soft-active" : ""}" id="btnToggleVi" style="padding:5px 10px;">${state.showVi ? "✓ " : ""}文A Bản dịch</button>
                      <button type="button" class="btn-pill soft-btn ${state.toneColors ? "soft-active" : ""}" id="btnToggleToneColor" style="padding:5px 10px;" title="Màu thanh điệu">${ico("palette")} Thanh</button>
                    </div>
                  </div>
                </div>

                ${state.toneColors ? `
                  <div class="tone-legend">
                    
                    <span class="tone-t1">Thanh 1 · Ngang</span>
                    <span class="tone-t2">Thanh 2 · Lên</span>
                    <span class="tone-t3">Thanh 3 · Xuống lên</span>
                    <span class="tone-t4">Thanh 4 · Xuống</span>
                    <span class="tone-t0">Thanh nhẹ</span>
                  </div>
                ` : ""}

                ${roleplayState.active && !curText.isNarrative ? `
                  <div class="roleplay-panel" id="roleplayPanel">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                      <div>
                        <strong>Đóng vai hội thoại</strong>
                        <div style="font-size:12px;color:var(--text-muted);">Máy đọc vai đối phương và dừng ở lượt của bạn.</div>
                      </div>
                      <div class="toolbar-row">
                        <button type="button" class="btn-pill" id="btnRpMask">${roleplayState.maskUserText ? "Hiện chữ vai bạn" : "Che chữ vai bạn"}</button>
                        <button type="button" class="btn-pill primary" id="btnRpStart">${roleplayState.playing ? "Chạy lại" : "Bắt đầu"}</button>
                      </div>
                    </div>
                    <div class="toolbar-row" style="margin-top:8px;">
                      <span style="font-size:12px;font-weight:700;">Vai của bạn:</span>
                      ${uniqueSpeakers.map((sp) => `<button type="button" class="btn-pill ${roleplayState.userSpeaker === sp ? "primary" : ""}" data-rp-speaker="${escapeHtml(sp)}">${escapeHtml(sp)}</button>`).join("")}
                    </div>
                  </div>
                ` : ""}

                <div class="dialogue-list">${dialoguesHtml}</div>
              ` : studyTextState.subMode === "comprehension" ? readingQuizHtml : textDictationHtml}
            </div>
          </div>
        `;
      }

      function renderGrammarTab(l) {
        const grammarHtml = (l.grammarPoints || []).map((g) => `
          <div class="grammar-card">
            <span class="bento-label">Cấu trúc</span>
            <h3 class="grammar-title">${escapeHtml(g.title)}</h3>
            <div class="bento-grid">
              <div class="bento-cell"><span class="bento-label">Cách dùng</span><p class="grammar-exp" style="margin:0">${escapeHtml(g.explanation)}</p></div>
              <div class="bento-cell"><span class="bento-label">Ví dụ</span>
                ${(g.examples || []).map((ex) => `
                  <div class="grammar-ex-row">
                    <div>
                      <div class="zh" style="font-size:17px;font-weight:700;">${renderColoredHanzi(ex.hanzi, ex.pinyin)}</div>
                      <div style="font-size:13px;color:var(--primary);" class="pinyin-aux">${renderColoredPinyin(ex.pinyin)}</div>
                      <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(ex.vi)}</div>
                    </div>
                    <button class="audio-btn" data-speak="${escapeHtml(ex.hanzi)}" title="Nghe ví dụ" aria-label="Nghe ví dụ ngữ pháp">${ico("volume")}</button>
                  </div>
                `).join("")}
              </div>
              <div class="bento-cell bento-trap"><span class="bento-label">Lưu ý</span>${escapeHtml(g.trap)}</div>
            </div>
          </div>
        `).join("");

        return `
          <div class="section-card">
            <div class="section-head">
              <h2 class="section-title">${(l.grammarPoints || []).length} điểm ngữ pháp</h2>
              <button type="button" class="btn-pill" data-switch-tab="workbook" style="font-size:12px;padding:5px 10px;">Làm bài tập</button>
            </div>
            ${l.etymology ? `
              <div class="etym-box">
                <h3 class="etym-title">${escapeHtml(l.etymology.title)}</h3>
                <p class="etym-body">${escapeHtml(l.etymology.detail)}</p>
              </div>
            ` : ""}
            <div class="grammar-list">${grammarHtml}</div>
          </div>
        `;
      }

      function shuffleArr(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      function getRelatedVocab(targetWord) {
        const b = getCurrentBook();
        if (!b || !targetWord || !targetWord.hanzi) return [];
        const chars = Array.from(targetWord.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
        const seen = new Set([targetWord.hanzi]);
        const related = [];
        for (const lsn of b.lessons) {
          for (const v of lsn.vocab) {
            if (seen.has(v.hanzi)) continue;
            if (chars.some((ch) => v.hanzi.includes(ch))) {
              seen.add(v.hanzi);
              related.push({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi, lesson: lsn.lesson });
              if (related.length >= 4) return related;
            }
          }
        }
        return related;
      }

      function buildCharPoolForWord(targetVocab, lessonVocab) {
        const chars = Array.from(targetVocab.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
        const distractors = [];
        for (const v of lessonVocab) {
          if (v.hanzi === targetVocab.hanzi) continue;
          for (const ch of Array.from(v.hanzi)) {
            if (/[\u4e00-\u9fff]/.test(ch) && !chars.includes(ch) && !distractors.includes(ch)) {
              distractors.push(ch);
            }
          }
        }
        return shuffleArr([...chars, ...shuffleArr(distractors).slice(0, 6)]);
      }

      function markLessonModeDone(lKey, modeId) {
        if (!lKey || lKey === "mixed" || !modeId) return;
        if (!state.lessonModesDone || typeof state.lessonModesDone !== "object") state.lessonModesDone = {};
        const arr = Array.isArray(state.lessonModesDone[lKey]) ? state.lessonModesDone[lKey] : [];
        if (!arr.includes(modeId)) {
          arr.push(modeId);
          state.lessonModesDone[lKey] = arr;
          saveState();
        }
      }

      function stopFcAutoplay() {
        if (vocabLabState.fcAutoTimer) {
          clearTimeout(vocabLabState.fcAutoTimer);
          vocabLabState.fcAutoTimer = null;
        }
        vocabLabState.fcAutoplay = false;
        stopFcStrokeAnim();
      }

      function getActiveVocabSource(l) {
        if (mixedReviewState.active && Array.isArray(mixedReviewState.words) && mixedReviewState.words.length) {
          return {
            isMixed: true,
            title: mixedReviewState.title || `Tổng ôn (${mixedReviewState.lessonCount} bài)`,
            vocab: mixedReviewState.words,
            distractorPool: mixedReviewState.words,
            lKey: "mixed",
          };
        }
        const b = getCurrentBook();
        const vocab = (l && Array.isArray(l.vocab)) ? l.vocab : [];
        const pool = [...vocab];
        if (b && Array.isArray(b.lessons)) {
          b.lessons.forEach((other) => {
            if (!l || other.lesson !== l.lesson) {
              (other.vocab || []).forEach((ov) => pool.push(ov));
            }
          });
        }
        return {
          isMixed: false,
          title: `Từ vựng · Bài ${formatLessonDisplayNum(state.bookId, l ? l.lesson : 1)}`,
          vocab,
          distractorPool: pool,
          lKey: l ? lessonKey(state.bookId, l.lesson) : "",
        };
      }

      function buildQuizQuestionForTarget(target, pool) {
        const seenOpt = new Set([target.hanzi]);
        const seenVi = new Set([target.vi]);
        const others = [];
        for (const p of shuffleArr(pool)) {
          if (!seenOpt.has(p.hanzi) && !seenVi.has(p.vi)) {
            seenOpt.add(p.hanzi);
            seenVi.add(p.vi);
            others.push(p);
            if (others.length >= 3) break;
          }
        }
        const opts = shuffleArr([target, ...others]).map((o) => ({
          hanzi: o.hanzi,
          pinyin: o.pinyin,
          vi: o.vi,
          isTarget: o.hanzi === target.hanzi,
        }));
        return { target, options: opts, isRetry: false };
      }

      function initVocabQuiz(l) {
        const src = getActiveVocabSource(l);
        vocabLabState.quizList = shuffleArr(src.vocab).map((target) => buildQuizQuestionForTarget(target, src.distractorPool));
        vocabLabState.quizIdx = 0;
        vocabLabState.quizChosen = null;
        vocabLabState.quizScore = 0;
        vocabLabState.quizCombo = 0;
        vocabLabState.quizOrigTotal = src.vocab.length;
        vocabLabState.quizRequeuedCount = 0;
        vocabLabState.quizMistakeWords = {};
        vocabLabState.quizFinished = false;
      }

      function initVocabTyping(l) {
        const src = getActiveVocabSource(l);
        vocabLabState.typingList = shuffleArr(src.vocab).map((v) => ({ word: v, isRetry: false }));
        vocabLabState.typingIdx = 0;
        vocabLabState.typingInput = "";
        vocabLabState.typingFeedback = null;
        vocabLabState.typingHintLevel = 0;
        vocabLabState.typingScore = 0;
        vocabLabState.typingOrigTotal = src.vocab.length;
        vocabLabState.typingRequeuedCount = 0;
        vocabLabState.typingMistakeWords = {};
        vocabLabState.typingFinished = false;
      }

      function initVocabMatch(l) {
        const src = getActiveVocabSource(l);
        const sample = shuffleArr(src.vocab).slice(0, 6);
        const tiles = [];
        sample.forEach((v, idx) => {
          tiles.push({ id: `zh-${idx}`, type: "zh", hanzi: v.hanzi, label: v.hanzi, sub: "" });
          tiles.push({ id: `vi-${idx}`, type: "vi", hanzi: v.hanzi, label: v.vi, sub: v.pinyin });
        });
        vocabLabState.matchTiles = shuffleArr(tiles);
        vocabLabState.matchSelected = null;
        vocabLabState.matchMatchedIds = {};
        vocabLabState.matchWrongPair = null;
        vocabLabState.matchStartMs = Date.now();
        vocabLabState.matchElapsedSec = null;
      }

      function initVocabRecall(l) {
        const src = getActiveVocabSource(l);
        vocabLabState.recallList = shuffleArr(src.vocab).map((v) => ({
          word: v,
          charPool: buildCharPoolForWord(v, src.vocab),
        }));
        vocabLabState.recallIdx = 0;
        vocabLabState.recallInput = "";
        vocabLabState.recallFeedback = null;
      }

      function resetVocabLabForLesson() {
        stopFcAutoplay();
        vocabLabState.fcIndex = 0;
        vocabLabState.writeIdx = 0;
        vocabLabState.writeCharIdx = 0;
        vocabLabState.flipped = false;
        vocabLabState.fcShuffled = false;
        vocabLabState.fcOrder = [];
        vocabLabState.quizList = [];
        vocabLabState.typingList = [];
        vocabLabState.typingInput = "";
        vocabLabState.typingFeedback = null;
        vocabLabState.matchTiles = [];
        vocabLabState.recallList = [];
      }

      function renderFlashcardTianziRow(v) {
        const chars = Array.from(String(v.hanzi || "")).filter((c) => /[\u4e00-\u9fff]/.test(c));
        if (!chars.length) {
          return `
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="zh" style="font-size:26px;font-weight:700;">${escapeHtml(v.hanzi)}</span>
              <span class="pinyin-aux" style="color:var(--primary);font-weight:700;">${escapeHtml(v.pinyin)}</span>
            </div>
          `;
        }
        const pys = splitVocabPinyinForChars(v.hanzi, v.pinyin);
        const hvs = getHanVietParts(v.hanzi);
        const isCompact = chars.length > 4;
        return `
          <div class="tianzige-word-row">
            ${chars.map((ch, idx) => `
              <div class="tianzige-unit">
                <span class="tianzige-py pinyin-aux">${escapeHtml(pys[idx] || "")}</span>
                <button type="button" class="tianzige-box ${isCompact ? "compact" : ""}" data-inspect-char="${escapeHtml(ch)}" data-fc-char-idx="${idx}" data-no-flip="1" title="Bấm xem thứ tự nét &amp; bộ thủ chữ ${escapeHtml(ch)}">${renderColoredHanzi(ch, pys[idx] || "")}</button>
                <span class="tianzige-hv">${escapeHtml(hvs[idx] || "—")}</span>
              </div>
            `).join("")}
          </div>
        `;
      }

      function renderVocabLabTab(l) {
        const b = getCurrentBook();
        const src = getActiveVocabSource(l);
        const vocab = src.vocab;
        const totalWords = vocab.length;
        const masteredCount = vocab.filter((v) => !!state.masteredWords[v.hanzi]).length;
        const masteredPct = totalWords ? Math.round((masteredCount / totalWords) * 100) : 0;
        const toneHelperChars = ["ā", "á", "ǎ", "à", "ē", "é", "ě", "è", "ī", "í", "ǐ", "ì", "ō", "ó", "ǒ", "ò", "ū", "ú", "ǔ", "ù", "ǖ", "ǘ", "ǚ", "ǜ", "ü"];

        let stageHtml = "";

        if (vocabLabState.subMode === "flashcard") {
          let baseCards = vocabLabState.onlyUnmastered
            ? vocab.filter((v) => !state.masteredWords[v.hanzi])
            : vocab;
          if (vocabLabState.fcShuffled && vocabLabState.fcOrder.length === baseCards.length) {
            const byHz = new Map(baseCards.map((w) => [w.hanzi, w]));
            const ordered = vocabLabState.fcOrder.map((hz) => byHz.get(hz)).filter(Boolean);
            if (ordered.length === baseCards.length) baseCards = ordered;
          }
          const cards = baseCards;

          if (!cards.length) {
            stageHtml = `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <p style="font-size:16px;font-weight:800;margin:0 0 8px;">Tuyệt vời! Bạn đã thuộc 100% từ vựng trong bộ thẻ này!</p>
                <button class="btn-pill primary" id="btnShowAllCards">Xem lại tất cả ${totalWords} thẻ từ</button>
              </div>
            `;
          } else {
            if (vocabLabState.fcIndex >= cards.length) vocabLabState.fcIndex = 0;
            if (vocabLabState.fcIndex < 0) vocabLabState.fcIndex = cards.length - 1;
            const v = cards[vocabLabState.fcIndex];
            const isMastered = !!state.masteredWords[v.hanzi];
            const related = getRelatedVocab(v);
            const fullHv = getHanVietLabel(v.hanzi);
            stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                <div class="toolbar-row">
                  <button class="btn-pill soft-btn ${vocabLabState.onlyUnmastered ? "soft-active" : ""}" id="btnToggleFcFilter">${vocabLabState.onlyUnmastered ? `Tất cả (${totalWords})` : `Chưa thuộc (${totalWords - masteredCount})`}</button>
                  <button class="btn-pill soft-btn ${!vocabLabState.fcShowPinyin ? "soft-active" : ""}" id="btnToggleFcPinyin">${ico(vocabLabState.fcShowPinyin ? "eyeOff" : "eye")} ${vocabLabState.fcShowPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}</button>
                  <button class="btn-pill soft-btn ${vocabLabState.fcShuffled ? "soft-active" : ""}" id="btnFcShuffle" title="Xáo trộn thứ tự thẻ">Xáo</button>
                  <button class="btn-pill soft-btn ${vocabLabState.fcAutoplay ? "soft-active" : ""}" id="btnFcAutoplay" title="Tự động phát &amp; lật thẻ">${vocabLabState.fcAutoplay ? "⏸ Tự động" : "▶ Tự động"}</button>
                </div>
                <span class="drill-idx">Thẻ ${vocabLabState.fcIndex + 1} / ${cards.length}</span>
              </div>

              <div class="flashcard-stage">
                <div class="flashcard-3d ${vocabLabState.flipped ? "flipped" : ""}" id="flashcardBox" data-fc-flip="1">
                  <div class="flashcard-face">
                    <div class="toolbar-row" style="justify-content:space-between;">
                      <span class="pos-tag">${escapeHtml(v.pos)}</span>
                      <span class="drill-idx" style="${isMastered ? "background:var(--success-soft);color:var(--success);" : ""}">${isMastered ? "✓ Đã thuộc" : "Đang ôn"}</span>
                    </div>
                    <div style="text-align:center;margin:auto 0;">
                      <div class="flashcard-hanzi-lg">${escapeHtml(v.hanzi)}</div>
                      ${vocabLabState.fcShowPinyin ? `<div class="vocab-py" style="font-size:17px;">${escapeHtml(v.pinyin)}</div>` : '<div style="font-size:12.5px;color:var(--text-soft);">Đang ẩn Pinyin</div>'}
                      <div class="toolbar-row" style="justify-content:center;margin-top:14px;">
                        <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" data-speak-rate="1.0">${ico("volume")} Nghe</button>
                        <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" data-speak-rate="0.65">${ico("slow")} Chậm</button>
                      </div>
                    </div>
                    <div class="tdh-kbd-hint" style="text-align:center;font-size:12px;color:var(--text-soft);">Phím tắt: Space lật thẻ, ← → chuyển thẻ</div>
                  </div>

                  <div class="flashcard-face flashcard-back">
                    <div class="toolbar-row" style="justify-content:space-between;align-items:flex-start;">
                      <div style="flex:1;min-width:180px;">
                        ${renderFlashcardTianziRow(v)}
                      </div>
                      <div class="toolbar-row" style="gap:6px;flex-shrink:0;">
                        <button type="button" class="audio-btn" id="btnFcReplayStroke" data-no-flip="1" title="Chạy lại thứ tự nét viết">Viết lại</button>
                        <button type="button" class="audio-btn" data-speak="${escapeHtml(v.hanzi)}">${ico("volume")} Đọc</button>
                      </div>
                    </div>
                    <div class="fc-back-split">
                      <div class="fc-back-main">
                        <div class="toolbar-row" style="margin-bottom:4px;">
                          <span class="pos-tag">${escapeHtml(v.pos)}</span>
                          ${fullHv ? `<span class="hanviet-badge">${escapeHtml(fullHv)}</span>` : ""}
                          <span class="pinyin-aux" style="font-size:13px;font-weight:700;color:var(--primary);">${escapeHtml(v.pinyin)}</span>
                          ${!getVocabImgSrc(v) && !(window.VOCAB_USAGE_TIPS && window.VOCAB_USAGE_TIPS[v.hanzi]) ? `<button type="button" class="vocab-tip-add-btn" data-no-flip="1" data-edit-vocab-img="${escapeHtml(v.hanzi)}" title="Thêm ảnh minh họa riêng cho từ này" style="margin-left:auto;">+ Ảnh</button>` : ""}
                        </div>
                        <div style="font-size:18px;font-weight:800;color:var(--text-main);margin:2px 0 6px;">${escapeHtml(v.vi)}</div>
                        <div class="vocab-ex" style="margin:0;">
                          <span><strong>Ví dụ:</strong> <span class="zh">${escapeHtml(v.example)}</span></span>
                          <button class="audio-btn" data-speak="${escapeHtml(v.example)}" title="Nghe ví dụ" aria-label="Nghe câu ví dụ">${ico("volume")}</button>
                        </div>
                      </div>
                      ${renderVocabVisualHtml(v, false)}
                    </div>
                    <div>
                      <div style="font-size:12px;font-weight:700;color:var(--text-muted);">Từ ghép liên quan:</div>
                      <div class="char-network-list">
                        ${related.length
                          ? related.map((r) => `<button type="button" class="char-net-chip" data-speak="${escapeHtml(r.hanzi)}"><strong class="zh">${escapeHtml(r.hanzi)}</strong> (${escapeHtml(r.pinyin)}): ${escapeHtml(r.vi)}</button>`).join("")
                          : '<span style="font-size:12px;color:var(--text-soft);">Từ gốc mới trong bài.</span>'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="srs-bar">
                <button class="btn-pill" id="btnFcPrev">${ico("arrowLeft")} Trước</button>
                <button class="btn-pill btn-srs-hard" data-fc-rate="hard">Chưa nhớ</button>
                <button class="btn-pill btn-srs-mid" data-fc-rate="mid">Tạm nhớ (+3)</button>
                <button class="btn-pill btn-srs-easy" data-fc-rate="easy">Đã thuộc (+5)</button>
                <button class="btn-pill" id="btnFcNext">Tiếp ${ico("arrowRight")}</button>
              </div>
            `;
          }
        } else if (vocabLabState.subMode === "quiz") {
          if (!vocabLabState.quizList.length) initVocabQuiz(l);
          const qTotal = vocabLabState.quizList.length;

          stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:14px;">
              <div class="toolbar-row">
                <button class="btn-pill ${vocabLabState.quizDir === "zh_vi" ? "primary" : ""}" data-quiz-dir="zh_vi">Hán → Việt</button>
                <button class="btn-pill ${vocabLabState.quizDir === "audio_zh" ? "primary" : ""}" data-quiz-dir="audio_zh">${ico("headphones")} Nghe → Hán</button>
                <button class="btn-pill ${vocabLabState.quizDir === "vi_zh" ? "primary" : ""}" data-quiz-dir="vi_zh">Việt → Hán</button>
              </div>
              <div class="streak-pill">${ico("flame", "flame-ico")} Combo ${vocabLabState.quizCombo} · ${vocabLabState.quizScore}/${qTotal}</div>
            </div>
          `;

          if (vocabLabState.quizFinished) {
            const missCount = Object.keys(vocabLabState.quizMistakeWords || {}).length;
            stageHtml += `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <h3 style="margin:0 0 8px;">Hoàn thành trắc nghiệm (kèm đẩy lại câu sai)!</h3>
                <p style="margin:0 0 14px;">Đã hoàn tất <strong>${qTotal}</strong> lượt (${vocabLabState.quizOrigTotal || totalWords} từ gốc${vocabLabState.quizRequeuedCount ? ` · đẩy lại ${vocabLabState.quizRequeuedCount} lượt ôn câu sai` : ""}${missCount ? ` · sai ${missCount} từ` : ""}).</p>
                <button class="btn-pill primary" id="btnQuizRestart">Luyện lại vòng mới</button>
              </div>
            `;
          } else {
            const qItem = vocabLabState.quizList[vocabLabState.quizIdx];
            const t = qItem.target;
            const hv = getHanVietLabel(t.hanzi);
            let promptBlock = "";
            if (vocabLabState.quizDir === "zh_vi") {
              promptBlock = `
                <div style="text-align:center;padding:12px 0;">
                  <div class="flashcard-hanzi-lg" style="font-size:46px;">${escapeHtml(t.hanzi)}</div>
                  ${hv ? `<div style="margin-bottom:8px;"><span class="hanviet-badge">${escapeHtml(hv)}</span></div>` : ""}
                  <button class="audio-btn" data-speak="${escapeHtml(t.hanzi)}">Bí quá thì nghe</button>
                  <div style="font-size:11.5px;color:var(--text-soft);margin-top:6px;">Nhấn phím 1–4 để chọn nhanh · Enter sang câu tiếp</div>
                </div>
              `;
            } else if (vocabLabState.quizDir === "audio_zh") {
              promptBlock = `
                <div style="text-align:center;padding:16px 0;">
                  <p style="font-weight:700;color:var(--text-muted);margin:0 0 10px;">Bấm nghe âm thanh rồi chọn chữ Hán tương ứng:</p>
                  <button class="btn-pill primary" data-speak="${escapeHtml(t.hanzi)}" style="font-size:15px;padding:10px 20px;">Nghe từ vựng này</button>
                </div>
              `;
            } else {
              promptBlock = `
                <div style="text-align:center;padding:14px 0;">
                  ${renderVocabVisualHtml(t, true)}
                  <div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px;">
                    <span class="pos-tag">${escapeHtml(t.pos)}</span>
                    ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                  </div>
                  <div style="font-size:24px;font-weight:800;">“${escapeHtml(t.vi)}”</div>
                  <button class="audio-btn" data-speak="${escapeHtml(t.hanzi)}" style="margin-top:8px;">Bí quá thì nghe</button>
                  <div style="font-size:11.5px;color:var(--text-soft);margin-top:6px;">Nhấn phím 1–4 để chọn nhanh · Enter sang câu tiếp</div>
                </div>
              `;
            }

            const optsHtml = qItem.options.map((o, i) => {
              let cls = "quiz-opt-btn";
              if (vocabLabState.quizDir !== "zh_vi") cls += " opt-zh";
              if (vocabLabState.quizChosen !== null) {
                if (o.isTarget) cls += " correct";
                else if (i === vocabLabState.quizChosen) cls += " wrong";
              }
              const text = vocabLabState.quizDir === "zh_vi" ? o.vi : o.hanzi;
              return `<button class="${cls}" data-quiz-opt="${i}" ${vocabLabState.quizChosen !== null ? "disabled" : ""}><span class="quiz-opt-keycap">${i + 1}</span><span>${escapeHtml(text)}</span></button>`;
            }).join("");

            let resBox = "";
            if (vocabLabState.quizChosen !== null) {
              const isOk = qItem.options[vocabLabState.quizChosen].isTarget;
              resBox = `
                <div class="feedback-box ${isOk ? "ok" : "bad"}" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  ${vocabLabState.quizDir !== "vi_zh" ? renderVocabVisualHtml(t, true) : ""}
                  <div style="flex:1;min-width:200px;">
                    <span class="fb-status">${isOk ? "Chính xác!" : "Chưa đúng — đã đẩy lại câu này vào hàng đợi để ôn lại!"}</span>
                    <strong class="zh">${escapeHtml(t.hanzi)}</strong> (${escapeHtml(t.pinyin)}${hv ? ` · ${escapeHtml(hv)}` : ""}) — ${escapeHtml(t.vi)}.
                    <em>Ví dụ:</em> <span class="zh">${escapeHtml(t.example)}</span>
                  </div>
                </div>
                <div style="margin-top:12px;text-align:right;">
                  <button class="btn-pill primary" id="btnQuizNext">${vocabLabState.quizIdx + 1 >= qTotal ? "Xem tổng kết →" : "Câu tiếp theo →"}</button>
                </div>
              `;
            }

            stageHtml += `
              <div class="drill-item">
                <div class="drill-q-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span class="drill-idx">Câu ${vocabLabState.quizIdx + 1} / ${qTotal}${vocabLabState.quizRequeuedCount ? ` (+${vocabLabState.quizRequeuedCount} đẩy lại)` : ""}</span>
                  ${qItem.isRetry ? `<span class="pos-tag" style="background:var(--accent-soft);color:var(--accent);">Ôn lại câu từng sai</span>` : ""}
                </div>
                ${promptBlock}
                <div class="quiz-options-grid">${optsHtml}</div>
                ${resBox}
              </div>
            `;
          }
        } else if (vocabLabState.subMode === "typing") {
          if (!vocabLabState.typingList.length) initVocabTyping(l);
          const tTotal = vocabLabState.typingList.length;

          if (vocabLabState.typingFinished) {
            const missCount = Object.keys(vocabLabState.typingMistakeWords || {}).length;
            stageHtml = `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <h3 style="margin:0 0 8px;">Hoàn thành luyện gõ Pinyin số không cần IME!</h3>
                <p style="margin:0 0 14px;">Bạn đã vượt qua toàn bộ <strong>${tTotal}</strong> lượt gõ Pinyin (${vocabLabState.typingOrigTotal || totalWords} từ${vocabLabState.typingRequeuedCount ? ` · ôn lại ${vocabLabState.typingRequeuedCount} lượt` : ""}${missCount ? ` · sai ${missCount} từ` : ""}).</p>
                <button class="btn-pill primary" id="btnTypingRestart">Luyện lại vòng mới</button>
              </div>
            `;
          } else {
            const tItem = vocabLabState.typingList[vocabLabState.typingIdx];
            const w = tItem.word;
            const hv = getHanVietLabel(w.hanzi);
            const sylParts = String(w.pinyin || "").split("/")[0].trim().split(/\s+/).filter(Boolean);
            const hintText = vocabLabState.typingHintLevel > 0
              ? sylParts.map((s, idx) => (idx < vocabLabState.typingHintLevel ? s : "___")).join(" ")
              : "";
            stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
                <div class="toolbar-row">
                  <span class="drill-idx">Câu ${vocabLabState.typingIdx + 1} / ${tTotal}${vocabLabState.typingRequeuedCount ? ` (+${vocabLabState.typingRequeuedCount} đẩy lại)` : ""}</span>
                  ${tItem.isRetry ? `<span class="pos-tag" style="background:var(--accent-soft);color:var(--accent);">Ôn lại từ sai</span>` : ""}
                </div>
                <button type="button" class="btn-pill ${vocabLabState.typingShowHelp ? "ink-active" : ""}" id="btnToggleTypingHelp" style="font-size:12px;padding:4px 10px;">Hướng dẫn gõ số</button>
              </div>

              ${vocabLabState.typingShowHelp ? `
                <div class="ime-hint-bar">
                  <span><strong>Bộ gõ Pinyin số (Zero-IME):</strong> Gõ số <code>1–4</code> ngay sau âm tiết (vd: <code>ni3hao3</code> → <strong>nǐhǎo</strong>, <code>nv3</code> → <strong>nǚ</strong>, <code>5/0</code> thanh nhẹ). Nhập nhầm dấu? Gõ đè số mới ngay sau âm tiết đó (<code>ni1</code> + <code>3</code> → <strong>nǐ</strong>) không cần xóa!</span>
                </div>
              ` : ""}

              <div class="drill-item">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
                  <div style="flex:1;min-width:200px;">
                    <div class="zh" style="font-size:38px;font-weight:700;line-height:1.15;">${escapeHtml(w.hanzi)}</div>
                    <div class="toolbar-row" style="margin:6px 0;">
                      <span class="pos-tag">${escapeHtml(w.pos)}</span>
                      ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                      <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}">${ico("volume")} Nghe</button>
                    </div>
                    <div style="font-size:17px;font-weight:800;color:var(--text-main);">${escapeHtml(w.vi)}</div>
                    ${hintText ? `<div style="margin-top:6px;font-size:14px;font-weight:800;color:var(--primary);">Gợi ý: ${escapeHtml(hintText)}</div>` : ""}
                  </div>
                  ${renderVocabVisualHtml(w, true)}
                </div>

                <input type="text" class="text-input" id="typingInput" data-pinyin-ime="true" value="${escapeHtml(vocabLabState.typingInput)}" placeholder="Gõ pinyin, số là thanh điệu (ni3 → nǐ)..." style="font-family:'Pinyin Patch',var(--font-vi);font-size:17px;font-weight:700;" />

                <div class="char-helper-pool" style="margin-top:8px;">
                  ${toneHelperChars.map((ch) => `<button type="button" class="ime-tone-key" data-typing-char="${ch}">${ch}</button>`).join("")}
                </div>

                <div class="typing-action-split">
                  <button type="button" class="btn-pill" id="btnTypingHint" style="justify-content:center;">Gợi ý (${vocabLabState.typingHintLevel}/${Math.max(1, sylParts.length)})</button>
                  <button type="button" class="btn-pill primary" id="btnTypingCheck" style="justify-content:center;">✓ Kiểm tra (Enter)</button>
                </div>

                ${vocabLabState.typingFeedback ? `
                  ${renderFeedbackHtml(vocabLabState.typingFeedback)}
                  <div style="margin-top:10px;text-align:right;">
                    <button type="button" class="btn-pill primary" id="btnTypingNext">${vocabLabState.typingIdx + 1 >= tTotal ? "Xem tổng kết →" : "Từ tiếp theo →"}</button>
                  </div>
                ` : ""}
              </div>
            `;
          }
        } else if (vocabLabState.subMode === "match") {
          if (!vocabLabState.matchTiles.length) initVocabMatch(l);
          const totalPairs = vocabLabState.matchTiles.length / 2;
          const matchedPairs = Object.keys(vocabLabState.matchMatchedIds).length / 2;
          const isFinished = matchedPairs === totalPairs && totalPairs > 0;

          stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
              <span style="font-size:13.5px;color:var(--text-muted);">Ghép từng ô <strong>Chữ Hán</strong> với ô <strong>Nghĩa + Pinyin</strong> tương ứng (Đã ghép ${matchedPairs}/${totalPairs} cặp)</span>
              <button class="btn-pill" id="btnMatchRestart">Trộn ván mới</button>
            </div>
            ${isFinished ? `
              <div class="feedback-box ok" style="text-align:center;padding:18px;margin-bottom:12px;">
                <span class="fb-status">Hoàn thành!</span> Bạn đã ghép xong ${totalPairs} cặp từ trong <strong>${vocabLabState.matchElapsedSec} giây</strong> (+15 XP).
              </div>
            ` : ""}
            <div class="match-grid">
              ${vocabLabState.matchTiles.map((tile, idx) => {
                const isMatched = !!vocabLabState.matchMatchedIds[tile.id];
                const isSelected = vocabLabState.matchSelected === idx;
                const isWrong = vocabLabState.matchWrongPair && vocabLabState.matchWrongPair.includes(idx);
                let cls = "match-tile";
                if (isMatched) cls += " matched";
                else if (isWrong) cls += " mismatch";
                else if (isSelected) cls += " selected";
                return `
                  <button class="${cls}" data-match-idx="${idx}" ${isMatched ? "disabled" : ""}>
                    ${tile.type === "zh"
                      ? `<span class="zh" style="font-size:23px;font-weight:700;">${escapeHtml(tile.label)}</span>`
                      : `<span style="font-size:13.5px;font-weight:700;">${escapeHtml(tile.label)}</span><span style="font-size:11.5px;color:var(--primary);margin-top:3px;">${escapeHtml(tile.sub)}</span>`}
                  </button>
                `;
              }).join("")}
            </div>
          `;
        } else if (vocabLabState.subMode === "write") {
          const wv = vocab[vocabLabState.writeIdx % vocab.length];
          const wchars = Array.from(wv.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
          if (!wchars.length) {
            stageHtml = `
              <div class="drill-item">
                <div class="zh" style="font-size:24px;font-weight:700;">${escapeHtml(wv.hanzi)}</div>
                <p style="color:var(--text-muted);">Mẫu câu cố định, không có chữ đơn để tập viết.</p>
                <button class="btn-pill primary" id="btnWriteNext">Từ tiếp theo →</button>
              </div>`;
          } else {
            if (vocabLabState.writeCharIdx >= wchars.length) vocabLabState.writeCharIdx = 0;
            const curCh = wchars[vocabLabState.writeCharIdx];
            const hv = getHanVietLabel(wv.hanzi);
            stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                <span class="drill-idx">Từ ${(vocabLabState.writeIdx % vocab.length) + 1} / ${vocab.length}</span>
                <div class="toolbar-row">
                  <button class="btn-pill" id="btnWritePrev">← Từ trước</button>
                  <button class="btn-pill" id="btnWriteNext">Từ tiếp →</button>
                </div>
              </div>
              <div class="drill-item" style="text-align:center;">
                <div style="display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;margin-bottom:8px;">
                  <div>
                    <div class="zh" style="font-size:28px;font-weight:700;">${escapeHtml(wv.hanzi)}
                      <span style="font-size:15px;color:var(--primary);font-weight:600;">${escapeHtml(wv.pinyin)}</span></div>
                    ${hv ? `<div style="margin:3px 0;"><span class="hanviet-badge">${escapeHtml(hv)}</span></div>` : ""}
                    <div style="font-size:14px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(wv.vi)}</div>
                  </div>
                  ${renderVocabVisualHtml(wv, true)}
                </div>
                <div class="toolbar-row" style="justify-content:center;">
                  ${wchars.map((ch, i) => `<button class="btn-pill ${i === vocabLabState.writeCharIdx ? "primary" : ""}" data-write-char="${i}" style="font-family:var(--font-zh);font-size:18px;">${escapeHtml(ch)}</button>`).join("")}
                  <button class="audio-btn" data-speak="${escapeHtml(wv.hanzi)}">Nghe</button>
                </div>
                <div class="write-stage sketch-keep" id="writeStage">
                  ${vocabLabState.writeGhost ? `<div class="write-ghost">${escapeHtml(curCh)}</div>` : ""}
                  <div id="writeStrokeOverlay" class="hidden" style="position:absolute;inset:0;pointer-events:none;z-index:3;background:var(--bg-surface);"></div>
                  <canvas id="writePad" width="680" height="680"></canvas>
                </div>
                <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Số nét đã vẽ: <strong id="writeStrokeCount">0</strong> · Tô theo chữ mờ, vẽ bằng chuột hoặc ngón tay</div>
                <div class="toolbar-row" style="justify-content:center;margin-bottom:10px;">
                  ${getCharStrokeData(curCh) ? `<button type="button" class="btn-pill" id="btnWriteAnimate">▶ Xem cách viết “${escapeHtml(curCh)}”</button>` : ""}
                  <button class="btn-pill" id="btnWriteUndo">↶ Xóa nét cuối</button>
                  <button class="btn-pill" id="btnWriteClear">Xóa hết</button>
                  <button class="btn-pill" id="btnWriteGhost">${vocabLabState.writeGhost ? "Ẩn chữ mờ (tự viết)" : "Hiện chữ mờ"}</button>
                  <button class="btn-pill primary" id="btnWriteDone">✓ Đã viết xong (+3 XP)</button>
                </div>
                ${getCharStrokeData(curCh) ? `<div style="text-align:left;">${buildStrokeStepStripHtml(curCh, -1, "data-write-step")}</div>` : ""}
              </div>`;
          }
        } else {
          if (!vocabLabState.recallList.length) initVocabRecall(l);
          const rTotal = vocabLabState.recallList.length;
          if (vocabLabState.recallIdx >= rTotal) vocabLabState.recallIdx = 0;
          const curItem = vocabLabState.recallList[vocabLabState.recallIdx];
          const w = curItem.word;
          const hv = getHanVietLabel(w.hanzi);
          const maskedExample = w.example && w.example.includes(w.hanzi)
            ? w.example.replaceAll(w.hanzi, "【 ____ 】")
            : w.example;

          const isPyRecall = vocabLabState.recallMode === "pinyin";
          stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:12px;">
              <div class="toolbar-row">
                <button class="btn-pill ${!isPyRecall ? "primary" : ""}" data-recall-mode="hanzi">🈷️ Gõ Chữ Hán</button>
                <button class="btn-pill ${isPyRecall ? "primary" : ""}" data-recall-mode="pinyin">Gõ Pinyin (ni3 ➔ nǐ)</button>
                <button class="btn-pill" id="btnRecallTogglePy">${vocabLabState.recallShowPinyin ? "Ẩn gợi ý Pinyin" : "Hiện gợi ý Pinyin"}</button>
              </div>
              <span class="drill-idx">Từ ${vocabLabState.recallIdx + 1} / ${rTotal}</span>
            </div>
            <div class="drill-item">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
                <div style="flex:1;min-width:200px;">
                  <div class="toolbar-row" style="margin-bottom:4px;">
                    <span class="pos-tag">${escapeHtml(w.pos)}</span>
                    ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                  </div>
                  <div style="font-size:20px;font-weight:800;margin-top:4px;">Nghĩa: ${escapeHtml(w.vi)}</div>
                  ${vocabLabState.recallShowPinyin && !isPyRecall ? `<div style="font-size:14.5px;color:var(--primary);font-weight:600;">Pinyin: ${escapeHtml(w.pinyin)}</div>` : ""}
                  ${isPyRecall ? `<div style="font-size:14.5px;color:var(--primary);font-weight:600;">Chữ Hán gợi ý: <span class="zh" style="font-size:19px;">${escapeHtml(w.hanzi)}</span></div>` : ""}
                </div>
                ${renderVocabVisualHtml(w, true)}
              </div>

              <div class="vocab-ex" style="margin-bottom:12px;font-size:15px;padding:10px 12px;">
                <span><strong>Ngữ cảnh câu:</strong> <span class="zh">${escapeHtml(isPyRecall ? w.example : maskedExample)}</span></span>
                <button class="audio-btn" data-speak="${escapeHtml(w.example)}">Nghe câu ví dụ</button>
              </div>

              ${isPyRecall ? `
                <div class="ime-hint-bar">
                  <span><strong>Bộ gõ Pinyin số → dấu:</strong> Gõ số <code>1–4</code> sau âm tiết (vd: <code>ni3 hao3</code> ➔ <strong>nǐ hǎo</strong>, <code>nv3</code> ➔ <strong>nǚ</strong>, <code>5/0</code> thanh nhẹ).</span>
                </div>
                <input type="text" class="text-input" id="recallInput" data-pinyin-ime="true" value="${escapeHtml(vocabLabState.recallInput)}" placeholder="Gõ Pinyin (vd: ni3 hao3, xie4 xie5)..." style="font-family:var(--font-vi);" />
                <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Hoặc bấm chèn nhanh nguyên âm có dấu:</div>
                <div class="char-helper-pool">
                  ${toneHelperChars.map((ch) => `<button type="button" class="ime-tone-key" data-recall-char="${ch}">${ch}</button>`).join("")}
                  <button type="button" class="btn-pill" id="btnRecallBackspace">⌫ Xóa 1 chữ</button>
                  <button type="button" class="btn-pill" id="btnRecallClear">✕ Xóa hết</button>
                </div>
              ` : `
                <input type="text" class="text-input" id="recallInput" value="${escapeHtml(vocabLabState.recallInput)}" placeholder="Gõ chữ Hán bằng bàn phím hoặc bấm chọn từng chữ bên dưới..." />
                <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Ghép nhanh từ bảng chữ Hán gợi ý:</div>
                <div class="char-helper-pool">
                  ${curItem.charPool.map((ch) => `<button type="button" class="char-key-btn" data-recall-char="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join("")}
                  <button type="button" class="btn-pill" id="btnRecallBackspace">⌫ Xóa 1 chữ</button>
                  <button type="button" class="btn-pill" id="btnRecallClear">✕ Xóa hết</button>
                </div>
              `}

              <div class="toolbar-row" style="justify-content:space-between;">
                <button class="btn-pill primary" id="btnRecallCheck">✓ Kiểm tra đáp án</button>
                <button class="btn-pill" id="btnRecallNext">Từ tiếp theo →</button>
              </div>
              ${vocabLabState.recallFeedback ? renderFeedbackHtml(vocabLabState.recallFeedback) : ""}
            </div>
          `;
        }

        const doneModes = (state.lessonModesDone && !src.isMixed && Array.isArray(state.lessonModesDone[src.lKey]))
          ? state.lessonModesDone[src.lKey]
          : [];
        const studioModes = [
          { id: "flashcard", icon: "layers", name: "Thẻ từ", desc: "" },
          { id: "quiz", icon: "headphones", name: "Trắc nghiệm", desc: "Tự đẩy lại câu sai" },
          { id: "typing", icon: "grid", name: "Gõ pinyin", desc: "" },
          { id: "match", icon: "puzzle", name: "Ghép cặp", desc: "Nối nhanh Hán – Nghĩa" },
          { id: "recall", icon: "pen", name: "Điền từ", desc: "Nhớ chữ theo ngữ cảnh" },
          { id: "write", icon: "sparkles", name: "Tập viết", desc: "Viết theo nét động" },
        ];

        const vocabCardsHtml = vocab.map((v) => {
          const saved = isWordSaved(v.hanzi);
          const hv = getHanVietLabel(v.hanzi);
          const srcTxt = src.isMixed ? "Tổng ôn HSK 3.0" : `${b.shortName} B${formatLessonDisplayNum(b.id, l.lesson)}`;
          const ruby = state.showPinyin !== false ? renderRubyHanzi(v.hanzi, v.pinyin) : "";
          const meta = [v.pos, hv ? `Hán Việt: ${hv}` : ""].filter(Boolean).join(", ");
          return `
            <div class="vocab-card tdh-vrow">
              <div class="tdh-vrow-hz zh">${ruby || `${state.showPinyin !== false ? `<span class="tdh-vrow-py">${renderColoredPinyin(v.pinyin)}</span>` : ""}${renderColoredHanzi(v.hanzi, v.pinyin)}`}</div>
              <div class="tdh-vrow-main">
                <b>${escapeHtml(v.vi)}</b>
                <span class="tdh-vrow-meta">${escapeHtml(meta)}</span>
                ${v.example ? `<span class="tdh-vrow-ex zh">${renderClickableHanzi(v.example)} <button class="tdh-ex-speak" data-speak="${escapeHtml(v.example)}" title="Nghe câu ví dụ" aria-label="Nghe câu ví dụ">${ico("volume")}</button></span>` : ""}
              </div>
              <div class="tdh-vrow-btns">
                <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" title="Phát âm" aria-label="Phát âm từ ${escapeHtml(v.hanzi)}">${ico("volume")}</button>
                <button class="star-btn ${saved ? "saved" : ""}" data-save-word='${escapeHtml(JSON.stringify({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi, source: srcTxt }))}' title="Lưu vào Sổ tay" aria-label="Lưu từ ${escapeHtml(v.hanzi)} vào Sổ tay">${saved ? "★" : "☆"}</button>
              </div>
            </div>
          `;
        }).join("");

        return `
          ${src.isMixed ? `
            <div class="mixed-active-banner">
              <div>
                <strong style="font-size:14.5px;display:block;">${escapeHtml(src.title)}</strong>
                <span style="font-size:12.5px;color:var(--ink-700);">Đang luyện trộn ${totalWords} từ vựng đã lọc trùng.</span>
              </div>
              <div class="toolbar-row">
                <button type="button" class="btn-pill" id="btnOpenMixedReviewInline">Đổi bài chọn</button>
                <button type="button" class="btn-pill" id="btnExitMixedReview">✕ Về bài học</button>
              </div>
            </div>
          ` : ""}

          <div class="tdh-vmodes" role="tablist" aria-label="Cách luyện từ vựng">
            ${studioModes.map((m) => {
              const isAct = vocabLabState.subMode === m.id;
              const isDone = doneModes.includes(m.id);
              return `<button type="button" role="tab" aria-selected="${isAct}" class="${isAct ? "active" : ""}" data-vmode="${m.id}">${m.name}${isDone ? ' <span class="tdh-vdone" aria-label="đã xong">✓</span>' : ""}</button>`;
            }).join("")}
          </div>

          <div class="section-card tdh-vstage">
            <div class="tdh-vbar">
              <span class="tdh-vprogress"><span class="tdh-bar" style="width:120px;display:inline-block;vertical-align:middle;"><i style="width:${masteredPct}%"></i></span> Đã thuộc ${masteredCount}/${totalWords} từ</span>
              <span class="tdh-vbar-links">
                <button type="button" class="tdh-mini-link" id="btnToggleVocabImg">${state.showVocabImages !== false ? "Tắt ảnh" : "Bật ảnh"}</button>
                ${!src.isMixed ? `<button type="button" class="tdh-mini-link" id="btnOpenMixedReviewInline">Ôn nhiều bài</button>` : ""}
              </span>
            </div>
            <div class="vocab-studio-stage">
              ${stageHtml}
            </div>
          </div>

          <div class="section-card tdh-vlist">
            <div class="tdh-acc-hint" style="padding:0 0 4px;">
              <b style="color:var(--ink-900);font-size:17px;">${totalWords} từ của bài</b>
              <span style="display:flex;gap:16px;">
                <button class="tdh-mini-link" data-open-print-studio="lesson">In phiếu tập viết</button>
                <button type="button" class="tdh-mini-link" id="btnToggleVocabList">${vocabLabState.showVocabList ? "Thu gọn" : "Xem danh sách"}</button>
              </span>
            </div>
            ${vocabLabState.showVocabList ? `<div class="tdh-vrows">${vocabCardsHtml}</div>` : ""}
          </div>
        `;
      }

      function computeMixedReviewSelection() {
        const selectedKeys = Object.keys(mixedReviewState.selectedKeys).filter((k) => mixedReviewState.selectedKeys[k]);
        const uniqueWords = [];
        const seen = new Set();
        selectedKeys.forEach((k) => {
          const [bid, lstr] = k.split("-");
          const b = curriculum[bid];
          const ls = b && (b.lessons || []).find((x) => x.lesson === Number(lstr));
          if (!ls) return;
          (ls.vocab || []).forEach((v) => {
            if (!v || !v.hanzi || seen.has(v.hanzi)) return;
            seen.add(v.hanzi);
            uniqueWords.push(v);
          });
        });
        return { selectedKeys, uniqueWords };
      }

      function renderMixedReviewModal() {
        const host = document.getElementById("mixedReviewModalBody");
        if (!host) return;
        const activeBookId = mixedReviewState.modalBookId || state.bookId || "hsk1";
        const meta = BOOK_META[activeBookId] || BOOK_META.hsk1;
        const b = curriculum[activeBookId];
        const { selectedKeys, uniqueWords } = computeMixedReviewSelection();

        const bookTabsHtml = BOOK_ORDER.map((bid) => {
          const bm = BOOK_META[bid];
          return `<button type="button" class="tools-tab ${activeBookId === bid ? "active" : ""}" data-mr-book="${bid}">${escapeHtml(bm.shortName)}</button>`;
        }).join("");

        let lessonsHtml = "";
        if (!b || !b.lessons) {
          lessonsHtml = `<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải danh sách bài ${escapeHtml(meta.shortName)}...</div>`;
        } else {
          lessonsHtml = b.lessons.map((l) => {
            const k = lessonKey(activeBookId, l.lesson);
            const chk = !!mixedReviewState.selectedKeys[k];
            return `
              <label class="mixed-lesson-row ${chk ? "checked" : ""}">
                <input type="checkbox" data-mr-lesson="${k}" ${chk ? "checked" : ""} style="accent-color:var(--ink-900);width:17px;height:17px;flex-shrink:0;" />
                <span class="lesson-num" style="width:30px;height:30px;font-size:12px;">${formatLessonDisplayNum(activeBookId, l.lesson)}</span>
                <div style="flex:1;min-width:0;">
                  <div class="zh" style="font-weight:700;font-size:15.5px;">${escapeHtml(l.title)}</div>
                  <div style="font-size:12px;color:var(--ink-500-aa);">${escapeHtml(l.viTitle)}</div>
                </div>
                <span class="count-pill">${(l.vocab || []).length} từ</span>
              </label>
            `;
          }).join("");
        }

        const mrModes = [
          ["quiz", "Trắc nghiệm"],
          ["typing", "Gõ Pinyin"],
          ["flashcard", "Thẻ nhớ"],
          ["match", "Ghép cặp"],
          ["recall", "Điền từ"],
        ];

        host.innerHTML = `
          <div class="tools-tabs" style="margin-bottom:10px;">${bookTabsHtml}</div>
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
            <div class="toolbar-row">
              <button type="button" class="btn-pill" id="btnMrSelectAllBook">✓ Chọn tất cả ${escapeHtml(meta.shortName)}</button>
              <button type="button" class="btn-pill" id="btnMrClearBook">Bỏ chọn tập này</button>
              ${selectedKeys.length ? `<button type="button" class="btn-pill" id="btnMrClearAll">Xóa hết</button>` : ""}
            </div>
            <span class="streak-pill">Đã chọn <strong>${selectedKeys.length}</strong> bài · <strong>${uniqueWords.length}</strong> từ</span>
          </div>

          <div class="mixed-lesson-list">${lessonsHtml}</div>

          <div style="border-top:1.5px solid var(--border);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div class="toolbar-row">
              <span style="font-size:12.5px;font-weight:800;">Chế độ:</span>
              ${mrModes.map(([id, lbl]) => `
                <button type="button" class="btn-pill ${mixedReviewState.startMode === id ? "ink-active" : ""}" data-mr-mode="${id}" style="padding:5px 10px;font-size:12px;">${lbl}</button>
              `).join("")}
            </div>
            <button type="button" class="btn-pill primary" id="btnStartMixedReview" ${selectedKeys.length === 0 ? "disabled" : ""}>Bắt đầu tổng ôn (${uniqueWords.length} từ)</button>
          </div>
        `;
      }

      function buildHardWorkbookData(l, prefix) {
        if (hardDrillCache[prefix]) return hardDrillCache[prefix];

        // 5. Blind Cloze (no word bank, type missing keyword in context)
        const noHintItems = [];
        const seenNoHint = new Set();
        (l.vocab || []).forEach((v) => {
          if (noHintItems.length >= 3) return;
          if (!v.example || !v.hanzi || v.hanzi.includes("…") || v.hanzi.includes("...")) return;
          if (v.example.includes(v.hanzi) && !seenNoHint.has(v.hanzi)) {
            seenNoHint.add(v.hanzi);
            noHintItems.push({
              prompt: v.example.replaceAll(v.hanzi, "【 ______ 】"),
              answer: v.hanzi,
              pinyin: v.pinyin,
              vi: v.vi,
              pos: v.pos,
              fullExample: v.example,
            });
          }
        });

        // 6. Character-level Scramble with 3 distractor characters from lesson vocab
        const allLessonChars = [];
        (l.vocab || []).forEach((v) => {
          Array.from(v.hanzi).forEach((ch) => {
            if (/[\u4e00-\u9fff]/.test(ch) && !allLessonChars.includes(ch)) allLessonChars.push(ch);
          });
        });
        const hardScrambleItems = [];
        const candSentences = [];
        (l.exercises.scramble || []).forEach((sc) => candSentences.push({ hanzi: sc.answer, pinyin: sc.pinyin, vi: sc.vi }));
        (l.grammarPoints || []).forEach((g) => (g.examples || []).forEach((ex) => candSentences.push({ hanzi: ex.hanzi, pinyin: ex.pinyin, vi: ex.vi })));
        (l.vocab || []).forEach((v) => { if (v.example) candSentences.push({ hanzi: v.example, pinyin: "", vi: `${v.hanzi} — ${v.vi}` }); });
        (l.dialogues || []).forEach((d) => candSentences.push({ hanzi: d.hanzi, pinyin: d.pinyin, vi: d.vi }));
        const seenScr = new Set();
        candSentences.forEach((s) => {
          if (hardScrambleItems.length >= 2) return;
          const clean = normalizeZh(s.hanzi);
          const chars = Array.from(clean).filter((c) => /[\u4e00-\u9fff]/.test(c));
          if (chars.length >= 4 && chars.length <= 24 && !seenScr.has(clean)) {
            seenScr.add(clean);
            const distractors = shuffleArr(allLessonChars.filter((c) => !chars.includes(c))).slice(0, 3);
            const tiles = shuffleArr([...chars, ...distractors]);
            hardScrambleItems.push({
              answer: clean,
              fullDisplay: s.hanzi,
              pinyin: s.pinyin,
              vi: s.vi,
              tiles,
              distractorCount: distractors.length,
            });
          }
        });

        // 7A. Error-Hunt 4-Option MCQs (1 faulty sentence from correction + 3 valid sentences from lesson)
        const validPool = [];
        (l.grammarPoints || []).forEach((g) => (g.examples || []).forEach((ex) => validPool.push(ex.hanzi)));
        (l.dialogues || []).forEach((d) => validPool.push(d.hanzi));
        (l.exercises.scramble || []).forEach((sc) => validPool.push(sc.answer));
        const mcqItems = (l.exercises.correction || []).slice(0, 2).map((corr) => {
          const rightMain = corr.right.split("/")[0].trim();
          const others = shuffleArr(validPool.filter((s) => normalizeZh(s) !== normalizeZh(corr.wrong))).slice(0, 3);
          while (others.length < 3) {
            if (!others.includes(rightMain)) others.push(rightMain);
            else break;
          }
          const options = shuffleArr([
            { text: corr.wrong, isFaulty: true },
            ...others.slice(0, 3).map((t) => ({ text: t, isFaulty: false })),
          ]);
          return {
            options,
            wrong: corr.wrong,
            right: corr.right,
            pinyin: corr.pinyin,
            explanation: corr.explanation,
          };
        });

        // 7B. Strict Vietnamese -> Chinese sentence translation
        const strictTransItems = (l.exercises.translation && l.exercises.translation.vi_to_cn ? l.exercises.translation.vi_to_cn : []).slice(0, 2);

        hardDrillCache[prefix] = { noHintItems, hardScrambleItems, mcqItems, strictTransItems };
        return hardDrillCache[prefix];
      }

      // ===== REDESIGN: mục gập/mở (accordion) cho Bài tập & Kỹ năng =====
      const tdhAccOpen = new Set(["wb-1", "sk-1"]);
      document.addEventListener("toggle", (e) => {
        const d = e.target;
        if (d && d.matches && d.matches("details[data-acc]")) {
          if (d.open) tdhAccOpen.add(d.dataset.acc); else tdhAccOpen.delete(d.dataset.acc);
        }
      }, true);
      function tdhAcc(o) {
        const n = (String(o.body || "").match(/class="drill-item/g) || []).length;
        return `
          <details class="tdh-acc" data-acc="${o.id}" ${tdhAccOpen.has(o.id) ? "open" : ""} ${o.anchor ? `id="${o.anchor}"` : ""}>
            <summary>
              <span class="tdh-acc-num">${o.num}</span>
              <span class="tdh-acc-title">${escapeHtml(o.title)}${o.zh ? ` <span class="zh">${escapeHtml(o.zh)}</span>` : ""}</span>
              ${o.hard ? `<span class="tdh-acc-tag">Nâng cao</span>` : ""}
              <span class="tdh-acc-count">${n ? `${n} câu` : ""}</span>
              <svg class="tdh-acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="tdh-acc-body">
              ${o.hint || o.tools ? `<div class="tdh-acc-hint"><span>${o.hint || ""}</span>${o.tools || ""}</div>` : ""}
              ${o.body}
            </div>
          </details>`;
      }

      function renderWorkbookTab(l) {
        const b = getCurrentBook();
        const prefix = lessonKey(b.id, l.lesson);
        const cloze = l.exercises.cloze;
        const scramble = l.exercises.scramble;
        const correction = l.exercises.correction;
        const tf = l.exercises.true_false;

        // Track cloze items & remaining word-bank availability
        const ansCounts = {};
        cloze.items.forEach((it) => {
          (it.answers || []).forEach((a) => { ansCounts[a] = (ansCounts[a] || 0) + 1; });
        });
        const usedCounts = {};
        cloze.items.forEach((it, idx) => {
          const idKey = `${prefix}-cloze-${idx}`;
          (clozeUserAnswers[idKey] || []).forEach((val) => {
            if (val) usedCounts[val] = (usedCounts[val] || 0) + 1;
          });
        });
        const availableBankChips = [];
        cloze.words.forEach((w) => {
          const totalAvail = Math.max(1, ansCounts[w] || 0);
          const rem = totalAvail - (usedCounts[w] || 0);
          if (rem > 0) availableBankChips.push({ word: w, rem });
        });

        const clozeHtml = cloze.items.map((item, idx) => {
          const idKey = `${prefix}-cloze-${idx}`;
          const savedAns = clozeUserAnswers[idKey] || new Array(item.answers.length).fill("");
          let blankIdx = 0;
          const renderedPrompt = escapeHtml(item.prompt).replace(/____/g, () => {
            const bIdx = blankIdx++;
            const val = savedAns[bIdx] || "";
            const isFilled = Boolean(val);
            const isFocused = activeClozeSlot && activeClozeSlot.idKey === idKey && activeClozeSlot.blankIdx === bIdx;
            return `<span class="cloze-slot ${isFilled ? "filled" : ""} ${isFocused ? "focused" : ""}" data-cloze-slot="${idKey}" data-blank-idx="${bIdx}" title="${isFilled ? "Bấm để bỏ chọn từ này (trả lại kho gợi ý)" : "Bấm để chọn ô trống này"}">${escapeHtml(val || "____")}</span>`;
          });
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <button class="btn-pill" data-check-cloze="${idKey}" data-idx="${idx}">Kiểm tra</button>
              </div>
              <div class="cloze-sentence">${renderedPrompt}</div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const scrambleHtml = scramble.map((item, idx) => {
          const idKey = `${prefix}-scr-${idx}`;
          const chosenIndices = scrambleUserTiles[idKey] || [];
          const builtSentence = chosenIndices.map((ti) => item.parts[ti]).join("");
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <div class="toolbar-row">
                  <button class="btn-pill" data-reset-scr="${idKey}">↺ Xếp lại</button>
                  <button class="btn-pill primary" data-check-scr="${idKey}" data-idx="${idx}">Kiểm tra</button>
                </div>
              </div>
              <div class="scramble-answer-zone">
                ${chosenIndices.length
                  ? chosenIndices.map((ti, pos) => `<button class="tile-btn in-answer" data-remove-tile="${idKey}" data-pos="${pos}">${escapeHtml(item.parts[ti])}</button>`).join("")
                  : '<span style="font-size:13px;color:var(--text-soft);">Chọn từ bên dưới</span>'}
              </div>
              <div class="scramble-pool">
                ${item.parts.map((part, ti) => chosenIndices.includes(ti)
                  ? ""
                  : `<button class="tile-btn" data-add-tile="${idKey}" data-tile-idx="${ti}">${escapeHtml(part)}</button>`).join("")}
              </div>
              ${builtSentence ? `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">Câu hiện tại: <strong class="zh">${escapeHtml(builtSentence)}</strong></div>` : ""}
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const correctionHtml = correction.map((item, idx) => {
          const idKey = `${prefix}-corr-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <button class="btn-pill" data-prefill-corr="${idKey}" data-wrong="${escapeHtml(item.wrong)}">Chép câu sai để sửa</button>
              </div>
              <div class="faulty-box">✕ ${escapeHtml(item.wrong)}</div>
              <input type="text" class="text-input" id="input-${idKey}" placeholder="Gõ câu đúng" />
              <div class="toolbar-row">
                <button class="btn-pill primary" data-check-corr="${idKey}" data-idx="${idx}">Kiểm tra câu sửa</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const tfHtml = tf.map((item, idx) => {
          const idKey = `${prefix}-tf-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Nhận định ${idx + 1}</span></div>
              <div style="font-size:14.5px;font-weight:600;margin-bottom:4px;">${escapeHtml(item.statement)}</div>
              <div class="tf-actions">
                <button class="tf-btn" data-check-tf="${idKey}" data-idx="${idx}" data-choice="true">✓ Đúng</button>
                <button class="tf-btn" data-check-tf="${idKey}" data-idx="${idx}" data-choice="false">✕ Sai</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const hard = buildHardWorkbookData(l, prefix);

        const noHintHtml = hard.noHintItems.map((item, idx) => {
          const idKey = `${prefix}-nohint-${idx}`;
          const fb = drillFeedback[idKey];
          const val = hardNoHintInputs[idKey] || "";
          const showHint = !!hardNoHintUsed[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Thử thách ${idx + 1} <span class="hard-badge">KHÓ · Không kho từ</span></span>
                <button type="button" class="btn-pill" data-hint-nohint="${idKey}">${showHint ? "Ẩn gợi ý" : "Xin gợi ý Pinyin"}</button>
              </div>
              <div class="cloze-sentence">${escapeHtml(item.prompt)}</div>
              <div style="font-size:13.5px;color:var(--text-muted);margin-bottom:8px;">
                <span class="pos-tag">${escapeHtml(item.pos)}</span> Nghĩa từ cần điền: <strong>${escapeHtml(item.vi)}</strong>
                ${showHint ? `<span style="color:var(--primary);font-weight:700;margin-left:8px;">(Pinyin: ${escapeHtml(item.pinyin)} · ${Array.from(item.answer).length} chữ)</span>` : ""}
              </div>
              <input type="text" class="text-input" id="input-${idKey}" data-nohint-input="${idKey}" value="${escapeHtml(val)}" placeholder="Gõ chữ còn thiếu" />
              <button type="button" class="btn-pill primary" data-check-nohint="${idKey}" data-idx="${idx}">✓ Chấm đáp án (+15 XP)</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const hardScrHtml = hard.hardScrambleItems.map((item, idx) => {
          const idKey = `${prefix}-hscr-${idx}`;
          const chosen = hardScrambleTiles[idKey] || [];
          const built = chosen.map((ti) => item.tiles[ti]).join("");
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1} <span class="hard-badge">KHÓ · +${item.distractorCount} chữ nhiễu</span></span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill" data-reset-hscr="${idKey}">↺ Xếp lại</button>
                  <button type="button" class="btn-pill primary" data-check-hscr="${idKey}" data-idx="${idx}">Kiểm tra (+18 XP)</button>
                </div>
              </div>
              <div style="font-size:14px;font-weight:700;margin-bottom:8px;">🇻🇳 Dịch nghĩa cần ghép: “${escapeHtml(item.vi)}”</div>
              <div class="scramble-answer-zone">
                ${chosen.length
                  ? chosen.map((ti, pos) => `<button type="button" class="tile-btn in-answer" data-rem-htile="${idKey}" data-pos="${pos}">${escapeHtml(item.tiles[ti])}</button>`).join("")
                  : '<span style="font-size:13px;color:var(--text-soft);">Chọn chữ bên dưới</span>'}
              </div>
              <div class="scramble-pool">
                ${item.tiles.map((ch, ti) => chosen.includes(ti) ? "" : `<button type="button" class="tile-btn" data-add-htile="${idKey}" data-tile-idx="${ti}">${escapeHtml(ch)}</button>`).join("")}
              </div>
              ${built ? `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">Câu hiện tại: <strong class="zh">${escapeHtml(built)}</strong></div>` : ""}
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const mcqHtml = hard.mcqItems.map((item, idx) => {
          const idKey = `${prefix}-hmcq-${idx}`;
          const chosen = hardMcqChosen[idKey];
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Săn lỗi #${idx + 1} <span class="hard-badge">语病题 · Chuẩn đề HSK</span></span>
              </div>
              <div style="font-size:14.5px;font-weight:700;margin-bottom:8px;">Chọn 1 câu MẮC LỖI NGỮ PHÁP / DIỄN ĐẠT SAI dưới đây:</div>
              <div>
                ${item.options.map((opt, oi) => {
                  let cls = "hmcq-opt";
                  if (typeof chosen === "number") {
                    if (opt.isFaulty) cls += " correct";
                    else if (chosen === oi) cls += " wrong";
                  }
                  return `<button type="button" class="${cls}" data-hmcq-opt="${oi}" data-idkey="${idKey}" data-idx="${idx}" ${typeof chosen === "number" ? "disabled" : ""}>${String.fromCharCode(65 + oi)}. ${escapeHtml(opt.text)}</button>`;
                }).join("")}
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const strictTransHtml = hard.strictTransItems.map((item, idx) => {
          const idKey = `${prefix}-htrans-${idx}`;
          const fb = drillFeedback[idKey];
          const val = hardTransInputs[idKey] || "";
          return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Dịch ngược #${idx + 1} <span class="hard-badge">KHÓ · Chấm từng chữ</span></span></div>
              <div style="font-size:15px;font-weight:700;margin-bottom:8px;">“${escapeHtml(item.vi)}”</div>
              <input type="text" class="text-input" id="input-${idKey}" data-htrans-input="${idKey}" value="${escapeHtml(val)}" placeholder="Gõ bản dịch bằng chữ Hán" />
              <button type="button" class="btn-pill primary" data-check-htrans="${idKey}" data-idx="${idx}">✓ Chấm đối chiếu từng chữ (+20 XP)</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const bankHtml = `
            <div class="word-bank">
              ${availableBankChips.length
                ? availableBankChips.map((c) => `<button class="bank-chip" data-bank-word="${escapeHtml(c.word)}">${escapeHtml(c.word)}${c.rem > 1 ? ` <span style="font-size:11px;color:var(--primary);font-weight:800;">×${c.rem}</span>` : ""}</button>`).join("")
                : '<span style="font-size:13px;color:var(--text-soft);align-self:center;">Đã dùng hết từ trong kho.</span>'}
            </div>`;
        return `
          <div class="tdh-acc-list">
            ${tdhAcc({ id: "wb-1", num: 1, title: "Điền từ", zh: "选词填空", hint: "Bấm từ trong kho để điền, bấm lại để bỏ.", tools: `<button class="tdh-mini-link" id="btnResetCloze">Làm lại</button>`, body: bankHtml + clozeHtml })}
            ${tdhAcc({ id: "wb-2", num: 2, title: "Sắp xếp thành câu", zh: "连词成句", hint: "Bấm các từ theo đúng thứ tự.", body: scrambleHtml })}
            ${tdhAcc({ id: "wb-3", num: 3, title: "Sửa câu sai", zh: "改错句", hint: "Gõ lại câu cho đúng.", body: correctionHtml })}
            ${tdhAcc({ id: "wb-4", num: 4, title: "Đúng hay sai", zh: "判断题", hint: "Đọc câu và chọn Đúng hoặc Sai.", body: tfHtml })}
            ${tdhAcc({ id: "wb-5", num: 5, title: "Điền từ không gợi ý", zh: "无提示填空", hard: true, anchor: "wbHardAnchor", hint: "Tự gõ chữ còn thiếu.", body: noHintHtml })}
            ${tdhAcc({ id: "wb-6", num: 6, title: "Ghép chữ thành câu", zh: "散字组句", hard: true, hint: "Có chữ thừa, chọn đúng chữ cần dùng.", body: hardScrHtml })}
            ${tdhAcc({ id: "wb-7", num: 7, title: "Bắt lỗi và dịch", zh: "语病与翻译", hard: true, body: mcqHtml + strictTransHtml })}
          </div>
        `;
      }

      function renderSkillsTab(l) {
        const b = getCurrentBook();
        const prefix = lessonKey(b.id, l.lesson);
        const dictHtml = l.exercises.dictation.map((item, idx) => {
          const idKey = `${prefix}-dict-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <div class="toolbar-row">
                  <button class="audio-btn" data-speak-rate="1.0" data-speak="${escapeHtml(item.hanzi)}">Nghe</button>
                  <button class="audio-btn" data-speak-rate="0.65" data-speak="${escapeHtml(item.hanzi)}">Nghe chậm</button>
                </div>
              </div>
              <input type="text" class="text-input" id="input-${idKey}" ${state.dictationIme ? 'data-pinyin-ime="true" style="font-family:var(--font-vi);"' : ""} placeholder="${state.dictationIme ? "Gõ pinyin có số, ví dụ ni3 hao3" : "Gõ câu bạn nghe được"}" />
              <div class="toolbar-row">
                <button class="btn-pill primary" data-check-dict="${idKey}" data-idx="${idx}">Chấm chính tả</button>
                <button class="btn-pill" data-reveal-dict="${idKey}" data-idx="${idx}">Xem đáp án</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const cnViHtml = l.exercises.translation.cn_to_vi.map((item, idx) => {
          const idKey = `${prefix}-cnvi-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Trung sang Việt, câu ${idx + 1}</span>
                <button class="audio-btn" data-speak="${escapeHtml(item.cn)}">Nghe</button>
              </div>
              <div class="zh" style="font-size:18.5px;font-weight:700;margin-bottom:4px;">${escapeHtml(item.cn)}</div>
              <div style="font-size:13px;color:var(--primary);margin-bottom:8px;">${escapeHtml(item.pinyin)}</div>
              <textarea class="text-area" id="input-${idKey}" placeholder="Bản dịch của bạn"></textarea>
              <button class="btn-pill primary" data-reveal-trans="cn_to_vi" data-idkey="${idKey}" data-idx="${idx}">Xem đáp án</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const viCnHtml = l.exercises.translation.vi_to_cn.map((item, idx) => {
          const idKey = `${prefix}-vicn-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Việt sang Trung, câu ${idx + 1}</span></div>
              <div style="font-size:15px;font-weight:700;margin-bottom:8px;">“${escapeHtml(item.vi)}”</div>
              <input type="text" class="text-input" id="input-${idKey}" placeholder="Gõ bằng chữ Hán" />
              <button class="btn-pill primary" data-reveal-trans="vi_to_cn" data-idkey="${idKey}" data-idx="${idx}">Xem đáp án</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        const qaHtml = l.exercises.qa.map((item, idx) => {
          const idKey = `${prefix}-qa-${idx}`;
          const fb = drillFeedback[idKey];
          return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Tình huống ${idx + 1}</span>
                <button class="audio-btn" data-speak="${escapeHtml(item.q)}">Nghe câu hỏi</button>
              </div>
              <div class="zh" style="font-size:18px;font-weight:700;">${escapeHtml(item.q)}</div>
              <div style="font-size:13px;color:var(--primary);margin-bottom:4px;">${escapeHtml(item.pinyin)}</div>
              <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Gợi ý: ${escapeHtml(item.hint)}</div>
              <textarea class="text-area" id="input-${idKey}" placeholder="Câu trả lời của bạn"></textarea>
              <button class="btn-pill primary" data-reveal-qa="${idKey}" data-idx="${idx}">Xem câu trả lời mẫu</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
        }).join("");

        return `
          <div class="tdh-acc-list">
            ${tdhAcc({ id: "sk-1", num: 1, title: "Nghe chép", zh: "听写", hint: state.dictationIme ? "Gõ pinyin kèm số, ví dụ <code>da4 jia1</code> thành dà jiā." : "Nghe rồi gõ lại câu.", tools: `<button class="tdh-mini-link" id="btnToggleDictIme">${state.dictationIme ? "Tắt gõ pinyin số" : "Gõ bằng pinyin số"}</button>`, body: dictHtml })}
            ${tdhAcc({ id: "sk-2", num: 2, title: "Dịch hai chiều", zh: "翻译", hint: "Tự dịch rồi mở đáp án để so.", body: cnViHtml + viCnHtml })}
            ${tdhAcc({ id: "sk-3", num: 3, title: "Hỏi đáp", zh: "情境问答", hint: "Trả lời bằng mẫu câu của bài.", body: qaHtml })}
          </div>
        `;
      }

      function renderFeedbackHtml(fb) {
        const cls = fb.status === "ok" ? "ok" : fb.status === "bad" ? "bad" : "info";
        const label = fb.status === "ok" ? "Chính xác!" : fb.status === "bad" ? "Chưa chuẩn xác." : "Gợi ý / Đáp án tham khảo:";
        return `
          <div class="feedback-box ${cls}">
            <span class="fb-status">${label}</span> ${fb.html}
          </div>
        `;
      }

      const writeStore = {};
      let writeDrawing = null;

      function writeKey() {
        return `${state.bookId}-${state.lessonNum}-${vocabLabState.writeIdx}-${vocabLabState.writeCharIdx}`;
      }

      function redrawWritePad() {
        const cv = document.getElementById("writePad");
        if (!cv) return;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 15;
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim() || "#111";
        const strokes = writeStore[writeKey()] || [];
        strokes.forEach((st) => {
          ctx.beginPath();
          st.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y);
          ctx.stroke();
        });
        const cnt = document.getElementById("writeStrokeCount");
        if (cnt) cnt.textContent = String(strokes.length);
      }

      function canvasPoint(cv, ev) {
        const r = cv.getBoundingClientRect();
        return { x: ((ev.clientX - r.left) * cv.width) / r.width, y: ((ev.clientY - r.top) * cv.height) / r.height };
      }

      /* Study Memo Overlay Drawing */
      let memoDrawingActive = false;
      let charMiniDrawing = false;

      function memoKey() {
        return `${lessonKey(state.bookId, state.lessonNum)}-t${studyTextState.textIdx || 0}`;
      }

      function memoToolConfig(tool) {
        if (tool === "pen-black") return { color: "#1f2937", width: 3.5, alpha: 1, comp: "source-over" };
        if (tool === "pen-red") return { color: "#dc2626", width: 3.5, alpha: 1, comp: "source-over" };
        if (tool === "pen-blue") return { color: "#2563eb", width: 3.5, alpha: 1, comp: "source-over" };
        if (tool === "pen-green") return { color: "#16a34a", width: 3.5, alpha: 1, comp: "source-over" };
        if (tool === "highlight") return { color: "#facc15", width: 22, alpha: 0.36, comp: "source-over" };
        if (tool === "eraser") return { color: "#000000", width: 26, alpha: 1, comp: "destination-out" };
        return { color: "#dc2626", width: 3.5, alpha: 1, comp: "source-over" };
      }

      function renderFloatingMemoDock() {
        const host = document.getElementById("floatingMemoHost");
        if (!host) return;
        const activeOnRead = state.view === "lesson" && state.activeTab === "study" && studyTextState.subMode === "read";
        if (!activeOnRead) {
          host.classList.add("hidden");
          host.innerHTML = "";
          return;
        }
        host.classList.remove("hidden");
        const cnt = (memoStore[memoKey()] || []).length;
        if (!memoState.open) {
          host.innerHTML = `
            <button type="button" class="floating-memo-fab" id="btnToggleMemo" title="Mở bảng vẽ chú thích trực tiếp lên bài đọc">
              ${ico("pen")} <span>Mở memo${cnt ? ` (${cnt})` : ""}</span>
            </button>
          `;
          return;
        }
        const swatches = [
          ["pen-black", "#1f2937", "Mực đen"],
          ["pen-red", "#dc2626", "Mực đỏ"],
          ["pen-blue", "#2563eb", "Mực xanh dương"],
          ["pen-green", "#16a34a", "Mực xanh lá"],
          ["highlight", "#f59e0b", "Bút nhớ dòng vàng"],
        ];
        host.innerHTML = `
          <div class="floating-memo-dock" id="memoToolbar" role="toolbar" aria-label="Bảng vẽ Memo">
            ${swatches.map(([tId, hex, title]) => `
              <button type="button" class="memo-swatch ${memoState.tool === tId ? "active" : ""}" data-memo-tool="${tId}" style="background:${hex};" title="${title}" aria-label="${title}"></button>
            `).join("")}
            <button type="button" class="memo-icon-btn ${memoState.tool === "cursor" ? "active" : ""}" data-memo-tool="cursor" title="Con trỏ — cuộn và bấm tra chữ bình thường">↖</button>
            <button type="button" class="memo-icon-btn ${memoState.tool === "eraser" ? "active" : ""}" data-memo-tool="eraser" title="Tẩy nét vẽ">⌫</button>
            <button type="button" class="memo-icon-btn" id="btnMemoUndo" title="Hoàn tác 1 nét">↶</button>
            <button type="button" class="memo-icon-btn" id="btnMemoClear" title="Xóa hết nét trên trang này">🗑</button>
            <button type="button" class="memo-icon-btn close-black" id="btnCloseMemo" title="Đóng bảng vẽ Memo">✕</button>
          </div>
        `;
      }

      function redrawStudyMemo() {
        const cv = document.getElementById("studyMemoCanvas");
        const shell = document.getElementById("studyMemoShell");
        if (!cv || !shell) return;
        const w = Math.max(100, shell.clientWidth);
        const h = Math.max(200, shell.clientHeight);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        const ctx = cv.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const strokes = memoStore[memoKey()] || [];
        strokes.forEach((st) => {
          if (!st.pts || !st.pts.length) return;
          ctx.save();
          ctx.globalCompositeOperation = st.comp || "source-over";
          ctx.globalAlpha = typeof st.alpha === "number" ? st.alpha : 1;
          ctx.strokeStyle = st.color || "#dc2626";
          ctx.lineWidth = st.width || 3.5;
          ctx.beginPath();
          st.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          if (st.pts.length === 1) ctx.lineTo(st.pts[0][0] + 0.2, st.pts[0][1]);
          ctx.stroke();
          ctx.restore();
        });
      }

      function redrawCharMiniPad() {
        const cv = document.getElementById("charMiniPad");
        if (!cv) return;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 11;
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim() || "#111";
        charInspectorState.strokes.forEach((st) => {
          ctx.beginPath();
          st.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y);
          ctx.stroke();
        });
      }

      document.addEventListener("pointerdown", (ev) => {
        if (!ev.target) return;
        if (ev.target.id === "writePad") {
          ev.preventDefault();
          stopStrokeAnim();
          const ov = document.getElementById("writeStrokeOverlay");
          if (ov) ov.classList.add("hidden");
          try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
          const k = writeKey();
          (writeStore[k] = writeStore[k] || []).push([canvasPoint(ev.target, ev)]);
          writeDrawing = k;
          redrawWritePad();
        } else if (ev.target.id === "studyMemoCanvas" && memoState.open && memoState.tool !== "cursor") {
          ev.preventDefault();
          try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
          const r = ev.target.getBoundingClientRect();
          const pt = { x: ev.clientX - r.left, y: ev.clientY - r.top };
          const cfg = memoToolConfig(memoState.tool);
          const k = memoKey();
          (memoStore[k] = memoStore[k] || []).push({
            color: cfg.color,
            width: cfg.width,
            alpha: cfg.alpha,
            comp: cfg.comp,
            pts: [[Math.round(pt.x), Math.round(pt.y)]],
          });
          memoDrawingActive = true;
          redrawStudyMemo();
        } else if (ev.target.id === "charMiniPad") {
          ev.preventDefault();
          try { ev.target.setPointerCapture(ev.pointerId); } catch (err) {}
          charInspectorState.strokes.push([canvasPoint(ev.target, ev)]);
          charMiniDrawing = true;
          redrawCharMiniPad();
        }
      });
      document.addEventListener("pointermove", (ev) => {
        if (!ev.target) return;
        if (writeDrawing && ev.target.id === "writePad") {
          const arr = writeStore[writeDrawing];
          if (!arr || !arr.length) return;
          arr[arr.length - 1].push(canvasPoint(ev.target, ev));
          redrawWritePad();
        } else if (memoDrawingActive && ev.target.id === "studyMemoCanvas") {
          const arr = memoStore[memoKey()];
          if (!arr || !arr.length) return;
          const r = ev.target.getBoundingClientRect();
          const pt = { x: ev.clientX - r.left, y: ev.clientY - r.top };
          arr[arr.length - 1].pts.push([Math.round(pt.x), Math.round(pt.y)]);
          redrawStudyMemo();
        } else if (charMiniDrawing && ev.target.id === "charMiniPad") {
          const arr = charInspectorState.strokes;
          if (!arr.length) return;
          arr[arr.length - 1].push(canvasPoint(ev.target, ev));
          redrawCharMiniPad();
        }
      });
      const endWriteStroke = () => {
        writeDrawing = null;
        if (memoDrawingActive) {
          memoDrawingActive = false;
          saveMemoStore();
        }
        charMiniDrawing = false;
      };
      document.addEventListener("pointerup", endWriteStroke);
      document.addEventListener("pointercancel", endWriteStroke);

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
          if (!window.HANZI_STROKE_DATA) {
            ensureStrokeData().then((ok) => {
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
            if (!window.HANZI_STROKE_DATA) {
              ensureStrokeData().then((ok) => {
                if (ok && state.activeTab === "vocab" && vocabLabState.subMode === "write") renderTabContent();
              });
            }
          }
        } else if (state.activeTab === "grammar") {
          host.innerHTML = renderGrammarTab(l);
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

      /* Reference Tools Modal: Pinyin 410, 214 Radicals & Han-Viet Rules */
      function getPinyinRef() {
        return window.PINYIN_REF || { initials: [], finals: [], wholeSyllables: [], syllables: {}, radicals: [], hanVietRules: [] };
      }

      function isHanziChar(s) {
        return /^[\u4e00-\u9fff]$/.test(String(s || ""));
      }

      function firstPlayableChar(tonesArr) {
        return (tonesArr || []).find((c) => isHanziChar(c)) || "";
      }

      function renderPinyinInspectorHtml() {
        const ref = getPinyinRef();
        const syl = ref.syllables[toolsState.selectedSyl] ? toolsState.selectedSyl : "ma";
        const entry = ref.syllables[syl] || ["m", "a", ["妈", "麻", "马", "骂"], false];
        const [ini, fin, tones, isWhole] = entry;
        const fallback = firstPlayableChar(tones);
        const toneNames = ["Thanh 1 (55 · Cao ngang)", "Thanh 2 (35 · Đi lên)", "Thanh 3 (214 · Xuống lên)", "Thanh 4 (51 · Xuống mạnh)"];

        return `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Âm tiết đang chọn:</span>
              <strong style="font-size:21px;color:var(--primary);margin-left:6px;">${escapeHtml(syl)}</strong>
              <span style="font-size:12.5px;color:var(--text-muted);margin-left:6px;">
                (Thanh mẫu: <strong>${escapeHtml(ini || "∅ không âm đầu")}</strong> + Vận mẫu: <strong>${escapeHtml(fin)}</strong>${isWhole ? " · <strong>Âm đọc liền 整体认读</strong>" : ""})
              </span>
            </div>
            ${fallback ? `<button class="audio-btn" data-speak="${escapeHtml(fallback)}">Nghe mẫu âm ${escapeHtml(syl)}</button>` : ""}
          </div>
          <div class="tone-pills-row">
            ${[0, 1, 2, 3].map((i) => {
              const tPy = applyToneToSyllable(syl, i + 1);
              const tChar = tones[i] || "";
              const playable = isHanziChar(tChar) ? tChar : fallback;
              return `
                <button type="button" class="tone-pill-btn" ${playable ? `data-speak="${escapeHtml(playable)}"` : "disabled"} title="${toneNames[i]}">
                  <div>
                    <div style="font-size:11px;color:var(--text-soft);">${toneNames[i].split("·")[0]}</div>
                    <div class="tone-pill-py">${escapeHtml(tPy)}</div>
                  </div>
                  <div class="tone-pill-hz">${isHanziChar(tChar) ? escapeHtml(tChar) : '<span style="font-size:11px;color:var(--text-soft);font-family:var(--font-vi);">(hiếm)</span>'}</div>
                </button>
              `;
            }).join("")}
          </div>
        `;
      }

      function renderPinyinGridHtml() {
        const ref = getPinyinRef();
        const q = toolsState.pinyinSearch.trim().toLowerCase().replace(/v/g, "ü");
        if (q || toolsState.pinyinGroup === "whole") {
          const items = Object.entries(ref.syllables).filter(([syl, meta]) => {
            if (toolsState.pinyinGroup === "whole" && !meta[3]) return false;
            if (!q) return true;
            return syl.includes(q) || meta[2].some((c) => c.includes(q));
          });
          if (!items.length) return '<p style="color:var(--text-muted);text-align:center;padding:18px;">Không tìm thấy âm tiết phù hợp.</p>';
          return `
            <div class="pinyin-cards-grid">
              ${items.map(([syl, meta]) => {
                const sample = firstPlayableChar(meta[2]);
                const isActive = toolsState.selectedSyl === syl;
                return `
                  <button type="button" class="py-card-btn ${isActive ? "active" : ""}" data-pick-syl="${escapeHtml(syl)}">
                    <div style="font-size:15px;font-weight:800;color:${meta[3] ? "var(--accent)" : "var(--primary)"};">${escapeHtml(syl)}</div>
                    <div class="zh" style="font-size:16px;font-weight:700;">${escapeHtml(sample || "—")}</div>
                    ${meta[3] ? '<div style="font-size:10px;color:var(--text-soft);">Đọc liền</div>' : ""}
                  </button>
                `;
              }).join("")}
            </div>
          `;
        }

        // Build fast lookup (ini + fin) -> syllable
        const lookup = {};
        Object.entries(ref.syllables).forEach(([syl, meta]) => {
          lookup[`${meta[0]}|${meta[1]}`] = { syl, isWhole: meta[3] };
        });

        return `
          <div class="pinyin-matrix-wrap">
            <table class="pinyin-matrix">
              <thead>
                <tr>
                  <th>TM \\ VM</th>
                  ${ref.finals.map((f) => `<th>${escapeHtml(f)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${ref.initials.map((ini) => `
                  <tr>
                    <th>${escapeHtml(ini || "∅")}</th>
                    ${ref.finals.map((fin) => {
                      const cell = lookup[`${ini}|${fin}`];
                      if (!cell) return "<td></td>";
                      const active = toolsState.selectedSyl === cell.syl;
                      return `<td><button type="button" class="py-cell-btn ${cell.isWhole ? "whole" : ""} ${active ? "active" : ""}" data-pick-syl="${escapeHtml(cell.syl)}">${escapeHtml(cell.syl)}</button></td>`;
                    }).join("")}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
            Chữ <strong style="color:var(--accent);">màu cam</strong> là 16 âm tiết đọc liền. Bấm ô bất kỳ để nghe 4 thanh.
          </div>
        `;
      }

      function renderRadicalsGridHtml() {
        const ref = getPinyinRef();
        const q = toolsState.radicalSearch.trim().toLowerCase();
        const sf = toolsState.radicalStrokes;
        const filtered = ref.radicals.filter((item) => {
          if (sf === "6-8" && (item.s < 6 || item.s > 8)) return false;
          else if (sf === "9+" && item.s < 9) return false;
          else if (!["all", "6-8", "9+"].includes(sf) && item.s !== Number(sf)) return false;
          if (!q) return true;
          return (
            String(item.id) === q ||
            item.r.toLowerCase().includes(q) ||
            item.hv.toLowerCase().includes(q) ||
            item.py.toLowerCase().includes(q) ||
            item.vi.toLowerCase().includes(q) ||
            item.ex.toLowerCase().includes(q)
          );
        });
        if (!filtered.length) return '<p style="color:var(--text-muted);text-align:center;padding:18px;">Không tìm thấy bộ thủ phù hợp.</p>';
        return `
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Hiển thị <strong>${filtered.length}</strong> / 214 bộ thủ · Bấm vào thẻ để nghe phát âm ví dụ</div>
          <div class="radicals-grid">
            ${filtered.map((item) => {
              const speakSample = (item.ex || "").split(/\s+/).slice(0, 2).join(" ");
              return `
                <button type="button" class="radical-card" data-speak="${escapeHtml(speakSample)}">
                  <div class="radical-top">
                    <span>#${item.id}</span>
                    <span>${item.s} nét</span>
                  </div>
                  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;">
                    <span class="radical-glyph">${escapeHtml(item.r)}</span>
                    <span style="font-size:12.5px;color:var(--text-soft);">${escapeHtml(item.py)}</span>
                  </div>
                  <div class="radical-meta">Hán-Việt: ${escapeHtml(item.hv)}</div>
                  <div class="radical-meaning">${escapeHtml(item.vi)}</div>
                  <div class="radical-ex">VD: ${escapeHtml(item.ex)}</div>
                </button>
              `;
            }).join("")}
          </div>
        `;
      }

      function renderToolsModalBody() {
        const host = document.getElementById("toolsModalBody");
        if (!host) return;
        document.querySelectorAll("[data-tools-tab]").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.toolsTab === toolsState.tab);
        });

        const ref = getPinyinRef();
        if (toolsState.tab === "pinyin") {
          const totalSyl = Object.keys(ref.syllables).length;
          host.innerHTML = `
            <div class="pinyin-inspector" id="pinyinInspectorHost">${renderPinyinInspectorHtml()}</div>
            <div class="ime-hint-bar" style="margin-bottom:10px;">
              <span><strong>Thử Bộ Gõ Pinyin (Số ➔ Dấu):</strong> Gõ <code>ni3 hao3</code>, <code>lv4 se4</code>, <code>xie4 xie5</code> ngay dưới đây:</span>
              <input type="text" class="text-input" id="toolsPinyinSandbox" data-pinyin-ime="true" value="${escapeHtml(toolsState.sandboxText)}" placeholder="Gõ thử Pinyin kèm số 1-5 tại đây..." style="margin:6px 0 0;font-family:var(--font-vi);" />
            </div>
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
              <input type="text" class="text-input" id="pinyinSearchInput" value="${escapeHtml(toolsState.pinyinSearch)}" placeholder="Tìm nhanh âm tiết Pinyin hoặc chữ Hán (vd: zhuang, xue, 妈)..." style="margin:0;flex:1;min-width:220px;font-family:var(--font-vi);" />
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${toolsState.pinyinGroup === "all" ? "primary" : ""}" data-py-group="all">Bảng Ma Trận (${totalSyl} âm)</button>
                <button type="button" class="btn-pill ${toolsState.pinyinGroup === "whole" ? "primary" : ""}" data-py-group="whole">16 Âm Đọc Liền</button>
              </div>
            </div>
            <div id="pinyinGridHost">${renderPinyinGridHtml()}</div>
          `;
        } else if (toolsState.tab === "radicals") {
          const strokeOpts = [
            ["all", "Tất cả (214)"],
            ["1", "1 nét"],
            ["2", "2 nét"],
            ["3", "3 nét"],
            ["4", "4 nét"],
            ["5", "5 nét"],
            ["6-8", "6–8 nét"],
            ["9+", "9+ nét"],
          ];
          host.innerHTML = `
            <input type="text" class="text-input" id="radicalSearchInput" value="${escapeHtml(toolsState.radicalSearch)}" placeholder="Tìm bộ thủ theo số thứ tự, chữ Hán, Hán-Việt hoặc nghĩa (vd: thủy, nước, 氵, tâm, 149)..." style="font-family:var(--font-vi);" />
            <div class="toolbar-row" style="margin-bottom:12px;">
              ${strokeOpts.map(([val, label]) => `<button type="button" class="btn-pill ${toolsState.radicalStrokes === val ? "primary" : ""}" data-rad-stroke="${val}">${label}</button>`).join("")}
            </div>
            <div id="radicalsGridHost">${renderRadicalsGridHtml()}</div>
          `;
        } else {
          host.innerHTML = ref.hanVietRules.map((rule) => `
            <div class="hv-rule-card">
              <strong style="font-size:15.5px;color:var(--primary);">${escapeHtml(rule.title)}</strong>
              <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">${escapeHtml(rule.desc)}</div>
              <table class="hv-table">
                <thead>
                  <tr><th>Tiếng Trung / Pinyin</th><th>Chuyển âm / Quy tắc</th><th>Ví dụ đối chiếu</th></tr>
                </thead>
                <tbody>
                  ${rule.rows.map((r) => `
                    <tr>
                      <td><strong>${escapeHtml(r[0])}</strong></td>
                      <td>${escapeHtml(r[1])}</td>
                      <td><span class="zh" style="font-size:14.5px;">${escapeHtml(r[2])}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `).join("");
        }
      }

      /* Global Search Modal */
      function renderSearchResults(query) {
        const q = query.trim().toLowerCase();
        const box = document.getElementById("searchResults");
        const matches = [];
        BOOK_ORDER.forEach((bId) => {
          const b = curriculum[bId];
          if (!b) return;
          b.lessons.forEach((l) => {
            const titleMatch = !q ||
              l.title.toLowerCase().includes(q) ||
              l.pinyinTitle.toLowerCase().includes(q) ||
              l.viTitle.toLowerCase().includes(q);
            const vocabHit = q && l.vocab.find((v) =>
              v.hanzi.toLowerCase().includes(q) ||
              v.pinyin.toLowerCase().includes(q) ||
              v.vi.toLowerCase().includes(q)
            );
            const gramHit = q && l.grammarPoints.find((g) => g.title.toLowerCase().includes(q));
            if (titleMatch || vocabHit || gramHit) {
              matches.push({
                bookId: bId,
                bookShort: b.shortName,
                lesson: l.lesson,
                title: l.title,
                viTitle: l.viTitle,
                hint: vocabHit ? `Từ vựng: ${vocabHit.hanzi} (${vocabHit.vi})` : gramHit ? `Ngữ pháp: ${gramHit.title}` : "",
              });
            }
          });
        });

        const extHits = [];
        if (q && window.EXTENDED_DICT) {
          const seenZh = new Set(matches.filter((m) => m.vocabHanzi).map((m) => m.vocabHanzi));
          for (const [w, meta] of Object.entries(window.EXTENDED_DICT)) {
            if (seenZh.has(w)) continue;
            const p = (meta.p || "").toLowerCase();
            const v = (meta.v || "").toLowerCase();
            if (w.toLowerCase().includes(q) || p.includes(q) || v.includes(q)) {
              extHits.push({ hanzi: w, pinyin: meta.p || "", vi: meta.v || "", level: meta.l || "HSK 3.0" });
              if (extHits.length >= 15) break;
            }
          }
        }

        if (!matches.length && !extHits.length) {
          box.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Không tìm thấy bài học hoặc từ vựng phù hợp.</p>';
          return;
        }
        box.innerHTML = matches.slice(0, 25).map((m) => `
          <button class="search-result-row" data-jump-book="${m.bookId}" data-jump-lesson="${m.lesson}">
            <div>
              <div class="zh" style="font-size:17px;font-weight:700;">${escapeHtml(m.title)}</div>
              <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(m.viTitle)}${m.hint ? `, <strong>${escapeHtml(m.hint)}</strong>` : ""}</div>
            </div>
            <span class="drill-idx">${escapeHtml(m.bookShort)} · B${formatLessonDisplayNum(m.bookId, m.lesson)}</span>
          </button>
        `).join("") + (extHits.length ? `
          <div style="margin:10px 0 6px;font-size:12px;font-weight:700;color:var(--text-muted);">Từ điển mở rộng (${extHits.length} kết quả):</div>
          ${extHits.map((d) => `
            <button class="search-result-row" data-search-dict-word="${escapeHtml(d.hanzi)}">
              <div>
                <div class="zh" style="font-size:17px;font-weight:700;">${escapeHtml(d.hanzi)} <span style="font-size:13px;font-weight:600;color:var(--primary);margin-left:4px;">${escapeHtml(d.pinyin)}</span></div>
                <div style="font-size:12.5px;color:var(--text-muted);">${escapeHtml(d.vi)}</div>
              </div>
              <span class="drill-idx">${escapeHtml(d.level)}</span>
            </button>
          `).join("")}
        ` : "");
      }

      /* Notebook Modal + Print A4 */
      function getAllNotebookWords() {
        return [
          ...state.customWords.map((w, i) => ({ ...w, custom: true, idx: i })),
          ...state.savedWords.map((w, i) => ({ ...w, custom: false, idx: i })),
        ];
      }

      function renderNotebook() {
        const words = getAllNotebookWords();
        const box = document.getElementById("notebookList");
        if (!words.length) {
          box.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Chưa có từ nào. Bấm ☆ trên thẻ từ để lưu vào đây.</p>';
          return;
        }
        box.innerHTML = `<div class="vocab-grid">` + words.map((w) => `
          <div class="vocab-card">
            <div class="vocab-top">
              <div>
                <div class="vocab-zh">${escapeHtml(w.hanzi)}</div>
                <div class="vocab-py">${escapeHtml(w.pinyin)}</div>
              </div>
              <div class="toolbar-row">
                <button class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe phát âm ${escapeHtml(w.hanzi)}">🔊</button>
                <button class="btn-pill" data-del-notebook="${w.custom ? "custom" : "saved"}" data-idx="${w.idx}" style="padding:3px 8px;" aria-label="Xóa từ ${escapeHtml(w.hanzi)} khỏi sổ tay">✕</button>
              </div>
            </div>
            <div class="vocab-vi">${escapeHtml(w.vi)}</div>
            <div style="font-size:11.5px;color:var(--text-soft);">${escapeHtml(w.source || "Tự thêm")}</div>
          </div>
        `).join("") + `</div>`;
      }

      /* Package 3: Character Inspector across 68 lessons */
      let _charIndexCache = null;
      function getCharIndex() {
        if (_charIndexCache) return _charIndexCache;
        const wordsByChar = {};
        const wordExact = {};
        const radicalByChar = {};
        const pinyinHints = {};

        const addPyHint = (ch, py) => {
          if (!ch || !py) return;
          if (!pinyinHints[ch]) pinyinHints[ch] = [];
          if (!pinyinHints[ch].includes(py)) pinyinHints[ch].push(py);
        };

        BOOK_ORDER.forEach((bId) => {
          const b = curriculum[bId];
          if (!b || !b.lessons) return;
          b.lessons.forEach((l) => {
            (l.vocab || []).forEach((v) => {
              const item = {
                hanzi: v.hanzi,
                pinyin: v.pinyin,
                vi: v.vi,
                pos: v.pos,
                bookId: bId,
                bookShort: b.shortName,
                lesson: l.lesson,
              };
              if (!wordExact[v.hanzi]) wordExact[v.hanzi] = item;
              const chars = Array.from(v.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
              if (chars.length === 1) addPyHint(chars[0], v.pinyin);
              chars.forEach((c) => {
                if (!wordsByChar[c]) wordsByChar[c] = [];
                if (!wordsByChar[c].some((x) => x.hanzi === item.hanzi)) {
                  wordsByChar[c].push(item);
                }
              });
            });
          });
        });

        const ref = getPinyinRef();
        (ref.radicals || []).forEach((rad) => {
          Array.from(rad.r || "").forEach((c) => {
            if (/[\u4e00-\u9fff]/.test(c) && !radicalByChar[c]) {
              radicalByChar[c] = rad;
            }
          });
        });
        Object.entries(ref.syllables || {}).forEach(([syl, meta]) => {
          (meta[2] || []).forEach((ch, idx) => {
            if (isHanziChar(ch)) addPyHint(ch, applyToneToSyllable(syl, idx + 1));
          });
        });

        const extDict = window.EXTENDED_DICT || {};
        Object.entries(extDict).forEach(([w, meta]) => {
          if (!w || !meta) return;
          const py = meta.p || "";
          const vi = meta.v || "";
          const lvl = meta.l || "Mở rộng";
          const chars = Array.from(w).filter((c) => /[\u4e00-\u9fff]/.test(c));
          if (chars.length === 1) addPyHint(chars[0], py);
          if (!wordExact[w]) {
            wordExact[w] = {
              hanzi: w,
              pinyin: py,
              vi,
              pos: "",
              bookId: "",
              bookShort: lvl,
              lesson: null,
              isExtended: true,
            };
          }
          chars.forEach((c) => {
            if (!wordsByChar[c]) wordsByChar[c] = [];
            if (wordsByChar[c].length < 28 && !wordsByChar[c].some((x) => x.hanzi === w)) {
              wordsByChar[c].push(wordExact[w]);
            }
          });
        });

        Object.keys(wordsByChar).forEach((ch) => {
          wordsByChar[ch].sort((a, b) => (a.hanzi.length - b.hanzi.length));
        });

        _charIndexCache = { wordsByChar, wordExact, radicalByChar, pinyinHints };
        return _charIndexCache;
      }

      /* Extended Chinese-Vietnamese Dictionary Lookup & Tap-to-Peek Popover */
      let _dictMapCache = null;
      const wordPeekState = { word: "" };

      function getDictLookupMap() {
        if (_dictMapCache) return _dictMapCache;
        const map = new Map();
        BOOK_ORDER.forEach((bId) => {
          const b = curriculum[bId];
          if (!b || !b.lessons) return;
          b.lessons.forEach((l) => {
            (l.vocab || []).forEach((v) => {
              if (!v.hanzi) return;
              if (!map.has(v.hanzi)) {
                map.set(v.hanzi, {
                  hanzi: v.hanzi,
                  pinyin: v.pinyin || "",
                  vi: v.vi || "",
                  level: `${b.shortName} · B${formatLessonDisplayNum(bId, l.lesson)}`,
                  source: `${b.shortName} B${formatLessonDisplayNum(bId, l.lesson)}`,
                  bookId: bId,
                  lesson: l.lesson,
                  isExtended: false,
                });
              }
            });
          });
        });
        const ext = window.EXTENDED_DICT || {};
        Object.entries(ext).forEach(([w, meta]) => {
          if (!w || !meta || map.has(w)) return;
          map.set(w, {
            hanzi: w,
            pinyin: meta.p || "",
            vi: meta.v || "",
            level: meta.l || "Mở rộng",
            source: meta.l || "Từ điển mở rộng",
            bookId: "",
            lesson: null,
            isExtended: true,
          });
        });
        _dictMapCache = map;
        return map;
      }

      function lookupDictEntry(word) {
        if (!word) return null;
        const map = getDictLookupMap();
        if (map.has(word)) return map.get(word);
        const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
        if (chars.length === 1) {
          const idx = getCharIndex();
          const rad = idx.radicalByChar[chars[0]];
          const py = (idx.pinyinHints[chars[0]] || []).join(" / ");
          if (py || rad) {
            return {
              hanzi: chars[0],
              pinyin: py || "Chưa có phiên âm",
              vi: rad ? `Bộ #${rad.id} (${rad.hv}): ${rad.vi}` : "Chưa có nghĩa đơn trong từ điển",
              level: rad ? "Bộ thủ" : "Chữ Hán",
              source: "Tra cứu chữ Hán",
              isExtended: true,
            };
          }
        }
        return null;
      }

      function segmentChineseWithDict(text) {
        const s = String(text || "");
        const map = getDictLookupMap();
        const tokens = [];
        let i = 0;
        let plainBuf = "";
        const flushPlain = () => {
          if (plainBuf) {
            tokens.push({ text: plainBuf, isWord: false });
            plainBuf = "";
          }
        };
        while (i < s.length) {
          const ch = s[i];
          if (!/[\u4e00-\u9fff]/.test(ch)) {
            plainBuf += ch;
            i += 1;
            continue;
          }
          flushPlain();
          let matched = ch;
          const maxLen = Math.min(6, s.length - i);
          for (let len = maxLen; len >= 2; len -= 1) {
            const sub = s.slice(i, i + len);
            if (!/^[\u4e00-\u9fff]+$/.test(sub)) continue;
            if (map.has(sub)) {
              matched = sub;
              break;
            }
          }
          tokens.push({ text: matched, isWord: true });
          i += matched.length;
        }
        flushPlain();
        return tokens;
      }

      function renderDictClickableChinese(text) {
        return segmentChineseWithDict(text).map((tok) => (
          tok.isWord
            ? `<span class="hz-dict-word zh" data-dict-word="${escapeHtml(tok.text)}" title="Chạm để xem Pinyin &amp; nghĩa của ${escapeHtml(tok.text)}">${escapeHtml(tok.text)}</span>`
            : escapeHtml(tok.text)
        )).join("");
      }

      function closeWordPeekPopover() {
        wordPeekState.word = "";
        document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
        const pop = document.getElementById("wordPeekPopover");
        if (pop) pop.classList.add("hidden");
      }

      function renderWordPeekHtml(word) {
        const entry = lookupDictEntry(word);
        const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
        const firstCh = chars[0] || word;
        const saved = isWordSaved(word);
        const savePayload = escapeHtml(JSON.stringify({
          hanzi: word,
          pinyin: entry ? entry.pinyin : "",
          vi: entry ? entry.vi : "",
          source: entry ? (entry.source || "Tra nhanh") : "Tra nhanh",
        }));
        const charChips = chars.length > 1 ? `
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
            <span style="font-size:11.5px;color:var(--text-muted);align-self:center;">Xem nét:</span>
            ${chars.map((c) => {
              const ce = lookupDictEntry(c);
              return `<button type="button" class="btn-pill" data-inspect-char="${escapeHtml(c)}" style="padding:2px 8px;font-size:12px;" title="${ce ? escapeHtml(ce.pinyin + " — " + ce.vi) : "Xem chữ " + c}"><span class="zh" style="font-weight:700;">${escapeHtml(c)}</span>${ce && ce.pinyin ? ` <span style="color:var(--primary);font-size:11px;">${escapeHtml(ce.pinyin)}</span>` : ""}</button>`;
            }).join("")}
          </div>
        ` : "";

        return `
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
            <div>
              <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">
                <span class="zh" style="font-size:26px;font-weight:700;line-height:1.15;">${escapeHtml(word)}</span>
                <span class="pos-tag" style="font-size:11px;">${escapeHtml(entry ? entry.level : "Ngoài giáo trình")}</span>
              </div>
              <div style="font-size:15px;font-weight:700;margin-top:2px;">${entry && entry.pinyin ? renderColoredPinyin(entry.pinyin) : '<span style="color:var(--text-muted);">Chưa có Pinyin</span>'}</div>
            </div>
            <button type="button" class="btn-pill" id="btnCloseWordPeek" style="padding:2px 8px;font-size:12px;" title="Đóng">✕</button>
          </div>
          <div style="margin-top:8px;font-size:14px;line-height:1.45;font-weight:600;color:var(--text-main);">
            ${escapeHtml(entry ? entry.vi : "Chưa có nghĩa sẵn trong từ điển — bấm Xem nét để tra từng chữ.")}
          </div>
          ${charChips}
          <div class="toolbar-row" style="margin-top:10px;justify-content:space-between;">
            <div class="toolbar-row" style="gap:6px;">
              <button type="button" class="audio-btn" data-speak="${escapeHtml(word)}" style="padding:4px 10px;font-size:12px;">Nghe</button>
              <button type="button" class="btn-pill ${saved ? "" : "primary"}" data-save-word="${savePayload}" style="padding:4px 10px;font-size:12px;">${saved ? "★ Đã lưu" : "☆ Lưu Sổ tay"}</button>
            </div>
            <button type="button" class="btn-pill" data-inspect-char="${escapeHtml(firstCh)}" style="padding:4px 10px;font-size:12px;">Nét viết</button>
          </div>
        `;
      }

      function openWordPeekPopover(word, anchorEl) {
        if (!word) return;
        touchStudyDay();
        const pop = document.getElementById("wordPeekPopover");
        if (!pop) return;
        if (!window.EXTENDED_DICT) {
          ensureExtendedDict().then((ok) => {
            const curPop = document.getElementById("wordPeekPopover");
            if (ok && curPop && !curPop.classList.contains("hidden") && wordPeekState.word === word) {
              curPop.innerHTML = renderWordPeekHtml(word);
            }
          });
        }
        document.querySelectorAll(".hz-dict-word.active-peek").forEach((el) => el.classList.remove("active-peek"));
        if (anchorEl && anchorEl.classList) anchorEl.classList.add("active-peek");
        wordPeekState.word = word;
        pop.innerHTML = renderWordPeekHtml(word);
        pop.classList.remove("hidden");

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const popRect = pop.getBoundingClientRect();
        const pw = popRect.width || 330;
        const ph = popRect.height || 180;
        let left = Math.round((vw - pw) / 2);
        let top = Math.round(vh * 0.22);
        if (anchorEl && anchorEl.getBoundingClientRect) {
          const r = anchorEl.getBoundingClientRect();
          left = Math.max(12, Math.min(vw - pw - 12, Math.round(r.left + r.width / 2 - pw / 2)));
          top = r.bottom + 8;
          if (top + ph > vh - 12) {
            top = Math.max(12, r.top - ph - 8);
          }
        }
        pop.style.left = `${left}px`;
        pop.style.top = `${top}px`;
      }

      function buildCharTreeSvg(ch, rad, compounds) {
        const shownCompounds = (compounds || []).filter((w) => w.hanzi !== ch).slice(0, 5);
        const h = Math.max(170, 44 * Math.max(2, shownCompounds.length) + 20);
        const cy = Math.round(h / 2);
        const cx = rad ? 245 : 105;
        const compX = rad ? 370 : 230;
        const svgW = rad ? 595 : 460;
        const radLines = rad ? `
          <line x1="115" y1="${cy}" x2="${cx - 30}" y2="${cy}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4,3"/>
          <g data-speak="${escapeHtml((rad.ex || ch).split(/\s+/)[0])}" style="cursor:pointer;">
            <rect x="14" y="${cy - 26}" width="102" height="52" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="65" y="${cy - 4}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--accent)" font-family="var(--font-zh)">${escapeHtml(rad.r.split(" ")[0])}</text>
            <text x="65" y="${cy + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-main)">Bộ ${escapeHtml(rad.hv)}</text>
          </g>
        ` : "";
        const compNodes = shownCompounds.map((w, i) => {
          const y = Math.round(((i + 0.5) / shownCompounds.length) * (h - 20) + 10);
          const midX = Math.round((cx + 30 + compX) / 2);
          return `
            <path d="M ${cx + 30} ${cy} C ${midX} ${cy}, ${midX} ${y}, ${compX} ${y}" fill="none" stroke="var(--primary-border)" stroke-width="2"/>
            <g data-speak="${escapeHtml(w.hanzi)}" style="cursor:pointer;">
              <rect x="${compX}" y="${y - 18}" width="210" height="36" rx="9" fill="var(--bg-surface)" stroke="var(--primary)" stroke-width="1.4"/>
              <text x="${compX + 12}" y="${y + 5}" font-size="15" font-weight="700" fill="var(--text-main)" font-family="var(--font-zh)">${escapeHtml(w.hanzi)}</text>
              <text x="${compX + 198}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="var(--primary)">${escapeHtml(w.pinyin)}</text>
            </g>
          `;
        }).join("");
        return `
          <div class="char-tree-box">
            <div style="font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:4px;">Sơ đồ Bộ thủ &amp; Mạng từ ghép (Bấm vào nút bất kỳ để nghe):</div>
            <svg viewBox="0 0 ${svgW} ${h}" style="width:100%;max-width:${svgW}px;height:auto;display:block;margin:0 auto;">
              ${radLines}
              ${compNodes}
              <g data-speak="${escapeHtml(ch)}" style="cursor:pointer;">
                <circle cx="${cx}" cy="${cy}" r="30" fill="var(--primary)" stroke="var(--border-strong)" stroke-width="2"/>
                <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="28" font-weight="700" fill="#ffffff" font-family="var(--font-zh)">${escapeHtml(ch)}</text>
              </g>
            </svg>
          </div>
        `;
      }

      let strokeAnimState = { rafId: 0, timerId: 0, runId: 0 };

      function getCharStrokeData(ch) {
        const dict = window.HANZI_STROKE_DATA || {};
        return dict[ch] || null;
      }

      function stopStrokeAnim() {
        strokeAnimState.runId += 1;
        if (strokeAnimState.rafId) {
          cancelAnimationFrame(strokeAnimState.rafId);
          strokeAnimState.rafId = 0;
        }
        if (strokeAnimState.timerId) {
          clearTimeout(strokeAnimState.timerId);
          strokeAnimState.timerId = 0;
        }
      }

      function medianPathD(pts) {
        if (!pts || !pts.length) return "";
        return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
      }

      function medianLength(pts) {
        if (!pts || pts.length < 2) return 200;
        let len = 0;
        for (let i = 1; i < pts.length; i++) {
          len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        }
        return Math.max(40, len);
      }

      function pointAtProgress(pts, t) {
        if (!pts || !pts.length) return [512, 450];
        if (pts.length === 1 || t <= 0) return pts[0];
        if (t >= 1) return pts[pts.length - 1];
        const total = medianLength(pts);
        let target = total * t;
        for (let i = 1; i < pts.length; i++) {
          const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          if (target <= seg || i === pts.length - 1) {
            const ratio = seg > 0 ? Math.min(1, Math.max(0, target / seg)) : 0;
            return [
              pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * ratio,
              pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * ratio,
            ];
          }
          target -= seg;
        }
        return pts[pts.length - 1];
      }

      function renderStrokeFrame(hostEl, ch, activeIdx, progress) {
        if (!hostEl) return;
        const d = getCharStrokeData(ch);
        if (!d) {
          hostEl.innerHTML = `<div style="display:grid;place-items:center;height:100%;font-size:12px;color:var(--text-muted);padding:12px;text-align:center;">Chữ này chưa có dữ liệu nét động. Hãy chuyển sang chế độ Tự viết thử.</div>`;
          return;
        }
        const total = d.s.length;
        const idx = Math.max(0, Math.min(total - 1, activeIdx));
        const radSet = new Set(d.r || []);
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const doneCol = isDark ? "#e2e8f0" : "#1e293b";
        const radCol = isDark ? "#fb923c" : "#b45309";
        const activeCol = isDark ? "#2dd4bf" : "#0f766e";
        const ghostCol = isDark ? "#475569" : "#94a3b8";

        const maskId = "hz_m_" + hostEl.id + "_" + idx;
        const mPts = d.m[idx] || [];
        const mD = medianPathD(mPts);
        const mLen = medianLength(mPts) + 80;
        const dashOffset = mLen * (1 - Math.max(0, Math.min(1, progress)));
        const tipPt = pointAtProgress(mPts, progress);

        const donePaths = d.s.slice(0, idx).map((pathD, i) => {
          const fill = radSet.has(i) ? radCol : doneCol;
          return `<path d="${pathD}" fill="${fill}"/>`;
        }).join("");

        const numBadges = d.m.map((pts, i) => {
          if (i > idx || !pts || !pts.length) return "";
          const p0 = pts[0];
          const nx = Math.max(44, Math.min(980, p0[0]));
          const ny = Math.max(54, Math.min(975, 900 - p0[1]));
          const isCur = i === idx;
          return `
            <circle cx="${nx}" cy="${ny}" r="26" fill="${isCur ? "#c2410c" : "rgba(15,118,110,0.85)"}" stroke="#ffffff" stroke-width="5"/>
            <text x="${nx}" y="${ny + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#ffffff" font-family="sans-serif">${i + 1}</text>
          `;
        }).join("");

        hostEl.innerHTML = `
          <svg viewBox="0 0 1024 1024" style="width:100%;height:100%;display:block;" aria-label="Thứ tự nét chữ ${escapeHtml(ch)}">
            <defs>
              <mask id="${maskId}">
                <rect x="-100" y="-250" width="1224" height="1400" fill="#000"/>
                <path d="${mD}" fill="none" stroke="#fff" stroke-width="230" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${mLen}" stroke-dashoffset="${dashOffset}"/>
              </mask>
            </defs>
            <g transform="scale(1, -1) translate(0, -900)">
              ${d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.20"/>`).join("")}
              ${donePaths}
              ${progress > 0 ? `<path d="${d.s[idx]}" fill="${activeCol}" mask="url(#${maskId})"/>` : ""}
              ${progress > 0.02 && progress < 0.99 ? `<circle cx="${tipPt[0]}" cy="${tipPt[1]}" r="34" fill="#ef4444" opacity="0.88"/>` : ""}
            </g>
            ${numBadges}
          </svg>
        `;
      }

      let fcStrokeAnim = { rafId: 0, timerId: 0, runId: 0 };

      function stopFcStrokeAnim() {
        fcStrokeAnim.runId += 1;
        if (fcStrokeAnim.rafId) {
          cancelAnimationFrame(fcStrokeAnim.rafId);
          fcStrokeAnim.rafId = 0;
        }
        if (fcStrokeAnim.timerId) {
          clearTimeout(fcStrokeAnim.timerId);
          fcStrokeAnim.timerId = 0;
        }
        document.querySelectorAll("#flashcardBox .tianzige-box.is-writing").forEach((el) => {
          el.classList.remove("is-writing");
        });
      }

      function renderFcTianziStrokeFrame(boxEl, ch, mode, activeIdx, progress, runId, boxIdx) {
        if (!boxEl) return;
        const d = getCharStrokeData(ch);
        if (!d || !Array.isArray(d.s) || !d.s.length) return;
        boxEl.classList.add("has-stroke-svg");

        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const ghostCol = isDark ? "#475569" : "#94a3b8";
        const doneCol = isDark ? "#e6ddd0" : "#1e293b";
        const radCol = isDark ? "#fb923c" : "#b45309";
        const activeCol = isDark ? "#2dd4bf" : "#0f766e";
        const radSet = new Set(d.r || []);

        const ghostLayer = d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.18"/>`).join("");

        if (mode === "ghost") {
          boxEl.innerHTML = `<svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${ghostLayer}</g></svg>`;
          return;
        }

        if (mode === "done") {
          const fullLayer = d.s.map((p, i) => `<path d="${p}" fill="${radSet.has(i) ? radCol : doneCol}"/>`).join("");
          boxEl.innerHTML = `<svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${ghostLayer}${fullLayer}</g></svg>`;
          return;
        }

        const total = d.s.length;
        const idx = Math.max(0, Math.min(total - 1, activeIdx));
        const maskId = `fc_m_${runId}_${boxIdx}_${idx}`;
        const mPts = (d.m && d.m[idx]) || [];
        const mD = medianPathD(mPts);
        const mLen = medianLength(mPts) + 80;
        const clamped = Math.max(0, Math.min(1, progress));
        const dashOffset = mLen * (1 - clamped);
        const tipPt = pointAtProgress(mPts, clamped);
        const donePaths = d.s.slice(0, idx).map((p, i) => `<path d="${p}" fill="${radSet.has(i) ? radCol : doneCol}"/>`).join("");

        boxEl.innerHTML = `
          <svg class="tianzige-stroke-svg" viewBox="0 0 1024 1024" aria-hidden="true">
            <defs>
              <mask id="${maskId}">
                <rect x="-100" y="-250" width="1224" height="1400" fill="#000"/>
                <path d="${mD}" fill="none" stroke="#fff" stroke-width="230" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${mLen}" stroke-dashoffset="${dashOffset}"/>
              </mask>
            </defs>
            <g transform="scale(1, -1) translate(0, -900)">
              ${ghostLayer}
              ${donePaths}
              ${clamped > 0 ? `<path d="${d.s[idx]}" fill="${activeCol}" mask="url(#${maskId})"/>` : ""}
              ${clamped > 0.02 && clamped < 0.99 ? `<circle cx="${tipPt[0]}" cy="${tipPt[1]}" r="44" fill="#ef4444" opacity="0.92"/>` : ""}
            </g>
          </svg>
        `;
      }

      function estimateFcWordStrokeDurationMs(v) {
        if (!v || !v.hanzi) return 2600;
        const chars = Array.from(String(v.hanzi)).filter((c) => /[\u4e00-\u9fff]/.test(c));
        let totalStrokes = 0;
        chars.forEach((ch) => {
          const d = getCharStrokeData(ch);
          totalStrokes += d && Array.isArray(d.s) ? d.s.length : 5;
        });
        return Math.min(7500, Math.max(3000, totalStrokes * 340 + 950));
      }

      function startFlashcardStrokeAnimation(delayMs = 260) {
        stopFcStrokeAnim();
        const runId = fcStrokeAnim.runId;
        if (state.view !== "lesson" || state.activeTab !== "vocab" || vocabLabState.subMode !== "flashcard" || !vocabLabState.flipped) {
          return;
        }
        if (!window.HANZI_STROKE_DATA) {
          ensureStrokeData().then((ok) => {
            if (ok && fcStrokeAnim.runId === runId && state.view === "lesson" && state.activeTab === "vocab" && vocabLabState.subMode === "flashcard" && vocabLabState.flipped) {
              startFlashcardStrokeAnimation(40);
            }
          });
          return;
        }

        const rawBoxes = Array.from(document.querySelectorAll("#flashcardBox .flashcard-back .tianzige-box[data-inspect-char]"));
        const boxes = rawBoxes.filter((el) => !!getCharStrokeData(el.dataset.inspectChar));
        if (!boxes.length) return;

        boxes.forEach((el, bi) => {
          el.classList.remove("is-writing");
          renderFcTianziStrokeFrame(el, el.dataset.inspectChar, "ghost", 0, 0, runId, bi);
        });

        function animateCharAt(boxPos) {
          if (fcStrokeAnim.runId !== runId || !vocabLabState.flipped || state.activeTab !== "vocab") return;
          if (boxPos >= boxes.length) return;

          const el = boxes[boxPos];
          if (!el || !el.isConnected) return;
          const ch = el.dataset.inspectChar;
          const d = getCharStrokeData(ch);
          if (!d || !Array.isArray(d.s) || !d.s.length) {
            animateCharAt(boxPos + 1);
            return;
          }

          el.classList.add("is-writing");
          const total = d.s.length;

          function animateStroke(sIdx) {
            if (fcStrokeAnim.runId !== runId || !el.isConnected || !vocabLabState.flipped) return;
            const mPts = (d.m && d.m[sIdx]) || [];
            const mLen = medianLength(mPts);
            const dur = Math.max(220, Math.min(440, Math.round(mLen * 0.44)));
            const t0 = performance.now();

            function step(now) {
              if (fcStrokeAnim.runId !== runId || !el.isConnected || !vocabLabState.flipped) return;
              const t = Math.min(1, (now - t0) / dur);
              const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
              renderFcTianziStrokeFrame(el, ch, "draw", sIdx, eased, runId, boxPos);
              if (t < 1) {
                fcStrokeAnim.rafId = requestAnimationFrame(step);
              } else if (sIdx + 1 < total) {
                fcStrokeAnim.timerId = setTimeout(() => animateStroke(sIdx + 1), 85);
              } else {
                renderFcTianziStrokeFrame(el, ch, "done", total - 1, 1, runId, boxPos);
                el.classList.remove("is-writing");
                if (boxPos + 1 < boxes.length) {
                  fcStrokeAnim.timerId = setTimeout(() => animateCharAt(boxPos + 1), 160);
                }
              }
            }
            fcStrokeAnim.rafId = requestAnimationFrame(step);
          }

          animateStroke(0);
        }

        if (delayMs > 0) {
          fcStrokeAnim.timerId = setTimeout(() => animateCharAt(0), delayMs);
        } else {
          animateCharAt(0);
        }
      }

      function buildStrokeStepStripHtml(ch, activeIdx, dataAttrName) {
        const d = getCharStrokeData(ch);
        if (!d) return "";
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const prevCol = isDark ? "#94a3b8" : "#334155";
        const newCol = "#c2410c";
        const ghostCol = isDark ? "#334155" : "#cbd5e1";

        return `
          <div class="char-stroke-strip-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;">
              <strong>Thứ tự từng nét viết “<span class="zh">${escapeHtml(ch)}</span>” (${d.s.length} nét${d.r && d.r.length ? " · màu cam là nét bộ thủ" : ""}):</strong>
              <span style="color:var(--text-muted);font-size:11.5px;">Bấm vào từng ô để xem cách viết nét đó</span>
            </div>
            <div class="char-stroke-strip">
              ${d.s.map((_, step) => {
                const isAct = step === activeIdx;
                return `
                  <button type="button" class="stroke-step-box ${isAct ? "active" : ""}" ${dataAttrName}="${step}" title="Xem nét ${step + 1}">
                    <span class="stroke-step-num">${step + 1}</span>
                    <svg viewBox="0 0 1024 1024" style="width:100%;height:100%;display:block;">
                      <g transform="scale(1, -1) translate(0, -900)">
                        ${d.s.map((p) => `<path d="${p}" fill="${ghostCol}" opacity="0.35"/>`).join("")}
                        ${d.s.slice(0, step).map((p) => `<path d="${p}" fill="${prevCol}"/>`).join("")}
                        <path d="${d.s[step]}" fill="${newCol}"/>
                      </g>
                    </svg>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }

      function playStrokeSequence(hostId, labelId, stripAttr, ch, startIdx, playAll, onFinish) {
        stopStrokeAnim();
        const runId = strokeAnimState.runId;
        const d = getCharStrokeData(ch);
        const hostEl = document.getElementById(hostId);
        const labelEl = labelId ? document.getElementById(labelId) : null;
        if (!d || !hostEl) {
          if (hostEl) renderStrokeFrame(hostEl, ch, 0, 1);
          return;
        }
        const total = d.s.length;
        let idx = Math.max(0, Math.min(total - 1, startIdx));

        function highlightStep(cur) {
          if (labelEl) labelEl.textContent = `Nét ${cur + 1}/${total}`;
          if (stripAttr) {
            document.querySelectorAll(`[${stripAttr}]`).forEach((btn) => {
              btn.classList.toggle("active", Number(btn.getAttribute(stripAttr)) === cur);
            });
          }
        }

        function animateOne(cur) {
          if (strokeAnimState.runId !== runId || !document.getElementById(hostId)) return;
          highlightStep(cur);
          if (hostId === "charStrokeHost") charInspectorState.stepIdx = cur;
          const mLen = medianLength(d.m[cur] || []);
          const dur = Math.max(360, Math.min(760, Math.round(mLen * 0.68)));
          const t0 = performance.now();

          function frame(now) {
            if (strokeAnimState.runId !== runId) return;
            const h = document.getElementById(hostId);
            if (!h) return;
            const t = Math.min(1, (now - t0) / dur);
            // Smooth ease-in-out
            const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            renderStrokeFrame(h, ch, cur, eased);
            if (t < 1) {
              strokeAnimState.rafId = requestAnimationFrame(frame);
            } else if (playAll && cur + 1 < total) {
              strokeAnimState.timerId = setTimeout(() => animateOne(cur + 1), 160);
            } else if (onFinish) {
              strokeAnimState.timerId = setTimeout(() => {
                if (strokeAnimState.runId === runId) onFinish();
              }, 450);
            }
          }
          strokeAnimState.rafId = requestAnimationFrame(frame);
        }

        animateOne(idx);
      }

      function renderCharModalBody() {
        const ch = charInspectorState.char;
        const idxData = getCharIndex();
        const rad = idxData.radicalByChar[ch];
        const compounds = idxData.wordsByChar[ch] || [];
        const singleEntry = idxData.wordExact[ch];
        const pyList = singleEntry
          ? [singleEntry.pinyin]
          : (idxData.pinyinHints[ch] || (rad ? [rad.py] : []));
        const savedSingle = isWordSaved(ch);
        const curLesson = getCurrentLesson();
        const inCurVocabIdx = curLesson ? curLesson.vocab.findIndex((v) => v.hanzi.includes(ch)) : -1;
        const strokeInfo = getCharStrokeData(ch);
        const hasStrokeData = Boolean(strokeInfo && strokeInfo.s && strokeInfo.s.length);
        const isStrokeMode = charInspectorState.mode !== "draw" && hasStrokeData;

        const host = document.getElementById("charModalBody");
        host.innerHTML = `
          <div class="char-top-layout">
            <div style="text-align:center;">
              <div class="char-mini-stage">
                ${isStrokeMode
                  ? `<span class="char-stroke-pill" id="charStrokeLabel">Nét ${(charInspectorState.stepIdx || 0) + 1}/${strokeInfo.s.length}</span>
                     <div id="charStrokeHost" style="position:absolute;inset:0;"></div>`
                  : `${charInspectorState.showGhost ? `<div class="char-mini-ghost">${escapeHtml(ch)}</div>` : ""}
                     <canvas id="charMiniPad" width="380" height="380"></canvas>`}
              </div>
              <div class="toolbar-row" style="justify-content:center;gap:5px;">
                ${isStrokeMode ? `
                  <button type="button" class="btn-pill primary" id="btnCharReplayStroke" style="font-size:12px;padding:5px 10px;">▶ Viết mẫu</button>
                  <button type="button" class="btn-pill" id="btnCharStepStroke" style="font-size:12px;padding:5px 10px;">⏭ Nét tiếp</button>
                  <button type="button" class="btn-pill" id="btnCharToggleMode" style="font-size:12px;padding:5px 10px;">Tự tập tô</button>
                ` : `
                  ${hasStrokeData ? `<button type="button" class="btn-pill primary" id="btnCharToggleMode" style="font-size:12px;padding:5px 10px;">▶ Xem nét viết</button>` : ""}
                  <button type="button" class="btn-pill" id="btnCharMiniClear" style="font-size:12px;padding:5px 10px;">Xóa nét</button>
                  <button type="button" class="btn-pill" id="btnCharMiniGhost" style="font-size:12px;padding:5px 10px;">${charInspectorState.showGhost ? "Ẩn mờ" : "Hiện mờ"}</button>
                `}
              </div>
            </div>

            <div>
              <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;">
                <span class="zh" style="font-size:46px;font-weight:700;line-height:1.1;">${escapeHtml(ch)}</span>
                <div>
                  <div style="font-size:18px;font-weight:800;color:var(--primary);">${escapeHtml(pyList.join(" · ") || "Chưa có phiên âm đơn")}</div>
                  ${singleEntry ? `<div style="font-size:14.5px;font-weight:700;">Nghĩa gốc: ${escapeHtml(singleEntry.vi)} <span class="pos-tag">${escapeHtml(singleEntry.lesson ? `${singleEntry.bookShort} B${singleEntry.lesson}` : (singleEntry.bookShort || "Mở rộng"))}</span></div>` : ""}
                </div>
              </div>

              ${rad ? `
                <div class="ime-hint-bar" style="margin:10px 0;">
                  <span><strong>Là Bộ Thủ #${rad.id} (${escapeHtml(rad.hv)}):</strong> ${rad.s} nét · Nghĩa: <strong>${escapeHtml(rad.vi)}</strong> · VD: <span class="zh">${escapeHtml(rad.ex)}</span></span>
                </div>
              ` : ""}

              <div class="toolbar-row" style="margin-top:10px;">
                <button type="button" class="audio-btn" data-speak="${escapeHtml(ch)}">Nghe phát âm</button>
                <button type="button" class="btn-pill ${savedSingle ? "" : "primary"}" id="btnCharSaveNotebook">
                  ${savedSingle ? "★ Đã lưu Sổ tay" : "☆ Lưu chữ vào Sổ tay"}
                </button>
                ${inCurVocabIdx >= 0 ? `<button type="button" class="btn-pill" id="btnCharJumpWrite" data-vidx="${inCurVocabIdx}">Mở bảng Tập Viết bài này</button>` : ""}
              </div>
              ${(rad || compounds.length > 1) ? buildCharTreeSvg(ch, rad, compounds) : ""}
            </div>
          </div>

          ${hasStrokeData ? buildStrokeStepStripHtml(ch, isStrokeMode ? (charInspectorState.stepIdx || 0) : -1, "data-stroke-step") : ""}

          <div style="border-top:1px solid var(--border);padding-top:12px;">
            <strong style="font-size:14px;">Từ vựng &amp; từ ghép chứa chữ “<span class="zh">${escapeHtml(ch)}</span>” trong từ điển (${compounds.length} từ):</strong>
            <div style="margin-top:8px;max-height:34vh;overflow-y:auto;">
              ${compounds.length
                ? compounds.slice(0, 40).map((w) => {
                    const isSaved = isWordSaved(w.hanzi);
                    const srcLabel = w.lesson ? `${w.bookShort} B${w.lesson}` : (w.bookShort || "HSK 3.0");
                    return `
                      <div class="char-compound-row">
                        <div>
                          <span class="zh" style="font-size:19px;font-weight:700;">${escapeHtml(w.hanzi)}</span>
                          <span style="font-size:13px;color:var(--primary);font-weight:700;margin-left:6px;">${escapeHtml(w.pinyin)}</span>
                          <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(w.vi)}</div>
                        </div>
                        <div class="toolbar-row">
                          ${w.lesson
                            ? `<button type="button" class="btn-pill" data-char-jump-book="${w.bookId}" data-char-jump-lesson="${w.lesson}" style="padding:3px 9px;font-size:11.5px;">${escapeHtml(w.bookShort)} · B${formatLessonDisplayNum(w.bookId, w.lesson)}</button>`
                            : `<span class="pos-tag" style="font-size:11px;">${escapeHtml(srcLabel)}</span>`}
                          <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe phát âm ${escapeHtml(w.hanzi)}">🔊</button>
                          <button type="button" class="star-btn ${isSaved ? "saved" : ""}" data-save-word='${escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi, source: srcLabel }))}' aria-label="Lưu từ ${escapeHtml(w.hanzi)} vào sổ tay">${isSaved ? "★" : "☆"}</button>
                        </div>
                      </div>
                    `;
                  }).join("")
                : '<p style="color:var(--text-muted);font-size:13px;">Chữ này xuất hiện trong hội thoại/ví dụ và chưa nằm trong danh sách từ mới chính thức của 68 bài.</p>'}
            </div>
          </div>
        `;
        if (isStrokeMode) {
          renderStrokeFrame(document.getElementById("charStrokeHost"), ch, charInspectorState.stepIdx || 0, 1);
        } else {
          redrawCharMiniPad();
        }
      }

      function openCharModal(ch) {
        if (!ch || !/[\u4e00-\u9fff]/.test(ch)) return;
        touchStudyDay();
        stopStrokeAnim();
        charInspectorState.char = ch;
        const needLazy = !window.HANZI_STROKE_DATA || !window.EXTENDED_DICT || !window.PINYIN_REF || BOOK_ORDER.some((id) => !curriculum[id]);
        charInspectorState.mode = getCharStrokeData(ch) ? "stroke" : "draw";
        charInspectorState.stepIdx = 0;
        charInspectorState.strokes = [];
        renderCharModalBody();
        document.getElementById("charModal").classList.remove("hidden");
        if (charInspectorState.mode === "stroke") {
          playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", ch, 0, true);
        }
        if (needLazy) {
          const hadStrokes = !!getCharStrokeData(ch);
          Promise.all([ensureStrokeData(), ensureExtendedDict(), ensureReferenceData(), ensureAllBooksLoaded()]).then(() => {
            const modal = document.getElementById("charModal");
            if (!modal || modal.classList.contains("hidden") || charInspectorState.char !== ch) return;
            if (!hadStrokes && getCharStrokeData(ch) && !charInspectorState.strokes.length) {
              charInspectorState.mode = "stroke";
              charInspectorState.stepIdx = 0;
            }
            renderCharModalBody();
            if (charInspectorState.mode === "stroke" && !hadStrokes) {
              playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", ch, 0, true);
            }
          });
        }
      }

      /* Package 3: Multi-template Print Studio A4 */
      function buildGridSvgDataUri(gridType, colorHex) {
        const stroke = colorHex || "#16a34a";
        let lines = "";
        if (gridType === "tian") {
          lines = `<line x1="50" y1="0" x2="50" y2="100" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="50" x2="100" y2="50" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/>`;
        } else if (gridType === "mi") {
          lines = `<line x1="50" y1="0" x2="50" y2="100" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="50" x2="100" y2="50" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.55"/><line x1="0" y1="0" x2="100" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.4"/><line x1="100" y1="0" x2="0" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.4"/>`;
        } else if (gridType === "hui") {
          lines = `<rect x="24" y="24" width="52" height="52" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.55"/>`;
        } else if (gridType === "jiu") {
          lines = `<line x1="33.3" y1="0" x2="33.3" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="66.6" y1="0" x2="66.6" y2="100" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="0" y1="33.3" x2="100" y2="33.3" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/><line x1="0" y1="66.6" x2="100" y2="66.6" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.5"/>`;
        }
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${lines}</svg>`;
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      }

      function getPrintStudioWords() {
        if (printStudioState.source === "notebook") {
          return getAllNotebookWords();
        }
        if (printStudioState.source === "custom") {
          const idxData = getCharIndex();
          const lines = String(printStudioState.customText || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          const list = [];
          lines.forEach((line) => {
            if (line.includes("|")) {
              const parts = line.split("|").map((p) => p.trim());
              if (parts[0]) list.push({ hanzi: parts[0], pinyin: parts[1] || "", vi: parts[2] || "" });
            } else {
              const match = idxData.wordExact[line];
              list.push(match || { hanzi: line, pinyin: "", vi: "" });
            }
          });
          return list;
        }
        const l = getCurrentLesson();
        return (l ? l.vocab : []).map((v) => ({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi }));
      }

      function buildPrintWorksheetHtml() {
        const list = getPrintStudioWords();
        const b = getCurrentBook(), l = getCurrentLesson();
        const svgBg = buildGridSvgDataUri(printStudioState.gridType, printStudioState.gridColor);
        const boxStyle = `border-color:${printStudioState.gridColor};background-image:url('${svgBg}');`;
        const cols = Number(printStudioState.cols) || 10;
        const fadedCols = Number(printStudioState.fadedCols) || 4;
        const opacity = (Number(printStudioState.opacityPct) || 28) / 100;
        const srcLabel = printStudioState.source === "notebook"
          ? "Sổ tay cá nhân"
          : printStudioState.source === "custom"
          ? "Danh sách tự nhập"
          : `${b.shortName} · Bài ${formatLessonDisplayNum(b.id, l.lesson)}: ${l.viTitle}`;

        const headerHtml = printStudioState.showHeader ? `
          <div class="ps-header">
            <div>
              <strong style="font-size:16px;">Tiếng Trung Dễ Hiểu · Phiếu Luyện Chữ &amp; Từ Vựng HSK 3.0</strong>
              <div style="font-size:11.5px;color:#4b5563;">Nguồn: ${escapeHtml(srcLabel)} (${list.length} mục)</div>
            </div>
            <div style="font-size:11.5px;color:#374151;">Họ tên: ______________________ &nbsp; Ngày: ____/____/202__</div>
          </div>
        ` : "";

        if (!list.length) {
          const emptyMsg = printStudioState.source === "notebook"
            ? "Sổ tay cá nhân hiện đang trống. Hãy bấm dấu ☆ ở thẻ từ vựng hoặc tự thêm từ vào Sổ tay trước nhé!"
            : "Chưa có từ vựng nào trong nguồn đã chọn.";
          return `<div class="ps-page">${headerHtml}<p style="color:#6b7280;text-align:center;padding:24px;">${emptyMsg}</p></div>`;
        }

        if (printStudioState.template === "vocab_check") {
          return `
            <div class="ps-page">
              ${headerHtml}
              <table class="ps-quiz-table">
                <thead>
                  <tr>
                    <th style="width:36px;">STT</th>
                    <th style="width:24%;">Chữ Hán (汉字)</th>
                    <th style="width:24%;">Tự điền Pinyin</th>
                    <th style="width:30%;">Tự điền Nghĩa Tiếng Việt</th>
                    <th>Kiểm tra</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map((w, i) => `
                    <tr>
                      <td>${i + 1}</td>
                      <td style="font-family:var(--font-zh);font-size:18px;font-weight:700;">${escapeHtml(w.hanzi)}</td>
                      <td style="color:#9ca3af;font-size:11px;">${printStudioState.showPinyin ? escapeHtml(w.pinyin) : "____________________"}</td>
                      <td style="color:#9ca3af;font-size:11px;">${printStudioState.showVi ? escapeHtml(w.vi) : "________________________"}</td>
                      <td>☐ Đạt</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `;
        }

        const rowsHtml = list.map((w) => {
          const chars = Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
          const displayChars = chars.length ? chars : Array.from(w.hanzi);
          if (printStudioState.template === "pinyin_write") {
            const boxCount = Math.max(displayChars.length, Math.min(cols, Math.max(6, displayChars.length * 2)));
            return `
              <div class="ps-row">
                <div class="ps-word-meta">
                  ${printStudioState.showPinyin && w.pinyin ? `<strong style="font-size:13.5px;color:#0f766e;">${escapeHtml(w.pinyin)}</strong>` : ""}
                  ${printStudioState.showVi && w.vi ? `<span style="font-size:12px;color:#374151;">— ${escapeHtml(w.vi)}</span>` : ""}
                </div>
                <div class="ps-grid-line">
                  ${Array.from({ length: boxCount }).map(() => `<div class="ps-box" style="${boxStyle}"></div>`).join("")}
                </div>
              </div>
            `;
          }

          // Default: "trace" (chữ mẫu + ô tô mờ + ô trống)
          const charLines = displayChars.map((ch) => {
            const cells = Array.from({ length: cols }).map((_, ci) => {
              if (ci === 0) {
                return `<div class="ps-box ps-char-solid" style="${boxStyle}"><span>${escapeHtml(ch)}</span></div>`;
              }
              if (ci <= fadedCols) {
                if (printStudioState.traceStyle === "hollow") {
                  return `<div class="ps-box" style="${boxStyle}"><span class="ps-char-hollow">${escapeHtml(ch)}</span></div>`;
                }
                return `<div class="ps-box" style="${boxStyle}"><span class="ps-char-faded" style="opacity:${opacity};">${escapeHtml(ch)}</span></div>`;
              }
              return `<div class="ps-box" style="${boxStyle}"></div>`;
            }).join("");
            return `<div class="ps-grid-line" style="margin-bottom:3px;">${cells}</div>`;
          }).join("");

          return `
            <div class="ps-row">
              <div class="ps-word-meta">
                <strong style="font-family:var(--font-zh);font-size:17px;">${escapeHtml(w.hanzi)}</strong>
                ${printStudioState.showPinyin && w.pinyin ? `<span style="font-size:12.5px;color:#0f766e;font-weight:700;">${escapeHtml(w.pinyin)}</span>` : ""}
                ${printStudioState.showVi && w.vi ? `<span style="font-size:12px;color:#4b5563;">· ${escapeHtml(w.vi)}</span>` : ""}
              </div>
              ${charLines}
            </div>
          `;
        }).join("");

        return `<div class="ps-page">${headerHtml}${rowsHtml}</div>`;
      }

      function renderPrintStudioModal() {
        const host = document.getElementById("printStudioBody");
        if (!host) return;
        const gridTypes = [
          ["tian", "Điền tự (田)"],
          ["mi", "Mễ tự (米)"],
          ["square", "Ô vuông (口)"],
          ["hui", "Hồi cung (回)"],
          ["jiu", "Cửu cung (井)"],
        ];
        const gridColors = [
          ["#16a34a", "Xanh lá"],
          ["#dc2626", "Đỏ chu sa"],
          ["#2563eb", "Xanh dương"],
          ["#9ca3af", "Xám tiết kiệm mực"],
        ];

        host.innerHTML = `
          <div class="print-studio-grid">
            <div class="print-controls">
              <div>
                <span class="print-ctrl-label">1. Nguồn từ vựng</span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill ${printStudioState.source === "lesson" ? "primary" : ""}" data-ps-prop="source" data-ps-val="lesson">Bài đang học</button>
                  <button type="button" class="btn-pill ${printStudioState.source === "notebook" ? "primary" : ""}" data-ps-prop="source" data-ps-val="notebook">Sổ tay</button>
                  <button type="button" class="btn-pill ${printStudioState.source === "custom" ? "primary" : ""}" data-ps-prop="source" data-ps-val="custom">Tự nhập</button>
                </div>
                ${printStudioState.source === "custom" ? `
                  <textarea class="text-area" id="psCustomTextarea" style="margin-top:8px;min-height:86px;font-size:12.5px;" placeholder="Mỗi dòng 1 từ, có thể ghi: chữ Hán | pinyin | nghĩa">${escapeHtml(printStudioState.customText)}</textarea>
                ` : ""}
              </div>

              <div>
                <span class="print-ctrl-label">2. Mẫu phiếu A4</span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill ${printStudioState.template === "trace" ? "primary" : ""}" data-ps-prop="template" data-ps-val="trace">Tô mờ tập viết</button>
                  <button type="button" class="btn-pill ${printStudioState.template === "pinyin_write" ? "primary" : ""}" data-ps-prop="template" data-ps-val="pinyin_write">Nhìn Pinyin viết Hán</button>
                  <button type="button" class="btn-pill ${printStudioState.template === "vocab_check" ? "primary" : ""}" data-ps-prop="template" data-ps-val="vocab_check">Bảng tự kiểm tra</button>
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">3. Kiểu ô lưới</span>
                <div class="toolbar-row">
                  ${gridTypes.map(([v, lbl]) => `<button type="button" class="btn-pill ${printStudioState.gridType === v ? "primary" : ""}" data-ps-prop="gridType" data-ps-val="${v}">${lbl}</button>`).join("")}
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">4. Màu ô lưới</span>
                <div class="toolbar-row">
                  ${gridColors.map(([v, lbl]) => `<button type="button" class="btn-pill ${printStudioState.gridColor === v ? "primary" : ""}" data-ps-prop="gridColor" data-ps-val="${v}">${lbl}</button>`).join("")}
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">5. Kiểu chữ tô &amp; Số ô</span>
                <div class="toolbar-row" style="margin-bottom:6px;">
                  <button type="button" class="btn-pill ${printStudioState.traceStyle === "faded" ? "primary" : ""}" data-ps-prop="traceStyle" data-ps-val="faded">Tô mờ (${printStudioState.opacityPct}%)</button>
                  <button type="button" class="btn-pill ${printStudioState.traceStyle === "hollow" ? "primary" : ""}" data-ps-prop="traceStyle" data-ps-val="hollow">Chữ rỗng viền</button>
                </div>
                <div style="display:flex;gap:8px;align-items:center;font-size:12px;">
                  <label>Số ô/dòng: <select id="psColsSel" style="padding:3px 6px;border-radius:6px;">
                    ${[8, 10, 12].map((n) => `<option value="${n}" ${Number(printStudioState.cols) === n ? "selected" : ""}>${n}</option>`).join("")}
                  </select></label>
                  <label>Ô tô mờ: <select id="psFadedSel" style="padding:3px 6px;border-radius:6px;">
                    ${[0, 3, 4, 6, 9].map((n) => `<option value="${n}" ${Number(printStudioState.fadedCols) === n ? "selected" : ""}>${n}</option>`).join("")}
                  </select></label>
                </div>
              </div>

              <div>
                <span class="print-ctrl-label">6. Hiển thị thêm</span>
                <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px;">
                  <label><input type="checkbox" data-ps-chk="showHeader" ${printStudioState.showHeader ? "checked" : ""}/> Tiêu đề + Họ tên / Ngày</label>
                  <label><input type="checkbox" data-ps-chk="showPinyin" ${printStudioState.showPinyin ? "checked" : ""}/> Hiện Pinyin</label>
                  <label><input type="checkbox" data-ps-chk="showVi" ${printStudioState.showVi ? "checked" : ""}/> Hiện Nghĩa tiếng Việt</label>
                </div>
              </div>
            </div>

            <div class="print-preview-frame">
              <div style="font-size:12px;color:#374151;font-weight:700;margin-bottom:8px;">Xem trước khổ giấy A4:</div>
              <div class="print-preview-sheet" id="printPreviewHost">${buildPrintWorksheetHtml()}</div>
            </div>
          </div>
        `;
      }

      function openPrintStudio(defaultSource) {
        if (defaultSource) printStudioState.source = defaultSource;
        renderPrintStudioModal();
        document.getElementById("printStudioModal").classList.remove("hidden");
      }

      function executePrintA4() {
        document.getElementById("printSheet").innerHTML = buildPrintWorksheetHtml();
        window.print();
      }

      function printNotebookA4() {
        const nb = getAllNotebookWords();
        openPrintStudio(nb.length ? "notebook" : "lesson");
      }

      /* Settings Modal Renderer */
      function renderSettingsModal() {
        const host = document.getElementById("settingsModalBody");
        if (!host) return;
        const scales = [100, 110, 120, 130];
        const rates = [
          [0.65, "0.65x Chậm"],
          [0.85, "0.85x Vừa"],
          [1.0, "1.0x Chuẩn"],
          [1.25, "1.25x Nhanh"],
        ];
        host.innerHTML = `
          <div class="settings-group">
            <span class="settings-label">Ngôn ngữ hiển thị giao diện (UI Language)</span>
            <div class="toolbar-row">
              ${UI_LANG_OPTIONS.map((opt) => `
                <button type="button" class="btn-pill ${state.uiLang === opt.id ? "primary" : ""}" data-set-lang="${opt.id}">${opt.label}</button>
              `).join("")}
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:6px;">Chỉ đổi ngôn ngữ của nút và nhãn, bài học vẫn song ngữ Trung–Việt.</div>
          </div>

          <div class="settings-group">
            <span class="settings-label">Font chữ Giao diện (UI Typography)</span>
            <div class="font-choice-grid">
              ${FONT_VI_OPTIONS.map((f) => `
                <button type="button" class="font-choice-card ${state.fontVi === f.id ? "active" : ""}" data-set-fontvi="${f.id}">
                  <div style="font-size:13px;font-weight:800;color:var(--primary);">${escapeHtml(f.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(f.desc)}</div>
                  <div style="font-family:${escapeHtml(f.css)};font-size:14.5px;font-weight:600;">Aa Bb Tiếng Việt 123</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="settings-group">
            <span class="settings-label">🈷️ Font chữ Chữ Hán (Hanzi Font Style)</span>
            <div class="font-choice-grid">
              ${FONT_ZH_OPTIONS.map((f) => `
                <button type="button" class="font-choice-card ${state.fontZh === f.id ? "active" : ""}" data-set-fontzh="${f.id}">
                  <div style="font-size:13px;font-weight:800;color:var(--primary);">${escapeHtml(f.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(f.desc)}</div>
                  <div style="font-family:${escapeHtml(f.css)};font-size:22px;font-weight:600;">汉字书写 好学</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="settings-group" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
            <div>
              <span class="settings-label">Phong cách thẩm mỹ (Dual Skin)</span>
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${(state.uiStyle !== "sketch" && state.uiStyle !== "clean") ? "primary" : ""}" data-set-style="neo">Neo (Nổi khối)</button>
                <button type="button" class="btn-pill ${(state.uiStyle === "sketch" || state.uiStyle === "clean") ? "primary" : ""}" data-set-style="sketch">Vẽ tay (Sketch)</button>
              </div>
            </div>
            <div>
              <span class="settings-label">Cỡ chữ hiển thị</span>
              <div class="toolbar-row">
                ${scales.map((s) => `<button type="button" class="btn-pill ${Number(state.fontScale) === s ? "primary" : ""}" data-set-scale="${s}">${s}%</button>`).join("")}
              </div>
            </div>
            <div>
              <span class="settings-label">Giao diện Sáng / Tối</span>
              <div class="toolbar-row">
                <button type="button" class="btn-pill ${state.theme === "light" ? "primary" : ""}" data-set-theme="light">Sáng</button>
                <button type="button" class="btn-pill ${state.theme === "dark" ? "primary" : ""}" data-set-theme="dark">Tối</button>
              </div>
            </div>
            <div>
              <span class="settings-label">Tốc độ đọc &amp; Âm thanh Game</span>
              <div class="toolbar-row" style="margin-bottom:6px;">
                ${rates.map(([r, lbl]) => `<button type="button" class="btn-pill ${Number(state.speechRate) === r ? "primary" : ""}" data-set-rate="${r}">${lbl}</button>`).join("")}
              </div>
              <button type="button" class="btn-pill ${state.sfx !== false ? "primary" : ""}" data-set-sfx="toggle">${state.sfx !== false ? "Âm thanh Đúng/Sai: Bật" : "Âm thanh Đúng/Sai: Tắt"}</button>
            </div>
          </div>
        `;
      }

      /* Progress Dashboard & 16-Week Heatmap Modal */
      function getScholarRank(xp) {
        if (xp >= 1500) return { title: "Trạng Nguyên", level: "Cấp 5", minXp: 1500, nextXp: null };
        if (xp >= 700) return { title: "Tiến Sĩ", level: "Cấp 4", minXp: 700, nextXp: 1500 };
        if (xp >= 300) return { title: "Cử Nhân", level: "Cấp 3", minXp: 300, nextXp: 700 };
        if (xp >= 100) return { title: "Tú Tài", level: "Cấp 2", minXp: 100, nextXp: 300 };
        return { title: "Nhập môn", level: "Cấp 1", minXp: 0, nextXp: 100 };
      }

      function renderRoadmapModal() {
        const host = document.getElementById("roadmapModalBody");
        if (!host) return;
        const checks = state.onboardingChecks || {};

        const dailySteps = [
          {
            num: "Bước 1",
            time: "5–10 phút",
            title: "Phát âm",
            desc: "Mới học thì nghe thử 4 thanh trong bảng Pinyin.",
            action: "tools",
            btnLabel: "Mở bảng Pinyin",
          },
          {
            num: "Bước 2",
            time: "10 phút",
            title: "Bài khóa",
            desc: "Nghe cả đoạn, đọc theo. Bấm chữ để xem cách viết.",
            action: "study",
            btnLabel: "Vào bài khóa",
          },
          {
            num: "Bước 3",
            time: "10–15 phút",
            title: "Từ vựng",
            desc: "Lật thẻ, ghép cặp, rồi tập viết chữ.",
            action: "vocab",
            btnLabel: "Học từ vựng",
          },
          {
            num: "Bước 4",
            time: "10 phút",
            title: "Bài tập",
            desc: "Làm mục 1 đến 4 trước, quen rồi làm 5 đến 7.",
            action: "workbook",
            btnLabel: "Làm bài tập",
          },
          {
            num: "Bước 5",
            time: "5–10 phút",
            title: "Kỹ năng",
            desc: "Nghe chép câu dài, xong thì đóng dấu bài.",
            action: "skills",
            btnLabel: "Luyện kỹ năng",
          },
        ];

        const onboardItems = [
          { id: "c1", text: "Nghe thử 4 thanh điệu trong bảng Pinyin" },
          { id: "c2", text: "Bấm một chữ Hán để xem cách viết" },
          { id: "c3", text: "Lật 5 thẻ từ vựng" },
          { id: "c4", text: "Làm thử một bài tập điền từ" },
          { id: "c5", text: "Học xong bài 01 và đóng dấu" },
        ];
        const chkDone = onboardItems.filter((x) => !!checks[x.id]).length;

        const stageDetails = {
          hsk1: {
            pace: "Khoảng 3–4 tuần",
            goal: "Chào hỏi, gia đình, thời gian, mua sắm.",
          },
          hsk2: {
            pace: "Khoảng 4–5 tuần",
            goal: "Sinh hoạt, thời tiết, đi khám, gọi món.",
          },
          hsk3: {
            pace: "Khoảng 5–6 tuần",
            goal: "Câu 把/被, bổ ngữ, đoạn văn dài.",
          },
          hsk4a: {
            pace: "Khoảng 4–5 tuần",
            goal: "Nêu quan điểm, liên từ văn viết. Bài 1 đến 10.",
          },
          hsk4b: {
            pace: "Khoảng 4–5 tuần",
            goal: "Câu bị động, nói ngắn, viết đoạn 80 chữ. Bài 11 đến 20.",
          },
        };

        host.innerHTML = `
          <div style="margin-bottom:16px;padding:12px 14px;border-radius:10px;background:var(--primary-soft);border:2px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="color:var(--ink-900);font-size:15px;">Mỗi bài 5 bước, 30 đến 45 phút một ngày.</strong>
            </div>
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">Mỗi bài học thế nào</strong>
          <div class="guide-steps-grid">
            ${dailySteps.map((s) => `
              <div class="guide-step-card">
                <div class="guide-step-head">
                  <span class="guide-step-num">${s.num}</span>
                  <span style="font-size:11.5px;color:var(--text-muted);font-weight:700;">${s.time}</span>
                </div>
                <strong style="font-size:14px;">${escapeHtml(s.title)}</strong>
                <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;flex:1;">${escapeHtml(s.desc)}</div>
                <button type="button" class="btn-pill primary" data-roadmap-action="${s.action}" style="align-self:flex-start;font-size:12px;padding:5px 11px;">${s.btnLabel}</button>
              </div>
            `).join("")}
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">Làm quen ${chkDone}/${onboardItems.length}</strong>
          <div class="guide-checklist">
            ${onboardItems.map((it) => {
              const ok = !!checks[it.id];
              return `
                <label class="guide-check-item ${ok ? "checked" : ""}">
                  <input type="checkbox" data-onboard-chk="${it.id}" ${ok ? "checked" : ""} style="margin-top:3px;accent-color:var(--primary);" />
                  <span>${escapeHtml(it.text)}</span>
                </label>
              `;
            }).join("")}
          </div>

          <strong style="display:block;font-size:15px;margin-bottom:8px;">5 quyển, ${TOTAL_LESSONS} bài</strong>
          <div class="stage-roadmap-list">
            ${BOOK_ORDER.map((bId, idx) => {
              const b = BOOK_META[bId] || curriculum[bId];
              if (!b) return "";
              const info = stageDetails[bId] || { pace: "", goal: b.subtitle || "" };
              const doneLessons = countCompletedForBook(bId);
              const pct = Math.round((doneLessons / b.totalLessons) * 100);
              return `
                <div class="stage-roadmap-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="color:var(--ink-900);">${escapeHtml(b.shortName)}</strong>
                    <span class="drill-idx">${doneLessons}/${b.totalLessons} bài</span>
                  </div>
                  <div style="font-size:12px;font-weight:600;color:var(--ink-500-aa);">${escapeHtml(info.pace)}</div>
                  <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;flex:1;">${escapeHtml(info.goal)}</div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <button type="button" class="btn-pill ${state.bookId === bId ? "primary" : ""}" data-roadmap-book="${bId}" style="margin-top:4px;">${doneLessons > 0 ? "Học tiếp" : "Bắt đầu"}</button>
                </div>
              `;
            }).join("")}
          </div>
        `;
      }

      function renderProgressModal() {
        const host = document.getElementById("progressModalBody");
        if (!host) return;
        touchStudyDay(true);
        const xp = Number(state.xp) || 0;
        const rank = getScholarRank(xp);
        const totalMastered = Object.keys(state.masteredWords || {}).length;
        const totalLessonsDone = Object.keys(state.completed || {}).length;
        const daily = state.dailyXp || {};
        const studyDays = state.studyDays || {};
        const todayKey = getLocalDateKey();
        const todayXp = daily[todayKey] || 0;
        const dailyGoal = Number(state.dailyGoalXp) || 30;
        const goalPct = Math.min(100, Math.round((todayXp / dailyGoal) * 100));
        const rankSpan = rank.nextXp ? (rank.nextXp - rank.minXp) : 1;
        const rankPct = rank.nextXp ? Math.min(100, Math.max(4, Math.round(((xp - rank.minXp) / rankSpan) * 100))) : 100;

        const needBookStats = BOOK_ORDER.some((id) => !curriculum[id]);
        if (needBookStats) {
          ensureAllBooksLoaded().then(() => {
            const m = document.getElementById("progressModal");
            if (m && !m.classList.contains("hidden")) renderProgressModal();
          });
        }
        const bookCardsHtml = BOOK_ORDER.map((bId) => {
          const meta = BOOK_META[bId] || curriculum[bId];
          if (!meta) return "";
          const b = curriculum[bId];
          const doneLessons = countCompletedForBook(bId);
          const pct = Math.round((doneLessons / meta.totalLessons) * 100);
          let bookWords = 0, bookMastered = 0;
          if (b && b.lessons) {
            b.lessons.forEach((l) => (l.vocab || []).forEach((v) => {
              bookWords++;
              if (state.masteredWords && state.masteredWords[v.hanzi]) bookMastered++;
            }));
          }
          return `
            <div class="roadmap-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${escapeHtml(meta.shortName)}</strong>
                <span class="drill-idx">${doneLessons}/${meta.totalLessons} bài</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(meta.badge)}</div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div style="font-size:12px;color:var(--text-muted);">Từ đã thuộc: <strong>${b ? bookMastered : "—"}</strong>${b ? `/${bookWords}` : ""}</div>
              <button type="button" class="btn-pill primary" data-prog-jump="${bId}" style="margin-top:auto;">Vào học ${ico("arrowRight")}</button>
            </div>
          `;
        }).join("");

        // Build 7-day rolling streak strip ending today (local calendar days)
        const viDays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
        const weekStripHtml = [];
        for (let offset = 6; offset >= 0; offset--) {
          const key = shiftLocalDateKey(todayKey, -offset);
          const dParts = key.split("-").map(Number);
          const dObj = new Date(dParts[0], dParts[1] - 1, dParts[2]);
          const dayLbl = offset === 0 ? "Nay" : viDays[dObj.getDay()];
          const pts = daily[key] || 0;
          const active = pts > 0 || !!studyDays[key];
          weekStripHtml.push(`
            <div class="week-day-pill ${active ? "active" : ""} ${offset === 0 ? "is-today" : ""}" title="${key}${pts ? `: ${pts} XP` : ""}">
              <span class="week-day-lbl">${dayLbl}</span>
              <span class="week-day-dot">${active ? ico("check") : ""}</span>
              <span class="week-day-xp">${pts > 0 ? `${pts}xp` : active ? "Có học" : "—"}</span>
            </div>
          `);
        }

        // Build 16-week (112-day) local calendar heatmap ending today — aligned cleanly without overflow
        const cellsHtml = [];
        for (let offset = 111; offset >= 0; offset--) {
          const iso = shiftLocalDateKey(todayKey, -offset);
          const pts = daily[iso] || 0;
          const studied = !!studyDays[iso];
          const lvl = pts >= 40 ? "hm-l3" : pts >= 15 ? "hm-l2" : (pts > 0 || studied) ? "hm-l1" : "";
          const todayCls = offset === 0 ? "is-today" : "";
          cellsHtml.push(`<div class="hm-cell ${lvl} ${todayCls}" title="${iso}: ${pts} XP${studied && !pts ? " (đã truy cập)" : ""}"></div>`);
        }

        host.innerHTML = `
          <div class="rank-banner">
            <div style="flex:1;min-width:220px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                <span class="pos-tag" style="background:var(--primary-soft);color:var(--primary);">${rank.level}</span>
                <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">Danh hiệu</span>
              </div>
              <div style="font-size:23px;font-weight:800;letter-spacing:-0.02em;">${rank.title}</div>
              <div style="font-size:12.5px;color:var(--text-muted);margin:3px 0 8px;">
                ${rank.nextXp ? `Còn <strong>${rank.nextXp - xp} XP</strong> để lên cấp tiếp theo` : "Đã đạt danh hiệu cao nhất"}
              </div>
              <div class="progress-track" style="height:6px;max-width:260px;"><div class="progress-fill" style="width:${rankPct}%"></div></div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px;">Mục tiêu hôm nay: <strong>${todayXp}/${dailyGoal} XP</strong> (${goalPct}%)</div>
            </div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;text-align:center;">
              <div>
                <div style="font-size:22px;font-weight:800;color:var(--accent);display:flex;align-items:center;justify-content:center;gap:4px;">${ico("flame", "flame-ico")} ${state.streak}</div>
                <div style="font-size:11.5px;color:var(--text-muted);">Chuỗi ngày</div>
                <div style="font-size:11px;color:var(--text-soft);">Kỷ lục: ${state.longestStreak || state.streak}</div>
              </div>
              <div><div style="font-size:22px;font-weight:800;color:var(--primary);">${xp}</div><div style="font-size:11.5px;color:var(--text-muted);">Tổng XP</div></div>
              <div><div style="font-size:22px;font-weight:800;color:var(--success);">${totalMastered}</div><div style="font-size:11.5px;color:var(--text-muted);">Từ đã thuộc</div></div>
              <div><div style="font-size:22px;font-weight:800;">${totalLessonsDone}/${TOTAL_LESSONS}</div><div style="font-size:11.5px;color:var(--text-muted);">Bài đã học</div></div>
            </div>
          </div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">7 ngày gần nhất</strong>
          <div class="week-strip">${weekStripHtml.join("")}</div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">Lộ trình ${BOOK_ORDER.length} tập HSK 3.0</strong>
          <div class="roadmap-grid">${bookCardsHtml}</div>

          <strong style="display:block;font-size:13.5px;margin-bottom:8px;">Nhật ký học tập 16 tuần gần nhất</strong>
          <div class="heatmap-wrap">
            <div class="heatmap-grid">${cellsHtml.join("")}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:11.5px;color:var(--text-muted);margin-top:8px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span>Ít</span>
                <span class="hm-cell"></span>
                <span class="hm-cell hm-l1"></span>
                <span class="hm-cell hm-l2"></span>
                <span class="hm-cell hm-l3"></span>
                <span>Nhiều XP</span>
              </div>
              <span>Ô viền cam là hôm nay (${todayKey})</span>
            </div>
          </div>
        `;
      }

      /* Supabase Account Auth & Cloud Progress Sync */
      const SUPABASE_URL = "https://vndtcgglkemxfhdinnzj.supabase.co";
      const SUPABASE_KEY = "sb_publishable_SLi36YrVs1ApGwyidVPiCg_is875MMt";
      const AUTH_STORE_KEY = "hoangu_auth_v1";

      const authUiState = {
        mode: "login", // "login" | "signup"
        busy: false,
        msg: null, // { type: "ok" | "bad" | "info", text }
        lastSyncAt: "",
        syncStatus: "", // "" | "syncing" | "ok" | "error"
      };
      let authSession = loadAuthSession();
      let _cloudSyncTimer = null;

      function loadAuthSession() {
        try {
          const raw = localStorage.getItem(AUTH_STORE_KEY);
          if (!raw) return null;
          const obj = JSON.parse(raw);
          return obj && obj.access_token && obj.user ? obj : null;
        } catch (e) {
          return null;
        }
      }

      function saveAuthSession(sess) {
        authSession = sess;
        try {
          if (sess) localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(sess));
          else localStorage.removeItem(AUTH_STORE_KEY);
        } catch (e) {}
      }

      function clearAuthSession() {
        saveAuthSession(null);
        authUiState.lastSyncAt = "";
        authUiState.syncStatus = "";
        updateAuthButton();
      }

      function getAuthDisplayName() {
        if (!authSession || !authSession.user) return "";
        const u = authSession.user;
        const metaName = u.user_metadata && u.user_metadata.display_name;
        if (metaName && String(metaName).trim()) return String(metaName).trim();
        if (u.email) return String(u.email).split("@")[0];
        return "Học viên";
      }

      function updateAuthButton() {
        const btn = document.getElementById("btnOpenAuth");
        if (!btn) return;
        if (authSession && authSession.user) {
          const name = getAuthDisplayName();
          btn.innerHTML = `<span class="auth-dot"></span><span class="auth-name">${escapeHtml(name)}</span>`;
          btn.title = `Đã đăng nhập: ${authSession.user.email || name} (Bấm để đồng bộ / đăng xuất)`;
        } else {
          const label = (I18N[state.uiLang] && I18N[state.uiLang].navLogin) || "Đăng nhập";
          btn.innerHTML = `${ico("user")} <span>${escapeHtml(label)}</span>`;
          btn.title = "Đăng nhập để lưu & đồng bộ tiến trình giữa các thiết bị";
        }
      }

      function translateAuthError(rawMsg) {
        const m = String(rawMsg || "").toLowerCase();
        if (!m) return "Không thể kết nối máy chủ xác thực. Vui lòng thử lại.";
        if (m.includes("invalid login credentials")) return "Email hoặc mật khẩu chưa chính xác.";
        if (m.includes("email not confirmed")) return "Tài khoản chưa xác nhận email. Vui lòng mở hộp thư đến (hoặc Spam) bấm vào link xác nhận.";
        if (m.includes("user already registered") || m.includes("already been registered")) return "Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.";
        if (m.includes("password should be at least")) return "Mật khẩu cần tối thiểu 6 ký tự.";
        if (m.includes("invalid email") || m.includes("unable to validate email")) return "Địa chỉ email không hợp lệ.";
        if (m.includes("rate limit") || m.includes("too many requests")) return "Thao tác quá nhanh, vui lòng đợi một lát rồi thử lại.";
        if (m.includes("failed to fetch") || m.includes("networkerror")) return "Không có kết nối Internet để đồng bộ đám mây.";
        return String(rawMsg);
      }

      async function parseSupabaseError(res, fallback) {
        try {
          const data = await res.json();
          return data.msg || data.error_description || data.message || data.error || fallback;
        } catch (e) {
          return fallback;
        }
      }

      async function ensureValidAccessToken() {
        if (!authSession || !authSession.access_token) return null;
        const nowSec = Math.floor(Date.now() / 1000);
        if (!authSession.expires_at || nowSec < authSession.expires_at - 60) {
          return authSession.access_token;
        }
        if (!authSession.refresh_token) return authSession.access_token;
        try {
          const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
            method: "POST",
            headers: {
              "apikey": SUPABASE_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ refresh_token: authSession.refresh_token }),
          });
          if (!res.ok) {
            if (res.status === 400 || res.status === 401) clearAuthSession();
            return null;
          }
          const data = await res.json();
          if (data && data.access_token) {
            const nextSess = {
              access_token: data.access_token,
              refresh_token: data.refresh_token || authSession.refresh_token,
              expires_at: data.expires_at || (nowSec + (Number(data.expires_in) || 3600)),
              user: data.user || authSession.user,
            };
            saveAuthSession(nextSess);
            return nextSess.access_token;
          }
        } catch (e) {}
        return authSession ? authSession.access_token : null;
      }

      function mergeWordLists(localArr, cloudArr) {
        const out = [];
        const seen = new Set();
        [...(Array.isArray(localArr) ? localArr : []), ...(Array.isArray(cloudArr) ? cloudArr : [])].forEach((w) => {
          if (!w || !w.hanzi || seen.has(w.hanzi)) return;
          seen.add(w.hanzi);
          out.push(w);
        });
        return out;
      }

      function mergeProgressState(localSt, cloudSt) {
        if (!cloudSt || typeof cloudSt !== "object") return;
        localSt.completed = Object.assign({}, cloudSt.completed || {}, localSt.completed || {});
        const mergedModes = Object.assign({}, cloudSt.lessonModesDone || {});
        Object.entries(localSt.lessonModesDone || {}).forEach(([k, arr]) => {
          mergedModes[k] = Array.from(new Set([...(Array.isArray(mergedModes[k]) ? mergedModes[k] : []), ...(Array.isArray(arr) ? arr : [])]));
        });
        localSt.lessonModesDone = mergedModes;
        localSt.masteredWords = Object.assign({}, cloudSt.masteredWords || {}, localSt.masteredWords || {});
        localSt.studyDays = Object.assign({}, cloudSt.studyDays || {}, localSt.studyDays || {});
        localSt.onboardingChecks = Object.assign({}, cloudSt.onboardingChecks || {}, localSt.onboardingChecks || {});
        localSt.customWordImages = Object.assign({}, cloudSt.customWordImages || {}, localSt.customWordImages || {});

        const mergedDaily = Object.assign({}, cloudSt.dailyXp || {});
        Object.entries(localSt.dailyXp || {}).forEach(([dKey, val]) => {
          mergedDaily[dKey] = Math.max(Number(mergedDaily[dKey]) || 0, Number(val) || 0);
        });
        localSt.dailyXp = mergedDaily;

        localSt.savedWords = mergeWordLists(localSt.savedWords, cloudSt.savedWords);
        localSt.customWords = mergeWordLists(localSt.customWords, cloudSt.customWords);
        const mergedSh = Object.assign({}, cloudSt.shadowingProgress || {});
        Object.entries(localSt.shadowingProgress || {}).forEach(([k, val]) => {
          const prev = mergedSh[k] || {};
          if (!val || typeof val !== "object") return;
          mergedSh[k] = Object.assign({}, prev, val, {
            bestScorePct: Math.max(Number(prev.bestScorePct) || 0, Number(val.bestScorePct) || 0),
          });
        });
        localSt.shadowingProgress = mergedSh;
        const mergedEx = Object.assign({}, cloudSt.examProgress || {});
        Object.entries(localSt.examProgress || {}).forEach(([k, val]) => {
          const prev = mergedEx[k] || {};
          if (!val || typeof val !== "object") return;
          const prevAt = String(prev.lastAt || "");
          const valAt = String(val.lastAt || "");
          const histMap = new Map();
          [...(Array.isArray(prev.history) ? prev.history : []), ...(Array.isArray(val.history) ? val.history : [])].forEach((h) => {
            if (!h || typeof h !== "object") return;
            const hid = String(h.id || h.at || "");
            if (!hid) return;
            const cur = histMap.get(hid);
            if (!cur) {
              histMap.set(hid, h);
            } else {
              const curUp = String(cur.updatedAt || cur.at || "");
              const nextUp = String(h.updatedAt || h.at || "");
              const curScN = cur.selfChecks && typeof cur.selfChecks === "object" ? Object.keys(cur.selfChecks).length : 0;
              const nextScN = h.selfChecks && typeof h.selfChecks === "object" ? Object.keys(h.selfChecks).length : 0;
              if (nextUp > curUp || (nextUp === curUp && nextScN >= curScN)) {
                histMap.set(hid, h);
              }
            }
          });
          const mergedHist = Array.from(histMap.values())
            .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")))
            .slice(0, MAX_EXAM_HISTORY_PER_EXAM);
          const mergedLastScore = valAt >= prevAt
            ? (Number(val.lastScore) ?? Number(prev.lastScore) ?? 0)
            : (Number(prev.lastScore) ?? Number(val.lastScore) ?? 0);
          mergedEx[k] = Object.assign({}, prev, val, {
            bestScore: Math.max(Number(prev.bestScore) || 0, Number(val.bestScore) || 0),
            maxScore: Math.max(Number(prev.maxScore) || 0, Number(val.maxScore) || 0),
            lastScore: mergedLastScore,
            passed: Boolean(prev.passed || val.passed),
            attempts: Math.max(Number(prev.attempts) || 0, Number(val.attempts) || 0),
            lastAt: valAt >= prevAt ? valAt : prevAt,
            history: mergedHist,
          });
        });
        localSt.examProgress = mergedEx;
        localSt.xp = Math.max(Number(localSt.xp) || 0, Number(cloudSt.xp) || 0);
        localSt.longestStreak = Math.max(Number(localSt.longestStreak) || 1, Number(cloudSt.longestStreak) || 1);
        localSt.streak = Math.max(Number(localSt.streak) || 1, Number(cloudSt.streak) || 1);

        if (cloudSt.bookId && !Object.keys(localSt.completed).length && (localSt.xp === (Number(cloudSt.xp) || 0))) {
          localSt.bookId = cloudSt.bookId;
          localSt.lessonNum = Number(cloudSt.lessonNum) || 1;
        }
        touchStudyDay(true);
      }

      async function pushCloudProgress() {
        const token = await ensureValidAccessToken();
        if (!token || !authSession || !authSession.user) return false;
        authUiState.syncStatus = "syncing";
        try {
          const payload = {
            user_id: authSession.user.id,
            display_name: getAuthDisplayName(),
            state_json: state,
            updated_at: new Date().toISOString(),
          };
          const res = await fetch(`${SUPABASE_URL}/rest/v1/user_progress?on_conflict=user_id`, {
            method: "POST",
            headers: {
              "apikey": SUPABASE_KEY,
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json",
              "Prefer": "resolution=merge-duplicates,return=minimal",
            },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            const errTxt = await parseSupabaseError(res, `HTTP ${res.status}`);
            if (res.status === 404 || String(errTxt).includes("user_progress")) {
              authUiState.msg = { type: "bad", text: "Chưa tạo bảng user_progress trên Supabase. Vui lòng chạy đoạn SQL setup một lần trong SQL Editor." };
            } else {
              authUiState.msg = { type: "bad", text: `Lỗi đồng bộ: ${translateAuthError(errTxt)}` };
            }
            authUiState.syncStatus = "error";
            return false;
          }
          const now = new Date();
          authUiState.lastSyncAt = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
          authUiState.syncStatus = "ok";
          return true;
        } catch (err) {
          authUiState.syncStatus = "error";
          return false;
        }
      }

      async function pullAndMergeCloudProgress() {
        const token = await ensureValidAccessToken();
        if (!token || !authSession || !authSession.user) return false;
        authUiState.syncStatus = "syncing";
        try {
          const uid = encodeURIComponent(authSession.user.id);
          const res = await fetch(`${SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${uid}&select=state_json,display_name,updated_at`, {
            headers: {
              "apikey": SUPABASE_KEY,
              "Authorization": `Bearer ${token}`,
            },
          });
          if (!res.ok) {
            const errTxt = await parseSupabaseError(res, `HTTP ${res.status}`);
            if (res.status === 404 || String(errTxt).includes("user_progress")) {
              authUiState.msg = { type: "bad", text: "Chưa tạo bảng user_progress trên Supabase. Hãy chạy script SQL trong Supabase Dashboard." };
            }
            authUiState.syncStatus = "error";
            return false;
          }
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length && rows[0].state_json) {
            mergeProgressState(state, rows[0].state_json);
            saveState(true);
            renderAll();
          }
          await pushCloudProgress();
          return true;
        } catch (err) {
          authUiState.syncStatus = "error";
          return false;
        }
      }

      function scheduleCloudSync() {
        if (!authSession || !authSession.access_token) return;
        if (_cloudSyncTimer) clearTimeout(_cloudSyncTimer);
        _cloudSyncTimer = setTimeout(() => {
          _cloudSyncTimer = null;
          pushCloudProgress().then(() => {
            const modal = document.getElementById("authModal");
            if (modal && !modal.classList.contains("hidden")) renderAuthModalBody();
          });
        }, 1200);
      }

      async function authSignIn(email, password) {
        authUiState.busy = true;
        authUiState.msg = null;
        renderAuthModalBody();
        try {
          const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: "POST",
            headers: {
              "apikey": SUPABASE_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });
          if (!res.ok) {
            const msg = await parseSupabaseError(res, "Đăng nhập thất bại");
            authUiState.msg = { type: "bad", text: translateAuthError(msg) };
            return;
          }
          const data = await res.json();
          const nowSec = Math.floor(Date.now() / 1000);
          saveAuthSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_at: data.expires_at || (nowSec + (Number(data.expires_in) || 3600)),
            user: data.user,
          });
          updateAuthButton();
          const ok = await pullAndMergeCloudProgress();
          if (ok && !authUiState.msg) {
            authUiState.msg = { type: "ok", text: "Đăng nhập & đồng bộ dữ liệu thành công!" };
          }
        } catch (err) {
          authUiState.msg = { type: "bad", text: translateAuthError(err && err.message) };
        } finally {
          authUiState.busy = false;
          updateAuthButton();
          renderAuthModalBody();
        }
      }

      async function authSignUp(displayName, email, password) {
        authUiState.busy = true;
        authUiState.msg = null;
        renderAuthModalBody();
        try {
          const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
            method: "POST",
            headers: {
              "apikey": SUPABASE_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              password,
              data: { display_name: displayName || email.split("@")[0] },
            }),
          });
          if (!res.ok) {
            const msg = await parseSupabaseError(res, "Đăng ký thất bại");
            authUiState.msg = { type: "bad", text: translateAuthError(msg) };
            return;
          }
          const data = await res.json();
          if (data && data.access_token) {
            const nowSec = Math.floor(Date.now() / 1000);
            saveAuthSession({
              access_token: data.access_token,
              refresh_token: data.refresh_token,
              expires_at: data.expires_at || (nowSec + (Number(data.expires_in) || 3600)),
              user: data.user,
            });
            updateAuthButton();
            await pushCloudProgress();
            if (!authUiState.msg) {
              authUiState.msg = { type: "ok", text: "Tạo tài khoản thành công & đã lưu tiến trình hiện tại lên đám mây!" };
            }
          } else {
            authUiState.mode = "login";
            authUiState.msg = {
              type: "info",
              text: `Đã tạo tài khoản cho ${email}. Vui lòng mở hộp thư đến (hoặc Spam) bấm vào link xác nhận rồi đăng nhập lại.`,
            };
          }
        } catch (err) {
          authUiState.msg = { type: "bad", text: translateAuthError(err && err.message) };
        } finally {
          authUiState.busy = false;
          updateAuthButton();
          renderAuthModalBody();
        }
      }

      async function authSignOut() {
        const token = authSession && authSession.access_token;
        clearAuthSession();
        authUiState.msg = { type: "info", text: "Đã đăng xuất. Tiến trình hiện tại vẫn được giữ an toàn trên trình duyệt này." };
        renderAuthModalBody();
        if (token) {
          fetch(`${SUPABASE_URL}/auth/v1/logout`, {
            method: "POST",
            headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${token}` },
          }).catch(() => {});
        }
      }

      function renderAuthModalBody() {
        const host = document.getElementById("authModalBody");
        if (!host) return;
        const msgHtml = authUiState.msg
          ? `<div class="auth-msg ${authUiState.msg.type}">${escapeHtml(authUiState.msg.text)}</div>`
          : "";

        const backupSectionHtml = `
          <div class="auth-backup-bar">
            <span style="font-size:12px;color:var(--text-muted);">Sao lưu nhanh ra máy (.json):</span>
            <div class="toolbar-row">
              <button type="button" class="btn-pill" id="btnExportBackup" style="font-size:12px;padding:4px 9px;">${ico("download")} Tải xuống</button>
              <label class="btn-pill" style="font-size:12px;padding:4px 9px;cursor:pointer;">
                ${ico("upload")} Khôi phục
                <input type="file" id="importBackupInput" accept=".json,application/json" class="hidden" />
              </label>
            </div>
          </div>
        `;

        if (authSession && authSession.user) {
          const doneCount = Object.keys(state.completed || {}).length;
          const masteredCount = Object.keys(state.masteredWords || {}).length;
          const syncTxt = authUiState.syncStatus === "syncing"
            ? "Đang đồng bộ..."
            : authUiState.lastSyncAt
              ? `Đã đồng bộ lúc ${authUiState.lastSyncAt}`
              : "Tự động đồng bộ khi bạn học bài";

          host.innerHTML = `
            ${msgHtml}
            <div class="auth-profile-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="font-size:16px;font-weight:800;display:flex;align-items:center;gap:7px;">
                    <span class="auth-dot"></span> ${escapeHtml(getAuthDisplayName())}
                  </div>
                  <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(authSession.user.email || "")}</div>
                </div>
                <span class="pos-tag" style="background:var(--primary-soft);color:var(--primary);">${ico("cloud")} Cloud Sync</span>
              </div>
              <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);font-size:12.5px;">
                <span><strong>${state.streak}</strong> ngày</span>
                <span><strong>${state.xp}</strong> XP</span>
                <span><strong>${masteredCount}</strong> từ thuộc</span>
                <span><strong>${doneCount}/${TOTAL_LESSONS}</strong> bài</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-soft);margin-top:8px;">${escapeHtml(syncTxt)}</div>
            </div>
            <div class="toolbar-row" style="justify-content:space-between;">
              <button type="button" class="btn-pill primary" id="btnSyncNow" ${authUiState.busy ? "disabled" : ""}>${ico("refresh")} ${authUiState.busy ? "Đang đồng bộ..." : "Đồng bộ ngay"}</button>
              <button type="button" class="btn-pill" id="btnAuthLogout" style="color:var(--danger);border-color:var(--danger-border);">${ico("logout")} Đăng xuất</button>
            </div>
            ${backupSectionHtml}
          `;
          return;
        }

        const isSignup = authUiState.mode === "signup";
        host.innerHTML = `
          <div class="auth-tabs">
            <button type="button" class="auth-tab ${!isSignup ? "active" : ""}" data-auth-tab="login">Đăng nhập</button>
            <button type="button" class="auth-tab ${isSignup ? "active" : ""}" data-auth-tab="signup">Đăng ký mới</button>
          </div>
          ${msgHtml}
          <form id="authForm">
            ${isSignup ? `
              <div class="auth-field">
                <label for="authDisplayName">Tên hiển thị</label>
                <input type="text" class="text-input" id="authDisplayName" placeholder="Ví dụ: Minh Anh" maxlength="40" />
              </div>
            ` : ""}
            <div class="auth-field">
              <label for="authEmail">Email</label>
              <input type="email" class="text-input" id="authEmail" placeholder="tenban@gmail.com" required />
            </div>
            <div class="auth-field" style="margin-bottom:14px;">
              <label for="authPassword">Mật khẩu (tối thiểu 6 ký tự)</label>
              <input type="password" class="text-input" id="authPassword" placeholder="••••••" minlength="6" required />
            </div>
            <button type="submit" class="btn-pill primary" style="width:100%;justify-content:center;padding:9px 14px;font-size:13.5px;" ${authUiState.busy ? "disabled" : ""}>
              ${authUiState.busy ? "Đang xử lý..." : (isSignup ? "Tạo tài khoản & Lưu tiến độ" : "Đăng nhập & Đồng bộ")}
            </button>
          </form>
          <div style="font-size:11.5px;color:var(--text-soft);margin-top:10px;line-height:1.45;">
            Đăng nhập miễn phí để học tiếp trên mọi thiết bị.
          </div>
          ${backupSectionHtml}
        `;
      }

      /* User Feedback ("Góp ý") Modal & Supabase + Offline Receipt */
      const FEEDBACK_HISTORY_KEY = "hoangu_feedback_history_v1";
      const FEEDBACK_CATEGORIES = [
        { id: "bug", label: "Báo lỗi" },
        { id: "feature", label: "Đề xuất tính năng" },
        { id: "ui", label: "Giao diện / Dễ dùng" },
        { id: "praise", label: "Khen ngợi / Động viên" },
      ];
      const FEEDBACK_RATING_LABELS = {
        1: "Chưa hài lòng",
        2: "Cần cải thiện nhiều",
        3: "Tạm ổn",
        4: "Khá hay!",
        5: "Rất thích!",
      };
      const feedbackUiState = {
        category: "feature",
        rating: 5,
        message: "",
        contact: "",
        busy: false,
        msg: null,
        lastSentAt: 0,
      };

      function getCurrentPageContextLabel() {
        if (state.view === "home") return "Trang chủ Kệ sách";
        if (state.view === "shadowing") {
          const vid = getActiveShadowingVideo();
          return shadowingState.subView === "library" || !vid
            ? "Thư viện Video Shadowing"
            : `Video Shadowing · ${vid.titleVi}`;
        }
        const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
        if (state.view === "book") return `Danh sách bài · ${meta.shortName}`;
        const tabNames = {
          study: "Bài khóa",
          vocab: "Từ vựng",
          grammar: "Ngữ pháp",
          workbook: "Bài tập",
          skills: "Kỹ năng",
        };
        const tabLabel = tabNames[state.activeTab] || "Bài khóa";
        const lsNum = formatLessonDisplayNum(meta.id, state.lessonNum || 1);
        return `${meta.shortName} · Bài ${lsNum} · Tab ${tabLabel}`;
      }

      function loadFeedbackHistory() {
        try {
          const raw = localStorage.getItem(FEEDBACK_HISTORY_KEY);
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
          return [];
        }
      }

      function saveFeedbackHistory(entry) {
        try {
          const list = loadFeedbackHistory();
          list.unshift(entry);
          localStorage.setItem(FEEDBACK_HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
        } catch (err) {}
      }

      function buildFeedbackCopyText(payload) {
        const catObj = FEEDBACK_CATEGORIES.find((c) => c.id === payload.category) || FEEDBACK_CATEGORIES[1];
        return [
          `[Góp ý Tiếng Trung Dễ Hiểu]`,
          `- Mục: ${catObj.label}`,
          `- Đánh giá: ${payload.rating || 5}/5 sao`,
          `- Vị trí: ${payload.page_context || getCurrentPageContextLabel()}`,
          payload.sender_name ? `- Người gửi: ${payload.sender_name}` : "",
          `- Nội dung: ${payload.message}`,
        ].filter(Boolean).join("\n");
      }

      function renderFeedbackModalBody() {
        const host = document.getElementById("feedbackModalBody");
        if (!host) return;
        const ctxLabel = getCurrentPageContextLabel();
        const msgHtml = feedbackUiState.msg
          ? `<div class="feedback-box ${feedbackUiState.msg.type === "ok" ? "ok" : "bad"}" style="margin:10px 0 0;">
              <div>${escapeHtml(feedbackUiState.msg.text)}</div>
              ${feedbackUiState.msg.copyText ? `
                <div style="margin-top:8px;">
                  <button type="button" class="btn-pill" id="btnCopyFeedbackFallback" style="font-size:12px;padding:4px 10px;">Sao chép góp ý</button>
                </div>
              ` : ""}
            </div>`
          : "";

        const history = loadFeedbackHistory();
        const historyHtml = history.length ? `
          <details style="margin-top:14px;border-top:1px dashed var(--border);padding-top:10px;">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:var(--text-muted);">
              Lịch sử đã gửi trên máy này (${history.length})
            </summary>
            <div class="fb-history-list">
              ${history.map((item) => {
                const catObj = FEEDBACK_CATEGORIES.find((c) => c.id === item.category) || FEEDBACK_CATEGORIES[1];
                const dStr = item.createdAt ? new Date(item.createdAt).toLocaleString("vi-VN") : "";
                return `
                  <div class="fb-history-item">
                    <div style="display:flex;justify-content:space-between;gap:8px;font-weight:700;margin-bottom:3px;">
                      <span>${escapeHtml(catObj.label)} · ${"★".repeat(item.rating || 5)}</span>
                      <span style="font-size:11px;color:${item.synced ? "var(--success)" : "var(--warning)"};">${item.synced ? "✓ Đã gửi" : "Lưu cục bộ"}</span>
                    </div>
                    <div style="color:var(--text-main);">${escapeHtml(item.message || "")}</div>
                    <div style="font-size:11px;color:var(--text-soft);margin-top:3px;">${escapeHtml(item.pageContext || "")}${dStr ? ` · ${escapeHtml(dStr)}` : ""}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </details>
        ` : "";

        const msgLen = (feedbackUiState.message || "").length;
        host.innerHTML = `
          <div class="fb-context-bar">Đang xem: <strong>${escapeHtml(ctxLabel)}</strong></div>

          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">Trải nghiệm của bạn thế nào?</div>
          <div class="fb-star-row" role="group" aria-label="Đánh giá từ 1 đến 5 sao">
            ${[1, 2, 3, 4, 5].map((n) => `
              <button type="button" class="fb-star-btn ${n <= feedbackUiState.rating ? "active" : ""}" data-fb-star="${n}" aria-label="${n} sao" title="${n} sao">${n <= feedbackUiState.rating ? "★" : "☆"}</button>
            `).join("")}
            <span style="font-size:12.5px;font-weight:700;color:var(--primary);margin-left:4px;">${feedbackUiState.rating}/5 · ${escapeHtml(FEEDBACK_RATING_LABELS[feedbackUiState.rating] || "")}</span>
          </div>

          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">Chủ đề góp ý</div>
          <div class="fb-cat-grid">
            ${FEEDBACK_CATEGORIES.map((c) => `
              <button type="button" class="fb-cat-btn ${feedbackUiState.category === c.id ? "active" : ""}" data-fb-cat="${c.id}">${escapeHtml(c.label)}</button>
            `).join("")}
          </div>

          <form id="feedbackForm">
            <div class="auth-field">
              <label for="feedbackMessage">Nội dung góp ý <span style="color:var(--danger);">*</span></label>
              <textarea id="feedbackMessage" class="fb-textarea" maxlength="2000" required placeholder="Ví dụ: Mình muốn thêm phần luyện nghe nhanh hơn, hoặc bài này có chỗ gõ nhầm...">${escapeHtml(feedbackUiState.message || "")}</textarea>
              <div class="fb-char-count" id="fbCharCount">${msgLen} / 2000 ký tự</div>
            </div>
            <div class="auth-field" style="margin-bottom:14px;">
              <label for="feedbackContact">Tên hoặc Email liên hệ (không bắt buộc)</label>
              <input type="text" class="text-input" id="feedbackContact" maxlength="120" value="${escapeHtml(feedbackUiState.contact || "")}" placeholder="Ví dụ: Minh Anh · minhanh@gmail.com" />
            </div>
            <button type="submit" class="btn-pill primary" id="btnSubmitFeedback" style="width:100%;justify-content:center;padding:9px 14px;font-size:13.5px;" ${feedbackUiState.busy ? "disabled" : ""}>
              ${feedbackUiState.busy ? "Đang gửi góp ý..." : "Gửi góp ý"}
            </button>
          </form>
          ${msgHtml}
          ${historyHtml}
        `;
      }

      async function submitUserFeedback() {
        const msgInput = document.getElementById("feedbackMessage");
        const contactInput = document.getElementById("feedbackContact");
        if (msgInput) feedbackUiState.message = msgInput.value;
        if (contactInput) feedbackUiState.contact = contactInput.value;

        const trimmed = String(feedbackUiState.message || "").trim();
        if (trimmed.length < 5) {
          feedbackUiState.msg = { type: "bad", text: "Vui lòng nhập nội dung góp ý ít nhất 5 ký tự để chúng tôi hiểu rõ hơn nhé." };
          renderFeedbackModalBody();
          document.getElementById("feedbackMessage")?.focus();
          return;
        }
        const nowMs = Date.now();
        if (feedbackUiState.lastSentAt && nowMs - feedbackUiState.lastSentAt < 15000) {
          const waitSec = Math.ceil((15000 - (nowMs - feedbackUiState.lastSentAt)) / 1000);
          feedbackUiState.msg = { type: "bad", text: `Bạn vừa gửi góp ý xong, vui lòng đợi thêm ${waitSec} giây trước khi gửi tiếp nhé.` };
          renderFeedbackModalBody();
          return;
        }

        const pageContext = getCurrentPageContextLabel().slice(0, 160);
        const senderName = String(feedbackUiState.contact || "").trim().slice(0, 120);
        const payload = {
          sender_name: senderName,
          category: feedbackUiState.category || "feature",
          rating: Math.min(5, Math.max(1, Number(feedbackUiState.rating) || 5)),
          message: trimmed.slice(0, 2000),
          page_context: pageContext,
          user_agent: String(navigator.userAgent || "").slice(0, 240),
          status: "new",
        };

        feedbackUiState.busy = true;
        feedbackUiState.msg = null;
        renderFeedbackModalBody();

        try {
          const headers = {
            "apikey": SUPABASE_KEY,
            "Content-Type": "application/json",
            "Prefer": "return=minimal",
          };
          const token = await ensureValidAccessToken();
          if (token && authSession && authSession.user && authSession.user.id) {
            headers["Authorization"] = `Bearer ${token}`;
            payload.user_id = authSession.user.id;
          }

          const res = await fetch(`${SUPABASE_URL}/rest/v1/user_feedback`, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
          });

          if (!res.ok) {
            const errTxt = await parseSupabaseError(res, `HTTP ${res.status}`);
            const isMissingTable = res.status === 404 || /user_feedback|PGRST205|42P01/i.test(errTxt);
            saveFeedbackHistory({
              createdAt: new Date().toISOString(),
              category: payload.category,
              rating: payload.rating,
              message: payload.message,
              pageContext,
              synced: false,
            });
            feedbackUiState.busy = false;
            feedbackUiState.msg = {
              type: "bad",
              text: isMissingTable
                ? "Chưa khởi tạo bảng user_feedback trên Supabase — góp ý đã được lưu tạm trên máy. Bạn có thể bấm Sao chép bên dưới để gửi cho quản trị viên."
                : `Chưa gửi được lên máy chủ (${translateAuthError(errTxt)}). Góp ý đã được lưu tạm trên máy.`,
              copyText: buildFeedbackCopyText(payload),
            };
            renderFeedbackModalBody();
            return;
          }

          saveFeedbackHistory({
            createdAt: new Date().toISOString(),
            category: payload.category,
            rating: payload.rating,
            message: payload.message,
            pageContext,
            synced: true,
          });
          feedbackUiState.busy = false;
          feedbackUiState.lastSentAt = Date.now();
          feedbackUiState.message = "";
          feedbackUiState.msg = {
            type: "ok",
            text: "Cảm ơn bạn rất nhiều! Góp ý của bạn đã được ghi nhận để đội ngũ Tiếng Trung Dễ Hiểu cải thiện trang web.",
          };
          renderFeedbackModalBody();
        } catch (err) {
          saveFeedbackHistory({
            createdAt: new Date().toISOString(),
            category: payload.category,
            rating: payload.rating,
            message: payload.message,
            pageContext,
            synced: false,
          });
          feedbackUiState.busy = false;
          feedbackUiState.msg = {
            type: "bad",
            text: "Không có kết nối mạng — góp ý đã được lưu tạm trên máy của bạn.",
            copyText: buildFeedbackCopyText(payload),
          };
          renderFeedbackModalBody();
        }
      }

      /* ============================================================
         Video Shadowing & Dictation Studio Module
      ============================================================ */
      const shadowingState = {
        subView: "library", // "library" | "studio"
        levelFilter: "all", // "all" | "HSK 1" | "HSK 2" | "HSK 3"
        lastOpenedVideoId: "",
        videoId: "vid_5f63WpG43u0",
        mountedVideoId: "",
        mode: "shadowing", // "shadowing" | "dictation"
        started: false,
        playing: false,
        currentTime: 0,
        activeIdx: 0,
        autoPause: true,
        loopLine: false,
        hideVideo: false,
        showPinyin: true,
        showVi: true,
        showShortcuts: false,
        rate: 1.0,
        useTtsFallback: location.protocol === "file:",
        ytReady: false,
        ytPlayer: null,
        ytErrorCode: null,
        ytMountSeq: 0,
        pendingPlay: false,
        playbackLineIdx: 0,
        seekTargetSec: 0,
        seekGuardUntil: 0,
        awaitingYtPlay: false,
        playKickCount: 0,
        lastPlayKickAt: 0,
        pollTimer: null,
        autoPausedLineIdx: -1,
        ttsRunId: 0,
        ttsBoundaryTimer: null,
        // Recorder & pronunciation check
        recActive: false,
        recStartedAt: 0,
        recDurationSec: 0,
        recTimerId: null,
        recBlobUrl: "",
        recError: "",
        mediaRecorder: null,
        recStream: null,
        recChunks: [],
        recAudioEl: null,
        speechChecking: false,
        speechTranscript: "",
        speechScore: null,
        speechFeedback: "",
        liveAnnouncement: "",
        // Dictation mode
        dictStarted: false,
        dictIdx: 0,
        dictErrors: 0,
        dictReplays: 0,
        dictInput: "",
        dictErrorMsg: "",
        dictChecked: false,
        dictHintLevel: 0,
        dictResults: {},
        dictFinished: false,
      };

      function announceShadowingStatus(msg) {
        shadowingState.liveAnnouncement = String(msg || "");
        const el = document.getElementById("shLiveStatus");
        if (el) el.textContent = shadowingState.liveAnnouncement;
      }

      let _ytApiPromise = null;
      function loadYouTubeIframeApi() {
        if (location.protocol === "file:") return Promise.resolve(false);
        if (window.YT && typeof window.YT.Player === "function") return Promise.resolve(true);
        if (_ytApiPromise) return _ytApiPromise;
        _ytApiPromise = new Promise((resolve) => {
          let settled = false;
          const finish = (ok) => {
            if (settled) return;
            settled = true;
            if (!ok) {
              _ytApiPromise = null;
              document.querySelectorAll('script[data-yt-api-script="1"]').forEach((el) => el.remove());
            }
            resolve(ok);
          };
          const prevReady = window.onYouTubeIframeAPIReady;
          window.onYouTubeIframeAPIReady = function () {
            if (typeof prevReady === "function") {
              try { prevReady(); } catch (err) {}
            }
            finish(Boolean(window.YT && typeof window.YT.Player === "function"));
          };
          const s = document.createElement("script");
          s.dataset.ytApiScript = "1";
          s.src = "https://www.youtube.com/iframe_api";
          s.async = true;
          s.onerror = () => finish(false);
          document.head.appendChild(s);
          setTimeout(() => finish(Boolean(window.YT && typeof window.YT.Player === "function")), 12000);
        });
        return _ytApiPromise;
      }

      function getShadowingVideos() {
        return Array.isArray(window.SHADOWING_VIDEOS) ? window.SHADOWING_VIDEOS : [];
      }

      function getActiveShadowingVideo() {
        const list = getShadowingVideos();
        if (!list.length) return null;
        return list.find((v) => v.id === shadowingState.videoId) || list[0];
      }

      function formatShClock(sec) {
        const total = Math.max(0, Math.floor(Number(sec) || 0));
        const m = Math.floor(total / 60);
        const s = total % 60;
        return `${m}:${String(s).padStart(2, "0")}`;
      }

      function stopShadowingTts() {
        shadowingState.ttsRunId += 1;
        if (shadowingState.ttsBoundaryTimer) {
          clearTimeout(shadowingState.ttsBoundaryTimer);
          shadowingState.ttsBoundaryTimer = null;
        }
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      }

      function stopShadowingRecorder() {
        if (shadowingState.recTimerId) {
          clearInterval(shadowingState.recTimerId);
          shadowingState.recTimerId = null;
        }
        if (shadowingState.mediaRecorder && shadowingState.mediaRecorder.state !== "inactive") {
          try { shadowingState.mediaRecorder.stop(); } catch (e) {}
        }
        if (shadowingState.recStream) {
          shadowingState.recStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
          shadowingState.recStream = null;
        }
        shadowingState.recActive = false;
      }

      function clearShadowingRecording() {
        stopShadowingRecorder();
        if (shadowingState.recAudioEl) {
          try { shadowingState.recAudioEl.pause(); } catch (e) {}
        }
        if (shadowingState.recBlobUrl) {
          try { URL.revokeObjectURL(shadowingState.recBlobUrl); } catch (e) {}
        }
        shadowingState.recBlobUrl = "";
        shadowingState.recDurationSec = 0;
        shadowingState.recStartedAt = 0;
        shadowingState.recError = "";
        announceShadowingStatus("Đã xóa bản thu âm tạm.");
        syncShadowingControlsUi();
      }

      function teardownShadowingPlayback(destroyPlayer) {
        if (shadowingState.pollTimer) {
          clearInterval(shadowingState.pollTimer);
          shadowingState.pollTimer = null;
        }
        shadowingState.playing = false;
        shadowingState.awaitingYtPlay = false;
        shadowingState.playKickCount = 0;
        shadowingState.lastPlayKickAt = 0;
        stopShadowingTts();
        stopShadowingRecorder();
        if (shadowingState.recAudioEl) {
          try { shadowingState.recAudioEl.pause(); } catch (e) {}
        }
        if (destroyPlayer) {
          shadowingState.ytMountSeq += 1;
          shadowingState.pendingPlay = false;
          shadowingState.seekGuardUntil = 0;
        }
        if (shadowingState.ytPlayer) {
          try {
            if (typeof shadowingState.ytPlayer.pauseVideo === "function") {
              shadowingState.ytPlayer.pauseVideo();
            }
            if (destroyPlayer && typeof shadowingState.ytPlayer.destroy === "function") {
              shadowingState.ytPlayer.destroy();
            }
          } catch (e) {}
          if (destroyPlayer) {
            shadowingState.ytPlayer = null;
            shadowingState.ytReady = false;
            shadowingState.mountedVideoId = "";
          }
        }
      }

      function openShadowingView(targetVideoId) {
        const hadData = getShadowingVideos().length > 0 && Boolean(window.HANVIET_CHAR_MAP);
        if (targetVideoId) {
          shadowingState.lastOpenedVideoId = targetVideoId;
          if (shadowingState.videoId !== targetVideoId) {
            teardownShadowingPlayback(true);
            shadowingState.videoId = targetVideoId;
            shadowingState.activeIdx = 0;
            shadowingState.playbackLineIdx = 0;
            shadowingState.currentTime = 0;
            shadowingState.seekGuardUntil = 0;
            shadowingState.started = false;
            shadowingState.autoPausedLineIdx = -1;
            resetShadowingDictation();
          }
          if (location.protocol !== "file:") {
            shadowingState.useTtsFallback = false;
            shadowingState.ytErrorCode = null;
            shadowingState.pendingPlay = false;
          }
          shadowingState.subView = "studio";
          const syncVid = getActiveShadowingVideo();
          if (syncVid && syncVid.lines && syncVid.lines.length && !shadowingState.started && shadowingState.currentTime < (syncVid.lines[0].start || 0)) {
            shadowingState.currentTime = syncVid.lines[0].start || 0;
          }
        }
        renderAll();
        Promise.all([ensureShadowingData(), ensureHanVietData()]).then(() => {
          if (state.view === "shadowing") {
            if (shadowingState.subView === "studio") {
              const v = getActiveShadowingVideo();
              if (v && v.lines && v.lines.length && !shadowingState.started && shadowingState.currentTime < (v.lines[0].start || 0)) {
                shadowingState.currentTime = v.lines[0].start || 0;
              }
            }
            const needsMount = shadowingState.subView === "studio"
              ? !document.getElementById("shPlayerShell")
              : !document.querySelector("#viewShadowing .sh-lib-card");
            if (!hadData || needsMount) {
              renderShadowingView(true);
            }
          }
        });
      }

      function resetShadowingDictation() {
        shadowingState.dictStarted = false;
        shadowingState.dictIdx = 0;
        shadowingState.dictErrors = 0;
        shadowingState.dictReplays = 0;
        shadowingState.dictInput = "";
        shadowingState.dictErrorMsg = "";
        shadowingState.dictChecked = false;
        shadowingState.dictHintLevel = 0;
        shadowingState.dictResults = {};
        shadowingState.dictFinished = false;
      }

      function startShadowingPoll() {
        if (shadowingState.pollTimer) clearInterval(shadowingState.pollTimer);
        shadowingState.pollTimer = setInterval(onShTimeTick, 50);
      }

      function shIssueYtPlay(player, sec) {
        if (!player) return;
        const targetSec = Math.max(0, Number(sec) || 0);
        shadowingState.seekTargetSec = targetSec;
        shadowingState.seekGuardUntil = Date.now() + 1000;
        shadowingState.awaitingYtPlay = true;
        shadowingState.playKickCount = 0;
        shadowingState.lastPlayKickAt = Date.now();
        const pState = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
        if (targetSec > 0.1 || (pState !== -1 && pState !== 5)) {
          if (typeof player.seekTo === "function") player.seekTo(targetSec, true);
        }
        if (typeof player.playVideo === "function") player.playVideo();
      }

      function mountShadowingPlayer(video) {
        if (!video) return;
        const mountEl = document.getElementById("shYtPlayerMount");
        if (!mountEl) return;
        if (location.protocol === "file:") {
          shadowingState.mountedVideoId = video.id;
          shadowingState.useTtsFallback = true;
          shadowingState.ytReady = false;
          shadowingState.pendingPlay = false;
          syncShadowingPlayerOverlays();
          return;
        }
        const liveIframe = mountEl.tagName === "IFRAME" ? mountEl : mountEl.querySelector("iframe");
        if (shadowingState.ytPlayer && shadowingState.mountedVideoId === video.id && liveIframe && !shadowingState.useTtsFallback) {
          return;
        }
        teardownShadowingPlayback(true);
        shadowingState.useTtsFallback = false;
        shadowingState.ytErrorCode = null;
        shadowingState.ytReady = false;
        shadowingState.pendingPlay = false;
        shadowingState.mountedVideoId = video.id;
        const mySeq = ++shadowingState.ytMountSeq;
        syncShadowingPlayerOverlays();

        loadYouTubeIframeApi().then((ok) => {
          if (mySeq !== shadowingState.ytMountSeq || state.view !== "shadowing" || shadowingState.subView !== "studio" || shadowingState.videoId !== video.id) {
            return;
          }
          if (!ok || !window.YT || typeof window.YT.Player !== "function") {
            shadowingState.useTtsFallback = true;
            shadowingState.pendingPlay = false;
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
            return;
          }
          let playerHost = document.getElementById("shYtPlayerMount");
          if (!playerHost) return;
          if (playerHost.tagName === "IFRAME") {
            const freshDiv = document.createElement("div");
            freshDiv.id = "shYtPlayerMount";
            freshDiv.className = "sh-yt-mount";
            playerHost.replaceWith(freshDiv);
            playerHost = freshDiv;
          } else {
            playerHost.innerHTML = "";
          }
          try {
            shadowingState.ytPlayer = new window.YT.Player(playerHost, {
              videoId: video.youtubeId,
              width: "100%",
              height: "100%",
              playerVars: {
                enablejsapi: 1,
                rel: 0,
                modestbranding: 1,
                playsinline: 1,
                cc_load_policy: 0,
                origin: window.location.origin,
              },
              events: {
                onReady: (ev) => {
                  if (mySeq !== shadowingState.ytMountSeq) return;
                  shadowingState.ytReady = true;
                  shadowingState.useTtsFallback = false;
                  shadowingState.ytErrorCode = null;
                  const target = (ev && ev.target) || shadowingState.ytPlayer;
                  try {
                    if (target && typeof target.setPlaybackRate === "function") {
                      target.setPlaybackRate(shadowingState.rate || 1);
                    }
                    if (shadowingState.pendingPlay && target && typeof target.playVideo === "function") {
                      shadowingState.pendingPlay = false;
                      shIssueYtPlay(target, shadowingState.currentTime || 0);
                      shadowingState.playing = true;
                      shadowingState.started = true;
                      startShadowingPoll();
                    }
                  } catch (e) {}
                  syncShadowingPlayerOverlays();
                  syncShadowingControlsUi();
                },
                onStateChange: (ev) => {
                  if (mySeq !== shadowingState.ytMountSeq) return;
                  const YTState = window.YT && window.YT.PlayerState;
                  if (!YTState) return;
                  if (ev.data === YTState.PLAYING) {
                    shadowingState.playing = true;
                    shadowingState.started = true;
                    shadowingState.pendingPlay = false;
                    shadowingState.useTtsFallback = false;
                    shadowingState.awaitingYtPlay = false;
                    shadowingState.playKickCount = 0;
                    if (shadowingState.seekTargetSec > 1.0 && typeof ev.target?.getCurrentTime === "function") {
                      const curYt = Number(ev.target.getCurrentTime()) || 0;
                      if (Math.abs(curYt - shadowingState.seekTargetSec) > 1.8) {
                        shadowingState.seekGuardUntil = Date.now() + 900;
                        try { ev.target.seekTo(shadowingState.seekTargetSec, true); } catch (e) {}
                      }
                    }
                    startShadowingPoll();
                    syncShadowingPlayerOverlays();
                    syncShadowingControlsUi();
                  } else if (ev.data === YTState.PAUSED || ev.data === YTState.ENDED) {
                    if (ev.data === YTState.PAUSED && shadowingState.playing && (shadowingState.awaitingYtPlay || Date.now() < shadowingState.seekGuardUntil)) {
                      return;
                    }
                    shadowingState.playing = false;
                    if (shadowingState.pollTimer) {
                      clearInterval(shadowingState.pollTimer);
                      shadowingState.pollTimer = null;
                    }
                    syncShadowingControlsUi();
                  }
                },
                onError: (ev) => {
                  if (mySeq !== shadowingState.ytMountSeq) return;
                  shadowingState.ytErrorCode = ev && ev.data;
                  shadowingState.useTtsFallback = true;
                  shadowingState.pendingPlay = false;
                  shadowingState.playing = false;
                  syncShadowingPlayerOverlays();
                  syncShadowingControlsUi();
                },
              },
            });
          } catch (err) {
            shadowingState.useTtsFallback = true;
            shadowingState.pendingPlay = false;
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
          }
        });
      }

      function shFindLineIndexAtTime(video, sec) {
        if (!video || !video.lines || !video.lines.length) return 0;
        for (let i = 0; i < video.lines.length; i++) {
          const ln = video.lines[i];
          if (sec >= ln.start - 0.05 && sec < ln.end) return i;
        }
        return sec >= video.lines[video.lines.length - 1].end ? video.lines.length - 1 : 0;
      }

      function onShTimeTick() {
        const video = getActiveShadowingVideo();
        if (!video || !video.lines || !video.lines.length) return;
        let t = shadowingState.currentTime;
        if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.getCurrentTime === "function") {
          if (shadowingState.playing && shadowingState.awaitingYtPlay && typeof shadowingState.ytPlayer.getPlayerState === "function") {
            const pState = shadowingState.ytPlayer.getPlayerState();
            if (pState === 1) {
              shadowingState.awaitingYtPlay = false;
              shadowingState.playKickCount = 0;
            } else if (Date.now() - shadowingState.lastPlayKickAt >= 1200 && shadowingState.playKickCount < 4) {
              shadowingState.playKickCount += 1;
              shadowingState.lastPlayKickAt = Date.now();
              shadowingState.seekGuardUntil = Date.now() + 1000;
              if (pState !== 3) {
                try {
                  if (shadowingState.seekTargetSec > 0.1 && typeof shadowingState.ytPlayer.seekTo === "function") {
                    shadowingState.ytPlayer.seekTo(shadowingState.seekTargetSec, true);
                  }
                  if (typeof shadowingState.ytPlayer.playVideo === "function") {
                    shadowingState.ytPlayer.playVideo();
                  }
                } catch (e) {}
              }
            }
          }
          t = Number(shadowingState.ytPlayer.getCurrentTime()) || 0;
        }

        // Ignore stale pre-seek getCurrentTime() briefly after jumping to a line
        if (shadowingState.seekGuardUntil > 0) {
          if (Math.abs(t - shadowingState.seekTargetSec) <= 1.2) {
            shadowingState.seekGuardUntil = 0;
          } else if (Date.now() < shadowingState.seekGuardUntil) {
            return;
          } else {
            shadowingState.seekGuardUntil = 0;
          }
        }

        shadowingState.currentTime = t;
        const seekEl = document.getElementById("shSeekRange");
        const clockEl = document.getElementById("shTimeClock");
        if (seekEl) seekEl.value = String(Math.min(video.durationSec, t));
        if (clockEl) clockEl.textContent = `${formatShClock(t)} / ${video.durationLabel}`;

        if (shadowingState.mode === "dictation") {
          const targetIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
          const targetLine = video.lines[targetIdx];
          shadowingState.activeIdx = targetIdx;
          shadowingState.playbackLineIdx = targetIdx;
          if (shadowingState.playing && targetLine && t >= targetLine.end - 0.10) {
            shadowingState.currentTime = targetLine.end;
            if (seekEl) seekEl.value = String(targetLine.end);
            if (clockEl) clockEl.textContent = `${formatShClock(targetLine.end)} / ${video.durationLabel}`;
            shPause(false);
          }
          return;
        }

        const lockedIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.playbackLineIdx));
        const lockedLine = video.lines[lockedIdx];
        if (shadowingState.playing && lockedLine && t >= lockedLine.end - 0.10) {
          if (shadowingState.loopLine) {
            shSeekTo(lockedLine.start, true, lockedIdx);
            return;
          }
          if (shadowingState.autoPause && shadowingState.autoPausedLineIdx !== lockedIdx) {
            shadowingState.activeIdx = lockedIdx;
            shadowingState.autoPausedLineIdx = lockedIdx;
            shadowingState.currentTime = lockedLine.end;
            if (seekEl) seekEl.value = String(lockedLine.end);
            if (clockEl) clockEl.textContent = `${formatShClock(lockedLine.end)} / ${video.durationLabel}`;
            highlightShadowingActiveLine(lockedIdx, false);
            shPause(true);
            return;
          }
        }

        const idx = shFindLineIndexAtTime(video, t);
        shadowingState.playbackLineIdx = idx;
        if (idx !== shadowingState.activeIdx) {
          shadowingState.activeIdx = idx;
          shadowingState.autoPausedLineIdx = -1;
          highlightShadowingActiveLine(idx, true);
        }
      }

      function highlightShadowingActiveLine(idx, autoScroll) {
        const video = getActiveShadowingVideo();
        const total = video && video.lines ? video.lines.length : 0;
        const listEl = document.getElementById("shTranscriptList");
        if (listEl) {
          listEl.querySelectorAll(".sh-line-item").forEach((el, i) => {
            const on = i === idx;
            el.classList.toggle("active", on);
            el.setAttribute("aria-current", on ? "true" : "false");
          });
          if (autoScroll) {
            const activeRow = listEl.querySelector(`.sh-line-item[data-sh-line="${idx}"]`);
            if (activeRow) activeRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
        const badgeEl = document.getElementById("shActiveLineBadge");
        if (badgeEl && total) badgeEl.textContent = `Câu ${idx + 1} / ${total}`;
        const fillEl = document.getElementById("shLineProgressFill");
        if (fillEl && total) fillEl.style.width = `${Math.round(((idx + 1) / total) * 100)}%`;

        const curLine = video && video.lines[idx];
        const ttsZh = document.getElementById("shTtsStageZh");
        const ttsPy = document.getElementById("shTtsStagePy");
        const ttsVi = document.getElementById("shTtsStageVi");
        if (curLine && ttsZh) {
          ttsZh.textContent = curLine.hanzi;
          if (ttsPy) ttsPy.textContent = curLine.pinyin;
          if (ttsVi) ttsVi.textContent = curLine.vi;
        }
      }

      function shSpeakLineTts(idx, opts = {}) {
        const video = getActiveShadowingVideo();
        if (!video || !video.lines[idx]) return;
        const line = video.lines[idx];
        stopShadowingTts();
        shadowingState.activeIdx = idx;
        shadowingState.currentTime = line.start;
        shadowingState.started = true;
        shadowingState.playing = true;
        highlightShadowingActiveLine(idx, true);
        syncShadowingPlayerOverlays();
        syncShadowingControlsUi();

        const seekEl = document.getElementById("shSeekRange");
        const clockEl = document.getElementById("shTimeClock");
        if (seekEl) seekEl.value = String(line.start);
        if (clockEl) clockEl.textContent = `${formatShClock(line.start)} / ${video.durationLabel}`;

        const myRun = ++shadowingState.ttsRunId;
        if (!("speechSynthesis" in window)) {
          shadowingState.playing = false;
          syncShadowingControlsUi();
          return;
        }
        const u = new SpeechSynthesisUtterance(line.hanzi);
        u.lang = "zh-CN";
        u.rate = shadowingState.rate || 1.0;
        const zv = pickZhVoice();
        if (zv) u.voice = zv;
        u.onend = () => {
          if (myRun !== shadowingState.ttsRunId) return;
          if (typeof opts.onComplete === "function") {
            shadowingState.playing = false;
            syncShadowingControlsUi();
            opts.onComplete();
            return;
          }
          if (shadowingState.mode === "dictation") {
            shadowingState.playing = false;
            syncShadowingControlsUi();
            return;
          }
          if (shadowingState.loopLine) {
            shadowingState.ttsBoundaryTimer = setTimeout(() => {
              if (myRun === shadowingState.ttsRunId && shadowingState.playing) shSpeakLineTts(idx);
            }, 900);
            return;
          }
          if (shadowingState.autoPause) {
            shadowingState.autoPausedLineIdx = idx;
            shPause(true);
            return;
          }
          if (idx + 1 < video.lines.length) {
            shadowingState.ttsBoundaryTimer = setTimeout(() => {
              if (myRun === shadowingState.ttsRunId && shadowingState.playing) shSpeakLineTts(idx + 1);
            }, 450);
          } else {
            shadowingState.playing = false;
            syncShadowingControlsUi();
          }
        };
        u.onerror = () => {
          if (myRun !== shadowingState.ttsRunId) return;
          shadowingState.playing = false;
          syncShadowingControlsUi();
        };
        window.speechSynthesis.speak(u);
      }

      function shPlay() {
        const video = getActiveShadowingVideo();
        if (!video) return;
        touchStudyDay();
        const wasStarted = shadowingState.started;
        shadowingState.started = true;
        if (shadowingState.mode === "dictation") {
          const targetIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
          const targetLine = video.lines[targetIdx];
          shadowingState.activeIdx = targetIdx;
          shadowingState.playbackLineIdx = targetIdx;
          shadowingState.autoPausedLineIdx = -1;
          if (targetLine && (shadowingState.currentTime < targetLine.start - 0.05 || shadowingState.currentTime >= targetLine.end - 0.15)) {
            shadowingState.currentTime = targetLine.start;
          }
        } else {
          if (!wasStarted && video.lines && video.lines.length && shadowingState.currentTime < (video.lines[0].start || 0)) {
            shadowingState.activeIdx = 0;
            shadowingState.currentTime = video.lines[0].start || 0;
          }
          if (shadowingState.autoPausedLineIdx === shadowingState.activeIdx) {
            shadowingState.autoPausedLineIdx = -1;
            if (shadowingState.activeIdx + 1 < video.lines.length && shadowingState.currentTime >= video.lines[shadowingState.activeIdx].end - 0.15) {
              shadowingState.activeIdx += 1;
              shadowingState.currentTime = video.lines[shadowingState.activeIdx].start;
              highlightShadowingActiveLine(shadowingState.activeIdx, true);
            }
          }
          shadowingState.playbackLineIdx = shadowingState.activeIdx;
        }
        if (shadowingState.useTtsFallback) {
          shSpeakLineTts(shadowingState.activeIdx);
          return;
        }
        if (!shadowingState.ytReady || !shadowingState.ytPlayer || typeof shadowingState.ytPlayer.playVideo !== "function") {
          shadowingState.pendingPlay = true;
          const mountCheck = document.getElementById("shYtPlayerMount");
          if (!mountCheck || (mountCheck.tagName !== "IFRAME" && !mountCheck.querySelector("iframe"))) {
            mountShadowingPlayer(video);
            shadowingState.pendingPlay = true;
          }
          syncShadowingPlayerOverlays();
          syncShadowingControlsUi();
          return;
        }
        try {
          if (typeof shadowingState.ytPlayer.setPlaybackRate === "function") {
            shadowingState.ytPlayer.setPlaybackRate(shadowingState.rate || 1);
          }
          shIssueYtPlay(shadowingState.ytPlayer, shadowingState.currentTime);
          shadowingState.playing = true;
          startShadowingPoll();
          syncShadowingPlayerOverlays();
          syncShadowingControlsUi();
        } catch (err) {
          shadowingState.useTtsFallback = true;
          shadowingState.pendingPlay = false;
          syncShadowingPlayerOverlays();
          shSpeakLineTts(shadowingState.activeIdx);
        }
      }

      function shPause(fromAutoPause = false) {
        shadowingState.playing = false;
        shadowingState.pendingPlay = false;
        shadowingState.seekGuardUntil = 0;
        shadowingState.awaitingYtPlay = false;
        shadowingState.playKickCount = 0;
        if (shadowingState.pollTimer) {
          clearInterval(shadowingState.pollTimer);
          shadowingState.pollTimer = null;
        }
        stopShadowingTts();
        if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.pauseVideo === "function") {
          try { shadowingState.ytPlayer.pauseVideo(); } catch (e) {}
        }
        if (!fromAutoPause) shadowingState.autoPausedLineIdx = -1;
        syncShadowingControlsUi();
      }

      function shTogglePlay() {
        if (shadowingState.playing) shPause(false);
        else shPlay();
      }

      function shSeekTo(sec, keepPlaying, explicitIdx) {
        const video = getActiveShadowingVideo();
        if (!video) return;
        let clamped = Math.max(0, Math.min(video.durationSec, Number(sec) || 0));
        let idx;
        if (shadowingState.mode === "dictation") {
          idx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
          const dl = video.lines[idx];
          if (dl) {
            if (keepPlaying && (clamped < dl.start - 0.05 || clamped >= dl.end - 0.15)) {
              clamped = dl.start;
            } else {
              clamped = Math.max(dl.start, Math.min(dl.end, clamped));
            }
          }
        } else {
          idx = typeof explicitIdx === "number"
            ? Math.max(0, Math.min(video.lines.length - 1, explicitIdx))
            : shFindLineIndexAtTime(video, clamped);
        }
        shadowingState.currentTime = clamped;
        shadowingState.autoPausedLineIdx = -1;
        shadowingState.activeIdx = idx;
        shadowingState.playbackLineIdx = idx;
        highlightShadowingActiveLine(idx, true);

        const seekEl = document.getElementById("shSeekRange");
        const clockEl = document.getElementById("shTimeClock");
        if (seekEl) seekEl.value = String(clamped);
        if (clockEl) clockEl.textContent = `${formatShClock(clamped)} / ${video.durationLabel}`;

        if (shadowingState.useTtsFallback) {
          if (keepPlaying) shSpeakLineTts(idx);
          return;
        }
        if (!shadowingState.ytReady || !shadowingState.ytPlayer || typeof shadowingState.ytPlayer.seekTo !== "function") {
          if (keepPlaying) {
            shadowingState.started = true;
            shadowingState.pendingPlay = true;
          }
          syncShadowingPlayerOverlays();
          syncShadowingControlsUi();
          return;
        }
        try {
          if (keepPlaying) {
            shIssueYtPlay(shadowingState.ytPlayer, clamped);
            shadowingState.started = true;
            shadowingState.playing = true;
            startShadowingPoll();
          } else {
            shadowingState.seekTargetSec = clamped;
            shadowingState.seekGuardUntil = Date.now() + 900;
            shadowingState.ytPlayer.seekTo(clamped, true);
          }
          syncShadowingPlayerOverlays();
          syncShadowingControlsUi();
        } catch (err) {}
      }

      function shJumpToLine(idx, shouldPlay = true) {
        const video = getActiveShadowingVideo();
        if (!video || !video.lines.length) return;
        const clampedIdx = Math.max(0, Math.min(video.lines.length - 1, idx));
        shadowingState.activeIdx = clampedIdx;
        shadowingState.playbackLineIdx = clampedIdx;
        shadowingState.autoPausedLineIdx = -1;
        shSeekTo(video.lines[clampedIdx].start, shouldPlay, clampedIdx);
      }

      function shStepDictationQuestion(delta) {
        const video = getActiveShadowingVideo();
        if (!video || !video.lines.length) return;
        const nextIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx + delta));
        if (nextIdx === shadowingState.dictIdx) {
          shJumpToLine(nextIdx, true);
          return;
        }
        shadowingState.dictIdx = nextIdx;
        shadowingState.dictInput = "";
        shadowingState.dictErrorMsg = "";
        shadowingState.dictChecked = false;
        shadowingState.dictHintLevel = 0;
        if (shadowingState.dictStarted && !shadowingState.dictFinished) {
          renderShadowingRightPane();
        }
        shJumpToLine(nextIdx, true);
      }

      function shPrevLine() {
        if (shadowingState.mode === "dictation") {
          shStepDictationQuestion(-1);
          return;
        }
        shJumpToLine(shadowingState.activeIdx - 1, true);
      }

      function shNextLine() {
        if (shadowingState.mode === "dictation") {
          shStepDictationQuestion(1);
          return;
        }
        shJumpToLine(shadowingState.activeIdx + 1, true);
      }

      function shReplayCurrentLine() {
        const idx = shadowingState.mode === "dictation" ? shadowingState.dictIdx : shadowingState.activeIdx;
        if (shadowingState.mode === "dictation" && shadowingState.dictStarted && !shadowingState.dictFinished) {
          shadowingState.dictReplays += 1;
          renderShadowingRightPane();
        }
        shJumpToLine(idx, true);
      }

      function syncShadowingPlayerOverlays() {
        const startOv = document.getElementById("shStartOverlay");
        const curtainEl = document.getElementById("shVideoCurtain");
        const ttsStage = document.getElementById("shTtsStage");
        const fallbackBanner = document.getElementById("shFallbackBanner");
        if (startOv) startOv.classList.toggle("hidden", shadowingState.started || shadowingState.hideVideo || shadowingState.useTtsFallback);
        if (curtainEl) curtainEl.classList.toggle("hidden", !shadowingState.hideVideo);
        if (ttsStage) ttsStage.classList.toggle("hidden", !shadowingState.useTtsFallback || shadowingState.hideVideo);
        if (fallbackBanner) fallbackBanner.classList.toggle("hidden", !shadowingState.useTtsFallback);
      }

      function syncShadowingControlsUi() {
        const video = getActiveShadowingVideo();
        const headerHost = document.getElementById("shHeaderBar");
        if (headerHost && video) headerHost.innerHTML = renderShadowingHeaderHtml(video);

        const playBtn = document.getElementById("shBtnPlayPause");
        if (playBtn) {
          playBtn.innerHTML = shadowingState.playing
            ? "⏸ Tạm dừng"
            : (shadowingState.pendingPlay && !shadowingState.useTtsFallback
              ? "Đang kết nối YouTube..."
              : (shadowingState.started ? "▶ Phát tiếp" : "▶ Bắt đầu"));
          playBtn.setAttribute("aria-pressed", String(shadowingState.playing));
        }
        const apBtn = document.getElementById("shBtnAutoPause");
        if (apBtn) {
          apBtn.setAttribute("aria-pressed", String(shadowingState.autoPause));
          apBtn.textContent = `${shadowingState.autoPause ? "✓ " : ""}⏸ Tự ngắt cuối câu`;
        }
        const loopBtn = document.getElementById("shBtnLoop");
        if (loopBtn) {
          loopBtn.setAttribute("aria-pressed", String(shadowingState.loopLine));
          loopBtn.textContent = `${shadowingState.loopLine ? "✓ " : ""}🔁 Lặp liên tục`;
        }
        const pyBtn = document.getElementById("shBtnPinyin");
        if (pyBtn) {
          pyBtn.setAttribute("aria-pressed", String(shadowingState.showPinyin));
          pyBtn.textContent = `${shadowingState.showPinyin ? "✓ " : ""}拼 Pinyin`;
        }
        const viBtn = document.getElementById("shBtnVi");
        if (viBtn) {
          viBtn.setAttribute("aria-pressed", String(shadowingState.showVi));
          viBtn.textContent = `${shadowingState.showVi ? "✓ " : ""}文A Bản dịch`;
        }
        const rateBtn = document.getElementById("shBtnRate");
        if (rateBtn) rateBtn.textContent = `Tốc độ: ${shadowingState.rate}x`;

        const pauseHint = document.getElementById("shPauseHint");
        if (pauseHint) {
          const isApPaused = shadowingState.autoPausedLineIdx >= 0 && !shadowingState.playing;
          pauseHint.classList.toggle("hidden", !isApPaused);
        }
        const recHost = document.getElementById("shRecorderCard");
        if (recHost) recHost.innerHTML = renderShadowingRecorderInnerHtml();
      }

      async function toggleShadowingRecord() {
        if (shadowingState.recActive) {
          stopShadowingRecorder();
          syncShadowingControlsUi();
          return;
        }
        shadowingState.recError = "";
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
          shadowingState.recError = "Trình duyệt chưa hỗ trợ ghi âm trực tiếp.";
          syncShadowingControlsUi();
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          shadowingState.recStream = stream;
          shadowingState.recChunks = [];
          shadowingState.recStartedAt = Date.now();
          shadowingState.recDurationSec = 0;
          const mr = new MediaRecorder(stream);
          shadowingState.mediaRecorder = mr;
          mr.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) shadowingState.recChunks.push(ev.data);
          };
          mr.onstop = () => {
            if (shadowingState.recTimerId) {
              clearInterval(shadowingState.recTimerId);
              shadowingState.recTimerId = null;
            }
            if (shadowingState.recBlobUrl) {
              try { URL.revokeObjectURL(shadowingState.recBlobUrl); } catch (e) {}
            }
            const blob = new Blob(shadowingState.recChunks, { type: mr.mimeType || "audio/webm" });
            shadowingState.recBlobUrl = URL.createObjectURL(blob);
            shadowingState.recDurationSec = Math.max(1, Math.round((Date.now() - shadowingState.recStartedAt) / 1000));
            shadowingState.recActive = false;
            if (shadowingState.recStream) {
              shadowingState.recStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
              shadowingState.recStream = null;
            }
            announceShadowingStatus(`Đã thu âm xong ${shadowingState.recDurationSec} giây.`);
            syncShadowingControlsUi();
          };
          shadowingState.recActive = true;
          shadowingState.recTimerId = setInterval(() => {
            shadowingState.recDurationSec = Math.floor((Date.now() - shadowingState.recStartedAt) / 1000);
            const timerEl = document.getElementById("shRecLiveClock");
            if (timerEl) timerEl.textContent = formatShClock(shadowingState.recDurationSec);
          }, 500);
          mr.start();
          announceShadowingStatus("Đang thu âm giọng nói của bạn.");
          syncShadowingControlsUi();
        } catch (err) {
          shadowingState.recActive = false;
          shadowingState.recError = "Chưa cấp quyền micro trên trình duyệt — hãy cho phép micro ở thanh địa chỉ rồi thử lại.";
          syncShadowingControlsUi();
        }
      }

      function playShadowingSelfAudio() {
        if (!shadowingState.recBlobUrl) return;
        if (shadowingState.recAudioEl) {
          try { shadowingState.recAudioEl.pause(); } catch (e) {}
        }
        const a = new Audio(shadowingState.recBlobUrl);
        shadowingState.recAudioEl = a;
        a.play().catch(() => {});
      }

      function playShadowingCompare() {
        const video = getActiveShadowingVideo();
        if (!video) return;
        const idx = shadowingState.mode === "dictation" ? shadowingState.dictIdx : shadowingState.activeIdx;
        shPause(false);
        shSpeakLineTts(idx, {
          onComplete: () => {
            if (shadowingState.recBlobUrl) setTimeout(playShadowingSelfAudio, 250);
          },
        });
      }

      function runShadowingSpeechCheck() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const video = getActiveShadowingVideo();
        const curLine = video && video.lines[shadowingState.activeIdx];
        if (!curLine) return;
        if (!SR) {
          shadowingState.speechFeedback = "Trình duyệt này chưa hỗ trợ nhận diện giọng nói (dùng Chrome/Edge trực tuyến để chấm phát âm tự động).";
          syncShadowingControlsUi();
          return;
        }
        shPause(false);
        shadowingState.speechChecking = true;
        shadowingState.speechFeedback = "Đang nghe giọng đọc tiếng Trung của bạn...";
        syncShadowingControlsUi();
        try {
          const recog = new SR();
          recog.lang = "zh-CN";
          recog.interimResults = false;
          recog.maxAlternatives = 1;
          recog.onresult = (ev) => {
            const heard = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
            const targetNorm = normalizeZh(curLine.hanzi);
            const heardNorm = normalizeZh(heard);
            let hits = 0;
            Array.from(targetNorm).forEach((ch) => {
              if (heardNorm.includes(ch)) hits += 1;
            });
            const pct = targetNorm.length ? Math.round((hits / targetNorm.length) * 100) : 0;
            shadowingState.speechChecking = false;
            shadowingState.speechTranscript = heard;
            shadowingState.speechScore = pct;
            shadowingState.speechFeedback = `Nghe được: “${heard}” · Độ khớp: ${pct}%`;
            if (pct >= 75) addXp(10);
            syncShadowingControlsUi();
          };
          recog.onerror = () => {
            shadowingState.speechChecking = false;
            shadowingState.speechFeedback = "Không thu được giọng nói rõ ràng, hãy thử nói lại sát micro hơn.";
            syncShadowingControlsUi();
          };
          recog.onend = () => {
            if (shadowingState.speechChecking) {
              shadowingState.speechChecking = false;
              syncShadowingControlsUi();
            }
          };
          recog.start();
        } catch (err) {
          shadowingState.speechChecking = false;
          shadowingState.speechFeedback = "Không thể khởi động nhận diện giọng nói.";
          syncShadowingControlsUi();
        }
      }

      function renderShadowingHeaderHtml(video) {
        const vCount = getShadowingVideos().length;
        const isSh = shadowingState.mode === "shadowing";
        return `
          <div class="sh-topbar-left">
            ${vCount > 1
              ? `<button type="button" class="btn-pill" data-sh-action="library" style="min-height:40px;">← Thư viện</button>`
              : `<span class="sh-crumb-pill">Shadowing · ${escapeHtml(video.level)}</span>`}
            <div class="sh-mode-switch" role="tablist" aria-label="Chế độ luyện Video Shadowing">
              <button type="button" role="tab" aria-selected="${isSh}" aria-controls="shRightPane" class="sh-mode-btn ${isSh ? "active" : ""}" data-sh-mode="shadowing">Bắt chước phát âm</button>
              <button type="button" role="tab" aria-selected="${!isSh}" aria-controls="shRightPane" class="sh-mode-btn ${!isSh ? "active" : ""}" data-sh-mode="dictation">Nghe - Viết chính tả</button>
            </div>
          </div>
          <div class="sh-topbar-right">
            <button type="button" class="btn-pill sh-hide-vid-btn ${shadowingState.hideVideo ? "active" : ""}" data-sh-action="toggle-hide-video" aria-pressed="${shadowingState.hideVideo}">
              ${shadowingState.hideVideo ? "Hiện video" : "Ẩn video"}
            </button>
            <button type="button" class="btn-pill soft-btn ${shadowingState.showShortcuts ? "soft-active" : ""}" data-sh-action="toggle-shortcuts" aria-expanded="${shadowingState.showShortcuts}" style="min-height:40px;">Phím tắt</button>
          </div>
        `;
      }

      function renderShadowingRecorderInnerHtml() {
        const sf = shadowingState.speechFeedback || "";
        const sfCls = shadowingState.speechChecking
          ? "sh-status-box"
          : (typeof shadowingState.speechScore === "number" && shadowingState.speechScore >= 75 ? "sh-status-box ok" : "sh-status-box warn");
        const sfIcon = shadowingState.speechChecking
          ? "ℹ️"
          : (typeof shadowingState.speechScore === "number" && shadowingState.speechScore >= 75 ? "✓" : "!");
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:15px;">Nhại theo &amp; So sánh giọng</strong>
            ${shadowingState.recActive
              ? `<span class="sh-crumb-pill" style="background:var(--danger-soft);border-color:var(--danger-border);color:var(--danger);"><span class="sh-rec-dot" aria-hidden="true"></span> Đang thu âm <span id="shRecLiveClock">${formatShClock(shadowingState.recDurationSec)}</span></span>`
              : (shadowingState.recBlobUrl
                ? `<span class="sh-crumb-pill" style="background:var(--success-soft);border-color:var(--success-border);color:var(--success);">✓ Đã thu xong (${shadowingState.recDurationSec}s)</span>`
                : "")}
          </div>
          <div class="sh-caption">Bản thu chỉ lưu tạm trên máy bạn.</div>
          <div class="sh-rec-row">
            <button type="button" class="sh-transport-btn sh-rec-btn ${shadowingState.recActive ? "recording" : ""}" data-sh-action="record-toggle">
              ${shadowingState.recActive ? "⏹ Dừng thu" : "Thu âm nhại lại"}
            </button>
            ${shadowingState.recBlobUrl ? `
              <button type="button" class="sh-transport-btn" data-sh-action="play-self">Nghe giọng mình</button>
              <button type="button" class="sh-transport-btn" data-sh-action="play-compare">Mẫu → Mình</button>
              <button type="button" class="sh-toggle-pill" data-sh-action="record-clear" title="Xóa bản thu hiện tại">✕ Xóa bản thu</button>
            ` : ""}
            <button type="button" class="sh-transport-btn" data-sh-action="speech-check" ${shadowingState.speechChecking ? "disabled" : ""}>
              ${shadowingState.speechChecking ? "Đang nghe..." : "Chấm phát âm"}
            </button>
          </div>
          ${shadowingState.recError ? `<div class="sh-status-box err" role="alert">${escapeHtml(shadowingState.recError)}</div>` : ""}
          ${sf ? `<div class="${sfCls}" role="status"><strong>${sfIcon}</strong> ${escapeHtml(sf)}</div>` : ""}
        `;
      }

      function renderShadowingVocabStripHtml(video) {
        if (!video || !Array.isArray(video.keyVocab) || !video.keyVocab.length) return "";
        return `
          <summary>
            <span>Từ vựng trọng điểm trong video (${video.keyVocab.length} từ)</span>
            <span class="sh-caption" style="display:inline-flex;align-items:center;gap:6px;">Bấm để mở/thu gọn · Lưu ⭐ vào Sổ tay <span class="sh-accordion-arrow" aria-hidden="true">▼</span></span>
          </summary>
          <div class="sh-vocab-strip">
            ${video.keyVocab.map((w) => {
              const isSaved = state.savedWords.some((sw) => sw.hanzi === w.hanzi);
              const payload = escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi }));
              return `
                <div class="sh-vocab-chip">
                  <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" style="min-width:32px;min-height:32px;" aria-label="Nghe ${escapeHtml(w.hanzi)}">🔊</button>
                  <strong class="zh" style="font-size:16px;">${renderColoredHanzi(w.hanzi, w.pinyin)}</strong>
                  <span class="sh-caption">${escapeHtml(w.pinyin)}</span>
                  <span style="font-size:13.5px;">· ${escapeHtml(w.vi)}</span>
                  <button type="button" class="star-btn ${isSaved ? "saved" : ""}" data-save-word="${payload}" style="min-width:32px;min-height:32px;" title="Lưu vào Sổ tay" aria-label="Lưu ${escapeHtml(w.hanzi)} vào Sổ tay">${isSaved ? "★" : "☆"}</button>
                </div>
              `;
            }).join("")}
          </div>
        `;
      }

      function renderShadowingTranscriptHtml(video) {
        const total = video.lines.length;
        const pct = total ? Math.round(((shadowingState.activeIdx + 1) / total) * 100) : 0;
        return `
          <div class="sh-transcript-head">
            <div>
              <strong style="font-size:16px;">Phụ đề đồng bộ</strong>
              <div class="sh-caption">Bấm câu để nghe lại, bấm chữ để tra.</div>
            </div>
            <span id="shActiveLineBadge" class="sh-crumb-pill">Câu ${shadowingState.activeIdx + 1} / ${total}</span>
          </div>
          <div class="sh-progress-track" aria-hidden="true">
            <div id="shLineProgressFill" class="sh-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="sh-transcript-list" id="shTranscriptList">
            ${video.lines.map((ln, idx) => {
              const isAct = idx === shadowingState.activeIdx;
              return `
                <div class="sh-line-item ${isAct ? "active" : ""}" data-sh-line="${idx}" tabindex="0" aria-current="${isAct ? "true" : "false"}">
                  <div class="sh-line-top">
                    <span class="sh-line-time">Câu ${idx + 1} · ${formatShClock(ln.start)}</span>
                    <button type="button" class="sh-line-loop-btn" data-sh-line-loop="${idx}" title="Lặp câu ${idx + 1}" aria-label="Lặp câu ${idx + 1}">Lặp</button>
                  </div>
                  <div class="sh-line-zh zh">${renderColoredHanzi(ln.hanzi, ln.pinyin)}</div>
                  ${shadowingState.showPinyin ? `<div class="sh-line-py">${escapeHtml(ln.pinyin)}</div>` : ""}
                  ${shadowingState.showVi ? `<div class="sh-line-vi">${escapeHtml(ln.vi)}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `;
      }

      function shCheckDictation() {
        const video = getActiveShadowingVideo();
        if (!video) return;
        const curLine = video.lines[shadowingState.dictIdx];
        if (!curLine) return;
        const userNorm = normalizeZh(shadowingState.dictInput);
        if (!userNorm) {
          shadowingState.dictErrorMsg = "Bạn chưa nhập câu trả lời — hãy bấm Nghe câu này rồi gõ chữ Hán vào ô trên, hoặc bấm Gợi ý để xem Pinyin.";
          renderShadowingRightPane();
          setTimeout(() => document.getElementById("shDictInput")?.focus(), 20);
          return;
        }
        shadowingState.dictErrorMsg = "";
        const targetNorm = normalizeZh(curLine.hanzi);
        const exact = userNorm === targetNorm;
        shadowingState.dictChecked = true;
        if (!exact) shadowingState.dictErrors += 1;
        else addXp(5);
        shadowingState.dictResults[shadowingState.dictIdx] = {
          exact,
          userText: shadowingState.dictInput,
        };
        announceShadowingStatus(exact ? "Chính xác hoàn toàn." : "Chưa khớp hoàn toàn, hãy xem đối chiếu từng chữ.");
        renderShadowingRightPane();
      }

      function shFinishOrNextDictation() {
        const video = getActiveShadowingVideo();
        if (!video) return;
        if (shadowingState.dictIdx + 1 < video.lines.length) {
          shadowingState.dictIdx += 1;
          shadowingState.dictInput = "";
          shadowingState.dictErrorMsg = "";
          shadowingState.dictChecked = false;
          shadowingState.dictHintLevel = 0;
          renderShadowingRightPane();
          shJumpToLine(shadowingState.dictIdx, true);
          setTimeout(() => document.getElementById("shDictInput")?.focus(), 40);
          return;
        }
        const total = video.lines.length;
        const correctCount = Object.values(shadowingState.dictResults).filter((r) => r && r.exact).length;
        const scorePct = total ? Math.round((correctCount / total) * 100) : 0;
        if (!state.shadowingProgress || typeof state.shadowingProgress !== "object") {
          state.shadowingProgress = {};
        }
        const prev = state.shadowingProgress[video.id] || {};
        state.shadowingProgress[video.id] = {
          lastDictScorePct: scorePct,
          bestScorePct: Math.max(Number(prev.bestScorePct) || 0, scorePct),
          completedAt: new Date().toISOString(),
        };
        shadowingState.dictFinished = true;
        addXp(25);
        saveState();
        renderShadowingRightPane();
      }

      function renderShadowingDictationHtml(video) {
        const prog = (state.shadowingProgress && state.shadowingProgress[video.id]) || {};
        const prevScoreText = typeof prog.lastDictScorePct === "number" ? `${prog.lastDictScorePct}%` : "—";
        const total = video.lines.length;
        const curLine = video.lines[shadowingState.dictIdx] || video.lines[0];
        const res = shadowingState.dictResults[shadowingState.dictIdx];

        const metricsHtml = `
          <div class="sh-dict-metrics">
            <div class="sh-metric-box">
              <div class="sh-metric-val" style="color:var(--danger);">${shadowingState.dictErrors}</div>
              <div class="sh-metric-lbl">Lỗi sai</div>
            </div>
            <div class="sh-metric-box">
              <div class="sh-metric-val">${shadowingState.dictReplays}</div>
              <div class="sh-metric-lbl">Lượt phát lại</div>
            </div>
            <div class="sh-metric-box">
              <div class="sh-metric-val" style="color:var(--primary);">${prevScoreText}</div>
              <div class="sh-metric-lbl">Điểm lần trước</div>
            </div>
          </div>
        `;

        if (!shadowingState.dictStarted) {
          return `
            <div style="display:flex;flex-direction:column;gap:16px;">
              <div>
                <strong style="font-size:16px;">Chế độ Nghe - Viết chính tả</strong>
                <div class="sh-caption" style="margin-top:4px;">Phụ đề được ẩn hoàn toàn để bạn rèn phản xạ nghe thực tế từng câu (${total} câu).</div>
              </div>
              ${metricsHtml}
              <div style="padding:20px;border:2px dashed var(--border-soft);border-radius:12px;background:var(--bg-subtle);text-align:center;">
                <p style="font-size:14.5px;margin:0 0 12px;">Bấm <strong>Bắt đầu chính tả</strong> để nghe từng câu và gõ lại chữ Hán.</p>
                <button type="button" class="sh-start-cta" data-sh-action="dict-start">▶ Bắt đầu chính tả</button>
              </div>
            </div>
          `;
        }

        if (shadowingState.dictFinished) {
          const correctCount = Object.values(shadowingState.dictResults).filter((r) => r && r.exact).length;
          const pct = total ? Math.round((correctCount / total) * 100) : 0;
          return `
            <div style="display:flex;flex-direction:column;gap:16px;">
              <strong style="font-size:16px;">Hoàn thành bài chính tả!</strong>
              ${metricsHtml}
              <div style="padding:20px;border:2px solid var(--border);border-radius:12px;background:var(--bg-subtle);text-align:center;">
                <div style="font-size:28px;font-weight:900;color:var(--primary);">${correctCount} / ${total} câu đúng (${pct}%)</div>
                <p class="sh-caption" style="margin:8px 0 16px;">✓ Đã cộng +25 XP và lưu điểm vào hồ sơ học của bạn.</p>
                <div class="toolbar-row" style="justify-content:center;">
                  <button type="button" class="sh-primary-cta" data-sh-action="dict-restart">↻ Làm lại từ đầu</button>
                  <button type="button" class="sh-transport-btn" data-sh-mode="shadowing">Quay lại Shadowing</button>
                </div>
              </div>
            </div>
          `;
        }

        const firstTwoChars = Array.from(curLine.hanzi).slice(0, 2).join("");
        const hasErr = Boolean(shadowingState.dictErrorMsg);
        const describedBy = hasErr ? "shDictHelp shDictErr" : "shDictHelp";
        return `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:16px;">Câu ${shadowingState.dictIdx + 1} / ${total}</strong>
              <span class="sh-crumb-pill">${formatShClock(curLine.start)} – ${formatShClock(curLine.end)}</span>
            </div>
            ${metricsHtml}
            <div class="toolbar-row">
              <button type="button" class="sh-transport-btn" data-sh-action="dict-play">Nghe câu này (R)</button>
              <button type="button" class="sh-transport-btn" data-sh-action="dict-hint">Gợi ý (${shadowingState.dictHintLevel}/2)</button>
            </div>
            ${shadowingState.dictHintLevel >= 1 ? `<div class="sh-status-box"><strong>Pinyin:</strong> ${escapeHtml(curLine.pinyin)}${shadowingState.dictHintLevel >= 2 ? `<br/><strong>Mở đầu:</strong> <span class="zh">${escapeHtml(firstTwoChars)}...</span> · ${escapeHtml(curLine.vi)}` : ""}</div>` : ""}
            <div>
              <label class="sh-field-label" for="shDictInput">Câu tiếng Trung bạn nghe được</label>
              <div id="shDictHelp" class="sh-field-help">Gõ chữ Hán Giản thể (có thể bỏ qua dấu câu). Nhấn phím R để nghe lại câu.</div>
              <input type="text" class="text-input zh" id="shDictInput" value="${escapeHtml(shadowingState.dictInput)}" placeholder="Ví dụ: 不够自信的新同学" aria-describedby="${describedBy}" aria-invalid="${hasErr ? "true" : "false"}" style="margin:0;font-size:18px;" />
              ${hasErr ? `<div id="shDictErr" class="sh-field-error" role="alert">${escapeHtml(shadowingState.dictErrorMsg)}</div>` : ""}
            </div>
            <div class="toolbar-row">
              ${!shadowingState.dictChecked
                ? `<button type="button" class="sh-primary-cta" data-sh-action="dict-check">✓ Kiểm tra đáp án</button>`
                : `<button type="button" class="sh-primary-cta" data-sh-action="dict-next">${shadowingState.dictIdx + 1 < total ? "Câu tiếp theo →" : "Xem kết quả"}</button>`}
            </div>
            ${shadowingState.dictChecked && res ? `
              <div class="sh-status-box ${res.exact ? "ok" : "err"}" role="status">
                <div style="font-weight:800;font-size:14px;margin-bottom:6px;">
                  ${res.exact ? "✓ Chính xác hoàn toàn! (+5 XP)" : "✕ Chưa khớp hoàn toàn — chữ xanh là đúng, chữ đỏ là phần thiếu/sai:"}
                </div>
                <div class="zh" style="font-size:20px;line-height:1.5;color:var(--ink-900);">${computeCharDiffHtml(res.userText, curLine.hanzi)}</div>
                <div class="sh-caption" style="margin-top:6px;">${escapeHtml(curLine.pinyin)} — ${escapeHtml(curLine.vi)}</div>
              </div>
            ` : ""}
          </div>
        `;
      }

      function renderShadowingRightPane() {
        const rightPane = document.getElementById("shRightPane");
        const video = getActiveShadowingVideo();
        if (!rightPane || !video) return;
        rightPane.innerHTML = shadowingState.mode === "dictation"
          ? renderShadowingDictationHtml(video)
          : renderShadowingTranscriptHtml(video);
      }

      function getShLevelClass(lvl) {
        if (lvl === "HSK 1") return "lvl-hsk1";
        if (lvl === "HSK 2") return "lvl-hsk2";
        if (lvl === "HSK 3") return "lvl-hsk3";
        if (lvl === "HSK 4") return "lvl-hsk4";
        return "lvl-hsk1";
      }

      function renderShadowingLibraryHtml() {
        const allVideos = getShadowingVideos();
        const totalLines = allVideos.reduce((acc, v) => acc + (Array.isArray(v.lines) ? v.lines.length : 0), 0);
        const counts = {
          all: allVideos.length,
          "HSK 1": allVideos.filter((v) => v.level === "HSK 1").length,
          "HSK 2": allVideos.filter((v) => v.level === "HSK 2").length,
          "HSK 3": allVideos.filter((v) => v.level === "HSK 3").length,
          "HSK 4": allVideos.filter((v) => v.level === "HSK 4").length,
        };
        const activeFilter = counts[shadowingState.levelFilter] !== undefined ? shadowingState.levelFilter : "all";
        const filtered = activeFilter === "all" ? allVideos : allVideos.filter((v) => v.level === activeFilter);
        const progMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
        const doneFiltered = filtered.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;

        const levelMeta = {
          all: "Toàn bộ video được trích và đồng bộ phụ đề chuẩn từng giây cấp độ HSK 1–4, sắp xếp từ dễ đến nâng cao.",
          "HSK 1": "HSK 1 · Nhập môn: Hội thoại sinh hoạt & kỹ năng an toàn hằng ngày, câu ngắn dễ bắt nhịp (~1:30–2:05).",
          "HSK 2": "HSK 2 · Sơ trung: Tình huống đời sống thực tế (sức khỏe, đi lại, cảm xúc), từ vựng giao tiếp thông dụng.",
          "HSK 3": "HSK 3 · Trung cấp: Hội thoại dài & truyện đọc chậm giàu biểu cảm, giúp luyện sức bền nghe hiểu (đến 87 câu).",
          "HSK 4": "HSK 4 · Trung cao cấp: Podcast & truyện kể đời sống tự nhiên (việc làm, mua sắm, cuối tuần, thời tiết).",
        };

        const resumeVid = (shadowingState.lastOpenedVideoId && allVideos.find((v) => v.id === shadowingState.lastOpenedVideoId))
          || filtered[0]
          || allVideos[0];
        const resumeLabel = shadowingState.lastOpenedVideoId && resumeVid ? "Xem tiếp video gần nhất" : "Bắt đầu video đầu tiên";
        const doneAll = allVideos.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;
        const filterTabs = [
          { key: "all", label: "Tất cả" },
          { key: "HSK 1", label: "HSK 1" },
          { key: "HSK 2", label: "HSK 2" },
          { key: "HSK 3", label: "HSK 3" },
          { key: "HSK 4", label: "HSK 4" },
        ];

        return `
          <div class="tdh-page">
            <div class="tdh-pagehead">
              <div>
                <h1 class="tdh-h2"><span class="tdh-seal ink">听</span>Shadowing</h1>
                <p>${allVideos.length} video HSK 1 đến 4. Nghe từng câu rồi nói lại theo. Đã luyện ${doneAll}/${allVideos.length}.</p>
              </div>
              ${resumeVid ? `<button type="button" class="tdh-cta" data-sh-open-video="${escapeHtml(resumeVid.id)}">${escapeHtml(resumeLabel)}</button>` : ""}
            </div>
            <div class="tdh-filter" role="tablist" aria-label="Lọc video theo cấp">
              ${filterTabs.map((t) => `<button type="button" role="tab" class="${activeFilter === t.key ? "active" : ""}" data-sh-level="${escapeHtml(t.key)}" aria-selected="${activeFilter === t.key ? "true" : "false"}">${escapeHtml(t.label)}</button>`).join("")}
            </div>
            <div class="sh-library-grid tdh-sh-grid">
              ${filtered.map((v) => {
                const prog = progMap[v.id] || {};
                const lvlCls = getShLevelClass(v.level);
                const hasScore = typeof prog.bestScorePct === "number";
                return `
                  <button type="button" class="tdh-sh-card" data-sh-open-video="${escapeHtml(v.id)}">
                    <span class="tdh-ex-top"><span class="sh-level-badge ${lvlCls}">${escapeHtml(v.level)}</span><span class="tdh-ex-meta">${escapeHtml(v.durationLabel)}, ${v.lines.length} câu</span></span>
                    <span class="tdh-sh-zh zh">${escapeHtml(v.titleZh)}</span>
                    <span class="tdh-sh-vi">${escapeHtml(v.titleVi)}</span>
                    <span class="tdh-ex-status ${hasScore ? "pass" : ""}">${hasScore ? `Chính tả đạt ${prog.bestScorePct}%` : "Chưa luyện"}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }

      function renderShadowingView(forceRebuild = false) {
        const host = document.getElementById("viewShadowing");
        if (!host) return;
        const videos = getShadowingVideos();
        if (!videos.length) {
          host.innerHTML = `<div class="sh-card" style="min-height:520px;display:grid;place-items:center;text-align:center;padding:32px;"><div><strong style="font-size:16px;">Đang tải dữ liệu Video Shadowing...</strong><div class="sh-caption" style="margin-top:6px;">Chuẩn bị phụ đề đồng bộ và từ vựng trọng điểm</div></div></div>`;
          return;
        }
        if (shadowingState.subView === "library") {
          teardownShadowingPlayback(true);
          host.innerHTML = renderShadowingLibraryHtml();
          return;
        }
        const video = getActiveShadowingVideo();
        const curLine = video.lines[shadowingState.activeIdx] || video.lines[0];
        const alreadyMounted = !forceRebuild && document.getElementById("shPlayerShell") && shadowingState.mountedVideoId === video.id;
        if (alreadyMounted) {
          syncShadowingPlayerOverlays();
          syncShadowingControlsUi();
          renderShadowingRightPane();
          return;
        }

        host.innerHTML = `
          <div id="shLiveStatus" class="sr-only" aria-live="polite">${escapeHtml(shadowingState.liveAnnouncement)}</div>
          <div id="shHeaderBar" class="sh-topbar">${renderShadowingHeaderHtml(video)}</div>
          <div id="shShortcutsBar" class="sh-shortcuts-drawer ${shadowingState.showShortcuts ? "" : "hidden"}">
            <span><span class="sh-kbd">Space</span> Phát / Tạm dừng</span>
            <span><span class="sh-kbd">←</span> / <span class="sh-kbd">→</span> Câu trước / Câu sau</span>
            <span><span class="sh-kbd">R</span> Nghe lại câu hiện tại</span>
            <span><span class="sh-kbd">P</span> Bật / Tắt Pinyin</span>
            <span><span class="sh-kbd">V</span> Bật / Tắt Bản dịch</span>
          </div>
          <div id="shPlayerShell" class="sh-studio-grid">
            <div class="sh-player-col">
              <div class="sh-card">
                <div class="sh-video-header">
                  <div class="sh-video-title-row">
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                      <h2 class="sh-video-h2 zh">${escapeHtml(video.titleZh)}</h2>
                      <span class="sh-level-badge ${getShLevelClass(video.level)}">${escapeHtml(video.level)}</span>
                    </div>
                    ${getShadowingVideos().length > 1 ? `
                      <div class="sh-video-nav-mini">
                        <button type="button" class="sh-toggle-pill" data-sh-action="prev-video" title="Chuyển sang video trước">⏮ Video trước</button>
                        <button type="button" class="sh-toggle-pill" data-sh-action="next-video" title="Chuyển sang video tiếp theo">Video tiếp ⏭</button>
                      </div>
                    ` : ""}
                  </div>
                  <p class="sh-video-sub">
                    <span>${escapeHtml(video.titleVi)} · ${escapeHtml(video.channel)}</span>
                    <a class="sh-text-link" href="${escapeHtml(video.playlistUrl)}" target="_blank" rel="noopener noreferrer">${String(video.playlistUrl || "").includes("playlist?list=") ? "Playlist gốc ↗" : "Video gốc trên YouTube ↗"}</a>
                  </p>
                </div>
                <div class="sh-video-box">
                  <div id="shYtPlayerMount" class="sh-yt-mount"></div>
                  <div id="shTtsStage" class="sh-tts-stage ${shadowingState.useTtsFallback && !shadowingState.hideVideo ? "" : "hidden"}">
                    <span class="sh-crumb-pill">Giọng đọc máy</span>
                    <div id="shTtsStageZh" class="zh" style="font-size:22px;font-weight:800;line-height:1.45;">${escapeHtml(curLine.hanzi)}</div>
                    <div id="shTtsStagePy" class="sh-caption">${escapeHtml(curLine.pinyin)}</div>
                    <div id="shTtsStageVi" style="font-size:14.5px;font-style:italic;color:var(--ink-700);">${escapeHtml(curLine.vi)}</div>
                  </div>
                  <div id="shStartOverlay" class="sh-start-overlay ${shadowingState.started || shadowingState.hideVideo || shadowingState.useTtsFallback ? "hidden" : ""}">
                    <div class="sh-start-card">
                      <div class="zh" style="font-size:22px;font-weight:800;line-height:1.3;">${escapeHtml(video.titleZh)}</div>
                      <div style="font-size:14px;font-weight:700;color:var(--ink-500-aa);">${video.lines.length} câu chuẩn giáo trình · Tự ngắt cuối câu để nhại theo · ${video.durationLabel}</div>
                      <button type="button" class="sh-start-cta" data-sh-action="start-play">▶ Bắt đầu luyện Shadowing</button>
                    </div>
                  </div>
                  <div id="shVideoCurtain" class="sh-video-curtain ${shadowingState.hideVideo ? "" : "hidden"}">
                    <div style="font-size:32px;" aria-hidden="true">🎧</div>
                    <strong style="font-size:15px;">Đang ẩn video để tập trung luyện nghe</strong>
                    <button type="button" class="sh-transport-btn" data-sh-action="toggle-hide-video">Hiện lại video</button>
                  </div>
                </div>
                <div id="shFallbackBanner" class="sh-fallback-banner ${shadowingState.useTtsFallback ? "" : "hidden"}">
                  <span>Chưa tải được YouTube nên đang dùng giọng đọc máy.</span>
                  <span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    ${location.protocol !== "file:" ? '<button type="button" class="sh-toggle-pill" data-sh-action="retry-yt">Tải lại video YouTube</button>' : ""}
                    <a class="sh-text-link" href="https://www.youtube.com/watch?v=${escapeHtml(video.youtubeId)}" target="_blank" rel="noopener noreferrer">Mở trên YouTube ↗</a>
                  </span>
                </div>
                <div class="sh-seek-row">
                  <input type="range" id="shSeekRange" class="sh-seek-range" min="0" max="${video.durationSec}" step="0.1" value="${shadowingState.currentTime}" aria-label="Thanh tua tiến độ video" />
                  <span id="shTimeClock" class="sh-clock">${formatShClock(shadowingState.currentTime)} / ${video.durationLabel}</span>
                </div>
                <div id="shPauseHint" class="sh-pause-hint hidden" role="status">⏸ Đã tạm dừng cuối câu — Hãy đọc nhại lại thành tiếng, rồi nhấn <strong>Space</strong> hoặc <strong>▶ Phát tiếp</strong>!</div>
                <div class="sh-controls-wrap">
                  <div class="sh-transport-row">
                    <button type="button" class="sh-transport-btn" data-sh-action="prev" title="Câu trước (←)">⏮ Câu trước</button>
                    <button type="button" id="shBtnPlayPause" class="sh-primary-cta" data-sh-action="play-pause" aria-pressed="${shadowingState.playing}">${shadowingState.playing ? "⏸ Tạm dừng" : (shadowingState.started ? "▶ Phát tiếp" : "▶ Bắt đầu")}</button>
                    <button type="button" class="sh-transport-btn" data-sh-action="next" title="Câu sau (→)">⏭ Câu sau</button>
                    <button type="button" class="sh-transport-btn" data-sh-action="replay" title="Nghe lại câu hiện tại (R)">↺ Nghe lại</button>
                    <button type="button" id="shBtnRate" class="sh-transport-btn" data-sh-action="cycle-rate">Tốc độ: ${shadowingState.rate}x</button>
                  </div>
                  <div class="sh-toggles-row" role="group" aria-label="Tùy chọn hiển thị và nhịp đọc">
                    <button type="button" id="shBtnAutoPause" class="sh-toggle-pill" data-sh-action="toggle-autopause" aria-pressed="${shadowingState.autoPause}">${shadowingState.autoPause ? "✓ " : ""}⏸ Tự ngắt cuối câu</button>
                    <button type="button" id="shBtnLoop" class="sh-toggle-pill" data-sh-action="toggle-loop" aria-pressed="${shadowingState.loopLine}">${shadowingState.loopLine ? "✓ " : ""}🔁 Lặp liên tục</button>
                    <button type="button" id="shBtnPinyin" class="sh-toggle-pill" data-sh-action="toggle-pinyin" aria-pressed="${shadowingState.showPinyin}">${shadowingState.showPinyin ? "✓ " : ""}拼 Pinyin</button>
                    <button type="button" id="shBtnVi" class="sh-toggle-pill" data-sh-action="toggle-vi" aria-pressed="${shadowingState.showVi}">${shadowingState.showVi ? "✓ " : ""}文A Bản dịch</button>
                  </div>
                </div>
              </div>
              <div id="shRecorderCard" class="sh-card sh-recorder-card">${renderShadowingRecorderInnerHtml()}</div>
              <details id="shVocabStripCard" class="sh-card sh-accordion">${renderShadowingVocabStripHtml(video)}</details>
            </div>
            <div id="shRightPane" class="sh-card sh-transcript-card">
              ${shadowingState.mode === "dictation" ? renderShadowingDictationHtml(video) : renderShadowingTranscriptHtml(video)}
            </div>
          </div>
        `;
        mountShadowingPlayer(video);
      }

      /* ===== HSK 3.0 Mock Exam Center ("Luyện đề") ===== */
      const EXAM_DRAFT_KEY = "hoangu_exam_drafts_v1";
      const MAX_EXAM_HISTORY_PER_EXAM = 3;
      const examState = {
        subView: "library",
        filterLevel: "all",
        activeExamId: null,
        mode: "timed",
        activeSectionId: "listening",
        answers: {},
        flagged: {},
        revealed: {},
        selfChecks: {},
        submitted: false,
        result: null,
        reviewingHistoryId: null,
        reviewFilter: "all",
        remainingSec: 0,
        elapsedSec: 0,
        timerId: null,
        confirmSubmit: false,
        confirmReset: false,
        draftSavedAt: "",
        draftTimer: null,
        unpinnedParts: {},
        collapsedParts: {},
        audioPlaying: false,
        audioRate: 0.95,
        speakingQNum: null,
        speakingRepLabel: "",
        audioRunId: 0,
      };

      function sanitizeExamAnswers(ansObj) {
        const out = {};
        if (!ansObj || typeof ansObj !== "object") return out;
        Object.entries(ansObj).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          const str = String(v);
          if (!str.trim()) return;
          out[String(k)] = str.slice(0, 4000);
        });
        return out;
      }

      function sanitizeExamBoolMap(mapObj) {
        const out = {};
        if (!mapObj || typeof mapObj !== "object") return out;
        Object.entries(mapObj).forEach(([k, v]) => {
          if (v) out[String(k)] = true;
        });
        return out;
      }

      function sanitizeExamSelfChecks(scObj) {
        const out = {};
        if (!scObj || typeof scObj !== "object") return out;
        Object.entries(scObj).forEach(([k, v]) => {
          if (v === "pass" || v === "review") out[String(k)] = v;
        });
        return out;
      }

      function formatExDateTime(isoStr) {
        if (!isoStr) return "";
        const d = new Date(isoStr);
        if (Number.isNaN(d.getTime())) return "";
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const hh = String(d.getHours()).padStart(2, "0");
        const mi = String(d.getMinutes()).padStart(2, "0");
        return `${dd}/${mm} ${hh}:${mi}`;
      }

      function formatExClockShortTime(isoStr) {
        if (!isoStr) return "";
        const d = new Date(isoStr);
        if (Number.isNaN(d.getTime())) return "";
        return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      }

      function loadExamDrafts() {
        try {
          const raw = localStorage.getItem(EXAM_DRAFT_KEY);
          if (!raw) return {};
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
          const clean = {};
          Object.entries(parsed).forEach(([id, item]) => {
            if (!item || typeof item !== "object" || !item.examId) return;
            clean[id] = item;
          });
          return clean;
        } catch (e) {
          return {};
        }
      }

      function persistExamDrafts(map) {
        try {
          const keys = Object.keys(map || {});
          if (!keys.length) localStorage.removeItem(EXAM_DRAFT_KEY);
          else localStorage.setItem(EXAM_DRAFT_KEY, JSON.stringify(map));
        } catch (e) {}
      }

      function getAllExamDrafts() {
        return loadExamDrafts();
      }

      function getExamDraft(examId) {
        if (!examId) return null;
        const all = loadExamDrafts();
        return all[examId] || null;
      }

      function getLatestExamDraft() {
        const list = Object.values(loadExamDrafts());
        if (!list.length) return null;
        list.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
        return list[0] || null;
      }

      function clearExamDraft(examId) {
        if (!examId) return;
        if (examState.draftTimer && examState.activeExamId === examId) {
          clearTimeout(examState.draftTimer);
          examState.draftTimer = null;
        }
        const drafts = loadExamDrafts();
        if (drafts[examId]) {
          delete drafts[examId];
          persistExamDrafts(drafts);
        }
        if (examState.activeExamId === examId) {
          examState.draftSavedAt = "";
          syncExDraftStatusDom();
        }
      }

      function syncExDraftStatusDom() {
        const el = document.getElementById("exDraftStatus");
        if (!el) return;
        const hhmm = formatExClockShortTime(examState.draftSavedAt);
        el.textContent = hhmm ? `Đã lưu lúc ${hhmm}` : "Bài làm được lưu tự động";
      }

      function saveExamDraftNow(force = false) {
        if (!examState.activeExamId || examState.subView !== "exam" || examState.submitted) return false;
        const answers = sanitizeExamAnswers(examState.answers);
        const flagged = sanitizeExamBoolMap(examState.flagged);
        const revealed = sanitizeExamBoolMap(examState.revealed);
        const drafts = loadExamDrafts();
        const hasExisting = Boolean(drafts[examState.activeExamId]);
        const hasContent = Object.keys(answers).length > 0
          || Object.keys(flagged).length > 0
          || Object.keys(revealed).length > 0
          || examState.elapsedSec >= 10;
        if (!force && !hasContent && !hasExisting) return false;

        const examData = getActiveExamData();
        const meta = getExamMetaById(examState.activeExamId);
        const entries = examData ? flattenExamQuestions(examData) : [];
        const answeredCount = entries.length
          ? entries.filter((e) => {
              const v = answers[e.qNum];
              return v !== undefined && v !== null && String(v).trim().length > 0;
            }).length
          : Object.keys(answers).length;
        const totalCount = entries.length || Number(meta && meta.questionCount) || Object.keys(answers).length;
        const updatedAt = new Date().toISOString();

        drafts[examState.activeExamId] = {
          examId: examState.activeExamId,
          mode: examState.mode === "practice" ? "practice" : "timed",
          activeSectionId: examState.activeSectionId || "listening",
          answers,
          flagged,
          revealed,
          remainingSec: Math.max(0, Number(examState.remainingSec) || 0),
          elapsedSec: Math.max(0, Number(examState.elapsedSec) || 0),
          answeredCount,
          totalCount,
          updatedAt,
        };
        persistExamDrafts(drafts);
        examState.draftSavedAt = updatedAt;
        syncExDraftStatusDom();
        return true;
      }

      function scheduleSaveExamDraft() {
        if (examState.draftTimer) clearTimeout(examState.draftTimer);
        examState.draftTimer = setTimeout(() => {
          examState.draftTimer = null;
          saveExamDraftNow(false);
        }, 350);
      }

      function flushExamDraftNow() {
        if (examState.draftTimer) {
          clearTimeout(examState.draftTimer);
          examState.draftTimer = null;
        }
        saveExamDraftNow(false);
      }

      function getExamsManifestList() {
        return Array.isArray(window.HSK_EXAMS_MANIFEST) ? window.HSK_EXAMS_MANIFEST : [];
      }

      function getExamMetaById(examId) {
        return getExamsManifestList().find((m) => m.id === examId) || null;
      }

      function getActiveExamData() {
        if (!examState.activeExamId || !window.HSK_EXAMS_DATA) return null;
        return window.HSK_EXAMS_DATA[examState.activeExamId] || null;
      }

      function getExLevelClass(levelNum) {
        const n = Math.min(4, Math.max(1, Number(levelNum) || 1));
        return `ex-lvl-${n}`;
      }

      function getExNum(item) {
        return Number(item && (item.num ?? item.qNum ?? 0));
      }

      function getExInstruction(part) {
        return String((part && (part.instruction || part.instructions)) || "");
      }

      function getExExplain(item) {
        return String((item && (item.explainVi || item.explanation)) || "");
      }

      function countHanziChars(str) {
        const m = String(str || "").match(/[\u4e00-\u9fff]/g);
        return m ? m.length : 0;
      }

      function formatExClock(sec) {
        const s = Math.max(0, Math.floor(Number(sec) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
        return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
      }

      function flattenExamQuestions(examData) {
        const list = [];
        if (!examData || !Array.isArray(examData.sections)) return list;
        examData.sections.forEach((sec) => {
          (sec.parts || []).forEach((part) => {
            (part.items || []).forEach((item) => {
              list.push({
                secId: sec.id,
                secTitle: sec.title || sec.id,
                part,
                item,
                qNum: getExNum(item),
                qType: item.type || part.type || "mcq",
              });
            });
          });
        });
        return list;
      }

      function isExAnswered(qNum, qType) {
        const val = examState.answers[qNum];
        if (val === undefined || val === null) return false;
        return String(val).trim().length > 0;
      }

      function buildPartUsedOptionMap(part) {
        const map = {};
        if (!part || !Array.isArray(part.items)) return map;
        part.items.forEach((it) => {
          const qn = getExNum(it);
          const ans = String(examState.answers[qn] ?? "").trim().toUpperCase();
          if (!ans) return;
          if (!map[ans]) map[ans] = [];
          map[ans].push(qn);
        });
        return map;
      }

      function gradeExamItem(entry) {
        const { item, qNum, qType } = entry;
        const rawAns = String(examState.answers[qNum] ?? "").trim();
        if (qType === "mcq" || qType === "match") {
          const ok = rawAns !== "" && rawAns.toUpperCase() === String(item.answer || "").trim().toUpperCase();
          return { kind: "obj", ok, credit: ok ? 1 : 0, answered: rawAns !== "" };
        }
        if (qType === "fill_char") {
          const ok = rawAns !== "" && normalizeZh(rawAns) === normalizeZh(item.answer || "");
          return { kind: "obj", ok, credit: ok ? 1 : 0, answered: rawAns !== "" };
        }
        if (qType === "make_sentence") {
          const override = examState.selfChecks[qNum];
          const kwOk = Boolean(item.keyword && normalizeZh(rawAns).includes(normalizeZh(item.keyword)));
          const autoOk = countHanziChars(rawAns) >= 4 && kwOk;
          const ok = override ? override === "pass" : autoOk;
          return { kind: "self", ok, credit: ok ? 1 : 0, answered: rawAns !== "", kwOk };
        }
        if (qType === "essay") {
          const override = examState.selfChecks[qNum];
          const minC = Math.max(20, Number(item.minChars) || 80);
          const chars = countHanziChars(rawAns);
          const autoRatio = chars === 0 ? 0 : Math.min(1, chars / minC);
          const credit = override ? (override === "pass" ? 1 : 0.4) : autoRatio;
          const ok = override ? override === "pass" : (chars >= Math.round(minC * 0.6));
          return { kind: "self", ok, credit, answered: chars > 0, chars, minChars: minC };
        }
        return { kind: "obj", ok: false, credit: 0, answered: false };
      }

      function computeExamResult(meta, examData) {
        const entries = flattenExamQuestions(examData);
        const bySection = {};
        const perItem = {};
        (examData.sections || []).forEach((sec) => {
          bySection[sec.id] = {
            id: sec.id,
            title: sec.title || sec.id,
            total: 0,
            earned: 0,
            objCorrect: 0,
            objTotal: 0,
            hasSelf: false,
            score: 0,
          };
        });
        entries.forEach((entry) => {
          const g = gradeExamItem(entry);
          perItem[entry.qNum] = g;
          const secStat = bySection[entry.secId];
          if (secStat) {
            secStat.total += 1;
            secStat.earned += g.credit;
            if (g.kind === "obj") {
              secStat.objTotal += 1;
              if (g.ok) secStat.objCorrect += 1;
            } else {
              secStat.hasSelf = true;
            }
          }
        });
        let totalScore = 0;
        const sectionList = Object.values(bySection).map((st) => {
          st.score = st.total > 0 ? Math.round((st.earned / st.total) * 100) : 0;
          totalScore += st.score;
          return st;
        });
        const maxScore = Number(meta && meta.maxScore) || (sectionList.length * 100) || 200;
        const passScore = Number(meta && meta.passScore) || Math.round(maxScore * 0.6);
        return {
          totalScore,
          maxScore,
          passScore,
          passed: totalScore >= passScore,
          sectionList,
          perItem,
        };
      }

      function syncExTimerDom() {
        const el = document.getElementById("exTimerDisplay");
        if (!el) return;
        if (examState.submitted) {
          el.textContent = `${formatExClock(examState.elapsedSec)} (Đã nộp)`;
          el.classList.remove("warn");
          return;
        }
        if (examState.mode === "timed") {
          el.textContent = `Còn ${formatExClock(examState.remainingSec)}`;
          el.classList.toggle("warn", examState.remainingSec <= 300);
        } else {
          el.textContent = `Đã làm ${formatExClock(examState.elapsedSec)}`;
          el.classList.remove("warn");
        }
      }

      function startExamClock() {
        if (examState.timerId) {
          clearInterval(examState.timerId);
          examState.timerId = null;
        }
        if (examState.submitted) return;
        examState.timerId = setInterval(() => {
          if (state.view !== "exams" || examState.subView !== "exam" || examState.submitted) return;
          examState.elapsedSec += 1;
          if (examState.mode === "timed") {
            examState.remainingSec = Math.max(0, examState.remainingSec - 1);
            syncExTimerDom();
            if (examState.remainingSec === 0) {
              submitExamAttempt(true);
              return;
            }
          } else {
            syncExTimerDom();
          }
          if (examState.elapsedSec % 5 === 0) {
            saveExamDraftNow(false);
          }
        }, 1000);
      }

      function syncExSpeakingDom() {
        document.querySelectorAll(".ex-q-card.speaking").forEach((el) => el.classList.remove("speaking"));
        document.querySelectorAll(".ex-sheet-btn.speaking").forEach((el) => el.classList.remove("speaking"));
        if (examState.speakingQNum) {
          const card = document.getElementById(`ex-q-${examState.speakingQNum}`);
          if (card) card.classList.add("speaking");
          const sBtn = document.querySelector(`[data-ex-jump="${examState.speakingQNum}"]`);
          if (sBtn) sBtn.classList.add("speaking");
        }
        const stEl = document.getElementById("exAudioStatus");
        if (stEl) {
          stEl.textContent = examState.audioPlaying && examState.speakingQNum
            ? `Đang đọc Câu ${examState.speakingQNum}${examState.speakingRepLabel ? " · " + examState.speakingRepLabel : ""}`
            : "Bấm nghe để đọc lần lượt từng câu";
        }
        const playSecBtn = document.getElementById("exBtnAudioSection");
        if (playSecBtn) {
          playSecBtn.textContent = examState.audioPlaying ? "⏹ Dừng đọc phần Nghe" : "▶ Tự động đọc cả phần Nghe";
        }
      }

      function teardownExamPlayback(clearTimer) {
        examState.audioRunId += 1;
        examState.audioPlaying = false;
        examState.speakingQNum = null;
        examState.speakingRepLabel = "";
        if ("speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        if (clearTimer && examState.timerId) {
          clearInterval(examState.timerId);
          examState.timerId = null;
        }
        syncExSpeakingDom();
      }

      function speakExUtterance(text, rate, runId) {
        return new Promise((resolve) => {
          if (runId !== examState.audioRunId || !("speechSynthesis" in window) || !String(text || "").trim()) {
            resolve();
            return;
          }
          try { window.speechSynthesis.cancel(); } catch (e) {}
          const u = new SpeechSynthesisUtterance(String(text));
          u.lang = "zh-CN";
          const zhVoice = typeof pickZhVoice === "function" ? pickZhVoice() : null;
          if (zhVoice) u.voice = zhVoice;
          u.rate = rate || examState.audioRate || 0.95;
          let done = false;
          const finish = () => { if (!done) { done = true; resolve(); } };
          u.onend = finish;
          u.onerror = finish;
          const guardMs = Math.max(2500, String(text).length * 420);
          setTimeout(finish, guardMs);
          try {
            window.speechSynthesis.speak(u);
          } catch (e) {
            finish();
          }
        });
      }

      function waitExMs(ms, runId) {
        return new Promise((resolve) => {
          setTimeout(() => resolve(runId === examState.audioRunId), ms);
        });
      }

      async function playExamQuestionAudioLines(item, rate, runId) {
        const lines = Array.isArray(item.audioLines) ? item.audioLines : [];
        for (let i = 0; i < lines.length; i += 1) {
          if (runId !== examState.audioRunId) return;
          const ln = lines[i];
          const txt = String((ln && ln.text) || "").trim();
          if (!txt) continue;
          await speakExUtterance(txt, rate, runId);
          if (i < lines.length - 1) {
            await waitExMs(380, runId);
          }
        }
      }

      async function speakSingleExamQuestion(qNum) {
        const examData = getActiveExamData();
        if (!examData) return;
        const entry = flattenExamQuestions(examData).find((e) => e.qNum === qNum);
        if (!entry || !Array.isArray(entry.item.audioLines) || !entry.item.audioLines.length) return;
        if (examState.audioPlaying && examState.speakingQNum === qNum) {
          teardownExamPlayback(false);
          return;
        }
        teardownExamPlayback(false);
        const runId = examState.audioRunId;
        examState.audioPlaying = true;
        examState.speakingQNum = qNum;
        examState.speakingRepLabel = "Đọc 1 lượt";
        syncExSpeakingDom();
        await playExamQuestionAudioLines(entry.item, examState.audioRate, runId);
        if (runId === examState.audioRunId) {
          examState.audioPlaying = false;
          examState.speakingQNum = null;
          examState.speakingRepLabel = "";
          syncExSpeakingDom();
        }
      }

      async function startExamSectionAudio() {
        if (examState.audioPlaying) {
          teardownExamPlayback(false);
          return;
        }
        const meta = getExamMetaById(examState.activeExamId);
        const examData = getActiveExamData();
        if (!meta || !examData) return;
        const listeningQs = flattenExamQuestions(examData).filter((e) => e.secId === "listening" && Array.isArray(e.item.audioLines) && e.item.audioLines.length);
        if (!listeningQs.length) return;

        teardownExamPlayback(false);
        const runId = examState.audioRunId;
        const repeats = (Number(meta.levelNum) || 1) <= 2 ? 2 : 1;
        examState.audioPlaying = true;
        for (let idx = 0; idx < listeningQs.length; idx += 1) {
          if (runId !== examState.audioRunId || state.view !== "exams") break;
          const entry = listeningQs[idx];
          const cardEl = document.getElementById(`ex-q-${entry.qNum}`);
          if (cardEl && typeof cardEl.scrollIntoView === "function") {
            cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          for (let rep = 1; rep <= repeats; rep += 1) {
            if (runId !== examState.audioRunId) break;
            examState.speakingQNum = entry.qNum;
            examState.speakingRepLabel = repeats > 1 ? `Lần ${rep}/${repeats}` : "Lần 1/1";
            syncExSpeakingDom();
            await playExamQuestionAudioLines(entry.item, examState.audioRate, runId);
            if (runId !== examState.audioRunId) break;
            await waitExMs(rep < repeats ? 650 : 900, runId);
          }
        }
        if (runId === examState.audioRunId) {
          examState.audioPlaying = false;
          examState.speakingQNum = null;
          examState.speakingRepLabel = "";
          syncExSpeakingDom();
        }
      }

      function startExamSession(examMeta, mode, options = {}) {
        if (options.clearExistingDraft !== false) {
          clearExamDraft(examMeta.id);
        }
        examState.activeExamId = examMeta.id;
        examState.subView = "exam";
        examState.mode = mode === "practice" ? "practice" : "timed";
        examState.activeSectionId = "listening";
        examState.answers = {};
        examState.flagged = {};
        examState.revealed = {};
        examState.selfChecks = {};
        examState.submitted = false;
        examState.result = null;
        examState.reviewingHistoryId = null;
        examState.reviewFilter = "all";
        examState.confirmSubmit = false;
        examState.confirmReset = false;
        examState.draftSavedAt = "";
        examState.unpinnedParts = {};
        examState.collapsedParts = {};
        examState.remainingSec = (Number(examMeta.durationMin) || 40) * 60;
        examState.elapsedSec = 0;
        teardownExamPlayback(true);
        startExamClock();
        renderExamsView();
      }

      function resumeExamDraft(examMeta) {
        const draft = getExamDraft(examMeta.id);
        if (!draft) {
          startExamSession(examMeta, "timed");
          return;
        }
        examState.activeExamId = examMeta.id;
        examState.subView = "exam";
        examState.mode = draft.mode === "practice" ? "practice" : "timed";
        examState.activeSectionId = draft.activeSectionId || "listening";
        examState.answers = sanitizeExamAnswers(draft.answers);
        examState.flagged = sanitizeExamBoolMap(draft.flagged);
        examState.revealed = sanitizeExamBoolMap(draft.revealed);
        examState.selfChecks = {};
        examState.submitted = false;
        examState.result = null;
        examState.reviewingHistoryId = null;
        examState.reviewFilter = "all";
        examState.confirmSubmit = false;
        examState.confirmReset = false;
        examState.unpinnedParts = {};
        examState.collapsedParts = {};
        examState.elapsedSec = Math.max(0, Number(draft.elapsedSec) || 0);
        const defaultSec = (Number(examMeta.durationMin) || 40) * 60;
        examState.remainingSec = Number.isFinite(Number(draft.remainingSec)) && Number(draft.remainingSec) > 0
          ? Math.max(60, Number(draft.remainingSec))
          : defaultSec;
        examState.draftSavedAt = draft.updatedAt || "";
        teardownExamPlayback(true);
        startExamClock();
        renderExamsView();
      }

      function openExamReviewSession(examMeta, attemptId = null) {
        const examData = examMeta && window.HSK_EXAMS_DATA ? window.HSK_EXAMS_DATA[examMeta.id] : null;
        const prog = (state.examProgress && state.examProgress[examMeta.id]) || null;
        const history = prog && Array.isArray(prog.history) ? prog.history : [];
        const att = attemptId
          ? (history.find((h) => h && h.id === attemptId) || history[0])
          : history[0];
        if (!examData || !att) {
          examState.subView = "library";
          renderExamsView();
          return;
        }
        examState.activeExamId = examMeta.id;
        examState.subView = "exam";
        examState.mode = att.mode === "practice" ? "practice" : "timed";
        examState.activeSectionId = (examData.sections && examData.sections[0] && examData.sections[0].id) || "listening";
        examState.answers = sanitizeExamAnswers(att.answers);
        examState.flagged = sanitizeExamBoolMap(att.flagged);
        examState.revealed = {};
        examState.selfChecks = sanitizeExamSelfChecks(att.selfChecks);
        examState.submitted = true;
        examState.reviewingHistoryId = att.id;
        examState.reviewFilter = "all";
        examState.confirmSubmit = false;
        examState.confirmReset = false;
        examState.unpinnedParts = {};
        examState.collapsedParts = {};
        examState.elapsedSec = Math.max(0, Number(att.elapsedSec) || 0);
        examState.remainingSec = 0;
        examState.draftSavedAt = "";
        teardownExamPlayback(true);
        examState.result = computeExamResult(examMeta, examData);
        renderExamsView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function openExamsView(targetExamId, targetMode, options = {}) {
        if (state.view !== "exams") {
          state.view = "exams";
        }
        if (!targetExamId) {
          flushExamDraftNow();
          examState.subView = "library";
          teardownExamPlayback(true);
          renderAll();
          ensureExamsManifest().then(() => {
            if (state.view === "exams") renderExamsView();
          });
          return;
        }
        renderAll();
        ensureExamsManifest().then(() => {
          const meta = getExamMetaById(targetExamId);
          if (!meta) {
            examState.subView = "library";
            renderExamsView();
            return;
          }
          ensureExamLevelData(meta).then(() => {
            if (state.view !== "exams") return;
            if (targetMode === "resume") {
              resumeExamDraft(meta);
            } else if (targetMode === "review") {
              openExamReviewSession(meta, options.attemptId || null);
            } else {
              startExamSession(meta, targetMode || "timed");
            }
          });
        });
      }

      function submitExamAttempt(isAutoTimeout = false) {
        const meta = getExamMetaById(examState.activeExamId);
        const examData = getActiveExamData();
        if (!meta || !examData) return;
        if (examState.draftTimer) {
          clearTimeout(examState.draftTimer);
          examState.draftTimer = null;
        }
        teardownExamPlayback(true);
        const res = computeExamResult(meta, examData);
        const nowIso = new Date().toISOString();
        const attemptRecord = {
          id: `${meta.id}_${Date.now()}`,
          at: nowIso,
          updatedAt: nowIso,
          mode: examState.mode === "practice" ? "practice" : "timed",
          elapsedSec: examState.elapsedSec,
          totalScore: res.totalScore,
          maxScore: res.maxScore,
          passed: res.passed,
          sectionScores: res.sectionList.map((s) => ({
            id: s.id,
            title: s.title,
            score: s.score,
            objCorrect: s.objCorrect,
            objTotal: s.objTotal,
          })),
          answers: sanitizeExamAnswers(examState.answers),
          flagged: sanitizeExamBoolMap(examState.flagged),
          selfChecks: sanitizeExamSelfChecks(examState.selfChecks),
        };

        examState.submitted = true;
        examState.confirmSubmit = false;
        examState.confirmReset = false;
        examState.reviewingHistoryId = attemptRecord.id;
        examState.result = res;
        examState.reviewFilter = "all";
        clearExamDraft(meta.id);

        if (!state.examProgress || typeof state.examProgress !== "object") state.examProgress = {};
        const prev = state.examProgress[meta.id] || {};
        const prevHistory = Array.isArray(prev.history) ? prev.history : [];
        const nextHistory = [attemptRecord, ...prevHistory].slice(0, MAX_EXAM_HISTORY_PER_EXAM);
        state.examProgress[meta.id] = {
          bestScore: Math.max(Number(prev.bestScore) || 0, res.totalScore),
          maxScore: res.maxScore,
          lastScore: res.totalScore,
          passed: Boolean(prev.passed || res.passed),
          attempts: (Number(prev.attempts) || 0) + 1,
          lastAt: nowIso,
          history: nextHistory,
        };
        addXp(res.passed ? 50 : 25);
        touchStudyDay();
        saveState();
        updateHeaderStats();
        renderExamsView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function refreshExamQuestionStatusAfterSelfCheck(qNum) {
        const meta = getExamMetaById(examState.activeExamId);
        const examData = getActiveExamData();
        if (!meta || !examData || !examState.submitted) return;
        examState.result = computeExamResult(meta, examData);
        if (!state.examProgress) state.examProgress = {};
        const prev = state.examProgress[meta.id] || {};
        const history = Array.isArray(prev.history) ? prev.history.slice() : [];
        let targetIdx = examState.reviewingHistoryId
          ? history.findIndex((h) => h && h.id === examState.reviewingHistoryId)
          : 0;
        if (targetIdx < 0 && history.length) targetIdx = 0;
        if (targetIdx >= 0 && history[targetIdx]) {
          history[targetIdx] = Object.assign({}, history[targetIdx], {
            updatedAt: new Date().toISOString(),
            selfChecks: sanitizeExamSelfChecks(examState.selfChecks),
            totalScore: examState.result.totalScore,
            passed: examState.result.passed,
            sectionScores: examState.result.sectionList.map((s) => ({
              id: s.id,
              title: s.title,
              score: s.score,
              objCorrect: s.objCorrect,
              objTotal: s.objTotal,
            })),
          });
        }
        const hasFullHistory = history.length >= (Number(prev.attempts) || 0) && history.length > 0;
        const bestScore = hasFullHistory
          ? Math.max(...history.map((h) => Number(h.totalScore) || 0))
          : Math.max(Number(prev.bestScore) || 0, examState.result.totalScore);
        const passed = hasFullHistory
          ? history.some((h) => Boolean(h.passed))
          : Boolean(prev.passed || examState.result.passed);
        const lastScore = targetIdx === 0
          ? examState.result.totalScore
          : (Number(prev.lastScore) ?? examState.result.totalScore);
        state.examProgress[meta.id] = Object.assign({}, prev, {
          bestScore,
          lastScore,
          passed,
          history,
        });
        saveState();
        renderExamsView();
      }

      function syncReviewedAttemptFlag() {
        const meta = getExamMetaById(examState.activeExamId);
        if (!meta || !examState.submitted || !state.examProgress || !state.examProgress[meta.id]) return;
        const prev = state.examProgress[meta.id];
        const history = Array.isArray(prev.history) ? prev.history.slice() : [];
        let targetIdx = examState.reviewingHistoryId
          ? history.findIndex((h) => h && h.id === examState.reviewingHistoryId)
          : 0;
        if (targetIdx < 0 && history.length) targetIdx = 0;
        if (targetIdx >= 0 && history[targetIdx]) {
          history[targetIdx] = Object.assign({}, history[targetIdx], {
            updatedAt: new Date().toISOString(),
            flagged: sanitizeExamBoolMap(examState.flagged),
          });
          state.examProgress[meta.id] = Object.assign({}, prev, { history });
          saveState();
        }
      }

      function renderExamsLibraryHtml() {
        const manifest = getExamsManifestList();
        const prog = (state.examProgress && typeof state.examProgress === "object") ? state.examProgress : {};
        const draftsMap = getAllExamDrafts();
        const latestDraft = getLatestExamDraft();
        const latestMeta = latestDraft ? getExamMetaById(latestDraft.examId) : null;
        const totalDone = manifest.filter((m) => prog[m.id] && prog[m.id].attempts > 0).length;
        const flt = examState.filterLevel || "all";
        const filtered = manifest.filter((m) => flt === "all" || String(m.levelNum) === String(flt));

        const nextTodo = manifest.find((m) => !(prog[m.id] && prog[m.id].attempts > 0)) || manifest[0];
        const filterBtns = [
          { id: "all", label: `Tất cả (${manifest.length})` },
          { id: "1", label: `HSK 1 (${manifest.filter((m) => m.levelNum === 1).length})` },
          { id: "2", label: `HSK 2 (${manifest.filter((m) => m.levelNum === 2).length})` },
          { id: "3", label: `HSK 3 (${manifest.filter((m) => m.levelNum === 3).length})` },
          { id: "4", label: `HSK 4 (${manifest.filter((m) => m.levelNum === 4).length})` },
        ];

        const cardsHtml = filtered.map((m) => {
          const p = prog[m.id];
          const draft = draftsMap[m.id];
          const history = p && Array.isArray(p.history) ? p.history : [];
          const shortTitle = String(m.title || "").replace(/^HSK\s*\d+\s*[·:\-]\s*/, "").replace(/\s*\(Số\s*\d+\)\s*$/, "");
          let statusHtml = "";
          if (draft) {
            const dTotal = Number(draft.totalCount) || m.questionCount;
            const dAns = Number(draft.answeredCount) || 0;
            statusHtml = `<span class="tdh-ex-status draft">Đang làm dở, ${dAns}/${dTotal} câu</span>`;
          } else if (p && p.attempts > 0) {
            statusHtml = `<span class="tdh-ex-status ${p.passed ? "pass" : "fail"}">${p.passed ? "Đạt" : "Chưa đạt"}, cao nhất ${p.bestScore}/${m.maxScore}</span>`;
          } else {
            statusHtml = `<span class="tdh-ex-status">Chưa làm, cần ${m.passScore}/${m.maxScore} để đạt</span>`;
          }
          const secsTxt = (m.sectionsMeta || []).map((sm) => `${String(sm.label || "").split(" ")[0]} ${sm.count}`).join(", ");
          const mainBtn = draft
            ? `<button type="button" class="ex-btn-primary" data-ex-resume="${escapeHtml(m.id)}">Làm tiếp</button>`
            : `<button type="button" class="ex-btn-primary" data-ex-open="${escapeHtml(m.id)}" data-ex-mode="timed">Thi bấm giờ</button>`;
          const subBtn = `<button type="button" class="ex-btn-secondary" data-ex-open="${escapeHtml(m.id)}" data-ex-mode="practice">Luyện tập</button>`;
          const extra = [
            draft ? `<button type="button" class="tdh-mini-link" data-ex-open="${escapeHtml(m.id)}" data-ex-mode="timed">Thi lại từ đầu</button>` : "",
            draft ? `<button type="button" class="tdh-mini-link" data-ex-discard-draft="${escapeHtml(m.id)}">Xóa bài làm dở</button>` : "",
            history.length > 0 ? `<button type="button" class="tdh-mini-link" data-ex-review="${escapeHtml(m.id)}" data-ex-history-id="${escapeHtml(history[0].id)}">Xem lại bài gần nhất</button>` : "",
          ].filter(Boolean).join("");
          return `
            <article class="ex-lib-card tdh-ex-card">
              <div class="tdh-ex-top">
                <span class="ex-lvl-badge ${getExLevelClass(m.levelNum)}">${escapeHtml(m.level)}</span>
                <span class="tdh-ex-meta">${m.questionCount} câu, ${m.durationMin} phút</span>
              </div>
              <h3 class="tdh-ex-title">${escapeHtml(shortTitle)}</h3>
              <div class="tdh-ex-secs">${escapeHtml(secsTxt)}</div>
              ${statusHtml}
              <div class="tdh-ex-btns">${mainBtn}${subBtn}</div>
              ${extra ? `<div class="tdh-ex-extra">${extra}</div>` : ""}
            </article>
          `;
        }).join("");

        const topCtaHtml = latestMeta
          ? `<button type="button" class="tdh-cta" data-ex-resume="${escapeHtml(latestMeta.id)}">Làm tiếp ${escapeHtml(latestMeta.level)}, đề ${latestMeta.testNum}</button>`
          : (nextTodo ? `<button type="button" class="tdh-cta" data-ex-open="${escapeHtml(nextTodo.id)}" data-ex-mode="timed">Làm ${escapeHtml(nextTodo.level)}, đề ${nextTodo.testNum}</button>` : "");

        const totalQuestions = manifest.reduce((sum, item) => sum + (Number(item.questionCount) || 0), 0);
        const filterBtnsShort = filterBtns.map((fb) => ({ id: fb.id, label: fb.label.replace(/\s*\(\d+\)$/, "") }));

        return `
          <div class="ex-shell tdh-page">
            <div class="tdh-pagehead">
              <div>
                <h1 class="tdh-h2"><span class="tdh-seal ink">考</span>Luyện đề</h1>
                <p>${manifest.length} đề HSK 1 đến 4, ${totalQuestions} câu có giải thích. Đã làm ${totalDone}/${manifest.length} đề.</p>
              </div>
              ${topCtaHtml}
            </div>
            <div class="tdh-filter" role="tablist" aria-label="Lọc đề theo cấp">
              ${filterBtnsShort.map((fb) => `<button type="button" class="${flt === fb.id ? "active" : ""}" data-ex-filter="${fb.id}" aria-pressed="${flt === fb.id}">${escapeHtml(fb.label)}</button>`).join("")}
            </div>
            <div class="ex-library-grid">${cardsHtml || '<div class="ex-card">Đang tải danh sách đề...</div>'}</div>
          </div>
        `;
      }

      function renderExamQuestionCardHtml(entry, secId, resMap, isPractice, showGroupPassage, partUsedMap) {
        const { part, item, qNum, qType } = entry;
        const userAns = examState.answers[qNum] ?? "";
        const isFlagged = Boolean(examState.flagged[qNum]);
        const isRevealed = examState.submitted || (isPractice && Boolean(examState.revealed[qNum]));
        const gRes = resMap ? resMap[qNum] : null;
        const poolOpts = part.poolOptions || (Array.isArray(part.wordBank) ? part.wordBank.map((w) => w.id) : []);

        let statusBadge = "";
        let cardStateCls = "";
        if (gRes) {
          if (!gRes.answered) {
            statusBadge = `<span class="ex-q-status blank">○ Chưa trả lời</span>`;
            cardStateCls = "is-wrong";
          } else if (gRes.kind === "self") {
            const sc = examState.selfChecks[qNum];
            if (sc === "pass") {
              statusBadge = `<span class="ex-q-status ok">✓ Đạt yêu cầu</span>`;
              cardStateCls = "is-correct";
            } else if (sc === "review") {
              statusBadge = `<span class="ex-q-status bad">↺ Cần luyện thêm</span>`;
              cardStateCls = "is-wrong";
            } else {
              statusBadge = `<span class="ex-q-status self">Tự đối chiếu mẫu</span>`;
            }
          } else if (gRes.ok) {
            statusBadge = `<span class="ex-q-status ok">✓ Đúng</span>`;
            cardStateCls = "is-correct";
          } else {
            statusBadge = `<span class="ex-q-status bad">✕ Sai</span>`;
            cardStateCls = "is-wrong";
          }
        }

        const listenBtnHtml = (secId === "listening" && Array.isArray(item.audioLines) && item.audioLines.length)
          ? `<button type="button" class="ex-mini-btn" data-ex-speak-q="${qNum}">Nghe câu ${qNum}</button>`
          : "";
        const practiceHintBtn = (!examState.submitted && isPractice)
          ? `<button type="button" class="ex-mini-btn ${isRevealed ? "active" : ""}" data-ex-reveal-q="${qNum}">${isRevealed ? "✓ Đang xem đáp án" : "Xem đáp án"}</button>`
          : "";

        let passageHtml = "";
        if (item.passage && showGroupPassage) {
          passageHtml += `<div class="ex-passage-box zh">${escapeHtml(item.passage)}</div>`;
          if (item.passagePinyin) {
            passageHtml += `<div class="ex-q-prompt-py">${escapeHtml(item.passagePinyin)}</div>`;
          }
        }
        if (item.dialogue) {
          if (Array.isArray(item.dialogue)) {
            passageHtml += `<div class="ex-passage-box">${item.dialogue.map((d) => {
              const spk = d.speaker ? `<strong>${escapeHtml(d.speaker)}:</strong> ` : "";
              const py = d.pinyin ? `<div class="ex-q-prompt-py">${escapeHtml(d.pinyin)}</div>` : "";
              return `<div><span class="zh">${spk}${escapeHtml(d.text || "")}</span>${py}</div>`;
            }).join("")}</div>`;
          } else {
            passageHtml += `<div class="ex-passage-box zh">${escapeHtml(String(item.dialogue))}</div>`;
          }
        }

        let promptHtml = "";
        if (item.text && item.text !== item.passage) {
          const isViHintText = qType === "match" && /ghép|chỗ trống/i.test(String(item.text));
          promptHtml += `<div class="${isViHintText ? "ex-q-prompt-vi" : "ex-q-prompt-zh zh"}">${escapeHtml(item.text)}</div>`;
        }
        if (item.pinyin) {
          promptHtml += `<div class="ex-q-prompt-py">${escapeHtml(item.pinyin)}</div>`;
        }
        if (item.question) {
          promptHtml += `<div class="ex-q-prompt-zh zh">${escapeHtml(item.question)}</div>`;
        }
        if (item.questionPinyin) {
          promptHtml += `<div class="ex-q-prompt-py">${escapeHtml(item.questionPinyin)}</div>`;
        }
        if (item.prompt) {
          promptHtml += `<div class="ex-q-prompt-zh zh">${escapeHtml(item.prompt)}</div>`;
        }

        let mediaHtml = "";
        if (item.img) {
          const isWideStrip = /_l1_q\d+\.jpg$/i.test(String(item.img));
          mediaHtml = `
            <div class="ex-q-media${isWideStrip ? " wide" : ""}">
              <img src="${escapeHtml(item.img)}" data-ex-zoom-img="${escapeHtml(item.img)}" data-ex-zoom-cap="Hình minh họa Câu ${qNum}" alt="Hình minh họa câu ${qNum}" loading="lazy" />
              
            </div>
          `;
        }

        let interactiveHtml = "";
        if (qType === "mcq") {
          interactiveHtml = `<div class="ex-opt-grid">${(item.options || []).map((opt) => {
            const isSel = String(userAns).toUpperCase() === String(opt.id).toUpperCase();
            let optCls = isSel ? "selected" : "";
            if (isRevealed) {
              const isAns = String(item.answer || "").toUpperCase() === String(opt.id).toUpperCase();
              if (isAns) optCls = "correct";
              else if (isSel && !isAns) optCls = "wrong";
            }
            const optText = opt.text ? `<span class="zh">${escapeHtml(opt.text)}</span>` : "";
            const optPy = opt.pinyin ? `<div class="ex-q-prompt-py">${escapeHtml(opt.pinyin)}</div>` : "";
            return `
              <button type="button" class="ex-opt-btn ${optCls}" data-ex-ans-q="${qNum}" data-ex-ans-val="${escapeHtml(opt.id)}" ${examState.submitted ? "disabled" : ""}>
                <span class="ex-opt-key">${escapeHtml(opt.id)}</span>
                <span>${optText}${optPy}</span>
              </button>
            `;
          }).join("")}</div>`;
        } else if (qType === "match") {
          interactiveHtml = `<div class="ex-match-row">${poolOpts.map((pid) => {
            const pidUp = String(pid).toUpperCase();
            const isSel = String(userAns).toUpperCase() === pidUp;
            const usedByQs = (partUsedMap && partUsedMap[pidUp]) || [];
            const usedByOther = !examState.submitted && !isSel && usedByQs.length > 0;
            let cls = isSel ? "selected" : (usedByOther ? "used-other" : "");
            if (isRevealed) {
              const isAns = String(item.answer || "").toUpperCase() === pidUp;
              if (isAns) cls = "correct";
              else if (isSel && !isAns) cls = "wrong";
            }
            const btnTitle = usedByOther ? `Đã chọn ở Câu ${usedByQs.join(", ")}` : `Chọn ${pid}`;
            return `<button type="button" class="ex-match-pill ${cls}" data-ex-ans-q="${qNum}" data-ex-ans-val="${escapeHtml(pid)}" data-ex-qtype="match" title="${escapeHtml(btnTitle)}" ${examState.submitted ? "disabled" : ""}>${escapeHtml(pid)}</button>`;
          }).join("")}</div>`;
        } else if (qType === "fill_char") {
          interactiveHtml = `
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              ${item.targetPinyin ? `<span class="ex-keyword-chip">Pinyin cần điền: <strong>${escapeHtml(item.targetPinyin)}</strong></span>` : ""}
              <input type="text" class="ex-text-input inline-char zh" data-ex-input-q="${qNum}" value="${escapeHtml(userAns)}" placeholder="Nhập 1 chữ Hán..." maxlength="6" ${examState.submitted ? "readonly" : ""} aria-label="Điền chữ Hán cho câu ${qNum}" />
            </div>
          `;
        } else if (qType === "make_sentence") {
          const kw = String(item.keyword || "");
          const hasKw = kw && normalizeZh(userAns).includes(normalizeZh(kw));
          interactiveHtml = `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <span class="ex-keyword-chip">Từ khóa bắt buộc: <span class="zh">${escapeHtml(kw)}</span></span>
              <span id="exKwStatus-${qNum}" style="font-size:12.5px;font-weight:700;color:${hasKw ? "var(--success)" : "var(--ink-500-aa)"};">${hasKw ? `✓ Đã dùng từ "${escapeHtml(kw)}"` : `Gõ 1 câu hoàn chỉnh có chứa "${escapeHtml(kw)}"`}</span>
            </div>
            <input type="text" class="ex-text-input zh" data-ex-input-q="${qNum}" value="${escapeHtml(userAns)}" placeholder="Viết câu tiếng Trung miêu tả tranh kèm từ ${escapeHtml(kw)}..." ${examState.submitted ? "readonly" : ""} aria-label="Đặt câu cho câu ${qNum}" />
          `;
        } else if (qType === "essay") {
          const minC = Math.max(20, Number(item.minChars) || 80);
          const chars = countHanziChars(userAns);
          interactiveHtml = `
            <div class="ex-essay-meter">
              <span>Yêu cầu tối thiểu: ${minC} chữ Hán</span>
              <span id="exEssayCount-${qNum}" style="color:${chars >= minC ? "var(--success)" : "var(--ink-700)"};">Đã viết: ${chars} / ${minC} chữ Hán</span>
            </div>
            <textarea class="ex-textarea zh" data-ex-input-q="${qNum}" placeholder="Nhập đoạn văn tiếng Trung của bạn tại đây..." ${examState.submitted ? "readonly" : ""} aria-label="Bài viết câu ${qNum}">${escapeHtml(userAns)}</textarea>
          `;
        }

        let revealHtml = "";
        if (isRevealed) {
          const linesHtml = (Array.isArray(item.audioLines) && item.audioLines.length)
            ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:2px;"><strong>Lời thoại Nghe:</strong>${item.audioLines.map((al) => `<div class="ex-script-line zh">${al.speaker ? `<strong>${escapeHtml(al.speaker)}:</strong> ` : ""}${escapeHtml(al.text || "")}</div>`).join("")}</div>`
            : "";
          let userAnsLine = "";
          if (examState.submitted && (qType === "mcq" || qType === "match" || qType === "fill_char")) {
            const rawTrim = String(userAns || "").trim();
            const label = qType === "fill_char" ? "Bạn đã điền" : "Bạn chọn";
            let userDisplay = "";
            if (!rawTrim) {
              userDisplay = `<span style="color:var(--danger);font-weight:700;">(Bỏ trống)</span>`;
            } else if (qType === "mcq") {
              const uOpt = (item.options || []).find((o) => String(o.id).toUpperCase() === rawTrim.toUpperCase());
              const uTxt = uOpt && uOpt.text ? ` — <span class="zh">${escapeHtml(uOpt.text)}</span>` : "";
              const uColor = gRes && gRes.ok ? "var(--success)" : "var(--danger)";
              userDisplay = `<span style="color:${uColor};font-weight:800;">${escapeHtml(rawTrim)}${uTxt}</span>`;
            } else {
              const uColor = gRes && gRes.ok ? "var(--success)" : "var(--danger)";
              userDisplay = `<span class="${qType === "fill_char" ? "zh" : ""}" style="color:${uColor};font-weight:800;">${escapeHtml(rawTrim)}</span>`;
            }
            userAnsLine = `<div class="ex-user-ans-line"><span><strong>${label}:</strong> ${userDisplay}</span></div>`;
          }
          let ansLine = "";
          if (qType === "make_sentence") {
            ansLine = `<div><strong>Câu mẫu tham khảo:</strong> <span class="zh" style="font-weight:700;color:var(--ink-900);">${escapeHtml(item.sampleAnswer || "")}</span></div>`;
          } else if (qType === "essay") {
            ansLine = `<div><strong>Bài văn mẫu tham khảo${item.sampleTitle ? ` (${escapeHtml(item.sampleTitle)})` : ""}:</strong><div class="ex-script-line zh" style="margin-top:4px;line-height:1.65;">${escapeHtml(item.sampleAnswer || "")}</div></div>`;
          } else if (qType === "mcq") {
            const ansCode = String(item.answer || "").trim();
            const aOpt = (item.options || []).find((o) => String(o.id).toUpperCase() === ansCode.toUpperCase());
            const aTxt = aOpt && aOpt.text ? ` — <span class="zh">${escapeHtml(aOpt.text)}</span>` : "";
            ansLine = `<div><strong>Đáp án chuẩn:</strong> <span style="font-weight:800;color:var(--success);">${escapeHtml(ansCode)}${aTxt}</span></div>`;
          } else {
            ansLine = `<div><strong>Đáp án chuẩn:</strong> <span class="zh" style="font-weight:800;color:var(--success);">${escapeHtml(item.answer || "")}</span></div>`;
          }
          const selfRateHtml = (examState.submitted && (qType === "make_sentence" || qType === "essay"))
            ? `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;">
                <span style="font-size:12.5px;font-weight:700;">Tự chấm sau khi đối chiếu mẫu:</span>
                <button type="button" class="ex-mini-btn ${examState.selfChecks[qNum] === "pass" ? "active" : ""}" data-ex-self-q="${qNum}" data-ex-self-val="pass">✓ Đạt yêu cầu</button>
                <button type="button" class="ex-mini-btn ${examState.selfChecks[qNum] === "review" ? "active" : ""}" data-ex-self-q="${qNum}" data-ex-self-val="review">↺ Cần luyện thêm</button>
              </div>`
            : "";
          const expTxt = getExExplain(item);
          revealHtml = `
            <div class="ex-explain-box">
              ${userAnsLine}
              ${ansLine}
              ${linesHtml}
              ${expTxt ? `<div><strong>Giải thích:</strong> ${escapeHtml(expTxt)}</div>` : ""}
              ${selfRateHtml}
            </div>
          `;
        }

        return `
          <article class="ex-q-card ${cardStateCls} ${examState.speakingQNum === qNum ? "speaking" : ""}" id="ex-q-${qNum}">
            <div class="ex-q-head">
              <div class="ex-q-head-left">
                <span class="ex-q-num">Câu ${qNum}</span>
                ${statusBadge}
                ${listenBtnHtml}
              </div>
              <div class="ex-q-head-right">
                ${practiceHintBtn}
                <button type="button" class="ex-mini-btn ${isFlagged ? "active" : ""}" data-ex-flag="${qNum}" aria-pressed="${isFlagged}">${isFlagged ? "Đã đánh dấu" : "Đánh dấu"}</button>
              </div>
            </div>
            ${mediaHtml}
            ${passageHtml}
            ${promptHtml}
            ${interactiveHtml}
            ${revealHtml}
          </article>
        `;
      }

      function renderExamStudioHtml() {
        const meta = getExamMetaById(examState.activeExamId);
        const examData = getActiveExamData();
        if (!meta || !examData) {
          return `
            <div class="ex-shell">
              <div class="ex-lib-topbar">
                <button type="button" class="btn-pill" data-ex-action="back-library">← Kho đề thi</button>
                <strong>Đang tải dữ liệu ${escapeHtml(meta ? meta.title : "đề thi")}...</strong>
              </div>
            </div>
          `;
        }

        const allEntries = flattenExamQuestions(examData);
        const sections = examData.sections || [];
        if (!sections.some((s) => s.id === examState.activeSectionId) && sections[0]) {
          examState.activeSectionId = sections[0].id;
        }
        const activeSec = sections.find((s) => s.id === examState.activeSectionId) || sections[0];
        const isPractice = examState.mode === "practice";
        const res = examState.submitted ? (examState.result || computeExamResult(meta, examData)) : null;
        const resMap = res ? res.perItem : null;
        const prog = (state.examProgress && state.examProgress[meta.id]) || null;
        const history = prog && Array.isArray(prog.history) ? prog.history : [];
        const currentAttempt = examState.submitted
          ? (history.find((h) => h && h.id === examState.reviewingHistoryId) || history[0] || null)
          : null;

        let resultBannerHtml = "";
        if (examState.submitted && res) {
          const rf = examState.reviewFilter || "all";
          const hasSelfSec = res.sectionList.some((s) => s.hasSelf);
          const correctCount = allEntries.filter((e) => Boolean(resMap && resMap[e.qNum] && resMap[e.qNum].ok)).length;
          const wrongCount = allEntries.filter((e) => !(resMap && resMap[e.qNum] && resMap[e.qNum].ok)).length;
          const blankCount = allEntries.filter((e) => !(resMap && resMap[e.qNum] && resMap[e.qNum].answered)).length;
          const flaggedTotal = allEntries.filter((e) => Boolean(examState.flagged[e.qNum])).length;
          const curAttDate = currentAttempt ? formatExDateTime(currentAttempt.at) : "";
          const historyBarHtml = history.length > 0
            ? `<div class="ex-history-bar">
                <span style="font-size:12.5px;font-weight:800;color:var(--ink-700);">Các lần đã lưu (${history.length}/${MAX_EXAM_HISTORY_PER_EXAM}):</span>
                ${history.map((att, idx) => {
                  const isCur = currentAttempt ? att.id === currentAttempt.id : idx === 0;
                  const lbl = idx === 0 ? "Gần nhất" : `Trước #${idx + 1}`;
                  const dt = formatExDateTime(att.at);
                  return `<button type="button" class="ex-history-pill ${isCur ? "active" : ""}" data-ex-switch-history="${escapeHtml(att.id)}">${lbl}${dt ? " · " + escapeHtml(dt) : ""} · ${att.totalScore}/${att.maxScore}${att.passed ? " ✓" : ""}</button>`;
                }).join("")}
              </div>`
            : "";
          resultBannerHtml = `
            <div class="ex-result-card">
              <div class="ex-result-head">
                <div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <span class="ex-score-pill ${res.passed ? "pass" : "fail"}">${res.passed ? "ĐẠT CHUẨN HSK" : "CẦN LUYỆN THÊM"} (Ngưỡng đạt: ${res.passScore}/${res.maxScore})</span>
                    <span class="ex-meta-pill">Thời gian: ${formatExClock(examState.elapsedSec)}</span>
                    ${curAttDate ? `<span class="ex-meta-pill">Nộp lúc ${escapeHtml(curAttDate)}</span>` : ""}
                  </div>
                  <div class="ex-result-score">${res.totalScore} / ${res.maxScore} điểm</div>
                  ${hasSelfSec ? `<div style="font-size:12.5px;color:var(--ink-700);margin-top:4px;">Lưu ý: Câu đặt câu/viết đoạn văn được ước lượng theo từ khóa &amp; độ dài; hãy đối chiếu bài mẫu và bấm tự chấm ngay dưới từng câu.</div>` : ""}
                </div>
                <button type="button" class="ex-btn-primary" data-ex-action="retry">↺ Làm lại đề này</button>
              </div>
              <div class="ex-result-breakdown">
                ${res.sectionList.map((st) => `
                  <div class="ex-result-metric">
                    <span>${escapeHtml(st.title)}</span>
                    <strong>${st.score} / 100</strong>
                    <span>${st.objTotal > 0 ? `Trắc nghiệm/điền từ: ${st.objCorrect}/${st.objTotal} đúng` : "Tự luận đối chiếu mẫu"}</span>
                  </div>
                `).join("")}
              </div>
              ${historyBarHtml}
              <div class="ex-filter-bar">
                <button type="button" class="ex-filter-tab ${rf === "all" ? "active" : ""}" data-ex-review-filter="all">Tất cả (${allEntries.length})</button>
                <button type="button" class="ex-filter-tab ${rf === "correct" ? "active" : ""}" data-ex-review-filter="correct">Đúng / Đạt (${correctCount})</button>
                <button type="button" class="ex-filter-tab ${rf === "wrong" ? "active" : ""}" data-ex-review-filter="wrong">Sai / Chưa đạt (${wrongCount})</button>
                <button type="button" class="ex-filter-tab ${rf === "blank" ? "active" : ""}" data-ex-review-filter="blank">Bỏ trống (${blankCount})</button>
                <button type="button" class="ex-filter-tab ${rf === "flagged" ? "active" : ""}" data-ex-review-filter="flagged">Đánh dấu (${flaggedTotal})</button>
              </div>
            </div>
          `;
        }

        const sectionTabsHtml = sections.map((sec) => {
          const secItems = allEntries.filter((e) => e.secId === sec.id);
          if (examState.submitted && resMap) {
            const secCorrectN = secItems.filter((e) => Boolean(resMap[e.qNum] && resMap[e.qNum].ok)).length;
            return `<button type="button" class="ex-section-tab ${sec.id === activeSec.id ? "active" : ""}" data-ex-sec="${escapeHtml(sec.id)}">${escapeHtml(sec.title)} <span class="ex-meta-pill">${secCorrectN}/${secItems.length} đúng</span></button>`;
          }
          const doneN = secItems.filter((e) => isExAnswered(e.qNum, e.qType)).length;
          return `<button type="button" class="ex-section-tab ${sec.id === activeSec.id ? "active" : ""}" data-ex-sec="${escapeHtml(sec.id)}">${escapeHtml(sec.title)} <span class="ex-meta-pill" id="exSecCount-${escapeHtml(sec.id)}">${doneN}/${secItems.length}</span></button>`;
        }).join("");

        let audioBarHtml = "";
        if (activeSec.id === "listening") {
          const repLabel = (Number(meta.levelNum) || 1) <= 2 ? "Đọc mỗi câu 2 lần (chuẩn HSK 1–2)" : "Đọc mỗi câu 1 lần (chuẩn HSK 3–4)";
          audioBarHtml = `
            <div class="ex-card ex-audio-bar">
              <div class="ex-audio-row">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <button type="button" id="exBtnAudioSection" class="ex-btn-primary" data-ex-action="audio-play-section">${examState.audioPlaying ? "⏹ Dừng đọc phần Nghe" : "▶ Tự động đọc cả phần Nghe"}</button>
                  <span class="ex-meta-pill">${repLabel}</span>
                </div>
                <div class="ex-rate-group" role="group" aria-label="Tốc độ đọc audio">
                  ${[0.8, 0.95, 1.1].map((r) => `<button type="button" class="ex-rate-pill ${examState.audioRate === r ? "active" : ""}" data-ex-rate="${r}">${r}x</button>`).join("")}
                </div>
              </div>
              <div class="ex-audio-row">
                <span id="exAudioStatus" style="font-size:13px;font-weight:700;color:var(--ink-700);">${examState.audioPlaying && examState.speakingQNum ? `Đang đọc câu ${examState.speakingQNum}, ${examState.speakingRepLabel}` : "Bấm nghe để đọc lần lượt từng câuật"}</span>
                ${meta.audioDriveUrl ? `<a class="sh-text-link" href="${escapeHtml(meta.audioDriveUrl)}" target="_blank" rel="noopener noreferrer">File MP3 gốc ↗</a>` : ""}
              </div>
            </div>
          `;
        }

        let partsHtml = "";
        const seenGroups = new Set();
        (activeSec.parts || []).forEach((part, pIdx) => {
          const partItems = (part.items || []).filter((item) => {
            if (!examState.submitted || examState.reviewFilter === "all") return true;
            const qNum = getExNum(item);
            if (examState.reviewFilter === "flagged") return Boolean(examState.flagged[qNum]);
            if (examState.reviewFilter === "correct") {
              const g = resMap && resMap[qNum];
              return Boolean(g && g.ok);
            }
            if (examState.reviewFilter === "blank") {
              const g = resMap && resMap[qNum];
              return g ? !g.answered : true;
            }
            if (examState.reviewFilter === "wrong") {
              const g = resMap && resMap[qNum];
              return g ? !g.ok : true;
            }
            return true;
          });
          if (!partItems.length) return;

          const partKey = `${activeSec.id}:${part.id || pIdx}`;
          const partUsedMap = buildPartUsedOptionMap(part);
          const instTxt = getExInstruction(part);
          const wb = Array.isArray(part.wordBank) ? part.wordBank : [];
          const poolOpts = Array.isArray(part.poolOptions) ? part.poolOptions : wb.map((w) => w.id);
          const isLongWb = wb.some((w) => String(w.text || "").length > 14);
          const usedPoolCount = poolOpts.filter((pid) => {
            const arr = partUsedMap[String(pid).toUpperCase()];
            return Array.isArray(arr) && arr.length > 0;
          }).length;

          const wbHtml = wb.length
            ? `<div class="ex-word-bank ${isLongWb ? "long" : ""}">${wb.map((w) => {
                const widUp = String(w.id).toUpperCase();
                const usedQs = partUsedMap[widUp] || [];
                const isUsed = !examState.submitted && usedQs.length > 0;
                return `
                  <div class="ex-bank-item ${isUsed ? "used" : ""}" data-ex-bank-id="${escapeHtml(w.id)}">
                    <strong>${escapeHtml(w.id)}.</strong>
                    <div class="ex-bank-text">
                      <span class="ex-bank-zh zh">${escapeHtml(w.text || "")}</span>
                      ${w.pinyin ? `<span class="ex-q-prompt-py">${escapeHtml(w.pinyin)}</span>` : ""}
                    </div>
                    ${isUsed ? `<span class="ex-bank-used-tag">Câu ${usedQs.join(",")}</span>` : ""}
                  </div>
                `;
              }).join("")}</div>`
            : "";

          const isPoolGrid = Boolean(part.sharedImage && /_pool\.jpg$/i.test(String(part.sharedImage)) && poolOpts.length);
          const poolTrackerHtml = (!isPoolGrid && part.sharedImage && poolOpts.length && !examState.submitted)
            ? `<div class="ex-pool-tracker">${poolOpts.map((pid) => {
                const usedQs = partUsedMap[String(pid).toUpperCase()] || [];
                const isUsed = usedQs.length > 0;
                return `<span class="ex-pool-tag ${isUsed ? "used" : ""}">${escapeHtml(pid)}${isUsed ? ` (Câu ${usedQs.join(",")})` : ""}</span>`;
              }).join("")}</div>`
            : "";

          const sharedImgHtml = isPoolGrid
            ? `<div class="ex-pool-photo-grid">${poolOpts.map((pid) => {
                const sliceSrc = String(part.sharedImage).replace(/_pool\.jpg$/i, `_${pid}.jpg`);
                const usedQs = partUsedMap[String(pid).toUpperCase()] || [];
                const isUsed = !examState.submitted && usedQs.length > 0;
                return `
                  <div class="ex-pool-photo-card ${isUsed ? "used" : ""}" data-ex-pool-id="${escapeHtml(pid)}" data-ex-zoom-img="${escapeHtml(sliceSrc)}" data-ex-zoom-cap="${escapeHtml(part.title || "Bảng tranh")} · Tranh ${escapeHtml(pid)}" title="Bấm vào tranh ${escapeHtml(pid)} để phóng to toàn màn hình">
                    <span class="ex-pool-photo-badge">${escapeHtml(pid)}</span>
                    ${isUsed ? `<span class="ex-pool-photo-used">Câu ${usedQs.join(",")}</span>` : ""}
                    <img class="ex-pool-photo-img" src="${escapeHtml(sliceSrc)}" alt="Tranh ${escapeHtml(pid)}" loading="lazy" />
                  </div>
                `;
              }).join("")}</div>`
            : (part.sharedImage
                ? `<div class="ex-shared-media">
                    <img src="${escapeHtml(part.sharedImage)}" data-ex-zoom-img="${escapeHtml(part.sharedImage)}" data-ex-zoom-cap="${escapeHtml(part.title || "Bảng tranh chung")}" alt="${escapeHtml(part.title || "Bảng tranh chung")}" loading="lazy" />
                    
                    ${poolTrackerHtml}
                  </div>`
                : "");

          const sharedPassHtml = part.sharedPassage
            ? `<div class="ex-passage-box zh">${part.passageTitle ? `<strong>[${escapeHtml(part.passageTitle)}]</strong>\n` : ""}${escapeHtml(part.sharedPassage)}</div>`
            : "";

          const hasStickyRef = Boolean(wb.length || part.sharedImage || part.sharedPassage);
          let stickyRefHtml = "";
          if (hasStickyRef) {
            const isPinned = !examState.unpinnedParts[partKey];
            const isCollapsed = Boolean(examState.collapsedParts[partKey]);
            let refTitle = "Đoạn văn chung";
            if (wb.length) {
              refTitle = examState.submitted ? "Danh sách đáp án" : `Danh sách đáp án (đã chọn ${usedPoolCount}/${wb.length})`;
            } else if (isPoolGrid) {
              const lastOpt = poolOpts[poolOpts.length - 1];
              refTitle = examState.submitted
                ? `Bảng tranh A–${lastOpt} (bấm tranh để phóng to)`
                : `Bảng tranh A–${lastOpt} (đã chọn ${usedPoolCount}/${poolOpts.length} · bấm tranh để phóng to)`;
            } else if (part.sharedImage) {
              refTitle = (poolOpts.length && !examState.submitted) ? `Bảng tranh chung (đã chọn ${usedPoolCount}/${poolOpts.length})` : "Bảng tranh chung";
            }
            stickyRefHtml = `
              <div class="ex-sticky-ref ${isPinned ? "is-pinned" : ""}" data-ex-sticky-part="${escapeHtml(partKey)}">
                <div class="ex-sticky-ref-bar">
                  <span class="ex-sticky-ref-title">${escapeHtml(refTitle)}</span>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="ex-mini-btn ${isPinned ? "active" : ""}" data-ex-pin-part="${escapeHtml(partKey)}" aria-pressed="${isPinned}">${isPinned ? "Đang ghim" : "Ghim lại"}</button>
                    <button type="button" class="ex-mini-btn" data-ex-collapse-part="${escapeHtml(partKey)}" aria-expanded="${!isCollapsed}">${isCollapsed ? "▾ Mở rộng" : "▴ Thu gọn"}</button>
                  </div>
                </div>
                ${isCollapsed ? "" : `${sharedImgHtml}${wbHtml}${sharedPassHtml}`}
              </div>
            `;
          }

          const qCardsHtml = partItems.map((item) => {
            const qNum = getExNum(item);
            const gid = item.passageGroupId || "";
            const showGroup = !gid || !seenGroups.has(gid);
            if (gid) seenGroups.add(gid);
            return renderExamQuestionCardHtml(
              { secId: activeSec.id, secTitle: activeSec.title, part, item, qNum, qType: item.type || part.type || "mcq" },
              activeSec.id,
              resMap,
              isPractice,
              showGroup,
              partUsedMap
            );
          }).join("");

          partsHtml += `
            <section class="ex-part-group" data-ex-part="${escapeHtml(partKey)}">
              <div class="ex-part-head">
                ${part.title ? `<div class="ex-part-title">${escapeHtml(part.title)}</div>` : ""}
                ${instTxt ? `<div class="ex-part-inst">${escapeHtml(instTxt)}</div>` : ""}
              </div>
              ${stickyRefHtml}
              ${qCardsHtml}
            </section>
          `;
        });
        if (!partsHtml) {
          partsHtml = `<div class="ex-card">Không có câu hỏi nào khớp bộ lọc đang chọn trong phần ${escapeHtml(activeSec.title)}.</div>`;
        }

        const totalAnswered = allEntries.filter((e) => isExAnswered(e.qNum, e.qType)).length;
        const flaggedCount = Object.keys(examState.flagged).length;
        const sheetHtml = allEntries.map((e) => {
          const isFilled = isExAnswered(e.qNum, e.qType);
          const isFlag = Boolean(examState.flagged[e.qNum]);
          let cls = isFilled ? "filled" : "";
          if (isFlag) cls += " flagged";
          if (examState.speakingQNum === e.qNum) cls += " speaking";
          if (resMap && resMap[e.qNum]) {
            const gr = resMap[e.qNum];
            cls += gr.kind === "self" ? " self" : (gr.ok ? " correct" : " wrong");
          }
          return `<button type="button" class="ex-sheet-btn ${cls}" data-ex-jump="${e.qNum}" data-ex-jump-sec="${escapeHtml(e.secId)}" title="Câu ${e.qNum}">${e.qNum}</button>`;
        }).join("");

        const confirmBoxHtml = examState.confirmSubmit
          ? `<div style="padding:10px;border-radius:10px;border:1.5px solid var(--border);background:var(--warning-soft);display:flex;flex-direction:column;gap:8px;">
              <strong style="font-size:13px;">Bạn đã làm ${totalAnswered}/${allEntries.length} câu. Xác nhận nộp bài?</strong>
              <div style="display:flex;gap:8px;">
                <button type="button" class="ex-btn-primary" style="flex:1;" data-ex-action="submit-confirm">Nộp ngay</button>
                <button type="button" class="ex-btn-secondary" style="flex:1;" data-ex-action="submit-cancel">Làm tiếp</button>
              </div>
            </div>`
          : `<button type="button" class="ex-btn-primary" data-ex-action="submit-ask">${examState.submitted ? "↺ Làm lại đề" : "✓ Nộp bài & Chấm điểm"}</button>`;

        const hasDraftOrProgress = totalAnswered > 0 || Boolean(getExamDraft(meta.id));
        const resetBoxHtml = (!examState.submitted && hasDraftOrProgress)
          ? (examState.confirmReset
              ? `<div style="padding:10px;border-radius:10px;border:1.5px solid var(--danger-border);background:var(--danger-soft);display:flex;flex-direction:column;gap:8px;">
                  <strong style="font-size:13px;">Xóa nháp đang làm &amp; bắt đầu lại từ đầu?</strong>
                  <div style="display:flex;gap:8px;">
                    <button type="button" class="ex-btn-primary" style="flex:1;" data-ex-action="reset-confirm">Xóa &amp; làm lại</button>
                    <button type="button" class="ex-btn-secondary" style="flex:1;" data-ex-action="reset-cancel">Giữ lại</button>
                  </div>
                </div>`
              : `<button type="button" class="ex-btn-secondary" data-ex-action="reset-ask">↺ Làm lại từ đầu</button>`)
          : "";
        const draftStatusHtml = !examState.submitted
          ? `<div id="exDraftStatus" class="ex-draft-status">${examState.draftSavedAt ? `Đã lưu lúc ${formatExClockShortTime(examState.draftSavedAt)}` : "Bài làm được lưu tự động"}</div>`
          : "";

        return `
          <div class="ex-shell">
            <div class="ex-topbar">
              <div class="ex-topbar-left">
                <button type="button" class="btn-pill" data-ex-action="back-library">← Kho đề</button>
                <span class="ex-lvl-badge ${getExLevelClass(meta.levelNum)}">${escapeHtml(meta.level)}</span>
                <strong style="font-size:15px;">${escapeHtml(meta.title)}</strong>
              </div>
              <div class="ex-topbar-right">
                <span id="exTimerDisplay" class="ex-timer-pill ${examState.mode === "timed" && examState.remainingSec <= 300 ? "warn" : ""}">${examState.submitted ? `${formatExClock(examState.elapsedSec)} (Đã nộp)` : (examState.mode === "timed" ? `Còn ${formatExClock(examState.remainingSec)}` : `Đã làm ${formatExClock(examState.elapsedSec)}`)}</span>
                ${!examState.submitted ? `<button type="button" class="ex-mini-btn active" data-ex-action="toggle-mode">${examState.mode === "timed" ? "Chế độ Thi thật" : "Chế độ Luyện tập"}</button>` : ""}
                <button type="button" class="ex-btn-primary" data-ex-action="${examState.submitted ? "retry" : "submit-ask"}">${examState.submitted ? "↺ Làm lại" : "✓ Nộp bài"}</button>
              </div>
            </div>

            ${resultBannerHtml}

            <div class="ex-section-tabs" role="tablist" aria-label="Các phần kỹ năng trong đề thi">
              ${sectionTabsHtml}
            </div>

            <div class="ex-studio-grid">
              <div class="ex-questions-pane">
                ${audioBarHtml}
                ${partsHtml}
              </div>
              <aside class="ex-sheet-pane">
                <div class="ex-card" style="display:flex;flex-direction:column;gap:12px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <strong style="font-size:15px;">Phiếu trả lời</strong>
                    <span id="exSheetCounter" class="ex-meta-pill">${totalAnswered}/${allEntries.length}</span>
                  </div>
                  <div class="ex-sheet-grid">${sheetHtml}</div>
                  <div style="font-size:12.5px;color:var(--ink-700);display:flex;justify-content:space-between;">
                    <span id="exSheetFilledText">Đã điền: ${totalAnswered}/${allEntries.length}</span>
                    <span>Đánh dấu: ${flaggedCount}</span>
                  </div>
                  ${draftStatusHtml}
                  ${examState.submitted ? `<button type="button" class="ex-btn-primary" data-ex-action="retry">↺ Làm lại đề này</button>` : `${confirmBoxHtml}${resetBoxHtml}`}
                </div>
              </aside>
            </div>
          </div>
        `;
      }

      function renderExamsView() {
        const host = document.getElementById("viewExams");
        if (!host) return;
        host.innerHTML = examState.subView === "exam" ? renderExamStudioHtml() : renderExamsLibraryHtml();
        syncExTimerDom();
      }

      /* Event Delegation */
      document.addEventListener("click", (e) => {
        if (e.target.closest("#btnOpenFeedback")) {
          closeMobileDrawer();
          feedbackUiState.msg = null;
          if (!feedbackUiState.contact && authSession && authSession.user) {
            const dn = getAuthDisplayName();
            const em = authSession.user.email || "";
            feedbackUiState.contact = dn && em && dn !== em ? `${dn} · ${em}` : (dn || em);
          }
          renderFeedbackModalBody();
          document.getElementById("feedbackModal").classList.remove("hidden");
          setTimeout(() => document.getElementById("feedbackMessage")?.focus(), 40);
          return;
        }
        if (e.target.closest("#btnCloseFeedback") || e.target.id === "feedbackModal") {
          document.getElementById("feedbackModal").classList.add("hidden");
          return;
        }
        const fbStarBtn = e.target.closest("[data-fb-star]");
        if (fbStarBtn) {
          const msgIn = document.getElementById("feedbackMessage");
          const cIn = document.getElementById("feedbackContact");
          if (msgIn) feedbackUiState.message = msgIn.value;
          if (cIn) feedbackUiState.contact = cIn.value;
          feedbackUiState.rating = Number(fbStarBtn.dataset.fbStar) || 5;
          renderFeedbackModalBody();
          return;
        }
        const fbCatBtn = e.target.closest("[data-fb-cat]");
        if (fbCatBtn) {
          const msgIn = document.getElementById("feedbackMessage");
          const cIn = document.getElementById("feedbackContact");
          if (msgIn) feedbackUiState.message = msgIn.value;
          if (cIn) feedbackUiState.contact = cIn.value;
          feedbackUiState.category = fbCatBtn.dataset.fbCat || "feature";
          renderFeedbackModalBody();
          return;
        }
        if (e.target.closest("#btnCopyFeedbackFallback")) {
          const txt = feedbackUiState.msg && feedbackUiState.msg.copyText;
          if (txt && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => {
              const b = document.getElementById("btnCopyFeedbackFallback");
              if (b) b.textContent = "✓ Đã sao chép!";
            }).catch(() => {});
          }
          return;
        }
        if (e.target.closest("#btnOpenAuth")) {
          authUiState.msg = null;
          renderAuthModalBody();
          document.getElementById("authModal").classList.remove("hidden");
          return;
        }
        if (e.target.closest("#btnCloseAuth") || e.target.id === "authModal") {
          document.getElementById("authModal").classList.add("hidden");
          return;
        }
        const authTabBtn = e.target.closest("[data-auth-tab]");
        if (authTabBtn) {
          authUiState.mode = authTabBtn.dataset.authTab;
          authUiState.msg = null;
          renderAuthModalBody();
          return;
        }
        if (e.target.closest("#btnSyncNow")) {
          if (authUiState.busy) return;
          authUiState.busy = true;
          authUiState.msg = null;
          renderAuthModalBody();
          pullAndMergeCloudProgress().then((ok) => {
            if (ok && !authUiState.msg) {
              authUiState.msg = { type: "ok", text: "Đã đồng bộ dữ liệu mới nhất!" };
            }
          }).finally(() => {
            authUiState.busy = false;
            updateAuthButton();
            renderAuthModalBody();
          });
          return;
        }
        if (e.target.closest("#btnAuthLogout")) {
          authSignOut();
          return;
        }
        if (e.target.closest("#btnExportBackup")) {
          const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `tiengtrungdehieu_backup_${getLocalDateKey()}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          authUiState.msg = { type: "ok", text: "Đã tải tệp sao lưu (.json) về máy!" };
          renderAuthModalBody();
          return;
        }

        if (e.target.closest("#btnCloseWordPeek")) {
          closeWordPeekPopover();
          return;
        }
        const dictWordEl = e.target.closest("[data-dict-word]");
        if (dictWordEl) {
          e.stopPropagation();
          openWordPeekPopover(dictWordEl.dataset.dictWord, dictWordEl);
          return;
        }
        if (!e.target.closest("#wordPeekPopover")) {
          closeWordPeekPopover();
        }
        const searchDictBtn = e.target.closest("[data-search-dict-word]");
        if (searchDictBtn) {
          document.getElementById("searchModal").classList.add("hidden");
          openWordPeekPopover(searchDictBtn.dataset.searchDictWord, null);
          return;
        }

        const viewBtn = e.target.closest("[data-view]");
        if (viewBtn) {
          setView(viewBtn.dataset.view);
          return;
        }

        const shModeBtn = e.target.closest("[data-sh-mode]");
        if (shModeBtn) {
          shPause(false);
          shadowingState.mode = shModeBtn.dataset.shMode === "dictation" ? "dictation" : "shadowing";
          syncShadowingControlsUi();
          renderShadowingRightPane();
          return;
        }

        const shLevelBtn = e.target.closest("[data-sh-level]");
        if (shLevelBtn) {
          shadowingState.levelFilter = shLevelBtn.dataset.shLevel || "all";
          renderShadowingView(true);
          return;
        }

        const shOpenVidBtn = e.target.closest("[data-sh-open-video]");
        if (shOpenVidBtn) {
          openShadowingView(shOpenVidBtn.dataset.shOpenVideo);
          return;
        }

        const shLineLoopBtn = e.target.closest("[data-sh-line-loop]");
        if (shLineLoopBtn) {
          const lIdx = Number(shLineLoopBtn.dataset.shLineLoop);
          shadowingState.loopLine = true;
          syncShadowingControlsUi();
          shJumpToLine(lIdx, true);
          return;
        }

        const shLineRow = e.target.closest("[data-sh-line]");
        if (shLineRow && !e.target.closest("[data-inspect-char]")) {
          shJumpToLine(Number(shLineRow.dataset.shLine), true);
          return;
        }

        const shActionBtn = e.target.closest("[data-sh-action]");
        if (shActionBtn) {
          const act = shActionBtn.dataset.shAction;
          if (act === "library") {
            shadowingState.subView = "library";
            renderShadowingView(true);
          } else if (act === "back-studio") {
            shadowingState.subView = "studio";
            renderShadowingView(true);
          } else if (act === "prev-video" || act === "next-video") {
            const list = getShadowingVideos();
            if (list.length > 1) {
              const curIdx = Math.max(0, list.findIndex((v) => v.id === shadowingState.videoId));
              const step = act === "next-video" ? 1 : -1;
              const nextVid = list[(curIdx + step + list.length) % list.length];
              if (nextVid) openShadowingView(nextVid.id);
            }
          } else if (act === "start-play" || act === "play-pause") {
            shTogglePlay();
          } else if (act === "prev") {
            shPrevLine();
          } else if (act === "next") {
            shNextLine();
          } else if (act === "replay") {
            shReplayCurrentLine();
          } else if (act === "toggle-autopause") {
            shadowingState.autoPause = !shadowingState.autoPause;
            syncShadowingControlsUi();
          } else if (act === "toggle-loop") {
            shadowingState.loopLine = !shadowingState.loopLine;
            syncShadowingControlsUi();
          } else if (act === "toggle-hide-video") {
            shadowingState.hideVideo = !shadowingState.hideVideo;
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
          } else if (act === "toggle-shortcuts") {
            shadowingState.showShortcuts = !shadowingState.showShortcuts;
            const bar = document.getElementById("shShortcutsBar");
            if (bar) bar.classList.toggle("hidden", !shadowingState.showShortcuts);
            syncShadowingControlsUi();
          } else if (act === "cycle-rate") {
            const rates = [0.75, 1.0, 1.25];
            const nextRate = rates[(rates.indexOf(shadowingState.rate) + 1) % rates.length];
            shadowingState.rate = nextRate;
            if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.setPlaybackRate === "function") {
              try { shadowingState.ytPlayer.setPlaybackRate(nextRate); } catch (err) {}
            }
            syncShadowingControlsUi();
          } else if (act === "toggle-pinyin") {
            shadowingState.showPinyin = !shadowingState.showPinyin;
            syncShadowingControlsUi();
            renderShadowingRightPane();
          } else if (act === "toggle-vi") {
            shadowingState.showVi = !shadowingState.showVi;
            syncShadowingControlsUi();
            renderShadowingRightPane();
          } else if (act === "retry-yt") {
            if (!(window.YT && typeof window.YT.Player === "function")) _ytApiPromise = null;
            shadowingState.useTtsFallback = false;
            shadowingState.ytErrorCode = null;
            teardownShadowingPlayback(true);
            mountShadowingPlayer(getActiveShadowingVideo());
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
          } else if (act === "record-toggle") {
            toggleShadowingRecord();
          } else if (act === "record-clear") {
            clearShadowingRecording();
          } else if (act === "play-self") {
            playShadowingSelfAudio();
          } else if (act === "play-compare") {
            playShadowingCompare();
          } else if (act === "speech-check") {
            runShadowingSpeechCheck();
          } else if (act === "dict-start" || act === "dict-restart") {
            resetShadowingDictation();
            shadowingState.dictStarted = true;
            renderShadowingRightPane();
            shJumpToLine(0, true);
            setTimeout(() => document.getElementById("shDictInput")?.focus(), 40);
          } else if (act === "dict-play") {
            shadowingState.dictReplays += 1;
            renderShadowingRightPane();
            shJumpToLine(shadowingState.dictIdx, true);
          } else if (act === "dict-hint") {
            shadowingState.dictHintLevel = (shadowingState.dictHintLevel + 1) % 3;
            renderShadowingRightPane();
          } else if (act === "dict-check") {
            shCheckDictation();
          } else if (act === "dict-next") {
            shFinishOrNextDictation();
          }
          return;
        }

        const quickModalBtn = e.target.closest("[data-open-modal]");
        if (quickModalBtn) {
          const targetMap = { roadmap: "btnOpenRoadmap", tools: "btnOpenTools", search: "btnOpenSearch", feedback: "btnOpenFeedback", mixed: "btnOpenMixedReview", notebook: "btnOpenNotebook", settings: "btnOpenSettings", progress: "btnOpenProgressRail", more: "btnMobileNav" };
          const targetEl = document.getElementById(targetMap[quickModalBtn.dataset.openModal]);
          if (targetEl) targetEl.click();
          return;
        }

        const exFilterBtn = e.target.closest("[data-ex-filter]");
        if (exFilterBtn) {
          examState.filterLevel = exFilterBtn.dataset.exFilter || "all";
          renderExamsView();
          return;
        }

        const exOpenBtn = e.target.closest("[data-ex-open]");
        if (exOpenBtn) {
          openExamsView(exOpenBtn.dataset.exOpen, exOpenBtn.dataset.exMode || "timed");
          return;
        }

        const exResumeBtn = e.target.closest("[data-ex-resume]");
        if (exResumeBtn) {
          openExamsView(exResumeBtn.dataset.exResume, "resume");
          return;
        }

        const exReviewBtn2 = e.target.closest("[data-ex-review]");
        if (exReviewBtn2) {
          openExamsView(exReviewBtn2.dataset.exReview, "review", { attemptId: exReviewBtn2.dataset.exHistoryId || null });
          return;
        }

        const exDiscardBtn = e.target.closest("[data-ex-discard-draft]");
        if (exDiscardBtn) {
          clearExamDraft(exDiscardBtn.dataset.exDiscardDraft);
          renderExamsView();
          return;
        }

        const exSwitchHistBtn = e.target.closest("[data-ex-switch-history]");
        if (exSwitchHistBtn) {
          const meta = getExamMetaById(examState.activeExamId);
          if (meta) openExamReviewSession(meta, exSwitchHistBtn.dataset.exSwitchHistory);
          return;
        }

        const exSecBtn = e.target.closest("[data-ex-sec]");
        if (exSecBtn) {
          examState.activeSectionId = exSecBtn.dataset.exSec;
          if (!examState.submitted) saveExamDraftNow(false);
          renderExamsView();
          return;
        }

        const exRateBtn = e.target.closest("[data-ex-rate]");
        if (exRateBtn) {
          examState.audioRate = Number(exRateBtn.dataset.exRate) || 0.95;
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
          return;
        }

        if (e.target.closest("#btnCloseExLightbox") || e.target.id === "exImgLightbox") {
          document.getElementById("exImgLightbox")?.classList.add("hidden");
          return;
        }

        const exZoomEl = e.target.closest("[data-ex-zoom-img]");
        if (exZoomEl) {
          const lb = document.getElementById("exImgLightbox");
          const lbImg = document.getElementById("exImgLightboxImg");
          const lbCap = document.getElementById("exImgLightboxCap");
          if (lb && lbImg) {
            lbImg.src = exZoomEl.dataset.exZoomImg || exZoomEl.getAttribute("src") || "";
            if (lbCap) lbCap.textContent = exZoomEl.dataset.exZoomCap || "Hình minh họa đề thi";
            lb.classList.remove("hidden");
          }
          return;
        }

        const exPinBtn = e.target.closest("[data-ex-pin-part]");
        if (exPinBtn) {
          const pk = exPinBtn.dataset.exPinPart || "";
          if (pk) {
            if (examState.unpinnedParts[pk]) delete examState.unpinnedParts[pk];
            else examState.unpinnedParts[pk] = true;
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          }
          return;
        }

        const exColBtn = e.target.closest("[data-ex-collapse-part]");
        if (exColBtn) {
          const pk = exColBtn.dataset.exCollapsePart || "";
          if (pk) {
            if (examState.collapsedParts[pk]) delete examState.collapsedParts[pk];
            else examState.collapsedParts[pk] = true;
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          }
          return;
        }

        const exAnsBtn = e.target.closest("[data-ex-ans-q]");
        if (exAnsBtn && !examState.submitted) {
          const qn = Number(exAnsBtn.dataset.exAnsQ);
          const nextVal = exAnsBtn.dataset.exAnsVal || "";
          const curVal = String(examState.answers[qn] ?? "");
          if (exAnsBtn.dataset.exQtype === "match" && curVal.toUpperCase() === nextVal.toUpperCase()) {
            delete examState.answers[qn];
          } else {
            examState.answers[qn] = nextVal;
          }
          saveExamDraftNow(false);
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
          return;
        }

        const exFlagBtn = e.target.closest("[data-ex-flag]");
        if (exFlagBtn) {
          const qn = Number(exFlagBtn.dataset.exFlag);
          if (examState.flagged[qn]) delete examState.flagged[qn];
          else examState.flagged[qn] = true;
          if (examState.submitted) syncReviewedAttemptFlag();
          else saveExamDraftNow(false);
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
          return;
        }

        const exSpeakBtn = e.target.closest("[data-ex-speak-q]");
        if (exSpeakBtn) {
          speakSingleExamQuestion(Number(exSpeakBtn.dataset.exSpeakQ));
          return;
        }

        const exRevealBtn = e.target.closest("[data-ex-reveal-q]");
        if (exRevealBtn) {
          const qn = Number(exRevealBtn.dataset.exRevealQ);
          if (examState.revealed[qn]) delete examState.revealed[qn];
          else examState.revealed[qn] = true;
          if (!examState.submitted) saveExamDraftNow(false);
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
          return;
        }

        const exReviewBtn = e.target.closest("[data-ex-review-filter]");
        if (exReviewBtn) {
          examState.reviewFilter = exReviewBtn.dataset.exReviewFilter || "all";
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
          return;
        }

        const exSelfBtn = e.target.closest("[data-ex-self-q]");
        if (exSelfBtn) {
          const qn = Number(exSelfBtn.dataset.exSelfQ);
          examState.selfChecks[qn] = exSelfBtn.dataset.exSelfVal;
          const sy = window.scrollY;
          refreshExamQuestionStatusAfterSelfCheck(qn);
          window.scrollTo(0, sy);
          return;
        }

        const exJumpBtn = e.target.closest("[data-ex-jump]");
        if (exJumpBtn) {
          const qn = Number(exJumpBtn.dataset.exJump);
          const jSec = exJumpBtn.dataset.exJumpSec;
          let needRender = false;
          if (jSec && examState.activeSectionId !== jSec) {
            examState.activeSectionId = jSec;
            needRender = true;
          }
          if (examState.submitted && examState.reviewFilter !== "all" && !document.getElementById(`ex-q-${qn}`)) {
            examState.reviewFilter = "all";
            needRender = true;
          }
          if (needRender) {
            if (!examState.submitted) saveExamDraftNow(false);
            renderExamsView();
          }
          setTimeout(() => {
            document.getElementById(`ex-q-${qn}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 20);
          return;
        }

        const exActBtn = e.target.closest("[data-ex-action]");
        if (exActBtn) {
          const act = exActBtn.dataset.exAction;
          if (act === "back-library") {
            flushExamDraftNow();
            examState.subView = "library";
            teardownExamPlayback(true);
            renderExamsView();
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (act === "toggle-mode") {
            examState.mode = examState.mode === "timed" ? "practice" : "timed";
            if (!examState.submitted) saveExamDraftNow(false);
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          } else if (act === "submit-ask") {
            const ed = getActiveExamData();
            const entries = ed ? flattenExamQuestions(ed) : [];
            const answeredN = entries.filter((itemE) => isExAnswered(itemE.qNum, itemE.qType)).length;
            if (answeredN >= entries.length && entries.length > 0) {
              submitExamAttempt(false);
            } else {
              examState.confirmSubmit = true;
              examState.confirmReset = false;
              const sy = window.scrollY;
              renderExamsView();
              window.scrollTo(0, sy);
            }
          } else if (act === "submit-confirm") {
            submitExamAttempt(false);
          } else if (act === "submit-cancel") {
            examState.confirmSubmit = false;
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          } else if (act === "reset-ask") {
            examState.confirmReset = true;
            examState.confirmSubmit = false;
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          } else if (act === "reset-confirm") {
            const meta = getExamMetaById(examState.activeExamId);
            if (meta) startExamSession(meta, examState.mode);
          } else if (act === "reset-cancel") {
            examState.confirmReset = false;
            const sy = window.scrollY;
            renderExamsView();
            window.scrollTo(0, sy);
          } else if (act === "retry") {
            const meta = getExamMetaById(examState.activeExamId);
            if (meta) startExamSession(meta, examState.mode);
          } else if (act === "audio-play-section") {
            startExamSectionAudio();
          }
          return;
        }

        const tdhOpenBtn = e.target.closest("[data-tdh-book]");
        if (tdhOpenBtn) {
          selectBook(tdhOpenBtn.dataset.tdhBook, Number(tdhOpenBtn.dataset.tdhLesson) || 1, "lesson");
          return;
        }

        if (e.target.closest("#btnResumeStudy")) {
          selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
          return;
        }

        if (e.target.closest("#btnPrevLessonMini")) {
          if (state.lessonNum > 1) selectLesson(state.lessonNum - 1);
          return;
        }

        if (e.target.closest("#btnNextLessonMini")) {
          const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
          if (state.lessonNum < meta.totalLessons) selectLesson(state.lessonNum + 1);
          return;
        }

        if (e.target.closest("#btnGlobalPinyin")) {
          state.showPinyin = state.showPinyin === false;
          saveState();
          applyAppearance();
          if (state.view === "lesson") renderTabContent();
          return;
        }

        if (e.target.closest("#btnMobileNav")) {
          if (window.matchMedia("(min-width: 1024px)").matches) {
            closeMobileDrawer();
            return;
          }
          const rail = document.getElementById("appRail");
          const bd = document.getElementById("railBackdrop");
          if (rail) rail.classList.toggle("open");
          if (bd) bd.classList.toggle("hidden", !rail || !rail.classList.contains("open"));
          return;
        }

        if (e.target.closest("#btnCloseRail") || e.target.id === "railBackdrop") {
          closeMobileDrawer();
          return;
        }

        const bookBtn = e.target.closest("[data-book]");
        if (bookBtn) return selectBook(bookBtn.dataset.book, 1, "book");

        const lessonBtn = e.target.closest("[data-lesson]");
        if (lessonBtn) return selectLesson(Number(lessonBtn.dataset.lesson));

        const tabBtn = e.target.closest("[data-tab]");
        if (tabBtn) {
          stopDialoguePlayback(true);
          state.activeTab = tabBtn.dataset.tab;
          saveState();
          renderTabContent();
          return;
        }

        const speakBtn = e.target.closest("[data-speak]");
        if (speakBtn) {
          const r = speakBtn.dataset.speakRate ? Number(speakBtn.dataset.speakRate) : undefined;
          speak(speakBtn.dataset.speak, r);
          return;
        }

        if (e.target.closest("#btnSpeakTitle")) {
          const l = getCurrentLesson();
          if (l) speak(l.title);
          return;
        }

        if (e.target.closest("#btnSpeakAllDialogues")) {
          startOrToggleDialoguePlayback();
          return;
        }

        if (e.target.closest("#btnStopDialogues")) {
          stopDialoguePlayback();
          return;
        }

        // Smart Vocab Lab Interactions
        const editVocabImgBtn = e.target.closest("[data-edit-vocab-img]");
        if (editVocabImgBtn) {
          openVocabImgModal(editVocabImgBtn.dataset.editVocabImg);
          return;
        }

        if (e.target.id === "btnToggleVocabImg") {
          state.showVocabImages = state.showVocabImages === false;
          saveState();
          renderTabContent();
          return;
        }

        if (e.target.id === "btnCloseVocabImg" || e.target.id === "vocabImgModal") {
          document.getElementById("vocabImgModal").classList.add("hidden");
          return;
        }

        if (e.target.id === "btnSaveVocabImgUrl") {
          const urlVal = (document.getElementById("vocabImgUrlInput").value || "").trim();
          if (vocabImgTargetHanzi && urlVal) {
            if (!state.customWordImages) state.customWordImages = {};
            state.customWordImages[vocabImgTargetHanzi] = urlVal;
            saveState();
            openVocabImgModal(vocabImgTargetHanzi);
            renderTabContent();
          }
          return;
        }

        if (e.target.id === "btnResetVocabImg") {
          if (vocabImgTargetHanzi && state.customWordImages) {
            delete state.customWordImages[vocabImgTargetHanzi];
            saveState();
            openVocabImgModal(vocabImgTargetHanzi);
            renderTabContent();
          }
          return;
        }

        const vModeBtn = e.target.closest("[data-vmode]");
        if (vModeBtn) {
          stopFcAutoplay();
          vocabLabState.subMode = vModeBtn.dataset.vmode;
          renderTabContent();
          return;
        }

        const switchTabBtn = e.target.closest("[data-switch-tab]");
        if (switchTabBtn) {
          stopDialoguePlayback(true);
          stopFcAutoplay();
          state.activeTab = switchTabBtn.dataset.switchTab;
          saveState();
          renderTabContent();
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        if (e.target.closest("#btnToggleVocabList")) {
          vocabLabState.showVocabList = !vocabLabState.showVocabList;
          renderTabContent();
          return;
        }

        if (e.target.closest("#btnFcShuffle")) {
          stopFcStrokeAnim();
          vocabLabState.fcShuffled = !vocabLabState.fcShuffled;
          const src = getActiveVocabSource(getCurrentLesson());
          const base = vocabLabState.onlyUnmastered
            ? src.vocab.filter((v) => !state.masteredWords[v.hanzi])
            : src.vocab;
          vocabLabState.fcOrder = vocabLabState.fcShuffled ? shuffleArr(base.map((w) => w.hanzi)) : [];
          vocabLabState.fcIndex = 0;
          vocabLabState.flipped = false;
          renderTabContent();
          return;
        }

        if (e.target.closest("#btnFcAutoplay")) {
          if (vocabLabState.fcAutoplay) {
            stopFcAutoplay();
            renderTabContent();
          } else {
            vocabLabState.fcAutoplay = true;
            const stepAuto = () => {
              if (!vocabLabState.fcAutoplay || state.view !== "lesson" || state.activeTab !== "vocab" || vocabLabState.subMode !== "flashcard") {
                stopFcAutoplay();
                return;
              }
              const src = getActiveVocabSource(getCurrentLesson());
              const curW = src.vocab[vocabLabState.fcIndex % Math.max(1, src.vocab.length)];
              if (!vocabLabState.flipped) {
                vocabLabState.flipped = true;
                const cardEl = document.getElementById("flashcardBox");
                if (cardEl) cardEl.classList.add("flipped");
                startFlashcardStrokeAnimation(260);
                vocabLabState.fcAutoTimer = setTimeout(stepAuto, estimateFcWordStrokeDurationMs(curW));
              } else {
                stopFcStrokeAnim();
                vocabLabState.fcIndex += 1;
                vocabLabState.flipped = false;
                renderTabContent();
                const nextSrc = getActiveVocabSource(getCurrentLesson());
                const w = nextSrc.vocab[vocabLabState.fcIndex % Math.max(1, nextSrc.vocab.length)];
                if (w) speak(w.hanzi);
                vocabLabState.fcAutoTimer = setTimeout(stepAuto, 2000);
              }
            };
            renderTabContent();
            const src = getActiveVocabSource(getCurrentLesson());
            const w = src.vocab[vocabLabState.fcIndex % Math.max(1, src.vocab.length)];
            if (w) speak(w.hanzi);
            vocabLabState.fcAutoTimer = setTimeout(stepAuto, 2000);
          }
          return;
        }

        if (e.target.closest("#btnFcReplayStroke")) {
          startFlashcardStrokeAnimation(0);
          return;
        }

        if (e.target.closest("[data-fc-flip]") && !e.target.closest("button, input, label, a, [data-no-flip]")) {
          touchStudyDay();
          vocabLabState.flipped = !vocabLabState.flipped;
          const cardEl = document.getElementById("flashcardBox");
          if (cardEl) {
            cardEl.classList.toggle("flipped", vocabLabState.flipped);
            if (vocabLabState.flipped) startFlashcardStrokeAnimation(260);
            else stopFcStrokeAnim();
          } else {
            renderTabContent();
          }
          return;
        }

        if (e.target.id === "btnToggleFcFilter" || e.target.id === "btnShowAllCards") {
          stopFcStrokeAnim();
          vocabLabState.onlyUnmastered = !vocabLabState.onlyUnmastered;
          vocabLabState.fcIndex = 0;
          vocabLabState.flipped = false;
          vocabLabState.fcOrder = [];
          renderTabContent();
          return;
        }

        if (e.target.id === "btnToggleFcPinyin") {
          vocabLabState.fcShowPinyin = !vocabLabState.fcShowPinyin;
          renderTabContent();
          return;
        }

        if (e.target.id === "btnFcPrev") {
          stopFcStrokeAnim();
          vocabLabState.fcIndex -= 1;
          vocabLabState.flipped = false;
          renderTabContent();
          return;
        }

        if (e.target.id === "btnFcNext") {
          stopFcStrokeAnim();
          vocabLabState.fcIndex += 1;
          vocabLabState.flipped = false;
          renderTabContent();
          return;
        }

        const fcRateBtn = e.target.closest("[data-fc-rate]");
        if (fcRateBtn) {
          stopFcStrokeAnim();
          const l = getCurrentLesson();
          const src = getActiveVocabSource(l);
          let cards = vocabLabState.onlyUnmastered
            ? src.vocab.filter((v) => !state.masteredWords[v.hanzi])
            : src.vocab;
          if (vocabLabState.fcShuffled && vocabLabState.fcOrder.length === cards.length) {
            const byHz = new Map(cards.map((w) => [w.hanzi, w]));
            const ordered = vocabLabState.fcOrder.map((hz) => byHz.get(hz)).filter(Boolean);
            if (ordered.length === cards.length) cards = ordered;
          }
          if (cards.length) {
            const curWord = cards[vocabLabState.fcIndex % cards.length];
            const rating = fcRateBtn.dataset.fcRate;
            if (rating === "hard") {
              delete state.masteredWords[curWord.hanzi];
              touchStudyDay();
            } else if (rating === "mid") {
              addXp(3);
            } else if (rating === "easy") {
              state.masteredWords[curWord.hanzi] = true;
              addXp(5);
            }
            if (vocabLabState.fcIndex + 1 >= cards.length) markLessonModeDone(src.lKey, "flashcard");
            saveState();
            vocabLabState.fcIndex += 1;
            vocabLabState.flipped = false;
          }
          renderTabContent();
          return;
        }

        const qDirBtn = e.target.closest("[data-quiz-dir]");
        if (qDirBtn) {
          vocabLabState.quizDir = qDirBtn.dataset.quizDir;
          initVocabQuiz(getCurrentLesson());
          renderTabContent();
          if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
            speak(vocabLabState.quizList[0].target.hanzi);
          }
          return;
        }

        const qOptBtn = e.target.closest("[data-quiz-opt]");
        if (qOptBtn && vocabLabState.quizChosen === null) {
          const optIdx = Number(qOptBtn.dataset.quizOpt);
          const l = getCurrentLesson();
          const src = getActiveVocabSource(l);
          const qItem = vocabLabState.quizList[vocabLabState.quizIdx];
          vocabLabState.quizChosen = optIdx;
          const ok = qItem.options[optIdx].isTarget;
          if (ok) {
            vocabLabState.quizScore += 1;
            vocabLabState.quizCombo += 1;
            addXp(8);
          } else {
            vocabLabState.quizCombo = 0;
            vocabLabState.quizMistakeWords[qItem.target.hanzi] = true;
            const retryItem = buildQuizQuestionForTarget(qItem.target, src.distractorPool);
            retryItem.isRetry = true;
            const insertAt = Math.min(vocabLabState.quizList.length, vocabLabState.quizIdx + 3);
            vocabLabState.quizList.splice(insertAt, 0, retryItem);
            vocabLabState.quizRequeuedCount += 1;
            playSfx("bad");
          }
          speak(qItem.target.hanzi);
          renderTabContent();
          return;
        }

        if (e.target.id === "btnQuizNext") {
          vocabLabState.quizIdx += 1;
          vocabLabState.quizChosen = null;
          if (vocabLabState.quizIdx >= vocabLabState.quizList.length) {
            vocabLabState.quizFinished = true;
            const src = getActiveVocabSource(getCurrentLesson());
            markLessonModeDone(src.lKey, "quiz");
          } else if (vocabLabState.quizDir === "audio_zh") {
            speak(vocabLabState.quizList[vocabLabState.quizIdx].target.hanzi);
          }
          renderTabContent();
          return;
        }

        if (e.target.id === "btnQuizRestart") {
          initVocabQuiz(getCurrentLesson());
          renderTabContent();
          if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
            speak(vocabLabState.quizList[0].target.hanzi);
          }
          return;
        }

        // Dedicated Zero-IME Pinyin Typing controls
        if (e.target.id === "btnToggleTypingHelp") {
          vocabLabState.typingShowHelp = !vocabLabState.typingShowHelp;
          renderTabContent();
          return;
        }
        const tpCharBtn = e.target.closest("[data-typing-char]");
        if (tpCharBtn) {
          vocabLabState.typingInput += tpCharBtn.dataset.typingChar;
          const inp = document.getElementById("typingInput");
          if (inp) { inp.value = vocabLabState.typingInput; inp.focus(); }
          return;
        }
        if (e.target.id === "btnTypingHint") {
          const item = vocabLabState.typingList[vocabLabState.typingIdx];
          if (item) {
            const sylCount = String(item.word.pinyin || "").split("/")[0].trim().split(/\s+/).filter(Boolean).length || 1;
            vocabLabState.typingHintLevel = Math.min(sylCount, (vocabLabState.typingHintLevel || 0) + 1);
            renderTabContent();
            const inp = document.getElementById("typingInput");
            if (inp) inp.focus();
          }
          return;
        }
        if (e.target.id === "btnTypingCheck") {
          const inp = document.getElementById("typingInput");
          if (inp) {
            bindPinyinIme(inp);
            vocabLabState.typingInput = inp.value;
          }
          const tItem = vocabLabState.typingList[vocabLabState.typingIdx];
          if (!tItem) return;
          const w = tItem.word;
          const userPy = normalizePinyinCompare(vocabLabState.typingInput);
          const targetVariants = String(w.pinyin || "").split("/").map((v) => normalizePinyinCompare(v));
          const ok = Boolean(userPy) && targetVariants.includes(userPy);
          if (ok) {
            vocabLabState.typingScore += 1;
            state.masteredWords[w.hanzi] = true;
            saveState();
            addXp(10);
          } else {
            vocabLabState.typingMistakeWords[w.hanzi] = true;
            const insertAt = Math.min(vocabLabState.typingList.length, vocabLabState.typingIdx + 3);
            vocabLabState.typingList.splice(insertAt, 0, { word: w, isRetry: true });
            vocabLabState.typingRequeuedCount += 1;
            playSfx("bad");
          }
          speak(w.hanzi);
          const hv = getHanVietLabel(w.hanzi);
          vocabLabState.typingFeedback = {
            status: ok ? "ok" : "bad",
            html: `${ok ? "" : "Từ này đã được đẩy lại hàng đợi để luyện lại! "}Đáp án: <strong style="color:var(--primary);">${escapeHtml(w.pinyin)}</strong> (<span class="zh">${escapeHtml(w.hanzi)}</span>${hv ? ` · ${escapeHtml(hv)}` : ""}) — ${escapeHtml(w.vi)}.`
          };
          renderTabContent();
          return;
        }
        if (e.target.id === "btnTypingNext") {
          vocabLabState.typingIdx += 1;
          vocabLabState.typingInput = "";
          vocabLabState.typingFeedback = null;
          vocabLabState.typingHintLevel = 0;
          if (vocabLabState.typingIdx >= vocabLabState.typingList.length) {
            vocabLabState.typingFinished = true;
            const src = getActiveVocabSource(getCurrentLesson());
            markLessonModeDone(src.lKey, "typing");
          }
          renderTabContent();
          const inp = document.getElementById("typingInput");
          if (inp) inp.focus();
          return;
        }
        if (e.target.id === "btnTypingRestart") {
          initVocabTyping(getCurrentLesson());
          renderTabContent();
          return;
        }

        const matchBtn = e.target.closest("[data-match-idx]");
        if (matchBtn && !vocabLabState.matchWrongPair) {
          const idx = Number(matchBtn.dataset.matchIdx);
          const tile = vocabLabState.matchTiles[idx];
          if (!tile || vocabLabState.matchMatchedIds[tile.id]) return;
          if (tile.type === "zh") speak(tile.hanzi);

          if (vocabLabState.matchSelected === null) {
            vocabLabState.matchSelected = idx;
            renderTabContent();
            return;
          }
          if (vocabLabState.matchSelected === idx) {
            vocabLabState.matchSelected = null;
            renderTabContent();
            return;
          }
          const first = vocabLabState.matchTiles[vocabLabState.matchSelected];
          if (first.type === tile.type) {
            vocabLabState.matchSelected = idx;
            renderTabContent();
            return;
          }
          if (first.hanzi === tile.hanzi) {
            vocabLabState.matchMatchedIds[first.id] = true;
            vocabLabState.matchMatchedIds[tile.id] = true;
            vocabLabState.matchSelected = null;
            addXp(5);
            if (Object.keys(vocabLabState.matchMatchedIds).length === vocabLabState.matchTiles.length) {
              vocabLabState.matchElapsedSec = Math.max(1, Math.round((Date.now() - vocabLabState.matchStartMs) / 1000));
              markLessonModeDone(getActiveVocabSource(getCurrentLesson()).lKey, "match");
              addXp(15);
            }
            renderTabContent();
          } else {
            const firstIdx = vocabLabState.matchSelected;
            vocabLabState.matchWrongPair = [firstIdx, idx];
            vocabLabState.matchSelected = null;
            renderTabContent();
            setTimeout(() => {
              vocabLabState.matchWrongPair = null;
              if (state.activeTab === "vocab" && vocabLabState.subMode === "match") renderTabContent();
            }, 500);
          }
          return;
        }

        if (e.target.id === "btnMatchRestart") {
          initVocabMatch(getCurrentLesson());
          renderTabContent();
          return;
        }

        const loopBtn = e.target.closest("[data-loop-line]");
        if (loopBtn) {
          toggleLoopLine(Number(loopBtn.dataset.loopLine));
          return;
        }
        if (e.target.closest("#btnToggleAutoPause")) {
          state.autoPause = !state.autoPause;
          saveState();
          renderTabContent();
          return;
        }
        if (e.target.closest("#btnStudyTogglePinyin")) {
          state.showPinyin = state.showPinyin === false;
          saveState();
          applyAppearance();
          renderTabContent();
          return;
        }
        if (e.target.closest("#btnStickyPrev")) {
          const l = getCurrentLesson();
          const activeLines = getActiveDialogueLines(l);
          if (activeLines.length) {
            dialoguePlayer.active = true;
            dialoguePlayer.paused = false;
            dialoguePlayer.idx = Math.max(0, dialoguePlayer.idx - 1);
            playCurrentDialogueLine();
          }
          return;
        }
        if (e.target.closest("#btnStickyNext")) {
          const l = getCurrentLesson();
          const activeLines = getActiveDialogueLines(l);
          if (activeLines.length) {
            dialoguePlayer.active = true;
            dialoguePlayer.paused = false;
            dialoguePlayer.idx = Math.min(activeLines.length - 1, dialoguePlayer.idx + 1);
            playCurrentDialogueLine();
          }
          return;
        }

        const wCharBtn = e.target.closest("[data-write-char]");
        if (wCharBtn) {
          vocabLabState.writeCharIdx = Number(wCharBtn.dataset.writeChar);
          renderTabContent();
          return;
        }
        if (e.target.id === "btnWriteNext" || e.target.id === "btnWritePrev") {
          const src = getActiveVocabSource(getCurrentLesson());
          const n = Math.max(1, src.vocab.length);
          vocabLabState.writeIdx = (vocabLabState.writeIdx + (e.target.id === "btnWriteNext" ? 1 : n - 1)) % n;
          vocabLabState.writeCharIdx = 0;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnWriteUndo") {
          const arr = writeStore[writeKey()];
          if (arr) arr.pop();
          redrawWritePad();
          return;
        }
        if (e.target.id === "btnWriteClear") {
          delete writeStore[writeKey()];
          redrawWritePad();
          return;
        }
        if (e.target.id === "btnWriteGhost") {
          vocabLabState.writeGhost = !vocabLabState.writeGhost;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnWriteDone") {
          addXp(3);
          e.target.textContent = "✓ Đã ghi nhận!";
          return;
        }

        const rcModeBtn = e.target.closest("[data-recall-mode]");
        if (rcModeBtn) {
          vocabLabState.recallMode = rcModeBtn.dataset.recallMode;
          vocabLabState.recallInput = "";
          vocabLabState.recallFeedback = null;
          renderTabContent();
          return;
        }
        const rcCharBtn = e.target.closest("[data-recall-char]");
        if (rcCharBtn) {
          vocabLabState.recallInput += rcCharBtn.dataset.recallChar;
          const inp = document.getElementById("recallInput");
          if (inp) inp.value = vocabLabState.recallInput;
          return;
        }
        if (e.target.id === "btnRecallBackspace") {
          const chars = Array.from(vocabLabState.recallInput);
          chars.pop();
          vocabLabState.recallInput = chars.join("");
          const inp = document.getElementById("recallInput");
          if (inp) inp.value = vocabLabState.recallInput;
          return;
        }
        if (e.target.id === "btnRecallClear") {
          vocabLabState.recallInput = "";
          const inp = document.getElementById("recallInput");
          if (inp) inp.value = "";
          return;
        }
        if (e.target.id === "btnRecallTogglePy") {
          vocabLabState.recallShowPinyin = !vocabLabState.recallShowPinyin;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnRecallCheck") {
          const inp = document.getElementById("recallInput");
          if (inp) {
            if (vocabLabState.recallMode === "pinyin") bindPinyinIme(inp);
            vocabLabState.recallInput = inp.value;
          }
          const curItem = vocabLabState.recallList[vocabLabState.recallIdx];
          const w = curItem.word;
          let ok = false;
          if (vocabLabState.recallMode === "pinyin") {
            const userPy = normalizePinyinCompare(vocabLabState.recallInput);
            const targetVariants = String(w.pinyin || "").split("/").map((v) => normalizePinyinCompare(v));
            ok = Boolean(userPy) && targetVariants.includes(userPy);
          } else {
            ok = normalizeZh(vocabLabState.recallInput) === normalizeZh(w.hanzi);
          }
          if (ok) {
            state.masteredWords[w.hanzi] = true;
            saveState();
            addXp(10);
          }
          speak(w.example || w.hanzi);
          vocabLabState.recallFeedback = {
            status: ok ? "ok" : "bad",
            html: `Đáp án đúng: <strong class="zh">${escapeHtml(w.hanzi)}</strong> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}.`
          };
          renderTabContent();
          return;
        }
        if (e.target.id === "btnRecallNext") {
          vocabLabState.recallIdx = (vocabLabState.recallIdx + 1) % vocabLabState.recallList.length;
          vocabLabState.recallInput = "";
          vocabLabState.recallFeedback = null;
          renderTabContent();
          return;
        }

        if (e.target.closest("[data-tdh-complete]")) {
          const realBtn = document.getElementById("btnToggleComplete");
          if (realBtn) realBtn.click();
          return;
        }
        if (e.target.closest("[data-tdh-next-lesson]")) {
          const realNext = document.getElementById("btnNextLesson");
          if (realNext) realNext.click();
          return;
        }
        if (e.target.closest("#btnToggleComplete")) {
          const b = getCurrentBook(), l = getCurrentLesson();
          const key = lessonKey(b.id, l.lesson);
          if (state.completed[key]) delete state.completed[key];
          else {
            state.completed[key] = true;
            addXp(25);
          }
          saveState();
          renderAll();
          return;
        }

        if (e.target.closest("#btnNextLesson")) {
          const b = getCurrentBook();
          if (b && state.lessonNum < b.lessons.length) selectLesson(state.lessonNum + 1);
          else {
            const bi = BOOK_ORDER.indexOf(state.bookId);
            if (bi >= 0 && bi < BOOK_ORDER.length - 1) selectBook(BOOK_ORDER[bi + 1], 1, "lesson");
          }
          return;
        }

        if (e.target.id === "btnToggleVi") {
          state.showVi = !state.showVi;
          saveState();
          renderTabContent();
          return;
        }
        if (e.target.id === "btnToggleRate") {
          const order = [1.0, 0.65, 0.85, 1.25];
          const curIdx = order.indexOf(Number(state.speechRate));
          state.speechRate = order[(curIdx + 1) % order.length];
          saveState();
          renderTabContent();
          return;
        }
        if (e.target.closest("#btnToggleTheme")) {
          state.theme = state.theme === "dark" ? "light" : "dark";
          saveState();
          applyTheme();
          return;
        }

        // Save vocab star
        const starBtn = e.target.closest("[data-save-word]");
        if (starBtn) {
          const obj = JSON.parse(starBtn.dataset.saveWord);
          const idx = state.savedWords.findIndex((w) => w.hanzi === obj.hanzi);
          if (idx >= 0) state.savedWords.splice(idx, 1);
          else {
            state.savedWords.unshift(obj);
            addXp(5);
          }
          saveState();
          updateHeaderStats();
          renderTabContent();
          if (state.view === "shadowing") {
            const vStrip = document.getElementById("shVocabStripCard");
            const activeVid = getActiveShadowingVideo();
            if (vStrip && activeVid) vStrip.innerHTML = renderShadowingVocabStripHtml(activeVid);
          }
          if (!document.getElementById("charModal").classList.contains("hidden")) renderCharModalBody();
          const pop = document.getElementById("wordPeekPopover");
          if (pop && !pop.classList.contains("hidden") && wordPeekState.word) {
            pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
          }
          return;
        }

        // Cloze slots & bank
        const slotEl = e.target.closest("[data-cloze-slot]");
        if (slotEl) {
          const idKey = slotEl.dataset.clozeSlot;
          const bIdx = Number(slotEl.dataset.blankIdx);
          const parts = idKey.split("-");
          const itemIdx = Number(parts[parts.length - 1]);
          if (clozeUserAnswers[idKey] && clozeUserAnswers[idKey][bIdx]) {
            // Clicking a filled word returns it to the word bank and focuses this blank
            clozeUserAnswers[idKey][bIdx] = "";
            delete drillFeedback[idKey];
          }
          activeClozeSlot = { idKey, blankIdx: bIdx, itemIdx };
          renderTabContent();
          return;
        }

        const bankChip = e.target.closest("[data-bank-word]");
        if (bankChip) {
          const l = getCurrentLesson();
          const slot = activeClozeSlot || setFirstUnfilledCloze(l);
          if (!slot) return;
          const item = l.exercises.cloze.items[slot.itemIdx];
          if (!clozeUserAnswers[slot.idKey]) clozeUserAnswers[slot.idKey] = new Array(item.answers.length).fill("");
          clozeUserAnswers[slot.idKey][slot.blankIdx] = bankChip.dataset.bankWord;
          delete drillFeedback[slot.idKey];
          activeClozeSlot = null;
          setFirstUnfilledCloze(l);
          renderTabContent();
          return;
        }

        if (e.target.id === "btnResetCloze") {
          const prefix = lessonKey(state.bookId, state.lessonNum) + "-cloze-";
          Object.keys(clozeUserAnswers).forEach((k) => { if (k.startsWith(prefix)) delete clozeUserAnswers[k]; });
          Object.keys(drillFeedback).forEach((k) => { if (k.startsWith(prefix)) delete drillFeedback[k]; });
          activeClozeSlot = null;
          renderTabContent();
          return;
        }

        const chkCloze = e.target.closest("[data-check-cloze]");
        if (chkCloze) {
          const idKey = chkCloze.dataset.checkCloze;
          const idx = Number(chkCloze.dataset.idx);
          const item = getCurrentLesson().exercises.cloze.items[idx];
          const userArr = clozeUserAnswers[idKey] || [];
          const ok = item.answers.every((ans, i) => (userArr[i] || "").trim() === ans);
          if (ok) addXp(10);
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `${ok ? "" : `Đáp án chuẩn: <strong class="zh">${escapeHtml(item.answers.join(" / "))}</strong>. `}${escapeHtml(item.pinyin ? item.pinyin + " — " : "")}${escapeHtml(item.explanation)}`
          };
          renderTabContent();
          return;
        }

        // Scramble tiles
        const addTile = e.target.closest("[data-add-tile]");
        if (addTile) {
          const idKey = addTile.dataset.addTile;
          const ti = Number(addTile.dataset.tileIdx);
          if (!scrambleUserTiles[idKey]) scrambleUserTiles[idKey] = [];
          scrambleUserTiles[idKey].push(ti);
          renderTabContent();
          return;
        }
        const remTile = e.target.closest("[data-remove-tile]");
        if (remTile) {
          const idKey = remTile.dataset.removeTile;
          const pos = Number(remTile.dataset.pos);
          if (scrambleUserTiles[idKey]) scrambleUserTiles[idKey].splice(pos, 1);
          renderTabContent();
          return;
        }
        const resetScr = e.target.closest("[data-reset-scr]");
        if (resetScr) {
          const idKey = resetScr.dataset.resetScr;
          delete scrambleUserTiles[idKey];
          delete drillFeedback[idKey];
          renderTabContent();
          return;
        }
        const chkScr = e.target.closest("[data-check-scr]");
        if (chkScr) {
          const idKey = chkScr.dataset.checkScr;
          const idx = Number(chkScr.dataset.idx);
          const item = getCurrentLesson().exercises.scramble[idx];
          const built = (scrambleUserTiles[idKey] || []).map((ti) => item.parts[ti]).join("");
          const ok = normalizeZh(built) === normalizeZh(item.answer);
          if (ok) { addXp(10); speak(item.answer); }
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `<strong class="zh">${escapeHtml(item.answer)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>. ${escapeHtml(item.explanation)}`
          };
          renderTabContent();
          return;
        }

        // Error correction
        const preCorr = e.target.closest("[data-prefill-corr]");
        if (preCorr) {
          const inp = document.getElementById("input-" + preCorr.dataset.prefillCorr);
          if (inp) { inp.value = preCorr.dataset.wrong; inp.focus(); }
          return;
        }
        const chkCorr = e.target.closest("[data-check-corr]");
        if (chkCorr) {
          const idKey = chkCorr.dataset.checkCorr;
          const idx = Number(chkCorr.dataset.idx);
          const item = getCurrentLesson().exercises.correction[idx];
          const inp = document.getElementById("input-" + idKey);
          const userVal = inp ? inp.value : "";
          const variants = item.right.split("/").map((v) => normalizeZh(v));
          const ok = variants.includes(normalizeZh(userVal));
          if (ok) addXp(10);
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `Câu đúng: <strong class="zh">${escapeHtml(item.right)}</strong> (${escapeHtml(item.pinyin)}). Giải thích: ${escapeHtml(item.explanation)}`
          };
          renderTabContent();
          const newInp = document.getElementById("input-" + idKey);
          if (newInp) newInp.value = userVal;
          return;
        }

        // True / False
        const chkTf = e.target.closest("[data-check-tf]");
        if (chkTf) {
          const idKey = chkTf.dataset.checkTf;
          const idx = Number(chkTf.dataset.idx);
          const choice = chkTf.dataset.choice === "true";
          const item = getCurrentLesson().exercises.true_false[idx];
          const ok = choice === item.isTrue;
          if (ok) addXp(8);
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: escapeHtml(item.explanation)
          };
          renderTabContent();
          return;
        }

        // Dictation
        if (e.target.id === "btnToggleDictIme") {
          state.dictationIme = !state.dictationIme;
          saveState();
          renderTabContent();
          return;
        }
        const chkDict = e.target.closest("[data-check-dict]");
        if (chkDict) {
          const idKey = chkDict.dataset.checkDict;
          const idx = Number(chkDict.dataset.idx);
          const item = getCurrentLesson().exercises.dictation[idx];
          const inp = document.getElementById("input-" + idKey);
          if (inp && state.dictationIme) bindPinyinIme(inp);
          const userVal = inp ? inp.value : "";
          const ok = state.dictationIme
            ? Boolean(normalizePinyinCompare(userVal)) && normalizePinyinCompare(userVal) === normalizePinyinCompare(item.pinyin)
            : normalizeZh(userVal) === normalizeZh(item.hanzi);
          if (ok) addXp(15);
          const diffHtml = state.dictationIme
            ? `<span style="font-weight:700;">Bạn gõ: ${escapeHtml(userVal || "(trống)")}</span>`
            : `Đối chiếu từng chữ: <span class="zh" style="font-size:18px;">${computeCharDiffHtml(userVal, item.hanzi)}</span>`;
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `${diffHtml}<br/>Đáp án: <strong class="zh">${escapeHtml(item.hanzi)}</strong> · ${escapeHtml(item.pinyin)} — <em>${escapeHtml(item.vi)}</em>`
          };
          renderTabContent();
          const newInp = document.getElementById("input-" + idKey);
          if (newInp) newInp.value = userVal;
          return;
        }

        const revDict = e.target.closest("[data-reveal-dict]");
        if (revDict) {
          const idKey = revDict.dataset.revealDict;
          const idx = Number(revDict.dataset.idx);
          const item = getCurrentLesson().exercises.dictation[idx];
          const inp = document.getElementById("input-" + idKey);
          const savedVal = inp ? inp.value : "";
          drillFeedback[idKey] = {
            status: "info",
            html: `<strong class="zh" style="font-size:17px;">${escapeHtml(item.hanzi)}</strong> · ${escapeHtml(item.pinyin)} — <em>${escapeHtml(item.vi)}</em>`
          };
          renderTabContent();
          const newInp = document.getElementById("input-" + idKey);
          if (newInp) newInp.value = savedVal;
          return;
        }

        // Translation reveal
        const revTrans = e.target.closest("[data-reveal-trans]");
        if (revTrans) {
          const kind = revTrans.dataset.revealTrans;
          const idKey = revTrans.dataset.idkey;
          const idx = Number(revTrans.dataset.idx);
          const item = getCurrentLesson().exercises.translation[kind][idx];
          const inp = document.getElementById("input-" + idKey);
          const savedVal = inp ? inp.value : "";
          addXp(5);
          drillFeedback[idKey] = {
            status: "info",
            html: kind === "cn_to_vi"
              ? `<strong>Bản dịch chuẩn:</strong> ${escapeHtml(item.vi)}`
              : `<strong class="zh" style="font-size:17px;">${escapeHtml(item.cn)}</strong> (${escapeHtml(item.pinyin)}) <button class="audio-btn" data-speak="${escapeHtml(item.cn)}" style="margin-left:6px;">Nghe</button>`
          };
          renderTabContent();
          const newInp = document.getElementById("input-" + idKey);
          if (newInp) newInp.value = savedVal;
          return;
        }

        // QA reveal
        const revQa = e.target.closest("[data-reveal-qa]");
        if (revQa) {
          const idKey = revQa.dataset.revealQa;
          const idx = Number(revQa.dataset.idx);
          const item = getCurrentLesson().exercises.qa[idx];
          const inp = document.getElementById("input-" + idKey);
          const savedVal = inp ? inp.value : "";
          addXp(5);
          drillFeedback[idKey] = {
            status: "info",
            html: `<strong class="zh" style="font-size:17px;">${escapeHtml(item.sampleAnswer)}</strong> <button class="audio-btn" data-speak="${escapeHtml(item.sampleAnswer)}" style="margin-left:6px;">Nghe mẫu</button>`
          };
          renderTabContent();
          const newInp = document.getElementById("input-" + idKey);
          if (newInp) newInp.value = savedVal;
          return;
        }

        // Study Memo Overlay controls (Floating Right-Edge Dock + Canvas)
        if (e.target.closest("#btnToggleMemo") || e.target.closest("#btnCloseMemo")) {
          memoState.open = Boolean(e.target.closest("#btnToggleMemo")) ? !memoState.open : false;
          renderTabContent();
          return;
        }
        const memoToolBtn = e.target.closest("[data-memo-tool]");
        if (memoToolBtn) {
          memoState.tool = memoToolBtn.dataset.memoTool;
          renderFloatingMemoDock();
          const cv = document.getElementById("studyMemoCanvas");
          if (cv) cv.classList.toggle("cursor-mode", !memoState.open || memoState.tool === "cursor");
          return;
        }
        if (e.target.closest("#btnMemoUndo")) {
          const k = memoKey();
          if (memoStore[k] && memoStore[k].length) {
            memoStore[k].pop();
            saveMemoStore();
            redrawStudyMemo();
          }
          return;
        }
        if (e.target.closest("#btnMemoClear")) {
          delete memoStore[memoKey()];
          saveMemoStore();
          redrawStudyMemo();
          return;
        }

        // Character Quick Inspector controls
        const charSpan = e.target.closest("[data-inspect-char]");
        if (charSpan) {
          closeWordPeekPopover();
          openCharModal(charSpan.dataset.inspectChar);
          return;
        }
        if (e.target.id === "btnCloseCharModal" || e.target.id === "charModal") {
          stopStrokeAnim();
          document.getElementById("charModal").classList.add("hidden");
          return;
        }
        if (e.target.id === "btnCharReplayStroke") {
          charInspectorState.mode = "stroke";
          charInspectorState.stepIdx = 0;
          playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
          return;
        }
        if (e.target.id === "btnCharStepStroke") {
          const d = getCharStrokeData(charInspectorState.char);
          if (d && d.s.length) {
            const nextIdx = (charInspectorState.stepIdx + 1) % d.s.length;
            charInspectorState.mode = "stroke";
            playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, nextIdx, false);
          }
          return;
        }
        if (e.target.id === "btnCharToggleMode") {
          stopStrokeAnim();
          charInspectorState.mode = charInspectorState.mode === "draw" ? "stroke" : "draw";
          renderCharModalBody();
          if (charInspectorState.mode === "stroke") {
            playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
          }
          return;
        }
        const strokeStepBtn = e.target.closest("[data-stroke-step]");
        if (strokeStepBtn) {
          const step = Number(strokeStepBtn.dataset.strokeStep);
          if (charInspectorState.mode !== "stroke") {
            charInspectorState.mode = "stroke";
            charInspectorState.stepIdx = step;
            renderCharModalBody();
          }
          playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, step, false);
          return;
        }
        if (e.target.id === "btnWriteAnimate" || e.target.closest("[data-write-step]")) {
          const l = getCurrentLesson();
          const wv = l && l.vocab[vocabLabState.writeIdx % l.vocab.length];
          const wchars = wv ? Array.from(wv.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch)) : [];
          const curCh = wchars[vocabLabState.writeCharIdx] || wchars[0];
          const ov = document.getElementById("writeStrokeOverlay");
          const stepBtn = e.target.closest("[data-write-step]");
          if (curCh && ov) {
            ov.classList.remove("hidden");
            if (stepBtn) {
              playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, Number(stepBtn.dataset.writeStep), false, () => ov.classList.add("hidden"));
            } else {
              playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, 0, true, () => ov.classList.add("hidden"));
            }
          }
          return;
        }
        if (e.target.id === "btnCharMiniClear") {
          charInspectorState.strokes = [];
          redrawCharMiniPad();
          return;
        }
        if (e.target.id === "btnCharMiniGhost") {
          charInspectorState.showGhost = !charInspectorState.showGhost;
          renderCharModalBody();
          return;
        }
        if (e.target.id === "btnCharSaveNotebook") {
          const ch = charInspectorState.char;
          const idxData = getCharIndex();
          const ex = idxData.wordExact[ch];
          const rad = idxData.radicalByChar[ch];
          const py = ex ? ex.pinyin : ((idxData.pinyinHints[ch] && idxData.pinyinHints[ch][0]) || (rad ? rad.py : "—"));
          const vi = ex ? ex.vi : (rad ? `Bộ ${rad.hv}: ${rad.vi}` : "Chữ Hán tra nhanh");
          const existingIdx = state.savedWords.findIndex((w) => w.hanzi === ch);
          if (existingIdx >= 0) state.savedWords.splice(existingIdx, 1);
          else {
            state.savedWords.unshift({ hanzi: ch, pinyin: py, vi, source: "Tra chữ nhanh" });
            addXp(5);
          }
          saveState();
          updateHeaderStats();
          renderCharModalBody();
          return;
        }
        if (e.target.id === "btnCharJumpWrite") {
          const vIdx = Number(e.target.dataset.vidx);
          const l = getCurrentLesson();
          if (l && l.vocab[vIdx]) {
            const wchars = Array.from(l.vocab[vIdx].hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
            const cIdx = Math.max(0, wchars.indexOf(charInspectorState.char));
            vocabLabState.writeIdx = vIdx;
            vocabLabState.writeCharIdx = cIdx;
          }
          vocabLabState.subMode = "write";
          state.activeTab = "vocab";
          document.getElementById("charModal").classList.add("hidden");
          saveState();
          renderTabContent();
          return;
        }
        const charJumpBtn = e.target.closest("[data-char-jump-book]");
        if (charJumpBtn) {
          document.getElementById("charModal").classList.add("hidden");
          selectBook(charJumpBtn.dataset.charJumpBook, Number(charJumpBtn.dataset.charJumpLesson), "lesson");
          return;
        }

        // Print Studio A4 controls
        const openPsBtn = e.target.closest("[data-open-print-studio]");
        if (openPsBtn) {
          openPrintStudio(openPsBtn.dataset.openPrintStudio);
          return;
        }
        if (e.target.id === "btnClosePrintStudio" || e.target.id === "printStudioModal") {
          document.getElementById("printStudioModal").classList.add("hidden");
          return;
        }
        if (e.target.id === "btnExecutePrintA4") {
          executePrintA4();
          return;
        }
        const psPropBtn = e.target.closest("[data-ps-prop]");
        if (psPropBtn) {
          printStudioState[psPropBtn.dataset.psProp] = psPropBtn.dataset.psVal;
          renderPrintStudioModal();
          return;
        }

        // Hard Workbook Challenges (Sections 5-7)
        if (e.target.id === "btnJumpHardDrills") {
          const el = document.getElementById("wbHardAnchor");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        const hintNoHint = e.target.closest("[data-hint-nohint]");
        if (hintNoHint) {
          const idKey = hintNoHint.dataset.hintNohint;
          hardNoHintUsed[idKey] = !hardNoHintUsed[idKey];
          renderTabContent();
          return;
        }
        const chkNoHint = e.target.closest("[data-check-nohint]");
        if (chkNoHint) {
          const idKey = chkNoHint.dataset.checkNohint;
          const idx = Number(chkNoHint.dataset.idx);
          const prefix = lessonKey(state.bookId, state.lessonNum);
          const item = buildHardWorkbookData(getCurrentLesson(), prefix).noHintItems[idx];
          const inp = document.getElementById("input-" + idKey);
          const userVal = inp ? inp.value : (hardNoHintInputs[idKey] || "");
          hardNoHintInputs[idKey] = userVal;
          const ok = normalizeZh(userVal) === normalizeZh(item.answer);
          if (ok) { addXp(hardNoHintUsed[idKey] ? 8 : 15); speak(item.fullExample); } else playSfx("bad");
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `Đáp án đúng: <strong class="zh">${escapeHtml(item.answer)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>.`
          };
          renderTabContent();
          return;
        }
        const addHTile = e.target.closest("[data-add-htile]");
        if (addHTile) {
          const idKey = addHTile.dataset.addHtile;
          const ti = Number(addHTile.dataset.tileIdx);
          if (!hardScrambleTiles[idKey]) hardScrambleTiles[idKey] = [];
          hardScrambleTiles[idKey].push(ti);
          renderTabContent();
          return;
        }
        const remHTile = e.target.closest("[data-rem-htile]");
        if (remHTile) {
          const idKey = remHTile.dataset.remHtile;
          const pos = Number(remHTile.dataset.pos);
          if (hardScrambleTiles[idKey]) hardScrambleTiles[idKey].splice(pos, 1);
          renderTabContent();
          return;
        }
        const resetHScr = e.target.closest("[data-reset-hscr]");
        if (resetHScr) {
          const idKey = resetHScr.dataset.resetHscr;
          delete hardScrambleTiles[idKey];
          delete drillFeedback[idKey];
          renderTabContent();
          return;
        }
        const chkHScr = e.target.closest("[data-check-hscr]");
        if (chkHScr) {
          const idKey = chkHScr.dataset.checkHscr;
          const idx = Number(chkHScr.dataset.idx);
          const prefix = lessonKey(state.bookId, state.lessonNum);
          const item = buildHardWorkbookData(getCurrentLesson(), prefix).hardScrambleItems[idx];
          const built = (hardScrambleTiles[idKey] || []).map((ti) => item.tiles[ti]).join("");
          const ok = normalizeZh(built) === item.answer;
          if (ok) { addXp(18); speak(item.fullDisplay); } else playSfx("bad");
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `<strong class="zh">${escapeHtml(item.fullDisplay)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>`
          };
          renderTabContent();
          return;
        }
        const hMcqBtn = e.target.closest("[data-hmcq-opt]");
        if (hMcqBtn) {
          const idKey = hMcqBtn.dataset.idkey;
          const idx = Number(hMcqBtn.dataset.idx);
          const oi = Number(hMcqBtn.dataset.hmcqOpt);
          const prefix = lessonKey(state.bookId, state.lessonNum);
          const item = buildHardWorkbookData(getCurrentLesson(), prefix).mcqItems[idx];
          hardMcqChosen[idKey] = oi;
          const ok = Boolean(item.options[oi] && item.options[oi].isFaulty);
          if (ok) addXp(15); else playSfx("bad");
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `Câu sai là: <strong class="zh">${escapeHtml(item.wrong)}</strong> ➔ Sửa đúng: <strong class="zh">${escapeHtml(item.right)}</strong> (${escapeHtml(item.pinyin)}). ${escapeHtml(item.explanation)}`
          };
          renderTabContent();
          return;
        }
        const chkHTrans = e.target.closest("[data-check-htrans]");
        if (chkHTrans) {
          const idKey = chkHTrans.dataset.checkHtrans;
          const idx = Number(chkHTrans.dataset.idx);
          const prefix = lessonKey(state.bookId, state.lessonNum);
          const item = buildHardWorkbookData(getCurrentLesson(), prefix).strictTransItems[idx];
          const inp = document.getElementById("input-" + idKey);
          const userVal = inp ? inp.value : (hardTransInputs[idKey] || "");
          hardTransInputs[idKey] = userVal;
          const ok = normalizeZh(userVal) === normalizeZh(item.cn);
          if (ok) { addXp(20); speak(item.cn); } else playSfx("bad");
          const diffHtml = computeCharDiffHtml(userVal, item.cn);
          drillFeedback[idKey] = {
            status: ok ? "ok" : "bad",
            html: `Đối chiếu từng chữ: <span class="zh" style="font-size:18px;">${diffHtml}</span><br/>Đáp án chuẩn: <strong class="zh">${escapeHtml(item.cn)}</strong> (${escapeHtml(item.pinyin)})`
          };
          renderTabContent();
          return;
        }

        // Settings Modal controls
        if (e.target.closest("#btnOpenSettings")) {
          closeMobileDrawer();
          renderSettingsModal();
          document.getElementById("settingsModal").classList.remove("hidden");
          return;
        }
        if (e.target.id === "btnCloseSettings" || e.target.id === "settingsModal") {
          document.getElementById("settingsModal").classList.add("hidden");
          return;
        }
        const setLangBtn = e.target.closest("[data-set-lang]");
        if (setLangBtn) {
          state.uiLang = setLangBtn.dataset.setLang;
          saveState();
          renderAll();
          renderSettingsModal();
          return;
        }
        const setFontViBtn = e.target.closest("[data-set-fontvi]");
        if (setFontViBtn) {
          state.fontVi = setFontViBtn.dataset.setFontvi;
          saveState();
          applyAppearance();
          renderSettingsModal();
          return;
        }
        const setFontZhBtn = e.target.closest("[data-set-fontzh]");
        if (setFontZhBtn) {
          state.fontZh = setFontZhBtn.dataset.setFontzh;
          saveState();
          applyAppearance();
          renderSettingsModal();
          return;
        }
        const setScaleBtn = e.target.closest("[data-set-scale]");
        if (setScaleBtn) {
          state.fontScale = Number(setScaleBtn.dataset.setScale);
          saveState();
          applyAppearance();
          renderSettingsModal();
          return;
        }
        const setThemeBtn = e.target.closest("[data-set-theme]");
        if (setThemeBtn) {
          state.theme = setThemeBtn.dataset.setTheme;
          saveState();
          applyTheme();
          renderSettingsModal();
          return;
        }
        const setRateBtn = e.target.closest("[data-set-rate]");
        if (setRateBtn) {
          state.speechRate = Number(setRateBtn.dataset.setRate);
          saveState();
          renderSettingsModal();
          if (state.activeTab === "study") renderTabContent();
          return;
        }
        const setStyleBtn = e.target.closest("[data-set-style]");
        if (setStyleBtn) {
          state.uiStyle = setStyleBtn.dataset.setStyle;
          saveState();
          applyAppearance();
          renderSettingsModal();
          return;
        }
        const setSfxBtn = e.target.closest("[data-set-sfx]");
        if (setSfxBtn) {
          state.sfx = state.sfx === false;
          if (state.sfx) playSfx("ok");
          saveState();
          renderSettingsModal();
          return;
        }

        // Focus Mode removed in 3-tier layout (no sidebar); keep safe Tone Color, Roleplay & Floating Player controls
        if (e.target.closest("#btnToggleToneColor")) {
          state.toneColors = !state.toneColors;
          saveState();
          renderTabContent();
          return;
        }
        if (e.target.closest("#btnToggleRoleplay")) {
          stopDialoguePlayback();
          roleplayState.active = !roleplayState.active;
          roleplayState.playing = false;
          roleplayState.turnIdx = 0;
          roleplayState.runId += 1;
          renderTabContent();
          return;
        }
        const rpSpeakerBtn = e.target.closest("[data-rp-speaker]");
        if (rpSpeakerBtn) {
          roleplayState.userSpeaker = rpSpeakerBtn.dataset.rpSpeaker;
          roleplayState.playing = false;
          roleplayState.turnIdx = 0;
          roleplayState.runId += 1;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnRpMask") {
          roleplayState.maskUserText = !roleplayState.maskUserText;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnRpStart") {
          stopDialoguePlayback();
          roleplayState.playing = true;
          roleplayState.turnIdx = 0;
          stepRoleplay();
          return;
        }
        if (e.target.id === "btnRpNext") {
          roleplayState.turnIdx += 1;
          stepRoleplay();
          return;
        }
        if (e.target.id === "btnRpMic") {
          runRoleplayMic();
          return;
        }

        // 4-Part Textbook Texts, Reading Comprehension & Per-Text Dictation controls
        const textPartBtn = e.target.closest("[data-text-part]");
        if (textPartBtn) {
          stopDialoguePlayback(true);
          roleplayState.playing = false; roleplayState.turnIdx = 0; roleplayState.userSpeaker = ""; roleplayState.runId += 1;
          studyTextState.textIdx = Number(textPartBtn.dataset.textPart) || 0;
          studyTextState.subMode = "read";
          studyTextState.showRefInQuiz = false;
          renderTabContent();
          return;
        }
        const textSubBtn = e.target.closest("[data-text-submode]");
        if (textSubBtn) {
          stopDialoguePlayback(true);
          studyTextState.subMode = textSubBtn.dataset.textSubmode;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnToggleTextRef") {
          studyTextState.showRefInQuiz = !studyTextState.showRefInQuiz;
          renderTabContent();
          return;
        }
        if (e.target.id === "btnResetTextQuiz") {
          const l = getCurrentLesson();
          if (l) {
            const prefix = `${lessonKey(state.bookId, l.lesson)}-t${studyTextState.textIdx}-q`;
            Object.keys(studyTextState.quizAnswers).forEach((k) => {
              if (k.startsWith(prefix)) delete studyTextState.quizAnswers[k];
            });
            renderTabContent();
          }
          return;
        }
        const tqBtn = e.target.closest("[data-text-quiz-opt]");
        if (tqBtn) {
          const l = getCurrentLesson();
          const curText = getActiveLessonTexts(l)[studyTextState.textIdx];
          const qi = Number(tqBtn.dataset.qidx);
          const oi = Number(tqBtn.dataset.textQuizOpt);
          if (curText && curText.readingQuiz && curText.readingQuiz[qi]) {
            const qKey = `${lessonKey(state.bookId, l.lesson)}-t${studyTextState.textIdx}-q${qi}`;
            const firstTry = studyTextState.quizAnswers[qKey] === undefined;
            studyTextState.quizAnswers[qKey] = oi;
            const ok = oi === curText.readingQuiz[qi].answerIdx;
            playSfx(ok ? "ok" : "bad");
            if (ok && firstTry) addXp(5);
            renderTabContent();
          }
          return;
        }
        if (e.target.id === "btnToggleTextDictIme") {
          state.dictationIme = !state.dictationIme;
          saveState();
          renderTabContent();
          return;
        }
        const tdCheck = e.target.closest("[data-text-dict-check]");
        if (tdCheck) {
          const dKey = tdCheck.dataset.textDictCheck;
          const di = Number(tdCheck.dataset.didx);
          const lines = getActiveDialogueLines(getCurrentLesson());
          const line = lines[di];
          if (line) {
            const rawVal = (studyTextState.dictInputs[dKey] || "").trim();
            const normUser = normalizeZh(rawVal);
            const normRef = normalizeZh(line.hanzi);
            const normPyUser = rawVal.toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, "");
            const normPyRef = (line.pinyin || "").toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, "");
            const ok = (normUser && normUser === normRef) || (normPyUser && normPyUser === normPyRef);
            playSfx(ok ? "ok" : "bad");
            if (ok) addXp(5);
            const diffHtml = normUser && /[\u4e00-\u9fff]/.test(rawVal)
              ? `Đối chiếu từng chữ: <span class="zh" style="font-size:17px;">${computeCharDiffHtml(rawVal, line.hanzi)}</span>`
              : `<span>Bạn gõ: <strong>${escapeHtml(rawVal || "(trống)")}</strong></span>`;
            studyTextState.dictFeedback[dKey] = {
              status: ok ? "ok" : "bad",
              html: `${diffHtml}<br/>Đáp án: <strong class="zh">${escapeHtml(line.hanzi)}</strong> · <span style="color:var(--primary);">${escapeHtml(line.pinyin)}</span> — <em>${escapeHtml(line.vi)}</em>`,
            };
            renderTabContent();
          }
          return;
        }
        const tdReveal = e.target.closest("[data-text-dict-reveal]");
        if (tdReveal) {
          const dKey = tdReveal.dataset.textDictReveal;
          const di = Number(tdReveal.dataset.didx);
          const lines = getActiveDialogueLines(getCurrentLesson());
          const line = lines[di];
          if (line) {
            studyTextState.dictFeedback[dKey] = {
              status: "info",
              html: `<strong class="zh" style="font-size:17px;">${escapeHtml(line.hanzi)}</strong> · <span style="color:var(--primary);">${escapeHtml(line.pinyin)}</span> — <em>${escapeHtml(line.vi)}</em>`,
            };
            renderTabContent();
          }
          return;
        }

        // Floating Player Bar controls
        if (e.target.id === "btnFpPlay") {
          startOrToggleDialoguePlayback();
          return;
        }
        if (e.target.id === "btnFpStop") {
          stopDialoguePlayback();
          return;
        }
        if (e.target.id === "btnFpPrev") {
          dialoguePlayer.idx = Math.max(0, dialoguePlayer.idx - 1);
          dialoguePlayer.paused = false;
          playCurrentDialogueLine();
          return;
        }
        if (e.target.id === "btnFpNext") {
          const l = getCurrentLesson();
          const activeLines = getActiveDialogueLines(l);
          if (l && dialoguePlayer.idx < activeLines.length - 1) {
            dialoguePlayer.idx += 1;
            dialoguePlayer.paused = false;
            playCurrentDialogueLine();
          } else stopDialoguePlayback();
          return;
        }
        if (e.target.id === "btnToggleRateFp") {
          const order = [1.0, 0.65, 0.85, 1.25];
          const curIdx = order.indexOf(Number(state.speechRate));
          state.speechRate = order[(curIdx + 1) % order.length];
          saveState();
          updateFloatingPlayerBar();
          if (state.activeTab === "study") renderTabContent();
          return;
        }

        // Progress Dashboard & Heatmap controls
        if (e.target.closest("#streakBadge") || e.target.closest("#btnOpenProgressRail")) {
          closeMobileDrawer();
          renderProgressModal();
          document.getElementById("progressModal").classList.remove("hidden");
          return;
        }
        if (e.target.id === "btnCloseProgress" || e.target.id === "progressModal") {
          document.getElementById("progressModal").classList.add("hidden");
          return;
        }
        const progJumpBtn = e.target.closest("[data-prog-jump]");
        if (progJumpBtn) {
          document.getElementById("progressModal").classList.add("hidden");
          selectBook(progJumpBtn.dataset.progJump, 1, "book");
          return;
        }

        // Beginner Study Roadmap Modal controls
        if (e.target.closest("#btnOpenRoadmap")) {
          closeMobileDrawer();
          renderRoadmapModal();
          document.getElementById("roadmapModal").classList.remove("hidden");
          return;
        }
        if (e.target.id === "btnCloseRoadmap" || e.target.id === "roadmapModal") {
          document.getElementById("roadmapModal").classList.add("hidden");
          return;
        }
        const rmActionBtn = e.target.closest("[data-roadmap-action]");
        if (rmActionBtn) {
          const act = rmActionBtn.dataset.roadmapAction;
          document.getElementById("roadmapModal").classList.add("hidden");
          if (act === "tools") {
            const thost = document.getElementById("toolsModalBody");
            if (!window.PINYIN_REF && thost) {
              thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
            } else {
              renderToolsModalBody();
            }
            document.getElementById("toolsModal").classList.remove("hidden");
            if (!window.PINYIN_REF) ensureReferenceData().then(() => renderToolsModalBody());
          } else {
            state.activeTab = act;
            selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
          }
          return;
        }
        const rmBookBtn = e.target.closest("[data-roadmap-book]");
        if (rmBookBtn) {
          document.getElementById("roadmapModal").classList.add("hidden");
          selectBook(rmBookBtn.dataset.roadmapBook, 1, "book");
          return;
        }

        // Reference Tools Modal controls
        if (e.target.closest("#btnOpenTools")) {
          closeMobileDrawer();
          const thost = document.getElementById("toolsModalBody");
          if (!window.PINYIN_REF && thost) {
            thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
            document.getElementById("toolsModal").classList.remove("hidden");
            ensureReferenceData().then(() => renderToolsModalBody());
          } else {
            renderToolsModalBody();
            document.getElementById("toolsModal").classList.remove("hidden");
          }
          return;
        }
        if (e.target.id === "btnCloseTools" || e.target.id === "toolsModal") {
          document.getElementById("toolsModal").classList.add("hidden");
          return;
        }
        const toolsTabBtn = e.target.closest("[data-tools-tab]");
        if (toolsTabBtn) {
          toolsState.tab = toolsTabBtn.dataset.toolsTab;
          renderToolsModalBody();
          return;
        }
        const pickSylBtn = e.target.closest("[data-pick-syl]");
        if (pickSylBtn) {
          const syl = pickSylBtn.dataset.pickSyl;
          toolsState.selectedSyl = syl;
          const insp = document.getElementById("pinyinInspectorHost");
          if (insp) insp.innerHTML = renderPinyinInspectorHtml();
          const grid = document.getElementById("pinyinGridHost");
          if (grid) grid.innerHTML = renderPinyinGridHtml();
          const entry = getPinyinRef().syllables[syl];
          const ch = entry ? firstPlayableChar(entry[2]) : "";
          if (ch) speak(ch);
          return;
        }
        const pyGrpBtn = e.target.closest("[data-py-group]");
        if (pyGrpBtn) {
          toolsState.pinyinGroup = pyGrpBtn.dataset.pyGroup;
          renderToolsModalBody();
          return;
        }
        const radStrokeBtn = e.target.closest("[data-rad-stroke]");
        if (radStrokeBtn) {
          toolsState.radicalStrokes = radStrokeBtn.dataset.radStroke;
          document.querySelectorAll("[data-rad-stroke]").forEach((b) => {
            b.classList.toggle("primary", b.dataset.radStroke === toolsState.radicalStrokes);
          });
          const host = document.getElementById("radicalsGridHost");
          if (host) host.innerHTML = renderRadicalsGridHtml();
          return;
        }

        // Search Modal controls
        if (e.target.closest("#btnOpenSearch")) {
          closeMobileDrawer();
          document.getElementById("searchModal").classList.remove("hidden");
          const sInp = document.getElementById("searchInput");
          sInp.value = "";
          renderSearchResults("");
          sInp.focus();
          if (!window.EXTENDED_DICT || BOOK_ORDER.some((id) => !curriculum[id])) {
            Promise.all([ensureExtendedDict(), ensureAllBooksLoaded()]).then(() => {
              if (!document.getElementById("searchModal").classList.contains("hidden")) {
                renderSearchResults(sInp.value || "");
              }
            });
          }
          return;
        }
        if (e.target.id === "btnCloseSearch" || e.target.id === "searchModal") {
          document.getElementById("searchModal").classList.add("hidden");
          return;
        }
        const jumpBtn = e.target.closest("[data-jump-book]");
        if (jumpBtn) {
          document.getElementById("searchModal").classList.add("hidden");
          selectBook(jumpBtn.dataset.jumpBook, Number(jumpBtn.dataset.jumpLesson), "lesson");
          return;
        }

        // Mixed Review ("Tổng ôn") Modal controls
        const openMixedBtn = e.target.closest("#btnOpenMixedReview, #btnOpenMixedReviewInline, [data-open-mixed-book]");
        if (openMixedBtn) {
          closeMobileDrawer();
          mixedReviewState.modalBookId = openMixedBtn.dataset?.openMixedBook || state.bookId || "hsk1";
          renderMixedReviewModal();
          document.getElementById("mixedReviewModal").classList.remove("hidden");
          if (!curriculum[mixedReviewState.modalBookId]) {
            ensureBookLoaded(mixedReviewState.modalBookId).then(() => renderMixedReviewModal());
          }
          return;
        }
        if (e.target.id === "btnCloseMixedReview" || e.target.id === "mixedReviewModal") {
          document.getElementById("mixedReviewModal").classList.add("hidden");
          return;
        }
        const mrBookBtn = e.target.closest("[data-mr-book]");
        if (mrBookBtn) {
          mixedReviewState.modalBookId = mrBookBtn.dataset.mrBook;
          renderMixedReviewModal();
          if (!curriculum[mixedReviewState.modalBookId]) {
            ensureBookLoaded(mixedReviewState.modalBookId).then(() => renderMixedReviewModal());
          }
          return;
        }
        const mrModeBtn = e.target.closest("[data-mr-mode]");
        if (mrModeBtn) {
          mixedReviewState.startMode = mrModeBtn.dataset.mrMode;
          renderMixedReviewModal();
          return;
        }
        if (e.target.id === "btnMrSelectAllBook" || e.target.id === "btnMrClearBook") {
          const bId = mixedReviewState.modalBookId || "hsk1";
          const b = curriculum[bId];
          const val = e.target.id === "btnMrSelectAllBook";
          if (b && Array.isArray(b.lessons)) {
            b.lessons.forEach((ls) => {
              const k = lessonKey(bId, ls.lesson);
              if (val) mixedReviewState.selectedKeys[k] = true;
              else delete mixedReviewState.selectedKeys[k];
            });
          }
          renderMixedReviewModal();
          return;
        }
        if (e.target.id === "btnMrClearAll") {
          mixedReviewState.selectedKeys = {};
          renderMixedReviewModal();
          return;
        }
        if (e.target.id === "btnStartMixedReview") {
          const { selectedKeys, uniqueWords } = computeMixedReviewSelection();
          if (!selectedKeys.length || !uniqueWords.length) return;
          stopDialoguePlayback(true);
          stopFcAutoplay();
          mixedReviewState.active = true;
          mixedReviewState.words = shuffleArr(uniqueWords);
          mixedReviewState.lessonCount = selectedKeys.length;
          mixedReviewState.title = `Tổng ôn ${selectedKeys.length} bài`;
          vocabLabState.subMode = mixedReviewState.startMode || "quiz";
          resetVocabLabForLesson();
          state.activeTab = "vocab";
          state.view = "lesson";
          document.getElementById("mixedReviewModal").classList.add("hidden");
          renderAll();
          Promise.all([ensureVocabImages(), ensureHanVietData()]).then(() => {
            if (state.view === "lesson" && state.activeTab === "vocab") renderTabContent();
          });
          return;
        }
        if (e.target.id === "btnExitMixedReview") {
          mixedReviewState.active = false;
          resetVocabLabForLesson();
          renderTabContent();
          return;
        }

        // Notebook Modal controls
        if (e.target.closest("#btnOpenNotebook")) {
          closeMobileDrawer();
          renderNotebook();
          document.getElementById("notebookModal").classList.remove("hidden");
          return;
        }
        if (e.target.id === "btnCloseNotebook" || e.target.id === "notebookModal") {
          document.getElementById("notebookModal").classList.add("hidden");
          return;
        }
        if (e.target.id === "btnPrintNotebook") {
          printNotebookA4();
          return;
        }
        const delNb = e.target.closest("[data-del-notebook]");
        if (delNb) {
          const kind = delNb.dataset.delNotebook;
          const idx = Number(delNb.dataset.idx);
          if (kind === "custom") state.customWords.splice(idx, 1);
          else state.savedWords.splice(idx, 1);
          saveState();
          updateHeaderStats();
          renderNotebook();
          if (state.activeTab === "study" || state.activeTab === "vocab") renderTabContent();
          return;
        }
      });

      document.addEventListener("input", (e) => {
        if (!e.target) return;
        if (e.target.dataset && e.target.dataset.pinyinIme === "true") {
          bindPinyinIme(e.target);
        }
        if (e.target.id === "recallInput") {
          vocabLabState.recallInput = e.target.value;
        } else if (e.target.id === "typingInput") {
          vocabLabState.typingInput = e.target.value;
        } else if (e.target.id === "toolsPinyinSandbox") {
          toolsState.sandboxText = e.target.value;
        } else if (e.target.id === "pinyinSearchInput") {
          toolsState.pinyinSearch = e.target.value;
          const grid = document.getElementById("pinyinGridHost");
          if (grid) grid.innerHTML = renderPinyinGridHtml();
        } else if (e.target.id === "radicalSearchInput") {
          toolsState.radicalSearch = e.target.value;
          const host = document.getElementById("radicalsGridHost");
          if (host) host.innerHTML = renderRadicalsGridHtml();
        } else if (e.target.id === "psCustomTextarea") {
          printStudioState.customText = e.target.value;
          const pv = document.getElementById("printPreviewHost");
          if (pv) pv.innerHTML = buildPrintWorksheetHtml();
        } else if (e.target.dataset && e.target.dataset.nohintInput) {
          hardNoHintInputs[e.target.dataset.nohintInput] = e.target.value;
        } else if (e.target.dataset && e.target.dataset.htransInput) {
          hardTransInputs[e.target.dataset.htransInput] = e.target.value;
        } else if (e.target.dataset && e.target.dataset.textDictInput) {
          studyTextState.dictInputs[e.target.dataset.textDictInput] = e.target.value;
        } else if (e.target.id === "shDictInput") {
          shadowingState.dictInput = e.target.value;
          if (shadowingState.dictErrorMsg && normalizeZh(e.target.value)) {
            shadowingState.dictErrorMsg = "";
            const errEl = document.getElementById("shDictErr");
            if (errEl) errEl.remove();
            e.target.setAttribute("aria-invalid", "false");
            e.target.setAttribute("aria-describedby", "shDictHelp");
          }
        } else if (e.target.id === "shSeekRange") {
          shSeekTo(Number(e.target.value), shadowingState.playing);
        } else if (e.target.dataset && e.target.dataset.exInputQ) {
          if (examState.submitted) return;
          const qn = Number(e.target.dataset.exInputQ);
          const val = e.target.value;
          examState.answers[qn] = val;
          const ed = getActiveExamData();
          const allEd = ed ? flattenExamQuestions(ed) : [];
          const cntEl = document.getElementById(`exEssayCount-${qn}`);
          if (cntEl) {
            const entry = allEd.find((it) => it.qNum === qn);
            const minC = Math.max(20, Number(entry?.item?.minChars) || 80);
            const chars = countHanziChars(val);
            cntEl.textContent = `Đã viết: ${chars} / ${minC} chữ Hán`;
            cntEl.style.color = chars >= minC ? "var(--success)" : "var(--ink-700)";
          }
          const kwEl = document.getElementById(`exKwStatus-${qn}`);
          if (kwEl) {
            const entry = allEd.find((it) => it.qNum === qn);
            const kw = String(entry?.item?.keyword || "");
            const ok = kw && normalizeZh(val).includes(normalizeZh(kw));
            kwEl.textContent = ok ? `✓ Đã dùng từ "${kw}"` : `Gõ 1 câu hoàn chỉnh có chứa "${kw}"`;
            kwEl.style.color = ok ? "var(--success)" : "var(--ink-500-aa)";
          }
          const jBtn = document.querySelector(`[data-ex-jump="${qn}"]`);
          if (jBtn) jBtn.classList.toggle("filled", String(val || "").trim().length > 0);
          if (allEd.length) {
            const totalAnswered = allEd.filter((it) => isExAnswered(it.qNum, it.qType)).length;
            const scEl = document.getElementById("exSheetCounter");
            if (scEl) scEl.textContent = `${totalAnswered}/${allEd.length}`;
            const sfEl = document.getElementById("exSheetFilledText");
            if (sfEl) sfEl.textContent = `Đã điền: ${totalAnswered}/${allEd.length}`;
            const secItems = allEd.filter((it) => it.secId === examState.activeSectionId);
            const secDoneN = secItems.filter((it) => isExAnswered(it.qNum, it.qType)).length;
            const secCntEl = document.getElementById(`exSecCount-${examState.activeSectionId}`);
            if (secCntEl) secCntEl.textContent = `${secDoneN}/${secItems.length}`;
          }
          scheduleSaveExamDraft();
        }
      });

      document.addEventListener("change", (e) => {
        if (!e.target) return;
        if (e.target.id === "psColsSel") {
          printStudioState.cols = Number(e.target.value);
          const pv = document.getElementById("printPreviewHost");
          if (pv) pv.innerHTML = buildPrintWorksheetHtml();
        } else if (e.target.id === "psFadedSel") {
          printStudioState.fadedCols = Number(e.target.value);
          const pv = document.getElementById("printPreviewHost");
          if (pv) pv.innerHTML = buildPrintWorksheetHtml();
        } else if (e.target.dataset && e.target.dataset.psChk) {
          printStudioState[e.target.dataset.psChk] = Boolean(e.target.checked);
          const pv = document.getElementById("printPreviewHost");
          if (pv) pv.innerHTML = buildPrintWorksheetHtml();
        } else if (e.target.dataset && e.target.dataset.mrLesson) {
          const lk = e.target.dataset.mrLesson;
          if (e.target.checked) mixedReviewState.selectedKeys[lk] = true;
          else delete mixedReviewState.selectedKeys[lk];
          renderMixedReviewModal();
        } else if (e.target.dataset && e.target.dataset.onboardChk) {
          if (!state.onboardingChecks) state.onboardingChecks = {};
          state.onboardingChecks[e.target.dataset.onboardChk] = Boolean(e.target.checked);
          saveState();
          renderStarterGuideBanner();
          renderRoadmapModal();
        } else if (e.target.id === "vocabImgFileInput") {
          const file = e.target.files && e.target.files[0];
          if (file && vocabImgTargetHanzi) {
            resizeImageFileToDataUrl(file, 320, (dataUrl) => {
              if (!state.customWordImages) state.customWordImages = {};
              state.customWordImages[vocabImgTargetHanzi] = dataUrl;
              saveState();
              openVocabImgModal(vocabImgTargetHanzi);
              renderTabContent();
            });
          }
          e.target.value = "";
        }
      });

      window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 1024px)").matches) closeMobileDrawer();
        if (state.activeTab === "study" && memoState.open) redrawStudyMemo();
      });
      window.addEventListener("beforeunload", flushExamDraftNow);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") flushExamDraftNow();
      });

      document.getElementById("searchInput").addEventListener("input", (e) => {
        renderSearchResults(e.target.value);
      });

      document.addEventListener("input", (e) => {
        if (e.target && e.target.id === "feedbackMessage") {
          feedbackUiState.message = e.target.value;
          const cntEl = document.getElementById("fbCharCount");
          if (cntEl) cntEl.textContent = `${e.target.value.length} / 2000 ký tự`;
        } else if (e.target && e.target.id === "feedbackContact") {
          feedbackUiState.contact = e.target.value;
        }
      });

      document.addEventListener("submit", (e) => {
        if (e.target && e.target.id === "feedbackForm") {
          e.preventDefault();
          if (!feedbackUiState.busy) submitUserFeedback();
          return;
        }
        if (e.target && e.target.id === "authForm") {
          e.preventDefault();
          if (authUiState.busy) return;
          const email = (document.getElementById("authEmail")?.value || "").trim();
          const password = document.getElementById("authPassword")?.value || "";
          if (!email || password.length < 6) {
            authUiState.msg = { type: "bad", text: "Vui lòng nhập email hợp lệ và mật khẩu từ 6 ký tự trở lên." };
            renderAuthModalBody();
            return;
          }
          if (authUiState.mode === "signup") {
            const displayName = (document.getElementById("authDisplayName")?.value || "").trim();
            authSignUp(displayName, email, password);
          } else {
            authSignIn(email, password);
          }
        }
      });

      document.addEventListener("change", (e) => {
        if (e.target && e.target.id === "importBackupInput") {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || "{}"));
              const incoming = parsed.state || parsed;
              if (!incoming || typeof incoming !== "object" || (!incoming.dailyXp && !incoming.completed && typeof incoming.xp !== "number")) {
                throw new Error("Tệp sao lưu không hợp lệ.");
              }
              mergeProgressState(state, incoming);
              saveState();
              renderAll();
              authUiState.msg = { type: "ok", text: "Đã khôi phục tiến độ từ tệp sao lưu!" };
            } catch (err) {
              authUiState.msg = { type: "bad", text: "Không đọc được tệp sao lưu (.json)." };
            }
            renderAuthModalBody();
          };
          reader.readAsText(file);
        }
      });

      document.getElementById("customWordForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const hz = document.getElementById("cwHanzi").value.trim();
        const py = document.getElementById("cwPinyin").value.trim();
        const vi = document.getElementById("cwMeaning").value.trim();
        if (!hz || !py || !vi) return;
        state.customWords.unshift({ hanzi: hz, pinyin: py, vi, source: "Tự thêm" });
        document.getElementById("cwHanzi").value = "";
        document.getElementById("cwPinyin").value = "";
        document.getElementById("cwMeaning").value = "";
        saveState();
        updateHeaderStats();
        renderNotebook();
      });

      document.addEventListener("keydown", (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          document.getElementById("searchModal").classList.remove("hidden");
          const sInp = document.getElementById("searchInput");
          renderSearchResults(sInp.value || "");
          sInp.focus();
          if (!window.EXTENDED_DICT || BOOK_ORDER.some((id) => !curriculum[id])) {
            Promise.all([ensureExtendedDict(), ensureAllBooksLoaded()]).then(() => {
              if (!document.getElementById("searchModal").classList.contains("hidden")) {
                renderSearchResults(sInp.value || "");
              }
            });
          }
        } else if (e.key === "Escape") {
          stopStrokeAnim();
          closeWordPeekPopover();
          document.getElementById("searchModal").classList.add("hidden");
          document.getElementById("notebookModal").classList.add("hidden");
          document.getElementById("toolsModal").classList.add("hidden");
          document.getElementById("charModal").classList.add("hidden");
          document.getElementById("printStudioModal").classList.add("hidden");
          document.getElementById("settingsModal").classList.add("hidden");
          document.getElementById("progressModal").classList.add("hidden");
          document.getElementById("roadmapModal").classList.add("hidden");
          document.getElementById("vocabImgModal").classList.add("hidden");
          document.getElementById("mixedReviewModal").classList.add("hidden");
          document.getElementById("exImgLightbox")?.classList.add("hidden");
          document.getElementById("authModal").classList.add("hidden");
          document.getElementById("feedbackModal").classList.add("hidden");
          closeMobileDrawer();
        } else if (e.key === "Enter" && e.target && e.target.id === "shDictInput") {
          e.preventDefault();
          if (shadowingState.dictChecked) shFinishOrNextDictation();
          else shCheckDictation();
        } else if ((e.key === "Enter" || e.code === "Space") && e.target && e.target.closest && e.target.closest("[data-sh-line]") && !e.target.closest("button") && tag !== "input" && tag !== "textarea") {
          e.preventDefault();
          const row = e.target.closest("[data-sh-line]");
          shJumpToLine(Number(row.dataset.shLine), true);
        } else if (state.view === "shadowing" && shadowingState.subView === "studio" && tag !== "input" && tag !== "textarea") {
          if (e.code === "Space") {
            e.preventDefault();
            shTogglePlay();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            shPrevLine();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            shNextLine();
          } else if (e.key.toLowerCase() === "r") {
            e.preventDefault();
            shReplayCurrentLine();
          } else if (e.key.toLowerCase() === "p") {
            shadowingState.showPinyin = !shadowingState.showPinyin;
            syncShadowingControlsUi();
            renderShadowingRightPane();
          } else if (e.key.toLowerCase() === "v") {
            shadowingState.showVi = !shadowingState.showVi;
            syncShadowingControlsUi();
            renderShadowingRightPane();
          }
        } else if (/^[1-4]$/.test(e.key) && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "quiz" && vocabLabState.quizChosen === null && !vocabLabState.quizFinished) {
          const optBtn = document.querySelector(`[data-quiz-opt="${Number(e.key) - 1}"]`);
          if (optBtn) optBtn.click();
        } else if (e.key === "Enter" && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "quiz" && vocabLabState.quizChosen !== null) {
          const nb = document.getElementById("btnQuizNext");
          if (nb) nb.click();
        } else if (e.key === "Enter" && e.target && e.target.id === "typingInput") {
          e.preventDefault();
          const btn = document.getElementById(vocabLabState.typingFeedback ? "btnTypingNext" : "btnTypingCheck");
          if (btn) btn.click();
        } else if (e.key === "Enter" && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "typing" && vocabLabState.typingFeedback) {
          const nextTp = document.getElementById("btnTypingNext");
          if (nextTp) nextTp.click();
        } else if (tag !== "input" && tag !== "textarea" && state.view === "lesson" && state.activeTab === "vocab" && vocabLabState.subMode === "flashcard") {
          if (e.code === "Space") {
            e.preventDefault();
            touchStudyDay();
            vocabLabState.flipped = !vocabLabState.flipped;
            const cardEl = document.getElementById("flashcardBox");
            if (cardEl) {
              cardEl.classList.toggle("flipped", vocabLabState.flipped);
              if (vocabLabState.flipped) startFlashcardStrokeAnimation(260);
              else stopFcStrokeAnim();
            }
          } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
            document.getElementById("btnFcPrev")?.click();
          } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
            document.getElementById("btnFcNext")?.click();
          } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "x") {
            document.querySelector('[data-fc-rate="hard"]')?.click();
          } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "z") {
            document.querySelector('[data-fc-rate="easy"]')?.click();
          }
        }
      });

      // Boot
      if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
      }
      touchStudyDay(true);
      saveState(true);
      renderAll();
      if (state.view !== "home" && state.bookId !== "hsk1" && (!curriculum[state.bookId] || !(window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[`${state.bookId}-1`]))) {
        ensureBookLoaded(state.bookId).then(() => renderAll());
      }
      if (state.view === "lesson" && state.activeTab === "vocab" && !window.VOCAB_IMAGE_MAP) {
        ensureVocabImages().then((ok) => {
          if (ok && state.view === "lesson" && state.activeTab === "vocab") renderTabContent();
        });
      }
      if (state.view === "exams") {
        openExamsView();
      }
      if (authSession && authSession.access_token) {
        pullAndMergeCloudProgress().catch(() => {});
      }
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initHoanguApp);
    } else {
      initHoanguApp();
    }
