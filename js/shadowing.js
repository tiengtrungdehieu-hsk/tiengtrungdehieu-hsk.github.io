// Tiếng Trung Dễ Hiểu · js/shadowing.js — Toàn bộ Shadowing & Chính tả (shadowingState, YouTube IFrame API, ghi âm, chấm chính tả, renderShadowingView). Cuối tệp: xử lý click của mảng này (handleShadowingClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: renderAll, ensureShadowingData, ensureHanVietData, state, pickZhVoice, touchStudyDay … (+6)
"use strict";

/* ============================================================
   Video Shadowing & Dictation Studio Module
============================================================ */
let shadowingState; // trước là const; gán trong initShadowing() (chạy lúc DOMContentLoaded)

function announceShadowingStatus(msg) {
  shadowingState.liveAnnouncement = String(msg || "");
  const el = document.getElementById("shLiveStatus");
  if (el) el.textContent = shadowingState.liveAnnouncement;
}

let _ytApiPromise = null;
function loadYouTubeIframeApi() {
  if (location.protocol === "file:") return Promise.resolve(false);
  if (window.YT && typeof window.YT.Player === "function") return Promise.resolve(true);
  if (_ytApiPromise) return _ytApiPromise;
  _ytApiPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (!ok) {
        _ytApiPromise = null;
        document.querySelectorAll('script[data-yt-api-script="1"]').forEach((el) => el.remove());
      }
      resolve(ok);
    };
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === "function") {
        try { prevReady(); } catch (err) {}
      }
      finish(Boolean(window.YT && typeof window.YT.Player === "function"));
    };
    const s = document.createElement("script");
    s.dataset.ytApiScript = "1";
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    s.onerror = () => finish(false);
    document.head.appendChild(s);
    setTimeout(() => finish(Boolean(window.YT && typeof window.YT.Player === "function")), 12000);
  });
  return _ytApiPromise;
}

function getShadowingVideos() {
  return Array.isArray(window.SHADOWING_VIDEOS) ? window.SHADOWING_VIDEOS : [];
}

function getActiveShadowingVideo() {
  const list = getShadowingVideos();
  if (!list.length) return null;
  return list.find((v) => v.id === shadowingState.videoId) || list[0];
}

function formatShClock(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function stopShadowingTts() {
  shadowingState.ttsRunId += 1;
  if (shadowingState.ttsBoundaryTimer) {
    clearTimeout(shadowingState.ttsBoundaryTimer);
    shadowingState.ttsBoundaryTimer = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function stopShadowingRecorder() {
  if (shadowingState.recTimerId) {
    clearInterval(shadowingState.recTimerId);
    shadowingState.recTimerId = null;
  }
  if (shadowingState.mediaRecorder && shadowingState.mediaRecorder.state !== "inactive") {
    try { shadowingState.mediaRecorder.stop(); } catch (e) {}
  }
  if (shadowingState.recStream) {
    shadowingState.recStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
    shadowingState.recStream = null;
  }
  shadowingState.recActive = false;
}

function clearShadowingRecording() {
  stopShadowingRecorder();
  if (shadowingState.recAudioEl) {
    try { shadowingState.recAudioEl.pause(); } catch (e) {}
  }
  if (shadowingState.recBlobUrl) {
    try { URL.revokeObjectURL(shadowingState.recBlobUrl); } catch (e) {}
  }
  shadowingState.recBlobUrl = "";
  shadowingState.recDurationSec = 0;
  shadowingState.recStartedAt = 0;
  shadowingState.recError = "";
  announceShadowingStatus("Đã xóa bản thu âm tạm.");
  syncShadowingControlsUi();
}

function teardownShadowingPlayback(destroyPlayer) {
  if (shadowingState.pollTimer) {
    clearInterval(shadowingState.pollTimer);
    shadowingState.pollTimer = null;
  }
  shadowingState.playing = false;
  shadowingState.awaitingYtPlay = false;
  shadowingState.playKickCount = 0;
  shadowingState.lastPlayKickAt = 0;
  stopShadowingTts();
  stopShadowingRecorder();
  if (shadowingState.recAudioEl) {
    try { shadowingState.recAudioEl.pause(); } catch (e) {}
  }
  if (destroyPlayer) {
    shadowingState.ytMountSeq += 1;
    shadowingState.pendingPlay = false;
    shadowingState.seekGuardUntil = 0;
  }
  if (shadowingState.ytPlayer) {
    try {
      if (typeof shadowingState.ytPlayer.pauseVideo === "function") {
        shadowingState.ytPlayer.pauseVideo();
      }
      if (destroyPlayer && typeof shadowingState.ytPlayer.destroy === "function") {
        shadowingState.ytPlayer.destroy();
      }
    } catch (e) {}
    if (destroyPlayer) {
      shadowingState.ytPlayer = null;
      shadowingState.ytReady = false;
      shadowingState.mountedVideoId = "";
    }
  }
}

function openShadowingView(targetVideoId) {
  const hadData = getShadowingVideos().length > 0 && Boolean(window.HANVIET_CHAR_MAP);
  if (targetVideoId) {
    shadowingState.lastOpenedVideoId = targetVideoId;
    if (shadowingState.videoId !== targetVideoId) {
      teardownShadowingPlayback(true);
      shadowingState.videoId = targetVideoId;
      shadowingState.activeIdx = 0;
      shadowingState.playbackLineIdx = 0;
      shadowingState.currentTime = 0;
      shadowingState.seekGuardUntil = 0;
      shadowingState.started = false;
      shadowingState.autoPausedLineIdx = -1;
      resetShadowingDictation();
    }
    if (location.protocol !== "file:") {
      shadowingState.useTtsFallback = false;
      shadowingState.ytErrorCode = null;
      shadowingState.pendingPlay = false;
    }
    shadowingState.subView = "studio";
    const syncVid = getActiveShadowingVideo();
    if (syncVid && syncVid.lines && syncVid.lines.length && !shadowingState.started && shadowingState.currentTime < (syncVid.lines[0].start || 0)) {
      shadowingState.currentTime = syncVid.lines[0].start || 0;
    }
  }
  renderAll();
  Promise.all([ensureShadowingData(), ensureHanVietData()]).then(() => {
    if (state.view === "shadowing") {
      if (shadowingState.subView === "studio") {
        const v = getActiveShadowingVideo();
        if (v && v.lines && v.lines.length && !shadowingState.started && shadowingState.currentTime < (v.lines[0].start || 0)) {
          shadowingState.currentTime = v.lines[0].start || 0;
        }
      }
      const needsMount = shadowingState.subView === "studio"
        ? !document.getElementById("shPlayerShell")
        : !document.querySelector("#viewShadowing .sh-lib-card");
      if (!hadData || needsMount) {
        renderShadowingView(true);
      }
    }
  });
}

function resetShadowingDictation() {
  shadowingState.dictStarted = false;
  shadowingState.dictIdx = 0;
  shadowingState.dictErrors = 0;
  shadowingState.dictReplays = 0;
  shadowingState.dictInput = "";
  shadowingState.dictErrorMsg = "";
  shadowingState.dictChecked = false;
  shadowingState.dictHintLevel = 0;
  shadowingState.dictResults = {};
  shadowingState.dictFinished = false;
}

function startShadowingPoll() {
  if (shadowingState.pollTimer) clearInterval(shadowingState.pollTimer);
  shadowingState.pollTimer = setInterval(onShTimeTick, 50);
}

function shIssueYtPlay(player, sec) {
  if (!player) return;
  const targetSec = Math.max(0, Number(sec) || 0);
  shadowingState.seekTargetSec = targetSec;
  shadowingState.seekGuardUntil = Date.now() + 1000;
  shadowingState.awaitingYtPlay = true;
  shadowingState.playKickCount = 0;
  shadowingState.lastPlayKickAt = Date.now();
  const pState = typeof player.getPlayerState === "function" ? player.getPlayerState() : -1;
  if (targetSec > 0.1 || (pState !== -1 && pState !== 5)) {
    if (typeof player.seekTo === "function") player.seekTo(targetSec, true);
  }
  if (typeof player.playVideo === "function") player.playVideo();
}

function mountShadowingPlayer(video) {
  if (!video) return;
  const mountEl = document.getElementById("shYtPlayerMount");
  if (!mountEl) return;
  if (location.protocol === "file:") {
    shadowingState.mountedVideoId = video.id;
    shadowingState.useTtsFallback = true;
    shadowingState.ytReady = false;
    shadowingState.pendingPlay = false;
    syncShadowingPlayerOverlays();
    return;
  }
  const liveIframe = mountEl.tagName === "IFRAME" ? mountEl : mountEl.querySelector("iframe");
  if (shadowingState.ytPlayer && shadowingState.mountedVideoId === video.id && liveIframe && !shadowingState.useTtsFallback) {
    return;
  }
  teardownShadowingPlayback(true);
  shadowingState.useTtsFallback = false;
  shadowingState.ytErrorCode = null;
  shadowingState.ytReady = false;
  shadowingState.pendingPlay = false;
  shadowingState.mountedVideoId = video.id;
  const mySeq = ++shadowingState.ytMountSeq;
  syncShadowingPlayerOverlays();

  loadYouTubeIframeApi().then((ok) => {
    if (mySeq !== shadowingState.ytMountSeq || state.view !== "shadowing" || shadowingState.subView !== "studio" || shadowingState.videoId !== video.id) {
      return;
    }
    if (!ok || !window.YT || typeof window.YT.Player !== "function") {
      shadowingState.useTtsFallback = true;
      shadowingState.pendingPlay = false;
      syncShadowingPlayerOverlays();
      syncShadowingControlsUi();
      return;
    }
    let playerHost = document.getElementById("shYtPlayerMount");
    if (!playerHost) return;
    if (playerHost.tagName === "IFRAME") {
      const freshDiv = document.createElement("div");
      freshDiv.id = "shYtPlayerMount";
      freshDiv.className = "sh-yt-mount";
      playerHost.replaceWith(freshDiv);
      playerHost = freshDiv;
    } else {
      playerHost.innerHTML = "";
    }
    try {
      shadowingState.ytPlayer = new window.YT.Player(playerHost, {
        videoId: video.youtubeId,
        width: "100%",
        height: "100%",
        playerVars: {
          enablejsapi: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          cc_load_policy: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (ev) => {
            if (mySeq !== shadowingState.ytMountSeq) return;
            shadowingState.ytReady = true;
            shadowingState.useTtsFallback = false;
            shadowingState.ytErrorCode = null;
            const target = (ev && ev.target) || shadowingState.ytPlayer;
            try {
              if (target && typeof target.setPlaybackRate === "function") {
                target.setPlaybackRate(shadowingState.rate || 1);
              }
              if (shadowingState.pendingPlay && target && typeof target.playVideo === "function") {
                shadowingState.pendingPlay = false;
                shIssueYtPlay(target, shadowingState.currentTime || 0);
                shadowingState.playing = true;
                shadowingState.started = true;
                startShadowingPoll();
              }
            } catch (e) {}
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
          },
          onStateChange: (ev) => {
            if (mySeq !== shadowingState.ytMountSeq) return;
            const YTState = window.YT && window.YT.PlayerState;
            if (!YTState) return;
            if (ev.data === YTState.PLAYING) {
              shadowingState.playing = true;
              shadowingState.started = true;
              shadowingState.pendingPlay = false;
              shadowingState.useTtsFallback = false;
              shadowingState.awaitingYtPlay = false;
              shadowingState.playKickCount = 0;
              if (shadowingState.seekTargetSec > 1.0 && typeof ev.target?.getCurrentTime === "function") {
                const curYt = Number(ev.target.getCurrentTime()) || 0;
                if (Math.abs(curYt - shadowingState.seekTargetSec) > 1.8) {
                  shadowingState.seekGuardUntil = Date.now() + 900;
                  try { ev.target.seekTo(shadowingState.seekTargetSec, true); } catch (e) {}
                }
              }
              startShadowingPoll();
              syncShadowingPlayerOverlays();
              syncShadowingControlsUi();
            } else if (ev.data === YTState.PAUSED || ev.data === YTState.ENDED) {
              if (ev.data === YTState.PAUSED && shadowingState.playing && (shadowingState.awaitingYtPlay || Date.now() < shadowingState.seekGuardUntil)) {
                return;
              }
              shadowingState.playing = false;
              if (shadowingState.pollTimer) {
                clearInterval(shadowingState.pollTimer);
                shadowingState.pollTimer = null;
              }
              syncShadowingControlsUi();
            }
          },
          onError: (ev) => {
            if (mySeq !== shadowingState.ytMountSeq) return;
            shadowingState.ytErrorCode = ev && ev.data;
            shadowingState.useTtsFallback = true;
            shadowingState.pendingPlay = false;
            shadowingState.playing = false;
            syncShadowingPlayerOverlays();
            syncShadowingControlsUi();
          },
        },
      });
    } catch (err) {
      shadowingState.useTtsFallback = true;
      shadowingState.pendingPlay = false;
      syncShadowingPlayerOverlays();
      syncShadowingControlsUi();
    }
  });
}

function shFindLineIndexAtTime(video, sec) {
  if (!video || !video.lines || !video.lines.length) return 0;
  for (let i = 0; i < video.lines.length; i++) {
    const ln = video.lines[i];
    if (sec >= ln.start - 0.05 && sec < ln.end) return i;
  }
  return sec >= video.lines[video.lines.length - 1].end ? video.lines.length - 1 : 0;
}

function onShTimeTick() {
  const video = getActiveShadowingVideo();
  if (!video || !video.lines || !video.lines.length) return;
  let t = shadowingState.currentTime;
  if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.getCurrentTime === "function") {
    if (shadowingState.playing && shadowingState.awaitingYtPlay && typeof shadowingState.ytPlayer.getPlayerState === "function") {
      const pState = shadowingState.ytPlayer.getPlayerState();
      if (pState === 1) {
        shadowingState.awaitingYtPlay = false;
        shadowingState.playKickCount = 0;
      } else if (Date.now() - shadowingState.lastPlayKickAt >= 1200 && shadowingState.playKickCount < 4) {
        shadowingState.playKickCount += 1;
        shadowingState.lastPlayKickAt = Date.now();
        shadowingState.seekGuardUntil = Date.now() + 1000;
        if (pState !== 3) {
          try {
            if (shadowingState.seekTargetSec > 0.1 && typeof shadowingState.ytPlayer.seekTo === "function") {
              shadowingState.ytPlayer.seekTo(shadowingState.seekTargetSec, true);
            }
            if (typeof shadowingState.ytPlayer.playVideo === "function") {
              shadowingState.ytPlayer.playVideo();
            }
          } catch (e) {}
        }
      }
    }
    t = Number(shadowingState.ytPlayer.getCurrentTime()) || 0;
  }

  // Ignore stale pre-seek getCurrentTime() briefly after jumping to a line
  if (shadowingState.seekGuardUntil > 0) {
    if (Math.abs(t - shadowingState.seekTargetSec) <= 1.2) {
      shadowingState.seekGuardUntil = 0;
    } else if (Date.now() < shadowingState.seekGuardUntil) {
      return;
    } else {
      shadowingState.seekGuardUntil = 0;
    }
  }

  shadowingState.currentTime = t;
  const seekEl = document.getElementById("shSeekRange");
  const clockEl = document.getElementById("shTimeClock");
  if (seekEl) seekEl.value = String(Math.min(video.durationSec, t));
  if (clockEl) clockEl.textContent = `${formatShClock(t)} / ${video.durationLabel}`;

  if (shadowingState.mode === "dictation") {
    const targetIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
    const targetLine = video.lines[targetIdx];
    shadowingState.activeIdx = targetIdx;
    shadowingState.playbackLineIdx = targetIdx;
    if (shadowingState.playing && targetLine && t >= targetLine.end - 0.10) {
      shadowingState.currentTime = targetLine.end;
      if (seekEl) seekEl.value = String(targetLine.end);
      if (clockEl) clockEl.textContent = `${formatShClock(targetLine.end)} / ${video.durationLabel}`;
      shPause(false);
    }
    return;
  }

  const lockedIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.playbackLineIdx));
  const lockedLine = video.lines[lockedIdx];
  if (shadowingState.playing && lockedLine && t >= lockedLine.end - 0.10) {
    if (shadowingState.loopLine) {
      shSeekTo(lockedLine.start, true, lockedIdx);
      return;
    }
    if (shadowingState.autoPause && shadowingState.autoPausedLineIdx !== lockedIdx) {
      shadowingState.activeIdx = lockedIdx;
      shadowingState.autoPausedLineIdx = lockedIdx;
      shadowingState.currentTime = lockedLine.end;
      if (seekEl) seekEl.value = String(lockedLine.end);
      if (clockEl) clockEl.textContent = `${formatShClock(lockedLine.end)} / ${video.durationLabel}`;
      highlightShadowingActiveLine(lockedIdx, false);
      shPause(true);
      return;
    }
  }

  const idx = shFindLineIndexAtTime(video, t);
  shadowingState.playbackLineIdx = idx;
  if (idx !== shadowingState.activeIdx) {
    shadowingState.activeIdx = idx;
    shadowingState.autoPausedLineIdx = -1;
    highlightShadowingActiveLine(idx, true);
  }
}

function highlightShadowingActiveLine(idx, autoScroll) {
  const video = getActiveShadowingVideo();
  const total = video && video.lines ? video.lines.length : 0;
  const listEl = document.getElementById("shTranscriptList");
  if (listEl) {
    listEl.querySelectorAll(".sh-line-item").forEach((el, i) => {
      const on = i === idx;
      el.classList.toggle("active", on);
      el.setAttribute("aria-current", on ? "true" : "false");
    });
    if (autoScroll) {
      const activeRow = listEl.querySelector(`.sh-line-item[data-sh-line="${idx}"]`);
      if (activeRow) activeRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
  const badgeEl = document.getElementById("shActiveLineBadge");
  if (badgeEl && total) badgeEl.textContent = `Câu ${idx + 1} / ${total}`;
  const fillEl = document.getElementById("shLineProgressFill");
  if (fillEl && total) fillEl.style.width = `${Math.round(((idx + 1) / total) * 100)}%`;

  const curLine = video && video.lines[idx];
  const ttsZh = document.getElementById("shTtsStageZh");
  const ttsPy = document.getElementById("shTtsStagePy");
  const ttsVi = document.getElementById("shTtsStageVi");
  if (curLine && ttsZh) {
    ttsZh.textContent = curLine.hanzi;
    if (ttsPy) ttsPy.textContent = curLine.pinyin;
    if (ttsVi) ttsVi.textContent = curLine.vi;
  }
}

function shSpeakLineTts(idx, opts = {}) {
  const video = getActiveShadowingVideo();
  if (!video || !video.lines[idx]) return;
  const line = video.lines[idx];
  stopShadowingTts();
  shadowingState.activeIdx = idx;
  shadowingState.currentTime = line.start;
  shadowingState.started = true;
  shadowingState.playing = true;
  highlightShadowingActiveLine(idx, true);
  syncShadowingPlayerOverlays();
  syncShadowingControlsUi();

  const seekEl = document.getElementById("shSeekRange");
  const clockEl = document.getElementById("shTimeClock");
  if (seekEl) seekEl.value = String(line.start);
  if (clockEl) clockEl.textContent = `${formatShClock(line.start)} / ${video.durationLabel}`;

  const myRun = ++shadowingState.ttsRunId;
  if (!("speechSynthesis" in window)) {
    shadowingState.playing = false;
    syncShadowingControlsUi();
    return;
  }
  const u = new SpeechSynthesisUtterance(line.hanzi);
  u.lang = "zh-CN";
  u.rate = shadowingState.rate || 1.0;
  const zv = pickZhVoice();
  if (zv) u.voice = zv;
  u.onend = () => {
    if (myRun !== shadowingState.ttsRunId) return;
    if (typeof opts.onComplete === "function") {
      shadowingState.playing = false;
      syncShadowingControlsUi();
      opts.onComplete();
      return;
    }
    if (shadowingState.mode === "dictation") {
      shadowingState.playing = false;
      syncShadowingControlsUi();
      return;
    }
    if (shadowingState.loopLine) {
      shadowingState.ttsBoundaryTimer = setTimeout(() => {
        if (myRun === shadowingState.ttsRunId && shadowingState.playing) shSpeakLineTts(idx);
      }, 900);
      return;
    }
    if (shadowingState.autoPause) {
      shadowingState.autoPausedLineIdx = idx;
      shPause(true);
      return;
    }
    if (idx + 1 < video.lines.length) {
      shadowingState.ttsBoundaryTimer = setTimeout(() => {
        if (myRun === shadowingState.ttsRunId && shadowingState.playing) shSpeakLineTts(idx + 1);
      }, 450);
    } else {
      shadowingState.playing = false;
      syncShadowingControlsUi();
    }
  };
  u.onerror = () => {
    if (myRun !== shadowingState.ttsRunId) return;
    shadowingState.playing = false;
    syncShadowingControlsUi();
  };
  window.speechSynthesis.speak(u);
}

function shPlay() {
  const video = getActiveShadowingVideo();
  if (!video) return;
  touchStudyDay();
  const wasStarted = shadowingState.started;
  shadowingState.started = true;
  if (shadowingState.mode === "dictation") {
    const targetIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
    const targetLine = video.lines[targetIdx];
    shadowingState.activeIdx = targetIdx;
    shadowingState.playbackLineIdx = targetIdx;
    shadowingState.autoPausedLineIdx = -1;
    if (targetLine && (shadowingState.currentTime < targetLine.start - 0.05 || shadowingState.currentTime >= targetLine.end - 0.15)) {
      shadowingState.currentTime = targetLine.start;
    }
  } else {
    if (!wasStarted && video.lines && video.lines.length && shadowingState.currentTime < (video.lines[0].start || 0)) {
      shadowingState.activeIdx = 0;
      shadowingState.currentTime = video.lines[0].start || 0;
    }
    if (shadowingState.autoPausedLineIdx === shadowingState.activeIdx) {
      shadowingState.autoPausedLineIdx = -1;
      if (shadowingState.activeIdx + 1 < video.lines.length && shadowingState.currentTime >= video.lines[shadowingState.activeIdx].end - 0.15) {
        shadowingState.activeIdx += 1;
        shadowingState.currentTime = video.lines[shadowingState.activeIdx].start;
        highlightShadowingActiveLine(shadowingState.activeIdx, true);
      }
    }
    shadowingState.playbackLineIdx = shadowingState.activeIdx;
  }
  if (shadowingState.useTtsFallback) {
    shSpeakLineTts(shadowingState.activeIdx);
    return;
  }
  if (!shadowingState.ytReady || !shadowingState.ytPlayer || typeof shadowingState.ytPlayer.playVideo !== "function") {
    shadowingState.pendingPlay = true;
    const mountCheck = document.getElementById("shYtPlayerMount");
    if (!mountCheck || (mountCheck.tagName !== "IFRAME" && !mountCheck.querySelector("iframe"))) {
      mountShadowingPlayer(video);
      shadowingState.pendingPlay = true;
    }
    syncShadowingPlayerOverlays();
    syncShadowingControlsUi();
    return;
  }
  try {
    if (typeof shadowingState.ytPlayer.setPlaybackRate === "function") {
      shadowingState.ytPlayer.setPlaybackRate(shadowingState.rate || 1);
    }
    shIssueYtPlay(shadowingState.ytPlayer, shadowingState.currentTime);
    shadowingState.playing = true;
    startShadowingPoll();
    syncShadowingPlayerOverlays();
    syncShadowingControlsUi();
  } catch (err) {
    shadowingState.useTtsFallback = true;
    shadowingState.pendingPlay = false;
    syncShadowingPlayerOverlays();
    shSpeakLineTts(shadowingState.activeIdx);
  }
}

function shPause(fromAutoPause = false) {
  shadowingState.playing = false;
  shadowingState.pendingPlay = false;
  shadowingState.seekGuardUntil = 0;
  shadowingState.awaitingYtPlay = false;
  shadowingState.playKickCount = 0;
  if (shadowingState.pollTimer) {
    clearInterval(shadowingState.pollTimer);
    shadowingState.pollTimer = null;
  }
  stopShadowingTts();
  if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.pauseVideo === "function") {
    try { shadowingState.ytPlayer.pauseVideo(); } catch (e) {}
  }
  if (!fromAutoPause) shadowingState.autoPausedLineIdx = -1;
  syncShadowingControlsUi();
}

function shTogglePlay() {
  if (shadowingState.playing) shPause(false);
  else shPlay();
}

function shSeekTo(sec, keepPlaying, explicitIdx) {
  const video = getActiveShadowingVideo();
  if (!video) return;
  let clamped = Math.max(0, Math.min(video.durationSec, Number(sec) || 0));
  let idx;
  if (shadowingState.mode === "dictation") {
    idx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx));
    const dl = video.lines[idx];
    if (dl) {
      if (keepPlaying && (clamped < dl.start - 0.05 || clamped >= dl.end - 0.15)) {
        clamped = dl.start;
      } else {
        clamped = Math.max(dl.start, Math.min(dl.end, clamped));
      }
    }
  } else {
    idx = typeof explicitIdx === "number"
      ? Math.max(0, Math.min(video.lines.length - 1, explicitIdx))
      : shFindLineIndexAtTime(video, clamped);
  }
  shadowingState.currentTime = clamped;
  shadowingState.autoPausedLineIdx = -1;
  shadowingState.activeIdx = idx;
  shadowingState.playbackLineIdx = idx;
  highlightShadowingActiveLine(idx, true);

  const seekEl = document.getElementById("shSeekRange");
  const clockEl = document.getElementById("shTimeClock");
  if (seekEl) seekEl.value = String(clamped);
  if (clockEl) clockEl.textContent = `${formatShClock(clamped)} / ${video.durationLabel}`;

  if (shadowingState.useTtsFallback) {
    if (keepPlaying) shSpeakLineTts(idx);
    return;
  }
  if (!shadowingState.ytReady || !shadowingState.ytPlayer || typeof shadowingState.ytPlayer.seekTo !== "function") {
    if (keepPlaying) {
      shadowingState.started = true;
      shadowingState.pendingPlay = true;
    }
    syncShadowingPlayerOverlays();
    syncShadowingControlsUi();
    return;
  }
  try {
    if (keepPlaying) {
      shIssueYtPlay(shadowingState.ytPlayer, clamped);
      shadowingState.started = true;
      shadowingState.playing = true;
      startShadowingPoll();
    } else {
      shadowingState.seekTargetSec = clamped;
      shadowingState.seekGuardUntil = Date.now() + 900;
      shadowingState.ytPlayer.seekTo(clamped, true);
    }
    syncShadowingPlayerOverlays();
    syncShadowingControlsUi();
  } catch (err) {}
}

function shJumpToLine(idx, shouldPlay = true) {
  const video = getActiveShadowingVideo();
  if (!video || !video.lines.length) return;
  const clampedIdx = Math.max(0, Math.min(video.lines.length - 1, idx));
  shadowingState.activeIdx = clampedIdx;
  shadowingState.playbackLineIdx = clampedIdx;
  shadowingState.autoPausedLineIdx = -1;
  shSeekTo(video.lines[clampedIdx].start, shouldPlay, clampedIdx);
}

function shStepDictationQuestion(delta) {
  const video = getActiveShadowingVideo();
  if (!video || !video.lines.length) return;
  const nextIdx = Math.max(0, Math.min(video.lines.length - 1, shadowingState.dictIdx + delta));
  if (nextIdx === shadowingState.dictIdx) {
    shJumpToLine(nextIdx, true);
    return;
  }
  shadowingState.dictIdx = nextIdx;
  shadowingState.dictInput = "";
  shadowingState.dictErrorMsg = "";
  shadowingState.dictChecked = false;
  shadowingState.dictHintLevel = 0;
  if (shadowingState.dictStarted && !shadowingState.dictFinished) {
    renderShadowingRightPane();
  }
  shJumpToLine(nextIdx, true);
}

function shPrevLine() {
  if (shadowingState.mode === "dictation") {
    shStepDictationQuestion(-1);
    return;
  }
  shJumpToLine(shadowingState.activeIdx - 1, true);
}

function shNextLine() {
  if (shadowingState.mode === "dictation") {
    shStepDictationQuestion(1);
    return;
  }
  shJumpToLine(shadowingState.activeIdx + 1, true);
}

function shReplayCurrentLine() {
  const idx = shadowingState.mode === "dictation" ? shadowingState.dictIdx : shadowingState.activeIdx;
  if (shadowingState.mode === "dictation" && shadowingState.dictStarted && !shadowingState.dictFinished) {
    shadowingState.dictReplays += 1;
    renderShadowingRightPane();
  }
  shJumpToLine(idx, true);
}

function syncShadowingPlayerOverlays() {
  const startOv = document.getElementById("shStartOverlay");
  const curtainEl = document.getElementById("shVideoCurtain");
  const ttsStage = document.getElementById("shTtsStage");
  const fallbackBanner = document.getElementById("shFallbackBanner");
  if (startOv) startOv.classList.toggle("hidden", shadowingState.started || shadowingState.hideVideo || shadowingState.useTtsFallback);
  if (curtainEl) curtainEl.classList.toggle("hidden", !shadowingState.hideVideo);
  if (ttsStage) ttsStage.classList.toggle("hidden", !shadowingState.useTtsFallback || shadowingState.hideVideo);
  if (fallbackBanner) fallbackBanner.classList.toggle("hidden", !shadowingState.useTtsFallback);
}

function syncShadowingControlsUi() {
  const video = getActiveShadowingVideo();
  const headerHost = document.getElementById("shHeaderBar");
  if (headerHost && video) headerHost.innerHTML = renderShadowingHeaderHtml(video);

  const playBtn = document.getElementById("shBtnPlayPause");
  if (playBtn) {
    playBtn.innerHTML = shadowingState.playing
      ? "⏸ Tạm dừng"
      : (shadowingState.pendingPlay && !shadowingState.useTtsFallback
        ? "Đang kết nối YouTube..."
        : (shadowingState.started ? "▶ Phát tiếp" : "▶ Bắt đầu"));
    playBtn.setAttribute("aria-pressed", String(shadowingState.playing));
  }
  const apBtn = document.getElementById("shBtnAutoPause");
  if (apBtn) {
    apBtn.setAttribute("aria-pressed", String(shadowingState.autoPause));
    apBtn.textContent = `${shadowingState.autoPause ? "✓ " : ""}⏸ Tự ngắt cuối câu`;
  }
  const loopBtn = document.getElementById("shBtnLoop");
  if (loopBtn) {
    loopBtn.setAttribute("aria-pressed", String(shadowingState.loopLine));
    loopBtn.textContent = `${shadowingState.loopLine ? "✓ " : ""}🔁 Lặp liên tục`;
  }
  const pyBtn = document.getElementById("shBtnPinyin");
  if (pyBtn) {
    pyBtn.setAttribute("aria-pressed", String(shadowingState.showPinyin));
    pyBtn.textContent = `${shadowingState.showPinyin ? "✓ " : ""}拼 Pinyin`;
  }
  const viBtn = document.getElementById("shBtnVi");
  if (viBtn) {
    viBtn.setAttribute("aria-pressed", String(shadowingState.showVi));
    viBtn.textContent = `${shadowingState.showVi ? "✓ " : ""}文A Bản dịch`;
  }
  const rateBtn = document.getElementById("shBtnRate");
  if (rateBtn) rateBtn.textContent = `Tốc độ: ${shadowingState.rate}x`;

  const pauseHint = document.getElementById("shPauseHint");
  if (pauseHint) {
    const isApPaused = shadowingState.autoPausedLineIdx >= 0 && !shadowingState.playing;
    pauseHint.classList.toggle("hidden", !isApPaused);
  }
  const recHost = document.getElementById("shRecorderCard");
  if (recHost) recHost.innerHTML = renderShadowingRecorderInnerHtml();
}

async function toggleShadowingRecord() {
  if (shadowingState.recActive) {
    stopShadowingRecorder();
    syncShadowingControlsUi();
    return;
  }
  shadowingState.recError = "";
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
    shadowingState.recError = "Trình duyệt chưa hỗ trợ ghi âm trực tiếp.";
    syncShadowingControlsUi();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    shadowingState.recStream = stream;
    shadowingState.recChunks = [];
    shadowingState.recStartedAt = Date.now();
    shadowingState.recDurationSec = 0;
    const mr = new MediaRecorder(stream);
    shadowingState.mediaRecorder = mr;
    mr.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) shadowingState.recChunks.push(ev.data);
    };
    mr.onstop = () => {
      if (shadowingState.recTimerId) {
        clearInterval(shadowingState.recTimerId);
        shadowingState.recTimerId = null;
      }
      if (shadowingState.recBlobUrl) {
        try { URL.revokeObjectURL(shadowingState.recBlobUrl); } catch (e) {}
      }
      const blob = new Blob(shadowingState.recChunks, { type: mr.mimeType || "audio/webm" });
      shadowingState.recBlobUrl = URL.createObjectURL(blob);
      shadowingState.recDurationSec = Math.max(1, Math.round((Date.now() - shadowingState.recStartedAt) / 1000));
      shadowingState.recActive = false;
      if (shadowingState.recStream) {
        shadowingState.recStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        shadowingState.recStream = null;
      }
      announceShadowingStatus(`Đã thu âm xong ${shadowingState.recDurationSec} giây.`);
      syncShadowingControlsUi();
    };
    shadowingState.recActive = true;
    shadowingState.recTimerId = setInterval(() => {
      shadowingState.recDurationSec = Math.floor((Date.now() - shadowingState.recStartedAt) / 1000);
      const timerEl = document.getElementById("shRecLiveClock");
      if (timerEl) timerEl.textContent = formatShClock(shadowingState.recDurationSec);
    }, 500);
    mr.start();
    announceShadowingStatus("Đang thu âm giọng nói của bạn.");
    syncShadowingControlsUi();
  } catch (err) {
    shadowingState.recActive = false;
    shadowingState.recError = "Chưa cấp quyền micro trên trình duyệt — hãy cho phép micro ở thanh địa chỉ rồi thử lại.";
    syncShadowingControlsUi();
  }
}

function playShadowingSelfAudio() {
  if (!shadowingState.recBlobUrl) return;
  if (shadowingState.recAudioEl) {
    try { shadowingState.recAudioEl.pause(); } catch (e) {}
  }
  const a = new Audio(shadowingState.recBlobUrl);
  shadowingState.recAudioEl = a;
  a.play().catch(() => {});
}

function playShadowingCompare() {
  const video = getActiveShadowingVideo();
  if (!video) return;
  const idx = shadowingState.mode === "dictation" ? shadowingState.dictIdx : shadowingState.activeIdx;
  shPause(false);
  shSpeakLineTts(idx, {
    onComplete: () => {
      if (shadowingState.recBlobUrl) setTimeout(playShadowingSelfAudio, 250);
    },
  });
}

function runShadowingSpeechCheck() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const video = getActiveShadowingVideo();
  const curLine = video && video.lines[shadowingState.activeIdx];
  if (!curLine) return;
  if (!SR) {
    shadowingState.speechFeedback = "Trình duyệt này chưa hỗ trợ nhận diện giọng nói (dùng Chrome/Edge trực tuyến để chấm phát âm tự động).";
    syncShadowingControlsUi();
    return;
  }
  shPause(false);
  shadowingState.speechChecking = true;
  shadowingState.speechFeedback = "Đang nghe giọng đọc tiếng Trung của bạn...";
  syncShadowingControlsUi();
  try {
    const recog = new SR();
    recog.lang = "zh-CN";
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.onresult = (ev) => {
      const heard = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
      const targetNorm = normalizeZh(curLine.hanzi);
      const heardNorm = normalizeZh(heard);
      let hits = 0;
      Array.from(targetNorm).forEach((ch) => {
        if (heardNorm.includes(ch)) hits += 1;
      });
      const pct = targetNorm.length ? Math.round((hits / targetNorm.length) * 100) : 0;
      shadowingState.speechChecking = false;
      shadowingState.speechTranscript = heard;
      shadowingState.speechScore = pct;
      shadowingState.speechFeedback = `Nghe được: “${heard}” · Độ khớp: ${pct}%`;
      if (pct >= 75) addXp(10);
      syncShadowingControlsUi();
    };
    recog.onerror = () => {
      shadowingState.speechChecking = false;
      shadowingState.speechFeedback = "Không thu được giọng nói rõ ràng, hãy thử nói lại sát micro hơn.";
      syncShadowingControlsUi();
    };
    recog.onend = () => {
      if (shadowingState.speechChecking) {
        shadowingState.speechChecking = false;
        syncShadowingControlsUi();
      }
    };
    recog.start();
  } catch (err) {
    shadowingState.speechChecking = false;
    shadowingState.speechFeedback = "Không thể khởi động nhận diện giọng nói.";
    syncShadowingControlsUi();
  }
}

function renderShadowingHeaderHtml(video) {
  const vCount = getShadowingVideos().length;
  const isSh = shadowingState.mode === "shadowing";
  return `
          <div class="sh-topbar-left">
            ${vCount > 1
        ? `<button type="button" class="btn-pill" data-sh-action="library" style="min-height:40px;">← Thư viện</button>`
        : `<span class="sh-crumb-pill">Shadowing · ${escapeHtml(video.level)}</span>`}
            <div class="sh-mode-switch" role="tablist" aria-label="Chế độ luyện Video Shadowing">
              <button type="button" role="tab" aria-selected="${isSh}" aria-controls="shRightPane" class="sh-mode-btn ${isSh ? "active" : ""}" data-sh-mode="shadowing">Bắt chước phát âm</button>
              <button type="button" role="tab" aria-selected="${!isSh}" aria-controls="shRightPane" class="sh-mode-btn ${!isSh ? "active" : ""}" data-sh-mode="dictation">Nghe - Viết chính tả</button>
            </div>
          </div>
          <div class="sh-topbar-right">
            <button type="button" class="btn-pill sh-hide-vid-btn ${shadowingState.hideVideo ? "active" : ""}" data-sh-action="toggle-hide-video" aria-pressed="${shadowingState.hideVideo}">
              ${shadowingState.hideVideo ? "Hiện video" : "Ẩn video"}
            </button>
            <button type="button" class="btn-pill soft-btn ${shadowingState.showShortcuts ? "soft-active" : ""}" data-sh-action="toggle-shortcuts" aria-expanded="${shadowingState.showShortcuts}" style="min-height:40px;">Phím tắt</button>
          </div>
        `;
}

function renderShadowingRecorderInnerHtml() {
  const sf = shadowingState.speechFeedback || "";
  const sfCls = shadowingState.speechChecking
    ? "sh-status-box"
    : (typeof shadowingState.speechScore === "number" && shadowingState.speechScore >= 75 ? "sh-status-box ok" : "sh-status-box warn");
  const sfIcon = shadowingState.speechChecking
    ? "ℹ️"
    : (typeof shadowingState.speechScore === "number" && shadowingState.speechScore >= 75 ? "✓" : "!");
  return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:15px;">Nhại theo &amp; So sánh giọng</strong>
            ${shadowingState.recActive
        ? `<span class="sh-crumb-pill" style="background:var(--danger-soft);border-color:var(--danger-border);color:var(--danger);"><span class="sh-rec-dot" aria-hidden="true"></span> Đang thu âm <span id="shRecLiveClock">${formatShClock(shadowingState.recDurationSec)}</span></span>`
        : (shadowingState.recBlobUrl
          ? `<span class="sh-crumb-pill" style="background:var(--success-soft);border-color:var(--success-border);color:var(--success);">✓ Đã thu xong (${shadowingState.recDurationSec}s)</span>`
          : "")}
          </div>
          <div class="sh-caption">Bản thu chỉ lưu tạm trên máy bạn.</div>
          <div class="sh-rec-row">
            <button type="button" class="sh-transport-btn sh-rec-btn ${shadowingState.recActive ? "recording" : ""}" data-sh-action="record-toggle">
              ${shadowingState.recActive ? "⏹ Dừng thu" : "Thu âm nhại lại"}
            </button>
            ${shadowingState.recBlobUrl ? `
              <button type="button" class="sh-transport-btn" data-sh-action="play-self">Nghe giọng mình</button>
              <button type="button" class="sh-transport-btn" data-sh-action="play-compare">Mẫu → Mình</button>
              <button type="button" class="sh-toggle-pill" data-sh-action="record-clear" title="Xóa bản thu hiện tại">✕ Xóa bản thu</button>
            ` : ""}
            <button type="button" class="sh-transport-btn" data-sh-action="speech-check" ${shadowingState.speechChecking ? "disabled" : ""}>
              ${shadowingState.speechChecking ? "Đang nghe..." : "Chấm phát âm"}
            </button>
          </div>
          ${shadowingState.recError ? `<div class="sh-status-box err" role="alert">${escapeHtml(shadowingState.recError)}</div>` : ""}
          ${sf ? `<div class="${sfCls}" role="status"><strong>${sfIcon}</strong> ${escapeHtml(sf)}</div>` : ""}
        `;
}

function renderShadowingVocabStripHtml(video) {
  if (!video || !Array.isArray(video.keyVocab) || !video.keyVocab.length) return "";
  return `
          <summary>
            <span>Từ vựng trọng điểm trong video (${video.keyVocab.length} từ)</span>
            <span class="sh-caption" style="display:inline-flex;align-items:center;gap:6px;">Bấm để mở/thu gọn · Lưu ⭐ vào Sổ tay <span class="sh-accordion-arrow" aria-hidden="true">▼</span></span>
          </summary>
          <div class="sh-vocab-strip">
            ${video.keyVocab.map((w) => {
        const isSaved = state.savedWords.some((sw) => sw.hanzi === w.hanzi);
        const payload = escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi }));
        return `
                <div class="sh-vocab-chip">
                  <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" style="min-width:32px;min-height:32px;" aria-label="Nghe ${escapeHtml(w.hanzi)}">🔊</button>
                  <strong class="zh" style="font-size:16px;">${renderColoredHanzi(w.hanzi, w.pinyin)}</strong>
                  <span class="sh-caption">${escapeHtml(w.pinyin)}</span>
                  <span style="font-size:13.5px;">· ${escapeHtml(w.vi)}</span>
                  <button type="button" class="star-btn ${isSaved ? "saved" : ""}" data-save-word="${payload}" style="min-width:32px;min-height:32px;" title="Lưu vào Sổ tay" aria-label="Lưu ${escapeHtml(w.hanzi)} vào Sổ tay">${isSaved ? "★" : "☆"}</button>
                </div>
              `;
      }).join("")}
          </div>
        `;
}

function renderShadowingTranscriptHtml(video) {
  const total = video.lines.length;
  const pct = total ? Math.round(((shadowingState.activeIdx + 1) / total) * 100) : 0;
  return `
          <div class="sh-transcript-head">
            <div>
              <strong style="font-size:16px;">Phụ đề đồng bộ</strong>
              <div class="sh-caption">Bấm câu để nghe lại, bấm chữ để tra.</div>
            </div>
            <span id="shActiveLineBadge" class="sh-crumb-pill">Câu ${shadowingState.activeIdx + 1} / ${total}</span>
          </div>
          <div class="sh-progress-track" aria-hidden="true">
            <div id="shLineProgressFill" class="sh-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="sh-transcript-list" id="shTranscriptList">
            ${video.lines.map((ln, idx) => {
        const isAct = idx === shadowingState.activeIdx;
        return `
                <div class="sh-line-item ${isAct ? "active" : ""}" data-sh-line="${idx}" tabindex="0" aria-current="${isAct ? "true" : "false"}">
                  <div class="sh-line-top">
                    <span class="sh-line-time">Câu ${idx + 1} · ${formatShClock(ln.start)}</span>
                    <button type="button" class="sh-line-loop-btn" data-sh-line-loop="${idx}" title="Lặp câu ${idx + 1}" aria-label="Lặp câu ${idx + 1}">Lặp</button>
                  </div>
                  <div class="sh-line-zh zh">${renderColoredHanzi(ln.hanzi, ln.pinyin)}</div>
                  ${shadowingState.showPinyin ? `<div class="sh-line-py">${escapeHtml(ln.pinyin)}</div>` : ""}
                  ${shadowingState.showVi ? `<div class="sh-line-vi">${escapeHtml(ln.vi)}</div>` : ""}
                </div>
              `;
      }).join("")}
          </div>
        `;
}

function shCheckDictation() {
  const video = getActiveShadowingVideo();
  if (!video) return;
  const curLine = video.lines[shadowingState.dictIdx];
  if (!curLine) return;
  const userNorm = normalizeZh(shadowingState.dictInput);
  if (!userNorm) {
    shadowingState.dictErrorMsg = "Bạn chưa nhập câu trả lời — hãy bấm Nghe câu này rồi gõ chữ Hán vào ô trên, hoặc bấm Gợi ý để xem Pinyin.";
    renderShadowingRightPane();
    setTimeout(() => document.getElementById("shDictInput")?.focus(), 20);
    return;
  }
  shadowingState.dictErrorMsg = "";
  const targetNorm = normalizeZh(curLine.hanzi);
  const exact = userNorm === targetNorm;
  shadowingState.dictChecked = true;
  if (!exact) shadowingState.dictErrors += 1;
  else addXp(5);
  shadowingState.dictResults[shadowingState.dictIdx] = {
    exact,
    userText: shadowingState.dictInput,
  };
  announceShadowingStatus(exact ? "Chính xác hoàn toàn." : "Chưa khớp hoàn toàn, hãy xem đối chiếu từng chữ.");
  renderShadowingRightPane();
}

function shFinishOrNextDictation() {
  const video = getActiveShadowingVideo();
  if (!video) return;
  if (shadowingState.dictIdx + 1 < video.lines.length) {
    shadowingState.dictIdx += 1;
    shadowingState.dictInput = "";
    shadowingState.dictErrorMsg = "";
    shadowingState.dictChecked = false;
    shadowingState.dictHintLevel = 0;
    renderShadowingRightPane();
    shJumpToLine(shadowingState.dictIdx, true);
    setTimeout(() => document.getElementById("shDictInput")?.focus(), 40);
    return;
  }
  const total = video.lines.length;
  const correctCount = Object.values(shadowingState.dictResults).filter((r) => r && r.exact).length;
  const scorePct = total ? Math.round((correctCount / total) * 100) : 0;
  if (!state.shadowingProgress || typeof state.shadowingProgress !== "object") {
    state.shadowingProgress = {};
  }
  const prev = state.shadowingProgress[video.id] || {};
  state.shadowingProgress[video.id] = {
    lastDictScorePct: scorePct,
    bestScorePct: Math.max(Number(prev.bestScorePct) || 0, scorePct),
    completedAt: new Date().toISOString(),
  };
  shadowingState.dictFinished = true;
  addXp(25);
  saveState();
  renderShadowingRightPane();
}

function renderShadowingDictationHtml(video) {
  const prog = (state.shadowingProgress && state.shadowingProgress[video.id]) || {};
  const prevScoreText = typeof prog.lastDictScorePct === "number" ? `${prog.lastDictScorePct}%` : "—";
  const total = video.lines.length;
  const curLine = video.lines[shadowingState.dictIdx] || video.lines[0];
  const res = shadowingState.dictResults[shadowingState.dictIdx];

  const metricsHtml = `
          <div class="sh-dict-metrics">
            <div class="sh-metric-box">
              <div class="sh-metric-val" style="color:var(--danger);">${shadowingState.dictErrors}</div>
              <div class="sh-metric-lbl">Lỗi sai</div>
            </div>
            <div class="sh-metric-box">
              <div class="sh-metric-val">${shadowingState.dictReplays}</div>
              <div class="sh-metric-lbl">Lượt phát lại</div>
            </div>
            <div class="sh-metric-box">
              <div class="sh-metric-val" style="color:var(--primary);">${prevScoreText}</div>
              <div class="sh-metric-lbl">Điểm lần trước</div>
            </div>
          </div>
        `;

  if (!shadowingState.dictStarted) {
    return `
            <div style="display:flex;flex-direction:column;gap:16px;">
              <div>
                <strong style="font-size:16px;">Chế độ Nghe - Viết chính tả</strong>
                <div class="sh-caption" style="margin-top:4px;">Phụ đề được ẩn hoàn toàn để bạn rèn phản xạ nghe thực tế từng câu (${total} câu).</div>
              </div>
              ${metricsHtml}
              <div style="padding:20px;border:2px dashed var(--border-soft);border-radius:12px;background:var(--bg-subtle);text-align:center;">
                <p style="font-size:14.5px;margin:0 0 12px;">Bấm <strong>Bắt đầu chính tả</strong> để nghe từng câu và gõ lại chữ Hán.</p>
                <button type="button" class="sh-start-cta" data-sh-action="dict-start">▶ Bắt đầu chính tả</button>
              </div>
            </div>
          `;
  }

  if (shadowingState.dictFinished) {
    const correctCount = Object.values(shadowingState.dictResults).filter((r) => r && r.exact).length;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    return `
            <div style="display:flex;flex-direction:column;gap:16px;">
              <strong style="font-size:16px;">Hoàn thành bài chính tả!</strong>
              ${metricsHtml}
              <div style="padding:20px;border:2px solid var(--border);border-radius:12px;background:var(--bg-subtle);text-align:center;">
                <div style="font-size:28px;font-weight:900;color:var(--primary);">${correctCount} / ${total} câu đúng (${pct}%)</div>
                <p class="sh-caption" style="margin:8px 0 16px;">✓ Đã cộng +25 XP và lưu điểm vào hồ sơ học của bạn.</p>
                <div class="toolbar-row" style="justify-content:center;">
                  <button type="button" class="sh-primary-cta" data-sh-action="dict-restart">↻ Làm lại từ đầu</button>
                  <button type="button" class="sh-transport-btn" data-sh-mode="shadowing">Quay lại Shadowing</button>
                </div>
              </div>
            </div>
          `;
  }

  const firstTwoChars = Array.from(curLine.hanzi).slice(0, 2).join("");
  const hasErr = Boolean(shadowingState.dictErrorMsg);
  const describedBy = hasErr ? "shDictHelp shDictErr" : "shDictHelp";
  return `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:16px;">Câu ${shadowingState.dictIdx + 1} / ${total}</strong>
              <span class="sh-crumb-pill">${formatShClock(curLine.start)} – ${formatShClock(curLine.end)}</span>
            </div>
            ${metricsHtml}
            <div class="toolbar-row">
              <button type="button" class="sh-transport-btn" data-sh-action="dict-play">Nghe câu này (R)</button>
              <button type="button" class="sh-transport-btn" data-sh-action="dict-hint">Gợi ý (${shadowingState.dictHintLevel}/2)</button>
            </div>
            ${shadowingState.dictHintLevel >= 1 ? `<div class="sh-status-box"><strong>Pinyin:</strong> ${escapeHtml(curLine.pinyin)}${shadowingState.dictHintLevel >= 2 ? `<br/><strong>Mở đầu:</strong> <span class="zh">${escapeHtml(firstTwoChars)}...</span> · ${escapeHtml(curLine.vi)}` : ""}</div>` : ""}
            <div>
              <label class="sh-field-label" for="shDictInput">Câu tiếng Trung bạn nghe được</label>
              <div id="shDictHelp" class="sh-field-help">Gõ chữ Hán Giản thể (có thể bỏ qua dấu câu). Nhấn phím R để nghe lại câu.</div>
              <input type="text" class="text-input zh" id="shDictInput" value="${escapeHtml(shadowingState.dictInput)}" placeholder="Ví dụ: 不够自信的新同学" aria-describedby="${describedBy}" aria-invalid="${hasErr ? "true" : "false"}" style="margin:0;font-size:18px;" />
              ${hasErr ? `<div id="shDictErr" class="sh-field-error" role="alert">${escapeHtml(shadowingState.dictErrorMsg)}</div>` : ""}
            </div>
            <div class="toolbar-row">
              ${!shadowingState.dictChecked
          ? `<button type="button" class="sh-primary-cta" data-sh-action="dict-check">✓ Kiểm tra đáp án</button>`
          : `<button type="button" class="sh-primary-cta" data-sh-action="dict-next">${shadowingState.dictIdx + 1 < total ? "Câu tiếp theo →" : "Xem kết quả"}</button>`}
            </div>
            ${shadowingState.dictChecked && res ? `
              <div class="sh-status-box ${res.exact ? "ok" : "err"}" role="status">
                <div style="font-weight:800;font-size:14px;margin-bottom:6px;">
                  ${res.exact ? "✓ Chính xác hoàn toàn! (+5 XP)" : "✕ Chưa khớp hoàn toàn — chữ xanh là đúng, chữ đỏ là phần thiếu/sai:"}
                </div>
                <div class="zh" style="font-size:20px;line-height:1.5;color:var(--ink-900);">${computeCharDiffHtml(res.userText, curLine.hanzi)}</div>
                <div class="sh-caption" style="margin-top:6px;">${escapeHtml(curLine.pinyin)} — ${escapeHtml(curLine.vi)}</div>
              </div>
            ` : ""}
          </div>
        `;
}

function renderShadowingRightPane() {
  const rightPane = document.getElementById("shRightPane");
  const video = getActiveShadowingVideo();
  if (!rightPane || !video) return;
  rightPane.innerHTML = shadowingState.mode === "dictation"
    ? renderShadowingDictationHtml(video)
    : renderShadowingTranscriptHtml(video);
}

function getShLevelClass(lvl) {
  if (lvl === "HSK 1") return "lvl-hsk1";
  if (lvl === "HSK 2") return "lvl-hsk2";
  if (lvl === "HSK 3") return "lvl-hsk3";
  if (lvl === "HSK 4") return "lvl-hsk4";
  return "lvl-hsk1";
}

function renderShadowingLibraryHtml() {
  const allVideos = getShadowingVideos();
  const totalLines = allVideos.reduce((acc, v) => acc + (Array.isArray(v.lines) ? v.lines.length : 0), 0);
  const counts = {
    all: allVideos.length,
    "HSK 1": allVideos.filter((v) => v.level === "HSK 1").length,
    "HSK 2": allVideos.filter((v) => v.level === "HSK 2").length,
    "HSK 3": allVideos.filter((v) => v.level === "HSK 3").length,
    "HSK 4": allVideos.filter((v) => v.level === "HSK 4").length,
  };
  const activeFilter = counts[shadowingState.levelFilter] !== undefined ? shadowingState.levelFilter : "all";
  const filtered = activeFilter === "all" ? allVideos : allVideos.filter((v) => v.level === activeFilter);
  const progMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
  const doneFiltered = filtered.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;

  const levelMeta = {
    all: "Toàn bộ video được trích và đồng bộ phụ đề chuẩn từng giây cấp độ HSK 1–4, sắp xếp từ dễ đến nâng cao.",
    "HSK 1": "HSK 1 · Nhập môn: Hội thoại sinh hoạt & kỹ năng an toàn hằng ngày, câu ngắn dễ bắt nhịp (~1:30–2:05).",
    "HSK 2": "HSK 2 · Sơ trung: Tình huống đời sống thực tế (sức khỏe, đi lại, cảm xúc), từ vựng giao tiếp thông dụng.",
    "HSK 3": "HSK 3 · Trung cấp: Hội thoại dài & truyện đọc chậm giàu biểu cảm, giúp luyện sức bền nghe hiểu (đến 87 câu).",
    "HSK 4": "HSK 4 · Trung cao cấp: Podcast & truyện kể đời sống tự nhiên (việc làm, mua sắm, cuối tuần, thời tiết).",
  };

  const resumeVid = (shadowingState.lastOpenedVideoId && allVideos.find((v) => v.id === shadowingState.lastOpenedVideoId))
    || filtered[0]
    || allVideos[0];
  const resumeLabel = shadowingState.lastOpenedVideoId && resumeVid ? "Xem tiếp video gần nhất" : "Bắt đầu video đầu tiên";
  const doneAll = allVideos.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;
  const filterTabs = [
    { key: "all", label: "Tất cả" },
    { key: "HSK 1", label: "HSK 1" },
    { key: "HSK 2", label: "HSK 2" },
    { key: "HSK 3", label: "HSK 3" },
    { key: "HSK 4", label: "HSK 4" },
  ];

  return `
          <div class="tdh-page">
            <div class="tdh-pagehead">
              <div>
                <h1 class="tdh-h2"><span class="tdh-seal ink">听</span>Shadowing</h1>
                <p>${allVideos.length} video HSK 1 đến 4. Nghe từng câu rồi nói lại theo. Đã luyện ${doneAll}/${allVideos.length}.</p>
              </div>
              ${resumeVid ? `<button type="button" class="tdh-cta" data-sh-open-video="${escapeHtml(resumeVid.id)}">${escapeHtml(resumeLabel)}</button>` : ""}
            </div>
            <div class="tdh-filter" role="tablist" aria-label="Lọc video theo cấp">
              ${filterTabs.map((t) => `<button type="button" role="tab" class="${activeFilter === t.key ? "active" : ""}" data-sh-level="${escapeHtml(t.key)}" aria-selected="${activeFilter === t.key ? "true" : "false"}">${escapeHtml(t.label)}</button>`).join("")}
            </div>
            <div class="sh-library-grid tdh-sh-grid">
              ${filtered.map((v) => {
          const prog = progMap[v.id] || {};
          const lvlCls = getShLevelClass(v.level);
          const hasScore = typeof prog.bestScorePct === "number";
          return `
                  <button type="button" class="tdh-sh-card" data-sh-open-video="${escapeHtml(v.id)}">
                    <span class="tdh-ex-top"><span class="sh-level-badge ${lvlCls}">${escapeHtml(v.level)}</span><span class="tdh-ex-meta">${escapeHtml(v.durationLabel)}, ${v.lines.length} câu</span></span>
                    <span class="tdh-sh-zh zh">${escapeHtml(v.titleZh)}</span>
                    <span class="tdh-sh-vi">${escapeHtml(v.titleVi)}</span>
                    <span class="tdh-ex-status ${hasScore ? "pass" : ""}">${hasScore ? `Chính tả đạt ${prog.bestScorePct}%` : "Chưa luyện"}</span>
                  </button>
                `;
        }).join("")}
            </div>
          </div>
        `;
}

function renderShadowingView(forceRebuild = false) {
  const host = document.getElementById("viewShadowing");
  if (!host) return;
  const videos = getShadowingVideos();
  if (!videos.length) {
    host.innerHTML = `<div class="sh-card" style="min-height:520px;display:grid;place-items:center;text-align:center;padding:32px;"><div><strong style="font-size:16px;">Đang tải dữ liệu Video Shadowing...</strong><div class="sh-caption" style="margin-top:6px;">Chuẩn bị phụ đề đồng bộ và từ vựng trọng điểm</div></div></div>`;
    return;
  }
  if (shadowingState.subView === "library") {
    teardownShadowingPlayback(true);
    host.innerHTML = renderShadowingLibraryHtml();
    return;
  }
  const video = getActiveShadowingVideo();
  const curLine = video.lines[shadowingState.activeIdx] || video.lines[0];
  const alreadyMounted = !forceRebuild && document.getElementById("shPlayerShell") && shadowingState.mountedVideoId === video.id;
  if (alreadyMounted) {
    syncShadowingPlayerOverlays();
    syncShadowingControlsUi();
    renderShadowingRightPane();
    return;
  }

  host.innerHTML = `
          <div id="shLiveStatus" class="sr-only" aria-live="polite">${escapeHtml(shadowingState.liveAnnouncement)}</div>
          <div id="shHeaderBar" class="sh-topbar">${renderShadowingHeaderHtml(video)}</div>
          <div id="shShortcutsBar" class="sh-shortcuts-drawer ${shadowingState.showShortcuts ? "" : "hidden"}">
            <span><span class="sh-kbd">Space</span> Phát / Tạm dừng</span>
            <span><span class="sh-kbd">←</span> / <span class="sh-kbd">→</span> Câu trước / Câu sau</span>
            <span><span class="sh-kbd">R</span> Nghe lại câu hiện tại</span>
            <span><span class="sh-kbd">P</span> Bật / Tắt Pinyin</span>
            <span><span class="sh-kbd">V</span> Bật / Tắt Bản dịch</span>
          </div>
          <div id="shPlayerShell" class="sh-studio-grid">
            <div class="sh-player-col">
              <div class="sh-card">
                <div class="sh-video-header">
                  <div class="sh-video-title-row">
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                      <h2 class="sh-video-h2 zh">${escapeHtml(video.titleZh)}</h2>
                      <span class="sh-level-badge ${getShLevelClass(video.level)}">${escapeHtml(video.level)}</span>
                    </div>
                    ${getShadowingVideos().length > 1 ? `
                      <div class="sh-video-nav-mini">
                        <button type="button" class="sh-toggle-pill" data-sh-action="prev-video" title="Chuyển sang video trước">⏮ Video trước</button>
                        <button type="button" class="sh-toggle-pill" data-sh-action="next-video" title="Chuyển sang video tiếp theo">Video tiếp ⏭</button>
                      </div>
                    ` : ""}
                  </div>
                  <p class="sh-video-sub">
                    <span>${escapeHtml(video.titleVi)} · ${escapeHtml(video.channel)}</span>
                    <a class="sh-text-link" href="${escapeHtml(video.playlistUrl)}" target="_blank" rel="noopener noreferrer">${String(video.playlistUrl || "").includes("playlist?list=") ? "Playlist gốc ↗" : "Video gốc trên YouTube ↗"}</a>
                  </p>
                </div>
                <div class="sh-video-box">
                  <div id="shYtPlayerMount" class="sh-yt-mount"></div>
                  <div id="shTtsStage" class="sh-tts-stage ${shadowingState.useTtsFallback && !shadowingState.hideVideo ? "" : "hidden"}">
                    <span class="sh-crumb-pill">Giọng đọc máy</span>
                    <div id="shTtsStageZh" class="zh" style="font-size:22px;font-weight:800;line-height:1.45;">${escapeHtml(curLine.hanzi)}</div>
                    <div id="shTtsStagePy" class="sh-caption">${escapeHtml(curLine.pinyin)}</div>
                    <div id="shTtsStageVi" style="font-size:14.5px;font-style:italic;color:var(--ink-700);">${escapeHtml(curLine.vi)}</div>
                  </div>
                  <div id="shStartOverlay" class="sh-start-overlay ${shadowingState.started || shadowingState.hideVideo || shadowingState.useTtsFallback ? "hidden" : ""}">
                    <div class="sh-start-card">
                      <div class="zh" style="font-size:22px;font-weight:800;line-height:1.3;">${escapeHtml(video.titleZh)}</div>
                      <div style="font-size:14px;font-weight:700;color:var(--ink-500-aa);">${video.lines.length} câu chuẩn giáo trình · Tự ngắt cuối câu để nhại theo · ${video.durationLabel}</div>
                      <button type="button" class="sh-start-cta" data-sh-action="start-play">▶ Bắt đầu luyện Shadowing</button>
                    </div>
                  </div>
                  <div id="shVideoCurtain" class="sh-video-curtain ${shadowingState.hideVideo ? "" : "hidden"}">
                    <div style="font-size:32px;" aria-hidden="true">🎧</div>
                    <strong style="font-size:15px;">Đang ẩn video để tập trung luyện nghe</strong>
                    <button type="button" class="sh-transport-btn" data-sh-action="toggle-hide-video">Hiện lại video</button>
                  </div>
                </div>
                <div id="shFallbackBanner" class="sh-fallback-banner ${shadowingState.useTtsFallback ? "" : "hidden"}">
                  <span>Chưa tải được YouTube nên đang dùng giọng đọc máy.</span>
                  <span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    ${location.protocol !== "file:" ? '<button type="button" class="sh-toggle-pill" data-sh-action="retry-yt">Tải lại video YouTube</button>' : ""}
                    <a class="sh-text-link" href="https://www.youtube.com/watch?v=${escapeHtml(video.youtubeId)}" target="_blank" rel="noopener noreferrer">Mở trên YouTube ↗</a>
                  </span>
                </div>
                <div class="sh-seek-row">
                  <input type="range" id="shSeekRange" class="sh-seek-range" min="0" max="${video.durationSec}" step="0.1" value="${shadowingState.currentTime}" aria-label="Thanh tua tiến độ video" />
                  <span id="shTimeClock" class="sh-clock">${formatShClock(shadowingState.currentTime)} / ${video.durationLabel}</span>
                </div>
                <div id="shPauseHint" class="sh-pause-hint hidden" role="status">⏸ Đã tạm dừng cuối câu — Hãy đọc nhại lại thành tiếng, rồi nhấn <strong>Space</strong> hoặc <strong>▶ Phát tiếp</strong>!</div>
                <div class="sh-controls-wrap">
                  <div class="sh-transport-row">
                    <button type="button" class="sh-transport-btn" data-sh-action="prev" title="Câu trước (←)">⏮ Câu trước</button>
                    <button type="button" id="shBtnPlayPause" class="sh-primary-cta" data-sh-action="play-pause" aria-pressed="${shadowingState.playing}">${shadowingState.playing ? "⏸ Tạm dừng" : (shadowingState.started ? "▶ Phát tiếp" : "▶ Bắt đầu")}</button>
                    <button type="button" class="sh-transport-btn" data-sh-action="next" title="Câu sau (→)">⏭ Câu sau</button>
                    <button type="button" class="sh-transport-btn" data-sh-action="replay" title="Nghe lại câu hiện tại (R)">↺ Nghe lại</button>
                    <button type="button" id="shBtnRate" class="sh-transport-btn" data-sh-action="cycle-rate">Tốc độ: ${shadowingState.rate}x</button>
                  </div>
                  <div class="sh-toggles-row" role="group" aria-label="Tùy chọn hiển thị và nhịp đọc">
                    <button type="button" id="shBtnAutoPause" class="sh-toggle-pill" data-sh-action="toggle-autopause" aria-pressed="${shadowingState.autoPause}">${shadowingState.autoPause ? "✓ " : ""}⏸ Tự ngắt cuối câu</button>
                    <button type="button" id="shBtnLoop" class="sh-toggle-pill" data-sh-action="toggle-loop" aria-pressed="${shadowingState.loopLine}">${shadowingState.loopLine ? "✓ " : ""}🔁 Lặp liên tục</button>
                    <button type="button" id="shBtnPinyin" class="sh-toggle-pill" data-sh-action="toggle-pinyin" aria-pressed="${shadowingState.showPinyin}">${shadowingState.showPinyin ? "✓ " : ""}拼 Pinyin</button>
                    <button type="button" id="shBtnVi" class="sh-toggle-pill" data-sh-action="toggle-vi" aria-pressed="${shadowingState.showVi}">${shadowingState.showVi ? "✓ " : ""}文A Bản dịch</button>
                  </div>
                </div>
              </div>
              <div id="shRecorderCard" class="sh-card sh-recorder-card">${renderShadowingRecorderInnerHtml()}</div>
              <details id="shVocabStripCard" class="sh-card sh-accordion">${renderShadowingVocabStripHtml(video)}</details>
            </div>
            <div id="shRightPane" class="sh-card sh-transcript-card">
              ${shadowingState.mode === "dictation" ? renderShadowingDictationHtml(video) : renderShadowingTranscriptHtml(video)}
            </div>
          </div>
        `;
  mountShadowingPlayer(video);
}

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initShadowing() {
  shadowingState = {
    subView: "library", // "library" | "studio"
    levelFilter: "all", // "all" | "HSK 1" | "HSK 2" | "HSK 3"
    lastOpenedVideoId: "",
    videoId: "vid_5f63WpG43u0",
    mountedVideoId: "",
    mode: "shadowing", // "shadowing" | "dictation"
    started: false,
    playing: false,
    currentTime: 0,
    activeIdx: 0,
    autoPause: true,
    loopLine: false,
    hideVideo: false,
    showPinyin: true,
    showVi: true,
    showShortcuts: false,
    rate: 1.0,
    useTtsFallback: location.protocol === "file:",
    ytReady: false,
    ytPlayer: null,
    ytErrorCode: null,
    ytMountSeq: 0,
    pendingPlay: false,
    playbackLineIdx: 0,
    seekTargetSec: 0,
    seekGuardUntil: 0,
    awaitingYtPlay: false,
    playKickCount: 0,
    lastPlayKickAt: 0,
    pollTimer: null,
    autoPausedLineIdx: -1,
    ttsRunId: 0,
    ttsBoundaryTimer: null,
    // Recorder & pronunciation check
    recActive: false,
    recStartedAt: 0,
    recDurationSec: 0,
    recTimerId: null,
    recBlobUrl: "",
    recError: "",
    mediaRecorder: null,
    recStream: null,
    recChunks: [],
    recAudioEl: null,
    speechChecking: false,
    speechTranscript: "",
    speechScore: null,
    speechFeedback: "",
    liveAnnouncement: "",
    // Dictation mode
    dictStarted: false,
    dictIdx: 0,
    dictErrors: 0,
    dictReplays: 0,
    dictInput: "",
    dictErrorMsg: "",
    dictChecked: false,
    dictHintLevel: 0,
    dictResults: {},
    dictFinished: false,
  };
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: Shadowing & Chính tả (chế độ, cấp độ, mở video, lặp câu, các nút [data-sh-action]).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleShadowingClick(e) {
  const shModeBtn = e.target.closest("[data-sh-mode]");
  if (shModeBtn) {
    shPause(false);
    shadowingState.mode = shModeBtn.dataset.shMode === "dictation" ? "dictation" : "shadowing";
    syncShadowingControlsUi();
    renderShadowingRightPane();
    return true;
  }

  const shLevelBtn = e.target.closest("[data-sh-level]");
  if (shLevelBtn) {
    shadowingState.levelFilter = shLevelBtn.dataset.shLevel || "all";
    renderShadowingView(true);
    return true;
  }

  const shOpenVidBtn = e.target.closest("[data-sh-open-video]");
  if (shOpenVidBtn) {
    openShadowingView(shOpenVidBtn.dataset.shOpenVideo);
    return true;
  }

  const shLineLoopBtn = e.target.closest("[data-sh-line-loop]");
  if (shLineLoopBtn) {
    const lIdx = Number(shLineLoopBtn.dataset.shLineLoop);
    shadowingState.loopLine = true;
    syncShadowingControlsUi();
    shJumpToLine(lIdx, true);
    return true;
  }

  const shLineRow = e.target.closest("[data-sh-line]");
  if (shLineRow && !e.target.closest("[data-inspect-char]")) {
    shJumpToLine(Number(shLineRow.dataset.shLine), true);
    return true;
  }

  const shActionBtn = e.target.closest("[data-sh-action]");
  if (shActionBtn) {
    const act = shActionBtn.dataset.shAction;
    if (act === "library") {
      shadowingState.subView = "library";
      renderShadowingView(true);
    } else if (act === "back-studio") {
      shadowingState.subView = "studio";
      renderShadowingView(true);
    } else if (act === "prev-video" || act === "next-video") {
      const list = getShadowingVideos();
      if (list.length > 1) {
        const curIdx = Math.max(0, list.findIndex((v) => v.id === shadowingState.videoId));
        const step = act === "next-video" ? 1 : -1;
        const nextVid = list[(curIdx + step + list.length) % list.length];
        if (nextVid) openShadowingView(nextVid.id);
      }
    } else if (act === "start-play" || act === "play-pause") {
      shTogglePlay();
    } else if (act === "prev") {
      shPrevLine();
    } else if (act === "next") {
      shNextLine();
    } else if (act === "replay") {
      shReplayCurrentLine();
    } else if (act === "toggle-autopause") {
      shadowingState.autoPause = !shadowingState.autoPause;
      syncShadowingControlsUi();
    } else if (act === "toggle-loop") {
      shadowingState.loopLine = !shadowingState.loopLine;
      syncShadowingControlsUi();
    } else if (act === "toggle-hide-video") {
      shadowingState.hideVideo = !shadowingState.hideVideo;
      syncShadowingPlayerOverlays();
      syncShadowingControlsUi();
    } else if (act === "toggle-shortcuts") {
      shadowingState.showShortcuts = !shadowingState.showShortcuts;
      const bar = document.getElementById("shShortcutsBar");
      if (bar) bar.classList.toggle("hidden", !shadowingState.showShortcuts);
      syncShadowingControlsUi();
    } else if (act === "cycle-rate") {
      const rates = [0.75, 1.0, 1.25];
      const nextRate = rates[(rates.indexOf(shadowingState.rate) + 1) % rates.length];
      shadowingState.rate = nextRate;
      if (!shadowingState.useTtsFallback && shadowingState.ytPlayer && typeof shadowingState.ytPlayer.setPlaybackRate === "function") {
        try { shadowingState.ytPlayer.setPlaybackRate(nextRate); } catch (err) {}
      }
      syncShadowingControlsUi();
    } else if (act === "toggle-pinyin") {
      shadowingState.showPinyin = !shadowingState.showPinyin;
      syncShadowingControlsUi();
      renderShadowingRightPane();
    } else if (act === "toggle-vi") {
      shadowingState.showVi = !shadowingState.showVi;
      syncShadowingControlsUi();
      renderShadowingRightPane();
    } else if (act === "retry-yt") {
      if (!(window.YT && typeof window.YT.Player === "function")) _ytApiPromise = null;
      shadowingState.useTtsFallback = false;
      shadowingState.ytErrorCode = null;
      teardownShadowingPlayback(true);
      mountShadowingPlayer(getActiveShadowingVideo());
      syncShadowingPlayerOverlays();
      syncShadowingControlsUi();
    } else if (act === "record-toggle") {
      toggleShadowingRecord();
    } else if (act === "record-clear") {
      clearShadowingRecording();
    } else if (act === "play-self") {
      playShadowingSelfAudio();
    } else if (act === "play-compare") {
      playShadowingCompare();
    } else if (act === "speech-check") {
      runShadowingSpeechCheck();
    } else if (act === "dict-start" || act === "dict-restart") {
      resetShadowingDictation();
      shadowingState.dictStarted = true;
      renderShadowingRightPane();
      shJumpToLine(0, true);
      setTimeout(() => document.getElementById("shDictInput")?.focus(), 40);
    } else if (act === "dict-play") {
      shadowingState.dictReplays += 1;
      renderShadowingRightPane();
      shJumpToLine(shadowingState.dictIdx, true);
    } else if (act === "dict-hint") {
      shadowingState.dictHintLevel = (shadowingState.dictHintLevel + 1) % 3;
      renderShadowingRightPane();
    } else if (act === "dict-check") {
      shCheckDictation();
    } else if (act === "dict-next") {
      shFinishOrNextDictation();
    }
    return true;
  }
  return false;
}
