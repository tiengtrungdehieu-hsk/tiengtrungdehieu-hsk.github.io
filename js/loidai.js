/* ===== js/loidai.js — Lôi đài Sinh tồn 擂台: đấu loại trực tiếp online, mỗi người 1 máy (Claude, 07/12/2026, phiếu 041) =====
   - Khác Đua vịt (ai nhanh người nấy chạy): ở đây CẢ PHÒNG cùng nhận MỘT câu, cùng lúc, đồng hồ đếm ngược chung.
     Mỗi người có 1–3 tim; sai hoặc hết giờ mất 1 tim, hết tim là bị loại (ngồi xem, vẫn thả cảm xúc được).
     Người trụ lại cuối cùng thắng. Đáp án chỉ lộ ra khi cả phòng cùng "lật bài" → ai bị loại, ai vượt lên.
   - Kịch tính: câu khó dần (chế độ Leo thang HSK 1 → 4, mỗi 4 câu lên 1 cấp), thời gian ngắn dần (12 → 7 giây),
     đúng nhanh được nhiều điểm + chuỗi đúng, 2 quyền trợ giúp mỗi ván (✂️ Bỏ 2 phương án, 🛡 Khiên đỡ 1 lần sai),
     "Cứu cả phòng" khi mọi người còn lại cùng sai câu cuối, "Đấu tay đôi" khi còn 2 người.
   - Kết nối: Supabase Realtime (Broadcast + Presence) bằng WebSocket thô, giống js/duavit.js (bản sao gọn, trạng thái riêng `ld`),
     KHÔNG cần bảng/SQL, không ghi gì lên cơ sở dữ liệu. Kênh "tdh-ld-sanh" (đếm người), "tdh-ld-chung" (lôi đài chung),
     "tdh-ld-<MÃ>" (phòng riêng, link "#loidai=<MÃ>"). Chủ phòng = cờ tạo phòng rồi vào sớm nhất.
   - Trọng tài = chủ phòng: phát câu (tin "q"), gom đáp án (tin "a" của từng người), chấm và công bố (tin "rv": tim, điểm, ai bị loại).
     Bộ câu (kèm đáp án) gửi trong tin "start" nên chủ phòng rời giữa ván thì người kế tiếp làm trọng tài tiếp;
     chủ phòng im quá 7 giây thì người dự bị (đứng thứ 2) tự làm thay. Tin trùng/đến muộn bị bỏ qua theo số câu.
     Mọi dữ liệu nhận về coi là KHÔNG tin cậy: kiểm kiểu, cắt độ dài, luôn escapeHtml.
   - Lưu riêng localStorage["tdh_loidai_v1"] {name, av, lv, hp, xpDay, xpCount, games, wins, best}. XP chỉ qua addXp():
     = số câu đúng (+3 nếu vô địch), tối đa 10/ván, 5 ván có XP mỗi ngày. Không đụng state khác, không cần đăng nhập.
   Móc: handleLoiDaiClick(e) (listener click js/main.js, sau handleTeamGameClick), initLoiDai() (initHoanguApp),
   closeLoiDaiModal() (Esc ở js/main.js). Nút mở: [data-open-loidai] (Công cụ, thẻ Trang chủ, menu Đua vịt).
   Dùng: escapeHtml, speak, addXp, getLocalDateKey (core.js), dvSocketUrl, dvCleanName, dvStr, dvInt, dvShuffle, dvNewCode,
   dvNormCode, dvLoadPrefs, dvLoadWords, dvMakeQuestion, dvCleanQuestions, closeDuaVitModal, DV_TYPES, DV_TYPE_IDS, DV_REACTS
   (duavit.js), HVG_SITE_URL, closeHvGameModal (games.js). Cấp ngoài chỉ khai báo. */
const LD_STORE_KEY = "tdh_loidai_v1";
const LD_TOPIC = "realtime:tdh-ld-";
const LD_AVATARS = ["🐼", "🐯", "🐲", "🐵", "🦊", "🐰", "🐸", "🐧", "🦁", "🐨", "🐱", "🐺"];
const LD_LEVELS = [0, 1, 2, 3, 4]; // 0 = Leo thang HSK 1 → 4
const LD_HPS = [1, 2, 3];
const LD_MAX_Q = 30;
const LD_STEP_EVERY = 4; // Leo thang: mỗi 4 câu lên 1 cấp
const LD_INTRO_MS = 4000;
const LD_GRACE_MS = 900; // trọng tài chờ thêm sau hạn để đáp án trên đường mạng kịp tới
const LD_CLIENT_CUT_MS = 250; // máy người chơi khóa sớm hơn hạn một chút
const LD_RV_MS = 5200;
const LD_RV_OUT_MS = 6500; // lật bài có người bị loại: dừng lâu hơn cho "thấm"
const LD_STALL_MS = 7000; // chủ phòng im quá lâu → người dự bị làm trọng tài thay
const LD_AUTO_START_MS = 20000;
const LD_OVER_HOLD_MS = 20000;
const LD_DAILY_XP_GAMES = 5;
const LD_XP_MAX = 10;

let ld = null; // gán trong initLoiDai()

// ---------- Tiện ích ----------
function ldLoadPrefs() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(LD_STORE_KEY) || "{}") || {}; } catch (e) { p = {}; }
  let name = typeof p.name === "string" ? p.name : "";
  if (!name && typeof dvLoadPrefs === "function") name = dvLoadPrefs().name || "";
  return {
    name: dvCleanName(name),
    av: Number.isInteger(p.av) && p.av >= 0 && p.av < LD_AVATARS.length ? p.av : Math.floor(Math.random() * LD_AVATARS.length),
    lv: LD_LEVELS.includes(p.lv) ? p.lv : 0,
    hp: LD_HPS.includes(p.hp) ? p.hp : 3,
    xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
    xpCount: Number(p.xpCount) || 0,
    games: Number(p.games) || 0,
    wins: Number(p.wins) || 0,
    best: Number(p.best) || 0,
  };
}
function ldSavePrefs(p) {
  try { localStorage.setItem(LD_STORE_KEY, JSON.stringify(p)); } catch (e) {}
}
function ldAv(i) {
  return LD_AVATARS[dvInt(i, 0, LD_AVATARS.length - 1, 0)];
}
function ldHearts(hp, max) {
  let s = "";
  for (let i = 0; i < max; i++) s += i < hp ? "❤️" : "🖤";
  return s;
}
// Nhật ký ngắn các tin điều khiển ván (40 dòng gần nhất) để soi lỗi mạng: ld.log (bot 041 in ra khi lỗi).
function ldLog(s) {
  ld.log.push((Date.now() % 100000) + " " + s);
  if (ld.log.length > 40) ld.log.shift();
}
// Rung nhẹ trên điện thoại, chỉ khi người dùng đã chạm vào trang (trình duyệt chặn và ghi cảnh báo nếu chưa).
function ldBuzz(pattern) {
  const ua = navigator.userActivation;
  if (!navigator.vibrate || !ua || !ua.hasBeenActive) return;
  try { navigator.vibrate(pattern); } catch (e) {}
}
function ldRoomLink(code) {
  const base = location.protocol === "file:" ? HVG_SITE_URL : location.origin + location.pathname;
  return base + "#loidai=" + code;
}
function ldLevelName(lv) {
  return lv ? "HSK " + lv : "Leo thang HSK 1→4";
}
// Cấp của câu thứ i (đếm từ 0).
function ldLevelAt(st, i) {
  return st.lv ? st.lv : Math.min(4, 1 + Math.floor(i / LD_STEP_EVERY));
}
// Thời gian trả lời: ngắn dần; câu điền từ / nghe được thêm 2 giây.
function ldDurFor(q, i) {
  const base = i < 5 ? 12000 : i < 10 ? 10000 : i < 18 ? 8500 : 7000;
  return base + (q && (q.k === "cau" || q.k === "nghe") ? 2000 : 0);
}

// ---------- Kết nối Realtime (bản sao gọn của js/duavit.js, trạng thái riêng `ld`) ----------
function ldSend(obj) {
  const s = ld.sock;
  if (!s || s.ws.readyState !== 1) return false;
  try { s.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
}
function ldNextRef() {
  ld.ref += 1;
  return String(ld.ref);
}
function ldConnect() {
  if (ld.sock && ld.sock.ws.readyState <= 1) return;
  if (typeof WebSocket === "undefined") { ld.net = "fail"; ldRenderNet(); return; }
  let ws;
  try { ws = new WebSocket(dvSocketUrl()); } catch (e) { ld.net = "fail"; ldRenderNet(); return; }
  const sock = { ws, hb: 0 };
  ld.sock = sock;
  ld.net = "connecting";
  ldRenderNet();
  ws.onopen = () => {
    if (ld.sock !== sock) return;
    ld.net = "on";
    ld.retry = 0;
    sock.hb = setInterval(() => ldSend({ topic: "phoenix", event: "heartbeat", payload: {}, ref: ldNextRef() }), 25000);
    Object.keys(ld.want).forEach((topic) => ldJoinTopic(topic));
    ldRenderNet();
  };
  ws.onmessage = (m) => {
    if (ld.sock !== sock) return;
    let msg = null;
    try { msg = JSON.parse(m.data); } catch (e) { return; }
    if (msg && typeof msg === "object") ldOnMessage(msg);
  };
  ws.onclose = () => {
    clearInterval(sock.hb);
    if (ld.sock !== sock) return;
    ld.sock = null;
    ld.joins = {};
    if (!Object.keys(ld.want).length) { ld.net = "off"; return; }
    ld.net = "retry";
    ldRenderNet();
    const wait = [1000, 2000, 4000, 8000, 15000][Math.min(ld.retry, 4)];
    ld.retry += 1;
    clearTimeout(ld.retryTimer);
    ld.retryTimer = setTimeout(() => { if (Object.keys(ld.want).length) ldConnect(); }, wait);
  };
  ws.onerror = () => {};
}
function ldDisconnect() {
  ld.want = {};
  ld.joins = {};
  ld.pres = {};
  clearTimeout(ld.retryTimer);
  const s = ld.sock;
  ld.sock = null;
  ld.net = "off";
  if (s) {
    clearInterval(s.hb);
    try { s.ws.close(); } catch (e) {}
  }
}
function ldJoinTopic(topic) {
  const ref = ldNextRef();
  ld.joins[topic] = { ref, ok: false };
  ld.pres[topic] = new Map();
  ldSend({
    topic, event: "phx_join", ref, join_ref: ref,
    payload: { config: { broadcast: { self: false, ack: false }, presence: { key: ld.id }, postgres_changes: [], private: false } },
  });
}
function ldWant(topic, meta) {
  ld.want[topic] = meta;
  if (ld.sock && ld.sock.ws.readyState === 1) ldJoinTopic(topic);
  else ldConnect();
}
function ldUnwant(topic) {
  if (!ld.want[topic]) return;
  delete ld.want[topic];
  const j = ld.joins[topic];
  if (j) ldSend({ topic, event: "phx_leave", payload: {}, ref: ldNextRef(), join_ref: j.ref });
  delete ld.joins[topic];
  delete ld.pres[topic];
}
function ldTrack(topic) {
  const j = ld.joins[topic];
  const meta = ld.want[topic];
  if (!j || !j.ok || !meta) return;
  ldSend({ topic, event: "presence", payload: { type: "presence", event: "track", payload: meta }, ref: ldNextRef(), join_ref: j.ref });
}
function ldSetMeta(topic, meta) {
  if (!ld.want[topic]) return;
  ld.want[topic] = meta;
  ldTrack(topic);
}
function ldCast(event, payload) {
  const room = ld.room;
  if (!room) return false;
  const j = ld.joins[room.topic];
  if (!j || !j.ok) { ld.stats.castFail += 1; return false; }
  return ldSend({ topic: room.topic, event: "broadcast", payload: { type: "broadcast", event, payload }, ref: ldNextRef(), join_ref: j.ref });
}
function ldPresApply(topic, joins, leaves) {
  const map = ld.pres[topic];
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
function ldOnMessage(msg) {
  const topic = typeof msg.topic === "string" ? msg.topic : "";
  const ev = msg.event;
  const payload = msg.payload && typeof msg.payload === "object" ? msg.payload : {};
  if (ev === "phx_reply") {
    const j = ld.joins[topic];
    if (j && msg.ref === j.ref) {
      if (payload.status === "ok") {
        j.ok = true;
        ld.joinTries[topic] = 0;
        ldTrack(topic);
        if (ld.room && topic === ld.room.topic) ldOnRoomJoined();
      } else {
        // Máy chủ từ chối (thường do quá tải tức thời): thử vào lại sau 2 giây, tối đa 3 lần.
        j.fail = (j.fail || 0) + 1;
        const tries = (ld.joinTries[topic] || 0) + 1;
        ld.joinTries[topic] = tries;
        if (tries <= 3) setTimeout(() => { if (ld.want[topic] && ld.sock && ld.sock.ws.readyState === 1) ldJoinTopic(topic); }, 2000);
        else if (ld.room && topic === ld.room.topic) { ld.room.err = "Máy chủ từ chối vào phòng. Thử lại sau ít phút."; ldRender(); }
      }
    }
    return;
  }
  if (!ld.joins[topic]) return;
  if (ev === "presence_state") {
    ld.pres[topic] = new Map();
    ldPresApply(topic, payload, {});
    ldOnPresence(topic);
  } else if (ev === "presence_diff") {
    ldPresApply(topic, payload.joins, payload.leaves);
    ldOnPresence(topic);
  } else if (ev === "broadcast") {
    ld.stats.got += 1;
    if (ld.room && topic === ld.room.topic && typeof payload.event === "string") {
      const p = payload.payload && typeof payload.payload === "object" ? payload.payload : {};
      ldOnCast(payload.event, p);
    }
  } else if (ev === "phx_error" || ev === "phx_close") {
    ld.stats.chErr += 1;
    const j = ld.joins[topic];
    if (j) j.ok = false;
    if (ld.want[topic]) setTimeout(() => { if (ld.want[topic] && ld.sock && ld.sock.ws.readyState === 1) ldJoinTopic(topic); }, 1500);
  } else if (ev === "system") {
    ld.stats.sys = JSON.stringify(payload).slice(0, 200);
  }
}
function ldOnPresence(topic) {
  if (topic === ldHallTopic()) { ldUpdateHallCounts(); return; }
  const room = ld.room;
  if (!room || topic !== room.topic) return;
  ldRefreshPlayers();
  if (room.phase === "lobby") ldRender();
  else if (room.phase === "game") ldRenderArena();
}

// ---------- Sảnh ----------
// ld.ns: tiền tố kênh, mặc định rỗng; bot kiểm thử đặt riêng để không lẫn vào phòng thật.
function ldHallTopic() {
  return LD_TOPIC + ld.ns + "sanh";
}
function ldHallMeta() {
  const room = ld.room;
  return { s: room ? (room.pub ? "p" : "r") : "m" };
}
function ldHallCounts() {
  const map = ld.pres[ldHallTopic()];
  const out = { all: 0, p: 0, r: 0, m: 0 };
  if (!map) return out;
  map.forEach((metas) => {
    const m = metas[metas.length - 1] || {};
    out.all += 1;
    if (m.s === "p" || m.s === "r" || m.s === "m") out[m.s] += 1;
  });
  return out;
}
function ldUpdateHallCounts() {
  const c = ldHallCounts();
  const online = ld.net === "on" && ld.joins[ldHallTopic()] && ld.joins[ldHallTopic()].ok;
  const el = document.getElementById("ldOnlineNum");
  if (el) el.textContent = online ? `🟢 ${c.all} người đang ở Lôi đài` : ld.net === "fail" ? "Không kết nối được" : "Đang kết nối…";
  const pub = document.getElementById("ldPubNum");
  if (pub) pub.textContent = online ? (c.p ? `${c.p} người đang ở lôi đài chung` : "Chưa có ai — vào trước, rủ thêm bạn nhé") : "";
}

// ---------- Người trong phòng ----------
function ldMyMeta() {
  const room = ld.room;
  const prefs = ldLoadPrefs();
  // g + p: ván và giai đoạn máy này đang ở → máy lỡ tin "start"/"lobby" nhìn presence của chủ phòng mà tự bắt kịp.
  return { n: prefs.name || ld.autoName, a: prefs.av, j: room ? room.joinedAt : Date.now(), c: room && room.creator ? 1 : 0, sp: room && room.spectate ? 1 : 0, g: room ? room.gid : 0, p: room ? room.phase.charAt(0) : "" };
}
function ldRefreshPlayers() {
  const room = ld.room;
  if (!room) return;
  const map = ld.pres[room.topic] || new Map();
  const list = [];
  map.forEach((metas, id) => {
    const m = metas[metas.length - 1] || {};
    list.push({ id: dvStr(id, 40), n: dvCleanName(m.n) || "Võ sĩ", a: dvInt(m.a, 0, LD_AVATARS.length - 1, 0), j: Number(m.j) || 0, c: room.pub ? 0 : m.c ? 1 : 0, sp: m.sp ? 1 : 0, g: dvInt(m.g, 0, 1e9, 0), p: dvStr(m.p, 1) });
  });
  if (!list.some((p) => p.id === ld.id)) {
    const me = ldMyMeta();
    list.push({ id: ld.id, n: me.n, a: me.a, j: me.j, c: room.pub ? 0 : me.c, sp: me.sp, g: me.g, p: me.p });
  }
  list.sort((a, b) => (b.c - a.c) || (a.j - b.j) || (a.id < b.id ? -1 : 1));
  room.players = list;
  const prevHost = room.hostId;
  room.hostId = list[0].id;
  room.backupId = list[1] ? list[1].id : "";
  if (prevHost && prevHost !== room.hostId && room.hostId === ld.id && room.phase === "lobby") room.cdEnd = 0;
}
function ldIsHost() {
  return !!(ld.room && ld.room.hostId === ld.id);
}
function ldFighters() {
  return ld.room ? ld.room.players.filter((p) => !p.sp) : [];
}
function ldPresent(id) {
  return !!(ld.room && ld.room.players.some((p) => p.id === id));
}

// ---------- Bộ câu (trọng tài soạn) ----------
function ldCleanSettings(st) {
  const o = st && typeof st === "object" ? st : {};
  const t = Array.isArray(o.t) ? o.t.filter((x) => DV_TYPE_IDS.includes(x)) : [];
  return {
    lv: LD_LEVELS.includes(o.lv) ? o.lv : 0,
    hp: LD_HPS.includes(o.hp) ? o.hp : 3,
    t: t.length ? Array.from(new Set(t)) : DV_TYPE_IDS.slice(),
  };
}
function ldBuildQuestions(st) {
  const levels = Array.from(new Set(Array.from({ length: LD_MAX_Q }, (_, i) => ldLevelAt(st, i))));
  return Promise.all(levels.map((lv) => dvLoadWords(lv).then((w) => [lv, w]))).then((pairs) => {
    const bank = {};
    pairs.forEach(([lv, w]) => { if (w && w.length >= 20) bank[lv] = { words: w, order: dvShuffle(w.slice()), at: 0 }; });
    const used = new Set();
    const qs = [];
    let types = [];
    for (let i = 0; i < LD_MAX_Q; i++) {
      const b = bank[ldLevelAt(st, i)];
      if (!b) return [];
      let q = null;
      for (let guard = 0; !q && guard < 40; guard++) {
        if (!types.length) types = dvShuffle(st.t.slice());
        const type = types[types.length - 1];
        const w = b.order[b.at % b.order.length];
        b.at += 1;
        if (used.has(w.hz)) continue;
        q = dvMakeQuestion(type, w, b.words);
        if (q) { types.pop(); used.add(w.hz); }
      }
      if (!q) return [];
      q.l = ldLevelAt(st, i);
      qs.push(q);
    }
    return qs;
  });
}

// ---------- Vào / rời phòng ----------
function ldEnterRoom(opts) {
  ldLeaveRoom(true);
  const prefs = ldLoadPrefs();
  const pub = !!opts.pub;
  ld.room = {
    pub, code: pub ? "" : opts.code, creator: !!opts.creator, spectate: false,
    topic: LD_TOPIC + ld.ns + (pub ? "chung" : opts.code),
    joinedAt: Date.now(), phase: "lobby",
    st: pub ? { lv: 0, hp: 3, t: DV_TYPE_IDS.slice() } : { lv: prefs.lv, hp: prefs.hp, t: DV_TYPE_IDS.slice() },
    players: [], hostId: "", backupId: "", game: null, gid: 0, wins: new Map(), cdEnd: 0, err: "", building: false,
  };
  ld.screen = "room";
  ldRefreshPlayers();
  ldWant(ld.room.topic, ldMyMeta());
  ldSetMeta(ldHallTopic(), ldHallMeta());
  ldStartTick();
  ldRender();
}
function ldLeaveRoom(silent) {
  const room = ld.room;
  if (!room) return;
  ldUnwant(room.topic);
  ld.room = null;
  ld.screen = "menu";
  ldSetMeta(ldHallTopic(), ldHallMeta());
  if (!silent) ldRender();
}
function ldOnRoomJoined() {
  ldCast("hello", { id: ld.id });
  ldRender();
}

// ---------- Ván đấu: dữ liệu ----------
// Người trong ván (roster): {id, n, a, hp, sc, ok, st (chuỗi đúng), out (câu bị loại, -1 = còn sống), sh (đã dùng khiên), r (kết quả câu vừa lật: 1 đúng, 0 sai, -1 bỏ trống), ch, gain, saved}
function ldRosterEntry(id, n, a, hp) {
  return { id, n, a, hp, sc: 0, ok: 0, st: 0, best: 0, out: -1, sh: 0, r: -1, ch: -1, gain: 0, shUsed: 0 };
}
function ldRosterArray(game) {
  const arr = [];
  game.roster.forEach((p) => arr.push([p.id, p.n, p.a, p.hp, p.sc, p.ok, p.st, p.out, p.sh, p.r, p.ch, p.gain, p.shUsed, p.best]));
  return arr;
}
function ldApplyRosterArray(game, arr, create) {
  if (!Array.isArray(arr)) return;
  arr.slice(0, 200).forEach((t) => {
    if (!Array.isArray(t) || typeof t[0] !== "string") return;
    const id = t[0].slice(0, 40);
    let p = game.roster.get(id);
    if (!p) {
      if (!create) return;
      p = ldRosterEntry(id, dvCleanName(t[1]) || "Võ sĩ", dvInt(t[2], 0, LD_AVATARS.length - 1, 0), game.hpMax);
      game.roster.set(id, p);
    }
    p.hp = dvInt(t[3], 0, game.hpMax, p.hp);
    p.sc = dvInt(t[4], 0, 1e6, p.sc);
    p.ok = dvInt(t[5], 0, 999, p.ok);
    p.st = dvInt(t[6], 0, 999, p.st);
    p.out = dvInt(t[7], -1, 999, p.out);
    p.sh = t[8] ? 1 : 0;
    p.r = dvInt(t[9], -1, 1, -1);
    p.ch = dvInt(t[10], -1, 3, -1);
    p.gain = dvInt(t[11], 0, 9999, 0);
    p.shUsed = t[12] ? 1 : 0;
    p.best = dvInt(t[13], 0, 999, p.best);
  });
}
function ldAlive(game) {
  const out = [];
  game.roster.forEach((p) => { if (p.out < 0) out.push(p); });
  return out;
}
function ldMe() {
  const game = ld.room && ld.room.game;
  return game ? game.roster.get(ld.id) || null : null;
}
// Xếp hạng: còn sống trước (điểm cao trước), rồi bị loại muộn trước, rồi điểm.
function ldRanking(game) {
  const arr = Array.from(game.roster.values());
  arr.sort((a, b) => {
    const ao = a.out < 0 ? 9999 : a.out;
    const bo = b.out < 0 ? 9999 : b.out;
    return (bo - ao) || (b.sc - a.sc) || (b.ok - a.ok) || (a.n < b.n ? -1 : 1);
  });
  arr.forEach((p, i) => { p.rank = i + 1; });
  return arr;
}

function ldBeginGame(gid, qs, st, rosterArr, introLeft) {
  const room = ld.room;
  const game = {
    g: gid, qs, st, hpMax: st.hp, roster: new Map(), qi: -1, ph: "intro",
    t0: Date.now() + introLeft, qEnd: 0, qStart: 0, qDur: 0, rvEnd: 0, due: Date.now() + introLeft,
    lastQ: -1, lastRv: -1, answers: new Map(), mine: null, fifty: 0, hide: [], shieldOn: false,
    dist: [0, 0, 0, 0], saved: false, outNow: [], over: false, overAt: 0, xpDone: false, xpGain: 0, wrong: [], spoke: -1, prevRank: new Map(),
  };
  ldApplyRosterArray(game, rosterArr, true);
  room.game = game;
  room.gid = gid;
  room.phase = "game";
  room.cdEnd = 0;
  ldSetMeta(room.topic, ldMyMeta());
  ldRender();
}
// Mở câu i (trọng tài gọi rồi phát "q"; người chơi gọi khi nhận "q").
function ldOpenQuestion(i, ms) {
  const game = ld.room.game;
  if (!game || i <= game.lastQ || i >= game.qs.length) { ldLog("skip q i" + i + " lastQ" + (game && game.lastQ)); return; }
  ldLog("open q i" + i);
  const now = Date.now();
  game.qi = i;
  game.lastQ = i;
  game.ph = "q";
  game.qStart = now;
  game.qDur = ms;
  game.qEnd = now + ms;
  game.due = now + ms + LD_GRACE_MS;
  game.answers = new Map();
  game.mine = null;
  game.hide = [];
  game.shieldOn = false;
  game.roster.forEach((p) => { p.r = -1; p.ch = -1; p.gain = 0; });
  ldRender();
}
function ldMyDeadline(game) {
  return ldIsHost() ? game.qEnd : game.qEnd - LD_CLIENT_CUT_MS;
}
function ldCanAnswer() {
  const room = ld.room;
  const game = room && room.game;
  const me = ldMe();
  return !!(game && room.phase === "game" && game.ph === "q" && me && me.out < 0 && !game.mine && Date.now() < ldMyDeadline(game));
}
function ldAnswer(ch) {
  if (!ldCanAnswer()) return;
  const game = ld.room.game;
  if (game.hide.includes(ch)) return;
  const t = Math.max(0, Math.min(game.qDur, Date.now() - game.qStart));
  game.mine = { ch, t, sh: game.shieldOn ? 1 : 0, sentAt: Date.now(), sends: 1 };
  game.answers.set(ld.id, { ch, t, sh: game.mine.sh, at: Date.now() });
  ldSendAnswer(game);
  ldBuzz(30);
  ldRenderQuestion();
  ldRenderArena();
}
// Gửi đáp án; tin có thể rơi trên đường mạng nên tick gửi lại tối đa 2 lần nữa (trọng tài bỏ tin trùng).
function ldSendAnswer(game) {
  const m = game.mine;
  if (!m) return;
  ldCast("a", { id: ld.id, g: game.g, i: game.qi, ch: m.ch, t: m.t, sh: m.sh });
}
function ldUseFifty() {
  if (!ldCanAnswer()) return;
  const game = ld.room.game;
  if (game.fifty) return;
  game.fifty = 1;
  const q = game.qs[game.qi];
  game.hide = dvShuffle([0, 1, 2, 3].filter((i) => i !== q.a)).slice(0, 2);
  ldRenderQuestion();
}
function ldToggleShield() {
  if (!ldCanAnswer()) return;
  const me = ldMe();
  if (me.sh) return;
  ld.room.game.shieldOn = !ld.room.game.shieldOn;
  ldRenderQuestion();
}
function ldOnAnswerMsg(p) {
  const game = ld.room.game;
  if (!game || dvInt(p.g, 0, 1e9, -1) !== game.g || dvInt(p.i, -1, 999, -2) !== game.qi || game.ph !== "q") return;
  const id = typeof p.id === "string" ? p.id.slice(0, 40) : "";
  const pl = game.roster.get(id);
  if (!pl || pl.out >= 0 || game.answers.has(id)) return;
  game.answers.set(id, { ch: dvInt(p.ch, 0, 3, 0), t: dvInt(p.t, 0, game.qDur, game.qDur), sh: p.sh && !pl.sh ? 1 : 0, at: Date.now() });
  ldRenderArena();
  ldRenderWaiting();
}

// Trọng tài chấm câu hiện tại và phát kết quả.
function ldJudge() {
  const room = ld.room;
  const game = room.game;
  if (!game || game.ph !== "q") return;
  const i = game.qi;
  const q = game.qs[i];
  const alive = ldAlive(game);
  game.prevRank = new Map(ldRanking(game).map((x) => [x.id, x.rank]));
  const dist = [0, 0, 0, 0];
  const willDie = [];
  const res = new Map();
  alive.forEach((p) => {
    const a = game.answers.get(p.id);
    const right = !!a && a.ch === q.a;
    if (a) dist[a.ch] += 1;
    const shield = !!a && a.sh && !p.sh;
    let hp = p.hp;
    if (!right && !(shield)) hp -= 1;
    res.set(p.id, { a, right, shield, hp });
    if (hp <= 0) willDie.push(p.id);
  });
  // Cứu cả phòng: mọi người còn lại cùng hết tim (và ván có ≥ 2 người) → không ai bị loại câu này.
  const saved = game.roster.size >= 2 && alive.length > 0 && willDie.length === alive.length;
  const outNow = [];
  alive.forEach((p) => {
    const r = res.get(p.id);
    p.ch = r.a ? r.a.ch : -1;
    p.r = r.a ? (r.right ? 1 : 0) : -1;
    p.gain = 0;
    if (r.shield) { p.sh = 1; p.shUsed = 1; } else p.shUsed = 0;
    if (r.right) {
      const speed = Math.round(100 * Math.max(0, (game.qDur - r.a.t) / game.qDur));
      p.gain = 100 + speed + 20 * Math.min(4, p.st);
      p.sc += p.gain;
      p.ok += 1;
      p.st += 1;
      p.best = Math.max(p.best, p.st);
    } else {
      p.st = 0;
      p.hp = saved ? Math.max(1, r.hp) : r.hp;
      if (p.hp <= 0) { p.out = i; outNow.push(p.id); }
    }
  });
  const aliveAfter = ldAlive(game).length;
  const anyPresent = Array.from(game.roster.keys()).some((id) => ldPresent(id));
  const end = (game.roster.size >= 2 ? aliveAfter <= 1 : aliveAfter === 0) || i >= game.qs.length - 1 || !anyPresent;
  const payload = { by: ld.id, g: game.g, i, d: dist, sv: saved ? 1 : 0, end: end ? 1 : 0, ro: ldRosterArray(game) };
  ldLog(">rv i" + i + " ans" + game.answers.size);
  ldCast("rv", payload);
  ldApplyReveal(payload, true);
}
function ldApplyReveal(p, local) {
  const room = ld.room;
  const game = room.game;
  if (!game || dvInt(p.g, 0, 1e9, -1) !== game.g) return;
  const i = dvInt(p.i, 0, 999, -1);
  if (i < 0 || i <= game.lastRv || i >= game.qs.length) return;
  if (!local) {
    game.prevRank = new Map(ldRanking(game).map((x) => [x.id, x.rank]));
    const before = new Map(Array.from(game.roster.values()).map((x) => [x.id, x.out]));
    ldApplyRosterArray(game, p.ro, false);
    game.outNow = Array.from(game.roster.values()).filter((x) => x.out === i && before.get(x.id) !== i).map((x) => x.id);
  } else {
    game.outNow = Array.from(game.roster.values()).filter((x) => x.out === i).map((x) => x.id);
  }
  game.qi = i;
  game.lastQ = Math.max(game.lastQ, i);
  game.lastRv = i;
  game.ph = "rv";
  game.dist = Array.isArray(p.d) ? [0, 1, 2, 3].map((k) => dvInt(p.d[k], 0, 999, 0)) : [0, 0, 0, 0];
  game.saved = !!p.sv;
  const now = Date.now();
  game.rvEnd = now + (game.outNow.length || p.end ? LD_RV_OUT_MS : LD_RV_MS);
  game.due = game.rvEnd;
  const me = ldMe();
  const q = game.qs[i];
  if (me && (me.out < 0 || me.out === i) && me.r !== 1 && game.wrong.length < 40 && !game.wrong.includes(q)) game.wrong.push(q);
  if (me && me.out === i) ldBuzz([80, 60, 160]);
  if (p.end) { game.over = true; }
  ldRender();
}
function ldEndGame() {
  const room = ld.room;
  const game = room.game;
  if (!game || room.phase !== "game") return;
  room.phase = "over";
  game.overAt = Date.now();
  ldSetMeta(room.topic, ldMyMeta());
  const rank = ldRanking(game);
  const top = rank[0];
  if (top && game.roster.size >= 2) room.wins.set(top.id, { n: top.n, a: top.a, w: ((room.wins.get(top.id) || {}).w || 0) + 1 });
  ldGrantXp();
  ldRender();
}
function ldGrantXp() {
  const game = ld.room.game;
  const me = ldMe();
  if (!game || game.xpDone || !me) return;
  game.xpDone = true;
  const prefs = ldLoadPrefs();
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) { prefs.xpDay = today; prefs.xpCount = 0; }
  const rank = ldRanking(game);
  const won = game.roster.size >= 2 && rank[0] && rank[0].id === ld.id;
  game.won = won;
  game.xpGain = 0;
  if (me.ok > 0) {
    prefs.games += 1;
    if (prefs.xpCount < LD_DAILY_XP_GAMES) {
      prefs.xpCount += 1;
      game.xpGain = Math.min(LD_XP_MAX, me.ok + (won ? 3 : 0));
      addXp(game.xpGain);
    }
  }
  if (won) prefs.wins += 1;
  prefs.best = Math.max(prefs.best, me.best);
  ldSavePrefs(prefs);
}
function ldBackToLobby() {
  const room = ld.room;
  if (!room) return;
  room.phase = "lobby";
  room.game = null;
  room.cdEnd = 0;
  ldSetMeta(room.topic, ldMyMeta());
  ldRender();
}
function ldHostStart() {
  const room = ld.room;
  if (!room || !ldIsHost() || room.building || room.phase === "game") return;
  const fighters = ldFighters();
  if (!fighters.length || (room.pub && fighters.length < 2)) return;
  room.building = true;
  room.err = "";
  ldRender();
  const st = ldCleanSettings(room.st);
  ldBuildQuestions(st).then((qs) => {
    room.building = false;
    if (ld.room !== room || !ldIsHost()) return;
    if (!qs.length) { room.err = "Chưa tải được từ vựng. Kiểm tra mạng rồi thử lại."; ldRender(); return; }
    const gid = Date.now() % 1e9;
    const ro = ldFighters().slice(0, 100).map((p) => [p.id, p.n, p.a, st.hp, 0, 0, 0, -1, 0, -1, -1, 0, 0, 0]);
    ldCast("start", { by: ld.id, g: gid, qs, st, ro, in: LD_INTRO_MS });
    ldBeginGame(gid, qs, st, ro, LD_INTRO_MS);
  }).catch(() => { room.building = false; room.err = "Lỗi soạn câu hỏi."; ldRender(); });
}

// ---------- Nhận tin trong phòng ----------
function ldOnCast(event, p) {
  const room = ld.room;
  if (!room) return;
  if (event !== "re") ldLog("<" + event + " i" + p.i + " by" + String(p.by || p.id || "").slice(-4));
  ldRefreshPlayers();
  const fromHost = typeof p.by === "string" && (p.by === room.hostId || !room.players.some((x) => x.id === p.by));
  if (event === "hello") {
    if (ldIsHost() && typeof p.id === "string") ldSendSync(p.id.slice(0, 40));
  } else if (event === "sync") {
    if (p.to === ld.id) ldApplySync(p);
  } else if (event === "set") {
    if (!fromHost || room.pub || room.phase !== "lobby") return;
    room.st = ldCleanSettings(p.st);
    ldRender();
  } else if (event === "cd") {
    if (!fromHost || room.phase !== "lobby") return;
    const ms = dvInt(p.ms, 0, 60000, 0);
    room.cdEnd = ms ? Date.now() + ms : 0;
    ldRender();
  } else if (event === "start") {
    const gid = dvInt(p.g, 0, 1e9, -1);
    if (gid < 0 || (room.game && room.game.g === gid)) return;
    if (room.phase === "game" && room.game && !room.game.over) return; // đang có ván khác chạy
    const qs = dvCleanQuestions(p.qs);
    if (!qs || qs.length > LD_MAX_Q) return;
    qs.forEach((q, i) => { q.l = Array.isArray(p.qs) && p.qs[i] ? dvInt(p.qs[i].l, 1, 4, 1) : 1; });
    ldBeginGame(gid, qs, ldCleanSettings(p.st), p.ro, dvInt(p.in, 0, 10000, LD_INTRO_MS));
  } else if (event === "q") {
    const game = room.game;
    if (!game || room.phase !== "game" || dvInt(p.g, 0, 1e9, -1) !== game.g || !ldTrustDriver(p, game)) return;
    const i = dvInt(p.i, 0, 999, -1);
    if (i < 0 || i >= game.qs.length) return;
    ldOpenQuestion(i, dvInt(p.ms, 1000, 30000, 10000));
  } else if (event === "a") {
    if (room.phase === "game") ldOnAnswerMsg(p);
  } else if (event === "rv") {
    if (room.phase === "game" && room.game && ldTrustDriver(p, room.game)) ldApplyReveal(p, false);
  } else if (event === "lobby") {
    if (fromHost && room.phase !== "lobby") ldBackToLobby();
  } else if (event === "re") {
    ldShowReaction(p);
  }
}
// Tin điều khiển ván ("q", "rv"): nhận từ chủ phòng (hoặc người gửi chưa kịp có trong presence),
// hoặc từ người dự bị khi chính máy này cũng thấy chủ phòng đã im quá lâu.
function ldTrustDriver(p, game) {
  const room = ld.room;
  if (typeof p.by !== "string") return false;
  if (p.by === room.hostId || !room.players.some((x) => x.id === p.by)) return true;
  return p.by === room.backupId && Date.now() > game.due + LD_STALL_MS - 2000;
}
function ldSendSync(toId) {
  const room = ld.room;
  const now = Date.now();
  const wins = [];
  room.wins.forEach((w, id) => wins.push([id, w.n, w.a, w.w]));
  const payload = { to: toId, by: ld.id, ph: room.phase, st: room.st, cd: room.cdEnd ? Math.max(0, room.cdEnd - now) : 0, wins: wins.slice(0, 50) };
  const game = room.game;
  if (game && (room.phase === "game" || room.phase === "over")) {
    const over = room.phase === "over";
    payload.ph = "game";
    payload.game = {
      g: game.g, qs: game.qs, st: game.st, ro: ldRosterArray(game), qi: game.qi, gph: over ? "rv" : game.ph,
      left: over ? 0 : Math.max(0, (game.ph === "intro" ? game.t0 : game.ph === "q" ? game.qEnd : game.rvEnd) - now),
      d: game.dist, sv: game.saved ? 1 : 0, end: game.over || over ? 1 : 0,
    };
  }
  ldCast("sync", payload);
}
function ldApplySync(p) {
  const room = ld.room;
  room.st = ldCleanSettings(p.st);
  if (Array.isArray(p.wins) && !room.wins.size) {
    p.wins.slice(0, 50).forEach((t) => {
      if (Array.isArray(t) && typeof t[0] === "string") room.wins.set(t[0].slice(0, 40), { n: dvCleanName(t[1]) || "Võ sĩ", a: dvInt(t[2], 0, LD_AVATARS.length - 1, 0), w: dvInt(t[3], 0, 9999, 0) });
    });
  }
  const sg = p.game && typeof p.game === "object" ? p.game : null;
  if (p.ph === "game" && sg) {
    const gid = dvInt(sg.g, 0, 1e9, -1);
    const left = dvInt(sg.left, 0, 60000, 0);
    let game = room.game;
    if (room.phase === "over" && game && game.g === gid) return;
    if (!game || game.g !== gid) {
      const qs = dvCleanQuestions(sg.qs);
      if (!qs || qs.length > LD_MAX_Q || gid < 0) return;
      qs.forEach((q, i) => { q.l = Array.isArray(sg.qs) && sg.qs[i] ? dvInt(sg.qs[i].l, 1, 4, 1) : 1; });
      ldBeginGame(gid, qs, ldCleanSettings(sg.st), sg.ro, sg.gph === "intro" ? left : 0);
      game = room.game;
    } else {
      ldApplyRosterArray(game, sg.ro, true);
    }
    const qi = dvInt(sg.qi, -1, game.qs.length - 1, -1);
    const now = Date.now();
    if (sg.gph === "q" && qi >= 0 && qi > game.lastQ) {
      game.qi = qi; game.lastQ = qi; game.lastRv = qi - 1; game.ph = "q";
      game.qStart = now; game.qDur = Math.max(1000, left); game.qEnd = now + left; game.due = game.qEnd + LD_GRACE_MS;
      game.answers = new Map(); game.mine = null; game.hide = []; game.shieldOn = false;
    } else if (sg.gph === "rv" && qi >= 0 && qi > game.lastRv) {
      game.qi = qi; game.lastQ = Math.max(game.lastQ, qi); game.lastRv = qi; game.ph = "rv";
      game.dist = Array.isArray(sg.d) ? [0, 1, 2, 3].map((k) => dvInt(sg.d[k], 0, 999, 0)) : [0, 0, 0, 0];
      game.saved = !!sg.sv; game.outNow = []; game.over = !!sg.end;
      game.rvEnd = now + left; game.due = game.rvEnd;
    }
    ldRender();
  } else if (p.ph === "lobby" && room.phase !== "game") {
    if (room.phase === "over") ldBackToLobby();
    const cd = dvInt(p.cd, 0, 60000, 0);
    room.cdEnd = cd ? Date.now() + cd : 0;
    ldRender();
  }
}

// ---------- Nhịp đồng hồ ----------
function ldStartTick() {
  if (ld.tick) return;
  ld.tick = setInterval(ldOnTick, 100);
}
function ldStopTick() {
  clearInterval(ld.tick);
  ld.tick = 0;
}
// Có phải máy này điều khiển ván không: chủ phòng, hoặc người dự bị khi chủ phòng im quá lâu.
function ldDrives(game, now) {
  if (ldIsHost()) return true;
  return ld.room.backupId === ld.id && now > game.due + LD_STALL_MS;
}
// Máy không phải chủ phòng: so ván/giai đoạn với presence của chủ phòng, lệch thì bắt kịp (tin "start"/"lobby" có thể rơi).
function ldCatchUp(now) {
  const room = ld.room;
  if (ldIsHost() || !room.players.length) return;
  const host = room.players[0];
  if (host.p === "l" && room.phase === "over") { ldBackToLobby(); return; }
  if ((host.p === "g" || host.p === "o") && host.g && host.g !== room.gid && now - ld.lastAsk > 3000) {
    ld.lastAsk = now;
    ldCast("hello", { id: ld.id });
  }
}
function ldOnTick() {
  const room = ld.room;
  if (!room) return;
  const now = Date.now();
  ldCatchUp(now);
  if (room.phase === "lobby") {
    if (room.pub && ldIsHost()) {
      const n = ldFighters().length;
      if (n >= 2 && !room.cdEnd && !room.building) {
        room.cdEnd = now + LD_AUTO_START_MS;
        ldCast("cd", { by: ld.id, ms: LD_AUTO_START_MS });
        ldRender();
      } else if (n < 2 && room.cdEnd) {
        room.cdEnd = 0;
        ldCast("cd", { by: ld.id, ms: 0 });
        ldRender();
      } else if (room.cdEnd && now >= room.cdEnd) {
        room.cdEnd = 0;
        ldHostStart();
      }
    }
    const cdEl = document.getElementById("ldCd");
    if (cdEl && room.cdEnd) cdEl.textContent = String(Math.max(0, Math.ceil((room.cdEnd - now) / 1000)));
    return;
  }
  if (room.phase === "over") {
    if (room.pub && ldIsHost() && now - room.game.overAt >= LD_OVER_HOLD_MS) {
      ldCast("lobby", { by: ld.id });
      ldBackToLobby();
      return;
    }
    const el = document.getElementById("ldNextIn");
    if (el) el.textContent = String(Math.max(0, Math.ceil((room.game.overAt + LD_OVER_HOLD_MS - now) / 1000)));
    return;
  }
  const game = room.game;
  if (!game) return;
  // Hiển thị
  if (game.ph === "intro") {
    const el = document.getElementById("ldIntroNum");
    if (el) el.textContent = String(Math.max(1, Math.ceil((game.t0 - now) / 1000)));
  } else if (game.ph === "q") {
    const dl = ldMyDeadline(game);
    const left = Math.max(0, dl - now);
    const bar = document.getElementById("ldTimeBar");
    if (bar) {
      bar.style.transform = `scaleX(${Math.min(1, left / Math.max(1, game.qDur))})`;
      bar.classList.toggle("is-low", left < 3000);
    }
    const num = document.getElementById("ldTimeNum");
    if (num) num.textContent = String(Math.ceil(left / 1000));
    if (left <= 0 && !game.lockedShown) { game.lockedShown = true; ldRenderQuestion(); }
    if (left > 0) game.lockedShown = false;
  } else if (game.ph === "rv") {
    const el = document.getElementById("ldNextQ");
    if (el) el.textContent = String(Math.max(0, Math.ceil((game.rvEnd - now) / 1000)));
  }
  // Người chơi: gửi lại đáp án (tin có thể rơi); trọng tài im quá hạn → xin đồng bộ lại.
  if (!ldIsHost()) {
    const m = game.mine;
    if (game.ph === "q" && m && m.sends < 3 && now - m.sentAt > 1500) { m.sends += 1; m.sentAt = now; ldSendAnswer(game); }
    if (now > game.due + 2500 && now - ld.lastAsk > 3000) { ld.lastAsk = now; ldCast("hello", { id: ld.id }); }
  }
  // Điều khiển (trọng tài)
  if (game.ph === "intro") {
    if (now >= game.t0 && ldDrives(game, now)) ldHostOpen(0);
  } else if (game.ph === "q") {
    if (ldDrives(game, now)) {
      const alive = ldAlive(game).filter((p) => ldPresent(p.id));
      const allIn = alive.length > 0 && alive.every((p) => game.answers.has(p.id));
      const lastAt = Math.max(0, ...Array.from(game.answers.values()).map((a) => a.at || game.qStart));
      if (now >= game.qEnd + LD_GRACE_MS || (allIn && now >= lastAt + 600 && now >= game.qStart + 1500)) ldJudge();
    }
  } else if (game.ph === "rv") {
    if (now >= game.rvEnd) {
      if (game.over) { ldEndGame(); return; }
      if (ldDrives(game, now)) ldHostOpen(game.qi + 1);
    }
  }
}
function ldHostOpen(i) {
  const game = ld.room.game;
  ldLog(">q i" + i);
  if (!game || i >= game.qs.length) return;
  const ms = ldDurFor(game.qs[i], i);
  ldCast("q", { by: ld.id, g: game.g, i, ms });
  ldOpenQuestion(i, ms);
}

// ---------- Cảm xúc ----------
function ldSendReaction(idx) {
  const now = Date.now();
  if (now - ld.lastReact < 1200) return;
  ld.lastReact = now;
  const me = ldMyMeta();
  const p = { id: ld.id, e: idx, n: me.n, a: me.a };
  ldCast("re", p);
  ldShowReaction(p);
}
function ldShowReaction(p) {
  const e = DV_REACTS[dvInt(p.e, 0, DV_REACTS.length - 1, 0)];
  const id = typeof p.id === "string" ? p.id.slice(0, 40) : "";
  const now = Date.now();
  const hist = (ld.reactLog[id] || []).filter((t) => now - t < 5000);
  if (hist.length >= 3) return;
  hist.push(now);
  ld.reactLog[id] = hist;
  const layer = document.getElementById("ldBubbles");
  if (!layer) return;
  const b = document.createElement("div");
  b.className = "tdh-ld-bubble";
  b.style.left = 8 + Math.floor(Math.random() * 70) + "%";
  b.innerHTML = `<b>${e}</b><span>${ldAv(p.a)} ${escapeHtml(dvCleanName(p.n) || "Võ sĩ")}</span>`;
  layer.appendChild(b);
  setTimeout(() => b.remove(), 2600);
}

// ---------- Giao diện ----------
function ldIsOpen() {
  const m = document.getElementById("loiDaiModal");
  return !!(m && !m.classList.contains("hidden"));
}
function openLoiDaiModal(opts) {
  const m = document.getElementById("loiDaiModal");
  if (!m || !ld) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  if (typeof closeHvGameModal === "function") closeHvGameModal();
  if (typeof closeDuaVitModal === "function") closeDuaVitModal();
  m.classList.remove("hidden");
  if (!ld.want[ldHallTopic()]) ldWant(ldHallTopic(), ldHallMeta());
  if (opts && opts.code) {
    if (!ldLoadPrefs().name) { ld.screen = "menu"; ld.pendingCode = opts.code; ldRender(); return; }
    ldEnterRoom({ code: opts.code });
    return;
  }
  if (!ld.room) ld.screen = "menu";
  ldRender();
}
function closeLoiDaiModal() {
  const m = document.getElementById("loiDaiModal");
  if (!m || m.classList.contains("hidden")) return;
  m.classList.add("hidden");
  ldLeaveRoom(true);
  ldStopTick();
  ldDisconnect();
}
function ldRenderNet() {
  const el = document.getElementById("ldNet");
  if (el) {
    el.className = "tdh-ld-net is-" + ld.net;
    el.textContent = ld.net === "on" ? "Đã kết nối" : ld.net === "retry" ? "Mất kết nối, đang nối lại…" : ld.net === "fail" ? "Không kết nối được" : "Đang kết nối…";
  }
  ldUpdateHallCounts();
}
function ldMenuHtml() {
  const prefs = ldLoadPrefs();
  const avs = LD_AVATARS.map((a, i) => `<button type="button" class="tdh-ld-avbtn${i === prefs.av ? " is-on" : ""}" data-ld-av="${i}" aria-label="Linh vật ${i + 1}">${a}</button>`).join("");
  const pending = ld.pendingCode ? `<p class="tdh-ld-note is-info">Bạn được mời vào lôi đài <b>${escapeHtml(ld.pendingCode)}</b>. Đặt tên rồi bấm <b>Vào phòng</b>.</p>` : "";
  return `
    <div class="tdh-ld-hero">
      <div class="tdh-ld-hero-seal zh" aria-hidden="true">擂台</div>
      <div>
        <p class="tdh-ld-lead"><strong>Lôi đài Sinh tồn</strong> — cả phòng cùng nhận một câu, cùng đếm ngược. Sai hoặc hết giờ là mất tim ❤️, hết tim là rời lôi đài. Người trụ lại cuối cùng là vô địch!</p>
        <p class="tdh-ld-sub">Câu khó dần HSK 1 → 4, thời gian ngắn dần. Mỗi ván có ✂️ Bỏ 2 phương án và 🛡 Khiên đỡ đòn. <span id="ldOnlineNum" class="tdh-ld-online"></span></p>
      </div>
    </div>
    ${pending}
    <div class="tdh-ld-me">
      <label class="tdh-ld-namebox">Tên võ sĩ
        <input type="text" id="ldNameInput" maxlength="16" placeholder="VD: Minh Anh" value="${escapeHtml(prefs.name)}" autocomplete="nickname">
      </label>
      <div class="tdh-ld-avs" role="group" aria-label="Chọn linh vật">${avs}</div>
    </div>
    <section class="tdh-ld-sec">
      <h4>⚔️ Lôi đài chung</h4>
      <p class="tdh-ld-hint">Ai đang online cũng vào được. Có từ 2 người là tự khai cuộc sau 20 giây, đấu liên tục. Leo thang HSK 1 → 4, 3 tim.</p>
      <button type="button" class="tdh-ld-pub" data-ld-pub><strong>Vào lôi đài chung</strong><span id="ldPubNum"></span></button>
    </section>
    <section class="tdh-ld-sec">
      <h4>🏯 Phòng riêng với bạn bè / lớp học</h4>
      <p class="tdh-ld-hint">Tạo phòng, gửi link hoặc mã 5 ký tự. Chủ phòng chọn cấp, số tim, dạng câu rồi bấm Khai cuộc. Giáo viên có thể chỉ chiếu màn hình làm trọng tài.</p>
      <div class="tdh-ld-row">
        <button type="button" class="btn-pill primary" data-ld-create>＋ Tạo phòng</button>
        <span class="tdh-ld-or">hoặc</span>
        <input type="text" id="ldCodeInput" class="tdh-ld-code-in" maxlength="5" placeholder="MÃ PHÒNG" value="${escapeHtml(ld.pendingCode || "")}" autocomplete="off" spellcheck="false" aria-label="Mã phòng">
        <button type="button" class="btn-pill" data-ld-join>Vào phòng</button>
      </div>
      <p class="tdh-ld-err" id="ldMenuErr" aria-live="polite"></p>
    </section>
    <p class="tdh-ld-foot">${prefs.games ? `Bạn đã đấu ${prefs.games} ván, vô địch ${prefs.wins} lần, chuỗi đúng dài nhất ${prefs.best}. ` : ""}Thích đua tốc độ? <button type="button" class="tdh-ld-link" data-open-duavit>🦆 Đua vịt online</button></p>
    <p class="tdh-ld-net is-${ld.net}" id="ldNet"></p>`;
}
function ldRoomHeadHtml(room) {
  const title = room.pub ? "⚔️ Lôi đài chung" : `🏯 Phòng <b class="tdh-ld-code">${escapeHtml(room.code)}</b>`;
  const joined = ld.joins[room.topic] && ld.joins[room.topic].ok;
  return `
    <div class="tdh-ld-head">
      <div class="tdh-ld-title">${title}<span class="tdh-ld-count">${room.players.length} người${joined ? "" : " · đang vào phòng…"}</span></div>
      <button type="button" class="btn-pill" data-ld-leave>← Rời phòng</button>
    </div>
    ${room.err ? `<p class="tdh-ld-note is-bad">${escapeHtml(room.err)}</p>` : ""}`;
}
function ldSettingsHtml(room, canEdit) {
  const st = room.st;
  const chip = (attr, val, on, label) => canEdit
    ? `<button type="button" class="tdh-ld-chip${on ? " is-on" : ""}" ${attr}="${val}">${label}</button>`
    : `<span class="tdh-ld-chip${on ? " is-on" : ""} is-ro">${label}</span>`;
  const lv = LD_LEVELS.map((n) => chip("data-ld-set-lv", n, st.lv === n, n ? "HSK " + n : "🪜 Leo thang 1→4")).join("");
  const hp = LD_HPS.map((n) => chip("data-ld-set-hp", n, st.hp === n, ldHearts(n, n) + (n === 1 ? " Đột tử" : ""))).join("");
  const types = DV_TYPES.map(([id, zh, vi]) => chip("data-ld-set-t", id, st.t.includes(id), `<b class="zh">${zh}</b> ${vi}`)).join("");
  return `
    <div class="tdh-ld-settings">
      <div><span>Cấp</span><div class="tdh-ld-chips">${lv}</div></div>
      <div><span>Số tim</span><div class="tdh-ld-chips">${hp}</div></div>
      <div><span>Dạng câu</span><div class="tdh-ld-chips">${types}</div></div>
    </div>`;
}
function ldReactBarHtml() {
  return `<div class="tdh-ld-reacts" role="group" aria-label="Thả cảm xúc">${DV_REACTS.map((e, i) => `<button type="button" data-ld-react="${i}" aria-label="Thả ${e}">${e}</button>`).join("")}</div>`;
}
function ldWinsHtml(room) {
  if (!room.wins.size) return "";
  const arr = Array.from(room.wins.entries()).sort((a, b) => b[1].w - a[1].w).slice(0, 10);
  return `<div class="tdh-ld-wins"><strong>🏆 Bảng vô địch của phòng</strong><ol>${arr.map(([id, w]) => `
    <li class="${id === ld.id ? "is-me" : ""}"><span>${ldAv(w.a)} ${escapeHtml(w.n)}</span><b>×${w.w}</b></li>`).join("")}</ol></div>`;
}
function ldLobbyHtml(room) {
  const host = ldIsHost();
  const players = room.players.map((p) => `
    <li class="${p.id === ld.id ? "is-me" : ""}${p.sp ? " is-sp" : ""}">
      <span class="tdh-ld-av">${ldAv(p.a)}</span>
      <span class="tdh-ld-pn">${escapeHtml(p.n)}${p.id === ld.id ? " (bạn)" : ""}</span>
      ${p.id === room.hostId ? `<i title="Chủ phòng · trọng tài">👑</i>` : ""}${p.sp ? `<i title="Chỉ chiếu">📺</i>` : ""}
    </li>`).join("");
  let action = "";
  if (room.pub) {
    action = room.cdEnd
      ? `<div class="tdh-ld-cdbox">Khai cuộc sau <b id="ldCd">${Math.max(0, Math.ceil((room.cdEnd - Date.now()) / 1000))}</b> giây…</div>`
      : `<div class="tdh-ld-cdbox is-wait">Đang chờ đối thủ… (cần ít nhất 2 người). Rủ bạn bè vào <b>Lôi đài chung</b> nhé!</div>`;
  } else if (host) {
    const n = ldFighters().length;
    action = `
      <div class="tdh-ld-row">
        <button type="button" class="btn-pill primary tdh-ld-start" data-ld-start ${room.building || !n ? "disabled" : ""}>${room.building ? "Đang soạn câu hỏi…" : "⚔️ Khai cuộc"}</button>
        <label class="tdh-ld-check"><input type="checkbox" data-ld-spectate ${room.spectate ? "checked" : ""}> 📺 Tôi chỉ chiếu, làm trọng tài (giáo viên, không đấu)</label>
      </div>
      ${n === 1 ? `<p class="tdh-ld-hint">Chỉ có 1 võ sĩ: bạn vẫn khai cuộc để luyện được (đấu đến khi hết tim).</p>` : ""}`;
  } else {
    action = `<div class="tdh-ld-cdbox is-wait">Chờ chủ phòng bấm Khai cuộc…</div>`;
  }
  const invite = room.pub ? "" : `
    <div class="tdh-ld-invite">
      <span>Mời bạn: gửi mã <b class="tdh-ld-code">${escapeHtml(room.code)}</b> hoặc link</span>
      <input type="text" id="ldLinkBox" readonly value="${escapeHtml(ldRoomLink(room.code))}" aria-label="Link phòng">
      <button type="button" class="btn-pill" data-ld-copy>📋 Sao chép</button>
      ${navigator.share ? `<button type="button" class="btn-pill" data-ld-share>📤 Chia sẻ…</button>` : ""}
      <span class="tdh-ld-copied" id="ldCopied" aria-live="polite"></span>
    </div>`;
  return `
    ${invite}
    ${room.pub ? `<p class="tdh-ld-hint">Luật: leo thang HSK 1 → 4 · 3 tim · trộn đủ 6 dạng câu. Sai hoặc hết giờ mất 1 tim.</p>` : ldSettingsHtml(room, host)}
    <ul class="tdh-ld-players">${players}</ul>
    ${action}
    ${ldWinsHtml(room)}
    <details class="tdh-ld-rules"><summary>Luật chơi chi tiết</summary><ul>
      <li>Cả phòng cùng nhận một câu. Chọn đáp án trước khi hết giờ; chọn rồi không đổi được.</li>
      <li>Đáp án chỉ hiện khi hết giờ hoặc khi mọi người đã chọn xong. Sai hoặc bỏ trống: mất 1 tim. Hết tim: bị loại, ngồi xem tiếp.</li>
      <li>Điểm câu đúng = 100 + thưởng tốc độ (tối đa 100) + thưởng chuỗi đúng (20 mỗi câu liền, tối đa 80).</li>
      <li>✂️ Bỏ 2 phương án và 🛡 Khiên (sai câu đó không mất tim): mỗi thứ dùng 1 lần mỗi ván. Bật khiên trước khi chọn đáp án.</li>
      <li>Mọi người còn lại cùng hết tim ở một câu → "Cứu cả phòng", không ai bị loại. Còn 1 người là ván kết thúc; hết 30 câu thì xếp theo điểm.</li>
    </ul></details>`;
}
function ldGameHtml(room) {
  const game = room.game;
  const me = ldMe();
  const alive = ldAlive(game).length;
  let note = "";
  if (!me) note = `<p class="tdh-ld-note is-info">${room.spectate ? "📺 Chế độ chiếu: bạn làm trọng tài, cả lớp đấu trên máy của mình." : "Ván đang diễn ra — bạn xem trước, ván sau vào đấu nhé!"}</p>`;
  else if (me.out >= 0) note = `<p class="tdh-ld-note is-out">☠️ Bạn đã rời lôi đài ở câu ${me.out + 1}. Ở lại cổ vũ mọi người nhé!</p>`;
  const q = game.qi >= 0 ? game.qs[game.qi] : null;
  const duel = game.roster.size > 2 && alive === 2 && game.ph !== "intro";
  return `
    <div class="tdh-ld-bar">
      <span class="tdh-ld-qno">${game.qi >= 0 ? `Câu <b>${game.qi + 1}</b>/${game.qs.length}` : "Chuẩn bị"}${q ? ` · <i class="tdh-ld-lvtag l${q.l || 1}">HSK ${q.l || 1}</i>` : ""}</span>
      <span class="tdh-ld-alive">Còn <b>${alive}</b>/${game.roster.size} võ sĩ</span>
      ${me ? `<span class="tdh-ld-mine"><span class="tdh-ld-hp" aria-label="${me.hp} tim">${ldHearts(me.hp, game.hpMax)}</span> <b>${me.sc}</b> điểm</span>` : ""}
    </div>
    ${duel ? `<div class="tdh-ld-duel">⚔️ ĐẤU TAY ĐÔI — chỉ còn 2 võ sĩ!</div>` : ""}
    ${note}
    <div class="tdh-ld-stage" id="ldStage"></div>
    <div class="tdh-ld-arena" id="ldArena"></div>`;
}
function ldOptLabel(q, i) {
  return escapeHtml(q.o[i]);
}
function ldPromptHtml(q) {
  if (q.k === "hv") return `<div class="tdh-ld-word zh">${escapeHtml(q.z)}</div><div class="tdh-ld-hvline">${escapeHtml(q.hv)}</div><div class="tdh-ld-ask">Âm Hán-Việt gợi ý nghĩa gì?</div>`;
  if (q.k === "nghia") return `<div class="tdh-ld-word zh">${escapeHtml(q.z)}</div><div class="tdh-ld-pyline">${escapeHtml(q.py)}</div><div class="tdh-ld-ask">Nghĩa là gì?</div>`;
  if (q.k === "chu") return `<div class="tdh-ld-vi">${escapeHtml(q.vi)}</div><div class="tdh-ld-ask">Chữ Hán nào mang nghĩa này?</div>`;
  if (q.k === "thanh") return `<div class="tdh-ld-word zh">${escapeHtml(q.z)}</div><div class="tdh-ld-ask">Đọc đúng thanh điệu là? <small>(${escapeHtml(q.vi)})</small></div>`;
  if (q.k === "nghe") {
    const canSpeak = "speechSynthesis" in window;
    return `<button type="button" class="tdh-ld-listen" data-ld-say aria-label="Nghe lại">🔊</button>${canSpeak ? "" : `<div class="tdh-ld-pyline">${escapeHtml(q.py)}</div>`}<div class="tdh-ld-ask">Nghe và chọn chữ đúng</div>`;
  }
  return `<div class="tdh-ld-sent zh">${escapeHtml(q.s)}</div><div class="tdh-ld-ask">${escapeHtml(q.sv)}</div>`;
}
function ldStageHtml(room) {
  const game = room.game;
  if (game.ph === "intro") {
    return `<div class="tdh-ld-intro"><div class="tdh-ld-intro-zh zh">擂台 · 开始!</div><div class="tdh-ld-intro-num" id="ldIntroNum">${Math.max(1, Math.ceil((game.t0 - Date.now()) / 1000))}</div><p>${game.roster.size} võ sĩ · ${ldHearts(game.hpMax, game.hpMax)} · ${ldLevelName(game.st.lv)}</p></div>`;
  }
  const q = game.qs[game.qi];
  const me = ldMe();
  const typeInfo = DV_TYPES.find((t) => t[0] === q.k) || DV_TYPES[0];
  const optZh = q.k === "chu" || q.k === "nghe" || q.k === "cau";
  const reveal = game.ph === "rv";
  const total = game.dist.reduce((s, x) => s + x, 0) || 1;
  const mineCh = reveal ? (me ? me.ch : -1) : game.mine ? game.mine.ch : -1;
  const locked = !reveal && (!ldCanAnswer());
  const opts = q.o.map((o, i) => {
    let cls = "tdh-ld-opt" + (optZh ? " zh" : "");
    if (reveal) cls += i === q.a ? " is-right" : i === mineCh ? " is-wrong" : " is-dim";
    else if (i === mineCh) cls += " is-picked";
    else if (game.hide.includes(i)) cls += " is-cut";
    else if (locked) cls += " is-dim";
    const bar = reveal ? `<em class="tdh-ld-distbar" style="--w:${Math.round((game.dist[i] / total) * 100)}%"></em><small class="tdh-ld-distn">${game.dist[i]}</small>` : "";
    return `<button type="button" class="${cls}" data-ld-opt="${i}" ${reveal || locked || game.hide.includes(i) ? "disabled" : ""}>${bar}<kbd>${i + 1}</kbd><span>${ldOptLabel(q, i)}</span></button>`;
  }).join("");
  let foot = "";
  if (game.ph === "q") {
    const tools = me && me.out < 0 ? `
      <div class="tdh-ld-tools">
        <button type="button" class="tdh-ld-tool" data-ld-fifty ${game.fifty || !ldCanAnswer() ? "disabled" : ""}>✂️ Bỏ 2 phương án${game.fifty ? " (đã dùng)" : ""}</button>
        <button type="button" class="tdh-ld-tool${game.shieldOn ? " is-on" : ""}" data-ld-shield ${me.sh || !ldCanAnswer() ? "disabled" : ""}>🛡 Khiên${me.sh ? " (đã dùng)" : game.shieldOn ? " đang bật" : ""}</button>
      </div>` : "";
    foot = `${tools}<div class="tdh-ld-wait" id="ldWait">${ldWaitText(game)}</div>`;
  } else {
    foot = ldRevealHtml(game, q);
  }
  return `
    <div class="tdh-ld-timer"><div class="tdh-ld-timebar" id="ldTimeBar" style="transform:scaleX(${reveal ? 0 : 1})"></div><b id="ldTimeNum">${reveal ? "" : Math.ceil(game.qDur / 1000)}</b></div>
    <div class="tdh-ld-card">
      <span class="tdh-ld-type"><b class="zh">${typeInfo[1]}</b> ${typeInfo[2]}</span>
      ${ldPromptHtml(q)}
    </div>
    <div class="tdh-ld-opts">${opts}</div>
    ${foot}`;
}
function ldWaitText(game) {
  const me = ldMe();
  const alive = ldAlive(game).filter((p) => ldPresent(p.id));
  const done = alive.filter((p) => game.answers.has(p.id)).length;
  const left = Math.max(0, alive.length - done);
  if (me && me.out < 0) {
    if (game.mine) return `🔒 Đã chốt đáp án ${game.mine.ch + 1}${game.mine.sh ? " · 🛡 có khiên" : ""}. ${left ? `Chờ ${left} người nữa…` : "Mọi người đã chọn xong — lật bài!"}`;
    if (Date.now() >= ldMyDeadline(game)) return "⏰ Hết giờ!";
    return `${done}/${alive.length} người đã chốt đáp án`;
  }
  return `${done}/${alive.length} võ sĩ đã chốt đáp án…`;
}
function ldRenderWaiting() {
  const el = document.getElementById("ldWait");
  if (el && ld.room && ld.room.game) el.textContent = ldWaitText(ld.room.game);
}
function ldRevealHtml(game, q) {
  const me = ldMe();
  let head = "";
  if (me && game.lastRv === game.qi) {
    if (me.out === game.qi) head = `<div class="tdh-ld-verdict is-out">☠️ Hết tim — bạn rời lôi đài!</div>`;
    else if (me.out >= 0) head = "";
    else if (me.r === 1) head = `<div class="tdh-ld-verdict is-ok">✓ Chính xác! +${me.gain}${me.st >= 3 ? ` · 🔥 ${me.st} câu liền` : ""}</div>`;
    else if (me.shUsed) head = `<div class="tdh-ld-verdict is-shield">🛡 Khiên đỡ đòn — không mất tim!</div>`;
    else if (game.saved) head = `<div class="tdh-ld-verdict is-saved">😮‍💨 Cả phòng cùng sai — được cứu, giữ 1 tim!</div>`;
    else head = `<div class="tdh-ld-verdict is-bad">${me.r === -1 ? "⏰ Không kịp chọn" : "✗ Sai rồi"} — mất 1 tim 💔</div>`;
  }
  const outs = game.outNow.map((id) => game.roster.get(id)).filter(Boolean);
  const outLine = outs.length
    ? `<div class="tdh-ld-outline">☠️ Rời lôi đài: ${outs.slice(0, 8).map((p) => `${ldAv(p.a)} ${escapeHtml(p.n)}`).join(", ")}${outs.length > 8 ? ` và ${outs.length - 8} người khác` : ""}</div>`
    : game.saved ? `<div class="tdh-ld-outline is-saved">Không ai bị loại — cả phòng được cứu!</div>` : "";
  const rank = ldRanking(game).slice(0, 5);
  const top = rank.map((p) => {
    const before = game.prevRank.get(p.id);
    const move = before && before > p.rank ? `<i class="up">▲${before - p.rank}</i>` : before && before < p.rank ? `<i class="down">▼${p.rank - before}</i>` : "";
    return `<li class="${p.id === ld.id ? "is-me" : ""}${p.out >= 0 ? " is-out" : ""}"><b>${p.rank}</b><span>${ldAv(p.a)} ${escapeHtml(p.n)}</span>${move}<em>${p.out >= 0 ? "☠️" : ldHearts(p.hp, game.hpMax)}</em><strong>${p.sc}</strong></li>`;
  }).join("");
  return `
    ${head}
    <div class="tdh-ld-answer"><span class="zh">${escapeHtml(q.z)}</span> ${escapeHtml(q.py)}${q.hv ? ` · ${escapeHtml(q.hv)}` : ""} · ${escapeHtml(q.vi)}</div>
    ${outLine}
    <ol class="tdh-ld-top">${top}</ol>
    <div class="tdh-ld-nextq">${game.over ? "Ván đấu kết thúc…" : `Câu tiếp sau <b id="ldNextQ">${Math.max(0, Math.ceil((game.rvEnd - Date.now()) / 1000))}</b> giây`}</div>`;
}
function ldRenderQuestion() {
  const stage = document.getElementById("ldStage");
  const room = ld.room;
  if (!stage || !room || !room.game || room.phase !== "game") return;
  stage.innerHTML = ldStageHtml(room);
  const game = room.game;
  if (game.ph === "q") {
    const q = game.qs[game.qi];
    if (q.k === "nghe" && game.spoke !== game.qi) {
      game.spoke = game.qi;
      try { speak(q.z); } catch (e) {}
    }
  }
}
function ldRenderArena() {
  const el = document.getElementById("ldArena");
  const room = ld.room;
  if (!el || !room || !room.game) return;
  const game = room.game;
  const list = Array.from(game.roster.values());
  list.sort((a, b) => (a.id === ld.id ? -1 : b.id === ld.id ? 1 : 0) || ((a.out < 0 ? 0 : 1) - (b.out < 0 ? 0 : 1)) || (b.sc - a.sc));
  el.classList.toggle("is-many", list.length > 12);
  el.innerHTML = list.map((p) => {
    let cls = "tdh-ld-fighter";
    if (p.id === ld.id) cls += " is-me";
    if (p.out >= 0 && !(game.ph === "rv" && p.out === game.qi)) cls += " is-out";
    if (!ldPresent(p.id)) cls += " is-gone";
    let badge = "";
    if (game.ph === "q" && p.out < 0) {
      if (game.answers.has(p.id)) { cls += " is-locked"; badge = "🔒"; }
    } else if (game.ph === "rv" && game.lastRv === game.qi && (p.out < 0 || p.out === game.qi)) {
      if (p.out === game.qi) { cls += " is-ko"; badge = "☠️"; }
      else if (p.r === 1) { cls += " is-right"; badge = "✓"; }
      else if (p.shUsed) { cls += " is-shield"; badge = "🛡"; }
      else { cls += " is-wrong"; badge = p.r === -1 ? "⏰" : "✗"; }
    }
    return `<div class="${cls}"><span class="tdh-ld-fav">${ldAv(p.a)}${badge ? `<i>${badge}</i>` : ""}</span><span class="tdh-ld-fn">${escapeHtml(p.n)}</span><span class="tdh-ld-fhp">${p.out >= 0 ? "☠️" : ldHearts(p.hp, game.hpMax)}</span><b class="tdh-ld-fsc">${p.sc}</b></div>`;
  }).join("");
}
function ldOverHtml(room) {
  const game = room.game;
  const rank = ldRanking(game);
  const champ = rank[0];
  const me = ldMe();
  const solo = game.roster.size < 2;
  let head = "Kết thúc ván đấu";
  if (me) {
    if (!solo && champ && champ.id === ld.id) head = "🏆 Bạn là VÔ ĐỊCH lôi đài!";
    else if (solo) head = `Bạn trụ được ${me.out >= 0 ? me.out + 1 : game.qi + 1} câu, đúng ${me.ok} câu`;
    else head = `Bạn đứng hạng ${me.rank}/${rank.length}`;
  }
  const champBox = !solo && champ ? `
    <div class="tdh-ld-champ">
      <div class="tdh-ld-champ-av">${ldAv(champ.a)}<i>👑</i></div>
      <div><small>Vô địch</small><strong>${escapeHtml(champ.n)}</strong><span>${champ.out < 0 ? ldHearts(champ.hp, game.hpMax) + " · " : ""}${champ.sc} điểm · đúng ${champ.ok}</span></div>
    </div>` : "";
  const rows = rank.map((p) => `<tr class="${p.id === ld.id ? "is-me" : ""}"><td>${p.rank}</td><td>${ldAv(p.a)} ${escapeHtml(p.n)}</td><td>${p.out >= 0 ? `câu ${p.out + 1}` : "trụ vững"}</td><td>${p.ok}</td><td>${p.best}</td><td><b>${p.sc}</b></td></tr>`).join("");
  const wrong = me && game.wrong.length
    ? `<details class="tdh-ld-wrong"><summary>Ôn lại ${game.wrong.length} câu sai / bỏ lỡ</summary><ul>${game.wrong.map((q) => `<li><span class="zh">${escapeHtml(q.z)}</span> ${escapeHtml(q.py)}${q.hv ? ` · ${escapeHtml(q.hv)}` : ""} — ${escapeHtml(q.vi)}</li>`).join("")}</ul></details>`
    : "";
  let next = "";
  if (room.pub) next = `<div class="tdh-ld-cdbox">Quay lại sảnh chờ sau <b id="ldNextIn">${Math.max(0, Math.ceil((game.overAt + LD_OVER_HOLD_MS - Date.now()) / 1000))}</b> giây…</div>`;
  else if (ldIsHost()) next = `<div class="tdh-ld-row"><button type="button" class="btn-pill primary" data-ld-again>⚔️ Đấu ván mới</button><button type="button" class="btn-pill" data-ld-lobby>⚙️ Đổi luật</button></div>`;
  else next = `<div class="tdh-ld-cdbox is-wait">Chờ chủ phòng mở ván mới…</div>`;
  return `
    <div class="tdh-ld-over">
      <h3>${head}</h3>
      <p class="tdh-ld-sub">${game.xpGain ? `+${game.xpGain} XP · ` : ""}${game.qi + 1} câu · ${ldLevelName(game.st.lv)}</p>
      ${champBox}
      <div class="tdh-ld-tablewrap"><table class="tdh-ld-table"><thead><tr><th>#</th><th>Võ sĩ</th><th>Trụ đến</th><th>Đúng</th><th>Chuỗi</th><th>Điểm</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${wrong}
      ${next}
    </div>`;
}
function ldRender() {
  const body = document.getElementById("loiDaiBody");
  if (!body || !ld) return;
  const room = ld.room;
  if (ld.screen !== "room" || !room) {
    const active = document.activeElement;
    const keepName = active && active.id === "ldNameInput";
    body.innerHTML = ldMenuHtml();
    ldRenderNet();
    if (keepName) document.getElementById("ldNameInput").focus();
    return;
  }
  ldRefreshPlayers();
  let inner = "";
  if (room.phase === "lobby") inner = ldLobbyHtml(room);
  else if (room.phase === "game") inner = ldGameHtml(room);
  else inner = ldOverHtml(room);
  body.innerHTML = `<div class="tdh-ld-room is-${room.phase}">${ldRoomHeadHtml(room)}${inner}${ldReactBarHtml()}<div class="tdh-ld-bubbles" id="ldBubbles" aria-hidden="true"></div></div>`;
  if (room.phase === "game") {
    ldRenderQuestion();
    ldRenderArena();
  }
}
function ldSaveName() {
  const inp = document.getElementById("ldNameInput");
  if (!inp) return ldLoadPrefs().name;
  const prefs = ldLoadPrefs();
  prefs.name = dvCleanName(inp.value);
  ldSavePrefs(prefs);
  return prefs.name;
}
function ldNeedName() {
  if (ldSaveName()) return false;
  const err = document.getElementById("ldMenuErr");
  if (err) err.textContent = "Đặt tên võ sĩ trước đã để mọi người biết bạn là ai nhé!";
  const inp = document.getElementById("ldNameInput");
  if (inp) inp.focus();
  return true;
}
function ldChangeSetting(fn) {
  const room = ld.room;
  if (!room || room.pub || !ldIsHost() || room.phase !== "lobby") return;
  fn(room.st);
  if (!room.st.t.length) room.st.t = ["hv"];
  const prefs = ldLoadPrefs();
  prefs.lv = room.st.lv;
  prefs.hp = room.st.hp;
  ldSavePrefs(prefs);
  ldCast("set", { by: ld.id, st: room.st });
  ldRender();
}
function ldCopyLink() {
  const room = ld.room;
  if (!room || room.pub) return;
  const link = ldRoomLink(room.code);
  const text = `Lên lôi đài tiếng Trung với mình! Mã phòng ${room.code} 👉 ${link}`;
  const done = (ok) => { const el = document.getElementById("ldCopied"); if (el) el.textContent = ok ? "Đã sao chép!" : "Hãy chọn link và sao chép."; };
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); return; }
  const inp = document.getElementById("ldLinkBox");
  if (inp) {
    inp.value = text; inp.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    inp.value = link;
    done(ok);
  }
}

// Click: trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleLoiDaiClick(e) {
  if (e.target.closest("[data-open-loidai]")) {
    openLoiDaiModal();
    return true;
  }
  if (e.target.id === "btnCloseLoiDai" || e.target.id === "loiDaiModal") {
    closeLoiDaiModal();
    return true;
  }
  if (!e.target.closest("#loiDaiModal") || !ld) return false;
  const av = e.target.closest("[data-ld-av]");
  if (av) {
    ldSaveName();
    const prefs = ldLoadPrefs();
    prefs.av = dvInt(av.dataset.ldAv, 0, LD_AVATARS.length - 1, 0);
    ldSavePrefs(prefs);
    ldRender();
    return true;
  }
  if (e.target.closest("[data-ld-pub]")) {
    if (ldNeedName()) return true;
    ld.pendingCode = "";
    ldEnterRoom({ pub: true });
    return true;
  }
  if (e.target.closest("[data-ld-create]")) {
    if (ldNeedName()) return true;
    ld.pendingCode = "";
    ldEnterRoom({ code: dvNewCode(), creator: true });
    return true;
  }
  if (e.target.closest("[data-ld-join]")) {
    const inp = document.getElementById("ldCodeInput");
    const code = dvNormCode(inp ? inp.value : "");
    const err = document.getElementById("ldMenuErr");
    if (!code) { if (err) err.textContent = "Mã phòng gồm 5 ký tự, ví dụ K7QMA."; return true; }
    if (ldNeedName()) return true;
    ld.pendingCode = "";
    ldEnterRoom({ code });
    return true;
  }
  if (e.target.closest("[data-ld-leave]")) {
    ldLeaveRoom(false);
    return true;
  }
  const opt = e.target.closest("[data-ld-opt]");
  if (opt) {
    ldAnswer(Number(opt.dataset.ldOpt));
    return true;
  }
  if (e.target.closest("[data-ld-fifty]")) {
    ldUseFifty();
    return true;
  }
  if (e.target.closest("[data-ld-shield]")) {
    ldToggleShield();
    return true;
  }
  if (e.target.closest("[data-ld-say]")) {
    const game = ld.room && ld.room.game;
    if (game && game.qi >= 0) { try { speak(game.qs[game.qi].z); } catch (err) {} }
    return true;
  }
  const re = e.target.closest("[data-ld-react]");
  if (re) {
    ldSendReaction(dvInt(re.dataset.ldReact, 0, DV_REACTS.length - 1, 0));
    return true;
  }
  if (e.target.closest("[data-ld-start]") || e.target.closest("[data-ld-again]")) {
    ldHostStart();
    return true;
  }
  if (e.target.closest("[data-ld-lobby]")) {
    if (ldIsHost()) { ldCast("lobby", { by: ld.id }); ldBackToLobby(); }
    return true;
  }
  const sp = e.target.closest("[data-ld-spectate]");
  if (sp) {
    const room = ld.room;
    if (room && !room.pub) {
      room.spectate = !!sp.checked;
      ldSetMeta(room.topic, ldMyMeta());
      ldRender();
    }
    return true;
  }
  const lv = e.target.closest("[data-ld-set-lv]");
  if (lv) { ldChangeSetting((st) => { st.lv = dvInt(lv.dataset.ldSetLv, 0, 4, 0); }); return true; }
  const hp = e.target.closest("[data-ld-set-hp]");
  if (hp) { ldChangeSetting((st) => { st.hp = dvInt(hp.dataset.ldSetHp, 1, 3, 3); }); return true; }
  const t = e.target.closest("[data-ld-set-t]");
  if (t) {
    ldChangeSetting((st) => {
      const id = t.dataset.ldSetT;
      st.t = st.t.includes(id) ? st.t.filter((x) => x !== id) : DV_TYPE_IDS.filter((x) => x === id || st.t.includes(x));
    });
    return true;
  }
  if (e.target.closest("[data-ld-copy]")) {
    ldCopyLink();
    return true;
  }
  if (e.target.closest("[data-ld-share]")) {
    const room = ld.room;
    if (room && !room.pub) navigator.share({ title: "Lôi đài Sinh tồn", text: `Lên lôi đài tiếng Trung với mình! Mã phòng ${room.code}`, url: ldRoomLink(room.code) }).catch(() => {});
    return true;
  }
  return false;
}

function ldReadHashRoom() {
  const m = /^#loidai=([A-Za-z0-9]{5})$/.exec(location.hash || "");
  if (!m) return "";
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  return dvNormCode(m[1]);
}

function initLoiDai() {
  ld = {
    id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    autoName: "Võ sĩ " + (100 + Math.floor(Math.random() * 900)),
    screen: "menu", room: null, sock: null, net: "off", ref: 0, retry: 0, retryTimer: 0,
    ns: "", want: {}, joins: {}, pres: {}, joinTries: {}, tick: 0, lastReact: 0, reactLog: {}, pendingCode: "", lastAsk: 0,
    stats: { castFail: 0, chErr: 0, sys: "", got: 0 }, log: [], // đếm để soi lỗi mạng (bot 041)
  };
  // Phím: 1–4 chọn đáp án; Enter trong ô mã/tên = Vào phòng.
  document.addEventListener("keydown", (ev) => {
    if (!ldIsOpen()) return;
    if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) {
      if (ev.key === "Enter" && (ev.target.id === "ldCodeInput" || ev.target.id === "ldNameInput")) {
        ev.preventDefault();
        if (ev.target.id === "ldNameInput" && !ld.pendingCode) { ldSaveName(); return; }
        const btn = document.querySelector("#loiDaiModal [data-ld-join]");
        if (btn) btn.click();
      }
      return;
    }
    const room = ld.room;
    if (!room || room.phase !== "game") return;
    if (/^[1-4]$/.test(ev.key)) {
      ev.preventDefault();
      ev.stopPropagation();
      ldAnswer(Number(ev.key) - 1);
    }
  }, true);
  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.id === "ldCodeInput") {
      const v = ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
      if (v !== ev.target.value) ev.target.value = v;
    }
  });
  window.addEventListener("pagehide", () => { if (ld.sock) ldDisconnect(); });
  const code = ldReadHashRoom();
  if (code) setTimeout(() => openLoiDaiModal({ code }), 300);
  window.addEventListener("hashchange", () => {
    const c = ldReadHashRoom();
    if (c) openLoiDaiModal({ code: c });
  });
}
