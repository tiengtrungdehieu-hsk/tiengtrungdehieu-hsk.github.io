/* ===== js/games.js — Thử thách Hán-Việt + Thách đấu bạn bè qua link (Claude, 06/12/2026) =====
   - Game: 10 câu, 10 giây/câu. Hiện từ chữ Hán + âm Hán-Việt (IN HOA) + pinyin, chọn nghĩa tiếng Việt đúng trong 4.
     Điểm: đúng = 50 + 5 × số giây còn lại (tối đa 100/câu, 1.000/lượt). Lật đáp án có tách chữ: 学 HỌC + 生 SINH.
   - Bộ câu sinh từ (cấp HSK, hạt seed) bằng RNG cố định (mulberry32) → hai người cùng seed nhận đúng 10 câu, cùng thứ tự đáp án.
   - Thách đấu: link "<địa chỉ web>#thach=<base64url JSON {v,l,s,n,p,c}>". Mở link → màn "X thách bạn", chơi cùng bộ câu, so điểm,
     rồi "Thách lại" tạo link mới. Không cần máy chủ; trên file:/// link trỏ về địa chỉ web thật (canonical).
   - Lưu riêng localStorage["tdh_hvgame_v1"] {name, best:{1..4}, xpDay, xpCount}; KHÔNG ghi state ngoài addXp()
     (tối đa 3 lượt có XP mỗi ngày, XP = số câu đúng).
   Móc: renderHomeGameCard() (js/home.js, vào #tdhGameHost), handleGamesClick(e) (cuối listener click js/main.js),
   initGames() (initHoanguApp). Nút mở: [data-open-hvgame] (Công cụ, Trang chủ). Dùng: escapeHtml, getHanVietParts, speak,
   addXp, ensureBookLoaded, ensureHanVietData, curriculum, getLocalDateKey (js/core.js). Cấp ngoài chỉ khai báo. */
const HVG_STORE_KEY = "tdh_hvgame_v1";
const HVG_SITE_URL = "https://tiengtrungdehieu-hsk.github.io/";
const HVG_QUESTIONS = 10;
const HVG_SECONDS = 10;
const HVG_LEVEL_BOOKS = { 1: ["hsk1"], 2: ["hsk2"], 3: ["hsk3"], 4: ["hsk4a", "hsk4b"] };
const HVG_DAILY_XP_GAMES = 3;

let hvg = null; // gán trong initGames()

function hvgRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hvgLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(HVG_STORE_KEY) || "{}");
    const p = raw && typeof raw === "object" ? raw : {};
    return {
      name: typeof p.name === "string" ? p.name.slice(0, 24) : "",
      best: p.best && typeof p.best === "object" ? p.best : {},
      xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
      xpCount: Number(p.xpCount) || 0,
      level: [1, 2, 3, 4].includes(Number(p.level)) ? Number(p.level) : 1,
    };
  } catch (e) {
    return { name: "", best: {}, xpDay: "", xpCount: 0, level: 1 };
  }
}

function hvgSavePrefs(p) {
  try { localStorage.setItem(HVG_STORE_KEY, JSON.stringify(p)); } catch (e) {}
}

function hvgMeaning(vi) {
  let s = String(vi || "").split(/[;；]/)[0].trim();
  if (s.length > 44) {
    const cut = s.lastIndexOf(",", 44);
    s = cut > 10 ? s.slice(0, cut) : s.slice(0, 42) + "…";
  }
  return s;
}

// Danh sách từ dùng làm câu hỏi: thứ tự cố định theo sách → bài → từ (để link thách đấu ra cùng bộ câu).
function hvgBuildPool(level) {
  const out = [];
  const seen = new Set();
  (HVG_LEVEL_BOOKS[level] || []).forEach((bookId) => {
    const book = curriculum && curriculum[bookId];
    if (!book || !Array.isArray(book.lessons)) return;
    book.lessons.forEach((l) => {
      (l.vocab || []).forEach((v) => {
        const hz = String(v.hanzi || "").trim();
        if (!/^[一-鿿]{1,4}$/.test(hz) || seen.has(hz)) return;
        const parts = getHanVietParts(hz);
        if (!parts.length || parts.some((p) => !p)) return;
        const vi = hvgMeaning(v.vi);
        if (!vi) return;
        seen.add(hz);
        out.push({ hz, py: String(v.pinyin || ""), vi, hv: parts });
      });
    });
  });
  return out;
}

function hvgBuildQuestions(level, seed) {
  const pool = hvgBuildPool(level);
  if (pool.length < 8) return [];
  const rnd = hvgRng(seed);
  const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, HVG_QUESTIONS).map((ti) => {
    const t = pool[ti];
    const opts = [t.vi];
    let guard = 0;
    while (opts.length < 4 && guard < 200) {
      guard++;
      const c = pool[Math.floor(rnd() * pool.length)];
      if (!opts.includes(c.vi)) opts.push(c.vi);
    }
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return { hz: t.hz, py: t.py, hv: t.hv, vi: t.vi, opts, answer: opts.indexOf(t.vi) };
  });
}

function hvgEnsureData(level) {
  const jobs = (HVG_LEVEL_BOOKS[level] || []).map((id) => ensureBookLoaded(id));
  jobs.push(ensureHanVietData());
  return Promise.all(jobs).then((r) => r.every(Boolean));
}

// ---- Mã hoá link thách đấu ----
function hvgEncodeChallenge(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function hvgDecodeChallenge(code) {
  try {
    const b64 = String(code || "").replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]{8,400}$/.test(b64)) return null;
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(bytes));
    const l = Number(o.l), s = Number(o.s), p = Number(o.p), c = Number(o.c);
    if (o.v !== 1 || ![1, 2, 3, 4].includes(l)) return null;
    if (!Number.isInteger(s) || s < 1 || s > 2147483647) return null;
    if (!Number.isFinite(p) || p < 0 || p > HVG_QUESTIONS * 100) return null;
    if (!Number.isInteger(c) || c < 0 || c > HVG_QUESTIONS) return null;
    const n = typeof o.n === "string" ? o.n.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 24) : "";
    return { l, s, p: Math.round(p), c, n };
  } catch (e) {
    return null;
  }
}

function hvgChallengeLink(obj) {
  const base = location.protocol === "file:" ? HVG_SITE_URL : location.origin + location.pathname;
  return base + "#thach=" + hvgEncodeChallenge(obj);
}

function hvgNewSeed() {
  return 1 + Math.floor(Math.random() * 2147483646);
}

// ---- Vòng chơi ----
function hvgStopTimer() {
  if (hvg && hvg.timer) {
    clearInterval(hvg.timer);
    hvg.timer = 0;
  }
  if (hvg && hvg.nextTimer) {
    clearTimeout(hvg.nextTimer);
    hvg.nextTimer = 0;
  }
}

function hvgStartGame(level, seed, challenge) {
  hvgStopTimer();
  hvg.level = level;
  hvg.seed = seed;
  hvg.challenge = challenge || null;
  hvg.screen = "loading";
  hvgRender();
  const runId = ++hvg.runId;
  hvgEnsureData(level).then(() => {
    if (!hvg || runId !== hvg.runId || !hvgIsOpen()) return;
    const qs = hvgBuildQuestions(level, seed);
    if (!qs.length) {
      hvg.screen = "error";
      hvgRender();
      return;
    }
    hvg.questions = qs;
    hvg.idx = 0;
    hvg.score = 0;
    hvg.correct = 0;
    hvg.combo = 0;
    hvg.answers = [];
    hvg.screen = "play";
    hvgStartQuestion();
  });
}

function hvgStartQuestion() {
  hvgStopTimer();
  hvg.chosen = null;
  hvg.qStart = Date.now();
  hvg.left = HVG_SECONDS;
  hvgRender();
  hvg.timer = setInterval(() => {
    if (!hvg || hvg.screen !== "play" || hvg.chosen !== null) return;
    const left = Math.max(0, HVG_SECONDS - (Date.now() - hvg.qStart) / 1000);
    hvg.left = left;
    const bar = document.getElementById("hvgTimeBar");
    if (bar) bar.style.transform = `scaleX(${left / HVG_SECONDS})`;
    const num = document.getElementById("hvgTimeNum");
    if (num) num.textContent = String(Math.ceil(left));
    if (left <= 0) hvgAnswer(-1);
  }, 100);
}

function hvgAnswer(choice) {
  if (!hvg || hvg.screen !== "play" || hvg.chosen !== null) return;
  hvgStopTimer();
  const q = hvg.questions[hvg.idx];
  const left = Math.max(0, HVG_SECONDS - (Date.now() - hvg.qStart) / 1000);
  const right = choice === q.answer;
  const pts = right ? 50 + Math.ceil(left) * 5 : 0;
  hvg.chosen = choice;
  hvg.score += pts;
  if (right) {
    hvg.correct += 1;
    hvg.combo += 1;
  } else {
    hvg.combo = 0;
  }
  hvg.answers.push({ hz: q.hz, vi: q.vi, hv: q.hv, py: q.py, ok: right, pts });
  hvg.lastPts = pts;
  hvgRender();
  try { speak(q.hz); } catch (e) {}
  hvg.nextTimer = setTimeout(hvgNext, right ? 1500 : 2600);
}

function hvgNext() {
  if (!hvg || hvg.screen !== "play") return;
  hvgStopTimer();
  if (hvg.idx + 1 < hvg.questions.length) {
    hvg.idx += 1;
    hvgStartQuestion();
  } else {
    hvgFinish();
  }
}

function hvgFinish() {
  hvg.screen = "result";
  const prefs = hvgLoadPrefs();
  const prevBest = Number(prefs.best[hvg.level]) || 0;
  hvg.newBest = hvg.score > prevBest;
  if (hvg.newBest) prefs.best[hvg.level] = hvg.score;
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) {
    prefs.xpDay = today;
    prefs.xpCount = 0;
  }
  hvg.xpGain = 0;
  if (prefs.xpCount < HVG_DAILY_XP_GAMES && hvg.correct > 0) {
    prefs.xpCount += 1;
    hvg.xpGain = hvg.correct;
    addXp(hvg.correct);
  }
  prefs.level = hvg.level;
  hvgSavePrefs(prefs);
  hvg.shareLink = hvgChallengeLink({ v: 1, l: hvg.level, s: hvg.seed, n: prefs.name, p: hvg.score, c: hvg.correct });
  hvgRender();
  if (typeof renderHomeGameCard === "function") renderHomeGameCard();
}

// ---- Giao diện ----
function hvgIsOpen() {
  const m = document.getElementById("hvGameModal");
  return !!(m && !m.classList.contains("hidden"));
}

function openHvGameModal() {
  const m = document.getElementById("hvGameModal");
  if (!m || !hvg) return;
  ["toolsModal", "searchModal", "notebookModal", "settingsModal", "progressModal", "roadmapModal", "mixedReviewModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  if (typeof closeDuaVitModal === "function") closeDuaVitModal();
  hvgStopTimer();
  hvg.screen = hvg.pending ? "intro" : "menu";
  m.classList.remove("hidden");
  hvgRender();
}

function closeHvGameModal() {
  const m = document.getElementById("hvGameModal");
  if (m) m.classList.add("hidden");
  if (hvg) {
    hvgStopTimer();
    hvg.runId += 1;
    if (hvg.screen === "play") hvg.screen = "menu";
  }
}

function hvgHvHtml(q) {
  const chars = Array.from(q.hz);
  return chars.map((ch, i) => `<span class="tdh-hvg-part"><b class="zh">${escapeHtml(ch)}</b><i>${escapeHtml(String(q.hv[i] || "").toUpperCase())}</i></span>`).join('<span class="tdh-hvg-plus">+</span>');
}

function hvgMenuHtml() {
  const prefs = hvgLoadPrefs();
  const lv = hvg.level || prefs.level;
  const levels = [1, 2, 3, 4].map((n) => {
    const best = Number(prefs.best[n]) || 0;
    return `<button type="button" class="tdh-hvg-level${n === lv ? " is-on" : ""}" data-hvg-level="${n}">
        <strong>HSK ${n}</strong><span>${best ? "Kỷ lục " + best : "Chưa chơi"}</span></button>`;
  }).join("");
  return `
    <div class="tdh-hvg-hero">
      <div class="tdh-hvg-hero-zh zh" aria-hidden="true">学生</div>
      <div>
        <p class="tdh-hvg-lead"><strong>Người Việt có lợi thế riêng:</strong> 学生 đọc Hán-Việt là <b>HỌC SINH</b>, 注意 là <b>CHÚ Ý</b>. Nhìn âm Hán-Việt, đoán nghĩa thật nhanh!</p>
        <p class="tdh-hvg-rules">${HVG_QUESTIONS} câu · ${HVG_SECONDS} giây/câu · đúng càng nhanh càng nhiều điểm (tối đa ${HVG_QUESTIONS * 100})</p>
      </div>
    </div>
    <div class="tdh-hvg-levels" role="group" aria-label="Chọn cấp">${levels}</div>
    <label class="tdh-hvg-name">Tên hiện trong link thách đấu (không bắt buộc)
      <input type="text" id="hvgNameInput" maxlength="24" placeholder="VD: Minh Anh" value="${escapeHtml(prefs.name)}" autocomplete="nickname">
    </label>
    <div class="tdh-hvg-row">
      <button type="button" class="btn-pill primary tdh-hvg-big" data-hvg-start>⚡ Bắt đầu</button>
    </div>
    <p class="tdh-hvg-foot">Chơi xong sẽ có link <b>thách đấu</b>: bạn bè mở link làm đúng 10 câu đó và so điểm với bạn.</p>
    <button type="button" class="tdh-hvg-online" data-open-duavit>
      <span class="tdh-hvg-online-ico" aria-hidden="true">🦆</span>
      <span><strong>Đua vịt online — chơi cùng lúc với nhiều người</strong><small>Phòng chung theo cấp hoặc tạo phòng riêng mời bạn bè, cả lớp. 6 dạng câu hỏi.</small></span>
      <b aria-hidden="true">→</b>
    </button>`;
}

function hvgIntroHtml() {
  const c = hvg.pending;
  const who = c.n ? escapeHtml(c.n) : "Một người bạn";
  return `
    <div class="tdh-hvg-intro">
      <div class="tdh-hvg-seal" aria-hidden="true">挑战</div>
      <h3>${who} thách bạn!</h3>
      <p><b>${who}</b> được <b class="tdh-hvg-num">${c.p}</b> điểm (${c.c}/${HVG_QUESTIONS} câu đúng) ở <b>Thử thách Hán-Việt HSK ${c.l}</b>.</p>
      <p class="tdh-hvg-rules">Bạn sẽ làm đúng ${HVG_QUESTIONS} câu đó. ${HVG_SECONDS} giây mỗi câu, nhìn chữ Hán + âm Hán-Việt rồi chọn nghĩa.</p>
      <div class="tdh-hvg-row">
        <button type="button" class="btn-pill primary tdh-hvg-big" data-hvg-accept>⚔️ Nhận lời thách đấu</button>
        <button type="button" class="btn-pill" data-hvg-decline>Để sau</button>
      </div>
    </div>`;
}

function hvgPlayHtml() {
  const q = hvg.questions[hvg.idx];
  const answered = hvg.chosen !== null;
  const opts = q.opts.map((o, i) => {
    let cls = "tdh-hvg-opt";
    if (answered) {
      if (i === q.answer) cls += " is-right";
      else if (i === hvg.chosen) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button type="button" class="${cls}" data-hvg-opt="${i}" ${answered ? "disabled" : ""}><kbd>${i + 1}</kbd><span>${escapeHtml(o)}</span></button>`;
  }).join("");
  const right = answered && hvg.chosen === q.answer;
  const reveal = answered
    ? `<div class="tdh-hvg-reveal ${right ? "ok" : "bad"}">
        <div>${right ? `✓ Đúng! +${hvg.lastPts}${hvg.combo >= 3 ? ` · 🔥 ${hvg.combo} câu liền` : ""}` : hvg.chosen === -1 ? "⏰ Hết giờ" : "✗ Chưa đúng"}</div>
        <div class="tdh-hvg-break">${hvgHvHtml(q)} <span class="tdh-hvg-eq">→</span> <b>${escapeHtml(q.vi)}</b></div>
        <button type="button" class="btn-pill" data-hvg-next>Tiếp →</button>
      </div>`
    : "";
  const vsLine = hvg.challenge
    ? `<span class="tdh-hvg-vs">Đối thủ ${escapeHtml(hvg.challenge.n || "bạn bè")}: ${hvg.challenge.p}</span>`
    : "";
  return `
    <div class="tdh-hvg-top">
      <span>Câu <b>${hvg.idx + 1}</b>/${hvg.questions.length}</span>
      ${vsLine}
      <span class="tdh-hvg-score">Điểm <b>${hvg.score}</b></span>
    </div>
    <div class="tdh-hvg-time" aria-hidden="true"><i id="hvgTimeBar" style="transform:scaleX(${answered ? 0 : hvg.left / HVG_SECONDS})"></i></div>
    <div class="tdh-hvg-card">
      <div class="tdh-hvg-clock" id="hvgTimeNum">${answered ? "" : Math.ceil(hvg.left)}</div>
      <div class="tdh-hvg-word zh">${escapeHtml(q.hz)}</div>
      <div class="tdh-hvg-hv">${escapeHtml(q.hv.join(" ").toUpperCase())}</div>
      <div class="tdh-hvg-py">${escapeHtml(q.py)}</div>
    </div>
    <div class="tdh-hvg-opts">${opts}</div>
    ${reveal}`;
}

function hvgResultHtml() {
  const c = hvg.challenge;
  let head = `<h3>${hvg.score} điểm</h3><p>${hvg.correct}/${hvg.questions.length} câu đúng · HSK ${hvg.level}${hvg.newBest ? " · 🏆 Kỷ lục mới!" : ""}${hvg.xpGain ? ` · +${hvg.xpGain} XP` : ""}</p>`;
  if (c) {
    const who = escapeHtml(c.n || "Bạn bè");
    const verdict = hvg.score > c.p ? "🎉 Bạn thắng!" : hvg.score === c.p ? "🤝 Hoà!" : "😤 Thua sát nút, phục thù nào!";
    head = `<h3>${verdict}</h3>
      <div class="tdh-hvg-versus"><div><span>Bạn</span><b>${hvg.score}</b><small>${hvg.correct}/${HVG_QUESTIONS}</small></div><em>vs</em><div><span>${who}</span><b>${c.p}</b><small>${c.c}/${HVG_QUESTIONS}</small></div></div>
      <p>${hvg.newBest ? "🏆 Kỷ lục mới HSK " + hvg.level + "!" : ""}${hvg.xpGain ? ` +${hvg.xpGain} XP` : ""}</p>`;
  }
  const list = hvg.answers.map((a) => `<li class="${a.ok ? "ok" : "bad"}"><span class="zh">${escapeHtml(a.hz)}</span><i>${escapeHtml(a.hv.join(" ").toUpperCase())}</i><span>${escapeHtml(a.vi)}</span><b>${a.ok ? "+" + a.pts : "✗"}</b></li>`).join("");
  const shareText = `Mình được ${hvg.score} điểm (${hvg.correct}/${HVG_QUESTIONS}) ở Thử thách Hán-Việt HSK ${hvg.level}. Dám thử không?`;
  hvg.shareText = shareText;
  return `
    <div class="tdh-hvg-result">${head}</div>
    <div class="tdh-hvg-share">
      <strong>${c ? "Thách lại bằng chính bộ câu này" : "Thách bạn bè làm đúng 10 câu này"}</strong>
      <label class="tdh-hvg-name tdh-hvg-name-inline">Tên của bạn trong link
        <input type="text" id="hvgShareName" maxlength="24" placeholder="VD: Minh Anh" value="${escapeHtml(hvgLoadPrefs().name)}" autocomplete="nickname">
      </label>
      <div class="tdh-hvg-linkbox"><input type="text" id="hvgShareLink" readonly value="${escapeHtml(hvg.shareLink)}" aria-label="Link thách đấu"></div>
      <div class="tdh-hvg-row">
        <button type="button" class="btn-pill primary" data-hvg-copy>📋 Sao chép link</button>
        ${navigator.share ? `<button type="button" class="btn-pill" data-hvg-share>📤 Chia sẻ…</button>` : ""}
        <span class="tdh-hvg-copied" id="hvgCopied" aria-live="polite"></span>
      </div>
    </div>
    <ol class="tdh-hvg-list">${list}</ol>
    <div class="tdh-hvg-row">
      <button type="button" class="btn-pill" data-hvg-again>↻ Chơi bộ câu mới</button>
      <button type="button" class="btn-pill" data-hvg-menu>Đổi cấp</button>
    </div>`;
}

function hvgRender() {
  const body = document.getElementById("hvGameBody");
  if (!body || !hvg) return;
  let html = "";
  if (hvg.screen === "intro" && hvg.pending) html = hvgIntroHtml();
  else if (hvg.screen === "loading") html = `<p class="tdh-hvg-loading">Đang chuẩn bị bộ câu…</p>`;
  else if (hvg.screen === "error") html = `<p class="tdh-hvg-loading">Chưa tải được dữ liệu từ vựng. Kiểm tra mạng rồi thử lại.</p><div class="tdh-hvg-row"><button type="button" class="btn-pill" data-hvg-menu>Quay lại</button></div>`;
  else if (hvg.screen === "play" && hvg.questions.length) html = hvgPlayHtml();
  else if (hvg.screen === "result") html = hvgResultHtml();
  else html = hvgMenuHtml();
  body.innerHTML = html;
}

function hvgCopyLink() {
  const done = (ok) => {
    const el = document.getElementById("hvgCopied");
    if (el) el.textContent = ok ? "Đã sao chép! Dán vào Zalo/Messenger nhé." : "Hãy chọn link ở trên và sao chép.";
  };
  const text = hvg.shareText + " 👉 " + hvg.shareLink;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    return;
  }
  const inp = document.getElementById("hvgShareLink");
  if (inp) {
    inp.value = text;
    inp.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    inp.value = hvg.shareLink;
    done(ok);
  }
}

function hvgSaveNameFromInput() {
  const inp = document.getElementById("hvgNameInput");
  if (!inp) return;
  const prefs = hvgLoadPrefs();
  prefs.name = inp.value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 24);
  hvgSavePrefs(prefs);
}

// Lưới 4 thẻ trò chơi ở Trang chủ (#tdhGameHost, trong mục #tdhGamesSec). Không dùng .tdh-cta (Trang chủ chỉ có 1 nút chính).
function renderHomeGameCard() {
  const host = document.getElementById("tdhGameHost");
  if (!host) return;
  const readJson = (key) => {
    try {
      const o = JSON.parse(localStorage.getItem(key) || "{}");
      return o && typeof o === "object" ? o : {};
    } catch (e) {
      return {};
    }
  };
  const prefs = hvgLoadPrefs();
  const best = Math.max(0, ...[1, 2, 3, 4].map((n) => Number(prefs.best[n]) || 0));
  const dvPrefs = readJson("tdh_duavit_v1");
  const dvRaces = Math.max(0, Number(dvPrefs.races) || 0);
  const dvWins = Math.max(0, Number(dvPrefs.wins) || 0);
  const ldPrefs = readJson("tdh_loidai_v1");
  const ldGames = Math.max(0, Number(ldPrefs.games) || 0);
  const ldWins = Math.max(0, Number(ldPrefs.wins) || 0);
  const arrow = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const cards = [
    {
      cls: "is-duck",
      attr: "data-open-duavit",
      ico: "🦆",
      icoCls: "tdh-game-ico",
      tags: [["Online nhiều người", true], ["6 dạng câu", false]],
      title: "Đua vịt Hán-Việt online",
      desc: "Vào phòng chung HSK 1–4 hoặc tạo phòng riêng mời bạn bè, cả lớp cùng trả lời nhanh để đưa vịt về đích.",
      meta: dvRaces ? `Đã đua ${dvRaces} ván · thắng ${dvWins}` : "Phòng chung & phòng riêng · Tối đa +10 XP/ván",
      go: "Vào đường đua",
    },
    {
      cls: "is-arena",
      attr: "data-open-loidai",
      ico: "擂",
      icoCls: "tdh-game-ico is-seal",
      tags: [["Đấu loại online", true], ["Leo thang HSK 1→4", false]],
      title: `Lôi đài Sinh tồn <span class="zh">擂台</span>`,
      desc: "Cả phòng cùng một câu, cùng đồng hồ. Sai mất tim, dùng Khiên & Bỏ 2 phương án — người trụ cuối vô địch.",
      meta: ldGames ? `Đã đấu ${ldGames} ván · ${ldWins} lần vô địch` : "1–3 tim · Mỗi người 1 máy · +10 XP/ván",
      go: "Lên lôi đài",
    },
    {
      cls: "is-hv",
      attr: "data-open-hvgame",
      ico: "汉越",
      icoCls: "tdh-game-ico is-seal is-two",
      tags: [["Chơi đơn · Thách bạn", true], ["10 câu × 10 giây", false]],
      title: "Thử thách Hán-Việt",
      desc: "Nhìn chữ Hán và âm Hán-Việt đoán nhanh nghĩa Việt, tách nghĩa từng chữ. Xong tạo link thách bạn vượt điểm.",
      meta: best ? `Kỷ lục của bạn: ${best} điểm` : "4 cấp HSK 1–4 · Tối đa +10 XP/lượt",
      go: "Chơi thử thách",
    },
    {
      cls: "is-team",
      attr: "data-open-teamgame",
      ico: "🏆",
      icoCls: "tdh-game-ico",
      tags: [["Offline · 2–4 đội", true], ["Chung 1 màn hình", false]],
      title: "Đấu đội tiếng Trung",
      desc: "Gameshow chiếu lên TV hoặc máy chiếu cho lớp học và nhóm bạn: Thành ngữ, Đố chữ, Đoán từ 3 gợi ý & Văn hóa.",
      meta: "150 câu ngoài giáo trình · Không cần mạng",
      go: "Mở gameshow",
    },
  ];
  host.innerHTML = `<div class="tdh-games-grid">${cards.map((c) => `
    <button type="button" class="tdh-game-card ${c.cls}" ${c.attr}>
      <span class="tdh-game-top">
        <span class="${c.icoCls}" aria-hidden="true">${c.ico}</span>
        <span class="tdh-game-tags">${c.tags.map(([t, mode]) => `<span class="tdh-game-tag${mode ? " is-mode" : ""}">${t}</span>`).join("")}</span>
      </span>
      <span class="tdh-game-title">${c.title}</span>
      <span class="tdh-game-desc">${c.desc}</span>
      <span class="tdh-game-foot">
        <span class="tdh-game-meta">${c.meta}</span>
        <span class="tdh-game-go">${c.go} ${arrow}</span>
      </span>
    </button>`).join("")}</div>`;
}

// Click: mở/đóng và thao tác trong Thử thách Hán-Việt. Trả về true khi đã xử lý (AGENTS.md mục 2b).
function handleGamesClick(e) {
  if (e.target.closest("[data-open-hvgame]")) {
    openHvGameModal();
    return true;
  }
  if (e.target.id === "btnCloseHvGame" || e.target.id === "hvGameModal") {
    closeHvGameModal();
    return true;
  }
  if (!e.target.closest("#hvGameModal") || !hvg) return false;
  const lvBtn = e.target.closest("[data-hvg-level]");
  if (lvBtn) {
    hvgSaveNameFromInput();
    hvg.level = Number(lvBtn.dataset.hvgLevel);
    hvgRender();
    return true;
  }
  if (e.target.closest("[data-hvg-start]")) {
    hvgSaveNameFromInput();
    hvgStartGame(hvg.level || hvgLoadPrefs().level, hvgNewSeed(), null);
    return true;
  }
  if (e.target.closest("[data-hvg-accept]")) {
    const c = hvg.pending;
    hvg.pending = null;
    if (c) hvgStartGame(c.l, c.s, c);
    return true;
  }
  if (e.target.closest("[data-hvg-decline]")) {
    hvg.pending = null;
    hvg.screen = "menu";
    hvgRender();
    return true;
  }
  const opt = e.target.closest("[data-hvg-opt]");
  if (opt) {
    hvgAnswer(Number(opt.dataset.hvgOpt));
    return true;
  }
  if (e.target.closest("[data-hvg-next]")) {
    hvgNext();
    return true;
  }
  if (e.target.closest("[data-hvg-copy]")) {
    hvgCopyLink();
    return true;
  }
  if (e.target.closest("[data-hvg-share]")) {
    navigator.share({ title: "Thử thách Hán-Việt", text: hvg.shareText, url: hvg.shareLink }).catch(() => {});
    return true;
  }
  if (e.target.closest("[data-hvg-again]")) {
    hvgStartGame(hvg.level, hvgNewSeed(), null);
    return true;
  }
  if (e.target.closest("[data-hvg-menu]")) {
    hvgStopTimer();
    hvg.challenge = null;
    hvg.screen = "menu";
    hvgRender();
    return true;
  }
  return false;
}

function hvgReadHashChallenge() {
  const m = /^#thach=([A-Za-z0-9_-]+)$/.exec(location.hash || "");
  if (!m) return null;
  const c = hvgDecodeChallenge(m[1]);
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  return c;
}

function initGames() {
  hvg = {
    screen: "menu", level: hvgLoadPrefs().level, seed: 0, questions: [], idx: 0, score: 0, correct: 0, combo: 0,
    answers: [], chosen: null, left: HVG_SECONDS, qStart: 0, timer: 0, nextTimer: 0, runId: 0,
    challenge: null, pending: null, shareLink: "", shareText: "", newBest: false, xpGain: 0, lastPts: 0,
  };
  // Phím: 1–4 chọn đáp án, Enter sang câu, Esc đóng (chỉ khi cửa sổ đang mở).
  document.addEventListener("keydown", (ev) => {
    if (!hvgIsOpen()) return;
    if (ev.key === "Escape") {
      closeHvGameModal();
      return;
    }
    if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) {
      if (ev.key === "Enter" && ev.target.id === "hvgNameInput") {
        ev.preventDefault();
        hvgSaveNameFromInput();
        hvgStartGame(hvg.level || 1, hvgNewSeed(), null);
      }
      return;
    }
    if (hvg.screen !== "play") return;
    if (/^[1-4]$/.test(ev.key) && hvg.chosen === null) {
      ev.preventDefault();
      ev.stopPropagation();
      hvgAnswer(Number(ev.key) - 1);
    } else if (ev.key === "Enter" && hvg.chosen !== null) {
      ev.preventDefault();
      hvgNext();
    }
  }, true);
  // Đổi tên ở màn kết quả → tạo lại link thách đấu ngay (không vẽ lại cả màn để giữ con trỏ trong ô).
  document.addEventListener("input", (ev) => {
    if (!ev.target || ev.target.id !== "hvgShareName" || !hvg || hvg.screen !== "result") return;
    const prefs = hvgLoadPrefs();
    prefs.name = ev.target.value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 24);
    hvgSavePrefs(prefs);
    hvg.shareLink = hvgChallengeLink({ v: 1, l: hvg.level, s: hvg.seed, n: prefs.name, p: hvg.score, c: hvg.correct });
    const linkEl = document.getElementById("hvgShareLink");
    if (linkEl) linkEl.value = hvg.shareLink;
  });
  const pending = hvgReadHashChallenge();
  if (pending) {
    hvg.pending = pending;
    hvg.level = pending.l;
    setTimeout(openHvGameModal, 300);
  }
  window.addEventListener("hashchange", () => {
    const c = hvgReadHashChallenge();
    if (c) {
      hvg.pending = c;
      hvg.level = c.l;
      openHvGameModal();
    }
  });
}
