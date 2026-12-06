// Tiếng Trung Dễ Hiểu · js/cloud.js — Tài khoản Supabase: đăng nhập, đồng bộ tiến độ lên cloud (authSession, pullAndMergeCloudProgress…), Góp ý (feedback). Cuối tệp: xử lý click của mảng này (handleFeedbackClick, handleAuthClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: escapeHtml, state, ico, touchStudyDay, saveState, renderAll, getDefaultState, ensureSyncLedger,
//     sumSyncLedger, recordSyncChanges, refreshSyncShadow, SYNC_CLOCK_SETS … (+4)
//   - tools.js: renderNotebook (vẽ lại Sổ tay nếu đang mở sau khi gộp), resetDailyReviewSession (bỏ phiên Hộp Ôn dở khi đổi tài khoản)
//   - ui.js: I18N, closeMobileDrawer
//   - shadowing.js: getActiveShadowingVideo, shadowingState
//   - exams.js: MAX_EXAM_HISTORY_PER_EXAM
//   - ai.js: handleAiAuthChanged (phiếu 015: xoá hội thoại AI khi đổi người dùng)
"use strict";

/* Supabase Account Auth & Cloud Progress Sync */
const SUPABASE_URL = "https://vndtcgglkemxfhdinnzj.supabase.co";
const SUPABASE_KEY = "sb_publishable_SLi36YrVs1ApGwyidVPiCg_is875MMt";
const AUTH_STORE_KEY = "hoangu_auth_v1";

const authUiState = {
  mode: "login", // "login" | "signup"
  busy: false,
  msg: null, // { type: "ok" | "bad" | "info", text }
  lastSyncAt: "",
  syncStatus: "", // "" | "syncing" | "ok" | "error" | "offline"
  pending: false, // còn thay đổi chưa gửi lên cloud
};
let authSession; // gán trong initCloud() (chạy lúc DOMContentLoaded)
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
  // Đổi người dùng (đăng nhập, đăng xuất, đổi tài khoản) → tăng số hiệu phiên để lượt đồng bộ cũ còn đang chờ mạng
  // biết mình đã hết hiệu lực (xem cloudSyncOnce). Làm mới token của cùng người dùng thì giữ nguyên số hiệu.
  const prevUid = authSession && authSession.user ? authSession.user.id : "";
  const nextUid = sess && sess.user ? sess.user.id : "";
  if (prevUid !== nextUid) _cloudAuthGen += 1;
  authSession = sess;
  try {
    if (sess) localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(sess));
    else localStorage.removeItem(AUTH_STORE_KEY);
  } catch (e) {}
  if (prevUid !== nextUid && typeof handleAiAuthChanged === "function") handleAiAuthChanged(nextUid);
}

function clearAuthSession() {
  saveAuthSession(null);
  _cloudAuthGen += 1;
  // Bỏ lượt đồng bộ đang chạy của phiên cũ: lượt đó tự dừng ở lần kiểm tra _cloudAuthGen kế tiếp,
  // còn lần đăng nhập sau sẽ chạy lượt mới thay vì nhập vào lượt cũ.
  _cloudSyncRun = null;
  _cloudSyncAgain = false;
  _cloudSyncAgainForce = false;
  _cloudSeenPos = null;
  if (_cloudSyncTimer) { clearTimeout(_cloudSyncTimer); _cloudSyncTimer = null; }
  if (_cloudRetryTimer) { clearTimeout(_cloudRetryTimer); _cloudRetryTimer = null; }
  _cloudRetryDelay = 0;
  _cloudSyncedSeq = _cloudDirtySeq;
  _cloudRowUpdatedAt = "";
  authUiState.lastSyncAt = "";
  authUiState.syncStatus = "";
  authUiState.pending = false;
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
    const warn = authUiState.syncStatus === "offline" || authUiState.syncStatus === "error";
    const dotStyle = warn ? ' style="background:var(--warning);"' : "";
    btn.innerHTML = `<span class="auth-dot"${dotStyle}></span><span class="auth-name">${escapeHtml(name)}</span>`;
    btn.title = warn
      ? `Đã đăng nhập: ${authSession.user.email || name} · Có tiến độ chưa đồng bộ lên đám mây (sẽ tự gửi khi có mạng)`
      : `Đã đăng nhập: ${authSession.user.email || name} (Bấm để đồng bộ / đăng xuất)`;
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

/* ===== Đồng bộ tiến độ với Supabase (viết lại ở phiếu 005) =====
   Mỗi lần đồng bộ luôn: KÉO bản trên cloud → GỘP vào máy này → ĐẨY bản đã gộp lên, kèm điều kiện
   "updated_at trên cloud vẫn là giá trị vừa kéo". Nếu máy khác vừa ghi chen vào giữa, lệnh ghi không
   khớp dòng nào → kéo lại và gộp lại (tối đa 4 lần). Nhờ vậy 2 máy học cùng lúc không đè mất bài của nhau.
   Cách gộp: xem mergeProgressState() và ghi chú syncLedger/syncClock/posAt trong js/core.js. */
const ACCOUNT_STASH_PREFIX = "hoangu_hsk30_v1_acct_";
// Các trường là tiến độ của riêng một tài khoản (còn lại là cài đặt giao diện, dùng chung trên trình duyệt).
const PROGRESS_FIELDS = [
  "completed", "lessonModesDone", "masteredWords", "studyDays", "onboardingChecks", "customWordImages",
  "dailyXp", "savedWords", "customWords", "shadowingProgress", "examProgress", "xp", "streak",
  "longestStreak", "lastStudyDay", "syncLedger", "syncClock", "posAt", "vocabSrs", "dailyReviewDone", "mistakes", "goal",
];
let _cloudSyncRun = null;       // Promise của lượt đồng bộ đang chạy (mỗi lúc chỉ 1 lượt)
let _cloudSyncAgain = false;    // có thay đổi mới trong lúc đang đồng bộ → chạy thêm 1 vòng
let _cloudDirtySeq = 0;         // tăng mỗi lần có thay đổi cần gửi lên
let _cloudSyncedSeq = 0;        // giá trị _cloudDirtySeq đã gửi lên thành công
let _cloudRetryTimer = null;
let _cloudRetryDelay = 0;
let _cloudRowUpdatedAt = "";    // updated_at của dòng trên cloud lần cuối máy này đọc/ghi
let _cloudLastOkMs = 0;
let _cloudAuthGen = 0;          // số hiệu phiên đăng nhập; tăng khi đổi người dùng/đăng xuất (lượt đồng bộ cũ tự bỏ)
let _cloudSyncAgainForce = false; // runCloudSync({forceRender:true}) gọi lúc đang chạy → vòng sau vẫn vẽ lại cả trang
let _cloudSeenPos = null;       // {bookId, lessonNum, posAt} trên cloud lần cuối đọc/ghi (giữ bài mới hơn của máy khác)
// Chrome/Edge giới hạn tổng thân các lệnh fetch keepalive ở 64 KiB (đo theo byte UTF-8, không phải số ký tự).
const CLOUD_KEEPALIVE_MAX_BYTES = 56000;

function getUtf8ByteLength(str) {
  try {
    return new TextEncoder().encode(String(str)).length;
  } catch (e) {
    return String(str).length * 3;
  }
}

// Gửi lệnh ghi; dùng keepalive (để lệnh không bị huỷ khi trang bị ẩn/đóng) chỉ khi được yêu cầu và thân đủ nhỏ.
// Nếu trình duyệt từ chối lệnh keepalive (vượt hạn mức) thì gửi lại một lần không keepalive.
async function fetchCloudWrite(url, init, wantKeepalive) {
  const useKeepalive = !!wantKeepalive && getUtf8ByteLength(init.body) < CLOUD_KEEPALIVE_MAX_BYTES;
  if (!useKeepalive) return fetch(url, init);
  try {
    return await fetch(url, Object.assign({}, init, { keepalive: true }));
  } catch (err) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) throw err;
    return fetch(url, init);
  }
}

// Bản state gửi lên cloud. Nếu cloud đang giữ bài học dở MỚI HƠN (máy khác vừa chuyển bài) mà máy này chưa nhận
// (đang mở bài học nên không chuyển giữa chừng), thì giữ nguyên bài đó trên cloud thay vì ghi đè bằng bài cũ của máy này.
function buildCloudPayloadState() {
  const seen = _cloudSeenPos;
  if (seen && seen.bookId && (Number(seen.posAt) || 0) > (Number(state.posAt) || 0)) {
    return Object.assign({}, state, { bookId: seen.bookId, lessonNum: seen.lessonNum, posAt: seen.posAt });
  }
  return state;
}

function rememberCloudPos(st) {
  if (st && typeof st === "object" && st.bookId) {
    _cloudSeenPos = { bookId: st.bookId, lessonNum: Number(st.lessonNum) || 1, posAt: Number(st.posAt) || 0 };
  }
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

// Mốc của một khóa trong syncClock: số dương = có mặt từ lúc đó (0 = dữ liệu cũ chưa có mốc),
// số âm = đã xoá lúc |số|, undefined = máy đó không biết gì về khóa này.
function getSyncClockStamp(st, name, key, present) {
  const c = st && st.syncClock && st.syncClock[name];
  const t = c && typeof c[key] === "number" ? c[key] : undefined;
  if (present) return t !== undefined && t > 0 ? t : 0;
  return t !== undefined && t < 0 ? t : undefined;
}

// Gộp một tập có thể xoá (object khóa→giá trị hoặc mảng từ vựng theo hanzi): mốc mới hơn thắng.
function mergeClockedSet(localSt, cloudSt, name) {
  const isArr = name === "savedWords" || name === "customWords";
  const toMap = (v) => {
    const m = new Map();
    if (Array.isArray(v)) v.forEach((w) => { if (w && w.hanzi && !m.has(String(w.hanzi))) m.set(String(w.hanzi), w); });
    else if (v && typeof v === "object") Object.keys(v).forEach((k) => { if (v[k]) m.set(k, v[k]); });
    return m;
  };
  const lMap = toMap(localSt[name]);
  const cMap = toMap(cloudSt[name]);
  const keys = new Set([...lMap.keys(), ...cMap.keys()]);
  [localSt, cloudSt].forEach((st) => {
    const c = st.syncClock && st.syncClock[name];
    if (c && typeof c === "object") Object.keys(c).forEach((k) => keys.add(k));
  });
  const outClock = {};
  const keep = new Map();
  keys.forEach((k) => {
    const lv = getSyncClockStamp(localSt, name, k, lMap.has(k));
    const cv = getSyncClockStamp(cloudSt, name, k, cMap.has(k));
    let win;
    if (lv === undefined) win = cv;
    else if (cv === undefined) win = lv;
    else if (Math.abs(cv) > Math.abs(lv)) win = cv;
    else if (Math.abs(lv) > Math.abs(cv)) win = lv;
    else win = lv >= 0 || cv >= 0 ? Math.max(lv, cv) : lv;
    if (win === undefined) return;
    if (win !== 0) outClock[k] = win;
    if (win >= 0) {
      const useCloud = cMap.has(k) && (!lMap.has(k) || (cv !== undefined && lv !== undefined && cv > lv));
      keep.set(k, useCloud ? cMap.get(k) : lMap.get(k));
    }
  });
  if (isArr) {
    const order = [...lMap.keys(), ...[...cMap.keys()].filter((k) => !lMap.has(k))];
    localSt[name] = order.filter((k) => keep.has(k)).map((k) => keep.get(k));
  } else {
    const obj = {};
    keep.forEach((v, k) => { obj[k] = v; });
    localSt[name] = obj;
  }
  if (!localSt.syncClock || typeof localSt.syncClock !== "object") localSt.syncClock = {};
  localSt.syncClock[name] = outClock;
}

// Gộp sổ XP theo máy (xem ensureSyncLedger trong core.js): lấy max từng phần, rồi tính lại xp/dailyXp.
function mergeSyncLedger(localSt, cloudSt) {
  const L = ensureSyncLedger(localSt);
  const C = cloudSt.syncLedger;
  const maxDaily = (a, b) => {
    const out = Object.assign({}, a || {});
    Object.entries(b || {}).forEach(([k, n]) => { out[k] = Math.max(Number(out[k]) || 0, Number(n) || 0); });
    return out;
  };
  if (C && typeof C === "object" && C.base && C.dev && typeof C.dev === "object") {
    L.base.xp = Math.max(Number(L.base.xp) || 0, Number(C.base.xp) || 0);
    L.base.daily = maxDaily(L.base.daily, C.base.daily);
    Object.entries(C.dev).forEach(([id, d]) => {
      if (!d || typeof d !== "object") return;
      const mine = L.dev[id] || { xp: 0, daily: {} };
      L.dev[id] = { xp: Math.max(Number(mine.xp) || 0, Number(d.xp) || 0), daily: maxDaily(mine.daily, d.daily) };
    });
  }
  // Bản trên cloud do bản web cũ ghi (chưa có sổ) hoặc tổng lớn hơn sổ: giữ cách cũ là lấy max, dồn phần chênh vào base.
  const sum = sumSyncLedger(L);
  const cXp = Number(cloudSt.xp) || 0;
  if (cXp > sum.xp) L.base.xp = (Number(L.base.xp) || 0) + (cXp - sum.xp);
  Object.entries(cloudSt.dailyXp || {}).forEach(([k, n]) => {
    const diff = (Number(n) || 0) - (Number(sum.daily[k]) || 0);
    if (diff > 0) L.base.daily[k] = (Number(L.base.daily[k]) || 0) + diff;
  });
  const total = sumSyncLedger(L);
  localSt.xp = total.xp;
  localSt.dailyXp = total.daily;
}

// Hộp Ôn 5 phút (phiếu 014): gộp lịch ôn từng từ. Bên có mốc t mới hơn thắng {b, d, t}
// (bằng nhau: bên ôn nhiều lần hơn, rồi bên hẹn sớm hơn); r/l chỉ tăng nên lấy max. Không bao giờ xoá từ.
function mergeVocabSrs(localMap, cloudMap) {
  const asMap = (m) => (m && typeof m === "object" && !Array.isArray(m) ? m : {});
  const L = asMap(localMap);
  const C = asMap(cloudMap);
  const out = {};
  const keys = Object.keys(L).concat(Object.keys(C).filter((k) => !Object.prototype.hasOwnProperty.call(L, k)));
  keys.forEach((k) => {
    const hasL = !!(L[k] && typeof L[k] === "object");
    const hasC = !!(C[k] && typeof C[k] === "object");
    const l = hasL ? normalizeSrsEntry(L[k]) : null;
    const c = hasC ? normalizeSrsEntry(C[k]) : null;
    let win;
    if (k.startsWith(SRS_USER_PREFIX)) {
      // Từ tự tạo (phiếu 027): mốc t mới hơn thắng kể cả khi b = 0 (bỏ khỏi lịch ôn), để lệnh bỏ không bị máy kia "sống lại".
      if (l && c) win = l.t !== c.t ? (l.t > c.t ? l : c) : (l.b <= c.b ? l : c);
      else win = l || c;
      if (!win) return;
      out[k] = { b: win.b, d: win.d, r: Math.max(l ? l.r : 0, c ? c.r : 0), l: Math.max(l ? l.l : 0, c ? c.l : 0), t: win.t };
      return;
    }
    if (!c || !c.b) win = l;
    else if (!l || !l.b) win = c;
    else if (l.t !== c.t) win = l.t > c.t ? l : c;
    else if (l.r + l.l !== c.r + c.l) win = l.r + l.l > c.r + c.l ? l : c;
    else win = c.d && (!l.d || c.d < l.d) ? c : l;
    if (!win || !win.b) return;
    out[k] = {
      b: win.b,
      d: win.d,
      r: Math.max(l ? l.r : 0, c ? c.r : 0),
      l: Math.max(l ? l.l : 0, c ? c.l : 0),
      t: win.t,
    };
  });
  return out;
}

// Gộp các ngày đã đóng dấu hộp ôn: hợp mọi ngày; ngày có ở cả 2 máy lấy bản mới hơn nhưng c/ok lấy max,
// nên dấu của máy A không bao giờ mất trên máy B. Giữ 180 ngày gần nhất.
function mergeDailyReviewDone(localMap, cloudMap) {
  const L = pruneDailyReviewDone(localMap);
  const C = pruneDailyReviewDone(cloudMap);
  const out = Object.assign({}, L);
  Object.keys(C).forEach((k) => {
    const a = out[k];
    const b = C[k];
    if (!a) { out[k] = b; return; }
    out[k] = { c: Math.max(a.c, b.c), ok: Math.max(a.ok, b.ok), at: Math.max(a.at, b.at) };
  });
  return pruneDailyReviewDone(out);
}

// Mục tiêu cá nhân (phiếu 022): bản có mốc t lớn hơn thắng (hòa thì giữ bản máy này). Bản cloud cũ chưa có goal → giữ cục bộ.
function mergeGoal(localGoal, cloudGoal) {
  const a = normalizeGoal(localGoal);
  if (!cloudGoal || typeof cloudGoal !== "object") return a;
  const b = normalizeGoal(cloudGoal);
  return b.t > a.t ? b : a;
}

// Gộp tiến độ cloudSt (bản trên cloud, bản cất của tài khoản, hoặc tệp sao lưu) vào localSt.
// opts.adoptPosition: có được chuyển sang bài đang học dở của bản kia không (mặc định: chỉ khi đang ở Trang chủ).
// Trả về true nếu tiến độ trên máy này thay đổi.
function mergeProgressState(localSt, cloudSt, opts = {}) {
  if (!cloudSt || typeof cloudSt !== "object") return false;
  if (localSt === state) recordSyncChanges();
  const before = JSON.stringify(PROGRESS_FIELDS.map((k) => localSt[k]).concat([localSt.bookId, localSt.lessonNum]));
  const localWasEmpty = !Object.keys(localSt.completed || {}).length && !(Number(localSt.xp) > 0) && !(Number(localSt.posAt) > 0);

  SYNC_CLOCK_SETS.forEach((name) => mergeClockedSet(localSt, cloudSt, name));
  const mergedModes = Object.assign({}, cloudSt.lessonModesDone || {});
  Object.entries(localSt.lessonModesDone || {}).forEach(([k, arr]) => {
    mergedModes[k] = Array.from(new Set([...(Array.isArray(mergedModes[k]) ? mergedModes[k] : []), ...(Array.isArray(arr) ? arr : [])]));
  });
  localSt.lessonModesDone = mergedModes;
  localSt.studyDays = Object.assign({}, cloudSt.studyDays || {}, localSt.studyDays || {});
  localSt.onboardingChecks = Object.assign({}, cloudSt.onboardingChecks || {}, localSt.onboardingChecks || {});
  mergeSyncLedger(localSt, cloudSt);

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
  // Bản cloud do web cũ ghi (chưa có 2 trường này) → giữ nguyên bản cục bộ.
  localSt.vocabSrs = mergeVocabSrs(localSt.vocabSrs, cloudSt.vocabSrs);
  localSt.dailyReviewDone = mergeDailyReviewDone(localSt.dailyReviewDone, cloudSt.dailyReviewDone);
  // Sổ lỗi sai (phiếu 016): cùng khuôn với vocabSrs (mỗi câu tự so mốc t), khóa là "<examId>#<số câu>".
  localSt.mistakes = mergeVocabSrs(localSt.mistakes, cloudSt.mistakes);
  localSt.goal = mergeGoal(localSt.goal, cloudSt.goal);
  if (localSt.goal.t > 0) localSt.dailyGoalXp = GOAL_MINUTES_TO_XP[localSt.goal.minutes] || 30;
  localSt.longestStreak = Math.max(Number(localSt.longestStreak) || 1, Number(cloudSt.longestStreak) || 1);
  localSt.streak = Math.max(Number(localSt.streak) || 1, Number(cloudSt.streak) || 1);

  // Bài đang học dở: bản nào đổi bài sau cùng thì thắng (bản cloud cũ chưa có posAt: chỉ nhận khi máy này còn trống).
  const canMove = opts.adoptPosition !== undefined ? !!opts.adoptPosition : (!localSt.view || localSt.view === "home");
  const cloudPosAt = Number(cloudSt.posAt) || 0;
  const localPosAt = Number(localSt.posAt) || 0;
  if (canMove && cloudSt.bookId && BOOK_META[cloudSt.bookId] && (cloudPosAt > localPosAt || (!cloudPosAt && !localPosAt && localWasEmpty))) {
    localSt.bookId = cloudSt.bookId;
    localSt.lessonNum = Number(cloudSt.lessonNum) || 1;
    if (cloudPosAt) localSt.posAt = cloudPosAt;
  }
  if (localSt === state) {
    touchStudyDay(true);
    refreshSyncShadow();
  }
  const after = JSON.stringify(PROGRESS_FIELDS.map((k) => localSt[k]).concat([localSt.bookId, localSt.lessonNum]));
  return before !== after;
}

// Đăng nhập tài khoản uid trên trình duyệt này. Tiến độ chưa có chủ (chưa từng đăng nhập) được gộp vào uid.
// Nếu tiến độ đang thuộc tài khoản khác: cất bản đó vào localStorage (khóa ACCOUNT_STASH_PREFIX + uid cũ),
// bắt đầu tiến độ trống cho uid (giữ cài đặt giao diện), và lấy lại bản cất của uid nếu có.
// Trả về true nếu tiến độ trên máy đã được thay.
function switchProgressOwner(uid) {
  if (!uid) return false;
  const owner = state.ownerUserId || "";
  if (owner === uid) return false;
  if (!owner) {
    state.ownerUserId = uid;
    saveState(true);
    return false;
  }
  recordSyncChanges();
  // Phiên Hộp Ôn 5 phút đang dở trên RAM là của tài khoản cũ: bỏ trước khi thay tiến độ (phiếu 014).
  resetDailyReviewSession();
  resetMistakeSession(); // phiên Sổ lỗi sai đang dở cũng là của tài khoản cũ (phiếu 016)
  const stashOut = {};
  PROGRESS_FIELDS.concat(["bookId", "lessonNum"]).forEach((k) => { stashOut[k] = state[k]; });
  try { localStorage.setItem(ACCOUNT_STASH_PREFIX + owner, JSON.stringify(stashOut)); } catch (e) {}
  const fresh = getDefaultState();
  PROGRESS_FIELDS.forEach((k) => { state[k] = fresh[k]; });
  // Bài đang học dở cũng là của tài khoản cũ (đã cất ở trên): về HSK 1 · Bài 01 và Trang chủ.
  state.bookId = fresh.bookId;
  state.lessonNum = fresh.lessonNum;
  if (state.view === "lesson" || state.view === "book") {
    if (typeof stopFcStrokeAnim === "function") stopFcStrokeAnim();
    state.view = "home";
    state.activeTab = fresh.activeTab;
  }
  state.ownerUserId = uid;
  ensureSyncLedger(state);
  refreshSyncShadow();
  let stashIn = null;
  try { stashIn = JSON.parse(localStorage.getItem(ACCOUNT_STASH_PREFIX + uid) || "null"); } catch (e) {}
  if (stashIn && typeof stashIn === "object") {
    mergeProgressState(state, stashIn, { adoptPosition: true });
    try { localStorage.removeItem(ACCOUNT_STASH_PREFIX + uid); } catch (e) {}
  }
  touchStudyDay(true);
  saveState(true);
  return true;
}

function isCloudSyncDirty() {
  return _cloudDirtySeq > _cloudSyncedSeq || !!_cloudSyncTimer;
}

function refreshAuthUi() {
  updateAuthButton();
  const modal = document.getElementById("authModal");
  if (modal && !modal.classList.contains("hidden")) renderAuthModalBody();
}

// Sau khi gộp dữ liệu từ máy khác: luôn cập nhật số XP/chuỗi ngày; chỉ vẽ lại cả trang khi đang ở
// Trang chủ / danh sách bài (hoặc khi bắt buộc), để không làm gián đoạn bài học, video hay phòng thi đang mở.
function applyMergedStateToUi(force) {
  if (typeof updateHeaderStats === "function") updateHeaderStats();
  if (force || state.view === "home" || state.view === "book") renderAll();
  const nb = document.getElementById("notebookModal");
  if (nb && !nb.classList.contains("hidden") && typeof renderNotebook === "function") renderNotebook();
}

function markCloudSyncOk(seqAtStart) {
  _cloudSyncedSeq = Math.max(_cloudSyncedSeq, seqAtStart);
  _cloudLastOkMs = Date.now();
  _cloudRetryDelay = 0;
  if (_cloudRetryTimer) { clearTimeout(_cloudRetryTimer); _cloudRetryTimer = null; }
  const now = new Date();
  authUiState.lastSyncAt = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  authUiState.syncStatus = "ok";
  authUiState.pending = isCloudSyncDirty();
}

// kind: "offline" (mất mạng, chờ sự kiện online) | "error" (lỗi khác, tự thử lại sau 15s → 30s → … tối đa 5 phút).
function markCloudSyncFailed(kind) {
  authUiState.syncStatus = kind === "offline" ? "offline" : "error";
  authUiState.pending = true;
  if (!authSession) return;
  if (_cloudRetryTimer) clearTimeout(_cloudRetryTimer);
  _cloudRetryDelay = Math.min(300000, _cloudRetryDelay ? _cloudRetryDelay * 2 : 15000);
  _cloudRetryTimer = setTimeout(() => {
    _cloudRetryTimer = null;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    runCloudSync();
  }, kind === "offline" ? Math.max(_cloudRetryDelay, 60000) : _cloudRetryDelay);
}

async function cloudSyncOnce(opts) {
  // Số hiệu phiên lúc bắt đầu: sau mỗi lần chờ mạng, nếu người dùng đã đăng xuất / đổi tài khoản thì lượt này
  // dừng ngay, không gộp vào state, không đổi trạng thái, không hẹn thử lại (tránh trộn tiến độ 2 tài khoản).
  const gen = _cloudAuthGen;
  const stale = () => gen !== _cloudAuthGen;
  const token = await ensureValidAccessToken();
  if (stale() || !token || !authSession || !authSession.user) return false;
  const uid = authSession.user.id;
  let forceRender = !!opts.forceRender;
  if (state.ownerUserId !== uid && switchProgressOwner(uid)) {
    forceRender = true;
    applyMergedStateToUi(true);
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    markCloudSyncFailed("offline");
    return false;
  }
  const seqAtStart = _cloudDirtySeq;
  authUiState.syncStatus = "syncing";
  refreshAuthUi();
  const uidQ = `user_id=eq.${encodeURIComponent(uid)}`;
  const baseHeaders = { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${token}` };
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/user_progress?${uidQ}&select=state_json,updated_at`, {
        headers: baseHeaders,
        cache: "no-store",
      });
      if (stale()) return false;
      if (!res.ok) {
        const errTxt = await parseSupabaseError(res, `HTTP ${res.status}`);
        if (stale()) return false;
        if (res.status === 404 || String(errTxt).includes("user_progress")) {
          authUiState.msg = { type: "bad", text: "Chưa tạo bảng user_progress trên Supabase. Hãy chạy script SQL trong Supabase Dashboard." };
        }
        markCloudSyncFailed("error");
        return false;
      }
      const rows = await res.json();
      if (stale()) return false;
      const row = Array.isArray(rows) && rows.length ? rows[0] : null;
      if (row && row.state_json && typeof row.state_json === "object") {
        rememberCloudPos(row.state_json);
        const changed = mergeProgressState(state, row.state_json);
        saveState(true);
        if (changed || forceRender) applyMergedStateToUi(forceRender);
        forceRender = false;
      } else if (forceRender) {
        applyMergedStateToUi(true);
        forceRender = false;
      }
      state.ownerUserId = uid;
      const nowIso = new Date().toISOString();
      const payloadState = buildCloudPayloadState();
      const body = JSON.stringify({
        user_id: uid,
        display_name: getAuthDisplayName(),
        state_json: payloadState,
        updated_at: nowIso,
      });
      const writeHeaders = Object.assign({}, baseHeaders, {
        "Content-Type": "application/json",
        "Prefer": "return=representation",
      });
      // Trang đang bị ẩn (chuyển tab, khoá máy, sắp đóng): dùng keepalive nếu thân đủ nhỏ để lệnh không bị huỷ giữa chừng.
      const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
      let wres;
      if (row) {
        // Chỉ ghi nếu không ai ghi chen vào từ lúc kéo về (khóa lạc quan theo updated_at).
        const cond = row.updated_at ? `&updated_at=eq.${encodeURIComponent(row.updated_at)}` : "";
        wres = await fetchCloudWrite(`${SUPABASE_URL}/rest/v1/user_progress?${uidQ}${cond}&select=updated_at`, {
          method: "PATCH",
          headers: writeHeaders,
          body,
        }, hidden);
      } else {
        wres = await fetchCloudWrite(`${SUPABASE_URL}/rest/v1/user_progress?select=updated_at`, {
          method: "POST",
          headers: writeHeaders,
          body,
        }, hidden);
      }
      if (stale()) return false;
      if (wres.status === 409) continue; // máy khác vừa tạo dòng trước: kéo lại rồi gộp
      if (!wres.ok) {
        const errTxt = await parseSupabaseError(wres, `HTTP ${wres.status}`);
        if (stale()) return false;
        authUiState.msg = { type: "bad", text: `Lỗi đồng bộ: ${translateAuthError(errTxt)}` };
        markCloudSyncFailed("error");
        return false;
      }
      let out = null;
      try { out = await wres.json(); } catch (e) {}
      if (stale()) return false;
      if (row && row.updated_at && (!Array.isArray(out) || !out.length)) continue; // bị ghi chen: thử lại
      _cloudRowUpdatedAt = (Array.isArray(out) && out[0] && out[0].updated_at) || nowIso;
      rememberCloudPos(payloadState);
      markCloudSyncOk(seqAtStart);
      return true;
    }
    markCloudSyncFailed("error");
    return false;
  } catch (err) {
    if (stale()) return false;
    markCloudSyncFailed(typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "error");
    return false;
  }
}

// Chạy một lượt đồng bộ (nếu đang có lượt chạy thì nhập vào lượt đó và chạy thêm 1 vòng sau).
// opts.forceRender: vẽ lại cả trang sau khi gộp (đăng nhập, mở trang, bấm "Đồng bộ ngay").
function runCloudSync(opts = {}) {
  if (!authSession || !authSession.access_token) return Promise.resolve(false);
  if (_cloudSyncTimer) { clearTimeout(_cloudSyncTimer); _cloudSyncTimer = null; }
  if (_cloudSyncRun) {
    _cloudSyncAgain = true;
    if (opts.forceRender) _cloudSyncAgainForce = true;
    return _cloudSyncRun;
  }
  _cloudSyncAgainForce = false;
  const run = (async () => {
    let ok = false;
    let roundOpts = opts;
    do {
      _cloudSyncAgain = false;
      ok = await cloudSyncOnce(roundOpts);
      if (_cloudSyncRun !== run) return false; // đã đăng xuất / đổi tài khoản giữa chừng
      roundOpts = { forceRender: _cloudSyncAgainForce };
      _cloudSyncAgainForce = false;
    } while (_cloudSyncAgain && ok);
    return ok;
  })().finally(() => {
    if (_cloudSyncRun === run) _cloudSyncRun = null;
    refreshAuthUi();
  });
  _cloudSyncRun = run;
  return run;
}

// Kéo + gộp + đẩy ngay (khi mở trang, đăng nhập, bấm "Đồng bộ ngay").
function pullAndMergeCloudProgress() {
  return runCloudSync({ forceRender: true });
}

// Gọi sau mỗi saveState(): gom thay đổi trong 1,2 giây rồi đồng bộ.
function scheduleCloudSync() {
  if (!authSession || !authSession.access_token) return;
  _cloudDirtySeq += 1;
  authUiState.pending = true;
  if (_cloudSyncTimer) clearTimeout(_cloudSyncTimer);
  _cloudSyncTimer = setTimeout(() => {
    _cloudSyncTimer = null;
    runCloudSync();
  }, 1200);
}

// Sự kiện từ js/main.js
function handleCloudOnline() {
  if (!authSession) return;
  _cloudRetryDelay = 0;
  runCloudSync();
}
function handleCloudOffline() {
  if (!authSession) return;
  if (isCloudSyncDirty() || authUiState.pending) authUiState.syncStatus = "offline";
  refreshAuthUi();
}
function handleCloudVisibility(visible) {
  if (!authSession) return;
  if (!visible) {
    if (isCloudSyncDirty()) runCloudSync();
  } else if (Date.now() - _cloudLastOkMs > 60000) {
    runCloudSync();
  }
}
// Đóng/tải lại trang khi còn thay đổi chưa gửi: gửi một lệnh ghi có điều kiện (keepalive). Nếu máy khác đã ghi
// chen thì lệnh không khớp và bị bỏ qua; tiến độ vẫn nằm trong localStorage và sẽ được gộp ở lần mở trang sau.
function flushCloudSyncOnUnload() {
  if (!authSession || !authSession.user || !authSession.access_token || !_cloudRowUpdatedAt) return;
  if (!isCloudSyncDirty()) return;
  if (state.ownerUserId !== authSession.user.id) return;
  try {
    recordSyncChanges();
    const body = JSON.stringify({
      user_id: authSession.user.id,
      display_name: getAuthDisplayName(),
      state_json: buildCloudPayloadState(),
      updated_at: new Date().toISOString(),
    });
    // Giới hạn keepalive tính theo byte UTF-8 (chữ Hán/tiếng Việt chiếm 2–3 byte mỗi ký tự).
    if (getUtf8ByteLength(body) >= CLOUD_KEEPALIVE_MAX_BYTES) return;
    fetch(`${SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(authSession.user.id)}&updated_at=eq.${encodeURIComponent(_cloudRowUpdatedAt)}`, {
      method: "PATCH",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${authSession.access_token}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
      },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch (e) {}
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
    // Tiến độ trên máy thuộc tài khoản khác thì cất riêng, không trộn vào tài khoản vừa đăng nhập.
    const switched = switchProgressOwner(data.user && data.user.id);
    if (switched) applyMergedStateToUi(true);
    const ok = await pullAndMergeCloudProgress();
    if (ok && !authUiState.msg) {
      authUiState.msg = {
        type: "ok",
        text: switched
          ? "Đăng nhập thành công! Đã chuyển sang tiến độ của tài khoản này (tiến độ của tài khoản trước được cất riêng trên máy)."
          : "Đăng nhập & đồng bộ dữ liệu thành công!",
      };
    } else if (!ok && !authUiState.msg) {
      authUiState.msg = { type: "info", text: "Đã đăng nhập. Chưa đồng bộ được (có thể đang mất mạng), web sẽ tự thử lại." };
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
      const switched = switchProgressOwner(data.user && data.user.id);
      if (switched) applyMergedStateToUi(true);
      const ok = await pullAndMergeCloudProgress();
      if (!authUiState.msg) {
        authUiState.msg = switched
          ? { type: "ok", text: "Tạo tài khoản thành công! Tài khoản mới bắt đầu tiến độ riêng (tiến độ của tài khoản trước được cất riêng trên máy)." }
          : ok
            ? { type: "ok", text: "Tạo tài khoản thành công & đã lưu tiến trình hiện tại lên đám mây!" }
            : { type: "info", text: "Tạo tài khoản thành công. Chưa đồng bộ được (có thể đang mất mạng), web sẽ tự thử lại." };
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
  if (authUiState.busy || !authSession) return;
  // Gửi nốt thay đổi đang chờ (ví dụ bài vừa đóng dấu < 1,2 giây trước) rồi mới đăng xuất. Tối đa 8 giây.
  let flushed = true;
  if (isCloudSyncDirty() || _cloudSyncRun || authUiState.pending) {
    authUiState.busy = true;
    authUiState.msg = { type: "info", text: "Đang lưu tiến độ mới nhất lên đám mây trước khi đăng xuất..." };
    renderAuthModalBody();
    flushed = await Promise.race([
      runCloudSync().catch(() => false),
      new Promise((resolve) => setTimeout(() => resolve(false), 8000)),
    ]);
    authUiState.busy = false;
  }
  const token = authSession && authSession.access_token;
  clearAuthSession();
  // state.ownerUserId vẫn giữ tài khoản vừa đăng xuất: đăng nhập lại đúng tài khoản này thì gộp tiếp,
  // đăng nhập tài khoản khác thì tiến độ này được cất riêng (switchProgressOwner).
  saveState(true);
  authUiState.msg = flushed
    ? { type: "info", text: "Đã đăng xuất. Tiến độ đã lưu lên đám mây và vẫn được giữ trên trình duyệt này." }
    : { type: "bad", text: "Đã đăng xuất nhưng chưa gửi được phần tiến độ mới nhất lên đám mây (có thể đang mất mạng). Phần đó vẫn giữ trên trình duyệt này và sẽ được gộp khi bạn đăng nhập lại đúng tài khoản này." };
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
    const st = authUiState.syncStatus;
    const syncWarn = st === "offline" || st === "error";
    let syncTxt;
    if (st === "syncing") syncTxt = "Đang đồng bộ...";
    else if (st === "offline") syncTxt = "⚠ Đang mất mạng: tiến độ mới đã lưu trên máy này và sẽ tự gửi lên đám mây khi có mạng lại.";
    else if (st === "error") syncTxt = `⚠ Chưa đồng bộ được${authUiState.lastSyncAt ? ` (lần cuối thành công lúc ${authUiState.lastSyncAt})` : ""}. Tiến độ vẫn lưu trên máy này, web sẽ tự thử lại.`;
    else if (authUiState.pending) syncTxt = "Có thay đổi mới, sắp đồng bộ...";
    else if (authUiState.lastSyncAt) syncTxt = `Đã đồng bộ lúc ${authUiState.lastSyncAt}`;
    else syncTxt = "Tự động đồng bộ khi bạn học bài";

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
              <div id="authSyncStatus" style="font-size:11.5px;color:${syncWarn ? "var(--warning)" : "var(--text-soft)"};margin-top:8px;${syncWarn ? "font-weight:700;" : ""}">${escapeHtml(syncTxt)}</div>
            </div>
            <div class="toolbar-row" style="justify-content:space-between;">
              <button type="button" class="btn-pill primary" id="btnSyncNow" ${authUiState.busy ? "disabled" : ""}>${ico("refresh")} ${authUiState.busy ? "Đang đồng bộ..." : "Đồng bộ ngay"}</button>
              <button type="button" class="btn-pill" id="btnAuthLogout" style="color:var(--danger);border-color:var(--danger-border);" ${authUiState.busy ? "disabled" : ""}>${ico("logout")} Đăng xuất</button>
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

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initCloud() {
  authSession = loadAuthSession();
  // Người dùng đang đăng nhập từ bản cũ (chưa ghi chủ tiến độ): tiến độ trên máy là của tài khoản này.
  if (authSession && authSession.user && authSession.user.id && !state.ownerUserId) {
    state.ownerUserId = authSession.user.id;
  }
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: cửa sổ Góp ý (mở/đóng, sao, loại góp ý, sao chép bản dự phòng).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleFeedbackClick(e) {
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
    return true;
  }
  if (e.target.closest("#btnCloseFeedback") || e.target.id === "feedbackModal") {
    document.getElementById("feedbackModal").classList.add("hidden");
    return true;
  }
  const fbStarBtn = e.target.closest("[data-fb-star]");
  if (fbStarBtn) {
    const msgIn = document.getElementById("feedbackMessage");
    const cIn = document.getElementById("feedbackContact");
    if (msgIn) feedbackUiState.message = msgIn.value;
    if (cIn) feedbackUiState.contact = cIn.value;
    feedbackUiState.rating = Number(fbStarBtn.dataset.fbStar) || 5;
    renderFeedbackModalBody();
    return true;
  }
  const fbCatBtn = e.target.closest("[data-fb-cat]");
  if (fbCatBtn) {
    const msgIn = document.getElementById("feedbackMessage");
    const cIn = document.getElementById("feedbackContact");
    if (msgIn) feedbackUiState.message = msgIn.value;
    if (cIn) feedbackUiState.contact = cIn.value;
    feedbackUiState.category = fbCatBtn.dataset.fbCat || "feature";
    renderFeedbackModalBody();
    return true;
  }
  if (e.target.closest("#btnCopyFeedbackFallback")) {
    const txt = feedbackUiState.msg && feedbackUiState.msg.copyText;
    if (txt && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        const b = document.getElementById("btnCopyFeedbackFallback");
        if (b) b.textContent = "✓ Đã sao chép!";
      }).catch(() => {});
    }
    return true;
  }
  return false;
}

// Click: Đăng nhập/Cloud (mở/đóng, tab, đồng bộ ngay, đăng xuất, xuất bản sao lưu).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleAuthClick(e) {
  if (e.target.closest("#btnOpenAuth")) {
    authUiState.msg = null;
    renderAuthModalBody();
    document.getElementById("authModal").classList.remove("hidden");
    return true;
  }
  if (e.target.closest("#btnCloseAuth") || e.target.id === "authModal") {
    document.getElementById("authModal").classList.add("hidden");
    return true;
  }
  const authTabBtn = e.target.closest("[data-auth-tab]");
  if (authTabBtn) {
    authUiState.mode = authTabBtn.dataset.authTab;
    authUiState.msg = null;
    renderAuthModalBody();
    return true;
  }
  if (e.target.closest("#btnSyncNow")) {
    if (authUiState.busy) return true;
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
    return true;
  }
  if (e.target.closest("#btnAuthLogout")) {
    authSignOut();
    return true;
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
    return true;
  }
  return false;
}
