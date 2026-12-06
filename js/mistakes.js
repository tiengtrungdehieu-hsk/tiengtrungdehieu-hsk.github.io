// Tiếng Trung Dễ Hiểu · js/mistakes.js — Sổ lỗi sai (phiếu 016 + 018): câu sai ở Luyện đề và tab Bài tập tự vào sổ, có lịch ôn riêng.
// Tệp này chứa: ghi nhận câu sai sau khi nộp đề (recordExamAttemptMistakes) và khi chấm Bài tập (recordWorkbookCheck, phiếu 018),
//   lịch ôn từng câu (recordMistakeSrs), dựng câu từ dữ liệu (mkResolveItem: đề thi hoặc bài tập), bộ vẽ câu dùng chung
//   (mkQuestionParts: cửa sổ #mistakeModal và Hộp Ôn 5 phút cùng dùng), thẻ Trang chủ (renderHomeMistakeCard),
//   câu lỗi đến hạn cho Hộp Ôn (mkPickDailyMistakes, mkEnsureData, mkDataReady), click/keydown của #mistakeModal.
// Dùng của tệp khác: core.js (state, curriculum, BOOK_META, saveState, normalizeSrsEntry, computeSrsNext, getLocalDateKey,
//   shiftLocalDateKey, diffLocalDays, escapeHtml, ico, playSfx, touchStudyDay, normalizeZh, pickZhVoice, ensureExamsManifest,
//   ensureExamLevelData, ensureBookLoaded, formatLessonDisplayNum, lessonKey, getCurrentBook, getCurrentLesson, setView,
//   renderHomeView), lesson.js (shuffleArr), workbook.js (buildHardWorkbookData), exams.js (flattenExamQuestions,
//   getExamMetaById, getExInstruction, examState, renderExamsView), tools.js (closePlacementModal, closeDailyReviewModal,
//   stopStrokeAnim), ui.js (closeMobileDrawer).
// Dữ liệu: state.mistakes[key] = { b, d, r, l, t } (cùng khuôn với state.vocabSrs của Hộp Ôn: b = hộp 1..5, d = ngày hẹn ôn,
//   r/l = số lần đúng/sai, t = mốc cập nhật cuối). Gộp 2 máy bằng mergeVocabSrs (cloud.js), theo từng khóa.
//   Khóa đề thi: "<examId>#<số câu>". Khóa bài tập (phiếu 018): "wb:<bookId>:<bài>:<loại>:<chỉ số trong mảng của loại đó>".
//   Chỉ lưu khóa câu, KHÔNG lưu nội dung: nội dung luôn lấy từ data/exams_hsk*.js hoặc data/hsk*_data.js (nạp lười).
// Không cộng XP; kết thúc lượt ôn chỉ gọi touchStudyDay(). Mọi thay đổi đi qua state + saveState().

const MISTAKE_KEEP_MAX = 400;          // tối đa số câu giữ trong sổ (bỏ câu đã nhớ chắc, cũ nhất trước)
const MISTAKE_SESSION_SIZE = 8;        // một lượt ôn chung
const MISTAKE_SESSION_SIZE_EXAM = 15;  // một lượt ôn riêng cho 1 đề
const MISTAKE_OBJ_TYPES = ["mcq", "match", "fill_char"];
// Loại bài tập chấm tự động được vào sổ (phiếu 018). Dịch câu nâng cao (htrans) không vào: chấm khớp nguyên chuỗi, nhiều cách dịch đúng.
// "quiz" (phiếu 034): câu của "Đề nhỏ 10 câu" (js/lessonquiz.js), dữ liệu window.TDH_LESSON_QUIZ[bookId][bài][chỉ số].
const WB_MISTAKE_TYPES = ["cloze", "scr", "corr", "tf", "dict", "nohint", "hscr", "hmcq", "quiz"];
const WB_MISTAKE_LABELS = {
  cloze: "Điền từ", scr: "Sắp xếp câu", corr: "Sửa câu sai", tf: "Đúng hay sai", dict: "Nghe viết",
  nohint: "Điền không gợi ý", hscr: "Xếp chữ nâng cao", hmcq: "Tìm câu sai", quiz: "Đề nhỏ 10 câu",
};
const MK_CFG_MODAL = { opt: "data-mk-opt", act: "data-mk-act", inputId: "mkFillInput" };

let mistakeState = {
  status: "idle", // "idle" | "loading" | "question" | "done" | "empty" | "error"
  examId: "",     // "" = ôn chung; có giá trị = chỉ ôn câu sai của đề đó
  scope: "",      // "" = mọi câu; "exam" = chỉ câu đề thi (mở từ dải Luyện đề)
  queue: [],
  idx: 0,
  origTotal: 0,
  answered: null,
  showText: false,
  firstTryOk: 0,
  touched: {},
  touchOrder: 0,
  result: null,
  runId: 0,
  owner: "",      // state.ownerUserId lúc tạo lượt: đổi tài khoản thì bỏ lượt dở
};
let wbMistakeSeen = {}; // "<ngày>|<chủ>|<khóa>" → true: chỉ lần Kiểm tra đầu trong ngày của mỗi câu bài tập được ghi lịch

function mkKey(examId, qNum) {
  return `${examId}#${qNum}`;
}

function mkWbKey(bookId, lessonNum, type, idx) {
  return `wb:${bookId}:${lessonNum}:${type}:${idx}`;
}

// Trả về { kind: "exam", examId, qNum } hoặc { kind: "wb", bookId, lessonNum, type, idx }; khóa hỏng → null.
function mkParseKey(key) {
  const s = String(key || "");
  if (s.startsWith("wb:")) {
    const p = s.split(":");
    if (p.length !== 5) return null;
    const lessonNum = Number(p[2]);
    const idx = Number(p[4]);
    if (!p[1] || !lessonNum || !Number.isInteger(idx) || idx < 0 || WB_MISTAKE_TYPES.indexOf(p[3]) < 0) return null;
    return { kind: "wb", bookId: p[1], lessonNum, type: p[3], idx };
  }
  const i = s.lastIndexOf("#");
  if (i <= 0) return null;
  const qNum = Number(s.slice(i + 1));
  if (!qNum) return null;
  return { kind: "exam", examId: s.slice(0, i), qNum };
}

function mkMap() {
  if (!state.mistakes || typeof state.mistakes !== "object" || Array.isArray(state.mistakes)) state.mistakes = {};
  return state.mistakes;
}

// Giữ tối đa MISTAKE_KEEP_MAX câu: bỏ câu ở hộp cao nhất trước, bằng hộp thì bỏ câu cập nhật cũ hơn.
function pruneMistakes() {
  const map = mkMap();
  const keys = Object.keys(map);
  if (keys.length <= MISTAKE_KEEP_MAX) return;
  keys.sort((a, b) => {
    const ea = normalizeSrsEntry(map[a]);
    const eb = normalizeSrsEntry(map[b]);
    if (ea.b !== eb.b) return eb.b - ea.b;
    return ea.t - eb.t;
  });
  keys.slice(0, keys.length - MISTAKE_KEEP_MAX).forEach((k) => { delete map[k]; });
}

// Ghi kết quả ôn một câu. outcome: "again" | "good". opts.dueToday: câu vừa sai ở đề thật, cho ôn ngay hôm nay.
// opts.skipSave / opts.skipPrune: nơi gọi tự lưu / tự dọn sau.
function recordMistakeSrs(key, outcome, opts = {}) {
  const k = String(key || "");
  if (!k || !state) return null;
  const map = mkMap();
  const today = getLocalDateKey();
  const cur = normalizeSrsEntry(map[k]);
  const nx = computeSrsNext(cur, outcome, today);
  const stored = map[k];
  const prevStoredT = (stored && Number(stored.t)) || 0;
  const entry = {
    b: nx.b,
    d: opts.dueToday ? today : nx.d,
    r: nx.r,
    l: nx.l,
    t: Math.max(Date.now(), cur.t + 1, prevStoredT + 1),
  };
  map[k] = entry;
  if (!opts.skipPrune) pruneMistakes();
  if (!opts.skipSave) saveState();
  return { prevBox: cur.b, nextBox: nx.b, due: entry.d, days: opts.dueToday ? 0 : nx.days, entry: Object.assign({}, entry) };
}

// Gọi từ submitExamAttempt (js/exams.js) ngay sau khi chấm: câu trắc nghiệm/ghép/điền sai vào sổ (ôn được ngay hôm nay),
// câu đã có trong sổ mà lần này làm đúng thì lên một hộp. Câu tự luận (đặt câu, viết đoạn) không vào sổ. Nơi gọi tự saveState().
function recordExamAttemptMistakes(meta, examData, res) {
  if (!meta || !examData || !res || !res.perItem || typeof flattenExamQuestions !== "function") return;
  const map = mkMap();
  flattenExamQuestions(examData).forEach((en) => {
    if (MISTAKE_OBJ_TYPES.indexOf(en.qType) < 0) return;
    const g = res.perItem[en.qNum];
    if (!g || g.kind !== "obj") return;
    const key = mkKey(meta.id, en.qNum);
    if (!g.ok) recordMistakeSrs(key, "again", { skipSave: true, skipPrune: true, dueToday: true });
    else if (map[key]) recordMistakeSrs(key, "good", { skipSave: true, skipPrune: true });
  });
  pruneMistakes();
}

// Phiếu 018: gọi từ các nút chấm ở tab Bài tập / Kỹ năng (js/workbook.js) cho bài đang mở.
// type: một loại trong WB_MISTAKE_TYPES; idx: chỉ số câu trong mảng của loại đó; ok: kết quả chấm của lần bấm này.
// Chỉ lần Kiểm tra đầu trong ngày của mỗi câu được tính (bấm lại nhiều lần không trừ lặp).
// Sai → hộp 1, hẹn ôn ngày mai (vừa xem đáp án rồi, ôn ngay hôm nay ít tác dụng). Đúng mà câu đã có trong sổ → lên một hộp.
// Không cộng XP (XP của nút chấm vẫn do workbook.js cộng như cũ).
function recordWorkbookCheck(type, idx, ok) {
  if (!state || WB_MISTAKE_TYPES.indexOf(type) < 0) return;
  const i = Number(idx);
  if (!Number.isInteger(i) || i < 0) return;
  const book = typeof getCurrentBook === "function" ? getCurrentBook() : null;
  const lesson = typeof getCurrentLesson === "function" ? getCurrentLesson() : null;
  if (!book || !book.id || !lesson || !lesson.lesson) return;
  const key = mkWbKey(book.id, lesson.lesson, type, i);
  const seenKey = `${getLocalDateKey()}|${state.ownerUserId || ""}|${key}`;
  if (wbMistakeSeen[seenKey]) return;
  wbMistakeSeen[seenKey] = true;
  if (!ok) recordMistakeSrs(key, "again");
  else if (mkMap()[key]) recordMistakeSrs(key, "good");
}

// Tóm tắt cho thẻ Trang chủ / Luyện đề (chỉ đọc state). byExam/dueByExam và examTotal/examDue chỉ đếm câu đề thi.
function getMistakeSummary(todayKey) {
  const today = todayKey || getLocalDateKey();
  const map = (state && state.mistakes && typeof state.mistakes === "object" && !Array.isArray(state.mistakes)) ? state.mistakes : {};
  const out = { total: 0, due: 0, weak: 0, strong: 0, examTotal: 0, examDue: 0, wbTotal: 0, wbDue: 0, byExam: {}, dueByExam: {} };
  Object.keys(map).forEach((k) => {
    const e = normalizeSrsEntry(map[k]);
    const p = mkParseKey(k);
    if (!e.b || !p) return;
    out.total += 1;
    const isDue = !!(e.d && e.d <= today);
    if (isDue) out.due += 1;
    if (e.b >= 4) out.strong += 1;
    else out.weak += 1;
    if (p.kind === "wb") {
      out.wbTotal += 1;
      if (isDue) out.wbDue += 1;
      return;
    }
    out.examTotal += 1;
    if (isDue) out.examDue += 1;
    out.byExam[p.examId] = (out.byExam[p.examId] || 0) + 1;
    if (isDue) out.dueByExam[p.examId] = (out.dueByExam[p.examId] || 0) + 1;
  });
  return out;
}

function isMistakeModalOpen() {
  const modal = document.getElementById("mistakeModal");
  return !!modal && !modal.classList.contains("hidden");
}

function mkStopAudio() {
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

// Đọc lần lượt các dòng lời thoại của câu nghe (speechSynthesis tự xếp hàng).
function mkSpeakLines(lines, rate) {
  if (!("speechSynthesis" in window)) return;
  mkStopAudio();
  const voice = typeof pickZhVoice === "function" ? pickZhVoice() : null;
  (Array.isArray(lines) ? lines : []).forEach((l) => {
    const text = String((l && l.text) || "").trim();
    if (!text) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      if (voice) u.voice = voice;
      u.rate = rate || 0.95;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  });
}

// Đọc phần nghe của một câu (đề thi: các dòng lời thoại; bài tập nghe viết: câu mẫu).
function mkSpeakItem(item, rate) {
  if (!item) return;
  if (item.kind === "wb") {
    if (item.listen) mkSpeakLines([{ text: item.listen }], rate);
    return;
  }
  if (item.ent && item.ent.item) mkSpeakLines(item.ent.item.audioLines, rate);
}

// Bỏ lượt ôn đang dở trên RAM (gọi khi đổi tài khoản / khôi phục sao lưu) để câu của người khác không ghi sang sổ mới.
function resetMistakeSession() {
  const ms = mistakeState;
  closeMistakeModal();
  ms.runId += 1; // lượt nạp dữ liệu đề đang chờ tự bỏ
  ms.status = "idle";
  ms.examId = "";
  ms.scope = "";
  ms.queue = [];
  ms.idx = 0;
  ms.origTotal = 0;
  ms.answered = null;
  ms.showText = false;
  ms.firstTryOk = 0;
  ms.touched = {};
  ms.touchOrder = 0;
  ms.result = null;
  ms.owner = "";
  wbMistakeSeen = {};
}

function mkScoreEntry(e, today) {
  if (e.d && e.d <= today) {
    const overdue = Math.max(0, diffLocalDays(e.d, today));
    return 1000 + overdue * 20 + e.l * 35 + (6 - e.b) * 15;
  }
  const ahead = Math.max(0, diffLocalDays(today, e.d || today));
  return 300 - Math.min(200, ahead) - e.b * 5 + e.l * 5;
}

// Chọn câu cho lượt ôn: đến hạn trước (quá hạn lâu, hay sai, hộp thấp); riêng đề thì lấy mọi câu sai của đề đó.
// scope "exam": chỉ câu đề thi (mở từ dải ở thư viện Luyện đề).
function mkPickEntries(examId, scope) {
  const today = getLocalDateKey();
  const map = mkMap();
  const rows = [];
  Object.keys(map).forEach((k) => {
    const p = mkParseKey(k);
    const e = normalizeSrsEntry(map[k]);
    if (!p || !e.b) return;
    if ((examId || scope === "exam") && p.kind !== "exam") return;
    if (examId && p.examId !== examId) return;
    rows.push(Object.assign({ key: k, e, score: mkScoreEntry(e, today) + Math.random() * 0.5 }, p));
  });
  rows.sort((a, b) => b.score - a.score);
  const n = examId ? MISTAKE_SESSION_SIZE_EXAM : MISTAKE_SESSION_SIZE;
  const picked = rows.slice(0, n);
  // Trong một lượt riêng một đề: theo số câu tăng dần.
  if (examId) picked.sort((a, b) => a.qNum - b.qNum);
  return picked;
}

// Hộp Ôn 5 phút (phiếu 018): tối đa n câu lỗi ĐẾN HẠN, câu đề thi trước rồi câu bài tập. Không có thì trả mảng rỗng.
function mkPickDailyMistakes(n) {
  if (!state || !state.mistakes) return [];
  const today = getLocalDateKey();
  const map = mkMap();
  const rows = [];
  Object.keys(map).forEach((k) => {
    const p = mkParseKey(k);
    const e = normalizeSrsEntry(map[k]);
    if (!p || !e.b || !e.d || e.d > today) return;
    rows.push(Object.assign({ key: k, e, score: mkScoreEntry(e, today) + Math.random() * 0.5 }, p));
  });
  rows.sort((a, b) => (a.kind === b.kind ? b.score - a.score : (a.kind === "exam" ? -1 : 1)));
  return rows.slice(0, Math.max(0, n || 0));
}

// Dữ liệu cần để dựng các câu đã chọn đã có trong trang chưa.
function mkDataReady(picks) {
  return (picks || []).every((p) => (p.kind === "wb"
    ? !!(curriculum && curriculum[p.bookId]) && (p.type !== "quiz" || lqQuizDataReady(p.bookId))
    : !!(window.HSK_EXAMS_DATA && window.HSK_EXAMS_DATA[p.examId])));
}

// Nạp lười dữ liệu đề thi / sách cho các câu đã chọn. Luôn resolve (lỗi nạp thì câu đó bị bỏ lúc dựng).
function mkEnsureData(picks) {
  const list = picks || [];
  const exIds = Array.from(new Set(list.filter((p) => p.kind !== "wb").map((p) => p.examId)));
  const books = Array.from(new Set(list.filter((p) => p.kind === "wb").map((p) => p.bookId)));
  const jobs = [];
  if (exIds.length) {
    jobs.push(ensureExamsManifest().then(() => Promise.all(exIds.map((id) => {
      const meta = getExamMetaById(id);
      return meta ? ensureExamLevelData(meta) : false;
    }))));
  }
  books.forEach((b) => jobs.push(ensureBookLoaded(b)));
  const quizBooks = Array.from(new Set(list.filter((p) => p.kind === "wb" && p.type === "quiz").map((p) => p.bookId)));
  quizBooks.forEach((b) => jobs.push(lqEnsureQuizData(b)));
  return Promise.all(jobs.map((j) => Promise.resolve(j).catch(() => false))).then(() => true);
}

function mkChoices(ent) {
  const it = ent.item || {};
  const part = ent.part || {};
  if (ent.qType === "mcq") {
    return (Array.isArray(it.options) ? it.options : []).map((o) => ({ id: String(o.id), text: String(o.text || ""), pinyin: String(o.pinyin || "") }));
  }
  if (ent.qType === "match") {
    const wb = Array.isArray(part.wordBank) ? part.wordBank : [];
    const pool = Array.isArray(part.poolOptions) ? part.poolOptions : wb.map((w) => w.id);
    return pool.map((id) => {
      const w = wb.find((x) => String(x.id) === String(id));
      return { id: String(id), text: w ? String(w.text || "") : "", pinyin: w ? String(w.pinyin || "") : "" };
    });
  }
  return [];
}

// Dựng câu từ khóa đã chọn (pick có examId/qNum hoặc kind "wb"). Thiếu dữ liệu → null (câu bị bỏ khỏi lượt).
function mkResolveItem(pick) {
  if (!pick) return null;
  if (pick.kind === "wb") return mkResolveWbItem(pick);
  const data = window.HSK_EXAMS_DATA && window.HSK_EXAMS_DATA[pick.examId];
  if (!data) return null;
  const ent = flattenExamQuestions(data).find((x) => x.qNum === pick.qNum);
  if (!ent || MISTAKE_OBJ_TYPES.indexOf(ent.qType) < 0) return null;
  return { key: pick.key || mkKey(pick.examId, pick.qNum), kind: "exam", examId: pick.examId, qNum: pick.qNum, ent, choices: mkChoices(ent), isRetry: false };
}

// Lựa chọn A, B, C… (xáo thứ tự) từ 1 đáp án đúng và các phương án nhiễu khác nhau.
function mkLetterChoices(correct, distractors, zh) {
  const seen = new Set([normalizeZh(correct) || correct]);
  const opts = [{ text: correct, ok: true }];
  (distractors || []).forEach((d) => {
    const t = String(d || "");
    const n = normalizeZh(t) || t;
    if (!t || seen.has(n) || opts.length >= 4) return;
    seen.add(n);
    opts.push({ text: t, ok: false });
  });
  const mixed = shuffleArr(opts);
  const letters = ["A", "B", "C", "D"];
  return {
    choices: mixed.map((o, i) => ({ id: letters[i], text: o.text, pinyin: "", zh: zh !== false })),
    answerId: letters[mixed.findIndex((o) => o.ok)],
  };
}

// Thứ tự sai để làm phương án nhiễu cho câu sắp xếp: đổi chỗ 1–2 cặp đơn vị (từ hoặc chữ).
function mkOrderDistractors(units, correctNorm, want) {
  const out = [];
  const seen = new Set([correctNorm]);
  if (!Array.isArray(units) || units.length < 2) return out;
  for (let tries = 0; tries < 80 && out.length < want; tries++) {
    const u = units.slice();
    const swaps = 1 + (tries % 2);
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * u.length);
      let j = Math.floor(Math.random() * u.length);
      if (j === i) j = (i + 1) % u.length;
      const tmp = u[i]; u[i] = u[j]; u[j] = tmp;
    }
    const txt = u.join("");
    const n = normalizeZh(txt);
    if (seen.has(n)) continue;
    seen.add(n);
    out.push(txt);
  }
  return out;
}

// Xếp các mảnh (parts) đúng thứ tự để ghép thành câu đáp án (đã bỏ dấu câu). Không ghép được → null.
function mkSolveOrder(parts, target) {
  const n = parts.length;
  if (n > 12) return null;
  const used = new Array(n).fill(false);
  const res = [];
  const walk = (pos) => {
    if (pos === target.length) return res.length === n;
    for (let i = 0; i < n; i++) {
      const p = normalizeZh(parts[i]);
      if (used[i] || !p || !target.startsWith(p, pos)) continue;
      used[i] = true; res.push(parts[i]);
      if (walk(pos + p.length)) return true;
      used[i] = false; res.pop();
    }
    return false;
  };
  return walk(0) ? res.slice() : null;
}

// Phiếu 018: dựng câu bài tập thành dạng thống nhất để vẽ: mode "mcq" (chọn A–D) hoặc "text" (gõ chữ Hán).
function mkResolveWbItem(p) {
  const book = curriculum && curriculum[p.bookId];
  const lesson = book && Array.isArray(book.lessons) ? book.lessons.find((l) => l.lesson === p.lessonNum) : null;
  if (!lesson) return null;
  const ex = lesson.exercises || {};
  const base = { key: p.key || mkWbKey(p.bookId, p.lessonNum, p.type, p.idx), kind: "wb", bookId: p.bookId, lessonNum: p.lessonNum, type: p.type, idx: p.idx, isRetry: false,
    mode: "mcq", ask: "", zh: "", zhPy: "", hintVi: "", tiles: null, listen: "", prefill: "", choices: [], answerId: "", accept: [],
    ansZh: "", ansPy: "", ansVi: "", explain: "" };
  const hard = () => (typeof buildHardWorkbookData === "function" ? buildHardWorkbookData(lesson, lessonKey(p.bookId, p.lessonNum)) : null);
  const it = (() => {
    switch (p.type) {
      case "cloze": return ex.cloze && Array.isArray(ex.cloze.items) ? ex.cloze.items[p.idx] : null;
      case "scr": return Array.isArray(ex.scramble) ? ex.scramble[p.idx] : null;
      case "corr": return Array.isArray(ex.correction) ? ex.correction[p.idx] : null;
      case "tf": return Array.isArray(ex.true_false) ? ex.true_false[p.idx] : null;
      case "dict": return Array.isArray(ex.dictation) ? ex.dictation[p.idx] : null;
      case "nohint": { const h = hard(); return h ? h.noHintItems[p.idx] : null; }
      case "hscr": { const h = hard(); return h ? h.hardScrambleItems[p.idx] : null; }
      case "hmcq": { const h = hard(); return h ? h.mcqItems[p.idx] : null; }
      case "quiz": return lqGetItem(p.bookId, p.lessonNum, p.idx);
      default: return null;
    }
  })();
  if (!it) return null;
  const o = base;
  if (p.type === "cloze") {
    const answers = Array.isArray(it.answers) ? it.answers.map(String) : [];
    if (!answers.length) return null;
    const bank = (ex.cloze.words || []).map(String).filter((w) => answers.indexOf(w) < 0);
    const correct = answers.join(" / ");
    const distract = [];
    for (let t = 0; t < 40 && distract.length < 6; t++) {
      const pickW = shuffleArr(bank.concat(answers)).slice(0, answers.length);
      if (pickW.length === answers.length) distract.push(pickW.join(" / "));
    }
    o.ask = answers.length > 1 ? "Chọn các từ điền vào chỗ trống (theo thứ tự):" : "Chọn từ điền vào chỗ trống:";
    o.zh = String(it.prompt || "");
    o.hintVi = String(it.vi || "");
    Object.assign(o, mkLetterChoices(correct, distract));
    o.ansZh = correct; o.ansPy = String(it.pinyin || ""); o.explain = String(it.explanation || "");
  } else if (p.type === "scr" || p.type === "hscr") {
    const ansRaw = String(p.type === "scr" ? it.answer : it.fullDisplay || it.answer);
    const target = normalizeZh(p.type === "scr" ? it.answer : it.answer);
    const units = p.type === "scr" ? (mkSolveOrder((it.parts || []).map(String), target) || Array.from(target)) : Array.from(target);
    const distract = mkOrderDistractors(units, target, 3);
    if (!distract.length) return null;
    o.ask = "Chọn cách sắp xếp đúng thành câu:";
    o.tiles = p.type === "scr" ? (it.parts || []).map(String) : shuffleArr(units);
    o.hintVi = String(it.vi || "");
    Object.assign(o, mkLetterChoices(units.join(""), distract));
    o.ansZh = ansRaw; o.ansPy = String(it.pinyin || ""); o.ansVi = String(it.vi || ""); o.explain = String(it.explanation || "");
  } else if (p.type === "corr") {
    o.mode = "text";
    o.ask = "Câu sau có lỗi. Gõ lại câu đúng:";
    o.zh = String(it.wrong || "");
    o.prefill = String(it.wrong || "");
    o.accept = String(it.right || "").split("/").map((v) => v.trim()).filter(Boolean);
    if (!o.accept.length) return null;
    o.ansZh = String(it.right || ""); o.ansPy = String(it.pinyin || ""); o.explain = String(it.explanation || "");
  } else if (p.type === "tf") {
    o.ask = "Nhận định sau đúng hay sai?";
    o.hintVi = String(it.statement || "");
    o.choices = [{ id: "T", text: "Đúng", pinyin: "", zh: false }, { id: "F", text: "Sai", pinyin: "", zh: false }];
    o.answerId = it.isTrue ? "T" : "F";
    o.ansZh = ""; o.ansPy = ""; o.explain = String(it.explanation || "");
    o.answerText = it.isTrue ? "Đúng" : "Sai";
  } else if (p.type === "dict") {
    o.mode = "text";
    o.ask = "Nghe rồi gõ lại câu bằng chữ Hán:";
    o.listen = String(it.hanzi || "");
    o.zhPy = String(it.pinyin || "");
    o.accept = [String(it.hanzi || "")];
    if (!o.listen) return null;
    o.ansZh = String(it.hanzi || ""); o.ansPy = String(it.pinyin || ""); o.ansVi = String(it.vi || "");
  } else if (p.type === "nohint") {
    o.mode = "text";
    o.ask = "Gõ từ còn thiếu vào chỗ trống:";
    o.zh = String(it.prompt || "");
    o.hintVi = it.vi ? `Nghĩa của từ cần điền: ${it.vi}` : "";
    o.accept = [String(it.answer || "")];
    o.ansZh = String(it.answer || ""); o.ansPy = String(it.pinyin || ""); o.ansVi = String(it.vi || "");
    o.explain = it.fullExample ? `Câu đầy đủ: ${it.fullExample}` : "";
  } else if (p.type === "hmcq") {
    const opts = Array.isArray(it.options) ? it.options : [];
    const letters = ["A", "B", "C", "D"];
    if (opts.length < 2 || !opts.some((x) => x.isFaulty)) return null;
    o.ask = "Câu nào dưới đây SAI ngữ pháp?";
    o.choices = opts.slice(0, 4).map((x, i) => ({ id: letters[i], text: String(x.text || ""), pinyin: "", zh: true }));
    o.answerId = letters[opts.findIndex((x) => x.isFaulty)];
    o.ansZh = String(it.right || ""); o.ansPy = String(it.pinyin || "");
    o.explain = `Câu sai: ${it.wrong} → sửa đúng: ${it.right}. ${it.explanation || ""}`.trim();
  } else if (p.type === "quiz") {
    // Phiếu 034: 4 dạng câu của Đề nhỏ 10 câu, đều dựng thành chọn A–D.
    const letters = ["A", "B", "C", "D"];
    const hasZh = (t) => /[一-鿿]/.test(String(t || ""));
    o.explain = String(it.why || "");
    if (it.t === "tf") {
      o.ask = "Nhận định sau đúng hay sai?";
      o.zh = String(it.zh || "");
      o.hintVi = String(it.vi || "");
      o.choices = [{ id: "T", text: "Đúng", pinyin: "", zh: false }, { id: "F", text: "Sai", pinyin: "", zh: false }];
      o.answerId = it.ans ? "T" : "F";
      o.answerText = it.ans ? "Đúng" : "Sai";
      o.ansPy = String(it.py || "");
    } else if (it.t === "order") {
      const units = (Array.isArray(it.parts) ? it.parts : []).map(String);
      const target = normalizeZh(it.zh);
      const distract = mkOrderDistractors(units, target, 3);
      if (!distract.length) return null;
      o.ask = "Chọn cách sắp xếp đúng thành câu:";
      o.tiles = shuffleArr(units);
      o.hintVi = String(it.vi || "");
      Object.assign(o, mkLetterChoices(units.join(""), distract));
      o.ansZh = String(it.zh || ""); o.ansPy = String(it.py || ""); o.ansVi = String(it.vi || "");
    } else {
      const opts = (Array.isArray(it.opts) ? it.opts : []).slice(0, 4).map(String);
      if (opts.length < 2 || !opts[it.ans]) return null;
      if (it.t === "fill") {
        o.ask = "Chọn từ điền vào chỗ trống:";
        o.zh = String(it.zh || "").replace(String(it.blank || ""), "＿＿");
        o.hintVi = String(it.vi || "");
        o.ansZh = String(it.zh || ""); o.ansPy = String(it.py || "");
      } else {
        o.ask = String(it.q || "Chọn đáp án đúng:");
        o.zh = String(it.zh || "");
        o.zhPy = String(it.py || "");
      }
      o.choices = opts.map((t, i) => ({ id: letters[i], text: t, pinyin: "", zh: hasZh(t) }));
      o.answerId = letters[it.ans];
    }
  }
  if (o.mode === "mcq" && (!o.answerId || o.choices.length < 2)) return null;
  return o;
}

function openMistakeModal(opts) {
  const o = opts || {};
  closeMobileDrawer();
  stopStrokeAnim();
  closePlacementModal();
  closeDailyReviewModal();
  ["roadmapModal", "searchModal", "notebookModal", "toolsModal", "settingsModal", "progressModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  const modal = document.getElementById("mistakeModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  startMistakeSession(String(o.examId || ""), String(o.scope || ""));
}

function closeMistakeModal() {
  mkStopAudio();
  const modal = document.getElementById("mistakeModal");
  if (modal) modal.classList.add("hidden");
}

function startMistakeSession(examId, scope) {
  const ms = mistakeState;
  mkStopAudio();
  ms.runId += 1;
  const runId = ms.runId;
  ms.examId = examId || "";
  ms.scope = scope === "exam" ? "exam" : "";
  ms.owner = state.ownerUserId || "";
  ms.status = "loading";
  ms.queue = [];
  ms.idx = 0;
  ms.answered = null;
  ms.result = null;
  renderMistakeModal();
  const picks = mkPickEntries(ms.examId, ms.scope);
  if (!picks.length) {
    ms.status = "empty";
    renderMistakeModal();
    return;
  }
  if (mkDataReady(picks)) {
    mkBeginQueue(picks);
    return;
  }
  const timeout = new Promise((resolve) => setTimeout(() => resolve(false), 8000));
  Promise.race([mkEnsureData(picks), timeout]).then(() => {
    if (runId !== ms.runId) return;
    mkBeginQueue(picks);
  });
}

function mkBeginQueue(picks) {
  const ms = mistakeState;
  const items = picks.map(mkResolveItem).filter(Boolean);
  ms.day = getLocalDateKey();
  ms.queue = items;
  ms.idx = 0;
  ms.origTotal = items.length;
  ms.answered = null;
  ms.showText = !("speechSynthesis" in window);
  ms.firstTryOk = 0;
  ms.touched = {};
  ms.touchOrder = 0;
  ms.result = null;
  ms.status = items.length ? "question" : "error";
  if (isMistakeModalOpen()) renderMistakeModal();
}

function mkTouch(item, res, forgot) {
  const ms = mistakeState;
  let t = ms.touched[item.key];
  if (!t) {
    ms.touchOrder += 1;
    t = ms.touched[item.key] = { item, startBox: res.prevBox, order: ms.touchOrder, forgot: false, res };
  }
  t.res = res;
  if (forgot) t.forgot = true;
}

// Câu phải gõ chữ (điền chữ của đề thi; sửa câu / nghe viết / điền không gợi ý của bài tập).
function mkIsTyping(item) {
  if (!item) return false;
  if (item.kind === "wb") return item.mode === "text";
  return !!(item.ent && item.ent.qType === "fill_char");
}

function mkIsCorrect(item, value) {
  const v = String(value == null ? "" : value).trim();
  if (!v) return false;
  if (item.kind === "wb") {
    if (item.mode === "text") return item.accept.some((x) => normalizeZh(x) && normalizeZh(x) === normalizeZh(v));
    return v.toUpperCase() === String(item.answerId).toUpperCase();
  }
  const ans = String((item.ent.item && item.ent.item.answer) || "");
  if (item.ent.qType === "fill_char") return normalizeZh(v) === normalizeZh(ans);
  return v.toUpperCase() === ans.trim().toUpperCase();
}

function submitMistakeAnswer(value, skipped) {
  const ms = mistakeState;
  if (ms.status !== "question" || ms.answered) return;
  const item = ms.queue[ms.idx];
  if (!item) return;
  const correct = !skipped && mkIsCorrect(item, value);
  let srs = null;
  if (!item.isRetry) {
    if (correct) ms.firstTryOk += 1;
    srs = recordMistakeSrs(item.key, correct ? "good" : "again");
    if (srs) mkTouch(item, srs, !correct);
    if (!correct) {
      // Đẩy lại 1 lần cuối lượt (không ghi lịch ôn lần 2).
      ms.queue.push(Object.assign({}, item, { isRetry: true }));
    }
  }
  ms.answered = { value: skipped ? "" : String(value == null ? "" : value), correct, skipped: !!skipped, srs };
  playSfx(correct ? "ok" : "bad");
  renderMistakeModal();
}

function advanceMistake() {
  const ms = mistakeState;
  if (ms.status !== "question" || !ms.answered) return;
  mkStopAudio();
  ms.idx += 1;
  ms.answered = null;
  ms.showText = !("speechSynthesis" in window);
  if (ms.idx >= ms.queue.length) {
    finishMistakeSession();
    return;
  }
  renderMistakeModal();
}

function finishMistakeSession() {
  const ms = mistakeState;
  const today = getLocalDateKey();
  const tomorrow = shiftLocalDateKey(today, 1);
  touchStudyDay();
  saveState();
  const rows = Object.values(ms.touched).sort((a, b) => a.order - b.order);
  ms.result = {
    ok: ms.firstTryOk,
    total: ms.origTotal,
    up: rows.filter((t) => !t.forgot && t.res && t.res.nextBox > t.startBox).length,
    again: rows.filter((t) => t.forgot).length,
    tomorrow: rows.filter((t) => t.res && t.res.due === tomorrow).length,
    rows,
    left: getMistakeSummary(today),
  };
  ms.status = "done";
  ms.answered = null;
  renderMistakeModal();
  if (state.view === "home" && typeof renderHomeView === "function") renderHomeView();
  // Mở từ dải "Sổ lỗi sai" ở thư viện Luyện đề: vẽ lại thư viện để dải cập nhật số câu đến hạn.
  if (state.view === "exams" && typeof examState === "object" && examState && examState.subView === "library" && typeof renderExamsView === "function") renderExamsView();
  if (typeof updateHeaderStats === "function") updateHeaderStats();
}

function mkSourceLabel(item) {
  if (item.kind === "wb") {
    const meta = BOOK_META[item.bookId];
    const where = meta ? `${meta.shortName} · Bài ${formatLessonDisplayNum(item.bookId, item.lessonNum)}` : item.bookId;
    return `${where} · Bài tập · ${WB_MISTAKE_LABELS[item.type] || item.type}`;
  }
  const meta = getExamMetaById(item.examId);
  const sec = String((item.ent && item.ent.secTitle) || "").split("·").pop().trim();
  const where = meta ? `${meta.level} · Đề ${meta.testNum}` : item.examId;
  return `${where} · Câu ${item.qNum}${sec ? ` · ${sec}` : ""}`;
}

function mkBoxDotsHtml(key) {
  const raw = state.mistakes && state.mistakes[key];
  const b = raw ? normalizeSrsEntry(raw).b : 0;
  if (!b) return `<span class="tdh-srs-box-dots" title="Câu chưa có lịch ôn">Mới <i></i><i></i><i></i><i></i><i></i></span>`;
  return `<span class="tdh-srs-box-dots" title="Bậc nhớ ${b}/5">Hộp ${b}/5 ${[1, 2, 3, 4, 5].map((n) => `<i${n <= b ? ' class="on"' : ""}></i>`).join("")}</span>`;
}

function mkDaysLabel(days) {
  if (days <= 0) return "hôm nay";
  return days <= 1 ? "ngày mai" : `${days} ngày nữa`;
}

function mkAnswerLabel(item) {
  if (item.kind === "wb") {
    if (item.mode === "text") return item.ansZh;
    if (item.type === "tf") return item.answerText || "";
    const c = item.choices.find((x) => x.id === item.answerId);
    return `${item.answerId}${c && c.text ? ` · ${c.text}` : ""}`;
  }
  const it = item.ent.item || {};
  const ans = String(it.answer || "");
  if (item.ent.qType === "fill_char") return ans;
  const c = item.choices.find((x) => x.id.toUpperCase() === ans.toUpperCase());
  const txt = c && c.text ? ` · ${c.text}` : "";
  return `${ans.toUpperCase()}${txt}`;
}

// Đề bài của câu đề thi.
function mkExamBodyHtml(item, a, showText, cfg) {
  const it = item.ent.item || {};
  const part = item.ent.part || {};
  const hasSpeech = "speechSynthesis" in window;
  const vol = ico("volume");
  const lines = Array.isArray(it.audioLines) ? it.audioLines : [];
  const pinyinLine = (txt) => (txt ? `<p class="tdh-mk-py">${escapeHtml(txt)}</p>` : "");
  let body = "";
  if (lines.length) {
    const reveal = showText || !!a;
    body += `
              ${hasSpeech ? `<div class="tdh-srs-audio-row">
                <button type="button" class="tdh-srs-audio-main" ${cfg.act}="speak" data-mk-speed="0.95">${vol} Nghe</button>
                <button type="button" class="tdh-srs-audio-sub" ${cfg.act}="speak" data-mk-speed="0.75">Chậm 0.75×</button>
              </div>` : ""}
              ${reveal
        ? `<div class="tdh-mk-script">${lines.map((l) => `<p><b>${escapeHtml(l.speaker || "")}</b> <span class="zh">${escapeHtml(l.text || "")}</span></p>`).join("")}</div>`
        : `<button type="button" class="tdh-srs-audio-help" ${cfg.act}="show-text">Không nghe được? Hiện lời thoại</button>`}`;
  }
  // Đoạn văn chung của cả phần (Đọc hiểu HSK 4 câu 58–64): câu lẻ không có passage riêng.
  if (!it.passage && part.sharedPassage) {
    body += `<div class="tdh-mk-shared zh">${part.passageTitle ? `<strong>[${escapeHtml(part.passageTitle)}]</strong>\n` : ""}${escapeHtml(part.sharedPassage)}</div>`;
  }
  if (it.passage) {
    body += `<p class="tdh-mk-passage zh">${escapeHtml(it.passage)}</p>${pinyinLine(it.passagePinyin)}`;
  }
  const hasDialogue = Array.isArray(it.dialogue) && it.dialogue.length > 0;
  if (hasDialogue) {
    body += `<div class="tdh-mk-dlg">${it.dialogue.map((d) => `
                <div class="tdh-mk-dlg-line"><p class="tdh-mk-passage"><span class="zh">${d.speaker ? `<b>${escapeHtml(d.speaker)}:</b> ` : ""}${escapeHtml(d.text || "")}</span></p>${pinyinLine(d.pinyin)}</div>`).join("")}
              </div>`;
  }
  if (it.question) {
    body += `<p class="tdh-srs-prompt zh">${escapeHtml(it.question)}</p>${pinyinLine(it.questionPinyin)}`;
  }
  if (it.text && item.ent.qType !== "fill_char" && !hasDialogue && it.text !== it.passage) {
    const isViHint = item.ent.qType === "match" && /ghép|chỗ trống/i.test(String(it.text));
    body += isViHint
      ? `<p class="tdh-mk-hint">${escapeHtml(it.text)}</p>`
      : `<p class="tdh-mk-passage zh">${escapeHtml(it.text)}</p>${pinyinLine(it.pinyin)}`;
  }
  if (item.ent.qType === "fill_char") {
    body += `<p class="tdh-mk-passage zh">${escapeHtml(it.text || "")}</p>${pinyinLine(it.pinyin)}`;
    if (it.targetPinyin) body += `<p class="tdh-mk-py">Pinyin chữ cần điền: <b>${escapeHtml(it.targetPinyin)}</b></p>`;
  }
  const instr = typeof getExInstruction === "function" ? getExInstruction(part) : "";
  const img = it.img ? `<img class="tdh-mk-img" src="${escapeHtml(it.img)}" alt="Hình của câu hỏi" loading="lazy" />` : "";
  const sharedImg = part.sharedImage ? `<img class="tdh-mk-img" src="${escapeHtml(part.sharedImage)}" alt="Hình chung của phần này" loading="lazy" />` : "";
  return `${instr ? `<p class="tdh-mk-instr">${escapeHtml(instr)}</p>` : ""}${sharedImg}${img}${body}`;
}

// Đề bài của câu bài tập (phiếu 018).
function mkWbBodyHtml(item, a, showText, cfg) {
  const hasSpeech = "speechSynthesis" in window;
  let body = item.ask ? `<p class="tdh-srs-prompt">${escapeHtml(item.ask)}</p>` : "";
  if (item.listen) {
    body += `
              ${hasSpeech ? `<div class="tdh-srs-audio-row">
                <button type="button" class="tdh-srs-audio-main" ${cfg.act}="speak" data-mk-speed="0.9">${ico("volume")} Nghe</button>
                <button type="button" class="tdh-srs-audio-sub" ${cfg.act}="speak" data-mk-speed="0.7">Chậm 0.7×</button>
              </div>` : ""}
              ${showText || a
        ? `<p class="tdh-mk-py">Pinyin: ${escapeHtml(item.zhPy)}</p>`
        : `<button type="button" class="tdh-srs-audio-help" ${cfg.act}="show-text">Không nghe được? Hiện Pinyin</button>`}`;
  }
  if (item.zh) body += `<p class="tdh-mk-passage zh">${escapeHtml(item.zh)}</p>`;
  if (Array.isArray(item.tiles) && item.tiles.length) {
    body += `<div class="tdh-mk-tiles">${item.tiles.map((t) => `<span class="zh">${escapeHtml(t)}</span>`).join("")}</div>`;
  }
  if (item.hintVi) body += `<p class="tdh-mk-hint">${escapeHtml(item.hintVi)}</p>`;
  return body;
}

// Bộ vẽ câu dùng chung cho #mistakeModal và Hộp Ôn 5 phút (phiếu 018).
// a: null hoặc { value, correct, skipped, srs }. cfg: { opt, act, inputId } — tên thuộc tính nút & id ô gõ của nơi vẽ.
// Trả { stem, opts, fb, typing }.
function mkQuestionParts(item, a, showText, cfg) {
  const c = cfg || MK_CFG_MODAL;
  const body = item.kind === "wb" ? mkWbBodyHtml(item, a, showText, c) : mkExamBodyHtml(item, a, showText, c);
  const stem = `
            <div class="tdh-srs-stem">
              <div class="tdh-srs-stem-top"><span class="tdh-srs-source${item.isRetry ? " is-warn" : ""}">${escapeHtml(mkSourceLabel(item))}${item.isRetry ? " · Nhắc lại cuối lượt" : ""}</span>${mkBoxDotsHtml(item.key)}</div>
              ${body}
            </div>`;
  const typing = mkIsTyping(item);
  let opts = "";
  if (typing) {
    const wide = item.kind === "wb";
    const val = a ? a.value : (item.prefill || "");
    opts = `
            <div class="tdh-mk-fill-row">
              <input type="text" class="tdh-mk-fill${wide ? " is-wide" : ""}" id="${c.inputId}" maxlength="${wide ? 80 : 12}" autocomplete="off" autocapitalize="off" spellcheck="false" lang="zh-CN" placeholder="${wide ? "Gõ chữ Hán" : "1 chữ Hán"}" aria-label="${wide ? "Câu trả lời bằng chữ Hán" : "Chữ Hán cần điền"}" value="${escapeHtml(val)}" ${a ? "disabled" : ""} />
              ${a ? "" : `<button type="button" class="tdh-cta" ${c.act}="fill-check">Kiểm tra</button>`}
            </div>`;
  } else {
    const ans = item.kind === "wb" ? String(item.answerId).toUpperCase() : String((item.ent.item && item.ent.item.answer) || "").trim().toUpperCase();
    opts = item.choices.map((ch) => {
      let st = "";
      if (a) st = ch.id.toUpperCase() === ans ? " is-correct" : (ch.id.toUpperCase() === String(a.value).trim().toUpperCase() ? " is-wrong" : " is-dim");
      const label = ch.text || `Tranh ${ch.id}`;
      const isZh = ch.zh !== false;
      return `
              <button type="button" class="tdh-srs-opt${st}" ${c.opt}="${escapeHtml(ch.id)}" ${a ? "disabled" : ""}>
                <span class="tdh-srs-opt-key">${escapeHtml(ch.id)}</span>
                <span class="tdh-srs-opt-txt"><b${isZh ? ' class="zh"' : ""}>${escapeHtml(label)}</b>${ch.pinyin ? `<span>${escapeHtml(ch.pinyin)}</span>` : ""}</span>
              </button>`;
    }).join("");
  }
  let fb = "";
  if (a) {
    let detail = "";
    let canSpeak = false;
    if (item.kind === "wb") {
      const line = [item.ansZh ? `<span class="zh">${escapeHtml(item.ansZh)}</span>` : "", item.ansPy ? escapeHtml(item.ansPy) : "", item.ansVi ? `<em>${escapeHtml(item.ansVi)}</em>` : ""].filter(Boolean).join(" · ");
      if (line) detail += `<p class="tdh-srs-fb-note">${line}</p>`;
      if (item.explain) detail += `<p class="tdh-srs-fb-note">${escapeHtml(item.explain)}</p>`;
      canSpeak = !!item.listen;
    } else {
      const it = item.ent.item || {};
      if (it.explainVi) detail += `<p class="tdh-srs-fb-note">${escapeHtml(it.explainVi)}</p>`;
      canSpeak = Array.isArray(it.audioLines) && it.audioLines.length > 0;
    }
    let note;
    if (item.isRetry) note = "Câu này vẫn hẹn ôn lại vào ngày mai.";
    else if (a.correct) note = a.srs ? `Nhớ lại rồi! Hẹn ôn lại: <strong>${mkDaysLabel(a.srs.days)}</strong> · Hộp ${a.srs.nextBox}/5.` : "Nhớ lại rồi!";
    else note = c.wrongNote || "Đã đặt lại về Hộp 1, hẹn ôn ngày mai. Câu này sẽ quay lại 1 lần ở cuối lượt.";
    fb = `
            <div class="tdh-srs-fb ${a.correct ? "is-ok" : "is-bad"}">
              <div class="tdh-srs-fb-head">
                <span class="tdh-srs-fb-verdict">${a.correct ? "✓ Chính xác!" : a.skipped ? "Đã ghi: cần ôn lại câu này" : "✗ Chưa đúng"}${a.correct ? "" : ` · Đáp án: ${escapeHtml(mkAnswerLabel(item))}`}</span>
                ${canSpeak && "speechSynthesis" in window ? `<button type="button" class="tdh-srs-audio-sub" ${c.act}="speak" data-mk-speed="0.95">${ico("volume")} Nghe lại</button>` : ""}
              </div>
              ${detail}
              <p class="tdh-srs-fb-note">${note}</p>
            </div>`;
  }
  return { stem, opts, fb, typing };
}

function renderMistakeModal() {
  const host = document.getElementById("mistakeModalBody");
  if (!host) return;
  const ms = mistakeState;
  const arrow = "→";
  if (ms.status === "loading") {
    host.innerHTML = `<p class="tdh-srs-card-sub">Đang lấy các câu cần ôn…</p>`;
    return;
  }
  if (ms.status === "empty") {
    host.innerHTML = `
            <div class="tdh-empty">
              <span class="tdh-seal sm">错</span>
              <p class="tdh-empty-msg">${ms.examId ? "Đề này chưa có câu sai nào trong sổ." : "Sổ lỗi sai đang trống. Làm một đề thi hoặc bài tập, câu nào sai sẽ tự vào đây để bạn ôn lại."}</p>
              <button type="button" class="tdh-cta" data-mk-act="exams">Mở Luyện đề ${arrow}</button>
            </div>`;
    return;
  }
  if (ms.status === "error") {
    host.innerHTML = `
            <p class="tdh-srs-card-sub">Chưa tải được dữ liệu câu hỏi (có thể đang mất mạng). Kiểm tra kết nối rồi thử lại nhé.</p>
            <div class="tdh-srs-done-acts"><button type="button" class="tdh-cta" data-mk-act="again">Thử lại</button></div>`;
    return;
  }
  if (ms.status === "done" && ms.result) {
    const r = ms.result;
    const rowsHtml = r.rows.map((t) => {
      const due = t.forgot
        ? `<span class="tdh-srs-rv-due is-reset">Sai · Ôn lại mai</span>`
        : `<span class="tdh-srs-rv-due${t.res.nextBox > t.startBox ? " is-up" : ""}">Hộp ${t.res.nextBox} · ${t.res.days <= 1 ? "mai" : `+${t.res.days} ngày`}</span>`;
      return `
              <div class="tdh-srs-rv-row">
                <div class="tdh-srs-rv-main"><span>${escapeHtml(mkSourceLabel(t.item))}</span></div>
                ${due}
              </div>`;
    }).join("");
    const left = r.left || { total: 0, due: 0 };
    host.innerHTML = `
            <div class="tdh-srs-done-hero">
              <div class="tdh-srs-stamp-seal">错<small>ĐÃ ÔN</small></div>
              <div>
                <div class="tdh-srs-done-kicker">Luyện lại câu sai</div>
                <h3 class="tdh-srs-done-title">${r.again === 0 ? "Sạch lỗi lượt này!" : "Xong lượt ôn, câu sai sẽ quay lại sớm"}</h3>
                <p class="tdh-srs-done-sub">Sổ còn ${left.total} câu, trong đó ${left.due} câu đến hạn hôm nay.</p>
              </div>
            </div>
            <div class="tdh-srs-summary-grid">
              <div class="tdh-srs-stat-box"><b>${r.ok} / ${r.total}</b><span>Đúng ngay lần đầu</span></div>
              <div class="tdh-srs-stat-box"><b>${r.up} câu</b><span>Lên bậc nhớ</span></div>
              <div class="tdh-srs-stat-box"><b>${r.tomorrow} câu</b><span>Hẹn ôn ngày mai</span></div>
            </div>
            ${r.rows.length ? `<details class="tdh-srs-review-list">
              <summary>Xem lịch ôn tiếp theo của ${r.rows.length} câu vừa luyện</summary>
              ${rowsHtml}
            </details>` : ""}
            <div class="tdh-srs-done-acts">
              <button type="button" class="tdh-cta" data-mk-act="home">Về Trang chủ</button>
              <div class="tdh-srs-done-sub-acts">
                ${left.total ? `<button type="button" class="tdh-mini-link" data-mk-act="again">Ôn thêm 1 lượt nữa</button>` : ""}
                <button type="button" class="tdh-mini-link" data-mk-act="exams">Mở Luyện đề ${arrow}</button>
              </div>
            </div>`;
    return;
  }
  const item = ms.status === "question" ? ms.queue[ms.idx] : null;
  if (!item) {
    host.innerHTML = `<p class="tdh-srs-card-sub">Chưa bốc được câu nào để ôn.</p>`;
    return;
  }

  const a = ms.answered;
  const total = ms.queue.length;
  const pct = Math.round(((ms.idx + (a ? 1 : 0)) / Math.max(1, total)) * 100);
  const top = `
            <div class="tdh-srs-top">
              <div class="tdh-srs-top-row">
                <span class="tdh-srs-kind-wrap">
                  <span class="tdh-srs-kind-tag"><span class="zh">错</span>Câu từng sai</span>
                  ${item.isRetry ? `<span class="tdh-srs-retry-tag">Nhắc lại</span>` : ""}
                </span>
                <span id="mkCounter">Câu ${ms.idx + 1} / ${total} · Đúng ${ms.firstTryOk}</span>
              </div>
              <div class="tdh-srs-bar"><i style="width:${pct}%"></i></div>
            </div>`;

  const q = mkQuestionParts(item, a, ms.showText, MK_CFG_MODAL);
  const isLast = ms.idx >= ms.queue.length - 1;
  // Câu gõ chữ chưa trả lời: chỉ 1 nút chính "Kiểm tra" cạnh ô gõ; chân cửa sổ là dòng hướng dẫn nhẹ.
  const foot = a
    ? `<div class="tdh-srs-foot">
              <span class="tdh-srs-card-meta">Bấm Enter để ${isLast ? "xem kết quả" : "sang câu kế"}</span>
              <button type="button" class="tdh-cta" data-mk-act="next">${isLast ? "Xem kết quả" : "Câu tiếp theo"} ${arrow}</button>
            </div>`
    : `<div class="tdh-srs-foot">
              <button type="button" class="tdh-srs-skip-btn" data-mk-act="skip">Mình quên câu này</button>
              ${q.typing ? `<span class="tdh-srs-card-meta">Gõ xong bấm Enter hoặc Kiểm tra</span>` : `<button type="button" class="tdh-cta" disabled>Chọn đáp án để tiếp</button>`}
            </div>`;

  host.innerHTML = `${top}${q.stem}<div class="tdh-srs-opts">${q.opts}</div>${q.fb}${foot}`;
  if (!a && q.typing) {
    const inp = document.getElementById(MK_CFG_MODAL.inputId);
    if (inp) inp.focus();
  }
}

// Thẻ Trang chủ "Sổ lỗi sai". Chỉ hiện khi sổ có câu; chỉ đọc state.
function renderHomeMistakeCard() {
  const host = document.getElementById("tdhMistakeHost");
  if (!host) return;
  const sum = getMistakeSummary();
  if (!sum.total) {
    host.innerHTML = "";
    return;
  }
  const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const pill = sum.due ? `${sum.due} câu đến hạn` : "Chưa đến hạn";
  const where = sum.examTotal && sum.wbTotal ? "Luyện đề và Bài tập" : sum.wbTotal ? "Bài tập" : "Luyện đề";
  const sub = sum.due
    ? `Có ${sum.due} câu bạn từng làm sai trong ${where} đến hạn ôn. Ôn lại đúng lúc sắp quên là nhớ lâu nhất.`
    : `Sổ đang giữ ${sum.total} câu từng sai, chưa câu nào đến hạn. Bạn vẫn có thể ôn trước để chắc hơn.`;
  host.innerHTML = `
        <div class="tdh-srs-card tdh-mk-card" data-mk-card="1">
          <div class="tdh-srs-card-head">
            <div class="tdh-srs-card-title-row"><span class="tdh-seal sm">错</span><h3>Sổ lỗi sai</h3></div>
            <span class="tdh-srs-due-pill ${sum.due ? "is-due" : "is-done"}">${pill}</span>
          </div>
          <p class="tdh-srs-card-sub">${sub}</p>
          <div class="tdh-srs-mix-pills"><span><b>${sum.total}</b> câu trong sổ</span><span><b>${sum.weak}</b> còn yếu</span><span><b>${sum.strong}</b> đã nhớ chắc</span></div>
          <div class="tdh-srs-card-foot">
            <span class="tdh-srs-card-meta">${Math.min(MISTAKE_SESSION_SIZE, sum.total)} câu · ~3 phút</span>
            <button type="button" class="tdh-srs-open-btn" data-mk-act="open">Luyện lại câu sai ${arrow}</button>
          </div>
        </div>`;
}

function handleMistakeKeydown(e) {
  if (!isMistakeModalOpen() || mistakeState.status !== "question") return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const ms = mistakeState;
  const item = ms.queue[ms.idx];
  if (!item) return false;
  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea") {
    if (e.target.id === MK_CFG_MODAL.inputId && e.key === "Enter" && !ms.answered && !e.isComposing) {
      e.preventDefault();
      if (String(e.target.value).trim()) submitMistakeAnswer(e.target.value, false);
      return true;
    }
    return false;
  }
  if (!ms.answered && !mkIsTyping(item) && e.key >= "1" && e.key <= "9") {
    const c = item.choices[Number(e.key) - 1];
    if (c) {
      e.preventDefault();
      submitMistakeAnswer(c.id, false);
      return true;
    }
  } else if (ms.answered && e.key === "Enter") {
    e.preventDefault();
    advanceMistake();
    return true;
  }
  return false;
}

// Click: Sổ lỗi sai. Nút mở ở Trang chủ / màn kết quả đề dùng [data-mk-act="open"]
// (+ data-mk-exam="<examId>" nếu chỉ ôn 1 đề, data-mk-scope="exam" nếu chỉ ôn câu đề thi).
// Gọi từ listener click trong initMain() (js/main.js); trả về true khi đã xử lý xong (listener dừng).
function handleMistakeClick(e) {
  if (e.target.id === "btnCloseMistake" || e.target.id === "mistakeModal") {
    closeMistakeModal();
    return true;
  }
  const act = e.target.closest("[data-mk-act]");
  if (act && act.dataset.mkAct === "open") {
    openMistakeModal({ examId: act.dataset.mkExam || "", scope: act.dataset.mkScope || "" });
    return true;
  }
  if (!e.target.closest("#mistakeModal")) return false;
  const optBtn = e.target.closest("[data-mk-opt]");
  if (optBtn) {
    if (!optBtn.disabled) submitMistakeAnswer(optBtn.dataset.mkOpt, false);
    return true;
  }
  if (act) {
    const name = act.dataset.mkAct;
    const ms = mistakeState;
    const item = ms.queue[ms.idx];
    if (name === "next") advanceMistake();
    else if (name === "skip") submitMistakeAnswer("", true);
    else if (name === "fill-check") {
      const inp = document.getElementById(MK_CFG_MODAL.inputId);
      if (inp && String(inp.value).trim()) submitMistakeAnswer(inp.value, false);
    } else if (name === "speak") {
      mkSpeakItem(item, Number(act.dataset.mkSpeed) || 0.95);
    } else if (name === "show-text") {
      ms.showText = true;
      renderMistakeModal();
    } else if (name === "home") {
      closeMistakeModal();
      if (state.view !== "home") setView("home");
    } else if (name === "again") {
      startMistakeSession(ms.examId, ms.scope);
    } else if (name === "exams") {
      closeMistakeModal();
      setView("exams");
    }
    return true;
  }
  return false;
}

// Nút ở màn kết quả đề: ôn ngay các câu sai của đúng đề này (trả chuỗi rỗng khi đề chưa có câu nào trong sổ).
function renderExamMistakeButton(examId) {
  const n = getMistakeSummary().byExam[examId] || 0;
  if (!n) return "";
  return `<button type="button" class="ex-btn-secondary tdh-mk-exam-btn" data-mk-act="open" data-mk-exam="${escapeHtml(examId)}">Luyện câu sai của đề này (${n})</button>`;
}

// Dải nhắc ở đầu thư viện Luyện đề (chỉ đếm câu đề thi; trả chuỗi rỗng khi sổ chưa có câu đề thi nào).
function renderExamsMistakeStrip() {
  const sum = getMistakeSummary();
  if (!sum.examTotal) return "";
  return `
            <div class="tdh-mk-strip">
              <span class="tdh-seal sm">错</span>
              <span class="tdh-mk-strip-txt"><b>Sổ lỗi sai:</b> ${sum.examTotal} câu đề thi${sum.examDue ? `, ${sum.examDue} câu đến hạn ôn hôm nay` : ", chưa câu nào đến hạn"}.</span>
              <button type="button" class="tdh-srs-open-btn" data-mk-act="open" data-mk-scope="exam">Luyện lại</button>
            </div>`;
}
