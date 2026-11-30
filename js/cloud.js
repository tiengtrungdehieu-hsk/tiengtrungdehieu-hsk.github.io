// Tiếng Trung Dễ Hiểu · js/cloud.js — Tài khoản Supabase: đăng nhập, đồng bộ tiến độ lên cloud (authSession, pullAndMergeCloudProgress…), Góp ý (feedback). Cuối tệp: xử lý click của mảng này (handleFeedbackClick, handleAuthClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: escapeHtml, state, ico, touchStudyDay, saveState, renderAll … (+4)
//   - ui.js: I18N, closeMobileDrawer
//   - shadowing.js: getActiveShadowingVideo, shadowingState
//   - exams.js: MAX_EXAM_HISTORY_PER_EXAM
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
  syncStatus: "", // "" | "syncing" | "ok" | "error"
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

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initCloud() {
  authSession = loadAuthSession();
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
