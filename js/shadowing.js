// Tiếng Trung Dễ Hiểu · js/shadowing.js — Toàn bộ Shadowing & Chính tả (shadowingState, YouTube IFrame API, ghi âm, chấm chính tả, renderShadowingView). Cuối tệp: xử lý click của mảng này (handleShadowingClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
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
  if (state.view !== "shadowing") {
    // Mở từ màn hình khác (vd. gợi ý cuối bài học): dọn âm thanh/animation bài học rồi chuyển màn hình.
    stopDialoguePlayback(true);
    stopFcStrokeAnim();
    state.view = "shadowing";
    closeMobileDrawer();
    syncTopNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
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
        : !document.querySelector("#viewShadowing .tdh-sh-wrap");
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
  const stripKnown = getLearnerKnownVocab();
  const stripNewCount = video.keyVocab.filter((w) => !isShKeyVocabKnown(w, stripKnown)).length;
  return `
          <summary>
            <span>Từ vựng trọng điểm trong video (${video.keyVocab.length} từ${stripNewCount ? ` · ${stripNewCount} từ mới` : " · bạn đã biết hết"})</span>
            <span class="sh-caption" style="display:inline-flex;align-items:center;gap:6px;">Bấm để mở/thu gọn · Lưu ⭐ vào Sổ tay <span class="sh-accordion-arrow" aria-hidden="true">▼</span></span>
          </summary>
          <div class="sh-vocab-strip">
            ${video.keyVocab.map((w) => {
        const isSaved = state.savedWords.some((sw) => sw.hanzi === w.hanzi);
        const payload = escapeHtml(JSON.stringify({ hanzi: w.hanzi, pinyin: w.pinyin, vi: w.vi }));
        const chipKnown = isShKeyVocabKnown(w, stripKnown);
        return `
                <div class="sh-vocab-chip">
                  <span class="tdh-sh-new-tag ${chipKnown ? "known" : "new"}">${chipKnown ? "Đã biết" : "Mới"}</span>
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
  const cov = getVideoCoverage(video);
  const hl = shadowingState.highlightUnknown;
  return `
          <div class="tdh-sh-cov-bar tdh-sh-cov-${cov.tier}" id="shCovSummary">
            <span class="tdh-sh-cov-text"><b>Bạn đã biết ${cov.pct}% từ trong video này</b> · ${cov.newUnique} từ/chữ mới chưa học</span>
            <button type="button" class="sh-toggle-pill" data-sh-action="toggle-highlight-new" aria-pressed="${hl}">${hl ? "✓ " : ""}Tô nổi từ mới</button>
          </div>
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
                  <div class="sh-line-zh zh">${renderShadowingLineHanzi(ln, video, idx)}</div>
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

const SH_TOPICS = [
  { key: "life", seal: "家", sealBg: "#bb3a30", sealInk: "#fcf3ea", name: "Gia đình & Đời sống", shortName: "Gia đình", desc: "Hội thoại tại nhà, tình cảm gia đình, sinh hoạt cuối tuần" },
  { key: "safety", seal: "安", sealBg: "#c96f2d", sealInk: "#fcf3ea", name: "An toàn & Sơ cứu", shortName: "An toàn", desc: "Xử lý sự cố bất ngờ, sơ cứu cơ bản, kỹ năng thoát hiểm" },
  { key: "shop", seal: "食", sealBg: "#a9722a", sealInk: "#fcf3ea", name: "Mua sắm & Ẩm thực", shortName: "Mua sắm", desc: "Đi siêu thị, đi chợ, gọi món nhà hàng, nấu ăn & đặt hàng" },
  { key: "health", seal: "康", sealBg: "#3e7355", sealInk: "#fcf3ea", name: "Sức khỏe & Thói quen", shortName: "Sức khỏe", desc: "Ăn uống, giấc ngủ, vệ sinh cá nhân và khám bệnh" },
  { key: "travel", seal: "旅", sealBg: "#2e5d8f", sealInk: "#fcf3ea", name: "Du lịch, Đi lại & Thời tiết", shortName: "Du lịch", desc: "Đặt vé máy bay, khách sạn, đi lại và thời tiết bốn mùa" },
  { key: "story", seal: "读", sealBg: "#5e4b8b", sealInk: "#fcf3ea", name: "Học tập, Nghề nghiệp & Truyện kể", shortName: "Học tập", desc: "Trường học, định hướng việc làm, truyện ngụ ngôn & cảm hứng" },
];

const SH_FALLBACK_SEAL_COLORS = ["#6b5b4d", "#4b6b5c", "#7c4d3a", "#3d5a80", "#6e4e7a"];

const SH_LEVEL_ORDER = { "HSK 1": 1, "HSK 2": 2, "HSK 3": 3, "HSK 4": 4 };

const SH_LEVEL_META = {
  "HSK 1": { title: "HSK 1 · Nhập môn", desc: "Hội thoại sinh hoạt & kỹ năng an toàn hằng ngày, câu ngắn dễ bắt nhịp (~1:30–4:40)." },
  "HSK 2": { title: "HSK 2 · Sơ trung", desc: "Tình huống đời sống thực tế: du lịch, đặt phòng, gọi món, sức khỏe và giao tiếp hằng ngày." },
  "HSK 3": { title: "HSK 3 · Trung cấp", desc: "Hội thoại dài & truyện đọc chậm giàu biểu cảm, giúp luyện sức bền nghe hiểu (đến 87 câu)." },
  "HSK 4": { title: "HSK 4 · Trung cao cấp", desc: "Podcast & truyện kể đời sống tự nhiên (việc làm, mua sắm, cuối tuần, thời tiết)." },
};

function getShLevelClass(lvl) {
  if (lvl === "HSK 1") return "lvl-hsk1";
  if (lvl === "HSK 2") return "lvl-hsk2";
  if (lvl === "HSK 3") return "lvl-hsk3";
  if (lvl === "HSK 4") return "lvl-hsk4";
  return "lvl-hsk1";
}

function getShVideoTopicKey(v) {
  const raw = v && typeof v.topic === "string" ? v.topic.trim() : "";
  return raw || "other";
}

function getShTopics(videos) {
  const base = (Array.isArray(window.SHADOWING_TOPICS) && window.SHADOWING_TOPICS.length)
    ? window.SHADOWING_TOPICS
    : SH_TOPICS;
  const list = [];
  const seen = new Set();
  base.forEach((t, idx) => {
    if (!t || !t.key || seen.has(t.key)) return;
    seen.add(t.key);
    const name = String(t.name || t.key);
    list.push({
      key: String(t.key),
      seal: String(t.seal || "题"),
      sealBg: String(t.sealBg || SH_FALLBACK_SEAL_COLORS[idx % SH_FALLBACK_SEAL_COLORS.length]),
      sealInk: String(t.sealInk || "#fcf3ea"),
      name,
      shortName: String(t.shortName || name),
      desc: String(t.desc || "Các video luyện nghe & nhại lại theo chủ đề."),
    });
  });

  const vids = Array.isArray(videos) ? videos : getShadowingVideos();
  let extraIdx = 0;
  vids.forEach((v) => {
    const key = getShVideoTopicKey(v);
    if (seen.has(key)) return;
    seen.add(key);
    const name = String((v && v.topicName) || (key === "other" ? "Chủ đề khác" : key));
    const rawSeal = (v && typeof v.topicSeal === "string") ? Array.from(v.topicSeal.trim())[0] : "";
    list.push({
      key,
      seal: rawSeal || (key === "other" ? "杂" : "题"),
      sealBg: SH_FALLBACK_SEAL_COLORS[extraIdx++ % SH_FALLBACK_SEAL_COLORS.length],
      sealInk: "#fcf3ea",
      name,
      shortName: String((v && v.topicShortName) || name),
      desc: String((v && v.topicDesc) || "Các video luyện nghe & nhại lại theo chủ đề."),
    });
  });
  return list;
}

function getShTopicMeta(topicKey, videos) {
  return getShTopics(videos).find((t) => t.key === topicKey) || null;
}

function normalizeShSearchText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

function getShSearchPool(allVideos) {
  const q = normalizeShSearchText(shadowingState && shadowingState.searchQuery);
  if (!q) return allVideos;
  const topics = getShTopics(allVideos);
  const topicMap = new Map(topics.map((t) => [t.key, t]));
  return allVideos.filter((v) => {
    const tp = topicMap.get(getShVideoTopicKey(v));
    const hay = normalizeShSearchText([
      v.titleZh,
      v.titleVi,
      v.titlePinyin,
      v.summary,
      v.channel,
      v.level,
      Array.isArray(v.tags) ? v.tags.join(" ") : "",
      tp ? tp.name : "",
    ].join(" "));
    return hay.includes(q);
  });
}

function getFilteredShadowingVideos() {
  const pool = getShSearchPool(getShadowingVideos());
  const lvl = shadowingState ? shadowingState.levelFilter : "all";
  const tp = shadowingState ? shadowingState.topicFilter : "all";
  return pool
    .filter((v) => (lvl === "all" || v.level === lvl) && (tp === "all" || getShVideoTopicKey(v) === tp))
    .slice()
    .sort((a, b) => (SH_LEVEL_ORDER[a.level] || 9) - (SH_LEVEL_ORDER[b.level] || 9));
}

function pickShPreviewVideos(list, maxCount, spreadBy = "level") {
  if (list.length <= maxCount) return list;
  const buckets = new Map();
  list.forEach((v) => {
    const k = spreadBy === "topic" ? getShVideoTopicKey(v) : (v.level || "");
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(v);
  });
  const out = [];
  for (const arr of buckets.values()) {
    if (out.length < maxCount && arr.length) out.push(arr[0]);
  }
  for (const v of list) {
    if (out.length < maxCount && !out.includes(v)) out.push(v);
  }
  return out.sort((a, b) => (SH_LEVEL_ORDER[a.level] || 9) - (SH_LEVEL_ORDER[b.level] || 9));
}

function renderShadowingCardHtml(v, showTopicBadge = false, topicMap = null) {
  const progMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
  const prog = progMap[v.id] || {};
  const hasScore = typeof prog.bestScorePct === "number";
  const lvlCls = getShLevelClass(v.level);
  const tpKey = getShVideoTopicKey(v);
  const tp = showTopicBadge ? (topicMap ? topicMap.get(tpKey) : getShTopicMeta(tpKey)) : null;
  const cov = getVideoCoverage(v);
  return `
          <button type="button" class="tdh-sh-card-v2" data-sh-open-video="${escapeHtml(v.id)}">
            <span class="tdh-sh-card-top">
              <span class="tdh-sh-card-badges">
                <span class="tdh-sh-lvl ${lvlCls}">${escapeHtml(v.level)}</span>
                ${tp ? `<span class="tdh-sh-tbadge">${tp.seal} ${escapeHtml(tp.shortName)}</span>` : ""}
              </span>
              <span class="tdh-sh-meta">${escapeHtml(v.durationLabel)} · ${v.lines.length} câu</span>
            </span>
            <span class="tdh-sh-zh-v2 zh">${escapeHtml(v.titleZh)}</span>
            <span class="tdh-sh-vi-v2">${escapeHtml(v.titleVi)}</span>
            <span class="tdh-sh-sum">${escapeHtml(v.summary || "")}</span>
            <span class="tdh-sh-cov tdh-sh-cov-${cov.tier}" title="Bạn đã biết ${cov.pct}% từ trong video này · ${cov.newUnique} từ mới">Bạn đã biết ${cov.pct}% từ</span>
            <span class="tdh-sh-foot">
              <span class="tdh-sh-stat ${hasScore ? "done" : ""}">${hasScore ? `✓ Chính tả ${prog.bestScorePct}%` : "Chưa luyện"}</span>
              <span class="tdh-sh-chan">${escapeHtml(v.channel || "")}</span>
            </span>
          </button>
        `;
}

function renderShadowingLibraryBodyHtml(allVideos, filtered) {
  const progMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
  const activeLevel = shadowingState.levelFilter || "all";
  const activeTopic = shadowingState.topicFilter || "all";
  const groupBy = shadowingState.groupBy === "level" ? "level" : "topic";
  const hasSearch = Boolean(String(shadowingState.searchQuery || "").trim());
  const isOverview = activeLevel === "all" && activeTopic === "all" && !hasSearch;
  const topics = getShTopics(allVideos);
  const topicMap = new Map(topics.map((t) => [t.key, t]));

  const levelBannerHtml = (groupBy === "topic" && activeLevel !== "all" && SH_LEVEL_META[activeLevel]) ? `
          <div class="tdh-sh-lvl-banner">
            <div class="tdh-sh-lvl-banner-l">
              <span class="tdh-sh-lvl ${getShLevelClass(activeLevel)}">${escapeHtml(activeLevel)}</span>
              <span>${escapeHtml(SH_LEVEL_META[activeLevel].desc)}</span>
            </div>
            <span class="tdh-sh-meta">${filtered.length} video phù hợp</span>
          </div>
        ` : "";

  if (!filtered.length) {
    return `${levelBannerHtml}
          <div class="tdh-sh-empty" role="status">
            <strong>Không tìm thấy video phù hợp</strong>
            <p>Thử đổi cấp độ, chọn chủ đề khác hoặc xóa từ khóa tìm kiếm hiện tại.</p>
            <button type="button" class="tdh-sh-more-btn" data-sh-reset-filters="1">Đặt lại bộ lọc</button>
          </div>
        `;
  }

  let shelvesHtml = "";
  if (groupBy === "topic") {
    const visibleTopics = topics.filter((t) => activeTopic === "all" || t.key === activeTopic);
    shelvesHtml = visibleTopics.map((t) => {
      const items = filtered.filter((v) => getShVideoTopicKey(v) === t.key);
      if (!items.length) return "";
      const isPreview = isOverview && items.length > 3;
      const shown = isPreview ? pickShPreviewVideos(items, 3, "level") : items;
      const doneT = items.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;
      const pct = Math.round((doneT / items.length) * 100);
      return `
              <section class="tdh-sh-shelf">
                <div class="tdh-sh-shelf-head">
                  <div class="tdh-sh-shelf-id">
                    <span class="tdh-sh-seal-box" style="background:${t.sealBg};color:${t.sealInk};">${t.seal}</span>
                    <div>
                      <h2 class="tdh-sh-shelf-title">${escapeHtml(t.name)}</h2>
                      <p class="tdh-sh-shelf-desc">${escapeHtml(t.desc)}</p>
                    </div>
                  </div>
                  <div class="tdh-sh-shelf-right">
                    <div class="tdh-sh-prog-box">
                      <span>Đã luyện ${doneT}/${items.length} video</span>
                      <span class="tdh-sh-prog-track"><span class="tdh-sh-prog-fill" style="width:${pct}%;"></span></span>
                    </div>
                    ${isPreview
          ? `<button type="button" class="tdh-sh-more-btn" data-sh-expand-topic="${escapeHtml(t.key)}">Xem tất cả ${items.length} video →</button>`
          : (activeTopic === t.key ? `<button type="button" class="tdh-sh-more-btn" data-sh-topic="all">← Tất cả chủ đề</button>` : "")}
                  </div>
                </div>
                <div class="tdh-sh-cards3">
                  ${shown.map((v) => renderShadowingCardHtml(v, false, topicMap)).join("")}
                </div>
              </section>
            `;
    }).join("");
  } else {
    const lvls = ["HSK 1", "HSK 2", "HSK 3", "HSK 4"].filter((lv) => activeLevel === "all" || lv === activeLevel);
    shelvesHtml = lvls.map((lv) => {
      const items = filtered.filter((v) => v.level === lv);
      if (!items.length) return "";
      const meta = SH_LEVEL_META[lv] || { title: lv, desc: "" };
      const isPreview = isOverview && items.length > 6;
      const shown = isPreview ? pickShPreviewVideos(items, 6, "topic") : items;
      const doneL = items.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;
      const pct = Math.round((doneL / items.length) * 100);
      return `
              <section class="tdh-sh-shelf">
                <div class="tdh-sh-shelf-head">
                  <div class="tdh-sh-shelf-id">
                    <span class="tdh-sh-seal-box tdh-sh-lvl-seal ${getShLevelClass(lv)}">${escapeHtml(lv.replace("HSK ", ""))}</span>
                    <div>
                      <h2 class="tdh-sh-shelf-title">${escapeHtml(meta.title)}</h2>
                      <p class="tdh-sh-shelf-desc">${escapeHtml(meta.desc)}</p>
                    </div>
                  </div>
                  <div class="tdh-sh-shelf-right">
                    <div class="tdh-sh-prog-box">
                      <span>Đã luyện ${doneL}/${items.length} video</span>
                      <span class="tdh-sh-prog-track"><span class="tdh-sh-prog-fill" style="width:${pct}%;"></span></span>
                    </div>
                    ${isPreview
          ? `<button type="button" class="tdh-sh-more-btn" data-sh-expand-level="${escapeHtml(lv)}">Xem tất cả ${items.length} video →</button>`
          : (activeLevel === lv ? `<button type="button" class="tdh-sh-more-btn" data-sh-level="all">← Tất cả cấp độ</button>` : "")}
                  </div>
                </div>
                <div class="tdh-sh-cards3">
                  ${shown.map((v) => renderShadowingCardHtml(v, true, topicMap)).join("")}
                </div>
              </section>
            `;
    }).join("");
  }

  return `${levelBannerHtml}<div class="tdh-sh-shelves">${shelvesHtml}</div>`;
}

function getShFilterCounts(allVideos) {
  const topics = getShTopics(allVideos);
  const searchPool = getShSearchPool(allVideos);
  const lvl = shadowingState.levelFilter || "all";
  const tp = shadowingState.topicFilter || "all";
  const byTopicPool = tp === "all" ? searchPool : searchPool.filter((v) => getShVideoTopicKey(v) === tp);
  const byLevelPool = lvl === "all" ? searchPool : searchPool.filter((v) => v.level === lvl);
  const lvlCounts = {
    all: byTopicPool.length,
    "HSK 1": byTopicPool.filter((v) => v.level === "HSK 1").length,
    "HSK 2": byTopicPool.filter((v) => v.level === "HSK 2").length,
    "HSK 3": byTopicPool.filter((v) => v.level === "HSK 3").length,
    "HSK 4": byTopicPool.filter((v) => v.level === "HSK 4").length,
  };
  const topicCounts = { all: byLevelPool.length };
  topics.forEach((t) => {
    topicCounts[t.key] = byLevelPool.filter((v) => getShVideoTopicKey(v) === t.key).length;
  });
  return { lvlCounts, topicCounts, topics };
}

function handleShadowingSearchInput(val) {
  shadowingState.searchQuery = String(val || "");
  const allVideos = getShadowingVideos();
  const filtered = getFilteredShadowingVideos();
  const { lvlCounts, topicCounts } = getShFilterCounts(allVideos);

  const clr = document.getElementById("shSearchClear");
  if (clr) clr.classList.toggle("hidden", !shadowingState.searchQuery.trim());

  document.querySelectorAll("#viewShadowing [data-sh-level]").forEach((btn) => {
    const k = btn.dataset.shLevel;
    const cnt = lvlCounts[k] ?? 0;
    const cntEl = btn.querySelector("[data-sh-lvl-cnt]");
    if (cntEl) cntEl.textContent = String(cnt);
    btn.classList.toggle("muted", k !== "all" && cnt === 0);
  });
  document.querySelectorAll("#viewShadowing [data-sh-topic]").forEach((btn) => {
    const k = btn.dataset.shTopic;
    const cnt = topicCounts[k] ?? 0;
    const cntEl = btn.querySelector("[data-sh-topic-cnt]");
    if (cntEl) cntEl.textContent = String(cnt);
    btn.classList.toggle("muted", k !== "all" && cnt === 0);
  });

  const host = document.getElementById("shLibraryResultsHost");
  if (host) host.innerHTML = renderShadowingLibraryBodyHtml(allVideos, filtered);
}

function renderShadowingLibraryHtml() {
  const allVideos = getShadowingVideos();
  const validLvls = new Set(["all", "HSK 1", "HSK 2", "HSK 3", "HSK 4"]);
  const activeLevel = validLvls.has(shadowingState.levelFilter) ? shadowingState.levelFilter : "all";
  shadowingState.levelFilter = activeLevel;
  const activeTopic = (shadowingState.topicFilter === "all" || getShTopicMeta(shadowingState.topicFilter, allVideos))
    ? shadowingState.topicFilter
    : "all";
  shadowingState.topicFilter = activeTopic;
  const groupBy = shadowingState.groupBy === "level" ? "level" : "topic";
  const q = String(shadowingState.searchQuery || "");

  const { lvlCounts, topicCounts, topics } = getShFilterCounts(allVideos);
  const filtered = getFilteredShadowingVideos();
  const progMap = (state.shadowingProgress && typeof state.shadowingProgress === "object") ? state.shadowingProgress : {};
  const doneAll = allVideos.filter((v) => progMap[v.id] && typeof progMap[v.id].bestScorePct === "number").length;

  const resumeVid = (shadowingState.lastOpenedVideoId && allVideos.find((v) => v.id === shadowingState.lastOpenedVideoId))
    || filtered[0]
    || allVideos[0];
  const resumeLabel = shadowingState.lastOpenedVideoId && resumeVid ? "Xem tiếp video gần nhất" : "Bắt đầu video đầu tiên";

  const lvlDefs = [
    { key: "all", label: "Tất cả", dot: "" },
    { key: "HSK 1", label: "HSK 1", dot: "h1" },
    { key: "HSK 2", label: "HSK 2", dot: "h2" },
    { key: "HSK 3", label: "HSK 3", dot: "h3" },
    { key: "HSK 4", label: "HSK 4", dot: "h4" },
  ];

  return `
          <div class="tdh-sh-wrap">
            <div class="tdh-pagehead">
              <div>
                <h1 class="tdh-h2"><span class="tdh-seal ink">听</span>Shadowing</h1>
                <p class="tdh-sh-substat"><b>${allVideos.length} video HSK 1 đến 4</b> · Chia theo ${topics.length} chủ đề &amp; 4 cấp độ · Đã luyện <b>${doneAll}/${allVideos.length}</b>.</p>
              </div>
              ${resumeVid ? `<button type="button" class="tdh-cta" data-sh-open-video="${escapeHtml(resumeVid.id)}">${escapeHtml(resumeLabel)}</button>` : ""}
            </div>

            <div class="tdh-sh-panel">
              <div class="tdh-sh-row1">
                <div class="tdh-sh-lvl-tabs" role="tablist" aria-label="Lọc video theo cấp độ HSK">
                  ${lvlDefs.map((d) => {
          const cnt = lvlCounts[d.key] ?? 0;
          const isMuted = d.key !== "all" && cnt === 0;
          return `<button type="button" role="tab" class="tdh-sh-pill ${activeLevel === d.key ? "active" : ""} ${isMuted ? "muted" : ""}" data-sh-level="${escapeHtml(d.key)}" aria-selected="${activeLevel === d.key ? "true" : "false"}">${d.dot ? `<span class="tdh-sh-dot ${d.dot}" aria-hidden="true"></span>` : ""}<span>${escapeHtml(d.label)}</span><span class="cnt" data-sh-lvl-cnt="${escapeHtml(d.key)}">${cnt}</span></button>`;
        }).join("")}
                </div>
                <div class="tdh-sh-tools">
                  <div class="tdh-sh-seg" role="group" aria-label="Cách xếp nhóm video">
                    <span class="tdh-sh-seg-lbl">Xếp theo</span>
                    <button type="button" data-sh-group="topic" class="${groupBy === "topic" ? "active" : ""}" aria-pressed="${groupBy === "topic" ? "true" : "false"}">Chủ đề</button>
                    <button type="button" data-sh-group="level" class="${groupBy === "level" ? "active" : ""}" aria-pressed="${groupBy === "level" ? "true" : "false"}">Cấp độ</button>
                  </div>
                  <div class="tdh-sh-search">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.5-3.5"/></svg>
                    <input type="text" id="shSearchInput" value="${escapeHtml(q)}" placeholder="Tìm tên bài, từ khóa..." aria-label="Tìm video shadowing" />
                    <button type="button" id="shSearchClear" class="tdh-sh-search-clear ${q.trim() ? "" : "hidden"}" data-sh-clear-search="1" aria-label="Xóa từ khóa tìm kiếm">✕</button>
                  </div>
                </div>
              </div>

              <div class="tdh-sh-row2" role="tablist" aria-label="Lọc video theo chủ đề">
                <button type="button" role="tab" class="tdh-sh-topic-chip plain ${activeTopic === "all" ? "active" : ""}" data-sh-topic="all" aria-selected="${activeTopic === "all" ? "true" : "false"}">
                  <span>Tất cả chủ đề</span>
                  <span class="cnt" data-sh-topic-cnt="all">${topicCounts.all}</span>
                </button>
                ${topics.map((t) => {
          const cnt = topicCounts[t.key] ?? 0;
          return `<button type="button" role="tab" class="tdh-sh-topic-chip ${activeTopic === t.key ? "active" : ""} ${cnt === 0 ? "muted" : ""}" data-sh-topic="${escapeHtml(t.key)}" aria-selected="${activeTopic === t.key ? "true" : "false"}"><span class="tdh-sh-chip-seal" style="background:${t.sealBg};color:${t.sealInk};" aria-hidden="true">${t.seal}</span><span>${escapeHtml(t.name)}</span><span class="cnt" data-sh-topic-cnt="${escapeHtml(t.key)}">${cnt}</span></button>`;
        }).join("")}
              </div>
            </div>

            <div id="shLibraryResultsHost">${renderShadowingLibraryBodyHtml(allVideos, filtered)}</div>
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
  const studioTopic = getShTopicMeta(getShVideoTopicKey(video), videos);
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
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <h2 class="sh-video-h2 zh">${escapeHtml(video.titleZh)}</h2>
                      <span class="tdh-sh-lvl ${getShLevelClass(video.level)}">${escapeHtml(video.level)}</span>
                      ${studioTopic ? `<span class="tdh-sh-tbadge">${studioTopic.seal} ${escapeHtml(studioTopic.name)}</span>` : ""}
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

/* ============================================================
   Phiếu 010: "% Từ bạn đã biết" & gợi ý video cuối bài
   (CHỈ ĐỌC state; không ghi/không thêm khóa vào state)
============================================================ */
const SH_HAN_ONLY_RE = /^[一-鿿]+$/;
const SH_BOOK_LEVEL = { hsk1: 1, hsk2: 2, hsk3: 3, hsk4a: 4, hsk4b: 4 };
let _shKnownCache = null;
let _shTokCache = {};
let _shCovCache = {};
let _shCovSig = "";
let _shBaseDict = null;

function shSplitHanWords(raw) {
  return String(raw || "").split(/[\/／,，;；\s]+/).filter((x) => SH_HAN_ONLY_RE.test(x));
}

function getLearnerKnownVocab() {
  const completed = (state.completed && typeof state.completed === "object") ? state.completed : {};
  const doneKeys = Object.keys(completed).filter((k) => completed[k]).sort();
  const masteredKeys = Object.keys(state.masteredWords || {}).filter((k) => state.masteredWords[k]).sort();
  const savedList = (state.savedWords || []).map((w) => w && w.hanzi).filter(Boolean);
  const customList = (state.customWords || []).map((w) => w && w.hanzi).filter(Boolean);
  const fam = window.HANZI_FAMILY_INDEX;
  const famReady = Boolean(fam && Array.isArray(fam.w));
  const sig = [doneKeys.join(","), masteredKeys.join(","), savedList.join(","), customList.join(","), famReady ? 1 : 0].join("|");
  if (_shKnownCache && _shKnownCache.sig === sig) return _shKnownCache;
  const words = new Set();
  const addWord = (raw) => { shSplitHanWords(raw).forEach((w) => words.add(w)); };
  if (famReady) {
    const doneSet = new Set(doneKeys);
    fam.w.forEach((it) => {
      if (doneSet.has(lessonKey(fam.b[it[3]], it[4]))) {
        addWord(it[0]);
        if (it[5]) addWord(it[5]);
      }
    });
  } else {
    doneKeys.forEach((k) => {
      const m = /^(.+)-(\d+)$/.exec(k);
      const b = m && curriculum[m[1]];
      const l = b && Array.isArray(b.lessons) ? b.lessons.find((x) => Number(x.lesson) === Number(m[2])) : null;
      if (l && Array.isArray(l.vocab)) l.vocab.forEach((v) => addWord(v.hanzi));
    });
  }
  masteredKeys.forEach(addWord);
  savedList.forEach(addWord);
  customList.forEach(addWord);
  const chars = new Set();
  words.forEach((w) => Array.from(w).forEach((c) => chars.add(c)));
  _shKnownCache = { words, chars, hasAny: words.size > 0, sig };
  return _shKnownCache;
}

function isShKeyVocabKnown(w, known) {
  const parts = shSplitHanWords(w && w.hanzi);
  if (!parts.length) return true;
  return parts.every((p) => known.words.has(p));
}

function getShBaseDict() {
  if (_shBaseDict) return _shBaseDict;
  const fam = window.HANZI_FAMILY_INDEX;
  const set = new Set();
  if (fam && Array.isArray(fam.w)) {
    fam.w.forEach((it) => {
      shSplitHanWords(it[0]).forEach((w) => { if (w.length >= 2) set.add(w); });
      if (it[5]) shSplitHanWords(it[5]).forEach((w) => { if (w.length >= 2) set.add(w); });
    });
    _shBaseDict = set;
  }
  return set;
}

// Tách từ (khớp dài nhất, tối đa 5 chữ) 1 lần cho mỗi video: mảng theo câu, mỗi token { t, s, e } (s/e = thứ tự chữ Hán trong câu).
function getShVideoTokens(video) {
  if (_shTokCache[video.id]) return _shTokCache[video.id];
  const base = getShBaseDict();
  const kv = new Set();
  (video.keyVocab || []).forEach((w) => shSplitHanWords(w.hanzi).forEach((x) => { if (x.length >= 2) kv.add(x); }));
  const hasWord = (x) => base.has(x) || kv.has(x);
  const out = video.lines.map((ln) => {
    const toks = [];
    let hi = 0;
    String(ln.hanzi || "").split(/([^一-鿿]+)/).forEach((run) => {
      if (!run || !SH_HAN_ONLY_RE.test(run)) return;
      const arr = Array.from(run);
      let i = 0;
      while (i < arr.length) {
        let took = 1;
        for (let len = Math.min(5, arr.length - i); len >= 2; len--) {
          if (hasWord(arr.slice(i, i + len).join(""))) { took = len; break; }
        }
        toks.push({ t: arr.slice(i, i + took).join(""), s: hi + i, e: hi + i + took - 1 });
        i += took;
      }
      hi += arr.length;
    });
    return toks;
  });
  if (_shBaseDict) _shTokCache[video.id] = out;
  return out;
}

function isShTokenKnown(tok, known) {
  return known.words.has(tok) || (Array.from(tok).length === 1 && known.chars.has(tok));
}

function getVideoCoverage(video) {
  const known = getLearnerKnownVocab();
  if (_shCovSig !== known.sig) { _shCovSig = known.sig; _shCovCache = {}; }
  if (_shCovCache[video.id]) return _shCovCache[video.id];
  let total = 0, knownCount = 0;
  const unknownSet = new Set();
  getShVideoTokens(video).forEach((toks) => toks.forEach((tk) => {
    total++;
    if (isShTokenKnown(tk.t, known)) knownCount++;
    else unknownSet.add(tk.t);
  }));
  const pct = total ? Math.round((knownCount / total) * 100) : 0;
  const res = {
    pct, total, known: knownCount, newUnique: unknownSet.size,
    keyNewCount: (video.keyVocab || []).filter((w) => !isShKeyVocabKnown(w, known)).length,
    tier: pct >= 75 ? "high" : (pct >= 45 ? "mid" : "low"),
  };
  if (_shBaseDict) _shCovCache[video.id] = res;
  return res;
}

// Dòng phụ đề: vẫn dùng renderColoredHanzi (giữ màu thanh điệu + data-inspect-char), chỉ thêm class cho chữ thuộc từ chưa học.
function renderShadowingLineHanzi(line, video, lineIdx) {
  const base = renderColoredHanzi(line.hanzi, line.pinyin);
  if (!shadowingState.highlightUnknown || shadowingState.mode === "dictation") return base;
  const toks = getShVideoTokens(video)[lineIdx];
  if (!toks || !toks.length) return base;
  const known = getLearnerKnownVocab();
  const mark = {};
  toks.forEach((tk) => {
    if (isShTokenKnown(tk.t, known)) return;
    for (let p = tk.s; p <= tk.e; p++) {
      mark[p] = "tdh-sh-new-ch" + (tk.e > tk.s ? (p === tk.s ? " tdh-sh-new-start" : (p === tk.e ? " tdh-sh-new-end" : " tdh-sh-new-mid")) : "");
    }
  });
  let n = 0;
  return base.replace(/<span class="(hz-char-link[^"]*)" data-inspect-char="([^"]*)" title="([^"]*)"/g, (m, cls, ch, title) => {
    const extra = mark[n++];
    if (!extra) return m;
    return `<span class="${cls} ${extra}" data-inspect-char="${ch}" title="${title} · Từ mới chưa học"`;
  });
}

// Cập nhật % đã biết, tô nổi & nhãn Mới/Đã biết mà không dựng lại iframe YouTube.
function refreshShadowingCoverageUi() {
  if (state.view !== "shadowing" || shadowingState.subView !== "studio") return;
  const video = getActiveShadowingVideo();
  if (!video) return;
  const vStrip = document.getElementById("shVocabStripCard");
  if (vStrip) vStrip.innerHTML = renderShadowingVocabStripHtml(video);
  if (shadowingState.mode !== "dictation") {
    const top = document.getElementById("shTranscriptList")?.scrollTop || 0;
    renderShadowingRightPane();
    const list2 = document.getElementById("shTranscriptList");
    if (list2) list2.scrollTop = top;
  }
}

function getRecommendedShadowingForLesson(bookId, lessonNum, limit) {
  const videos = getShadowingVideos();
  if (!videos.length) return [];
  const fam = window.HANZI_FAMILY_INDEX;
  let words = [];
  if (fam && Array.isArray(fam.w)) {
    fam.w.forEach((it) => { if (fam.b[it[3]] === bookId && Number(it[4]) === Number(lessonNum)) words.push(...shSplitHanWords(it[0])); });
  }
  if (!words.length && state.bookId === bookId) {
    const l = getCurrentLesson();
    if (l && Array.isArray(l.vocab)) l.vocab.forEach((v) => words.push(...shSplitHanWords(v.hanzi)));
  }
  words = Array.from(new Set(words));
  const lessonLevel = SH_BOOK_LEVEL[bookId] || 1;
  const lessonChars = new Set();
  words.forEach((w) => Array.from(w).forEach((c) => lessonChars.add(c)));
  const scored = videos.map((v) => {
    const kvText = (v.keyVocab || []).map((k) => k.hanzi).join("|");
    const text = v.lines.map((ln) => ln.hanzi).join("|") + "|" + kvText;
    const matched = [];
    let score = 0;
    words.forEach((w) => {
      if (!text.includes(w)) return;
      if (w.length >= 2) { score += 3 + (kvText.includes(w) ? 1 : 0); matched.push(w); }
      else score += 0.3;
    });
    const textChars = new Set(Array.from(text));
    let charHits = 0;
    lessonChars.forEach((c) => { if (textChars.has(c)) charHits++; });
    score += charHits * 0.2;
    const diff = (SH_LEVEL_ORDER[v.level] || lessonLevel) - lessonLevel;
    if (diff === 0) score += 4;
    else if (Math.abs(diff) === 1) score += 1;
    else if (diff > 1) score -= 5 * (diff - 1);
    else score -= (Math.abs(diff) - 1);
    let hints = matched;
    if (!hints.length) hints = words.filter((w) => Array.from(w).some((c) => textChars.has(c)));
    return { video: v, score, matched: hints.slice(0, 4) };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit || 2);
}

function renderLessonShadowingRecsHtml(bookId, lessonNum) {
  const recs = getRecommendedShadowingForLesson(bookId, lessonNum, 2);
  if (!recs.length) return "";
  return `
          <div class="tdh-lesson-sh">
            <div class="tdh-lesson-sh-head"><b>Luyện nghe thêm với video Shadowing</b><span>Video có từ vựng của bài này. Bấm để mở thẳng phòng luyện.</span></div>
            <div class="tdh-lesson-sh-list">
              ${recs.map((r) => {
    const v = r.video;
    const cov = getVideoCoverage(v);
    return `
              <button type="button" class="tdh-lesson-sh-card" data-sh-open-video="${escapeHtml(v.id)}">
                <span class="tdh-sh-card-top">
                  <span class="tdh-sh-lvl ${getShLevelClass(v.level)}">${escapeHtml(v.level)}</span>
                  <span class="tdh-sh-meta">${escapeHtml(v.durationLabel)} · ${v.lines.length} câu</span>
                </span>
                <span class="tdh-sh-zh-v2 zh">${escapeHtml(v.titleZh)}</span>
                <span class="tdh-sh-vi-v2">${escapeHtml(v.titleVi)}</span>
                <span class="tdh-sh-cov tdh-sh-cov-${cov.tier}">Bạn đã biết ${cov.pct}% từ</span>
                ${r.matched.length ? `<span class="tdh-lesson-sh-match">Khớp: <span class="zh">${r.matched.map(escapeHtml).join(", ")}</span></span>` : ""}
              </button>`;
  }).join("")}
            </div>
          </div>`;
}

function hydrateLessonShadowingRecs(bookId, lessonNum) {
  if (!document.getElementById("tdhLessonShadowingHost")) return;
  const paint = () => {
    const h = document.getElementById("tdhLessonShadowingHost");
    if (!h || state.view !== "lesson" || state.bookId !== bookId || Number(state.lessonNum) !== Number(lessonNum)) return;
    h.innerHTML = renderLessonShadowingRecsHtml(bookId, lessonNum);
  };
  if (getShadowingVideos().length) { paint(); return; }
  ensureShadowingData().then(paint).catch(() => {
    const h = document.getElementById("tdhLessonShadowingHost");
    if (h) h.innerHTML = "";
  });
}

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initShadowing() {
  shadowingState = {
    subView: "library", // "library" | "studio"
    levelFilter: "all", // "all" | "HSK 1" | "HSK 2" | "HSK 3" | "HSK 4"
    topicFilter: "all", // "all" | "life" | "safety" | "shop" | "health" | "travel" | "story"
    groupBy: "topic", // "topic" | "level"
    searchQuery: "",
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
    highlightUnknown: true, // phiếu 010: tô nổi từ chưa học (không lưu localStorage)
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

  const shTopicBtn = e.target.closest("[data-sh-topic]");
  if (shTopicBtn) {
    shadowingState.topicFilter = shTopicBtn.dataset.shTopic || "all";
    renderShadowingView(true);
    return true;
  }

  const shGroupBtn = e.target.closest("[data-sh-group]");
  if (shGroupBtn) {
    shadowingState.groupBy = shGroupBtn.dataset.shGroup === "level" ? "level" : "topic";
    renderShadowingView(true);
    return true;
  }

  const shExpandTopicBtn = e.target.closest("[data-sh-expand-topic]");
  if (shExpandTopicBtn) {
    shadowingState.topicFilter = shExpandTopicBtn.dataset.shExpandTopic || "all";
    renderShadowingView(true);
    document.getElementById("viewShadowing")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  const shExpandLevelBtn = e.target.closest("[data-sh-expand-level]");
  if (shExpandLevelBtn) {
    shadowingState.levelFilter = shExpandLevelBtn.dataset.shExpandLevel || "all";
    renderShadowingView(true);
    document.getElementById("viewShadowing")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  const shClearSearchBtn = e.target.closest("[data-sh-clear-search]");
  if (shClearSearchBtn) {
    const inp = document.getElementById("shSearchInput");
    if (inp) inp.value = "";
    handleShadowingSearchInput("");
    if (inp) inp.focus();
    return true;
  }

  const shResetBtn = e.target.closest("[data-sh-reset-filters]");
  if (shResetBtn) {
    shadowingState.levelFilter = "all";
    shadowingState.topicFilter = "all";
    shadowingState.searchQuery = "";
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
      const filteredList = getFilteredShadowingVideos();
      const list = (filteredList.length > 1 && filteredList.some((v) => v.id === shadowingState.videoId))
        ? filteredList
        : getShadowingVideos();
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
    } else if (act === "toggle-highlight-new") {
      shadowingState.highlightUnknown = !shadowingState.highlightUnknown;
      refreshShadowingCoverageUi();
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
