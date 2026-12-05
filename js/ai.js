// Tiếng Trung Dễ Hiểu · js/ai.js — Trợ lý AI "Thầy Alex AI" (phiếu 015): nút nổi 2 nấc (fab → docked → hidden), hộp chat, gọi Supabase Edge Function ai-tutor (Gemini), hạn mức câu hỏi mỗi ngày. Cuối tệp: xử lý click/phím (handleAiTutorClick, handleAiTutorKeydown), gọi từ listener trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → ai → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục.
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: state, curriculum, BOOK_META, ico, escapeHtml, getCurrentLesson, formatLessonDisplayNum, pickZhVoice, stopDialoguePlayback
//   - ui.js: closeMobileDrawer
//   - cloud.js: SUPABASE_URL, SUPABASE_KEY, authSession, ensureValidAccessToken
//   - shadowing.js: shadowingState, getActiveShadowingVideo
//   - exams.js: examState, getExamMetaById
// KHÔNG ghi gì vào state (STORE_KEY), XP, chuỗi ngày hay SRS. Lịch sử chat chỉ nằm trên RAM.
"use strict";

const AI_UI_STORE_KEY = "tdh_ai_ui_v1"; // chỉ lưu { mode } của nút nổi
const AI_UI_MODES = ["fab", "docked", "hidden"];
const AI_AVATAR_SRC = "assets/grammar/alex_teach.webp";
const AI_DEFAULT_LIMIT = 20;
const AI_MAX_QUESTION_LEN = 500;
const AI_MAX_CONTEXT_LEN = 650;
const AI_MAX_SPEAK_LEN = 200;
const AI_POST_TIMEOUT_MS = 90000; // máy chủ có thể thử tới 3 lần gọi Gemini, mỗi lần tối đa 25 giây
const AI_GET_TIMEOUT_MS = 12000;
const AI_TAB_LABELS = { study: "Bài khóa", vocab: "Từ vựng", grammar: "Ngữ pháp", workbook: "Bài tập", skills: "Kỹ năng" };

const aiTutorState = {
  mode: "fab", // "fab" | "docked" | "hidden" — đọc từ localStorage trong initAiTutor()
  open: false,
  busy: false,
  messages: [], // { id, role: "user"|"bot", text, model?, fallbackUsed?, failed?, at }
  interactionId: "",
  quota: { used: null, remaining: null, limit: AI_DEFAULT_LIMIT, dayVn: "", loadedForUid: "" },
  notice: null, // { type: "warn"|"offline"|"err", text, retryText?, login? }
  draft: "",
  ctxSig: "",
  seq: 0, // đánh số tin nhắn
  gen: 0, // tăng khi đổi tài khoản / cuộc trò chuyện mới → bỏ câu trả lời của lượt cũ
  quotaLoadingUid: "",
  speaking: false,
  resetTimer: null,
};

/* ===== Trạng thái nút nổi (lưu riêng, không nằm trong state) ===== */

function loadAiUiMode() {
  try {
    const obj = JSON.parse(localStorage.getItem(AI_UI_STORE_KEY) || "null");
    if (obj && AI_UI_MODES.includes(obj.mode)) return obj.mode;
  } catch (e) {}
  return "fab";
}

function getAiFabMode() {
  return aiTutorState.mode;
}

function setAiFabMode(mode) {
  if (!AI_UI_MODES.includes(mode)) return;
  aiTutorState.mode = mode;
  try {
    localStorage.setItem(AI_UI_STORE_KEY, JSON.stringify({ mode }));
  } catch (e) {}
  renderAiTutorHost();
}

/* ===== Đăng nhập, ngày giờ, hạn mức ===== */

function getAiUserId() {
  return authSession && authSession.user ? String(authSession.user.id || "") : "";
}

function isAiOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

// Ngày theo giờ Việt Nam (UTC+7, không đổi giờ mùa) — khớp getVietnamDateKey() của Edge Function.
function getAiVnDayKey() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}

function makeAiEmptyQuota() {
  return { used: null, remaining: null, limit: AI_DEFAULT_LIMIT, dayVn: "", loadedForUid: "" };
}

// Sang ngày mới (giờ Việt Nam) thì con số hạn mức đang nhớ không còn đúng.
function dropStaleAiQuota() {
  const q = aiTutorState.quota;
  if (!q.dayVn || q.dayVn === getAiVnDayKey()) return false;
  aiTutorState.quota = Object.assign(makeAiEmptyQuota(), { limit: q.limit });
  if (aiTutorState.notice && aiTutorState.notice.type === "warn") aiTutorState.notice = null;
  return true;
}

// Hết lượt: hẹn tới 00:00 giờ Việt Nam để mở lại ô nhập nếu trang vẫn đang mở.
function scheduleAiQuotaReset() {
  if (aiTutorState.resetTimer) clearTimeout(aiTutorState.resetTimer);
  aiTutorState.resetTimer = null;
  if (aiTutorState.quota.remaining !== 0) return;
  const dayMs = 86400000;
  const vnNow = Date.now() + 7 * 3600000;
  aiTutorState.resetTimer = setTimeout(() => {
    aiTutorState.resetTimer = null;
    if (dropStaleAiQuota()) {
      updateAiTutorPanel();
      refreshAiQuota();
    }
  }, dayMs - (vnNow % dayMs) + 2000);
}

function applyAiQuota(data) {
  if (!data || typeof data.remaining !== "number") return;
  const limit = Number(data.limit) > 0 ? Math.floor(Number(data.limit)) : aiTutorState.quota.limit;
  const remaining = Math.max(0, Math.min(limit, Math.floor(data.remaining)));
  const used = typeof data.used === "number" ? Math.max(0, Math.floor(data.used)) : limit - remaining;
  aiTutorState.quota = {
    used,
    remaining,
    limit,
    dayVn: typeof data.dayVn === "string" && data.dayVn ? data.dayVn : getAiVnDayKey(),
    loadedForUid: getAiUserId(),
  };
  scheduleAiQuotaReset();
}

function getAiQuotaWarnText() {
  const n = aiTutorState.quota.limit;
  return `Bạn đã dùng hết ${n}/${n} câu hôm nay. Hạn mức sẽ tự làm mới lúc 00:00 (giờ Việt Nam).`;
}

/* ===== Gọi Edge Function ===== */

async function callAiTutorApi(method, payload, token, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + token };
  const init = { method, headers, signal: controller.signal };
  if (method === "POST") {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(payload);
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-tutor`, init);
    let data = null;
    try { data = await res.json(); } catch (e) {}
    return { status: res.status, data: data && typeof data === "object" ? data : {} };
  } catch (e) {
    return { status: 0, data: {} };
  } finally {
    clearTimeout(timer);
  }
}

// Gửi kèm token; gặp 401 thì ép làm mới token và thử đúng 1 lần nữa.
// Trả về null khi phiên đăng nhập đã hết hoặc đã đổi người dùng trong lúc chờ (bỏ lượt này).
async function requestAiTutor(method, payload, timeoutMs) {
  const uid = getAiUserId();
  const send = async () => {
    const token = await ensureValidAccessToken();
    if (getAiUserId() !== uid) {
      // Làm mới token bị từ chối → cloud.js đã đăng xuất (handleAiAuthChanged vừa xoá hội thoại).
      if (!getAiUserId()) {
        aiTutorState.notice = { type: "err", text: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.", login: true };
        updateAiTutorPanel();
      }
      return null;
    }
    if (!token) return { status: 0, data: {} };
    return callAiTutorApi(method, payload, token, timeoutMs);
  };
  const res = await send();
  if (!res || res.status !== 401 || getAiUserId() !== uid) return res;
  // expires_at = 1: coi như đã hết hạn để ensureValidAccessToken() đổi token mới (0 lại bị coi là "không có hạn").
  if (authSession.refresh_token) authSession.expires_at = 1;
  return send();
}

async function refreshAiQuota() {
  const uid = getAiUserId();
  if (!uid || isAiOffline()) return;
  dropStaleAiQuota();
  if (aiTutorState.quota.loadedForUid === uid || aiTutorState.quotaLoadingUid === uid) return;
  aiTutorState.quotaLoadingUid = uid;
  const res = await requestAiTutor("GET", null, AI_GET_TIMEOUT_MS);
  if (aiTutorState.quotaLoadingUid === uid) aiTutorState.quotaLoadingUid = "";
  // Phiên đã đổi/hết trong lúc chờ: handleAiAuthChanged và requestAiTutor đã lo phần giao diện.
  if (!res || getAiUserId() !== uid) return;
  if (res.status === 200) {
    applyAiQuota(res.data);
    if (aiTutorState.quota.remaining === 0) aiTutorState.notice = { type: "warn", text: getAiQuotaWarnText() };
  } else if (res.status === 401) {
    aiTutorState.notice = makeAiSessionNotice();
  }
  updateAiTutorPanel();
}

function makeAiSessionNotice() {
  return { type: "err", text: "Máy chủ không nhận phiên đăng nhập này. Bạn đăng xuất rồi đăng nhập lại nhé.", login: true };
}

async function submitAiTutorQuestion(rawText) {
  const text = String(rawText || "").trim().slice(0, AI_MAX_QUESTION_LEN).trim();
  if (!text || aiTutorState.busy) return;
  dropStaleAiQuota();
  if (isAiOffline()) {
    // Giữ câu vừa gõ trong ô nhập, đồng thời gắn vào nút Thử lại.
    if (!aiTutorState.draft.trim()) aiTutorState.draft = text;
    aiTutorState.notice = { type: "offline", text: "Đang mất kết nối mạng — các bài học vẫn dùng bình thường, riêng Trợ lý AI cần Internet.", retryText: text };
    updateAiTutorPanel(true);
    return;
  }
  if (!getAiUserId()) {
    updateAiTutorPanel();
    return;
  }
  if (aiTutorState.quota.remaining === 0) {
    aiTutorState.notice = { type: "warn", text: getAiQuotaWarnText() };
    updateAiTutorPanel(true);
    return;
  }

  const ctx = getAiPageContext();
  const gen = aiTutorState.gen;
  // Câu hỏi lỗi trước đó chưa được trả lời (máy chủ không nhớ) → bỏ khỏi khung chat.
  aiTutorState.messages = aiTutorState.messages.filter((m) => !m.failed);
  const userMsg = { id: ++aiTutorState.seq, role: "user", text, at: Date.now() };
  aiTutorState.messages.push(userMsg);
  if (aiTutorState.draft.trim().slice(0, AI_MAX_QUESTION_LEN).trim() === text) aiTutorState.draft = "";
  aiTutorState.notice = null;
  aiTutorState.busy = true;
  updateAiTutorPanel(true);

  let res = null;
  try {
    res = await requestAiTutor("POST", {
      message: text,
      context: ctx.promptContext,
      previousInteractionId: aiTutorState.interactionId,
    }, AI_POST_TIMEOUT_MS);
  } catch (e) {
    res = { status: 0, data: {} };
  }
  if (gen !== aiTutorState.gen || !res) return; // đã đổi tài khoản, hết phiên hoặc mở cuộc trò chuyện mới
  aiTutorState.busy = false;
  const data = res.data;
  const serverText = typeof data.code === "string" && typeof data.error === "string" ? data.error : "";
  applyAiQuota(data);

  if (res.status === 200 && typeof data.reply === "string" && data.reply.trim()) {
    aiTutorState.interactionId = typeof data.interactionId === "string" ? data.interactionId : "";
    aiTutorState.messages.push({
      id: ++aiTutorState.seq,
      role: "bot",
      text: data.reply,
      model: typeof data.model === "string" ? data.model : "",
      fallbackUsed: !!data.fallbackUsed,
      at: Date.now(),
    });
    updateAiTutorPanel(true);
    return;
  }

  userMsg.failed = true;
  if (res.status === 401) {
    aiTutorState.notice = makeAiSessionNotice();
  } else if (res.status === 429 && data.code === "QUOTA_EXCEEDED") {
    applyAiQuota({ remaining: 0, used: data.used, limit: data.limit, dayVn: data.dayVn });
    aiTutorState.notice = { type: "warn", text: getAiQuotaWarnText() };
  } else {
    let msg = serverText;
    if (!msg) {
      if (res.status === 0) msg = "Không kết nối được máy chủ AI. Bạn kiểm tra mạng rồi thử lại nhé.";
      else if (res.status === 404) msg = "Trợ lý AI chưa được bật trên máy chủ.";
      else if (res.status === 429) msg = "Bạn gửi hơi nhanh, đợi một lát rồi thử lại nhé.";
      else msg = "Thầy Alex AI đang bận một chút, bạn thử gửi lại sau vài giây nhé.";
    }
    aiTutorState.notice = { type: "err", text: msg, retryText: text };
  }
  updateAiTutorPanel(true);
}

function resetAiConversation() {
  aiTutorState.gen += 1;
  aiTutorState.busy = false;
  aiTutorState.messages = [];
  aiTutorState.interactionId = "";
  aiTutorState.notice = aiTutorState.quota.remaining === 0 ? { type: "warn", text: getAiQuotaWarnText() } : null;
  stopAiTutorSpeech();
  updateAiTutorPanel();
}

// Gọi từ saveAuthSession() (js/cloud.js) khi đổi người dùng: đăng nhập, đăng xuất, đổi tài khoản A→B.
// Xóa sạch để hội thoại của tài khoản này không lọt sang tài khoản khác.
function handleAiAuthChanged(nextUid) {
  aiTutorState.gen += 1;
  aiTutorState.messages = [];
  aiTutorState.interactionId = "";
  aiTutorState.notice = null;
  aiTutorState.busy = false;
  aiTutorState.draft = "";
  aiTutorState.quota = makeAiEmptyQuota();
  aiTutorState.quotaLoadingUid = "";
  if (aiTutorState.resetTimer) { clearTimeout(aiTutorState.resetTimer); aiTutorState.resetTimer = null; }
  stopAiTutorSpeech();
  const input = document.getElementById("aiTutorInput");
  if (input) input.value = "";
  if (!aiTutorState.open) return;
  updateAiTutorPanel();
  // saveAuthSession() chưa chạy xong phần của nó: đợi hết lượt rồi mới hỏi hạn mức.
  if (nextUid) setTimeout(refreshAiQuota, 0);
}

/* ===== Ngữ cảnh trang đang mở & câu hỏi gợi ý ===== */

function getAiPageContext() {
  const view = state.view;
  let label = "Trang chủ · Lộ trình HSK 3.0";
  let lines = ["Học viên đang ở trang chủ (lộ trình HSK 3.0 gồm HSK 1, 2, 3, 4 Thượng, 4 Hạ). Mỗi bài có 5 tab: Bài khóa, Từ vựng, Ngữ pháp, Bài tập, Kỹ năng."];
  let chips = ["Mới bắt đầu nên học tiếng Trung từ đâu?", "Mẹo phân biệt 4 thanh điệu cho dễ nhớ", "Mỗi ngày tự học 15 phút sao cho hiệu quả?"];
  const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;

  if (view === "book") {
    label = `${meta.shortName} · Danh sách bài`;
    lines = [`Học viên đang xem danh sách bài của quyển ${meta.shortName} (${meta.totalLessons} bài).`];
    chips = [`${meta.shortName} có những ngữ pháp nào trọng tâm?`, `Gợi ý lộ trình học ${meta.shortName} mỗi ngày 20 phút`, `Mẹo ôn từ vựng ${meta.shortName} nhớ lâu không quên`];
  } else if (view === "lesson") {
    const tab = AI_TAB_LABELS[state.activeTab] ? state.activeTab : "study";
    const num = formatLessonDisplayNum(state.bookId, state.lessonNum);
    label = `${meta.shortName} · Bài ${num} · ${AI_TAB_LABELS[tab]}`;
    lines = [`Đang học: ${label}.`];
    // Quyển chưa nạp xong thì getCurrentLesson() trả bài của HSK 1 → không dùng.
    const lesson = curriculum && curriculum[state.bookId] ? getCurrentLesson() : null;
    if (lesson) {
      lines.push(`Tên bài: ${lesson.title || ""} — ${lesson.viTitle || ""}`);
      const grammar = (lesson.grammarPoints || []).map((g) => g && g.title).filter(Boolean);
      if (grammar.length) lines.push(`Ngữ pháp: ${grammar.join("; ")}`);
      const words = (lesson.vocab || []).slice(0, 6).map((w) => `${w.hanzi} (${w.pinyin}): ${w.vi}`);
      if (words.length) lines.push(`Từ mới: ${words.join("; ")}`);
    }
    const byTab = {
      study: ["Tóm tắt nhanh ý chính bài khóa này", "Giải thích câu khó nhất trong bài khóa", "Viết thêm 1 đoạn hội thoại ngắn cùng chủ đề"],
      vocab: ["Mẹo nhớ nhanh các từ mới trong bài", "Đặt câu ví dụ thực tế với từ mới bài này", "Phân biệt các từ dễ nhầm trong bài"],
      grammar: ["Giải thích ngữ pháp bài này", "Lỗi sai người Việt hay mắc ở cấu trúc này", "Cho mình 2 câu ví dụ đời sống kèm Pinyin"],
      workbook: ["Mẹo làm nhanh phần bài tập bài này", "Những bẫy ngữ pháp hay gặp trong bài", "Ra giúp mình 3 câu trắc nghiệm luyện thêm"],
      skills: ["Cách luyện nghe chép chính tả hiệu quả", "Gợi ý dàn ý nói 4–5 câu về chủ đề bài", "Cho 3 câu tiếng Việt để mình tập dịch sang tiếng Trung"],
    };
    chips = byTab[tab];
  } else if (view === "shadowing") {
    const video = typeof shadowingState !== "undefined" && shadowingState && shadowingState.subView === "studio" ? getActiveShadowingVideo() : null;
    label = video ? (video.titleVi || video.titleZh || "Video Shadowing") : "Video Shadowing";
    lines = [video
      ? `Học viên đang luyện Shadowing video "${video.titleZh || ""}" (${video.titleVi || ""}, ${video.level || ""}).`
      : "Học viên đang ở thư viện video Shadowing & Nghe-chính tả."];
    if (video) {
      const words = (video.keyVocab || []).slice(0, 6)
        .map((w) => (typeof w === "string" ? w : [w.hanzi || w.zh, w.pinyin, w.vi].filter(Boolean).join(" "))).filter(Boolean);
      if (words.length) lines.push(`Từ trọng điểm: ${words.join("; ")}`);
    }
    chips = ["Giải thích từ và cụm hay trong video này", "Cách luyện shadowing cho tự nhiên như người bản xứ", "Ngắt nhịp giúp mình 1 câu dài trong video"];
  } else if (view === "exams") {
    const inRoom = typeof examState !== "undefined" && examState.subView === "exam";
    const exMeta = inRoom ? getExamMetaById(examState.activeExamId) : null;
    const level = exMeta ? exMeta.level : "";
    label = level ? `Luyện đề ${level}` : "Luyện đề";
    lines = [`Học viên đang ở mục Luyện đề thi HSK${level ? ` (đề ${level})` : ""}.`];
    if (inRoom && !examState.submitted) {
      lines.push("Bài thi CHƯA nộp: không đưa đáp án, chỉ gợi ý cách làm và nhắc học viên tự làm.");
      chips = ["Mẹo chia thời gian làm đề không bị thiếu giờ", "Chiến thuật bắt từ khóa phần Nghe", "Mẹo đọc nhanh không bị bẫy phần Đọc hiểu"];
    } else if (inRoom) {
      chips = ["Cách phân tích câu sai để lần sau không lặp lại", "Chiến thuật bắt từ khóa phần Nghe", "Mẹo đọc nhanh không bị bẫy phần Đọc hiểu"];
    } else {
      chips = ["Lộ trình luyện đề HSK thế nào cho lên điểm nhanh?", "Cấu trúc đề HSK 3.0 khác gì trước đây?", "Mẹo làm phần Nghe cho người mới thi"];
    }
  }

  const promptContext = lines.join("\n").slice(0, AI_MAX_CONTEXT_LEN);
  return { label, chips, promptContext, sig: `${label}|${chips.join("|")}` };
}

/* ===== Định dạng câu trả lời (chống XSS) & đọc tiếng Trung ===== */

// Thoát HTML TRƯỚC TIÊN trên toàn bộ chuỗi, sau đó mới thêm thẻ của mình.
function formatAiReplyHtml(rawText) {
  const safe = escapeHtml(String(rawText || "").replace(/\r\n?/g, "\n"));
  const inline = (s) => s
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/[一-鿿]+/g, '<span class="tdh-ai-zh">$&</span>');
  const out = [];
  safe.split(/\n{2,}/).forEach((block) => {
    let para = [];
    let items = [];
    const flushPara = () => { if (para.length) out.push(`<p>${para.join("<br>")}</p>`); para = []; };
    const flushList = () => { if (items.length) out.push(`<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`); items = []; };
    block.split("\n").forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) return;
      const bullet = /^[-*•]\s+(.*)$/.exec(line);
      if (bullet) {
        flushPara();
        items.push(inline(bullet[1]));
        return;
      }
      flushList();
      const heading = /^#{1,6}\s+(.*)$/.exec(line);
      para.push(heading ? `<strong>${inline(heading[1])}</strong>` : inline(line));
    });
    flushPara();
    flushList();
  });
  return out.join("");
}

// Lấy phần chữ Hán (kèm dấu câu tiếng Trung) để đọc, bỏ Pinyin và tiếng Việt.
function extractAiChineseText(rawText) {
  const found = String(rawText || "").match(/[一-鿿][一-鿿，。！？、；：…]*/g) || [];
  let out = "";
  const seen = new Set();
  for (const piece of found) {
    const clean = piece.replace(/[，。！？、；：…]+$/, "");
    if (!clean || seen.has(clean)) continue;
    if (out && out.length + clean.length + 1 > AI_MAX_SPEAK_LEN) break;
    seen.add(clean);
    out += (out ? "。" : "") + clean.slice(0, AI_MAX_SPEAK_LEN);
  }
  return out;
}

// Không gọi speak() của core.js vì speak() ghi state (touchStudyDay).
function speakAiTutorText(text) {
  if (!("speechSynthesis" in window) || !text) return false;
  try {
    stopDialoguePlayback(true);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = state.speechRate || 1.0;
    const v = pickZhVoice();
    if (v) u.voice = v;
    u.onend = u.onerror = () => { aiTutorState.speaking = false; };
    aiTutorState.speaking = true;
    window.speechSynthesis.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}

// Chỉ tắt tiếng do chính hộp chat phát, không cắt ngang bài khóa đang đọc.
function stopAiTutorSpeech() {
  if (!aiTutorState.speaking) return;
  aiTutorState.speaking = false;
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch (e) {}
}

/* ===== Vẽ giao diện ===== */

function buildAiFabHtml() {
  return `
    <div class="tdh-ai-fab-wrap">
      <button type="button" class="tdh-ai-fab" data-ai-open aria-label="Hỏi AI Thầy Alex">
        <img class="tdh-ai-fab-ava" src="${AI_AVATAR_SRC}" alt="" />
        <span class="tdh-ai-fab-text"><strong>Hỏi AI</strong><span>Thầy Alex</span></span>
        <span class="tdh-ai-fab-badge" aria-hidden="true">AI</span>
      </button>
      <button type="button" class="tdh-ai-fab-hide" data-ai-dock title="Thu gọn sát mép" aria-label="Thu gọn nút AI">×</button>
    </div>`;
}

function buildAiDockHtml() {
  return `
    <button type="button" class="tdh-ai-dock-tab" data-ai-open title="Mở Thầy Alex AI" aria-label="Mở Thầy Alex AI">
      <span class="tdh-ai-dock-dot" aria-hidden="true"></span>
      <span class="tdh-ai-dock-label">AI</span>
    </button>`;
}

// Khung hộp chat chỉ dựng 1 lần mỗi lần mở; updateAiTutorPanel() chỉ thay từng phần nên con trỏ trong ô nhập không bị mất.
function buildAiPanelHtml() {
  return `
    <div class="tdh-ai-backdrop" data-ai-backdrop></div>
    <div class="tdh-ai-panel" role="dialog" aria-label="Thầy Alex AI">
      <div class="tdh-ai-head">
        <div class="tdh-ai-head-left">
          <img class="tdh-ai-ava" src="${AI_AVATAR_SRC}" alt="" />
          <div class="tdh-ai-head-meta">
            <div class="tdh-ai-title"><span class="tdh-ai-title-dot" id="aiTutorDot"></span><span>Thầy Alex AI</span></div>
            <span class="tdh-ai-ctx-pill" id="aiTutorCtxPill"></span>
          </div>
        </div>
        <div class="tdh-ai-head-actions">
          <span class="tdh-ai-quota" id="aiTutorQuota" title="Số câu còn lại hôm nay"></span>
          <button type="button" class="tdh-ai-hbtn" id="aiTutorNewBtn" data-ai-new title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới">${ico("refresh")}</button>
          <button type="button" class="tdh-ai-hbtn" data-ai-close title="Đóng" aria-label="Đóng hộp chat">${ico("x")}</button>
        </div>
      </div>
      <div class="tdh-ai-body" id="aiTutorBody"></div>
      <div class="tdh-ai-chips" id="aiTutorChips"></div>
      <div class="tdh-ai-foot" id="aiTutorFoot">
        <div class="tdh-ai-input-wrap">
          <textarea class="tdh-ai-input" id="aiTutorInput" rows="1" maxlength="${AI_MAX_QUESTION_LEN}" aria-label="Câu hỏi cho Thầy Alex"></textarea>
          <button type="button" class="tdh-ai-send" id="aiTutorSendBtn" data-ai-send aria-label="Gửi">${ico("arrowRight")}</button>
        </div>
        <div class="tdh-ai-foot-meta">
          <span class="tdh-ai-char-cnt" id="aiTutorCharCnt"></span>
          <button type="button" class="tdh-ai-foot-link" id="aiTutorHideLink" data-ai-hide>Ẩn hẳn nút nổi</button>
        </div>
      </div>
    </div>`;
}

function buildAiNoticeHtml() {
  const n = aiTutorState.notice;
  if (!n) return "";
  let btn = "";
  if (n.login) btn = `<button type="button" class="tdh-ai-retry-btn" data-ai-login>Tài khoản</button>`;
  else if (n.retryText) btn = `<button type="button" class="tdh-ai-retry-btn" data-ai-retry>Thử lại</button>`;
  const cls = n.type === "warn" ? "is-warn" : n.type === "offline" ? "is-offline" : "is-err";
  return `<div class="tdh-ai-notice ${cls}" role="status"><span>${escapeHtml(n.text)}</span>${btn}</div>`;
}

function buildAiGateHtml() {
  return `
    <div class="tdh-ai-gate">
      <img class="tdh-ai-gate-ava" src="${AI_AVATAR_SRC}" alt="" />
      <h4>Học cùng Thầy Alex AI</h4>
      <p>Đăng nhập miễn phí để hỏi đáp <strong>${Number(aiTutorState.quota.limit)} câu mỗi ngày</strong>, bám sát giáo trình HSK 3.0.</p>
      <ul class="tdh-ai-gate-list">
        <li><b>✓</b><span>Giải đáp từ vựng &amp; ngữ pháp đúng bài học</span></li>
        <li><b>✓</b><span>Sửa câu tự đặt, nghe đọc mẫu chuẩn bản xứ</span></li>
        <li><b>✓</b><span>Phân biệt từ dễ nhầm &amp; mẹo nhớ nhanh</span></li>
      </ul>
      <button type="button" class="tdh-ai-primary-btn" data-ai-login>Đăng nhập để hỏi Thầy Alex →</button>
      <button type="button" class="tdh-ai-ghost-link" data-ai-to-dock>Thu gọn nút sang mép phải</button>
    </div>`;
}

function buildAiMessagesHtml() {
  const welcome = `<div class="tdh-ai-msg is-bot"><div class="tdh-ai-bubble"><p>Chào bạn, thầy là Alex đây! Đang vướng từ mới, ngữ pháp, phát âm hay muốn nhờ thầy sửa câu tiếng Trung tự đặt, bạn cứ nhắn ngay bên dưới nhé.</p></div></div>`;
  const rows = aiTutorState.messages.map((m) => {
    if (m.role === "user") {
      return `<div class="tdh-ai-msg is-user" data-ai-msg="${m.id}"><div class="tdh-ai-bubble">${escapeHtml(m.text).replace(/\n/g, "<br>")}</div></div>`;
    }
    const zh = extractAiChineseText(m.text);
    const speakBtn = zh ? `<button type="button" class="tdh-ai-speak-btn" data-ai-speak="${escapeHtml(zh)}">${ico("volume")} Nghe tiếng Trung</button>` : "";
    const meta = m.model ? `<span class="tdh-ai-msg-meta">${escapeHtml(m.model)}${m.fallbackUsed ? " · dự phòng" : ""}</span>` : "";
    return `<div class="tdh-ai-msg is-bot" data-ai-msg="${m.id}"><div class="tdh-ai-bubble">${formatAiReplyHtml(m.text)}</div><div class="tdh-ai-msg-actions">${speakBtn}${meta}</div></div>`;
  }).join("");
  const typing = aiTutorState.busy
    ? `<div class="tdh-ai-msg is-bot"><div class="tdh-ai-bubble"><div class="tdh-ai-typing" aria-label="Đang suy nghĩ"><i></i><i></i><i></i></div></div></div>`
    : "";
  return `<div class="tdh-ai-msgs" role="log" aria-live="polite">${welcome}${rows}${typing}</div>`;
}

function updateAiContextText(ctx) {
  const pill = document.getElementById("aiTutorCtxPill");
  if (pill) {
    pill.textContent = ctx.label;
    pill.title = ctx.label;
  }
  const dot = document.getElementById("aiTutorDot");
  if (dot) dot.classList.toggle("is-offline", isAiOffline());
}

function updateAiChips(ctx) {
  const host = document.getElementById("aiTutorChips");
  if (!host) return;
  const loggedIn = !!getAiUserId();
  host.hidden = !loggedIn;
  // .tdh-ai-chips đặt display:flex nên thuộc tính hidden một mình không đủ.
  host.style.display = loggedIn ? "" : "none";
  const disabled = aiTutorState.busy || aiTutorState.quota.remaining === 0;
  const html = loggedIn
    ? ctx.chips.map((c) => `<button type="button" class="tdh-ai-chip" data-ai-chip="${escapeHtml(c)}"${disabled ? " disabled" : ""}>${escapeHtml(c)}</button>`).join("")
    : "";
  host.innerHTML = html;
  aiTutorState.ctxSig = ctx.sig;
}

function updateAiComposer() {
  const input = document.getElementById("aiTutorInput");
  if (!input) return;
  const empty = aiTutorState.quota.remaining === 0;
  if (input.value !== aiTutorState.draft) input.value = aiTutorState.draft;
  input.disabled = empty;
  input.placeholder = empty ? "Đã hết lượt hỏi hôm nay..." : "Nhắn câu hỏi hoặc gửi câu cần sửa...";
  const send = document.getElementById("aiTutorSendBtn");
  if (send) send.disabled = empty || aiTutorState.busy || !aiTutorState.draft.trim();
  const cnt = document.getElementById("aiTutorCharCnt");
  if (cnt) cnt.textContent = empty ? "Làm mới lúc 00:00 giờ VN" : `${aiTutorState.draft.length}/${AI_MAX_QUESTION_LEN} · Enter để gửi`;
}

// scrollToLatest: vừa có tin nhắn/thông báo mới → cuộn tới; không thì giữ nguyên chỗ đang đọc.
function updateAiTutorPanel(scrollToLatest) {
  const body = document.getElementById("aiTutorBody");
  if (!aiTutorState.open || !body) return;
  const loggedIn = !!getAiUserId();
  const q = aiTutorState.quota;
  const ctx = getAiPageContext();
  updateAiContextText(ctx);

  const chip = document.getElementById("aiTutorQuota");
  if (chip) {
    const known = loggedIn && q.remaining !== null;
    chip.textContent = known ? `${q.remaining}/${q.limit}` : `${q.limit}/ngày`;
    chip.classList.toggle("is-empty", known && q.remaining === 0);
    chip.classList.toggle("is-low", known && q.remaining > 0 && q.remaining <= 3);
  }
  const newBtn = document.getElementById("aiTutorNewBtn");
  if (newBtn) newBtn.style.display = loggedIn ? "" : "none";

  const scrollWas = body.scrollTop;
  body.innerHTML = (loggedIn ? buildAiMessagesHtml() : buildAiGateHtml()) + buildAiNoticeHtml();
  if (!scrollToLatest) {
    body.scrollTop = scrollWas;
  } else {
    const last = aiTutorState.messages[aiTutorState.messages.length - 1];
    const lastEl = last && last.role === "bot" && !aiTutorState.notice ? body.querySelector(`[data-ai-msg="${last.id}"]`) : null;
    // Câu trả lời dài: dừng ở đầu câu trả lời để đọc từ trên xuống.
    if (lastEl) body.scrollTop += lastEl.getBoundingClientRect().top - body.getBoundingClientRect().top - 10;
    else body.scrollTop = body.scrollHeight;
  }

  updateAiChips(ctx);
  const foot = document.getElementById("aiTutorFoot");
  if (foot) foot.style.display = loggedIn ? "" : "none";
  const hideLink = document.getElementById("aiTutorHideLink");
  if (hideLink) hideLink.style.display = aiTutorState.mode === "hidden" ? "none" : "";
  updateAiComposer();
}

function renderAiTutorHost() {
  const host = document.getElementById("aiTutorHost");
  if (!host) return;
  if (aiTutorState.open) {
    host.className = "tdh-ai-host is-open";
    if (!document.getElementById("aiTutorBody")) host.innerHTML = buildAiPanelHtml();
    updateAiTutorPanel(true);
    return;
  }
  host.className = `tdh-ai-host is-${aiTutorState.mode}`;
  host.innerHTML = aiTutorState.mode === "fab" ? buildAiFabHtml() : aiTutorState.mode === "docked" ? buildAiDockHtml() : "";
}

function openAiTutorPanel() {
  closeMobileDrawer();
  aiTutorState.open = true;
  dropStaleAiQuota();
  renderAiTutorHost();
  const input = document.getElementById("aiTutorInput");
  if (input && getAiUserId() && !input.disabled) input.focus({ preventScroll: true });
  refreshAiQuota();
}

function closeAiTutorPanel() {
  if (!aiTutorState.open) return;
  const host = document.getElementById("aiTutorHost");
  const hadFocus = !!(host && host.contains(document.activeElement));
  aiTutorState.open = false;
  stopAiTutorSpeech();
  renderAiTutorHost();
  if (hadFocus) host.querySelector("[data-ai-open]")?.focus({ preventScroll: true });
}

// Gọi ở cuối renderAll() (js/core.js) và sau các cú bấm khi hộp chat đang mở (đổi tab, mở video, mở đề).
// Đang mở thì chỉ cập nhật chữ ngữ cảnh/trạng thái mạng/câu gợi ý, không đụng ô nhập.
function syncAiContextUi() {
  const host = document.getElementById("aiTutorHost");
  if (!host) return;
  if (!aiTutorState.open) {
    if (aiTutorState.mode !== "hidden" && !host.firstElementChild) renderAiTutorHost();
    return;
  }
  if (dropStaleAiQuota()) {
    updateAiTutorPanel();
    refreshAiQuota();
    return;
  }
  const ctx = getAiPageContext();
  updateAiContextText(ctx);
  if (ctx.sig !== aiTutorState.ctxSig) updateAiChips(ctx);
}

// Gọi từ listener online/offline trong main.js.
function syncAiNetworkStatus() {
  const n = aiTutorState.notice;
  const changed = !!(n && n.type === "offline");
  if (changed) {
    n.text = isAiOffline()
      ? "Đang mất kết nối mạng — các bài học vẫn dùng bình thường, riêng Trợ lý AI cần Internet."
      : "Đã có mạng lại. Bấm Thử lại để gửi câu hỏi.";
  }
  if (!aiTutorState.open) return;
  if (changed) updateAiTutorPanel();
  else updateAiContextText(getAiPageContext());
  if (!isAiOffline()) refreshAiQuota();
}

// Chạy trong initHoanguApp() sau initCloud() (cần authSession).
function initAiTutor() {
  aiTutorState.mode = loadAiUiMode();
  const host = document.getElementById("aiTutorHost");
  if (!host) return;
  host.addEventListener("input", (e) => {
    if (!e.target || e.target.id !== "aiTutorInput") return;
    aiTutorState.draft = e.target.value;
    updateAiComposer();
  });
  // Đổi tab / mở video / mở đề không đi qua renderAll(): cập nhật ngữ cảnh ngay sau cú bấm.
  document.addEventListener("click", () => {
    if (aiTutorState.open) setTimeout(syncAiContextUi, 0);
  });
  renderAiTutorHost();
}

/* ===== Xử lý click & phím (gọi từ listener trong main.js) ===== */

function openAiLoginModal() {
  document.getElementById("btnOpenAuth")?.click();
}

// Click: mọi nút trong #aiTutorHost.
// Gọi từ listener click trong initMain() (js/main.js) ngay sau handleWordPeekClick; trả về true khi đã xử lý xong (listener dừng).
function handleAiTutorClick(e) {
  if (!e.target.closest("#aiTutorHost")) return false;
  if (e.target.closest("[data-ai-open]")) {
    openAiTutorPanel();
    return true;
  }
  if (e.target.closest("[data-ai-dock]")) {
    setAiFabMode("docked");
    return true;
  }
  if (e.target.closest("[data-ai-close]") || e.target.closest("[data-ai-backdrop]")) {
    closeAiTutorPanel();
    return true;
  }
  if (e.target.closest("[data-ai-to-dock]")) {
    aiTutorState.open = false;
    setAiFabMode("docked");
    return true;
  }
  if (e.target.closest("[data-ai-hide]")) {
    aiTutorState.open = false;
    stopAiTutorSpeech();
    setAiFabMode("hidden");
    return true;
  }
  if (e.target.closest("[data-ai-new]")) {
    resetAiConversation();
    return true;
  }
  if (e.target.closest("[data-ai-login]")) {
    openAiLoginModal();
    return true;
  }
  if (e.target.closest("[data-ai-send]")) {
    submitAiTutorQuestion(aiTutorState.draft);
    document.getElementById("aiTutorInput")?.focus({ preventScroll: true });
    return true;
  }
  const chipBtn = e.target.closest("[data-ai-chip]");
  if (chipBtn) {
    submitAiTutorQuestion(chipBtn.dataset.aiChip);
    return true;
  }
  if (e.target.closest("[data-ai-retry]")) {
    const text = aiTutorState.notice && aiTutorState.notice.retryText;
    if (text) submitAiTutorQuestion(text);
    return true;
  }
  const speakBtn = e.target.closest("[data-ai-speak]");
  if (speakBtn) {
    speakAiTutorText(speakBtn.dataset.aiSpeak);
    return true;
  }
  return true; // bấm chỗ trống trong hộp chat: không để các khối click phía sau xử lý
}

// Phím khi con trỏ đang ở trong hộp chat: Enter gửi, và chặn phím tắt của bài học/Shadowing (Space, 1–4, mũi tên…).
// Escape và Ctrl+K vẫn đi tiếp tới nhánh chung của main.js.
function handleAiTutorKeydown(e) {
  if (!e.target || !e.target.closest || !e.target.closest("#aiTutorHost")) return false;
  // Đang ghép chữ bằng bộ gõ (Pinyin, Telex…): Enter để chọn chữ, Escape để huỷ chữ đang ghép — không gửi, không đóng.
  if (e.isComposing || e.keyCode === 229) return true;
  if (e.key === "Escape") return false;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") return false;
  if (e.key === "Enter" && !e.shiftKey && e.target.id === "aiTutorInput") {
    e.preventDefault();
    submitAiTutorQuestion(aiTutorState.draft);
  }
  return true;
}
