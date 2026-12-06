// Tiếng Trung Dễ Hiểu · js/exams.js — Luyện đề HSK: thư viện đề, phòng thi, bản nháp, chấm điểm, renderExamsView. Cuối tệp: xử lý click của mảng này (handleExamsClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: normalizeZh, state, pickZhVoice, renderAll, ensureExamsManifest, ensureExamLevelData … (+4)
//   - ui.js: updateHeaderStats
//   - tools.js: openShareCardModal
"use strict";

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
  recordExamAttemptMistakes(meta, examData, res); // Sổ lỗi sai (phiếu 016, js/mistakes.js); lưu bằng saveState() bên dưới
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
            ${renderExamsMistakeStrip()}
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
    const hasHanzi = (s) => /[\u4e00-\u9fff]/.test(String(s || ""));
    const linesHtml = (Array.isArray(item.audioLines) && item.audioLines.length)
      ? `<div class="tdh-ex-script-sec"><div class="tdh-ex-sec-kicker">Lời thoại Nghe</div><div class="tdh-ex-script-list">${item.audioLines.map((al) => `<div class="tdh-ex-script-row">${al.speaker ? `<span class="tdh-ex-spk-tag">${escapeHtml(al.speaker)}</span>` : ""}<span class="zh">${escapeHtml(al.text || "")}</span></div>`).join("")}</div></div>`
      : "";
    let userAnsTile = "";
    if (examState.submitted && (qType === "mcq" || qType === "match" || qType === "fill_char")) {
      const rawTrim = String(userAns || "").trim();
      const label = qType === "fill_char" ? "Bạn đã điền" : "Bạn chọn";
      const uCls = !rawTrim ? "is-blank" : (gRes && gRes.ok ? "is-ok" : "is-bad");
      let userValHtml = "";
      if (!rawTrim) {
        userValHtml = `<span class="tdh-ex-blank-tag">Chưa trả lời (Bỏ trống)</span>`;
      } else if (qType === "mcq") {
        const uOpt = (item.options || []).find((o) => String(o.id).toUpperCase() === rawTrim.toUpperCase());
        const uTxt = uOpt && uOpt.text ? `<span class="tdh-ex-ans-text ${hasHanzi(uOpt.text) ? "zh" : ""}">${escapeHtml(uOpt.text)}</span>` : "";
        userValHtml = `<span class="tdh-ex-key-badge">${escapeHtml(rawTrim)}</span>${uTxt}`;
      } else if (qType === "match") {
        userValHtml = `<span class="tdh-ex-key-badge">${escapeHtml(rawTrim)}</span>`;
      } else {
        userValHtml = `<span class="tdh-ex-ans-text zh">${escapeHtml(rawTrim)}</span>`;
      }
      userAnsTile = `<div class="tdh-ex-ans-tile is-user ${uCls}"><span class="tdh-ex-kicker">${label}</span><div class="tdh-ex-ans-val">${userValHtml}</div></div>`;
    }
    let ansTile = "";
    if (qType === "make_sentence") {
      ansTile = `<div class="tdh-ex-ans-tile is-sample"><span class="tdh-ex-kicker">Câu mẫu tham khảo</span><div class="tdh-ex-ans-val"><span class="tdh-ex-ans-text zh">${escapeHtml(item.sampleAnswer || "")}</span></div></div>`;
    } else if (qType === "essay") {
      const sTitle = item.sampleTitle ? ` (${escapeHtml(item.sampleTitle)})` : "";
      ansTile = `<div class="tdh-ex-ans-tile is-sample"><span class="tdh-ex-kicker">Bài văn mẫu tham khảo${sTitle}</span><div class="tdh-ex-sample-body zh">${escapeHtml(item.sampleAnswer || "")}</div></div>`;
    } else if (qType === "mcq") {
      const ansCode = String(item.answer || "").trim();
      const aOpt = (item.options || []).find((o) => String(o.id).toUpperCase() === ansCode.toUpperCase());
      const aTxt = aOpt && aOpt.text ? `<span class="tdh-ex-ans-text ${hasHanzi(aOpt.text) ? "zh" : ""}">${escapeHtml(aOpt.text)}</span>` : "";
      const aPy = aOpt && aOpt.pinyin ? `<span class="tdh-ex-ans-py">${escapeHtml(aOpt.pinyin)}</span>` : "";
      ansTile = `<div class="tdh-ex-ans-tile is-correct"><span class="tdh-ex-kicker">✓ Đáp án chuẩn</span><div class="tdh-ex-ans-val"><span class="tdh-ex-key-badge">${escapeHtml(ansCode)}</span>${aTxt}${aPy}</div></div>`;
    } else if (qType === "match") {
      const ansCode = String(item.answer || "").trim();
      ansTile = `<div class="tdh-ex-ans-tile is-correct"><span class="tdh-ex-kicker">✓ Đáp án chuẩn</span><div class="tdh-ex-ans-val"><span class="tdh-ex-key-badge">${escapeHtml(ansCode)}</span></div></div>`;
    } else {
      ansTile = `<div class="tdh-ex-ans-tile is-correct"><span class="tdh-ex-kicker">✓ Đáp án chuẩn</span><div class="tdh-ex-ans-val"><span class="tdh-ex-ans-text zh">${escapeHtml(item.answer || "")}</span></div></div>`;
    }
    const selfRateHtml = (examState.submitted && (qType === "make_sentence" || qType === "essay"))
      ? `<div class="tdh-ex-self-sec">
                <span class="tdh-ex-self-lbl">Tự chấm sau khi đối chiếu mẫu:</span>
                <button type="button" class="ex-mini-btn ${examState.selfChecks[qNum] === "pass" ? "active" : ""}" data-ex-self-q="${qNum}" data-ex-self-val="pass">✓ Đạt yêu cầu</button>
                <button type="button" class="ex-mini-btn ${examState.selfChecks[qNum] === "review" ? "active" : ""}" data-ex-self-q="${qNum}" data-ex-self-val="review">↺ Cần luyện thêm</button>
              </div>`
      : "";
    const expTxt = getExExplain(item);
    const verdictGridCls = userAnsTile ? "tdh-ex-verdict-grid" : "tdh-ex-verdict-grid is-single";
    revealHtml = `
            <div class="ex-explain-box">
              <div class="${verdictGridCls}">
                ${userAnsTile}
                ${ansTile}
              </div>
              ${linesHtml}
              ${expTxt ? `<div class="tdh-ex-exp-sec"><span class="tdh-ex-exp-kicker">Giải thích</span><div class="tdh-ex-exp-body">${escapeHtml(expTxt)}</div></div>` : ""}
              ${selfRateHtml}
            </div>
          `;
  }

  return `
          <article class="ex-q-card ${cardStateCls} ${isFlagged ? "is-flagged" : ""} ${examState.speakingQNum === qNum ? "speaking" : ""}" id="ex-q-${qNum}">
            <div class="ex-q-head">
              <div class="ex-q-head-left">
                <span class="ex-q-num">Câu ${qNum}</span>
                ${statusBadge}
                ${listenBtnHtml}
              </div>
              <div class="ex-q-head-right">
                ${practiceHintBtn}
                <button type="button" class="ex-mini-btn tdh-ex-flag-btn ${isFlagged ? "active" : ""}" data-ex-flag="${qNum}" aria-pressed="${isFlagged}">${isFlagged ? "Đã đánh dấu" : "Đánh dấu"}</button>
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
                <div class="ex-result-actions">
                  <button type="button" id="btnExamShareCert" class="ex-btn-secondary tdh-ex-share-btn" data-ex-action="share-cert">Lưu ảnh chứng nhận</button>
                  ${renderExamMistakeButton(meta.id)}
                  <button type="button" class="ex-btn-primary" data-ex-action="retry">↺ Làm lại đề này</button>
                </div>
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
                <span id="exAudioStatus" style="font-size:13px;font-weight:700;color:var(--ink-700);">${examState.audioPlaying && examState.speakingQNum ? `Đang đọc câu ${examState.speakingQNum}, ${examState.speakingRepLabel}` : "Bấm nghe để đọc lần lượt từng câu"}</span>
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
                  <div class="tdh-ex-sheet-meta">
                    <span id="exSheetFilledText">Đã điền: ${totalAnswered}/${allEntries.length}</span>
                    <span class="tdh-ex-sheet-flag ${flaggedCount > 0 ? "has-flags" : ""}">Đánh dấu: ${flaggedCount}</span>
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

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: Luyện đề (lọc, mở/làm tiếp/xem lại đề, phần thi, trả lời, đánh dấu, phóng ảnh, các nút [data-ex-action]).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleExamsClick(e) {
  const exFilterBtn = e.target.closest("[data-ex-filter]");
  if (exFilterBtn) {
    examState.filterLevel = exFilterBtn.dataset.exFilter || "all";
    renderExamsView();
    return true;
  }

  const exOpenBtn = e.target.closest("[data-ex-open]");
  if (exOpenBtn) {
    openExamsView(exOpenBtn.dataset.exOpen, exOpenBtn.dataset.exMode || "timed");
    return true;
  }

  const exResumeBtn = e.target.closest("[data-ex-resume]");
  if (exResumeBtn) {
    openExamsView(exResumeBtn.dataset.exResume, "resume");
    return true;
  }

  const exReviewBtn2 = e.target.closest("[data-ex-review]");
  if (exReviewBtn2) {
    openExamsView(exReviewBtn2.dataset.exReview, "review", { attemptId: exReviewBtn2.dataset.exHistoryId || null });
    return true;
  }

  const exDiscardBtn = e.target.closest("[data-ex-discard-draft]");
  if (exDiscardBtn) {
    clearExamDraft(exDiscardBtn.dataset.exDiscardDraft);
    renderExamsView();
    return true;
  }

  const exSwitchHistBtn = e.target.closest("[data-ex-switch-history]");
  if (exSwitchHistBtn) {
    const meta = getExamMetaById(examState.activeExamId);
    if (meta) openExamReviewSession(meta, exSwitchHistBtn.dataset.exSwitchHistory);
    return true;
  }

  const exSecBtn = e.target.closest("[data-ex-sec]");
  if (exSecBtn) {
    examState.activeSectionId = exSecBtn.dataset.exSec;
    if (!examState.submitted) saveExamDraftNow(false);
    renderExamsView();
    return true;
  }

  const exRateBtn = e.target.closest("[data-ex-rate]");
  if (exRateBtn) {
    examState.audioRate = Number(exRateBtn.dataset.exRate) || 0.95;
    const sy = window.scrollY;
    renderExamsView();
    window.scrollTo(0, sy);
    return true;
  }

  if (e.target.closest("#btnCloseExLightbox") || e.target.id === "exImgLightbox") {
    document.getElementById("exImgLightbox")?.classList.add("hidden");
    return true;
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
    return true;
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
    return true;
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
    return true;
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
    return true;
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
    return true;
  }

  const exSpeakBtn = e.target.closest("[data-ex-speak-q]");
  if (exSpeakBtn) {
    speakSingleExamQuestion(Number(exSpeakBtn.dataset.exSpeakQ));
    return true;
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
    return true;
  }

  const exReviewBtn = e.target.closest("[data-ex-review-filter]");
  if (exReviewBtn) {
    examState.reviewFilter = exReviewBtn.dataset.exReviewFilter || "all";
    const sy = window.scrollY;
    renderExamsView();
    window.scrollTo(0, sy);
    return true;
  }

  const exSelfBtn = e.target.closest("[data-ex-self-q]");
  if (exSelfBtn) {
    const qn = Number(exSelfBtn.dataset.exSelfQ);
    examState.selfChecks[qn] = exSelfBtn.dataset.exSelfVal;
    const sy = window.scrollY;
    refreshExamQuestionStatusAfterSelfCheck(qn);
    window.scrollTo(0, sy);
    return true;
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
    return true;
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
    } else if (act === "share-cert") {
      const meta = getExamMetaById(examState.activeExamId);
      const examData = getActiveExamData();
      if (meta && examData && examState.submitted && typeof openShareCardModal === "function") {
        const res = examState.result || computeExamResult(meta, examData);
        const entries = flattenExamQuestions(examData);
        const resMap = res.perItem || {};
        const correctCount = entries.filter((itemE) => Boolean(resMap[itemE.qNum] && resMap[itemE.qNum].ok)).length;
        const prog = (state.examProgress && state.examProgress[meta.id]) || null;
        const history = prog && Array.isArray(prog.history) ? prog.history : [];
        const curAtt = history.find((h) => h && h.id === examState.reviewingHistoryId) || history[0] || null;
        openShareCardModal({
          kind: "exam",
          examId: meta.id,
          level: meta.level,
          levelNum: meta.levelNum,
          examTitle: meta.title,
          totalScore: res.totalScore,
          maxScore: res.maxScore,
          passScore: res.passScore,
          passed: Boolean(res.passed),
          elapsedSec: examState.elapsedSec,
          attemptAt: curAtt ? curAtt.at : new Date().toISOString(),
          correctCount,
          totalQuestions: entries.length,
          sections: (res.sectionList || []).map((s) => ({
            id: s.id,
            title: s.title,
            score: s.score,
            objCorrect: s.objCorrect,
            objTotal: s.objTotal,
          })),
        });
      }
    }
    return true;
  }
  return false;
}
