/* ===== js/duavit.js — Đua vịt Hán-Việt ONLINE: nhiều người chơi cùng lúc (Claude, 06/12/2026, phiếu 039) =====
   - Kết nối Supabase Realtime bằng WebSocket thô (giao thức Phoenix vsn 1.0.0, chỉ Broadcast + Presence):
     KHÔNG cần bảng, KHÔNG cần SQL, KHÔNG ghi gì lên cơ sở dữ liệu. Dùng SUPABASE_URL + SUPABASE_KEY của js/cloud.js.
   - Kênh: "tdh-dua-sanh" (sảnh: đếm người đang online), "tdh-dua-chung-<1..4>" (phòng chung theo cấp, tự xuất phát khi ≥ 2 người),
     "tdh-dua-<MÃ 5 ký tự>" (phòng riêng, link "#dua=<MÃ>"). Chủ phòng = người có cờ tạo phòng, rồi vào sớm nhất (tự chuyển khi chủ rời).
   - Chủ phòng soạn bộ câu (6 dạng: Hán-Việt→nghĩa, chữ→nghĩa, nghĩa→chữ, chọn thanh điệu, nghe→chữ, điền từ vào câu) từ Kho từ
     (data/wordbank/hsk<L>.js, nạp lười qua wbkEnsureLevel) rồi gửi cả bộ trong tin "start" → mọi máy làm cùng bộ, cùng thứ tự.
   - Luật đua: trả lời đúng → vịt bơi lên 1 nấc; sai → khựng 1,8 giây và hiện đáp án. Ai đủ số câu đúng (đích) trước thắng;
     hết giờ thì xếp theo số câu đúng. Điểm ván = đúng × 10 + thưởng về đích (50/30/20, về đích 10); phòng cộng dồn nhiều ván.
   - Tin nhắn (event broadcast): hello, sync, set, start, p (tiến độ, có giãn nhịp theo số người), cd (đếm ngược phòng chung), lobby, re (thả cảm xúc).
     Mọi dữ liệu nhận về đều coi là KHÔNG tin cậy: kiểm kiểu, cắt độ dài, luôn escapeHtml khi vẽ.
   - Lưu riêng localStorage["tdh_duavit_v1"] {name, duck, lv, g, sec, t, xpDay, xpCount, races, wins}. XP chỉ qua addXp()
     (= số câu đúng, tối đa 10/ván, tối đa 5 ván có XP mỗi ngày). Không đụng state khác, không cần đăng nhập.
   Móc: handleDuaVitClick(e) (listener click js/main.js, sau handleLessonQuizClick), initDuaVit() (initHoanguApp), closeDuaVitModal()
   (Esc ở js/main.js). Nút mở: [data-open-duavit] (Trang chủ, Công cụ, Thử thách Hán-Việt). Dùng: escapeHtml, speak, addXp,
   getHanVietParts, ensureHanVietData, getLocalDateKey (core.js), SUPABASE_URL, SUPABASE_KEY (cloud.js), hvgMeaning, hvgLoadPrefs,
   hvgBuildPool, hvgEnsureData, HVG_SITE_URL, openHvGameModal (games.js), wbkEnsureLevel, wbkData (wordbank.js). Cấp ngoài chỉ khai báo. */
const DV_STORE_KEY = "tdh_duavit_v1";
const DV_TOPIC = "realtime:tdh-dua-";
const DV_CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const DV_DUCKS = ["#f5b400", "#ef4444", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#64748b", "#84cc16"];
const DV_TYPES = [
  ["hv", "汉越", "Hán-Việt → nghĩa"],
  ["nghia", "字→义", "Chữ → nghĩa"],
  ["chu", "义→字", "Nghĩa → chữ"],
  ["thanh", "声调", "Chọn đúng thanh điệu"],
  ["nghe", "听", "Nghe → chọn chữ"],
  ["cau", "填空", "Điền từ vào câu"],
];
const DV_TYPE_IDS = ["hv", "nghia", "chu", "thanh", "nghe", "cau"];
const DV_GOALS = [10, 15, 20];
const DV_TIMES = [90, 120, 180];
const DV_PUBLIC_GOAL = 12;
const DV_PUBLIC_SEC = 120;
const DV_READY_START_MS = 3000;
const DV_LATE_JOIN_MIN_MS = 20000;
const DV_WRONG_LOCK_MS = 1800;
const DV_RIGHT_LOCK_MS = 450;
const DV_REACTS = ["👏", "😂", "🔥", "😱", "🦆", "💪"];
const DV_DAILY_XP_RACES = 5;
const DV_XP_MAX = 10;
const DV_BONUS = [50, 30, 20];
const DV_TONE_ROWS = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ" };
// Âm nhạc ngũ cung Đô trưởng (marimba / kalimba mộc ấm, nghe dễ chịu lâu không chói)
const DV_BGM_STEP_MS = 254;
const DV_BGM_VOL = 0.13;
const DV_BGM_DUCK_VOL = 0.022;
const DV_BGM_MELODY = [
  523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
  587.33, 659.25, 783.99, 0, 659.25, 0, 523.25, 0,
  880.0, 0, 1046.5, 880.0, 783.99, 0, 659.25, 587.33,
  523.25, 659.25, 783.99, 0, 659.25, 0, 523.25, 0,
];
const DV_BGM_BASS = [
  130.81, 0, 0, 0, 130.81, 0, 0, 0,
  98.0, 0, 0, 0, 98.0, 0, 0, 0,
  110.0, 0, 0, 0, 87.31, 0, 0, 0,
  98.0, 0, 0, 0, 130.81, 0, 0, 0,
];

let dv = null; // gán trong initDuaVit()

// ---------- Tiện ích ----------
function dvLoadPrefs() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(DV_STORE_KEY) || "{}") || {}; } catch (e) { p = {}; }
  let name = typeof p.name === "string" ? p.name : "";
  if (!name && typeof hvgLoadPrefs === "function") name = hvgLoadPrefs().name || "";
  const t = Array.isArray(p.t) ? p.t.filter((x) => DV_TYPE_IDS.includes(x)) : [];
  return {
    name: dvCleanName(name),
    duck: Number.isInteger(p.duck) && p.duck >= 0 && p.duck < DV_DUCKS.length ? p.duck : Math.floor(Math.random() * DV_DUCKS.length),
    lv: [1, 2, 3, 4].includes(p.lv) ? p.lv : 1,
    g: DV_GOALS.includes(p.g) ? p.g : 15,
    sec: DV_TIMES.includes(p.sec) ? p.sec : 120,
    t: t.length ? t : DV_TYPE_IDS.slice(),
    bgm: p.bgm !== false,
    sfx: p.sfx !== false,
    xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
    xpCount: Number(p.xpCount) || 0,
    races: Number(p.races) || 0,
    wins: Number(p.wins) || 0,
  };
}
function dvSavePrefs(p) {
  try { localStorage.setItem(DV_STORE_KEY, JSON.stringify(p)); } catch (e) {}
}
function dvCleanName(s) {
  return String(s || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
}
function dvStr(s, max) {
  return typeof s === "string" ? s.slice(0, max) : "";
}
function dvInt(n, lo, hi, dflt) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt;
}
function dvShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function dvNewCode() {
  let s = "";
  for (let i = 0; i < 5; i++) s += DV_CODE_ABC[Math.floor(Math.random() * DV_CODE_ABC.length)];
  return s;
}
function dvNormCode(s) {
  const c = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{5}$/.test(c) && Array.from(c).every((ch) => DV_CODE_ABC.includes(ch)) ? c : "";
}
function dvRoomLink(code) {
  const base = location.protocol === "file:" ? HVG_SITE_URL : location.origin + location.pathname;
  return base + "#dua=" + code;
}
function dvDuckSvg(color, size) {
  const w = size || 34;
  return `<svg class="tdh-dv-duck-svg" viewBox="0 0 44 34" width="${w}" height="${Math.round(w * 34 / 44)}" aria-hidden="true">
    <ellipse cx="19" cy="22" rx="16" ry="9.5" fill="${color}"/>
    <path d="M8 20c4-5 12-5 16 0-4 3-12 3-16 0z" fill="rgba(255,255,255,.35)"/>
    <circle cx="31" cy="11" r="7.5" fill="${color}"/>
    <path d="M37.5 10.5l6 1.6-6 2.2z" fill="#f97316"/>
    <circle cx="33" cy="9" r="1.6" fill="#1f2937"/>
  </svg>`;
}

// ---------- Âm thanh & nhạc nền (Web Audio ấm áp, không chói) ----------
function dvAudioEnsure() {
  if (!dv || !dv.aud) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const a = dv.aud;
    if (!a.ctx) {
      const ctx = new AC();
      const bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = "lowpass";
      bgmFilter.frequency.value = 2600;
      bgmFilter.Q.value = 0.7;
      const bgmGain = ctx.createGain();
      bgmGain.gain.value = DV_BGM_VOL;
      bgmFilter.connect(bgmGain);
      bgmGain.connect(ctx.destination);

      const sfxFilter = ctx.createBiquadFilter();
      sfxFilter.type = "lowpass";
      sfxFilter.frequency.value = 4200;
      sfxFilter.Q.value = 0.5;
      sfxFilter.connect(ctx.destination);

      a.ctx = ctx;
      a.bgmFilter = bgmFilter;
      a.bgmGain = bgmGain;
      a.sfxFilter = sfxFilter;
    }
    if (a.ctx.state === "suspended") a.ctx.resume().catch(() => {});
    return a.ctx;
  } catch (e) {
    return null;
  }
}
function dvAudioUnlock() {
  dvAudioEnsure();
}
function dvPlayMallet(ctx, dest, freq, start, dur, vol, bright) {
  if (!ctx || !dest || !freq) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0005, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, start + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.02);

    // Hài âm bậc 2 nhẹ mô phỏng phím gỗ marimba/kalimba
    const over = ctx.createOscillator();
    const og = ctx.createGain();
    over.type = "triangle";
    over.frequency.setValueAtTime(freq * 2, start);
    og.gain.setValueAtTime(0.0005, start);
    og.gain.linearRampToValueAtTime(vol * (bright ? 0.16 : 0.09), start + 0.005);
    og.gain.exponentialRampToValueAtTime(0.0005, start + Math.min(0.055, dur * 0.5));
    over.connect(og);
    og.connect(dest);
    over.start(start);
    over.stop(start + 0.07);
  } catch (e) {}
}
function dvScheduleBgmStep() {
  const a = dv && dv.aud;
  if (!a || !a.playing || !a.ctx || !a.bgmFilter) return;
  try {
    const ctx = a.ctx;
    const stepSec = DV_BGM_STEP_MS / 1000;
    const horizon = ctx.currentTime + 0.28;
    if (a.nextAt < ctx.currentTime - 0.15) a.nextAt = ctx.currentTime + 0.02;
    while (a.nextAt < horizon) {
      const idx = a.bgmStep % DV_BGM_MELODY.length;
      const mel = DV_BGM_MELODY[idx];
      const bass = DV_BGM_BASS[idx];
      if (mel) dvPlayMallet(ctx, a.bgmFilter, mel, a.nextAt, 0.34, 0.24, true);
      if (bass) dvPlayMallet(ctx, a.bgmFilter, bass, a.nextAt, 0.48, 0.28, false);
      if (idx % 4 === 2) dvPlayMallet(ctx, a.bgmFilter, 920, a.nextAt, 0.025, 0.045, false);
      a.bgmStep = (a.bgmStep + 1) % DV_BGM_MELODY.length;
      a.nextAt += stepSec;
    }
  } catch (e) {}
}
function dvStartBgm() {
  if (!dv || !dv.aud) return;
  const prefs = dvLoadPrefs();
  if (!prefs.bgm || document.hidden || !dvIsOpen() || !dv.room || dv.room.phase !== "race") return;
  const ctx = dvAudioEnsure();
  const a = dv.aud;
  if (!ctx || a.playing) return;
  try {
    if (a.bgmGain) {
      a.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      a.bgmGain.gain.setValueAtTime(DV_BGM_VOL, ctx.currentTime);
    }
    a.playing = true;
    a.bgmStep = 0;
    a.nextAt = ctx.currentTime + 0.04;
    dvScheduleBgmStep();
    clearInterval(a.bgmTimer);
    a.bgmTimer = setInterval(dvScheduleBgmStep, 120);
  } catch (e) {}
}
function dvStopBgm() {
  const a = dv && dv.aud;
  if (!a) return;
  a.playing = false;
  clearInterval(a.bgmTimer);
  a.bgmTimer = 0;
  clearTimeout(a.duckTimer);
  a.duckTimer = 0;
  try {
    if (a.ctx && a.bgmGain) {
      const now = a.ctx.currentTime;
      a.bgmGain.gain.cancelScheduledValues(now);
      a.bgmGain.gain.setValueAtTime(DV_BGM_VOL, now);
    }
  } catch (e) {}
}
function dvDuckBgm(ms) {
  const a = dv && dv.aud;
  if (!a || !a.playing || !a.ctx || !a.bgmGain) return;
  try {
    const now = a.ctx.currentTime;
    a.bgmGain.gain.cancelScheduledValues(now);
    a.bgmGain.gain.setTargetAtTime(DV_BGM_DUCK_VOL, now, 0.03);
    clearTimeout(a.duckTimer);
    a.duckTimer = setTimeout(() => {
      if (!a.playing || !a.ctx || !a.bgmGain) return;
      try { a.bgmGain.gain.setTargetAtTime(DV_BGM_VOL, a.ctx.currentTime, 0.14); } catch (e) {}
    }, ms || 2200);
  } catch (e) {}
}
function dvSfx(kind, extra) {
  const prefs = dvLoadPrefs();
  if (!prefs.sfx) return;
  const ctx = dvAudioEnsure();
  const a = dv && dv.aud;
  if (!ctx || !a || !a.sfxFilter) return;
  try {
    const dest = a.sfxFilter;
    const now = ctx.currentTime + 0.005;
    if (kind === "ok") {
      const st = Number(extra) || 1;
      const notes = st >= 4 ? [783.99, 1046.5, 1318.51, 1567.98]
        : st === 3 ? [659.25, 987.77, 1318.51]
        : st === 2 ? [587.33, 880.0]
        : [523.25, 783.99];
      notes.forEach((f, idx) => dvPlayMallet(ctx, dest, f, now + idx * 0.065, 0.22, 0.17, true));
    } else if (kind === "bad") {
      dvPlayMallet(ctx, dest, 329.63, now, 0.14, 0.11, false);
      dvPlayMallet(ctx, dest, 261.63, now + 0.09, 0.2, 0.11, false);
    } else if (kind === "ready") {
      dvPlayMallet(ctx, dest, 523.25, now, 0.14, 0.13, true);
      dvPlayMallet(ctx, dest, 659.25, now + 0.07, 0.2, 0.15, true);
    } else if (kind === "unready") {
      dvPlayMallet(ctx, dest, 523.25, now, 0.12, 0.1, false);
      dvPlayMallet(ctx, dest, 392.0, now + 0.07, 0.18, 0.1, false);
    } else if (kind === "tick") {
      dvPlayMallet(ctx, dest, 440.0, now, 0.09, 0.1, false);
    } else if (kind === "go") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => dvPlayMallet(ctx, dest, f, now + idx * 0.055, 0.26, 0.16, true));
    } else if (kind === "finish") {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => dvPlayMallet(ctx, dest, f, now + idx * 0.06, 0.3, 0.17, true));
    } else if (kind === "win") {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => dvPlayMallet(ctx, dest, f, now + idx * 0.07, 0.36, 0.18, true));
    } else if (kind === "end") {
      [392.0, 523.25, 659.25].forEach((f, idx) => dvPlayMallet(ctx, dest, f, now + idx * 0.08, 0.28, 0.14, true));
    } else if (kind === "react") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  } catch (e) {}
}
function dvSyncSoundBtns() {
  const prefs = dvLoadPrefs();
  const bgmBtn = document.getElementById("dvBtnBgm");
  const sfxBtn = document.getElementById("dvBtnSfx");
  if (bgmBtn) {
    bgmBtn.setAttribute("aria-pressed", String(prefs.bgm));
    bgmBtn.classList.toggle("is-off", !prefs.bgm);
    bgmBtn.innerHTML = `${prefs.bgm ? "🎵" : "🔇"} <span>Nhạc</span>`;
  }
  if (sfxBtn) {
    sfxBtn.setAttribute("aria-pressed", String(prefs.sfx));
    sfxBtn.classList.toggle("is-off", !prefs.sfx);
    sfxBtn.innerHTML = `${prefs.sfx ? "🔊" : "🔈"} <span>Âm</span>`;
  }
}

// ---------- Kết nối Realtime (WebSocket thô) ----------
function dvSocketUrl() {
  return String(SUPABASE_URL).replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(SUPABASE_KEY) + "&vsn=1.0.0";
}
function dvSend(obj) {
  const s = dv.sock;
  if (!s || s.ws.readyState !== 1) return false;
  try { s.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
}
function dvNextRef() {
  dv.ref += 1;
  return String(dv.ref);
}
function dvConnect() {
  if (dv.sock && dv.sock.ws.readyState <= 1) return;
  if (typeof WebSocket === "undefined") { dv.net = "fail"; dvRenderNet(); return; }
  let ws;
  try { ws = new WebSocket(dvSocketUrl()); } catch (e) { dv.net = "fail"; dvRenderNet(); return; }
  const sock = { ws, hb: 0 };
  dv.sock = sock;
  dv.net = "connecting";
  dvRenderNet();
  ws.onopen = () => {
    if (dv.sock !== sock) return;
    dv.net = "on";
    dv.retry = 0;
    sock.hb = setInterval(() => dvSend({ topic: "phoenix", event: "heartbeat", payload: {}, ref: dvNextRef() }), 25000);
    Object.keys(dv.want).forEach((topic) => dvJoinTopic(topic));
    dvRenderNet();
  };
  ws.onmessage = (m) => {
    if (dv.sock !== sock) return;
    let msg = null;
    try { msg = JSON.parse(m.data); } catch (e) { return; }
    if (msg && typeof msg === "object") dvOnMessage(msg);
  };
  ws.onclose = () => {
    clearInterval(sock.hb);
    if (dv.sock !== sock) return;
    dv.sock = null;
    dv.joins = {};
    if (!Object.keys(dv.want).length) { dv.net = "off"; return; }
    dv.net = "retry";
    dvRenderNet();
    const wait = [1000, 2000, 4000, 8000, 15000][Math.min(dv.retry, 4)];
    dv.retry += 1;
    clearTimeout(dv.retryTimer);
    dv.retryTimer = setTimeout(() => { if (Object.keys(dv.want).length) dvConnect(); }, wait);
  };
  ws.onerror = () => {};
}
function dvDisconnect() {
  dv.want = {};
  dv.joins = {};
  dv.pres = {};
  clearTimeout(dv.retryTimer);
  const s = dv.sock;
  dv.sock = null;
  dv.net = "off";
  if (s) {
    clearInterval(s.hb);
    try { s.ws.close(); } catch (e) {}
  }
}
function dvJoinTopic(topic) {
  const ref = dvNextRef();
  dv.joins[topic] = { ref, ok: false };
  dv.pres[topic] = new Map();
  dvSend({
    topic, event: "phx_join", ref, join_ref: ref,
    payload: { config: { broadcast: { self: false, ack: false }, presence: { key: dv.id }, postgres_changes: [], private: false } },
  });
}
function dvWant(topic, meta) {
  dv.want[topic] = meta;
  if (dv.sock && dv.sock.ws.readyState === 1) dvJoinTopic(topic);
  else dvConnect();
}
function dvUnwant(topic) {
  if (!dv.want[topic]) return;
  delete dv.want[topic];
  const j = dv.joins[topic];
  if (j) dvSend({ topic, event: "phx_leave", payload: {}, ref: dvNextRef(), join_ref: j.ref });
  delete dv.joins[topic];
  delete dv.pres[topic];
}
function dvTrack(topic) {
  const j = dv.joins[topic];
  const meta = dv.want[topic];
  if (!j || !j.ok || !meta) return;
  dvSend({ topic, event: "presence", payload: { type: "presence", event: "track", payload: meta }, ref: dvNextRef(), join_ref: j.ref });
}
function dvSetMeta(topic, meta) {
  if (!dv.want[topic]) return;
  dv.want[topic] = meta;
  dvTrack(topic);
}
function dvCast(event, payload) {
  const room = dv.room;
  if (!room) return false;
  const j = dv.joins[room.topic];
  if (!j || !j.ok) return false;
  return dvSend({ topic: room.topic, event: "broadcast", payload: { type: "broadcast", event, payload }, ref: dvNextRef(), join_ref: j.ref });
}
function dvPresApply(topic, joins, leaves) {
  const map = dv.pres[topic];
  if (!map) return;
  Object.keys(leaves || {}).forEach((key) => {
    const cur = map.get(key);
    if (!cur) return;
    const gone = new Set(((leaves[key] && leaves[key].metas) || []).map((m) => m && m.phx_ref));
    const rest = cur.filter((m) => !gone.has(m.phx_ref));
    if (rest.length) map.set(key, rest); else map.delete(key);
  });
  Object.keys(joins || {}).forEach((key) => {
    const metas = ((joins[key] && joins[key].metas) || []).filter((m) => m && typeof m === "object");
    if (!metas.length) return;
    const cur = (map.get(key) || []).filter((m) => !metas.some((x) => x.phx_ref === m.phx_ref));
    map.set(key, cur.concat(metas));
  });
}
function dvOnMessage(msg) {
  const topic = typeof msg.topic === "string" ? msg.topic : "";
  const ev = msg.event;
  const payload = msg.payload && typeof msg.payload === "object" ? msg.payload : {};
  if (ev === "phx_reply") {
    const j = dv.joins[topic];
    if (j && msg.ref === j.ref) {
      if (payload.status === "ok") {
        j.ok = true;
        dvTrack(topic);
        if (dv.room && topic === dv.room.topic) dvOnRoomJoined();
      } else {
        j.err = true;
        if (dv.room && topic === dv.room.topic) { dv.room.err = "Máy chủ từ chối vào phòng. Thử lại sau ít phút."; dvRender(); }
      }
    }
    return;
  }
  if (!dv.joins[topic]) return;
  if (ev === "presence_state") {
    dv.pres[topic] = new Map();
    dvPresApply(topic, payload, {});
    dvOnPresence(topic);
  } else if (ev === "presence_diff") {
    dvPresApply(topic, payload.joins, payload.leaves);
    dvOnPresence(topic);
  } else if (ev === "broadcast") {
    if (dv.room && topic === dv.room.topic && typeof payload.event === "string") {
      const p = payload.payload && typeof payload.payload === "object" ? payload.payload : {};
      dvOnCast(payload.event, p);
    }
  } else if (ev === "phx_error" || ev === "phx_close") {
    const j = dv.joins[topic];
    if (j) j.ok = false;
    if (dv.want[topic]) setTimeout(() => { if (dv.want[topic] && dv.sock && dv.sock.ws.readyState === 1) dvJoinTopic(topic); }, 1500);
  } else if (ev === "system" && payload.status === "error") {
    // Thường là vượt hạn mức tin nhắn: giãn nhịp gửi tiến độ gấp đôi.
    dv.slow = Math.min(8, dv.slow * 2);
  }
}
function dvOnPresence(topic) {
  if (topic === dvHallTopic()) { dvUpdateHallCounts(); return; }
  if (!dv.room || topic !== dv.room.topic) return;
  dvRefreshPlayers();
  const room = dv.room;
  if (room.phase === "lobby") { dvRender(); dvSyncReadyCountdown(); }
  else if (room.phase === "result") { dvRenderResultReady(); dvSyncReadyCountdown(); }
  else if (room.phase === "race") dvRenderTrack();
}

// ---------- Sảnh (đếm người online) ----------
// dv.ns: tiền tố kênh, mặc định rỗng; bot kiểm thử đặt riêng để không lẫn vào phòng thật.
function dvHallTopic() {
  return DV_TOPIC + dv.ns + "sanh";
}
function dvHallMeta() {
  const room = dv.room;
  return { s: room ? (room.pub ? "p" + room.lv : "r") : "m" };
}
function dvHallCounts() {
  const map = dv.pres[dvHallTopic()];
  const out = { all: 0, p1: 0, p2: 0, p3: 0, p4: 0, r: 0 };
  if (!map) return out;
  map.forEach((metas, key) => {
    const m = metas[metas.length - 1] || {};
    out.all += 1;
    if (Object.prototype.hasOwnProperty.call(out, m.s)) out[m.s] += 1;
    void key;
  });
  return out;
}
function dvUpdateHallCounts() {
  const c = dvHallCounts();
  const online = dv.net === "on" && dv.joins[dvHallTopic()] && dv.joins[dvHallTopic()].ok;
  const el = document.getElementById("dvOnlineNum");
  if (el) el.textContent = online ? `🟢 ${c.all} online` : dv.net === "fail" ? "Mất kết nối" : "Đang nối…";
  [1, 2, 3, 4].forEach((lv) => {
    const s = document.getElementById("dvPubNum" + lv);
    const btn = s ? s.closest("[data-dv-pub]") : null;
    const count = c["p" + lv] || 0;
    if (s) s.textContent = online ? (count ? `🟢 ${count} người` : "Trống") : "—";
    if (btn) btn.classList.toggle("has-ppl", online && count > 0);
  });
}

// ---------- Người chơi trong phòng ----------
function dvMyMeta() {
  const room = dv.room;
  const prefs = dvLoadPrefs();
  return {
    n: prefs.name || dv.autoName,
    d: prefs.duck,
    j: room ? room.joinedAt : Date.now(),
    c: room && room.creator ? 1 : 0,
    sp: room && room.spectate ? 1 : 0,
    rd: room && !room.spectate ? (room.readyRound || 0) : 0,
  };
}
function dvRefreshPlayers() {
  const room = dv.room;
  if (!room) return;
  const map = dv.pres[room.topic] || new Map();
  const list = [];
  map.forEach((metas, id) => {
    const m = metas[metas.length - 1] || {};
    list.push({
      id: dvStr(id, 40),
      n: dvCleanName(m.n) || "Vịt ẩn danh",
      d: dvInt(m.d, 0, DV_DUCKS.length - 1, 0),
      j: Number(m.j) || 0,
      c: room.pub ? 0 : m.c ? 1 : 0,
      sp: m.sp ? 1 : 0,
      rd: dvInt(m.rd, 0, 999999, 0),
    });
  });
  const me = dvMyMeta();
  const selfIdx = list.findIndex((p) => p.id === dv.id);
  if (selfIdx < 0) {
    list.push({ id: dv.id, n: me.n, d: me.d, j: me.j, c: room.pub ? 0 : me.c, sp: me.sp, rd: me.rd });
  } else {
    // Luôn dùng trạng thái sẵn sàng/chỉ chiếu mới nhất của chính mình để không nháy khi chờ presence echo.
    list[selfIdx].sp = me.sp;
    list[selfIdx].rd = me.rd;
  }
  list.sort((a, b) => (b.c - a.c) || (a.j - b.j) || (a.id < b.id ? -1 : 1));
  room.players = list;
  const prevHost = room.hostId;
  room.hostId = list[0].id;
  if (prevHost && prevHost !== room.hostId && room.hostId === dv.id && room.phase === "lobby") room.cdEnd = 0;
}
function dvIsHost() {
  return !!(dv.room && dv.room.hostId === dv.id);
}
function dvRacers() {
  return dv.room ? dv.room.players.filter((p) => !p.sp) : [];
}
function dvPlayerById(id) {
  return dv.room ? dv.room.players.find((p) => p.id === id) : null;
}
function dvReadyStats(room) {
  const racers = room ? room.players.filter((p) => !p.sp) : [];
  const nextR = room ? room.round + 1 : 1;
  const readyCount = racers.filter((p) => p.rd === nextR).length;
  const total = racers.length;
  return {
    racers,
    nextR,
    readyCount,
    total,
    allReady: total > 0 && readyCount === total,
    meReady: !!(room && !room.spectate && room.readyRound === nextR),
  };
}
function dvCanHostStart(room) {
  const { total, allReady } = dvReadyStats(room);
  if (!total) return false;
  if (room.pub) return total >= 2 && allReady;
  return total === 1 ? true : allReady;
}
function dvToggleReady() {
  const room = dv.room;
  if (!room || room.spectate || (room.phase !== "lobby" && room.phase !== "result")) return;
  const nextR = room.round + 1;
  room.readyRound = room.readyRound === nextR ? 0 : nextR;
  dvSfx(room.readyRound ? "ready" : "unready");
  dvSetMeta(room.topic, dvMyMeta());
  dvRefreshPlayers();
  if (room.phase === "lobby") dvRender();
  else if (room.phase === "result") dvRenderResultReady();
  dvSyncReadyCountdown();
}
function dvSyncReadyCountdown() {
  const room = dv.room;
  if (!room || !room.pub || !dvIsHost() || (room.phase !== "lobby" && room.phase !== "result")) return;
  const now = Date.now();
  const can = dvCanHostStart(room);
  if (can && !room.cdEnd && !room.building) {
    room.cdEnd = now + DV_READY_START_MS;
    dvCast("cd", { by: dv.id, ms: DV_READY_START_MS });
    if (room.phase === "lobby") dvRender(); else dvRenderResultReady();
  } else if (!can && room.cdEnd) {
    room.cdEnd = 0;
    dvCast("cd", { by: dv.id, ms: 0 });
    if (room.phase === "lobby") dvRender(); else dvRenderResultReady();
  } else if (room.cdEnd && now >= room.cdEnd) {
    room.cdEnd = 0;
    dvHostStart();
  }
}

// ---------- Bộ câu hỏi (chủ phòng soạn) ----------
function dvToneVariants(py) {
  const rev = {};
  Object.keys(DV_TONE_ROWS).forEach((base) => Array.from(DV_TONE_ROWS[base]).forEach((ch, t) => { rev[ch] = [base, t]; }));
  const chars = Array.from(py);
  const marks = chars.map((ch, i) => (rev[ch] ? i : -1)).filter((i) => i >= 0);
  if (!marks.length) return [];
  const out = new Set();
  for (let k = 0; k < 60 && out.size < 3; k++) {
    const c = chars.slice();
    const howMany = marks.length > 1 && Math.random() < 0.4 ? 2 : 1;
    dvShuffle(marks.slice()).slice(0, howMany).forEach((i) => {
      const [base, t] = rev[c[i]];
      let nt = Math.floor(Math.random() * 4);
      if (nt === t) nt = (nt + 1 + Math.floor(Math.random() * 3)) % 4;
      c[i] = Array.from(DV_TONE_ROWS[base])[nt];
    });
    const s = c.join("");
    if (s !== py) out.add(s);
  }
  return out.size === 3 ? Array.from(out) : [];
}
function dvToneless(py) {
  return String(py || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/gi, "").toLowerCase();
}
function dvLoadWords(lv) {
  const useBank = typeof wbkEnsureLevel === "function" && typeof wbkData === "function";
  const job = useBank ? wbkEnsureLevel(lv).catch(() => false) : Promise.resolve(false);
  return Promise.all([job, ensureHanVietData().catch(() => false)]).then(() => {
    const rows = useBank ? wbkData(lv) : null;
    if (rows && rows.length >= 40) {
      return rows.map((r) => ({ hz: String(r[0] || ""), py: String(r[1] || ""), vi: hvgMeaning(r[2]), ex: String(r[4] || ""), exVi: String(r[6] || "") }))
        .filter((w) => /^[一-鿿]{1,4}$/.test(w.hz) && w.py && w.vi);
    }
    // Dự phòng: từ vựng trong bài học (không có câu ví dụ).
    return hvgEnsureData(lv).then(() => hvgBuildPool(lv).map((w) => ({ hz: w.hz, py: w.py, vi: w.vi, ex: "", exVi: "" })));
  });
}
function dvMakeQuestion(type, w, words) {
  const hvParts = getHanVietParts(w.hz);
  const hv = hvParts.length && hvParts.every(Boolean) ? hvParts.join(" ").toUpperCase() : "";
  const len = Array.from(w.hz).length;
  const pickOthers = (test, n) => {
    const out = [];
    const start = Math.floor(Math.random() * words.length);
    for (let k = 0; k < words.length && out.length < n; k++) {
      const o = words[(start + k * 7919) % words.length];
      if (o && o.hz !== w.hz && test(o) && !out.some((x) => x.hz === o.hz || x.vi === o.vi)) out.push(o);
    }
    return out;
  };
  let opts = null;
  let s = "";
  let sv = "";
  if (type === "hv" || type === "nghia") {
    if (type === "hv" && !hv) return null;
    const others = pickOthers((o) => o.vi !== w.vi && Array.from(o.hz).length === len, 3);
    const more = others.length < 3 ? pickOthers((o) => o.vi !== w.vi && !others.includes(o), 3 - others.length) : [];
    opts = [w.vi].concat(others.concat(more).map((o) => o.vi));
  } else if (type === "chu" || type === "nghe") {
    const tl = dvToneless(w.py);
    const test = (o) => Array.from(o.hz).length === len && o.vi !== w.vi && (type !== "nghe" || dvToneless(o.py) !== tl);
    const others = pickOthers(test, 3);
    if (others.length < 3) return null;
    opts = [w.hz].concat(others.map((o) => o.hz));
  } else if (type === "thanh") {
    const v = dvToneVariants(w.py);
    if (v.length < 3) return null;
    opts = [w.py].concat(v);
  } else if (type === "cau") {
    const pos = w.ex.indexOf(w.hz);
    // Bỏ câu có từ đó xuất hiện 2 lần (lộ đáp án) hoặc câu quá dài.
    if (pos < 0 || w.ex.indexOf(w.hz, pos + w.hz.length) >= 0 || w.ex.length > 32) return null;
    s = w.ex.slice(0, pos) + "＿＿" + w.ex.slice(pos + w.hz.length);
    sv = w.exVi;
    const others = pickOthers((o) => Array.from(o.hz).length === len && !w.ex.includes(o.hz), 3);
    if (others.length < 3) return null;
    opts = [w.hz].concat(others.map((o) => o.hz));
  }
  if (!opts || opts.length !== 4 || new Set(opts).size !== 4) return null;
  dvShuffle(opts);
  const answer = type === "hv" || type === "nghia" ? w.vi : type === "thanh" ? w.py : w.hz;
  return { k: type, z: w.hz, py: w.py, vi: w.vi, hv, s, sv, o: opts, a: opts.indexOf(answer) };
}
function dvBuildQuestions(st) {
  return dvLoadWords(st.lv).then((words) => {
    if (!words || words.length < 20) return [];
    const n = Math.min(60, st.g + 25);
    const order = dvShuffle(words.slice());
    const qs = [];
    let types = [];
    let wi = 0;
    for (let guard = 0; qs.length < n && guard < n * 12; guard++) {
      if (!types.length) types = dvShuffle(st.t.slice());
      const type = types[types.length - 1];
      const w = order[wi % order.length];
      wi += 1;
      const q = dvMakeQuestion(type, w, words);
      if (q) { qs.push(q); types.pop(); }
    }
    return qs;
  });
}
// Kiểm tra bộ câu nhận từ máy khác (không tin cậy).
function dvCleanQuestions(qs) {
  if (!Array.isArray(qs) || !qs.length || qs.length > 60) return null;
  const out = [];
  for (const q of qs) {
    if (!q || typeof q !== "object" || !DV_TYPE_IDS.includes(q.k) || !Array.isArray(q.o) || q.o.length !== 4) return null;
    const a = Number(q.a);
    if (!Number.isInteger(a) || a < 0 || a > 3) return null;
    out.push({ k: q.k, z: dvStr(q.z, 8), py: dvStr(q.py, 40), vi: dvStr(q.vi, 60), hv: dvStr(q.hv, 40), s: dvStr(q.s, 40), sv: dvStr(q.sv, 120), o: q.o.map((x) => dvStr(x, 60)), a });
  }
  return out;
}
function dvCleanSettings(st, lvFallback) {
  const o = st && typeof st === "object" ? st : {};
  const t = Array.isArray(o.t) ? o.t.filter((x) => DV_TYPE_IDS.includes(x)) : [];
  return {
    lv: [1, 2, 3, 4].includes(o.lv) ? o.lv : lvFallback || 1,
    g: DV_GOALS.includes(o.g) || o.g === DV_PUBLIC_GOAL ? o.g : 15,
    sec: DV_TIMES.includes(o.sec) ? o.sec : 120,
    t: t.length ? Array.from(new Set(t)) : DV_TYPE_IDS.slice(),
  };
}

// ---------- Vào / rời phòng ----------
function dvEnterRoom(opts) {
  dvLeaveRoom(true);
  const prefs = dvLoadPrefs();
  const pub = !!opts.pub;
  const lv = pub ? opts.lv : prefs.lv;
  const code = pub ? "" : opts.code;
  dv.room = {
    pub, lv, code, creator: !!opts.creator, spectate: false,
    topic: DV_TOPIC + dv.ns + (pub ? "chung-" + lv : code),
    joinedAt: Date.now(), phase: "lobby", round: 0, readyRound: 0,
    st: pub ? { lv, g: DV_PUBLIC_GOAL, sec: DV_PUBLIC_SEC, t: DV_TYPE_IDS.slice() } : { lv: prefs.lv, g: prefs.g, sec: prefs.sec, t: prefs.t.slice() },
    players: [], hostId: "", race: null, totals: new Map(), cdEnd: 0, err: "", building: false, resultAt: 0,
  };
  dv.screen = "room";
  dvRefreshPlayers();
  dvWant(dv.room.topic, dvMyMeta());
  dvSetMeta(dvHallTopic(), dvHallMeta());
  dvStartTick();
  dvRender();
}
function dvLeaveRoom(silent) {
  const room = dv.room;
  if (!room) return;
  dvStopBgm();
  dvUnwant(room.topic);
  dv.room = null;
  dv.screen = "menu";
  clearTimeout(dv.lockTimer);
  dvSetMeta(dvHallTopic(), dvHallMeta());
  if (!silent) dvRender();
}
function dvOnRoomJoined() {
  dvCast("hello", { id: dv.id });
  dvRender();
}

// ---------- Nhận tin trong phòng ----------
function dvOnCast(event, p) {
  const room = dv.room;
  if (!room) return;
  dvRefreshPlayers();
  // Tin điều khiển chỉ nhận từ chủ phòng; người gửi chưa có trong danh sách presence (presence đến trễ vài giây) cũng nhận.
  const fromHost = typeof p.by === "string" && (p.by === room.hostId || !room.players.some((x) => x.id === p.by));
  if (event === "hello") {
    if (dvIsHost() && typeof p.id === "string") dvSendSync(p.id);
  } else if (event === "sync") {
    if (p.to !== dv.id) return;
    dvApplySync(p);
  } else if (event === "set") {
    if (!fromHost || room.pub || room.phase !== "lobby") return;
    room.st = dvCleanSettings(p.st, room.lv);
    if (room.readyRound) {
      room.readyRound = 0;
      dvSetMeta(room.topic, dvMyMeta());
      dvRefreshPlayers();
    }
    dvRender();
  } else if (event === "start") {
    if (room.phase === "race" && room.race && Number(p.r) <= room.race.r) return;
    const qs = dvCleanQuestions(p.qs);
    if (!qs) return;
    dvCommitRound();
    room.st = dvCleanSettings(p.st, room.lv);
    dvBeginRace(dvInt(p.r, 1, 99999, room.round + 1), qs, 0);
  } else if (event === "p") {
    dvOnProgress(p);
  } else if (event === "cd") {
    if (!fromHost || (room.phase !== "lobby" && room.phase !== "result")) return;
    const ms = dvInt(p.ms, 0, 60000, 0);
    room.cdEnd = ms ? Date.now() + ms : 0;
    if (room.phase === "lobby") dvRender();
    else dvRenderResultReady();
  } else if (event === "lobby") {
    if (!fromHost) return;
    dvBackToLobby();
  } else if (event === "re") {
    dvShowReaction(p);
  }
}
function dvSendSync(toId) {
  const room = dv.room;
  const race = room.race;
  const now = Date.now();
  const payload = { to: toId, by: dv.id, ph: room.phase, r: room.round, st: room.st, cd: room.cdEnd ? Math.max(0, room.cdEnd - now) : 0, tot: dvTotalsArray() };
  if (race && room.phase === "race") {
    payload.race = { r: race.r, qs: race.qs, left: Math.max(0, race.endAt - now), prog: dvProgArray(race) };
  }
  dvCast("sync", payload);
}
function dvApplySync(p) {
  const room = dv.room;
  room.st = dvCleanSettings(p.st, room.lv);
  if (Array.isArray(p.tot) && !room.totals.size) {
    p.tot.slice(0, 200).forEach((t) => {
      if (!Array.isArray(t) || typeof t[0] !== "string") return;
      room.totals.set(t[0].slice(0, 40), { pts: dvInt(t[1], 0, 1e6, 0), n: dvCleanName(t[2]) || "Vịt", d: dvInt(t[3], 0, DV_DUCKS.length - 1, 0), wins: dvInt(t[4], 0, 9999, 0) });
    });
  }
  if (p.ph === "race" && p.race && typeof p.race === "object") {
    const r = dvInt(p.race.r, 1, 99999, 1);
    if (room.race && room.race.r === r) { dvMergeProg(p.race.prog); dvRenderTrack(); return; }
    const qs = dvCleanQuestions(p.race.qs);
    const left = dvInt(p.race.left, 0, 600000, 0);
    if (!qs || left < 3000) return;
    dvBeginRace(r, qs, left);
    dvMergeProg(p.race.prog);
    dvRenderTrack();
  } else if ((p.ph === "lobby" || p.ph === "result") && (room.phase === "lobby" || room.phase === "result")) {
    const syncRound = dvInt(p.r, 0, 99999, 0);
    if (syncRound > room.round) {
      room.round = syncRound;
      if (room.readyRound && room.readyRound <= room.round) {
        room.readyRound = 0;
        dvSetMeta(room.topic, dvMyMeta());
        dvRefreshPlayers();
      }
    }
    const cd = dvInt(p.cd, 0, 60000, 0);
    room.cdEnd = cd ? Date.now() + cd : 0;
    if (room.phase === "lobby") dvRender();
    else dvRenderResultReady();
  }
}

// ---------- Ván đua ----------
function dvBeginRace(r, qs, lateLeftMs) {
  const room = dv.room;
  const now = Date.now();
  const late = lateLeftMs > 0;
  const watch = room.spectate || (late && lateLeftMs < DV_LATE_JOIN_MIN_MS);
  const t0 = now + (late ? 1500 : 3500);
  room.phase = "race";
  room.round = r;
  room.cdEnd = 0;
  room.readyRound = 0;
  dvSetMeta(room.topic, dvMyMeta());
  room.race = {
    r, qs, g: room.st.g, t0, endAt: late ? now + lateLeftMs : t0 + room.st.sec * 1000, watch, late,
    me: { i: 0, c: 0, w: 0, f: 0, chosen: null, lockUntil: 0, wrong: [], streak: 0 },
    prog: new Map(), committed: false, xpDone: false, sentAt: 0, sendTimer: 0, endedAt: 0, spoke: -1,
    lastCdNum: 0, bgmStarted: false,
  };
  dvRender();
}
function dvMyProg() {
  const race = dv.room.race;
  const me = dvMyMeta();
  return { id: dv.id, r: race.r, c: race.me.c, w: race.me.w, f: race.me.f, n: me.n, d: me.d };
}
function dvProgInterval() {
  const n = Math.max(1, dvRacers().length);
  return Math.min(6000, (250 + n * 110) * dv.slow);
}
function dvQueueProg(now) {
  const race = dv.room && dv.room.race;
  if (!race || race.watch) return;
  const send = () => {
    race.sendTimer = 0;
    race.sentAt = Date.now();
    dvCast("p", dvMyProg());
  };
  if (now || Date.now() - race.sentAt >= dvProgInterval()) { clearTimeout(race.sendTimer); send(); return; }
  if (!race.sendTimer) race.sendTimer = setTimeout(send, dvProgInterval() - (Date.now() - race.sentAt));
}
function dvOnProgress(p) {
  const race = dv.room.race;
  if (!race || typeof p.id !== "string" || p.id === dv.id || dvInt(p.r, 0, 99999, -1) !== race.r) return;
  const id = p.id.slice(0, 40);
  const cur = race.prog.get(id);
  const c = dvInt(p.c, 0, race.g, 0);
  const next = { c, w: dvInt(p.w, 0, 999, 0), f: c >= race.g ? dvInt(p.f, 1, 3600000, 1) : 0, n: dvCleanName(p.n) || "Vịt", d: dvInt(p.d, 0, DV_DUCKS.length - 1, 0) };
  if (cur && cur.f && !next.f) return;
  if (cur && cur.c > next.c) return;
  race.prog.set(id, next);
  if (dv.room.phase === "race") dvRenderTrack();
  else if (dv.room.phase === "result") dvRender();
}
function dvProgArray(race) {
  const arr = [];
  race.prog.forEach((v, id) => arr.push([id, v.c, v.w, v.f, v.n, v.d]));
  if (!race.watch) arr.push([dv.id, race.me.c, race.me.w, race.me.f, dvMyMeta().n, dvMyMeta().d]);
  return arr.slice(0, 200);
}
function dvMergeProg(arr) {
  if (!Array.isArray(arr)) return;
  arr.slice(0, 200).forEach((t) => {
    if (Array.isArray(t)) dvOnProgress({ id: t[0], r: dv.room.race.r, c: t[1], w: t[2], f: t[3], n: t[4], d: t[5] });
  });
}
// Làn đua: người đang có mặt (không chỉ xem) + người đã gửi tiến độ.
function dvLanes() {
  const room = dv.room;
  const race = room.race;
  const lanes = [];
  const seen = new Set();
  room.players.forEach((pl) => {
    if (pl.sp) return;
    if (pl.id === dv.id && race && race.watch) return;
    seen.add(pl.id);
    lanes.push({ id: pl.id, n: pl.n, d: pl.d, c: 0, w: 0, f: 0, here: true });
  });
  if (race) {
    race.prog.forEach((v, id) => {
      if (!seen.has(id)) { seen.add(id); lanes.push({ id, n: v.n, d: v.d, c: 0, w: 0, f: 0, here: false }); }
    });
    lanes.forEach((l) => {
      if (l.id === dv.id && !race.watch) Object.assign(l, { c: race.me.c, w: race.me.w, f: race.me.f });
      else {
        const v = race.prog.get(l.id);
        if (v) Object.assign(l, { c: v.c, w: v.w, f: v.f, n: v.n || l.n, d: v.d });
      }
    });
  }
  return lanes;
}
function dvRanking() {
  const lanes = dvLanes().filter((l) => l.here || l.c > 0 || l.f > 0);
  lanes.sort((a, b) => {
    if (!!a.f !== !!b.f) return a.f ? -1 : 1;
    if (a.f && b.f && a.f !== b.f) return a.f - b.f;
    return (b.c - a.c) || (a.w - b.w) || (a.n < b.n ? -1 : 1);
  });
  let fin = 0;
  lanes.forEach((l, i) => {
    l.rank = i + 1;
    l.bonus = l.f ? (fin < DV_BONUS.length ? DV_BONUS[fin] : 10) : 0;
    if (l.f) fin += 1;
    l.pts = l.c * 10 + l.bonus;
  });
  return lanes;
}
function dvAnswer(i) {
  const room = dv.room;
  const race = room && room.race;
  if (!race || room.phase !== "race" || race.watch || race.me.f) return;
  const now = Date.now();
  if (now < race.t0 || now < race.me.lockUntil || race.me.chosen !== null) return;
  const me = race.me;
  const q = race.qs[me.i % race.qs.length];
  const right = i === q.a;
  me.chosen = i;
  if (right) {
    me.c += 1;
    me.streak += 1;
    if (me.c >= race.g) me.f = Math.max(1, now - race.t0);
  } else {
    me.w += 1;
    me.streak = 0;
    if (me.wrong.length < 30) me.wrong.push(q);
  }
  const lock = right ? DV_RIGHT_LOCK_MS : DV_WRONG_LOCK_MS;
  me.lockUntil = now + lock;
  dvQueueProg(!!me.f);
  if (me.f) setTimeout(() => dvQueueProg(true), 1200);
  if (right) {
    dvSfx("ok", me.streak);
    if (me.f) dvSfx("finish");
  } else {
    dvSfx("bad");
  }
  dvRenderQuestion();
  dvRenderTrack();
  const myDuck = document.querySelector("#dvTrack .tdh-dv-lane.is-me .tdh-dv-duck");
  if (myDuck) {
    myDuck.classList.remove("is-boost", "is-stun");
    void myDuck.offsetWidth;
    myDuck.classList.add(right ? "is-boost" : "is-stun");
    setTimeout(() => myDuck.classList.remove("is-boost", "is-stun"), 450);
  }
  if (!right && q.k !== "nghe") { dvDuckBgm(2200); try { speak(q.z); } catch (e) {} }
  clearTimeout(dv.lockTimer);
  dv.lockTimer = setTimeout(() => {
    if (!dv.room || dv.room.race !== race || room.phase !== "race") return;
    me.chosen = null;
    if (!me.f) me.i += 1;
    dvRenderQuestion();
  }, lock);
}
function dvEndRace() {
  const room = dv.room;
  const race = room.race;
  if (!race || room.phase !== "race") return;
  dvStopBgm();
  room.phase = "result";
  room.resultAt = Date.now();
  room.cdEnd = 0;
  room.readyRound = 0;
  race.endedAt = Date.now();
  clearTimeout(dv.lockTimer);
  dvSetMeta(room.topic, dvMyMeta());
  if (!race.watch) dvQueueProg(true);
  dvGrantXp();
  dvSfx(!race.watch && race.won ? "win" : "end");
  dvRender();
}
function dvGrantXp() {
  const race = dv.room.race;
  if (!race || race.xpDone || race.watch) return;
  race.xpDone = true;
  const prefs = dvLoadPrefs();
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) { prefs.xpDay = today; prefs.xpCount = 0; }
  race.xpGain = 0;
  if (race.me.c > 0) {
    prefs.races += 1;
    if (prefs.xpCount < DV_DAILY_XP_RACES) {
      prefs.xpCount += 1;
      race.xpGain = Math.min(DV_XP_MAX, race.me.c);
      addXp(race.xpGain);
    }
  }
  const top = dvRanking()[0];
  if (top && top.id === dv.id && dvLanes().length > 1) { prefs.wins += 1; race.won = true; }
  dvSavePrefs(prefs);
}
function dvCommitRound() {
  const room = dv.room;
  const race = room && room.race;
  if (!race || race.committed) return;
  race.committed = true;
  dvRanking().forEach((l, i) => {
    const t = room.totals.get(l.id) || { pts: 0, n: l.n, d: l.d, wins: 0 };
    t.pts += l.pts;
    t.n = l.n;
    t.d = l.d;
    if (i === 0) t.wins += 1;
    room.totals.set(l.id, t);
  });
}
function dvTotalsArray() {
  const arr = [];
  dv.room.totals.forEach((t, id) => arr.push([id, t.pts, t.n, t.d, t.wins]));
  return arr.slice(0, 200);
}
function dvBackToLobby() {
  const room = dv.room;
  if (!room) return;
  dvStopBgm();
  dvCommitRound();
  room.phase = "lobby";
  room.race = null;
  room.cdEnd = 0;
  room.readyRound = 0;
  dvSetMeta(room.topic, dvMyMeta());
  dvRender();
}
function dvHostStart() {
  const room = dv.room;
  if (!room || !dvIsHost() || room.building || room.phase === "race" || !dvCanHostStart(room)) return;
  room.building = true;
  if (room.phase === "lobby") dvRender();
  else if (room.phase === "result") dvRenderResultReady();
  const st = Object.assign({}, room.st);
  dvBuildQuestions(st).then((qs) => {
    room.building = false;
    if (dv.room !== room || !dvIsHost()) return;
    if (!qs.length) { room.err = "Chưa tải được từ vựng. Kiểm tra mạng rồi thử lại."; dvRender(); return; }
    dvCommitRound();
    const r = room.round + 1;
    dvCast("start", { by: dv.id, r, qs, st });
    dvBeginRace(r, qs, 0);
  }).catch(() => { room.building = false; room.err = "Lỗi soạn câu hỏi."; dvRender(); });
}

// ---------- Nhịp đồng hồ ----------
function dvStartTick() {
  if (dv.tick) return;
  dv.tick = setInterval(dvOnTick, 200);
}
function dvStopTick() {
  clearInterval(dv.tick);
  dv.tick = 0;
}
function dvOnTick() {
  const room = dv.room;
  if (!room) return;
  const now = Date.now();
  if (room.phase === "lobby" || room.phase === "result") {
    dvSyncReadyCountdown();
    const cdEl = document.getElementById("dvCd");
    if (cdEl && room.cdEnd) cdEl.textContent = String(Math.max(0, Math.ceil((room.cdEnd - now) / 1000)));
    return;
  }
  if (room.phase === "race") {
    const race = room.race;
    const cdBig = document.getElementById("dvGo");
    if (now < race.t0) {
      const num = Math.min(3, Math.ceil((race.t0 - now) / 1000));
      if (cdBig) { cdBig.textContent = String(num); cdBig.classList.remove("hidden"); }
      if (race.lastCdNum !== num) {
        race.lastCdNum = num;
        dvSfx("tick");
      }
    } else {
      if (cdBig && !cdBig.classList.contains("hidden")) {
        cdBig.classList.add("hidden");
        dvRenderQuestion();
      }
      if (!race.bgmStarted) {
        race.bgmStarted = true;
        dvSfx("go");
        dvStartBgm();
      }
    }
    const left = Math.max(0, race.endAt - Math.max(now, race.t0));
    const tEl = document.getElementById("dvTimeLeft");
    if (tEl) {
      const s = Math.ceil(left / 1000);
      tEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      tEl.classList.toggle("is-low", s <= 10);
    }
    if (now >= race.endAt) { dvEndRace(); return; }
    // Kết thúc sớm khi mọi người đang có mặt đều đã về đích.
    const lanes = dvLanes().filter((l) => l.here);
    if (now > race.t0 + 2000 && lanes.length && lanes.every((l) => l.f > 0)) dvEndRace();
    return;
  }
}

// ---------- Cảm xúc ----------
function dvSendReaction(idx) {
  const now = Date.now();
  if (now - dv.lastReact < 1200) return;
  dv.lastReact = now;
  const me = dvMyMeta();
  const p = { id: dv.id, e: idx, n: me.n, d: me.d };
  dvCast("re", p);
  dvShowReaction(p);
}
function dvShowReaction(p) {
  const e = DV_REACTS[dvInt(p.e, 0, DV_REACTS.length - 1, 0)];
  const id = typeof p.id === "string" ? p.id.slice(0, 40) : "";
  const now = Date.now();
  const hist = (dv.reactLog[id] || []).filter((t) => now - t < 5000);
  if (hist.length >= 3) return;
  hist.push(now);
  dv.reactLog[id] = hist;
  const layer = document.getElementById("dvBubbles");
  if (!layer) return;
  dvSfx("react");
  const b = document.createElement("div");
  b.className = "tdh-dv-bubble";
  b.style.left = 8 + Math.floor(Math.random() * 70) + "%";
  b.style.setProperty("--duck", DV_DUCKS[dvInt(p.d, 0, DV_DUCKS.length - 1, 0)]);
  b.innerHTML = `<b>${e}</b><span>${escapeHtml(dvCleanName(p.n) || "Vịt")}</span>`;
  layer.appendChild(b);
  setTimeout(() => b.remove(), 2600);
}

// ---------- Giao diện ----------
function dvIsOpen() {
  const m = document.getElementById("duaVitModal");
  return !!(m && !m.classList.contains("hidden"));
}
function openDuaVitModal(opts) {
  const m = document.getElementById("duaVitModal");
  if (!m || !dv) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  if (typeof closeHvGameModal === "function") closeHvGameModal();
  if (typeof closeLoiDaiModal === "function") closeLoiDaiModal();
  m.classList.remove("hidden");
  dvSyncSoundBtns();
  if (!dv.want[dvHallTopic()]) dvWant(dvHallTopic(), dvHallMeta());
  if (opts && opts.code) {
    const prefs = dvLoadPrefs();
    if (!prefs.name) { dv.screen = "menu"; dv.pendingCode = opts.code; dvRender(); return; }
    dvEnterRoom({ code: opts.code });
    return;
  }
  if (!dv.room) dv.screen = "menu";
  dvRender();
}
function closeDuaVitModal() {
  const m = document.getElementById("duaVitModal");
  if (!m || m.classList.contains("hidden")) return;
  m.classList.add("hidden");
  dvStopBgm();
  dvLeaveRoom(true);
  dvStopTick();
  dvDisconnect();
}
function dvRenderNet() {
  const el = document.getElementById("dvNet");
  if (el) {
    el.className = "tdh-dv-net is-" + dv.net;
    el.textContent = dv.net === "on" ? "● Đã kết nối" : dv.net === "retry" ? "● Đang nối lại…" : dv.net === "fail" ? "● Mất kết nối" : "● Đang nối…";
  }
  dvUpdateHallCounts();
}
function dvMenuHtml() {
  const prefs = dvLoadPrefs();
  const ducks = DV_DUCKS.map((c, i) => `<button type="button" class="tdh-dv-swatch${i === prefs.duck ? " is-on" : ""}" data-dv-duck="${i}" aria-label="Màu vịt ${i + 1}" style="--duck:${c}">${dvDuckSvg(c, 26)}</button>`).join("");
  const pubs = [1, 2, 3, 4].map((lv) => `<button type="button" class="tdh-dv-pub is-l${lv}" data-dv-pub="${lv}"><strong>HSK ${lv}</strong><span id="dvPubNum${lv}">—</span></button>`).join("");
  const pending = dv.pendingCode ? `<p class="tdh-dv-note is-info">Mời vào phòng <b>${escapeHtml(dv.pendingCode)}</b> — nhập tên rồi bấm <b>Vào →</b></p>` : "";
  return `
    ${pending}
    <div class="tdh-dv-profile">
      <div class="tdh-dv-profile-top">
        <div class="tdh-dv-avatar-pill" style="--duck:${DV_DUCKS[prefs.duck]}" aria-hidden="true">${dvDuckSvg(DV_DUCKS[prefs.duck], 38)}</div>
        <label class="tdh-dv-namebox">
          <input type="text" id="dvNameInput" maxlength="16" placeholder="Tên của bạn…" aria-label="Tên của bạn" value="${escapeHtml(prefs.name)}" autocomplete="nickname">
        </label>
        <span id="dvOnlineNum" class="tdh-dv-online">Đang nối…</span>
      </div>
      <div class="tdh-dv-swatches" role="group" aria-label="Chọn màu vịt">${ducks}</div>
    </div>
    <div class="tdh-dv-modes">
      <section class="tdh-dv-mode-card">
        <div class="tdh-dv-mode-head">
          <h4>🌊 Phòng chung</h4>
          <span>Chọn cấp HSK</span>
        </div>
        <div class="tdh-dv-pubs">${pubs}</div>
      </section>
      <section class="tdh-dv-mode-card">
        <div class="tdh-dv-mode-head">
          <h4>🏠 Phòng riêng</h4>
          <span>Bạn bè · lớp học</span>
        </div>
        <button type="button" class="btn-pill primary tdh-dv-create-btn" data-dv-create>＋ Tạo phòng mới</button>
        <div class="tdh-dv-divider"><span>hoặc nhập mã</span></div>
        <div class="tdh-dv-joinbox">
          <input type="text" id="dvCodeInput" class="tdh-dv-code-in" maxlength="5" placeholder="MÃ 5 KÝ TỰ" value="${escapeHtml(dv.pendingCode || "")}" autocomplete="off" spellcheck="false" aria-label="Mã phòng">
          <button type="button" class="btn-pill primary" data-dv-join>Vào →</button>
        </div>
        <p class="tdh-dv-err" id="dvMenuErr" aria-live="polite"></p>
      </section>
    </div>
    <div class="tdh-dv-footbar">
      <div class="tdh-dv-foot-stat">
        ${prefs.races ? `<span>🏁 ${prefs.races} ván · 🏆 ${prefs.wins} thắng</span>` : ""}
        <span class="tdh-dv-net is-${dv.net}" id="dvNet"></span>
      </div>
      <div class="tdh-dv-foot-links">
        <button type="button" class="tdh-dv-pilllink" data-open-hvgame>⚡ Thử thách 10 câu</button>
        <button type="button" class="tdh-dv-pilllink" data-open-loidai>⚔️ Lôi đài</button>
      </div>
    </div>`;
}
function dvSettingsHtml(room, canEdit) {
  const st = room.st;
  const chip = (attr, val, on, label) => canEdit
    ? `<button type="button" class="tdh-dv-chip${on ? " is-on" : ""}" ${attr}="${val}">${label}</button>`
    : `<span class="tdh-dv-chip${on ? " is-on" : ""} is-ro">${label}</span>`;
  const lv = [1, 2, 3, 4].map((n) => chip("data-dv-set-lv", n, st.lv === n, "HSK " + n)).join("");
  const goals = DV_GOALS.map((g) => chip("data-dv-set-g", g, st.g === g, g + " câu")).join("");
  const times = DV_TIMES.map((s) => chip("data-dv-set-sec", s, st.sec === s, s < 120 ? "1,5 phút" : s / 60 + " phút")).join("");
  const types = DV_TYPES.map(([id, zh, vi]) => chip("data-dv-set-t", id, st.t.includes(id), `<b class="zh">${zh}</b> ${vi}`)).join("");
  return `
    <div class="tdh-dv-settings">
      <div><span>Cấp</span><div class="tdh-dv-chips">${lv}</div></div>
      <div><span>Đích</span><div class="tdh-dv-chips">${goals}</div></div>
      <div><span>Thời gian</span><div class="tdh-dv-chips">${times}</div></div>
      <div><span>Dạng câu</span><div class="tdh-dv-chips">${types}</div></div>
    </div>`;
}
function dvRoomHeadHtml(room) {
  const title = room.pub ? `🌊 Phòng chung HSK ${room.lv}` : `🏠 Phòng <b class="tdh-dv-code">${escapeHtml(room.code)}</b>`;
  const joined = dv.joins[room.topic] && dv.joins[room.topic].ok;
  return `
    <div class="tdh-dv-head">
      <div class="tdh-dv-title">${title}<span class="tdh-dv-count">${room.players.length} người${joined ? "" : " · đang vào phòng…"}</span></div>
      <button type="button" class="btn-pill" data-dv-leave>← Rời phòng</button>
    </div>
    ${room.err ? `<p class="tdh-dv-note is-bad">${escapeHtml(room.err)}</p>` : ""}`;
}
function dvReactBarHtml() {
  return `<div class="tdh-dv-reacts" role="group" aria-label="Thả cảm xúc">${DV_REACTS.map((e, i) => `<button type="button" data-dv-react="${i}" aria-label="Thả ${e}">${e}</button>`).join("")}</div>`;
}
function dvLobbyHtml(room) {
  const host = dvIsHost();
  const { nextR, readyCount, total, allReady, meReady } = dvReadyStats(room);
  const canStart = dvCanHostStart(room);
  const players = room.players.map((p) => `
    <li class="${p.id === dv.id ? "is-me" : ""}${p.sp ? " is-sp" : ""}">
      ${dvDuckSvg(DV_DUCKS[p.d], 34)}
      <span>${escapeHtml(p.n)}${p.id === dv.id ? " (bạn)" : ""}</span>
      ${p.id === room.hostId ? `<i title="Chủ phòng">👑</i>` : ""}${p.sp ? `<i title="Chỉ chiếu">📺</i>` : `<em class="tdh-dv-ready-tag ${p.rd === nextR ? "is-ok" : "is-wait"}">${p.rd === nextR ? "✓ Sẵn sàng" : "Chưa"}</em>`}
    </li>`).join("");
  const readyBtn = room.spectate ? "" : `<button type="button" class="btn-pill tdh-dv-ready-btn${meReady ? " is-ready" : ""}" data-dv-ready>${meReady ? "✓ Đã sẵn sàng" : "🙋 Sẵn sàng"}</button>`;
  let action = "";
  if (room.pub) {
    const status = room.cdEnd
      ? `<div class="tdh-dv-cdbox">Tất cả đã sẵn sàng! Xuất phát sau <b id="dvCd">${Math.max(1, Math.ceil((room.cdEnd - Date.now()) / 1000))}</b>s…</div>`
      : total < 2
      ? `<div class="tdh-dv-cdbox is-wait">Đang chờ thêm người (cần tối thiểu 2 người) · Sẵn sàng: <b>${readyCount}/${total}</b></div>`
      : `<div class="tdh-dv-cdbox is-wait">Sẵn sàng: <b>${readyCount}/${total}</b> — Chỉ xuất phát khi tất cả cùng bấm Sẵn sàng</div>`;
    action = `<div class="tdh-dv-ready-bar">${readyBtn}${status}</div>`;
  } else if (host) {
    const note = total >= 2 && !allReady ? `<p class="tdh-dv-hint">Cần tất cả <b>${readyCount}/${total}</b> người bấm Sẵn sàng mới xuất phát được.</p>` : "";
    action = `
      <div class="tdh-dv-row">
        ${readyBtn}
        <button type="button" class="btn-pill primary tdh-dv-start" data-dv-start ${room.building || !canStart ? "disabled" : ""}>${room.building ? "Đang soạn câu…" : total === 1 ? "🏁 Xuất phát" : `🏁 Xuất phát (${readyCount}/${total})`}</button>
        <label class="tdh-dv-check"><input type="checkbox" data-dv-spectate ${room.spectate ? "checked" : ""}> 📺 Chỉ chiếu (giáo viên)</label>
      </div>${note}`;
  } else {
    const status = allReady
      ? `<div class="tdh-dv-cdbox">Tất cả đã sẵn sàng (${readyCount}/${total}) — chờ chủ phòng Xuất phát…</div>`
      : `<div class="tdh-dv-cdbox is-wait">Sẵn sàng: <b>${readyCount}/${total}</b> — đợi mọi người bấm Sẵn sàng…</div>`;
    action = `<div class="tdh-dv-ready-bar">${readyBtn}${status}</div>`;
  }
  const invite = room.pub ? "" : `
    <div class="tdh-dv-invite">
      <span>Mã <b class="tdh-dv-code">${escapeHtml(room.code)}</b></span>
      <input type="text" id="dvLinkBox" readonly value="${escapeHtml(dvRoomLink(room.code))}" aria-label="Link phòng">
      <button type="button" class="btn-pill" data-dv-copy>📋 Sao chép</button>
      ${navigator.share ? `<button type="button" class="btn-pill" data-dv-share>📤 Chia sẻ</button>` : ""}
      <span class="tdh-dv-copied" id="dvCopied" aria-live="polite"></span>
    </div>`;
  const totals = dvTotalsHtml(room);
  return `
    ${invite}
    ${room.pub ? `<p class="tdh-dv-hint">Đích ${room.st.g} câu · ${room.st.sec / 60} phút · 6 dạng câu.</p>` : dvSettingsHtml(room, host)}
    <ul class="tdh-dv-players">${players}</ul>
    ${action}
    ${totals}`;
}
function dvTotalsHtml(room) {
  if (!room.totals.size) return "";
  const arr = Array.from(room.totals.entries()).sort((a, b) => b[1].pts - a[1].pts).slice(0, 10);
  return `<div class="tdh-dv-totals"><strong>Bảng tổng của phòng (${room.round} ván)</strong><ol>${arr.map(([id, t]) => `
    <li class="${id === dv.id ? "is-me" : ""}">${dvDuckSvg(DV_DUCKS[t.d], 22)}<span>${escapeHtml(t.n)}</span><b>${t.pts}</b>${t.wins ? `<i>🏆×${t.wins}</i>` : ""}</li>`).join("")}</ol></div>`;
}
function dvRaceHtml(room) {
  const race = room.race;
  const watchNote = race.watch
    ? `<p class="tdh-dv-note is-info">${room.spectate ? "📺 Chế độ chiếu: bạn đang xem cả lớp đua." : "Ván này đã chạy gần hết — bạn xem trước, ván sau vào đua nhé!"}</p>`
    : race.late ? `<p class="tdh-dv-note is-info">Bạn vào giữa ván — đua luôn với thời gian còn lại!</p>` : "";
  return `
    <div class="tdh-dv-bar">
      <span class="tdh-dv-pill">🏁 Đích <b>${race.g}</b></span>
      <span class="tdh-dv-time" id="dvTimeLeft">—</span>
      ${race.watch ? `<span class="tdh-dv-pill">📺 Đang xem</span>` : `<span class="tdh-dv-hud-r"><span class="tdh-dv-streak${race.me.streak >= 2 ? "" : " hidden"}" id="dvStreak">${race.me.streak >= 2 ? "🔥 ×" + race.me.streak : ""}</span><span class="tdh-dv-pill">Bạn <b id="dvMyC">${race.me.c}</b>/${race.g}</span></span>`}
    </div>
    ${watchNote}
    <div class="tdh-dv-track${race.watch ? " is-big" : ""}" id="dvTrack"></div>
    <div class="tdh-dv-qwrap">
      <div class="tdh-dv-go hidden" id="dvGo" aria-live="assertive"></div>
      <div id="dvQ"></div>
    </div>`;
}
function dvQuestionHtml(race) {
  if (race.watch) return "";
  const me = race.me;
  if (me.f) {
    return `<div class="tdh-dv-done">🏁 Về đích sau <b>${(me.f / 1000).toFixed(1)}</b> giây! Chờ mọi người…</div>`;
  }
  const q = race.qs[me.i % race.qs.length];
  const answered = me.chosen !== null;
  const now = Date.now();
  const ready = now >= race.t0;
  const typeInfo = DV_TYPES.find((t) => t[0] === q.k) || DV_TYPES[0];
  const optZh = q.k === "chu" || q.k === "nghe" || q.k === "cau";
  const isLong = Array.from(q.z || "").length >= 3;
  let prompt = "";
  if (q.k === "hv") {
    prompt = `<div class="tdh-dv-hanzi-stage"><div class="tdh-dv-word zh${isLong ? " is-long" : ""}">${escapeHtml(q.z)}</div></div><div class="tdh-dv-hvline">Hán-Việt: ${escapeHtml(q.hv)}</div><div class="tdh-dv-ask">Nghĩa tiếng Việt là?</div>`;
  } else if (q.k === "nghia") {
    prompt = `<div class="tdh-dv-hanzi-stage"><div class="tdh-dv-word zh${isLong ? " is-long" : ""}">${escapeHtml(q.z)}</div></div><div class="tdh-dv-pyline">${escapeHtml(q.py)}</div><div class="tdh-dv-ask">Nghĩa là gì?</div>`;
  } else if (q.k === "chu") {
    prompt = `<div class="tdh-dv-vi">${escapeHtml(q.vi)}</div><div class="tdh-dv-ask">Chữ Hán nào mang nghĩa này?</div>`;
  } else if (q.k === "thanh") {
    prompt = `<div class="tdh-dv-hanzi-stage"><div class="tdh-dv-word zh${isLong ? " is-long" : ""}">${escapeHtml(q.z)}</div></div><div class="tdh-dv-ask">Chọn thanh điệu · <small>(${escapeHtml(q.vi)})</small></div>`;
  } else if (q.k === "nghe") {
    const canSpeak = "speechSynthesis" in window;
    prompt = `<button type="button" class="tdh-dv-listen" data-dv-say aria-label="Nghe lại">🔊</button>${canSpeak ? "" : `<div class="tdh-dv-pyline">${escapeHtml(q.py)}</div>`}<div class="tdh-dv-ask">Nghe và chọn chữ đúng</div>`;
  } else if (q.k === "cau") {
    const sentHtml = escapeHtml(q.s).replace("＿＿", `<span class="tdh-dv-blank">＿＿</span>`);
    prompt = `<div class="tdh-dv-hanzi-stage is-sent"><div class="tdh-dv-sent zh">${sentHtml}</div></div><div class="tdh-dv-ask">${escapeHtml(q.sv)}</div>`;
  }
  const opts = q.o.map((o, i) => {
    let cls = "tdh-dv-opt" + (optZh ? " zh" : "");
    if (answered) cls += i === q.a ? " is-right" : i === me.chosen ? " is-wrong" : " is-dim";
    return `<button type="button" class="${cls}" data-dv-opt="${i}" ${answered || !ready ? "disabled" : ""}><kbd>${i + 1}</kbd><span>${escapeHtml(o)}</span></button>`;
  }).join("");
  const right = answered && me.chosen === q.a;
  const reveal = answered
    ? `<div class="tdh-dv-reveal ${right ? "ok" : "bad"}">${right ? `✓ Đúng!${me.streak >= 3 ? ` 🔥 ${me.streak} câu liền` : ""}` : "✗ Khựng 2 giây…"} <span class="zh">${escapeHtml(q.z)}</span> ${escapeHtml(q.py)}${q.hv ? ` <span class="tdh-dv-hv-muted">· ${escapeHtml(q.hv)}</span>` : ""} · ${escapeHtml(q.vi)}</div>`
    : `<div class="tdh-dv-reveal is-empty"></div>`;
  return `
    <div class="tdh-dv-card">
      <span class="tdh-dv-type"><b class="zh">${typeInfo[1]}</b> ${typeInfo[2]}</span>
      ${prompt}
    </div>
    <div class="tdh-dv-opts">${opts}</div>
    ${reveal}`;
}
function dvRenderQuestion() {
  const host = document.getElementById("dvQ");
  const room = dv.room;
  if (!host || !room || !room.race || room.phase !== "race") return;
  const race = room.race;
  host.innerHTML = dvQuestionHtml(race);
  const myC = document.getElementById("dvMyC");
  if (myC) myC.textContent = String(race.me.c);
  const stEl = document.getElementById("dvStreak");
  if (stEl) {
    stEl.textContent = race.me.streak >= 2 ? "🔥 ×" + race.me.streak : "";
    stEl.classList.toggle("hidden", race.me.streak < 2);
  }
  // Dạng "nghe": tự đọc khi câu mới hiện ra.
  const q = race.qs[race.me.i % race.qs.length];
  if (!race.watch && !race.me.f && q.k === "nghe" && race.me.chosen === null && Date.now() >= race.t0 && race.spoke !== race.me.i) {
    race.spoke = race.me.i;
    dvDuckBgm(2200);
    try { speak(q.z); } catch (e) {}
  }
}
function dvRenderTrack() {
  const track = document.getElementById("dvTrack");
  const room = dv.room;
  if (!track || !room || !room.race) return;
  const race = room.race;
  const lanes = dvLanes();
  track.classList.toggle("is-many", lanes.length > 10);
  const keep = new Set();
  const finished = lanes.filter((l) => l.f).sort((a, b) => a.f - b.f).map((l) => l.id);
  lanes.forEach((l) => {
    keep.add(l.id);
    let el = track.querySelector(`[data-dv-lane="${CSS.escape(l.id)}"]`);
    if (!el) {
      el = document.createElement("div");
      el.className = "tdh-dv-lane";
      el.dataset.dvLane = l.id;
      el.innerHTML = `<span class="tdh-dv-lname"></span><div class="tdh-dv-water"><span class="tdh-dv-duck"></span></div><b class="tdh-dv-lc"></b>`;
      if (l.id === dv.id) track.insertBefore(el, track.firstChild); else track.appendChild(el);
    }
    el.classList.toggle("is-me", l.id === dv.id);
    el.classList.toggle("is-gone", !l.here);
    const duck = el.querySelector(".tdh-dv-duck");
    const color = DV_DUCKS[l.d] || DV_DUCKS[0];
    if (duck.dataset.color !== color) { duck.dataset.color = color; duck.innerHTML = dvDuckSvg(color, 34); }
    duck.style.setProperty("--x", String(Math.min(1, l.c / race.g)));
    el.querySelector(".tdh-dv-lname").textContent = l.n;
    const pos = finished.indexOf(l.id);
    el.querySelector(".tdh-dv-lc").textContent = pos >= 0 ? ["🥇", "🥈", "🥉"][pos] || "🏁" : `${l.c}`;
  });
  track.querySelectorAll("[data-dv-lane]").forEach((el) => { if (!keep.has(el.dataset.dvLane)) el.remove(); });
  if (!lanes.length) track.innerHTML = `<p class="tdh-dv-hint">Chưa có ai trên đường đua.</p>`;
}
function dvResultReadyHtml(room) {
  const { racers, nextR, readyCount, total, allReady, meReady } = dvReadyStats(room);
  const canStart = dvCanHostStart(room);
  const chips = racers.map((p) => {
    const ok = p.rd === nextR;
    return `<span class="tdh-dv-ready-chip${ok ? " is-ok" : ""}${p.id === dv.id ? " is-me" : ""}">${dvDuckSvg(DV_DUCKS[p.d], 18)}<em>${escapeHtml(p.n)}</em><b>${ok ? "✓" : "…"}</b></span>`;
  }).join("");
  const readyBtn = room.spectate ? "" : `<button type="button" class="btn-pill tdh-dv-ready-btn${meReady ? " is-ready" : ""}" data-dv-ready>${meReady ? "✓ Đã sẵn sàng" : "🙋 Sẵn sàng ván mới"}</button>`;
  let next = "";
  if (room.pub) {
    next = room.cdEnd
      ? `<div class="tdh-dv-cdbox">Tất cả đã sẵn sàng! Ván mới sau <b id="dvCd">${Math.max(1, Math.ceil((room.cdEnd - Date.now()) / 1000))}</b>s…</div>`
      : `<div class="tdh-dv-cdbox is-wait">Sẵn sàng ván mới: <b>${readyCount}/${total}</b> — Chỉ bắt đầu khi tất cả bấm Sẵn sàng</div>`;
    return `<div class="tdh-dv-ready-chips">${chips}</div><div class="tdh-dv-ready-bar">${readyBtn}${next}</div>`;
  }
  if (dvIsHost()) {
    next = `
      <div class="tdh-dv-row">
        ${readyBtn}
        <button type="button" class="btn-pill primary" data-dv-again ${room.building || !canStart ? "disabled" : ""}>${room.building ? "Đang soạn câu…" : total === 1 ? "🏁 Đua ván mới" : `🏁 Đua ván mới (${readyCount}/${total})`}</button>
        <button type="button" class="btn-pill" data-dv-lobby>⚙️ Đổi luật</button>
      </div>`;
    return `<div class="tdh-dv-ready-chips">${chips}</div>${next}`;
  }
  next = allReady
    ? `<div class="tdh-dv-cdbox">Tất cả đã sẵn sàng (${readyCount}/${total}) — chờ chủ phòng mở ván mới…</div>`
    : `<div class="tdh-dv-cdbox is-wait">Sẵn sàng ván mới: <b>${readyCount}/${total}</b> — đợi mọi người bấm Sẵn sàng…</div>`;
  return `<div class="tdh-dv-ready-chips">${chips}</div><div class="tdh-dv-ready-bar">${readyBtn}${next}</div>`;
}
function dvRenderResultReady() {
  const host = document.getElementById("dvResultReady");
  const room = dv && dv.room;
  if (!host || !room || room.phase !== "result") return;
  host.innerHTML = dvResultReadyHtml(room);
}
function dvResultHtml(room) {
  const race = room.race;
  const rank = dvRanking();
  const podium = rank.slice(0, 3).map((l, i) => `
    <div class="tdh-dv-pod p${i + 1}${l.id === dv.id ? " is-me" : ""}">
      ${dvDuckSvg(DV_DUCKS[l.d], i === 0 ? 58 : 46)}
      <span>${escapeHtml(l.n)}</span>
      <div class="tdh-dv-step"><b>${["🥇", "🥈", "🥉"][i]}</b><small>${l.c} đúng${l.f ? " · " + (l.f / 1000).toFixed(1) + "s" : ""}</small></div>
    </div>`).join("");
  const rows = rank.map((l) => `<tr class="${l.id === dv.id ? "is-me" : ""}"><td>${l.rank}</td><td>${dvDuckSvg(DV_DUCKS[l.d], 22)} ${escapeHtml(l.n)}</td><td>${l.c}</td><td>${l.w}</td><td>${l.f ? (l.f / 1000).toFixed(1) + "s" : "—"}</td><td><b>${l.pts}</b></td></tr>`).join("");
  const mine = rank.find((l) => l.id === dv.id);
  let head = "Kết quả ván " + race.r;
  if (!race.watch && mine) head = mine.rank === 1 && rank.length > 1 ? "🎉 Bạn về nhất!" : `Bạn hạng ${mine.rank}/${rank.length}`;
  const wrong = race.watch ? "" : race.me.wrong.length
    ? `<details class="tdh-dv-wrong"><summary>Ôn lại ${race.me.wrong.length} câu sai</summary><ul>${race.me.wrong.map((q) => `<li><span class="zh">${escapeHtml(q.z)}</span> ${escapeHtml(q.py)}${q.hv ? ` <span class="tdh-dv-hv-muted">· ${escapeHtml(q.hv)}</span>` : ""} — ${escapeHtml(q.vi)}</li>`).join("")}</ul></details>`
    : race.me.c ? `<p class="tdh-dv-hint">Không sai câu nào. Quá đỉnh! 🦆</p>` : "";
  return `
    <div class="tdh-dv-result">
      <h3>${head}</h3>
      <p class="tdh-dv-sub">${race.xpGain ? `+${race.xpGain} XP · ` : ""}Điểm ván = câu đúng × 10 + thưởng về đích (nhất 50, nhì 30, ba 20, về đích 10)</p>
      <div class="tdh-dv-podium">${podium}</div>
      <div class="tdh-dv-tablewrap"><table class="tdh-dv-table"><thead><tr><th>#</th><th>Vịt</th><th>Đúng</th><th>Sai</th><th>Về đích</th><th>Điểm</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${wrong}
      <div class="tdh-dv-ready-panel" id="dvResultReady">${dvResultReadyHtml(room)}</div>
    </div>`;
}
function dvRender() {
  const body = document.getElementById("duaVitBody");
  if (!body || !dv) return;
  const room = dv.room;
  if (dv.screen !== "room" || !room) {
    const active = document.activeElement;
    const keepName = active && active.id === "dvNameInput";
    body.innerHTML = dvMenuHtml();
    dvRenderNet();
    if (keepName) document.getElementById("dvNameInput").focus();
    return;
  }
  dvRefreshPlayers();
  const wasWrongOpen = room.phase === "result" && !!body.querySelector(".tdh-dv-wrong[open]");
  let inner = "";
  if (room.phase === "lobby") inner = dvLobbyHtml(room);
  else if (room.phase === "race") inner = dvRaceHtml(room);
  else inner = dvResultHtml(room);
  body.innerHTML = `<div class="tdh-dv-room is-${room.phase}">${dvRoomHeadHtml(room)}${inner}${dvReactBarHtml()}<div class="tdh-dv-bubbles" id="dvBubbles" aria-hidden="true"></div></div>`;
  if (wasWrongOpen) {
    const det = body.querySelector(".tdh-dv-wrong");
    if (det) det.open = true;
  }
  if (room.phase === "race") {
    dvRenderTrack();
    dvRenderQuestion();
    dvOnTick();
  }
}
function dvSaveName() {
  const inp = document.getElementById("dvNameInput");
  if (!inp) return dvLoadPrefs().name;
  const prefs = dvLoadPrefs();
  prefs.name = dvCleanName(inp.value);
  dvSavePrefs(prefs);
  return prefs.name;
}
function dvNeedName() {
  const name = dvSaveName();
  if (name) return false;
  const err = document.getElementById("dvMenuErr");
  if (err) err.textContent = "Đặt tên trước đã để mọi người biết vịt nào là của bạn nhé!";
  const inp = document.getElementById("dvNameInput");
  if (inp) inp.focus();
  return true;
}
function dvChangeSetting(fn) {
  const room = dv.room;
  if (!room || room.pub || !dvIsHost() || room.phase !== "lobby") return;
  fn(room.st);
  if (!room.st.t.length) room.st.t = ["hv"];
  const prefs = dvLoadPrefs();
  prefs.lv = room.st.lv; prefs.g = room.st.g; prefs.sec = room.st.sec; prefs.t = room.st.t.slice();
  dvSavePrefs(prefs);
  if (room.readyRound) {
    room.readyRound = 0;
    dvSetMeta(room.topic, dvMyMeta());
    dvRefreshPlayers();
  }
  dvCast("set", { by: dv.id, st: room.st });
  dvRender();
}
function dvCopyLink() {
  const room = dv.room;
  if (!room || room.pub) return;
  const link = dvRoomLink(room.code);
  const text = `Vào đua vịt tiếng Trung với mình! Mã phòng ${room.code} 👉 ${link}`;
  const done = (ok) => { const el = document.getElementById("dvCopied"); if (el) el.textContent = ok ? "Đã sao chép!" : "Hãy chọn link và sao chép."; };
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); return; }
  const inp = document.getElementById("dvLinkBox");
  if (inp) {
    inp.value = text; inp.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    inp.value = link;
    done(ok);
  }
}

// Click: trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleDuaVitClick(e) {
  if (e.target.closest("[data-open-duavit]")) {
    openDuaVitModal();
    return true;
  }
  if (e.target.id === "btnCloseDuaVit" || e.target.id === "duaVitModal") {
    closeDuaVitModal();
    return true;
  }
  if (!e.target.closest("#duaVitModal") || !dv) return false;
  dvAudioUnlock();
  if (e.target.closest("[data-dv-bgm]")) {
    const prefs = dvLoadPrefs();
    prefs.bgm = !prefs.bgm;
    dvSavePrefs(prefs);
    dvSyncSoundBtns();
    if (prefs.bgm) dvStartBgm(); else dvStopBgm();
    return true;
  }
  if (e.target.closest("[data-dv-sfx]")) {
    const prefs = dvLoadPrefs();
    prefs.sfx = !prefs.sfx;
    dvSavePrefs(prefs);
    dvSyncSoundBtns();
    if (prefs.sfx) dvSfx("ready");
    return true;
  }
  if (e.target.closest("[data-dv-ready]")) {
    dvToggleReady();
    return true;
  }
  const duck = e.target.closest("[data-dv-duck]");
  if (duck) {
    dvSaveName();
    const prefs = dvLoadPrefs();
    prefs.duck = dvInt(duck.dataset.dvDuck, 0, DV_DUCKS.length - 1, 0);
    dvSavePrefs(prefs);
    dvRender();
    return true;
  }
  const pub = e.target.closest("[data-dv-pub]");
  if (pub) {
    if (dvNeedName()) return true;
    dv.pendingCode = "";
    dvEnterRoom({ pub: true, lv: dvInt(pub.dataset.dvPub, 1, 4, 1) });
    return true;
  }
  if (e.target.closest("[data-dv-create]")) {
    if (dvNeedName()) return true;
    dv.pendingCode = "";
    dvEnterRoom({ code: dvNewCode(), creator: true });
    return true;
  }
  if (e.target.closest("[data-dv-join]")) {
    const inp = document.getElementById("dvCodeInput");
    const code = dvNormCode(inp ? inp.value : "");
    const err = document.getElementById("dvMenuErr");
    if (!code) { if (err) err.textContent = "Mã phòng gồm 5 ký tự, ví dụ K7QMA."; return true; }
    if (dvNeedName()) return true;
    dv.pendingCode = "";
    dvEnterRoom({ code });
    return true;
  }
  if (e.target.closest("[data-dv-leave]")) {
    dvLeaveRoom(false);
    return true;
  }
  const opt = e.target.closest("[data-dv-opt]");
  if (opt) {
    dvAnswer(Number(opt.dataset.dvOpt));
    return true;
  }
  if (e.target.closest("[data-dv-say]")) {
    const race = dv.room && dv.room.race;
    if (race) { dvDuckBgm(2200); try { speak(race.qs[race.me.i % race.qs.length].z); } catch (err) {} }
    return true;
  }
  const re = e.target.closest("[data-dv-react]");
  if (re) {
    dvSendReaction(dvInt(re.dataset.dvReact, 0, DV_REACTS.length - 1, 0));
    return true;
  }
  if (e.target.closest("[data-dv-start]") || e.target.closest("[data-dv-again]")) {
    dvHostStart();
    return true;
  }
  if (e.target.closest("[data-dv-lobby]")) {
    if (dvIsHost()) { dvCast("lobby", { by: dv.id }); dvBackToLobby(); }
    return true;
  }
  const sp = e.target.closest("[data-dv-spectate]");
  if (sp) {
    const room = dv.room;
    if (room && !room.pub) {
      room.spectate = !!sp.checked;
      if (room.spectate) room.readyRound = 0;
      dvSetMeta(room.topic, dvMyMeta());
      dvRefreshPlayers();
      dvRender();
    }
    return true;
  }
  const lv = e.target.closest("[data-dv-set-lv]");
  if (lv) { dvChangeSetting((st) => { st.lv = dvInt(lv.dataset.dvSetLv, 1, 4, 1); }); return true; }
  const g = e.target.closest("[data-dv-set-g]");
  if (g) { dvChangeSetting((st) => { st.g = Number(g.dataset.dvSetG); }); return true; }
  const sec = e.target.closest("[data-dv-set-sec]");
  if (sec) { dvChangeSetting((st) => { st.sec = Number(sec.dataset.dvSetSec); }); return true; }
  const t = e.target.closest("[data-dv-set-t]");
  if (t) {
    dvChangeSetting((st) => {
      const id = t.dataset.dvSetT;
      st.t = st.t.includes(id) ? st.t.filter((x) => x !== id) : DV_TYPE_IDS.filter((x) => x === id || st.t.includes(x));
    });
    return true;
  }
  if (e.target.closest("[data-dv-copy]")) {
    dvCopyLink();
    return true;
  }
  if (e.target.closest("[data-dv-share]")) {
    const room = dv.room;
    if (room && !room.pub) navigator.share({ title: "Đua vịt tiếng Trung", text: `Vào đua vịt tiếng Trung với mình! Mã phòng ${room.code}`, url: dvRoomLink(room.code) }).catch(() => {});
    return true;
  }
  return false;
}

function dvReadHashRoom() {
  const m = /^#dua=([A-Za-z0-9]{5})$/.exec(location.hash || "");
  if (!m) return "";
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  return dvNormCode(m[1]);
}

function initDuaVit() {
  dv = {
    id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    autoName: "Vịt " + (100 + Math.floor(Math.random() * 900)),
    screen: "menu", room: null, sock: null, net: "off", ref: 0, retry: 0, retryTimer: 0,
    ns: "", want: {}, joins: {}, pres: {}, tick: 0, lockTimer: 0, slow: 1, lastReact: 0, reactLog: {}, pendingCode: "",
    aud: { ctx: null, bgmGain: null, bgmFilter: null, sfxFilter: null, bgmTimer: 0, bgmStep: 0, nextAt: 0, playing: false, duckTimer: 0 },
  };
  dvSyncSoundBtns();
  // Phím: 1–4 chọn đáp án khi đang đua; Enter trong ô mã phòng = Vào phòng.
  document.addEventListener("keydown", (ev) => {
    if (!dvIsOpen()) return;
    dvAudioUnlock();
    if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) {
      if (ev.key === "Enter" && (ev.target.id === "dvCodeInput" || ev.target.id === "dvNameInput")) {
        ev.preventDefault();
        if (ev.target.id === "dvNameInput" && !dv.pendingCode) { dvSaveName(); return; }
        const btn = document.querySelector("#duaVitModal [data-dv-join]");
        if (btn) btn.click();
      }
      return;
    }
    const room = dv.room;
    if (!room || room.phase !== "race") return;
    if (/^[1-4]$/.test(ev.key)) {
      ev.preventDefault();
      ev.stopPropagation();
      dvAnswer(Number(ev.key) - 1);
    }
  }, true);
  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.id === "dvCodeInput") {
      const v = ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
      if (v !== ev.target.value) ev.target.value = v;
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) dvStopBgm();
    else if (dvIsOpen() && dv.room && dv.room.phase === "race") dvStartBgm();
  });
  window.addEventListener("pagehide", () => { dvStopBgm(); if (dv.sock) dvDisconnect(); });
  const code = dvReadHashRoom();
  if (code) setTimeout(() => openDuaVitModal({ code }), 300);
  window.addEventListener("hashchange", () => {
    const c = dvReadHashRoom();
    if (c) openDuaVitModal({ code: c });
  });
}
