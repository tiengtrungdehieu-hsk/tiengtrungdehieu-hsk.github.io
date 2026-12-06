/* js/teamgame.js — "Đấu đội": gameshow tiếng Trung chơi theo đội trên CHUNG 1 màn hình (Claude 07/12, phiếu 040).
   4 trò: Đố thành ngữ 成语, Câu đố chữ 字谜, Đoán từ qua gợi ý, Đố vui văn hóa. Dữ liệu data/team_games.js (nạp lười).
   Dùng tên của tệp khác: loadDataScriptOnce, escapeHtml, speak (core.js), shuffleArr (lesson.js).
   Ván chơi chỉ ở RAM; localStorage["tdh_teamgame_v1"] chỉ lưu tên đội + tùy chọn. KHÔNG cộng XP, không đụng state. */

const TG_PREF_KEY = "tdh_teamgame_v1";
const TG_COLORS = ["#dc2626", "#2563eb", "#d97706", "#7c3aed"];
const TG_DEFAULT_NAMES = ["Đội Đỏ", "Đội Xanh", "Đội Vàng", "Đội Tím"];
const TG_KINDS = {
  chengyu: { icon: "🐉", label: "Thành ngữ 成语", pts: 2 },
  zimi: { icon: "🧩", label: "Đố chữ 字谜", pts: 2 },
  guess: { icon: "🔍", label: "Đoán từ qua gợi ý", pts: 3 },
  culture: { icon: "🏮", label: "Văn hóa Trung Quốc", pts: 2 },
};
let tg = null;

function tgLoadPrefs() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(TG_PREF_KEY) || "{}") || {}; } catch (e) { p = {}; }
  const names = Array.isArray(p.names) ? p.names : [];
  return {
    n: [2, 3, 4].includes(p.n) ? p.n : 2,
    names: TG_DEFAULT_NAMES.map((d, i) => (typeof names[i] === "string" && names[i].trim() ? names[i].trim().slice(0, 24) : d)),
    game: p.game === "mix" || TG_KINDS[p.game] ? p.game : "mix",
    count: [10, 15, 20].includes(p.count) ? p.count : 10,
    time: [0, 20, 30, 45].includes(p.time) ? p.time : 30,
  };
}
function tgSavePrefs() {
  try { localStorage.setItem(TG_PREF_KEY, JSON.stringify(tg.prefs)); } catch (e) { /* bỏ qua */ }
}
function tgDataReady() {
  return !!(window.TDH_TEAM_GAMES && window.TDH_TEAM_GAMES.chengyu);
}
function tgEnsureData() {
  if (tgDataReady()) return Promise.resolve(true);
  return loadDataScriptOnce("data/team_games.js").then(() => tgDataReady());
}
function tgReadNames() {
  for (let i = 0; i < 4; i++) {
    const el = document.getElementById("tgName" + i);
    if (el) tg.prefs.names[i] = el.value.trim().slice(0, 24) || TG_DEFAULT_NAMES[i];
  }
}

/* ---------- Bộ câu ---------- */
function tgMakeQuestion(kind, row, pool) {
  if (kind === "chengyu") {
    const wrong = shuffleArr(pool.filter((r) => r !== row)).slice(0, 3).map((r) => r[2]);
    const opts = shuffleArr([row[2], ...wrong]);
    return { kind, zh: row[0], py: row[1], ask: "Thành ngữ này nghĩa là gì?", opts, a: opts.indexOf(row[2]), ans: row[0] + " — " + row[2], why: row[3], say: row[0] };
  }
  if (kind === "culture") {
    const opts = shuffleArr(row.slice(1, 5));
    return { kind, ask: row[0], opts, a: opts.indexOf(row[1]), ans: row[1], why: row[5] || "" };
  }
  if (kind === "zimi") {
    return { kind, zh: row[0], ask: "打一字 · Đoán 1 chữ Hán: " + row[1], ans: row[2], py: row[3], why: row[4], say: row[2] };
  }
  return { kind, ask: "Đoán từ tiếng Trung", hints: row.slice(3, 6), ans: row[0], py: row[1], vi: row[2], why: "", say: row[0] };
}
function tgBuildDeck() {
  const D = window.TDH_TEAM_GAMES;
  const kinds = tg.prefs.game === "mix" ? Object.keys(TG_KINDS) : [tg.prefs.game];
  const pools = {};
  kinds.forEach((k) => { pools[k] = shuffleArr(D[k]); });
  const deck = [];
  for (let i = 0; deck.length < tg.prefs.count; i++) {
    const k = kinds[i % kinds.length];
    const row = pools[k][Math.floor(i / kinds.length) % pools[k].length];
    deck.push(tgMakeQuestion(k, row, D[k]));
  }
  return deck;
}
function tgStartGame() {
  tgReadNames();
  tgSavePrefs();
  tg.teams = tg.prefs.names.slice(0, tg.prefs.n).map((name, i) => ({ name, color: TG_COLORS[i], score: 0 }));
  tg.deck = tgBuildDeck();
  tg.idx = 0;
  tg.turn = 0;
  tg.screen = "play";
  tgResetQuestion();
  tgRender();
}
function tgResetQuestion() {
  tg.phase = "ask";
  tg.picked = -1;
  tg.hints = 1;
  tg.award = null;
  tg.timeUp = false;
  tgStartTimer();
}
function tgCur() {
  return tg.deck[tg.idx];
}
function tgGuessPts() {
  return Math.max(1, 4 - tg.hints);
}

/* ---------- Đồng hồ ---------- */
function tgStopTimer() {
  if (tg && tg.timerId) clearInterval(tg.timerId);
  if (tg) tg.timerId = 0;
}
function tgStartTimer() {
  tgStopTimer();
  if (!tg.prefs.time) { tg.timerEnd = 0; return; }
  tg.timerEnd = Date.now() + tg.prefs.time * 1000;
  tg.timerId = setInterval(tgOnTick, 200);
}
function tgOnTick() {
  if (!tg || tg.screen !== "play" || tg.phase !== "ask") { tgStopTimer(); return; }
  const left = Math.max(0, tg.timerEnd - Date.now());
  const bar = document.getElementById("tgTimerBar");
  const num = document.getElementById("tgTimerNum");
  if (bar) {
    bar.style.width = (left / (tg.prefs.time * 1000)) * 100 + "%";
    bar.classList.toggle("is-low", left < 5000);
  }
  if (num) num.textContent = Math.ceil(left / 1000) + "s";
  if (left <= 0) {
    tgStopTimer();
    tg.timeUp = true;
    const q = tgCur();
    if (q.opts) { tg.phase = "reveal"; tg.picked = -1; }
    tgRender();
  }
}

/* ---------- Hành động ---------- */
function tgPick(i) {
  const q = tgCur();
  if (tg.screen !== "play" || tg.phase !== "ask" || !q.opts || i < 0 || i >= q.opts.length) return;
  tgStopTimer();
  tg.picked = i;
  tg.phase = "reveal";
  if (i === q.a) {
    tg.teams[tg.turn].score += TG_KINDS[q.kind].pts;
    tg.award = { team: tg.turn, pts: TG_KINDS[q.kind].pts };
  }
  tgRender();
}
function tgAward(team, pts) {
  if (!tg.teams[team]) return;
  tgStopTimer();
  tg.teams[team].score += pts;
  tg.award = { team, pts };
  tg.phase = "reveal";
  tgRender();
}
function tgReveal() {
  tgStopTimer();
  tg.phase = "reveal";
  tgRender();
}
function tgNextHint() {
  const q = tgCur();
  if (q.kind !== "guess" || tg.phase !== "ask" || tg.hints >= 3) return false;
  tg.hints += 1;
  tgRender();
  return true;
}
function tgNext() {
  tgStopTimer();
  tg.idx += 1;
  if (tg.idx >= tg.deck.length) { tg.screen = "end"; tgRender(); return; }
  tg.turn = (tg.turn + 1) % tg.teams.length;
  tgResetQuestion();
  tgRender();
}

/* ---------- Giao diện ---------- */
function tgChip(attr, val, on, label) {
  return `<button type="button" class="tdh-tg-chip${on ? " is-on" : ""}" ${attr}="${val}">${label}</button>`;
}
function tgSetupHtml() {
  const p = tg.prefs;
  const names = p.names.slice(0, p.n).map((nm, i) => `<label class="tdh-tg-namebox" style="--team:${TG_COLORS[i]}"><span></span><input id="tgName${i}" maxlength="24" value="${escapeHtml(nm)}" aria-label="Tên đội ${i + 1}"></label>`).join("");
  const games = [tgChip("data-tg-game", "mix", p.game === "mix", "🎲 Trộn cả 4")].concat(Object.keys(TG_KINDS).map((k) => tgChip("data-tg-game", k, p.game === k, TG_KINDS[k].icon + " " + TG_KINDS[k].label))).join("");
  return `<div class="tdh-tg-hero"><div class="tdh-tg-hero-ico">🏆</div><div><p class="tdh-tg-lead"><strong>Gameshow tiếng Trung cho lớp học & nhóm bạn.</strong> Chia đội, chiếu lên màn hình lớn, người dẫn bấm thay. Các đội lần lượt trả lời; đội trả lời sai thì đội khác được <em>cướp điểm</em>.</p><p class="tdh-tg-sub">Nội dung ngoài giáo trình: thành ngữ, câu đố chữ, từ lóng mạng, văn hóa – du lịch Trung Quốc. Chạy offline, không cần đăng nhập, không tính XP.</p></div></div>
  <div class="tdh-tg-sec"><h4>Số đội</h4><div class="tdh-tg-row">${[2, 3, 4].map((n) => tgChip("data-tg-n", n, p.n === n, n + " đội")).join("")}</div><div class="tdh-tg-names">${names}</div></div>
  <div class="tdh-tg-sec"><h4>Trò chơi</h4><div class="tdh-tg-row">${games}</div></div>
  <div class="tdh-tg-sec tdh-tg-two"><div><h4>Số câu</h4><div class="tdh-tg-row">${[10, 15, 20].map((n) => tgChip("data-tg-count", n, p.count === n, n + " câu")).join("")}</div></div>
  <div><h4>Thời gian mỗi câu</h4><div class="tdh-tg-row">${[20, 30, 45, 0].map((n) => tgChip("data-tg-time", n, p.time === n, n ? n + " giây" : "Không giới hạn")).join("")}</div></div></div>
  <div class="tdh-tg-row tdh-tg-start"><button type="button" class="btn-pill tdh-cta" data-tg-start>▶ Bắt đầu</button></div>
  <p class="tdh-tg-sub">Phím tắt: <kbd>1</kbd>–<kbd>4</kbd> chọn đáp án · <kbd>Space</kbd> gợi ý tiếp / hiện đáp án / câu tiếp · <kbd>Esc</kbd> đóng (ván vẫn giữ).</p>`;
}
function tgScoreboardHtml() {
  return `<div class="tdh-tg-board">${tg.teams.map((t, i) => `<div class="tdh-tg-team${tg.screen === "play" && i === tg.turn ? " is-turn" : ""}" style="--team:${t.color}">
    <span class="tdh-tg-team-name">${escapeHtml(t.name)}</span><strong class="tdh-tg-score" data-tg-score="${i}">${t.score}</strong>
    <span class="tdh-tg-adj"><button type="button" data-tg-adj="${i}" data-d="-1" aria-label="Trừ 1 điểm ${escapeHtml(t.name)}">−</button><button type="button" data-tg-adj="${i}" data-d="1" aria-label="Cộng 1 điểm ${escapeHtml(t.name)}">+</button></span></div>`).join("")}</div>`;
}
function tgQuestionHtml() {
  const q = tgCur();
  const k = TG_KINDS[q.kind];
  const turnTeam = tg.teams[tg.turn];
  const reveal = tg.phase === "reveal";
  let body = "";
  if (q.zh) body += `<div class="tdh-tg-zh" lang="zh">${escapeHtml(q.zh)}</div>`;
  if (q.kind === "chengyu") body += `<div class="tdh-tg-py">${escapeHtml(q.py)}</div>`;
  body += `<p class="tdh-tg-ask">${escapeHtml(q.ask)}</p>`;
  if (q.kind === "guess") {
    body += `<ol class="tdh-tg-hints">${q.hints.map((h, i) => (i < tg.hints || reveal ? `<li class="is-open">${escapeHtml(h)}</li>` : `<li class="is-shut">Gợi ý ${i + 1} — ${3 - i} điểm nếu đoán đúng sau gợi ý này</li>`)).join("")}</ol>`;
  }
  if (q.opts) {
    body += `<div class="tdh-tg-opts">${q.opts.map((o, i) => {
      let cls = "";
      if (reveal && i === q.a) cls = " is-right";
      else if (reveal && i === tg.picked) cls = " is-wrong";
      return `<button type="button" class="tdh-tg-opt${cls}" data-tg-pick="${i}"${reveal ? " disabled" : ""}><b>${"ABCD"[i]}</b><span>${escapeHtml(o)}</span></button>`;
    }).join("")}</div>`;
  }
  let foot = "";
  if (!reveal) {
    if (q.opts) {
      foot = `<span class="tdh-tg-sub">Lượt của <strong style="color:${turnTeam.color}">${escapeHtml(turnTeam.name)}</strong> · đúng +${k.pts} điểm</span><button type="button" class="btn-pill" data-tg-reveal>Hiện đáp án</button>`;
    } else {
      const pts = q.kind === "guess" ? tgGuessPts() : k.pts;
      foot = `<span class="tdh-tg-sub">Ưu tiên <strong style="color:${turnTeam.color}">${escapeHtml(turnTeam.name)}</strong> trả lời miệng. Đội nào đúng thì bấm:</span>
        <span class="tdh-tg-awards">${tg.teams.map((t, i) => `<button type="button" class="tdh-tg-award" style="--team:${t.color}" data-tg-award="${i}" data-pts="${i === tg.turn ? pts : Math.max(1, pts - 1)}">✔ ${escapeHtml(t.name)} +${i === tg.turn ? pts : Math.max(1, pts - 1)}</button>`).join("")}</span>
        ${q.kind === "guess" && tg.hints < 3 ? '<button type="button" class="btn-pill" data-tg-hint>Gợi ý tiếp</button>' : ""}<button type="button" class="btn-pill" data-tg-reveal>Hiện đáp án</button>`;
    }
  } else {
    const a = tg.award;
    let verdict;
    if (a) verdict = `<p class="tdh-tg-verdict is-ok">🎉 <strong style="color:${tg.teams[a.team].color}">${escapeHtml(tg.teams[a.team].name)}</strong> +${a.pts} điểm!</p>`;
    else if (q.opts && tg.picked >= 0) verdict = `<p class="tdh-tg-verdict is-bad">✘ ${escapeHtml(turnTeam.name)} trả lời sai.</p>`;
    else verdict = `<p class="tdh-tg-verdict">${tg.timeUp ? "⏰ Hết giờ!" : "Đáp án:"}</p>`;
    const steal = !a && q.opts && tg.teams.length > 1
      ? `<div class="tdh-tg-steal"><span class="tdh-tg-sub">Cướp điểm (đội khác hô đúng trước, +1):</span>${tg.teams.map((t, i) => (i === tg.turn ? "" : `<button type="button" class="tdh-tg-award" style="--team:${t.color}" data-tg-award="${i}" data-pts="1">⚡ ${escapeHtml(t.name)} +1</button>`)).join("")}</div>`
      : "";
    const ansLine = q.opts ? "" : `<div class="tdh-tg-ans"><span class="tdh-tg-ans-zh" lang="zh">${escapeHtml(q.ans)}</span> <span class="tdh-tg-py">${escapeHtml(q.py || "")}</span>${q.vi ? ` — ${escapeHtml(q.vi)}` : ""}</div>`;
    foot = `${verdict}${ansLine}${q.why ? `<p class="tdh-tg-why">💡 ${escapeHtml(q.why)}</p>` : ""}${steal}
      <div class="tdh-tg-row">${q.say ? `<button type="button" class="btn-pill" data-tg-say>🔊 Đọc to</button>` : ""}<button type="button" class="btn-pill tdh-cta" data-tg-next>${tg.idx + 1 >= tg.deck.length ? "🏁 Xem kết quả" : "Câu tiếp →"}</button></div>`;
  }
  const timer = tg.prefs.time && !reveal
    ? `<div class="tdh-tg-timer"><div class="tdh-tg-timer-bar${tg.timeUp ? " is-low" : ""}" id="tgTimerBar" style="width:${tg.timeUp ? 0 : Math.max(0, (tg.timerEnd - Date.now()) / (tg.prefs.time * 1000)) * 100}%"></div><span id="tgTimerNum">${tg.timeUp ? "0s" : ""}</span></div>`
    : "";
  return `<div class="tdh-tg-meta"><span>${k.icon} ${k.label}</span><span>Câu ${tg.idx + 1}/${tg.deck.length}</span><button type="button" class="tdh-dv-link" data-tg-quit>Kết thúc sớm</button></div>
    ${timer}<div class="tdh-tg-card" style="--team:${turnTeam.color}">${body}</div><div class="tdh-tg-foot">${foot}</div>`;
}
function tgResultHtml() {
  const ranked = tg.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.score - a.score);
  const top = ranked[0].score;
  const winners = ranked.filter((t) => t.score === top);
  const medal = ["🥇", "🥈", "🥉", "🎖️"];
  return `<div class="tdh-tg-win">${winners.length > 1 ? "🤝 Hòa!" : "🏆 Chiến thắng:"} ${winners.map((t) => `<strong style="color:${t.color}">${escapeHtml(t.name)}</strong>`).join(" & ")}</div>
    <div class="tdh-tg-podium">${ranked.map((t, r) => `<div class="tdh-tg-step" style="--team:${t.color};--h:${top ? Math.max(18, (t.score / top) * 100) : 18}%"><span class="tdh-tg-step-medal">${medal[r]}</span><span class="tdh-tg-step-bar"></span><strong>${t.score}</strong><span>${escapeHtml(t.name)}</span></div>`).join("")}</div>
    <div class="tdh-tg-row tdh-tg-start"><button type="button" class="btn-pill tdh-cta" data-tg-again>🔁 Chơi lại (bộ câu mới)</button><button type="button" class="btn-pill" data-tg-setup>⚙ Ván mới</button></div>`;
}
function tgRender() {
  const body = document.getElementById("teamGameBody");
  if (!body || !tg) return;
  if (!tgDataReady()) { body.innerHTML = '<p class="tdh-tg-sub">Đang tải câu hỏi…</p>'; return; }
  if (tg.screen === "setup") body.innerHTML = tgSetupHtml();
  else body.innerHTML = tgScoreboardHtml() + (tg.screen === "play" ? tgQuestionHtml() : tgResultHtml());
  if (tg.screen === "play" && tg.phase === "ask" && tg.timerId) tgOnTick();
}

/* ---------- Mở / đóng ---------- */
function tgIsOpen() {
  const m = document.getElementById("teamGameModal");
  return !!(m && !m.classList.contains("hidden"));
}
function openTeamGameModal() {
  const m = document.getElementById("teamGameModal");
  if (!m || !tg) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  m.classList.remove("hidden");
  tgRender();
  tgEnsureData().then((ok) => {
    if (!ok) { document.getElementById("teamGameBody").innerHTML = '<p class="tdh-tg-sub">Không tải được câu hỏi. Thử tải lại trang.</p>'; return; }
    if (tg.screen === "play" && tg.phase === "ask" && tg.prefs.time && !tg.timeUp && !tg.timerId) tgStartTimer();
    tgRender();
  });
}
function closeTeamGameModal() {
  const m = document.getElementById("teamGameModal");
  if (!m || m.classList.contains("hidden")) return;
  m.classList.add("hidden");
  tgStopTimer();
}

function handleTeamGameClick(e) {
  if (e.target.closest("[data-open-teamgame]")) {
    openTeamGameModal();
    return true;
  }
  if (e.target.id === "btnCloseTeamGame" || e.target.id === "teamGameModal") {
    closeTeamGameModal();
    return true;
  }
  if (!e.target.closest("#teamGameModal") || !tg) return false;
  const el = e.target.closest("[data-tg-n],[data-tg-game],[data-tg-count],[data-tg-time]");
  if (el) {
    tgReadNames();
    if (el.dataset.tgN) tg.prefs.n = Number(el.dataset.tgN);
    if (el.dataset.tgGame) tg.prefs.game = el.dataset.tgGame;
    if (el.dataset.tgCount) tg.prefs.count = Number(el.dataset.tgCount);
    if (el.dataset.tgTime !== undefined) tg.prefs.time = Number(el.dataset.tgTime);
    tgSavePrefs();
    tgRender();
    return true;
  }
  if (e.target.closest("[data-tg-start]") || e.target.closest("[data-tg-again]")) {
    if (tgDataReady()) tgStartGame();
    return true;
  }
  if (e.target.closest("[data-tg-setup]")) {
    tg.screen = "setup";
    tgRender();
    return true;
  }
  const pick = e.target.closest("[data-tg-pick]");
  if (pick) {
    tgPick(Number(pick.dataset.tgPick));
    return true;
  }
  const award = e.target.closest("[data-tg-award]");
  if (award) {
    tgAward(Number(award.dataset.tgAward), Number(award.dataset.pts) || 1);
    return true;
  }
  const adj = e.target.closest("[data-tg-adj]");
  if (adj) {
    const t = tg.teams[Number(adj.dataset.tgAdj)];
    if (t) t.score = Math.max(0, t.score + Number(adj.dataset.d));
    const s = document.querySelector(`#teamGameModal [data-tg-score="${adj.dataset.tgAdj}"]`);
    if (s && t) s.textContent = t.score;
    return true;
  }
  if (e.target.closest("[data-tg-hint]")) { tgNextHint(); return true; }
  if (e.target.closest("[data-tg-reveal]")) { tgReveal(); return true; }
  if (e.target.closest("[data-tg-next]")) { tgNext(); return true; }
  if (e.target.closest("[data-tg-say]")) {
    const q = tgCur();
    if (q && q.say && typeof speak === "function") speak(q.say);
    return true;
  }
  if (e.target.closest("[data-tg-quit]")) {
    tgStopTimer();
    tg.screen = "end";
    tgRender();
    return true;
  }
  return false;
}

function initTeamGame() {
  tg = { prefs: tgLoadPrefs(), screen: "setup", teams: [], deck: [], idx: 0, turn: 0, phase: "ask", picked: -1, hints: 1, award: null, timeUp: false, timerEnd: 0, timerId: 0 };
  document.addEventListener("keydown", (ev) => {
    if (!tgIsOpen() || tg.screen !== "play") return;
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const q = tgCur();
    if (/^[1-4]$/.test(ev.key) && tg.phase === "ask" && q.opts) {
      ev.preventDefault();
      ev.stopPropagation();
      tgPick(Number(ev.key) - 1);
    } else if (ev.key === " " || ev.key === "Enter") {
      ev.preventDefault();
      ev.stopPropagation();
      if (tg.phase === "reveal") tgNext();
      else if (!tgNextHint()) tgReveal();
    }
  }, true);
}
