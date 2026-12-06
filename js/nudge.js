/* ===== js/nudge.js — Nhắc học: tệp lịch .ics + dải nhắc giữ chuỗi (phiếu 029) =====
   KHUNG do Claude nối dây ngày 06/12/2026; phần ruột do Antigravity điền. Chỉ ĐỌC state (dailyXp, chuỗi ngày). Không làm Web Push.
   Móc đã nối sẵn (KHÔNG cần sửa js/home.js, js/tools.js, index.html, js/main.js, sw.js):
     - renderHomeNudgeStrip()    : js/home.js gọi trong renderHomeView(); vẽ vào #tdhNudgeHost (rỗng thì host tự ẩn).
     - renderNudgeSettingsCard() : js/tools.js nối vào renderSettingsModal() (sau thẻ "Mục tiêu của tôi"); trả về chuỗi HTML (rỗng = không hiện).
     - handleNudgeClick(e)       : cuối danh sách click trong js/main.js.
     - initNudge()               : gọi trong initHoanguApp.
   Dấu "đã đóng dải nhắc hôm nay" và giờ nhắc lưu ở localStorage["tdh_nudge_v1"] (khóa riêng, KHÔNG vào state/Cloud).
   Tệp .ics tạo bằng Blob + <a download> (chạy cả file:///). Cấp ngoài chỉ khai báo. */
const NUDGE_STORE_KEY = "tdh_nudge_v1";
const NUDGE_PRESET_TIMES = ["07:30", "12:30", "20:00", "21:30"];

let nudgeUi = null; // gán trong initNudge()
let _nudgeInputWired = false;

function nudgeLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(NUDGE_STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      const t = /^\d{2}:\d{2}$/.test(String(raw.time || "")) ? String(raw.time) : "20:00";
      return {
        time: t,
        dismissedDate: String(raw.dismissedDate || ""),
        lastExportedAt: Number(raw.lastExportedAt) || 0,
      };
    }
  } catch (e) {}
  return { time: "20:00", dismissedDate: "", lastExportedAt: 0 };
}

function nudgeSavePrefs(p) {
  try {
    localStorage.setItem(NUDGE_STORE_KEY, JSON.stringify({
      time: /^\d{2}:\d{2}$/.test(String(p.time || "")) ? String(p.time) : "20:00",
      dismissedDate: String(p.dismissedDate || ""),
      lastExportedAt: Number(p.lastExportedAt) || 0,
    }));
  } catch (e) {}
}

// Gấp dòng theo RFC 5545 §3.1 (tối đa 75 byte UTF-8 mỗi dòng, phần nối bắt đầu bằng 1 dấu cách).
function nudgeFoldIcsLine(line) {
  const s = String(line || "");
  if (typeof TextEncoder === "undefined") return s;
  const enc = new TextEncoder();
  if (enc.encode(s).length <= 75) return s;
  const out = [];
  let cur = "";
  let bytes = 0;
  let limit = 75;
  for (const ch of s) {
    const cb = enc.encode(ch).length;
    if (bytes + cb > limit && cur) {
      out.push(cur);
      cur = " " + ch;
      bytes = 1 + cb;
      limit = 75;
    } else {
      cur += ch;
      bytes += cb;
    }
  }
  if (cur) out.push(cur);
  return out.join("\r\n");
}

function buildNudgeIcsContent(timeStr, nowDate) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(timeStr || "").trim());
  const hh = m && Number(m[1]) <= 23 ? m[1] : "20";
  const mm = m && Number(m[2]) <= 59 ? m[2] : "00";
  const now = nowDate instanceof Date && !Number.isNaN(nowDate.getTime()) ? nowDate : new Date();
  const y = String(now.getFullYear());
  const mo = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const uy = String(now.getUTCFullYear());
  const umo = String(now.getUTCMonth() + 1).padStart(2, "0");
  const ud = String(now.getUTCDate()).padStart(2, "0");
  const uh = String(now.getUTCHours()).padStart(2, "0");
  const um = String(now.getUTCMinutes()).padStart(2, "0");
  const us = String(now.getUTCSeconds()).padStart(2, "0");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tieng Trung De Hieu//Nudge Reminder 1.0//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Ho_Chi_Minh",
    "X-LIC-LOCATION:Asia/Ho_Chi_Minh",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0700",
    "TZOFFSETTO:+0700",
    "TZNAME:+07",
    "DTSTART:19700101T000000",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:tdh-daily-study-${hh}${mm}@tiengtrungdehieu.local`,
    `DTSTAMP:${uy}${umo}${ud}T${uh}${um}${us}Z`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${y}${mo}${d}T${hh}${mm}00`,
    "DURATION:PT15M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Ôn tiếng Trung 5 phút · Tiếng Trung Dễ Hiểu",
    "DESCRIPTION:Mở Tiếng Trung Dễ Hiểu làm Hộp Ôn 5 phút hoặc 1 bài HSK 3.0 để giữ chuỗi ngày học.",
    "STATUS:CONFIRMED",
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Đến giờ ôn tiếng Trung 5 phút rồi!",
    "TRIGGER:-PT5M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(nudgeFoldIcsLine).join("\r\n") + "\r\n";
}

function downloadNudgeIcs(timeStr) {
  const ics = buildNudgeIcsContent(timeStr);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nhac-hoc-tieng-trung.ics";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 500);
  return ics;
}

function initNudge() {
  nudgeUi = { ready: true, nowOverride: null };
  if (!_nudgeInputWired) {
    _nudgeInputWired = true;
    document.addEventListener("change", (e) => {
      if (e.target && e.target.id === "tdhNudgeTime") {
        const p = nudgeLoadPrefs();
        p.time = /^\d{2}:\d{2}$/.test(e.target.value) ? e.target.value : p.time;
        nudgeSavePrefs(p);
        document.querySelectorAll("[data-nudge-preset]").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.nudgePreset === p.time);
        });
      }
    });
  }
}

function renderHomeNudgeStrip(nowOverride) {
  const host = document.getElementById("tdhNudgeHost");
  if (!host) return;
  const nowRef = nowOverride || (nudgeUi && nudgeUi.nowOverride) || new Date();
  const now = nowRef instanceof Date && !Number.isNaN(nowRef.getTime()) ? nowRef : new Date(nowRef);
  if (Number.isNaN(now.getTime()) || now.getHours() < 19) {
    host.innerHTML = "";
    return;
  }
  const todayKey = getLocalDateKey(now);
  const prefs = nudgeLoadPrefs();
  if (prefs.dismissedDate === todayKey) {
    host.innerHTML = "";
    return;
  }
  const dailyXp = (state && state.dailyXp) || {};
  const studyDays = (state && state.studyDays) || {};
  const todayXp = Math.max(0, Number(dailyXp[todayKey]) || 0);
  if (todayXp > 0) {
    host.innerHTML = "";
    return;
  }
  const streak = typeof computeHistoryStreak === "function"
    ? computeHistoryStreak(dailyXp, studyDays, todayKey)
    : Math.max(0, Number(state && state.streak) || 0);
  if (streak < 2) {
    host.innerHTML = "";
    return;
  }

  host.innerHTML = `
    <div class="tdh-nudge-strip" role="region" aria-label="Nhắc giữ chuỗi ngày học">
      <div class="tdh-nudge-strip-main">
        <span class="tdh-nudge-flame" aria-hidden="true">🔥</span>
        <div class="tdh-nudge-strip-copy">
          <strong>Còn 5 phút giữ chuỗi ${streak} ngày</strong>
          <span>Hôm nay chưa có XP · Làm nhanh Hộp Ôn 5 phút là đóng dấu giữ chuỗi.</span>
        </div>
      </div>
      <div class="tdh-nudge-strip-acts">
        <button type="button" class="tdh-nudge-go" data-nudge-act="open-review">Mở Hộp Ôn →</button>
        <button type="button" class="tdh-nudge-dismiss" data-nudge-act="dismiss" title="Ẩn nhắc nhở hôm nay" aria-label="Đóng nhắc nhở hôm nay">✕</button>
      </div>
    </div>`;
}

function renderNudgeSettingsCard() {
  const p = nudgeLoadPrefs();
  return `
    <div class="tdh-nudge-card" id="tdhNudgeSettingsCard">
      <div class="tdh-nudge-head">
        <div>
          <div class="tdh-nudge-title">Nhắc tôi học hằng ngày</div>
          <div class="tdh-nudge-sub">Tạo sự kiện lặp lại trong Lịch (Google Calendar / Apple Calendar), có báo trước 5 phút — chạy offline, không cần thông báo trình duyệt.</div>
        </div>
      </div>
      <div class="tdh-nudge-row">
        <label for="tdhNudgeTime" class="tdh-nudge-lbl">Nhắc lúc</label>
        <input type="time" id="tdhNudgeTime" class="tdh-nudge-time" value="${escapeHtml(p.time)}">
        <div class="tdh-nudge-presets">
          ${NUDGE_PRESET_TIMES.map((t) => `<button type="button" class="btn-pill${p.time === t ? " active" : ""}" data-nudge-preset="${t}">${t}</button>`).join("")}
        </div>
      </div>
      <div class="tdh-nudge-foot">
        <button type="button" class="btn-pill primary" data-nudge-act="download-ics">📅 Tải lịch nhắc (.ics)</button>
        <span class="tdh-nudge-msg" id="tdhNudgeFeedback">Tệp <code>nhac-hoc-tieng-trung.ics</code> · Mở bằng ứng dụng Lịch trên máy hoặc điện thoại.</span>
      </div>
    </div>`;
}

// Click: nút tải .ics, chọn giờ nhanh, mở Hộp Ôn, đóng dải nhắc. Trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleNudgeClick(e) {
  const presetBtn = e.target.closest("[data-nudge-preset]");
  if (presetBtn) {
    const t = presetBtn.dataset.nudgePreset;
    if (/^\d{2}:\d{2}$/.test(t || "")) {
      const p = nudgeLoadPrefs();
      p.time = t;
      nudgeSavePrefs(p);
      const inp = document.getElementById("tdhNudgeTime");
      if (inp) inp.value = t;
      document.querySelectorAll("[data-nudge-preset]").forEach((b) => {
        b.classList.toggle("active", b.dataset.nudgePreset === t);
      });
    }
    return true;
  }

  const actBtn = e.target.closest("[data-nudge-act]");
  if (!actBtn) return false;
  const act = actBtn.dataset.nudgeAct;
  if (act === "download-ics") {
    const inp = document.getElementById("tdhNudgeTime");
    const p = nudgeLoadPrefs();
    const chosen = inp && /^\d{2}:\d{2}$/.test(inp.value) ? inp.value : p.time;
    p.time = chosen;
    p.lastExportedAt = Date.now();
    nudgeSavePrefs(p);
    downloadNudgeIcs(chosen);
    const msg = document.getElementById("tdhNudgeFeedback");
    if (msg) msg.textContent = `Đã tải nhac-hoc-tieng-trung.ics (nhắc hằng ngày lúc ${chosen}). Mở tệp để thêm vào Google / Apple Calendar.`;
    return true;
  }
  if (act === "open-review") {
    if (typeof openDailyReviewModal === "function") openDailyReviewModal();
    return true;
  }
  if (act === "dismiss") {
    const nowRef = (nudgeUi && nudgeUi.nowOverride) || new Date();
    const p = nudgeLoadPrefs();
    p.dismissedDate = getLocalDateKey(nowRef);
    nudgeSavePrefs(p);
    renderHomeNudgeStrip();
    return true;
  }
  return false;
}
