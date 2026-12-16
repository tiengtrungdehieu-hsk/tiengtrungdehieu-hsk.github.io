/* ===== js/lessonquiz.js — "Đề nhỏ 10 câu" cuối tab Bài tập (phiếu 034, Claude 06/12/2026) =====
   - Dữ liệu: data/quiz/<bookId>.js → window.TDH_LESSON_QUIZ[bookId][số bài nội bộ] = [10 câu]. Nạp lười bằng loadDataScriptOnce.
     Chỉ sách có trong LQ_BOOK_FILES mới được nạp (thêm 1 dòng khi tạo tệp sách mới, tránh nạp tệp không tồn tại).
   - 4 dạng câu: mcq (chọn đáp án), fill (chọn từ điền chỗ trống), tf (đúng/sai), order (bấm mảnh xếp câu). Định dạng: tasks/034-de-luyen-tung-bai.md.
   - Câu sai/đúng ghi vào Sổ lỗi sai qua recordWorkbookCheck("quiz", chỉ số, ok) (js/mistakes.js, loại "quiz"); Hộp Ôn trộn lại được.
   - XP chỉ qua addXp(): +10 khi làm xong cả đề, đúng ≥ 7 câu, mỗi bài 1 lần/ngày. Đếm ở localStorage["tdh_lessonquiz_v1"] (không vào state).
   Dùng tên của: core.js (loadDataScriptOnce, getLocalDateKey, addXp, escapeHtml, getCurrentBook, getCurrentLesson),
   home.js (renderRubyHanzi), mistakes.js (recordWorkbookCheck), workbook.js gọi renderLessonQuizBlock. Click: handleLessonQuizClick. */
const LQ_STORE_KEY = "tdh_lessonquiz_v1";
const LQ_BOOK_FILES = { hsk1: "data/quiz/hsk1.js", hsk2: "data/quiz/hsk2.js", hsk3: "data/quiz/hsk3.js", hsk4a: "data/quiz/hsk4a.js", hsk4b: "data/quiz/hsk4b.js" };
const LQ_XP = 10;
const LQ_PASS = 7;
const LQ_TYPE_LABELS = { mcq: "Chọn đáp án", fill: "Điền từ", tf: "Đúng hay sai", order: "Sắp xếp câu" };

let lq = null; // gán trong initLessonQuiz()

function lqFreshState(key) {
  return { key: key || "", answers: {}, orderPick: {}, xpGain: 0, finishedNow: false };
}

function lqQuizDataReady(bookId) {
  return !!(window.TDH_LESSON_QUIZ && window.TDH_LESSON_QUIZ[bookId]);
}

function lqEnsureQuizData(bookId) {
  if (lqQuizDataReady(bookId)) return Promise.resolve(true);
  const src = LQ_BOOK_FILES[bookId];
  if (!src) return Promise.resolve(false);
  return loadDataScriptOnce(src).then(() => lqQuizDataReady(bookId));
}

function lqGetItems(bookId, lessonNum) {
  const book = window.TDH_LESSON_QUIZ && window.TDH_LESSON_QUIZ[bookId];
  const arr = book && book[lessonNum];
  return Array.isArray(arr) ? arr : [];
}

function lqGetItem(bookId, lessonNum, idx) {
  return lqGetItems(bookId, lessonNum)[idx] || null;
}

function lqLoadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(LQ_STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return { xpDay: String(raw.xpDay || ""), xpKeys: Array.isArray(raw.xpKeys) ? raw.xpKeys.map(String) : [], best: raw.best && typeof raw.best === "object" ? raw.best : {} };
    }
  } catch (err) { /* dữ liệu hỏng thì bắt đầu lại */ }
  return { xpDay: "", xpKeys: [], best: {} };
}

function lqSaveStore(st) {
  try { localStorage.setItem(LQ_STORE_KEY, JSON.stringify(st)); } catch (err) { /* hết chỗ thì bỏ qua */ }
}

// Thứ tự mảnh xáo cố định theo khóa (vẽ lại không đổi chỗ), luôn khác thứ tự đúng khi có ≥ 2 mảnh.
function lqShuffledParts(key, idx, n) {
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = 0;
  const str = `${key}#${idx}`;
  for (let i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) >>> 0;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    const t = order[i]; order[i] = order[j]; order[j] = t;
  }
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift());
  return order;
}

function lqZhHtml(zh, py) {
  const ruby = py ? renderRubyHanzi(String(zh || ""), String(py || "")) : "";
  return ruby || `<span class="zh">${escapeHtml(zh || "")}</span>`;
}

function lqQuestionHtml(key, it, idx) {
  const a = lq.answers[idx];
  const t = LQ_TYPE_LABELS[it.t] ? it.t : "mcq";
  const head = `<div class="tdh-lq-qhead"><span class="tdh-lq-num">${idx + 1}</span><span class="tdh-lq-type">${LQ_TYPE_LABELS[t]}</span></div>`;
  let body = "";
  if (t === "mcq") {
    body += it.q ? `<p class="tdh-lq-ask">${escapeHtml(it.q)}</p>` : "";
    body += it.zh ? `<div class="tdh-lq-zh">${lqZhHtml(it.zh, it.py)}</div>` : "";
  } else if (t === "fill") {
    const shown = a ? lqZhHtml(it.zh, it.py) : `<span class="zh">${escapeHtml(String(it.zh || "")).replace(escapeHtml(String(it.blank || "")), '<span class="tdh-lq-blank">＿＿</span>')}</span>`;
    body += `<div class="tdh-lq-zh">${shown}</div>`;
  } else if (t === "tf") {
    body += `<div class="tdh-lq-zh">${lqZhHtml(it.zh, it.py)}</div>`;
    body += `<p class="tdh-lq-ask">Nhận định: ${escapeHtml(it.vi || "")}</p>`;
  } else if (t === "order") {
    body += `<p class="tdh-lq-ask">${escapeHtml(it.vi || "")}</p>`;
    if (a) {
      body += `<div class="tdh-lq-zh">${lqZhHtml(it.zh, it.py)}</div>`;
    } else {
      const parts = Array.isArray(it.parts) ? it.parts : [];
      const picked = lq.orderPick[idx] || [];
      const line = picked.map((pi) => `<span class="tdh-lq-tile is-placed zh">${escapeHtml(parts[pi])}</span>`).join("");
      body += `<div class="tdh-lq-line">${line || '<span class="tdh-lq-line-ph">Bấm các mảnh bên dưới theo đúng thứ tự</span>'}${picked.length ? `<button type="button" class="tdh-mini-link" data-lq-undo="${idx}">Xóa mảnh cuối</button>` : ""}</div>`;
      body += `<div class="tdh-lq-tiles">${lqShuffledParts(key, idx, parts.length).filter((pi) => picked.indexOf(pi) < 0)
        .map((pi) => `<button type="button" class="tdh-lq-tile zh" data-lq-part="${idx}:${pi}">${escapeHtml(parts[pi])}</button>`).join("")}</div>`;
    }
  }
  if (t === "mcq" || t === "fill") {
    const opts = Array.isArray(it.opts) ? it.opts : [];
    body += `<div class="tdh-lq-opts">${opts.map((o, oi) => {
      let cls = "tdh-lq-opt";
      if (a) cls += oi === it.ans ? " is-right" : (oi === a.pick ? " is-wrong" : " is-dim");
      const zhCls = /[一-鿿]/.test(String(o)) ? " zh" : "";
      return `<button type="button" class="${cls}${zhCls}" data-lq-opt="${idx}:${oi}" ${a ? "disabled" : ""}><b>${"ABCD"[oi]}</b> ${escapeHtml(o)}</button>`;
    }).join("")}</div>`;
  } else if (t === "tf") {
    body += `<div class="tdh-lq-opts tdh-lq-opts-tf">${[1, 0].map((v) => {
      let cls = "tdh-lq-opt";
      if (a) cls += (v === 1) === Boolean(it.ans) ? " is-right" : (a.pick === v ? " is-wrong" : " is-dim");
      return `<button type="button" class="${cls}" data-lq-tf="${idx}:${v}" ${a ? "disabled" : ""}>${v ? "Đúng" : "Sai"}</button>`;
    }).join("")}</div>`;
  }
  if (a) {
    const right = t === "mcq" || t === "fill" ? `Đáp án: <b>${escapeHtml((it.opts || [])[it.ans])}</b>` : t === "tf" ? `Đáp án: <b>${it.ans ? "Đúng" : "Sai"}</b>` : `Câu đúng: <b class="zh">${escapeHtml(it.zh)}</b>`;
    const vi = (t === "fill" || t === "order" || t === "tf") && it.vi && t !== "tf" ? `<div class="tdh-lq-vi">${escapeHtml(it.vi)}</div>` : "";
    body += `<div class="feedback-box ${a.ok ? "ok" : "bad"} tdh-lq-fb"><span class="fb-status">${a.ok ? "Chính xác!" : "Chưa đúng."}</span> ${right}${vi}<div class="tdh-lq-why">💡 ${escapeHtml(it.why || "")}</div></div>`;
  }
  return `<div class="tdh-lq-q${a ? (a.ok ? " is-ok" : " is-bad") : ""}">${head}${body}</div>`;
}

function lqBodyHtml(bookId, lessonNum) {
  const key = `${bookId}-${lessonNum}`;
  if (!LQ_BOOK_FILES[bookId]) return `<p class="tdh-lq-empty">Quyển này chưa có đề nhỏ. Sẽ được bổ sung dần.</p>`;
  if (!lqQuizDataReady(bookId)) return `<p class="tdh-lq-empty">Đang tải đề…</p>`;
  const items = lqGetItems(bookId, lessonNum);
  if (!items.length) return `<p class="tdh-lq-empty">Bài này chưa có đề nhỏ. Sẽ được bổ sung dần.</p>`;
  if (!lq || lq.key !== key) lq = lqFreshState(key);
  const done = Object.keys(lq.answers).length;
  const okN = Object.values(lq.answers).filter((x) => x.ok).length;
  const best = Number(lqLoadStore().best[key]) || 0;
  const finished = done >= items.length;
  const top = `<div class="tdh-lq-top"><span>Đã làm <b>${done}/${items.length}</b> câu${done ? ` · đúng <b>${okN}</b>` : ""}</span>${best ? `<span>Cao nhất: <b>${best}/${items.length}</b></span>` : ""}<button type="button" class="tdh-mini-link" data-lq-reset>Làm lại</button></div>`;
  let result = "";
  if (finished) {
    const pass = okN >= LQ_PASS;
    result = `<div class="tdh-lq-result ${pass ? "is-pass" : ""}"><strong>${okN}/${items.length} câu đúng</strong><span>${pass ? "Đạt! Bạn đã nắm chắc bài này." : `Cần đúng ít nhất ${LQ_PASS} câu. Xem lại phần giải thích rồi bấm Làm lại.`}${lq.xpGain ? ` · +${lq.xpGain} XP` : ""}</span>${okN < items.length ? "<span>Câu sai đã vào Sổ lỗi sai để ôn lại.</span>" : ""}</div>`;
  }
  return top + items.map((it, i) => lqQuestionHtml(key, it, i)).join("") + result;
}

// Gọi từ renderWorkbookTab (js/workbook.js): trả HTML cho thân mục "Đề nhỏ 10 câu"; dữ liệu chưa có thì nạp rồi vẽ lại.
function renderLessonQuizBlock(bookId, lessonNum) {
  if (LQ_BOOK_FILES[bookId] && !lqQuizDataReady(bookId)) {
    lqEnsureQuizData(bookId).then(() => lqRefresh());
  }
  return `<div id="tdhLessonQuizHost" data-lq-book="${escapeHtml(bookId)}" data-lq-lesson="${Number(lessonNum) || 0}">${lqBodyHtml(bookId, lessonNum)}</div>`;
}

function lqRefresh() {
  const host = document.getElementById("tdhLessonQuizHost");
  if (!host) return;
  host.innerHTML = lqBodyHtml(host.getAttribute("data-lq-book") || "", Number(host.getAttribute("data-lq-lesson")) || 0);
}

function lqCurrent() {
  const host = document.getElementById("tdhLessonQuizHost");
  if (!host) return null;
  const bookId = host.getAttribute("data-lq-book") || "";
  const lessonNum = Number(host.getAttribute("data-lq-lesson")) || 0;
  return { bookId, lessonNum, items: lqGetItems(bookId, lessonNum), key: `${bookId}-${lessonNum}` };
}

function lqAnswer(cur, idx, pick, ok) {
  if (lq.answers[idx]) return;
  lq.answers[idx] = { pick, ok };
  if (typeof recordWorkbookCheck === "function") recordWorkbookCheck("quiz", idx, ok);
  if (Object.keys(lq.answers).length >= cur.items.length) lqFinish(cur);
}

function lqFinish(cur) {
  const okN = Object.values(lq.answers).filter((x) => x.ok).length;
  const st = lqLoadStore();
  const today = getLocalDateKey();
  if (st.xpDay !== today) { st.xpDay = today; st.xpKeys = []; }
  if (okN > (Number(st.best[cur.key]) || 0)) st.best[cur.key] = okN;
  if (okN >= LQ_PASS && st.xpKeys.indexOf(cur.key) < 0) {
    st.xpKeys.push(cur.key);
    lq.xpGain = LQ_XP;
    addXp(LQ_XP);
  }
  lqSaveStore(st);
}

function handleLessonQuizClick(e) {
  const t = e.target;
  if (!t || !t.closest || !t.closest("#tdhLessonQuizHost")) return false;
  const cur = lqCurrent();
  if (!cur || !cur.items.length || !lq || lq.key !== cur.key) return false;
  const opt = t.closest("[data-lq-opt]");
  if (opt) {
    const [i, oi] = opt.getAttribute("data-lq-opt").split(":").map(Number);
    const it = cur.items[i];
    if (it) lqAnswer(cur, i, oi, oi === it.ans);
    lqRefresh();
    return true;
  }
  const tf = t.closest("[data-lq-tf]");
  if (tf) {
    const [i, v] = tf.getAttribute("data-lq-tf").split(":").map(Number);
    const it = cur.items[i];
    if (it) lqAnswer(cur, i, v, (v === 1) === Boolean(it.ans));
    lqRefresh();
    return true;
  }
  const part = t.closest("[data-lq-part]");
  if (part) {
    const [i, pi] = part.getAttribute("data-lq-part").split(":").map(Number);
    const it = cur.items[i];
    if (!it || lq.answers[i]) return true;
    const picked = (lq.orderPick[i] = lq.orderPick[i] || []);
    if (picked.indexOf(pi) < 0) picked.push(pi);
    const parts = Array.isArray(it.parts) ? it.parts : [];
    if (picked.length >= parts.length) {
      const built = picked.map((x) => parts[x]).join("");
      lqAnswer(cur, i, picked.slice(), normalizeZh(built) === normalizeZh(it.zh));
    }
    lqRefresh();
    return true;
  }
  const undo = t.closest("[data-lq-undo]");
  if (undo) {
    const i = Number(undo.getAttribute("data-lq-undo"));
    if (lq.orderPick[i]) lq.orderPick[i].pop();
    lqRefresh();
    return true;
  }
  if (t.closest("[data-lq-reset]")) {
    lq = lqFreshState(cur.key);
    lqRefresh();
    return true;
  }
  return false;
}

function initLessonQuiz() {
  lq = lqFreshState("");
}
