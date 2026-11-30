// Tiếng Trung Dễ Hiểu · js/main.js — Khởi chạy: initMain (event delegation click/input/change/submit/keydown, resize, beforeunload, visibilitychange; các lệnh Boot cuối) và initHoanguApp gọi lần lượt các hàm initXxx đúng thứ tự cũ lúc DOMContentLoaded.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: state, getLocalDateKey, setView, selectBook, selectLesson, BOOK_META … (+58)
//   - ui.js: closeMobileDrawer, applyAppearance, applyTheme, updateHeaderStats
//   - lesson.js: stopFcAutoplay, getActiveVocabSource, shuffleArr, markLessonModeDone, initVocabQuiz, buildQuizQuestionForTarget … (+10)
//   - tools.js: closeWordPeekPopover, openWordPeekPopover, stopFcStrokeAnim, startFlashcardStrokeAnimation, estimateFcWordStrokeDurationMs, renderCharModalBody … (+28)
//   - cloud.js: feedbackUiState, authSession, getAuthDisplayName, renderFeedbackModalBody, authUiState, renderAuthModalBody … (+8)
//   - shadowing.js: shPause, shadowingState, syncShadowingControlsUi, renderShadowingRightPane, renderShadowingView, openShadowingView … (+22)
//   - exams.js: examState, renderExamsView, openExamsView, clearExamDraft, getExamMetaById, openExamReviewSession … (+14)
"use strict";

// Event delegation + các lệnh Boot cuối. Chạy sau cùng trong initHoanguApp().
function initMain() {
  /* Event Delegation */
  document.addEventListener("click", (e) => {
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
      return;
    }
    if (e.target.closest("#btnCloseFeedback") || e.target.id === "feedbackModal") {
      document.getElementById("feedbackModal").classList.add("hidden");
      return;
    }
    const fbStarBtn = e.target.closest("[data-fb-star]");
    if (fbStarBtn) {
      const msgIn = document.getElementById("feedbackMessage");
      const cIn = document.getElementById("feedbackContact");
      if (msgIn) feedbackUiState.message = msgIn.value;
      if (cIn) feedbackUiState.contact = cIn.value;
      feedbackUiState.rating = Number(fbStarBtn.dataset.fbStar) || 5;
      renderFeedbackModalBody();
      return;
    }
    const fbCatBtn = e.target.closest("[data-fb-cat]");
    if (fbCatBtn) {
      const msgIn = document.getElementById("feedbackMessage");
      const cIn = document.getElementById("feedbackContact");
      if (msgIn) feedbackUiState.message = msgIn.value;
      if (cIn) feedbackUiState.contact = cIn.value;
      feedbackUiState.category = fbCatBtn.dataset.fbCat || "feature";
      renderFeedbackModalBody();
      return;
    }
    if (e.target.closest("#btnCopyFeedbackFallback")) {
      const txt = feedbackUiState.msg && feedbackUiState.msg.copyText;
      if (txt && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          const b = document.getElementById("btnCopyFeedbackFallback");
          if (b) b.textContent = "✓ Đã sao chép!";
        }).catch(() => {});
      }
      return;
    }
    if (e.target.closest("#btnOpenAuth")) {
      authUiState.msg = null;
      renderAuthModalBody();
      document.getElementById("authModal").classList.remove("hidden");
      return;
    }
    if (e.target.closest("#btnCloseAuth") || e.target.id === "authModal") {
      document.getElementById("authModal").classList.add("hidden");
      return;
    }
    const authTabBtn = e.target.closest("[data-auth-tab]");
    if (authTabBtn) {
      authUiState.mode = authTabBtn.dataset.authTab;
      authUiState.msg = null;
      renderAuthModalBody();
      return;
    }
    if (e.target.closest("#btnSyncNow")) {
      if (authUiState.busy) return;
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
      return;
    }
    if (e.target.closest("#btnAuthLogout")) {
      authSignOut();
      return;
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
      return;
    }

    if (e.target.closest("#btnCloseWordPeek")) {
      closeWordPeekPopover();
      return;
    }
    const dictWordEl = e.target.closest("[data-dict-word]");
    if (dictWordEl) {
      e.stopPropagation();
      openWordPeekPopover(dictWordEl.dataset.dictWord, dictWordEl);
      return;
    }
    if (!e.target.closest("#wordPeekPopover")) {
      closeWordPeekPopover();
    }
    const searchDictBtn = e.target.closest("[data-search-dict-word]");
    if (searchDictBtn) {
      document.getElementById("searchModal").classList.add("hidden");
      openWordPeekPopover(searchDictBtn.dataset.searchDictWord, null);
      return;
    }

    const viewBtn = e.target.closest("[data-view]");
    if (viewBtn) {
      setView(viewBtn.dataset.view);
      return;
    }

    const shModeBtn = e.target.closest("[data-sh-mode]");
    if (shModeBtn) {
      shPause(false);
      shadowingState.mode = shModeBtn.dataset.shMode === "dictation" ? "dictation" : "shadowing";
      syncShadowingControlsUi();
      renderShadowingRightPane();
      return;
    }

    const shLevelBtn = e.target.closest("[data-sh-level]");
    if (shLevelBtn) {
      shadowingState.levelFilter = shLevelBtn.dataset.shLevel || "all";
      renderShadowingView(true);
      return;
    }

    const shOpenVidBtn = e.target.closest("[data-sh-open-video]");
    if (shOpenVidBtn) {
      openShadowingView(shOpenVidBtn.dataset.shOpenVideo);
      return;
    }

    const shLineLoopBtn = e.target.closest("[data-sh-line-loop]");
    if (shLineLoopBtn) {
      const lIdx = Number(shLineLoopBtn.dataset.shLineLoop);
      shadowingState.loopLine = true;
      syncShadowingControlsUi();
      shJumpToLine(lIdx, true);
      return;
    }

    const shLineRow = e.target.closest("[data-sh-line]");
    if (shLineRow && !e.target.closest("[data-inspect-char]")) {
      shJumpToLine(Number(shLineRow.dataset.shLine), true);
      return;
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
      return;
    }

    const quickModalBtn = e.target.closest("[data-open-modal]");
    if (quickModalBtn) {
      const targetMap = { roadmap: "btnOpenRoadmap", tools: "btnOpenTools", search: "btnOpenSearch", feedback: "btnOpenFeedback", mixed: "btnOpenMixedReview", notebook: "btnOpenNotebook", settings: "btnOpenSettings", progress: "btnOpenProgressRail", more: "btnMobileNav" };
      const targetEl = document.getElementById(targetMap[quickModalBtn.dataset.openModal]);
      if (targetEl) targetEl.click();
      return;
    }

    const exFilterBtn = e.target.closest("[data-ex-filter]");
    if (exFilterBtn) {
      examState.filterLevel = exFilterBtn.dataset.exFilter || "all";
      renderExamsView();
      return;
    }

    const exOpenBtn = e.target.closest("[data-ex-open]");
    if (exOpenBtn) {
      openExamsView(exOpenBtn.dataset.exOpen, exOpenBtn.dataset.exMode || "timed");
      return;
    }

    const exResumeBtn = e.target.closest("[data-ex-resume]");
    if (exResumeBtn) {
      openExamsView(exResumeBtn.dataset.exResume, "resume");
      return;
    }

    const exReviewBtn2 = e.target.closest("[data-ex-review]");
    if (exReviewBtn2) {
      openExamsView(exReviewBtn2.dataset.exReview, "review", { attemptId: exReviewBtn2.dataset.exHistoryId || null });
      return;
    }

    const exDiscardBtn = e.target.closest("[data-ex-discard-draft]");
    if (exDiscardBtn) {
      clearExamDraft(exDiscardBtn.dataset.exDiscardDraft);
      renderExamsView();
      return;
    }

    const exSwitchHistBtn = e.target.closest("[data-ex-switch-history]");
    if (exSwitchHistBtn) {
      const meta = getExamMetaById(examState.activeExamId);
      if (meta) openExamReviewSession(meta, exSwitchHistBtn.dataset.exSwitchHistory);
      return;
    }

    const exSecBtn = e.target.closest("[data-ex-sec]");
    if (exSecBtn) {
      examState.activeSectionId = exSecBtn.dataset.exSec;
      if (!examState.submitted) saveExamDraftNow(false);
      renderExamsView();
      return;
    }

    const exRateBtn = e.target.closest("[data-ex-rate]");
    if (exRateBtn) {
      examState.audioRate = Number(exRateBtn.dataset.exRate) || 0.95;
      const sy = window.scrollY;
      renderExamsView();
      window.scrollTo(0, sy);
      return;
    }

    if (e.target.closest("#btnCloseExLightbox") || e.target.id === "exImgLightbox") {
      document.getElementById("exImgLightbox")?.classList.add("hidden");
      return;
    }

    const exZoomEl = e.target.closest("[data-ex-zoom-img]");
    if (exZoomEl) {
      const lb = document.getElementById("exImgLightbox");
      const lbImg = document.getElementById("exImgLightboxImg");
      const lbCap = document.getElementById("exImgLightboxCap");
      if (lb && lbImg) {
        lbImg.src = exZoomEl.dataset.exZoomImg || exZoomEl.getAttribute("src") || "";
        if (lbCap) lbCap.textContent = exZoomEl.dataset.exZoomCap || "Hình minh họa đề thi";
        lb.classList.remove("hidden");
      }
      return;
    }

    const exPinBtn = e.target.closest("[data-ex-pin-part]");
    if (exPinBtn) {
      const pk = exPinBtn.dataset.exPinPart || "";
      if (pk) {
        if (examState.unpinnedParts[pk]) delete examState.unpinnedParts[pk];
        else examState.unpinnedParts[pk] = true;
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      }
      return;
    }

    const exColBtn = e.target.closest("[data-ex-collapse-part]");
    if (exColBtn) {
      const pk = exColBtn.dataset.exCollapsePart || "";
      if (pk) {
        if (examState.collapsedParts[pk]) delete examState.collapsedParts[pk];
        else examState.collapsedParts[pk] = true;
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      }
      return;
    }

    const exAnsBtn = e.target.closest("[data-ex-ans-q]");
    if (exAnsBtn && !examState.submitted) {
      const qn = Number(exAnsBtn.dataset.exAnsQ);
      const nextVal = exAnsBtn.dataset.exAnsVal || "";
      const curVal = String(examState.answers[qn] ?? "");
      if (exAnsBtn.dataset.exQtype === "match" && curVal.toUpperCase() === nextVal.toUpperCase()) {
        delete examState.answers[qn];
      } else {
        examState.answers[qn] = nextVal;
      }
      saveExamDraftNow(false);
      const sy = window.scrollY;
      renderExamsView();
      window.scrollTo(0, sy);
      return;
    }

    const exFlagBtn = e.target.closest("[data-ex-flag]");
    if (exFlagBtn) {
      const qn = Number(exFlagBtn.dataset.exFlag);
      if (examState.flagged[qn]) delete examState.flagged[qn];
      else examState.flagged[qn] = true;
      if (examState.submitted) syncReviewedAttemptFlag();
      else saveExamDraftNow(false);
      const sy = window.scrollY;
      renderExamsView();
      window.scrollTo(0, sy);
      return;
    }

    const exSpeakBtn = e.target.closest("[data-ex-speak-q]");
    if (exSpeakBtn) {
      speakSingleExamQuestion(Number(exSpeakBtn.dataset.exSpeakQ));
      return;
    }

    const exRevealBtn = e.target.closest("[data-ex-reveal-q]");
    if (exRevealBtn) {
      const qn = Number(exRevealBtn.dataset.exRevealQ);
      if (examState.revealed[qn]) delete examState.revealed[qn];
      else examState.revealed[qn] = true;
      if (!examState.submitted) saveExamDraftNow(false);
      const sy = window.scrollY;
      renderExamsView();
      window.scrollTo(0, sy);
      return;
    }

    const exReviewBtn = e.target.closest("[data-ex-review-filter]");
    if (exReviewBtn) {
      examState.reviewFilter = exReviewBtn.dataset.exReviewFilter || "all";
      const sy = window.scrollY;
      renderExamsView();
      window.scrollTo(0, sy);
      return;
    }

    const exSelfBtn = e.target.closest("[data-ex-self-q]");
    if (exSelfBtn) {
      const qn = Number(exSelfBtn.dataset.exSelfQ);
      examState.selfChecks[qn] = exSelfBtn.dataset.exSelfVal;
      const sy = window.scrollY;
      refreshExamQuestionStatusAfterSelfCheck(qn);
      window.scrollTo(0, sy);
      return;
    }

    const exJumpBtn = e.target.closest("[data-ex-jump]");
    if (exJumpBtn) {
      const qn = Number(exJumpBtn.dataset.exJump);
      const jSec = exJumpBtn.dataset.exJumpSec;
      let needRender = false;
      if (jSec && examState.activeSectionId !== jSec) {
        examState.activeSectionId = jSec;
        needRender = true;
      }
      if (examState.submitted && examState.reviewFilter !== "all" && !document.getElementById(`ex-q-${qn}`)) {
        examState.reviewFilter = "all";
        needRender = true;
      }
      if (needRender) {
        if (!examState.submitted) saveExamDraftNow(false);
        renderExamsView();
      }
      setTimeout(() => {
        document.getElementById(`ex-q-${qn}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 20);
      return;
    }

    const exActBtn = e.target.closest("[data-ex-action]");
    if (exActBtn) {
      const act = exActBtn.dataset.exAction;
      if (act === "back-library") {
        flushExamDraftNow();
        examState.subView = "library";
        teardownExamPlayback(true);
        renderExamsView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (act === "toggle-mode") {
        examState.mode = examState.mode === "timed" ? "practice" : "timed";
        if (!examState.submitted) saveExamDraftNow(false);
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      } else if (act === "submit-ask") {
        const ed = getActiveExamData();
        const entries = ed ? flattenExamQuestions(ed) : [];
        const answeredN = entries.filter((itemE) => isExAnswered(itemE.qNum, itemE.qType)).length;
        if (answeredN >= entries.length && entries.length > 0) {
          submitExamAttempt(false);
        } else {
          examState.confirmSubmit = true;
          examState.confirmReset = false;
          const sy = window.scrollY;
          renderExamsView();
          window.scrollTo(0, sy);
        }
      } else if (act === "submit-confirm") {
        submitExamAttempt(false);
      } else if (act === "submit-cancel") {
        examState.confirmSubmit = false;
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      } else if (act === "reset-ask") {
        examState.confirmReset = true;
        examState.confirmSubmit = false;
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      } else if (act === "reset-confirm") {
        const meta = getExamMetaById(examState.activeExamId);
        if (meta) startExamSession(meta, examState.mode);
      } else if (act === "reset-cancel") {
        examState.confirmReset = false;
        const sy = window.scrollY;
        renderExamsView();
        window.scrollTo(0, sy);
      } else if (act === "retry") {
        const meta = getExamMetaById(examState.activeExamId);
        if (meta) startExamSession(meta, examState.mode);
      } else if (act === "audio-play-section") {
        startExamSectionAudio();
      }
      return;
    }

    const tdhOpenBtn = e.target.closest("[data-tdh-book]");
    if (tdhOpenBtn) {
      selectBook(tdhOpenBtn.dataset.tdhBook, Number(tdhOpenBtn.dataset.tdhLesson) || 1, "lesson");
      return;
    }

    if (e.target.closest("#btnResumeStudy")) {
      selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
      return;
    }

    if (e.target.closest("#btnPrevLessonMini")) {
      if (state.lessonNum > 1) selectLesson(state.lessonNum - 1);
      return;
    }

    if (e.target.closest("#btnNextLessonMini")) {
      const meta = BOOK_META[state.bookId] || BOOK_META.hsk1;
      if (state.lessonNum < meta.totalLessons) selectLesson(state.lessonNum + 1);
      return;
    }

    if (e.target.closest("#btnGlobalPinyin")) {
      state.showPinyin = state.showPinyin === false;
      saveState();
      applyAppearance();
      if (state.view === "lesson") renderTabContent();
      return;
    }

    if (e.target.closest("#btnMobileNav")) {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        closeMobileDrawer();
        return;
      }
      const rail = document.getElementById("appRail");
      const bd = document.getElementById("railBackdrop");
      if (rail) rail.classList.toggle("open");
      if (bd) bd.classList.toggle("hidden", !rail || !rail.classList.contains("open"));
      return;
    }

    if (e.target.closest("#btnCloseRail") || e.target.id === "railBackdrop") {
      closeMobileDrawer();
      return;
    }

    const bookBtn = e.target.closest("[data-book]");
    if (bookBtn) return selectBook(bookBtn.dataset.book, 1, "book");

    const lessonBtn = e.target.closest("[data-lesson]");
    if (lessonBtn) return selectLesson(Number(lessonBtn.dataset.lesson));

    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
      stopDialoguePlayback(true);
      state.activeTab = tabBtn.dataset.tab;
      saveState();
      renderTabContent();
      return;
    }

    const speakBtn = e.target.closest("[data-speak]");
    if (speakBtn) {
      const r = speakBtn.dataset.speakRate ? Number(speakBtn.dataset.speakRate) : undefined;
      speak(speakBtn.dataset.speak, r);
      return;
    }

    if (e.target.closest("#btnSpeakTitle")) {
      const l = getCurrentLesson();
      if (l) speak(l.title);
      return;
    }

    if (e.target.closest("#btnSpeakAllDialogues")) {
      startOrToggleDialoguePlayback();
      return;
    }

    if (e.target.closest("#btnStopDialogues")) {
      stopDialoguePlayback();
      return;
    }

    // Smart Vocab Lab Interactions
    const editVocabImgBtn = e.target.closest("[data-edit-vocab-img]");
    if (editVocabImgBtn) {
      openVocabImgModal(editVocabImgBtn.dataset.editVocabImg);
      return;
    }

    if (e.target.id === "btnToggleVocabImg") {
      state.showVocabImages = state.showVocabImages === false;
      saveState();
      renderTabContent();
      return;
    }

    if (e.target.id === "btnCloseVocabImg" || e.target.id === "vocabImgModal") {
      document.getElementById("vocabImgModal").classList.add("hidden");
      return;
    }

    if (e.target.id === "btnSaveVocabImgUrl") {
      const urlVal = (document.getElementById("vocabImgUrlInput").value || "").trim();
      if (vocabImgTargetHanzi && urlVal) {
        if (!state.customWordImages) state.customWordImages = {};
        state.customWordImages[vocabImgTargetHanzi] = urlVal;
        saveState();
        openVocabImgModal(vocabImgTargetHanzi);
        renderTabContent();
      }
      return;
    }

    if (e.target.id === "btnResetVocabImg") {
      if (vocabImgTargetHanzi && state.customWordImages) {
        delete state.customWordImages[vocabImgTargetHanzi];
        saveState();
        openVocabImgModal(vocabImgTargetHanzi);
        renderTabContent();
      }
      return;
    }

    const vModeBtn = e.target.closest("[data-vmode]");
    if (vModeBtn) {
      stopFcAutoplay();
      vocabLabState.subMode = vModeBtn.dataset.vmode;
      renderTabContent();
      return;
    }

    const switchTabBtn = e.target.closest("[data-switch-tab]");
    if (switchTabBtn) {
      stopDialoguePlayback(true);
      stopFcAutoplay();
      state.activeTab = switchTabBtn.dataset.switchTab;
      saveState();
      renderTabContent();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (e.target.closest("#btnToggleVocabList")) {
      vocabLabState.showVocabList = !vocabLabState.showVocabList;
      renderTabContent();
      return;
    }

    if (e.target.closest("#btnFcShuffle")) {
      stopFcStrokeAnim();
      vocabLabState.fcShuffled = !vocabLabState.fcShuffled;
      const src = getActiveVocabSource(getCurrentLesson());
      const base = vocabLabState.onlyUnmastered
        ? src.vocab.filter((v) => !state.masteredWords[v.hanzi])
        : src.vocab;
      vocabLabState.fcOrder = vocabLabState.fcShuffled ? shuffleArr(base.map((w) => w.hanzi)) : [];
      vocabLabState.fcIndex = 0;
      vocabLabState.flipped = false;
      renderTabContent();
      return;
    }

    if (e.target.closest("#btnFcAutoplay")) {
      if (vocabLabState.fcAutoplay) {
        stopFcAutoplay();
        renderTabContent();
      } else {
        vocabLabState.fcAutoplay = true;
        const stepAuto = () => {
          if (!vocabLabState.fcAutoplay || state.view !== "lesson" || state.activeTab !== "vocab" || vocabLabState.subMode !== "flashcard") {
            stopFcAutoplay();
            return;
          }
          const src = getActiveVocabSource(getCurrentLesson());
          const curW = src.vocab[vocabLabState.fcIndex % Math.max(1, src.vocab.length)];
          if (!vocabLabState.flipped) {
            vocabLabState.flipped = true;
            const cardEl = document.getElementById("flashcardBox");
            if (cardEl) cardEl.classList.add("flipped");
            startFlashcardStrokeAnimation(260);
            vocabLabState.fcAutoTimer = setTimeout(stepAuto, estimateFcWordStrokeDurationMs(curW));
          } else {
            stopFcStrokeAnim();
            vocabLabState.fcIndex += 1;
            vocabLabState.flipped = false;
            renderTabContent();
            const nextSrc = getActiveVocabSource(getCurrentLesson());
            const w = nextSrc.vocab[vocabLabState.fcIndex % Math.max(1, nextSrc.vocab.length)];
            if (w) speak(w.hanzi);
            vocabLabState.fcAutoTimer = setTimeout(stepAuto, 2000);
          }
        };
        renderTabContent();
        const src = getActiveVocabSource(getCurrentLesson());
        const w = src.vocab[vocabLabState.fcIndex % Math.max(1, src.vocab.length)];
        if (w) speak(w.hanzi);
        vocabLabState.fcAutoTimer = setTimeout(stepAuto, 2000);
      }
      return;
    }

    if (e.target.closest("#btnFcReplayStroke")) {
      startFlashcardStrokeAnimation(0);
      return;
    }

    if (e.target.closest("[data-fc-flip]") && !e.target.closest("button, input, label, a, [data-no-flip]")) {
      touchStudyDay();
      vocabLabState.flipped = !vocabLabState.flipped;
      const cardEl = document.getElementById("flashcardBox");
      if (cardEl) {
        cardEl.classList.toggle("flipped", vocabLabState.flipped);
        if (vocabLabState.flipped) startFlashcardStrokeAnimation(260);
        else stopFcStrokeAnim();
      } else {
        renderTabContent();
      }
      return;
    }

    if (e.target.id === "btnToggleFcFilter" || e.target.id === "btnShowAllCards") {
      stopFcStrokeAnim();
      vocabLabState.onlyUnmastered = !vocabLabState.onlyUnmastered;
      vocabLabState.fcIndex = 0;
      vocabLabState.flipped = false;
      vocabLabState.fcOrder = [];
      renderTabContent();
      return;
    }

    if (e.target.id === "btnToggleFcPinyin") {
      vocabLabState.fcShowPinyin = !vocabLabState.fcShowPinyin;
      renderTabContent();
      return;
    }

    if (e.target.id === "btnFcPrev") {
      stopFcStrokeAnim();
      vocabLabState.fcIndex -= 1;
      vocabLabState.flipped = false;
      renderTabContent();
      return;
    }

    if (e.target.id === "btnFcNext") {
      stopFcStrokeAnim();
      vocabLabState.fcIndex += 1;
      vocabLabState.flipped = false;
      renderTabContent();
      return;
    }

    const fcRateBtn = e.target.closest("[data-fc-rate]");
    if (fcRateBtn) {
      stopFcStrokeAnim();
      const l = getCurrentLesson();
      const src = getActiveVocabSource(l);
      let cards = vocabLabState.onlyUnmastered
        ? src.vocab.filter((v) => !state.masteredWords[v.hanzi])
        : src.vocab;
      if (vocabLabState.fcShuffled && vocabLabState.fcOrder.length === cards.length) {
        const byHz = new Map(cards.map((w) => [w.hanzi, w]));
        const ordered = vocabLabState.fcOrder.map((hz) => byHz.get(hz)).filter(Boolean);
        if (ordered.length === cards.length) cards = ordered;
      }
      if (cards.length) {
        const curWord = cards[vocabLabState.fcIndex % cards.length];
        const rating = fcRateBtn.dataset.fcRate;
        if (rating === "hard") {
          delete state.masteredWords[curWord.hanzi];
          touchStudyDay();
        } else if (rating === "mid") {
          addXp(3);
        } else if (rating === "easy") {
          state.masteredWords[curWord.hanzi] = true;
          addXp(5);
        }
        if (vocabLabState.fcIndex + 1 >= cards.length) markLessonModeDone(src.lKey, "flashcard");
        saveState();
        vocabLabState.fcIndex += 1;
        vocabLabState.flipped = false;
      }
      renderTabContent();
      return;
    }

    const qDirBtn = e.target.closest("[data-quiz-dir]");
    if (qDirBtn) {
      vocabLabState.quizDir = qDirBtn.dataset.quizDir;
      initVocabQuiz(getCurrentLesson());
      renderTabContent();
      if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
        speak(vocabLabState.quizList[0].target.hanzi);
      }
      return;
    }

    const qOptBtn = e.target.closest("[data-quiz-opt]");
    if (qOptBtn && vocabLabState.quizChosen === null) {
      const optIdx = Number(qOptBtn.dataset.quizOpt);
      const l = getCurrentLesson();
      const src = getActiveVocabSource(l);
      const qItem = vocabLabState.quizList[vocabLabState.quizIdx];
      vocabLabState.quizChosen = optIdx;
      const ok = qItem.options[optIdx].isTarget;
      if (ok) {
        vocabLabState.quizScore += 1;
        vocabLabState.quizCombo += 1;
        addXp(8);
      } else {
        vocabLabState.quizCombo = 0;
        vocabLabState.quizMistakeWords[qItem.target.hanzi] = true;
        const retryItem = buildQuizQuestionForTarget(qItem.target, src.distractorPool);
        retryItem.isRetry = true;
        const insertAt = Math.min(vocabLabState.quizList.length, vocabLabState.quizIdx + 3);
        vocabLabState.quizList.splice(insertAt, 0, retryItem);
        vocabLabState.quizRequeuedCount += 1;
        playSfx("bad");
      }
      speak(qItem.target.hanzi);
      renderTabContent();
      return;
    }

    if (e.target.id === "btnQuizNext") {
      vocabLabState.quizIdx += 1;
      vocabLabState.quizChosen = null;
      if (vocabLabState.quizIdx >= vocabLabState.quizList.length) {
        vocabLabState.quizFinished = true;
        const src = getActiveVocabSource(getCurrentLesson());
        markLessonModeDone(src.lKey, "quiz");
      } else if (vocabLabState.quizDir === "audio_zh") {
        speak(vocabLabState.quizList[vocabLabState.quizIdx].target.hanzi);
      }
      renderTabContent();
      return;
    }

    if (e.target.id === "btnQuizRestart") {
      initVocabQuiz(getCurrentLesson());
      renderTabContent();
      if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
        speak(vocabLabState.quizList[0].target.hanzi);
      }
      return;
    }

    // Dedicated Zero-IME Pinyin Typing controls
    if (e.target.id === "btnToggleTypingHelp") {
      vocabLabState.typingShowHelp = !vocabLabState.typingShowHelp;
      renderTabContent();
      return;
    }
    const tpCharBtn = e.target.closest("[data-typing-char]");
    if (tpCharBtn) {
      vocabLabState.typingInput += tpCharBtn.dataset.typingChar;
      const inp = document.getElementById("typingInput");
      if (inp) { inp.value = vocabLabState.typingInput; inp.focus(); }
      return;
    }
    if (e.target.id === "btnTypingHint") {
      const item = vocabLabState.typingList[vocabLabState.typingIdx];
      if (item) {
        const sylCount = String(item.word.pinyin || "").split("/")[0].trim().split(/\s+/).filter(Boolean).length || 1;
        vocabLabState.typingHintLevel = Math.min(sylCount, (vocabLabState.typingHintLevel || 0) + 1);
        renderTabContent();
        const inp = document.getElementById("typingInput");
        if (inp) inp.focus();
      }
      return;
    }
    if (e.target.id === "btnTypingCheck") {
      const inp = document.getElementById("typingInput");
      if (inp) {
        bindPinyinIme(inp);
        vocabLabState.typingInput = inp.value;
      }
      const tItem = vocabLabState.typingList[vocabLabState.typingIdx];
      if (!tItem) return;
      const w = tItem.word;
      const userPy = normalizePinyinCompare(vocabLabState.typingInput);
      const targetVariants = String(w.pinyin || "").split("/").map((v) => normalizePinyinCompare(v));
      const ok = Boolean(userPy) && targetVariants.includes(userPy);
      if (ok) {
        vocabLabState.typingScore += 1;
        state.masteredWords[w.hanzi] = true;
        saveState();
        addXp(10);
      } else {
        vocabLabState.typingMistakeWords[w.hanzi] = true;
        const insertAt = Math.min(vocabLabState.typingList.length, vocabLabState.typingIdx + 3);
        vocabLabState.typingList.splice(insertAt, 0, { word: w, isRetry: true });
        vocabLabState.typingRequeuedCount += 1;
        playSfx("bad");
      }
      speak(w.hanzi);
      const hv = getHanVietLabel(w.hanzi);
      vocabLabState.typingFeedback = {
        status: ok ? "ok" : "bad",
        html: `${ok ? "" : "Từ này đã được đẩy lại hàng đợi để luyện lại! "}Đáp án: <strong style="color:var(--primary);">${escapeHtml(w.pinyin)}</strong> (<span class="zh">${escapeHtml(w.hanzi)}</span>${hv ? ` · ${escapeHtml(hv)}` : ""}) — ${escapeHtml(w.vi)}.`
      };
      renderTabContent();
      return;
    }
    if (e.target.id === "btnTypingNext") {
      vocabLabState.typingIdx += 1;
      vocabLabState.typingInput = "";
      vocabLabState.typingFeedback = null;
      vocabLabState.typingHintLevel = 0;
      if (vocabLabState.typingIdx >= vocabLabState.typingList.length) {
        vocabLabState.typingFinished = true;
        const src = getActiveVocabSource(getCurrentLesson());
        markLessonModeDone(src.lKey, "typing");
      }
      renderTabContent();
      const inp = document.getElementById("typingInput");
      if (inp) inp.focus();
      return;
    }
    if (e.target.id === "btnTypingRestart") {
      initVocabTyping(getCurrentLesson());
      renderTabContent();
      return;
    }

    const matchBtn = e.target.closest("[data-match-idx]");
    if (matchBtn && !vocabLabState.matchWrongPair) {
      const idx = Number(matchBtn.dataset.matchIdx);
      const tile = vocabLabState.matchTiles[idx];
      if (!tile || vocabLabState.matchMatchedIds[tile.id]) return;
      if (tile.type === "zh") speak(tile.hanzi);

      if (vocabLabState.matchSelected === null) {
        vocabLabState.matchSelected = idx;
        renderTabContent();
        return;
      }
      if (vocabLabState.matchSelected === idx) {
        vocabLabState.matchSelected = null;
        renderTabContent();
        return;
      }
      const first = vocabLabState.matchTiles[vocabLabState.matchSelected];
      if (first.type === tile.type) {
        vocabLabState.matchSelected = idx;
        renderTabContent();
        return;
      }
      if (first.hanzi === tile.hanzi) {
        vocabLabState.matchMatchedIds[first.id] = true;
        vocabLabState.matchMatchedIds[tile.id] = true;
        vocabLabState.matchSelected = null;
        addXp(5);
        if (Object.keys(vocabLabState.matchMatchedIds).length === vocabLabState.matchTiles.length) {
          vocabLabState.matchElapsedSec = Math.max(1, Math.round((Date.now() - vocabLabState.matchStartMs) / 1000));
          markLessonModeDone(getActiveVocabSource(getCurrentLesson()).lKey, "match");
          addXp(15);
        }
        renderTabContent();
      } else {
        const firstIdx = vocabLabState.matchSelected;
        vocabLabState.matchWrongPair = [firstIdx, idx];
        vocabLabState.matchSelected = null;
        renderTabContent();
        setTimeout(() => {
          vocabLabState.matchWrongPair = null;
          if (state.activeTab === "vocab" && vocabLabState.subMode === "match") renderTabContent();
        }, 500);
      }
      return;
    }

    if (e.target.id === "btnMatchRestart") {
      initVocabMatch(getCurrentLesson());
      renderTabContent();
      return;
    }

    const loopBtn = e.target.closest("[data-loop-line]");
    if (loopBtn) {
      toggleLoopLine(Number(loopBtn.dataset.loopLine));
      return;
    }
    if (e.target.closest("#btnToggleAutoPause")) {
      state.autoPause = !state.autoPause;
      saveState();
      renderTabContent();
      return;
    }
    if (e.target.closest("#btnStudyTogglePinyin")) {
      state.showPinyin = state.showPinyin === false;
      saveState();
      applyAppearance();
      renderTabContent();
      return;
    }
    if (e.target.closest("#btnStickyPrev")) {
      const l = getCurrentLesson();
      const activeLines = getActiveDialogueLines(l);
      if (activeLines.length) {
        dialoguePlayer.active = true;
        dialoguePlayer.paused = false;
        dialoguePlayer.idx = Math.max(0, dialoguePlayer.idx - 1);
        playCurrentDialogueLine();
      }
      return;
    }
    if (e.target.closest("#btnStickyNext")) {
      const l = getCurrentLesson();
      const activeLines = getActiveDialogueLines(l);
      if (activeLines.length) {
        dialoguePlayer.active = true;
        dialoguePlayer.paused = false;
        dialoguePlayer.idx = Math.min(activeLines.length - 1, dialoguePlayer.idx + 1);
        playCurrentDialogueLine();
      }
      return;
    }

    const wCharBtn = e.target.closest("[data-write-char]");
    if (wCharBtn) {
      vocabLabState.writeCharIdx = Number(wCharBtn.dataset.writeChar);
      renderTabContent();
      return;
    }
    if (e.target.id === "btnWriteNext" || e.target.id === "btnWritePrev") {
      const src = getActiveVocabSource(getCurrentLesson());
      const n = Math.max(1, src.vocab.length);
      vocabLabState.writeIdx = (vocabLabState.writeIdx + (e.target.id === "btnWriteNext" ? 1 : n - 1)) % n;
      vocabLabState.writeCharIdx = 0;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnWriteUndo") {
      const arr = writeStore[writeKey()];
      if (arr) arr.pop();
      redrawWritePad();
      return;
    }
    if (e.target.id === "btnWriteClear") {
      delete writeStore[writeKey()];
      redrawWritePad();
      return;
    }
    if (e.target.id === "btnWriteGhost") {
      vocabLabState.writeGhost = !vocabLabState.writeGhost;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnWriteDone") {
      addXp(3);
      e.target.textContent = "✓ Đã ghi nhận!";
      return;
    }

    const rcModeBtn = e.target.closest("[data-recall-mode]");
    if (rcModeBtn) {
      vocabLabState.recallMode = rcModeBtn.dataset.recallMode;
      vocabLabState.recallInput = "";
      vocabLabState.recallFeedback = null;
      renderTabContent();
      return;
    }
    const rcCharBtn = e.target.closest("[data-recall-char]");
    if (rcCharBtn) {
      vocabLabState.recallInput += rcCharBtn.dataset.recallChar;
      const inp = document.getElementById("recallInput");
      if (inp) inp.value = vocabLabState.recallInput;
      return;
    }
    if (e.target.id === "btnRecallBackspace") {
      const chars = Array.from(vocabLabState.recallInput);
      chars.pop();
      vocabLabState.recallInput = chars.join("");
      const inp = document.getElementById("recallInput");
      if (inp) inp.value = vocabLabState.recallInput;
      return;
    }
    if (e.target.id === "btnRecallClear") {
      vocabLabState.recallInput = "";
      const inp = document.getElementById("recallInput");
      if (inp) inp.value = "";
      return;
    }
    if (e.target.id === "btnRecallTogglePy") {
      vocabLabState.recallShowPinyin = !vocabLabState.recallShowPinyin;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnRecallCheck") {
      const inp = document.getElementById("recallInput");
      if (inp) {
        if (vocabLabState.recallMode === "pinyin") bindPinyinIme(inp);
        vocabLabState.recallInput = inp.value;
      }
      const curItem = vocabLabState.recallList[vocabLabState.recallIdx];
      const w = curItem.word;
      let ok = false;
      if (vocabLabState.recallMode === "pinyin") {
        const userPy = normalizePinyinCompare(vocabLabState.recallInput);
        const targetVariants = String(w.pinyin || "").split("/").map((v) => normalizePinyinCompare(v));
        ok = Boolean(userPy) && targetVariants.includes(userPy);
      } else {
        ok = normalizeZh(vocabLabState.recallInput) === normalizeZh(w.hanzi);
      }
      if (ok) {
        state.masteredWords[w.hanzi] = true;
        saveState();
        addXp(10);
      }
      speak(w.example || w.hanzi);
      vocabLabState.recallFeedback = {
        status: ok ? "ok" : "bad",
        html: `Đáp án đúng: <strong class="zh">${escapeHtml(w.hanzi)}</strong> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}.`
      };
      renderTabContent();
      return;
    }
    if (e.target.id === "btnRecallNext") {
      vocabLabState.recallIdx = (vocabLabState.recallIdx + 1) % vocabLabState.recallList.length;
      vocabLabState.recallInput = "";
      vocabLabState.recallFeedback = null;
      renderTabContent();
      return;
    }

    if (e.target.closest("[data-tdh-complete]")) {
      const realBtn = document.getElementById("btnToggleComplete");
      if (realBtn) realBtn.click();
      return;
    }
    if (e.target.closest("[data-tdh-next-lesson]")) {
      const realNext = document.getElementById("btnNextLesson");
      if (realNext) realNext.click();
      return;
    }
    if (e.target.closest("#btnToggleComplete")) {
      const b = getCurrentBook(), l = getCurrentLesson();
      const key = lessonKey(b.id, l.lesson);
      if (state.completed[key]) delete state.completed[key];
      else {
        state.completed[key] = true;
        addXp(25);
      }
      saveState();
      renderAll();
      return;
    }

    if (e.target.closest("#btnNextLesson")) {
      const b = getCurrentBook();
      if (b && state.lessonNum < b.lessons.length) selectLesson(state.lessonNum + 1);
      else {
        const bi = BOOK_ORDER.indexOf(state.bookId);
        if (bi >= 0 && bi < BOOK_ORDER.length - 1) selectBook(BOOK_ORDER[bi + 1], 1, "lesson");
      }
      return;
    }

    if (e.target.id === "btnToggleVi") {
      state.showVi = !state.showVi;
      saveState();
      renderTabContent();
      return;
    }
    if (e.target.id === "btnToggleRate") {
      const order = [1.0, 0.65, 0.85, 1.25];
      const curIdx = order.indexOf(Number(state.speechRate));
      state.speechRate = order[(curIdx + 1) % order.length];
      saveState();
      renderTabContent();
      return;
    }
    if (e.target.closest("#btnToggleTheme")) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
      return;
    }

    // Save vocab star
    const starBtn = e.target.closest("[data-save-word]");
    if (starBtn) {
      const obj = JSON.parse(starBtn.dataset.saveWord);
      const idx = state.savedWords.findIndex((w) => w.hanzi === obj.hanzi);
      if (idx >= 0) state.savedWords.splice(idx, 1);
      else {
        state.savedWords.unshift(obj);
        addXp(5);
      }
      saveState();
      updateHeaderStats();
      renderTabContent();
      if (state.view === "shadowing") {
        const vStrip = document.getElementById("shVocabStripCard");
        const activeVid = getActiveShadowingVideo();
        if (vStrip && activeVid) vStrip.innerHTML = renderShadowingVocabStripHtml(activeVid);
      }
      if (!document.getElementById("charModal").classList.contains("hidden")) renderCharModalBody();
      const pop = document.getElementById("wordPeekPopover");
      if (pop && !pop.classList.contains("hidden") && wordPeekState.word) {
        pop.innerHTML = renderWordPeekHtml(wordPeekState.word);
      }
      return;
    }

    // Cloze slots & bank
    const slotEl = e.target.closest("[data-cloze-slot]");
    if (slotEl) {
      const idKey = slotEl.dataset.clozeSlot;
      const bIdx = Number(slotEl.dataset.blankIdx);
      const parts = idKey.split("-");
      const itemIdx = Number(parts[parts.length - 1]);
      if (clozeUserAnswers[idKey] && clozeUserAnswers[idKey][bIdx]) {
        // Clicking a filled word returns it to the word bank and focuses this blank
        clozeUserAnswers[idKey][bIdx] = "";
        delete drillFeedback[idKey];
      }
      activeClozeSlot = { idKey, blankIdx: bIdx, itemIdx };
      renderTabContent();
      return;
    }

    const bankChip = e.target.closest("[data-bank-word]");
    if (bankChip) {
      const l = getCurrentLesson();
      const slot = activeClozeSlot || setFirstUnfilledCloze(l);
      if (!slot) return;
      const item = l.exercises.cloze.items[slot.itemIdx];
      if (!clozeUserAnswers[slot.idKey]) clozeUserAnswers[slot.idKey] = new Array(item.answers.length).fill("");
      clozeUserAnswers[slot.idKey][slot.blankIdx] = bankChip.dataset.bankWord;
      delete drillFeedback[slot.idKey];
      activeClozeSlot = null;
      setFirstUnfilledCloze(l);
      renderTabContent();
      return;
    }

    if (e.target.id === "btnResetCloze") {
      const prefix = lessonKey(state.bookId, state.lessonNum) + "-cloze-";
      Object.keys(clozeUserAnswers).forEach((k) => { if (k.startsWith(prefix)) delete clozeUserAnswers[k]; });
      Object.keys(drillFeedback).forEach((k) => { if (k.startsWith(prefix)) delete drillFeedback[k]; });
      activeClozeSlot = null;
      renderTabContent();
      return;
    }

    const chkCloze = e.target.closest("[data-check-cloze]");
    if (chkCloze) {
      const idKey = chkCloze.dataset.checkCloze;
      const idx = Number(chkCloze.dataset.idx);
      const item = getCurrentLesson().exercises.cloze.items[idx];
      const userArr = clozeUserAnswers[idKey] || [];
      const ok = item.answers.every((ans, i) => (userArr[i] || "").trim() === ans);
      if (ok) addXp(10);
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `${ok ? "" : `Đáp án chuẩn: <strong class="zh">${escapeHtml(item.answers.join(" / "))}</strong>. `}${escapeHtml(item.pinyin ? item.pinyin + " — " : "")}${escapeHtml(item.explanation)}`
      };
      renderTabContent();
      return;
    }

    // Scramble tiles
    const addTile = e.target.closest("[data-add-tile]");
    if (addTile) {
      const idKey = addTile.dataset.addTile;
      const ti = Number(addTile.dataset.tileIdx);
      if (!scrambleUserTiles[idKey]) scrambleUserTiles[idKey] = [];
      scrambleUserTiles[idKey].push(ti);
      renderTabContent();
      return;
    }
    const remTile = e.target.closest("[data-remove-tile]");
    if (remTile) {
      const idKey = remTile.dataset.removeTile;
      const pos = Number(remTile.dataset.pos);
      if (scrambleUserTiles[idKey]) scrambleUserTiles[idKey].splice(pos, 1);
      renderTabContent();
      return;
    }
    const resetScr = e.target.closest("[data-reset-scr]");
    if (resetScr) {
      const idKey = resetScr.dataset.resetScr;
      delete scrambleUserTiles[idKey];
      delete drillFeedback[idKey];
      renderTabContent();
      return;
    }
    const chkScr = e.target.closest("[data-check-scr]");
    if (chkScr) {
      const idKey = chkScr.dataset.checkScr;
      const idx = Number(chkScr.dataset.idx);
      const item = getCurrentLesson().exercises.scramble[idx];
      const built = (scrambleUserTiles[idKey] || []).map((ti) => item.parts[ti]).join("");
      const ok = normalizeZh(built) === normalizeZh(item.answer);
      if (ok) { addXp(10); speak(item.answer); }
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `<strong class="zh">${escapeHtml(item.answer)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>. ${escapeHtml(item.explanation)}`
      };
      renderTabContent();
      return;
    }

    // Error correction
    const preCorr = e.target.closest("[data-prefill-corr]");
    if (preCorr) {
      const inp = document.getElementById("input-" + preCorr.dataset.prefillCorr);
      if (inp) { inp.value = preCorr.dataset.wrong; inp.focus(); }
      return;
    }
    const chkCorr = e.target.closest("[data-check-corr]");
    if (chkCorr) {
      const idKey = chkCorr.dataset.checkCorr;
      const idx = Number(chkCorr.dataset.idx);
      const item = getCurrentLesson().exercises.correction[idx];
      const inp = document.getElementById("input-" + idKey);
      const userVal = inp ? inp.value : "";
      const variants = item.right.split("/").map((v) => normalizeZh(v));
      const ok = variants.includes(normalizeZh(userVal));
      if (ok) addXp(10);
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `Câu đúng: <strong class="zh">${escapeHtml(item.right)}</strong> (${escapeHtml(item.pinyin)}). Giải thích: ${escapeHtml(item.explanation)}`
      };
      renderTabContent();
      const newInp = document.getElementById("input-" + idKey);
      if (newInp) newInp.value = userVal;
      return;
    }

    // True / False
    const chkTf = e.target.closest("[data-check-tf]");
    if (chkTf) {
      const idKey = chkTf.dataset.checkTf;
      const idx = Number(chkTf.dataset.idx);
      const choice = chkTf.dataset.choice === "true";
      const item = getCurrentLesson().exercises.true_false[idx];
      const ok = choice === item.isTrue;
      if (ok) addXp(8);
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: escapeHtml(item.explanation)
      };
      renderTabContent();
      return;
    }

    // Dictation
    if (e.target.id === "btnToggleDictIme") {
      state.dictationIme = !state.dictationIme;
      saveState();
      renderTabContent();
      return;
    }
    const chkDict = e.target.closest("[data-check-dict]");
    if (chkDict) {
      const idKey = chkDict.dataset.checkDict;
      const idx = Number(chkDict.dataset.idx);
      const item = getCurrentLesson().exercises.dictation[idx];
      const inp = document.getElementById("input-" + idKey);
      if (inp && state.dictationIme) bindPinyinIme(inp);
      const userVal = inp ? inp.value : "";
      const ok = state.dictationIme
        ? Boolean(normalizePinyinCompare(userVal)) && normalizePinyinCompare(userVal) === normalizePinyinCompare(item.pinyin)
        : normalizeZh(userVal) === normalizeZh(item.hanzi);
      if (ok) addXp(15);
      const diffHtml = state.dictationIme
        ? `<span style="font-weight:700;">Bạn gõ: ${escapeHtml(userVal || "(trống)")}</span>`
        : `Đối chiếu từng chữ: <span class="zh" style="font-size:18px;">${computeCharDiffHtml(userVal, item.hanzi)}</span>`;
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `${diffHtml}<br/>Đáp án: <strong class="zh">${escapeHtml(item.hanzi)}</strong> · ${escapeHtml(item.pinyin)} — <em>${escapeHtml(item.vi)}</em>`
      };
      renderTabContent();
      const newInp = document.getElementById("input-" + idKey);
      if (newInp) newInp.value = userVal;
      return;
    }

    const revDict = e.target.closest("[data-reveal-dict]");
    if (revDict) {
      const idKey = revDict.dataset.revealDict;
      const idx = Number(revDict.dataset.idx);
      const item = getCurrentLesson().exercises.dictation[idx];
      const inp = document.getElementById("input-" + idKey);
      const savedVal = inp ? inp.value : "";
      drillFeedback[idKey] = {
        status: "info",
        html: `<strong class="zh" style="font-size:17px;">${escapeHtml(item.hanzi)}</strong> · ${escapeHtml(item.pinyin)} — <em>${escapeHtml(item.vi)}</em>`
      };
      renderTabContent();
      const newInp = document.getElementById("input-" + idKey);
      if (newInp) newInp.value = savedVal;
      return;
    }

    // Translation reveal
    const revTrans = e.target.closest("[data-reveal-trans]");
    if (revTrans) {
      const kind = revTrans.dataset.revealTrans;
      const idKey = revTrans.dataset.idkey;
      const idx = Number(revTrans.dataset.idx);
      const item = getCurrentLesson().exercises.translation[kind][idx];
      const inp = document.getElementById("input-" + idKey);
      const savedVal = inp ? inp.value : "";
      addXp(5);
      drillFeedback[idKey] = {
        status: "info",
        html: kind === "cn_to_vi"
          ? `<strong>Bản dịch chuẩn:</strong> ${escapeHtml(item.vi)}`
          : `<strong class="zh" style="font-size:17px;">${escapeHtml(item.cn)}</strong> (${escapeHtml(item.pinyin)}) <button class="audio-btn" data-speak="${escapeHtml(item.cn)}" style="margin-left:6px;">Nghe</button>`
      };
      renderTabContent();
      const newInp = document.getElementById("input-" + idKey);
      if (newInp) newInp.value = savedVal;
      return;
    }

    // QA reveal
    const revQa = e.target.closest("[data-reveal-qa]");
    if (revQa) {
      const idKey = revQa.dataset.revealQa;
      const idx = Number(revQa.dataset.idx);
      const item = getCurrentLesson().exercises.qa[idx];
      const inp = document.getElementById("input-" + idKey);
      const savedVal = inp ? inp.value : "";
      addXp(5);
      drillFeedback[idKey] = {
        status: "info",
        html: `<strong class="zh" style="font-size:17px;">${escapeHtml(item.sampleAnswer)}</strong> <button class="audio-btn" data-speak="${escapeHtml(item.sampleAnswer)}" style="margin-left:6px;">Nghe mẫu</button>`
      };
      renderTabContent();
      const newInp = document.getElementById("input-" + idKey);
      if (newInp) newInp.value = savedVal;
      return;
    }

    // Study Memo Overlay controls (Floating Right-Edge Dock + Canvas)
    if (e.target.closest("#btnToggleMemo") || e.target.closest("#btnCloseMemo")) {
      memoState.open = Boolean(e.target.closest("#btnToggleMemo")) ? !memoState.open : false;
      renderTabContent();
      return;
    }
    const memoToolBtn = e.target.closest("[data-memo-tool]");
    if (memoToolBtn) {
      memoState.tool = memoToolBtn.dataset.memoTool;
      renderFloatingMemoDock();
      const cv = document.getElementById("studyMemoCanvas");
      if (cv) cv.classList.toggle("cursor-mode", !memoState.open || memoState.tool === "cursor");
      return;
    }
    if (e.target.closest("#btnMemoUndo")) {
      const k = memoKey();
      if (memoStore[k] && memoStore[k].length) {
        memoStore[k].pop();
        saveMemoStore();
        redrawStudyMemo();
      }
      return;
    }
    if (e.target.closest("#btnMemoClear")) {
      delete memoStore[memoKey()];
      saveMemoStore();
      redrawStudyMemo();
      return;
    }

    // Character Quick Inspector controls
    const charSpan = e.target.closest("[data-inspect-char]");
    if (charSpan) {
      closeWordPeekPopover();
      openCharModal(charSpan.dataset.inspectChar);
      return;
    }
    if (e.target.id === "btnCloseCharModal" || e.target.id === "charModal") {
      stopStrokeAnim();
      document.getElementById("charModal").classList.add("hidden");
      return;
    }
    if (e.target.id === "btnCharReplayStroke") {
      charInspectorState.mode = "stroke";
      charInspectorState.stepIdx = 0;
      playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
      return;
    }
    if (e.target.id === "btnCharStepStroke") {
      const d = getCharStrokeData(charInspectorState.char);
      if (d && d.s.length) {
        const nextIdx = (charInspectorState.stepIdx + 1) % d.s.length;
        charInspectorState.mode = "stroke";
        playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, nextIdx, false);
      }
      return;
    }
    if (e.target.id === "btnCharToggleMode") {
      stopStrokeAnim();
      charInspectorState.mode = charInspectorState.mode === "draw" ? "stroke" : "draw";
      renderCharModalBody();
      if (charInspectorState.mode === "stroke") {
        playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, 0, true);
      }
      return;
    }
    const strokeStepBtn = e.target.closest("[data-stroke-step]");
    if (strokeStepBtn) {
      const step = Number(strokeStepBtn.dataset.strokeStep);
      if (charInspectorState.mode !== "stroke") {
        charInspectorState.mode = "stroke";
        charInspectorState.stepIdx = step;
        renderCharModalBody();
      }
      playStrokeSequence("charStrokeHost", "charStrokeLabel", "data-stroke-step", charInspectorState.char, step, false);
      return;
    }
    if (e.target.id === "btnWriteAnimate" || e.target.closest("[data-write-step]")) {
      const l = getCurrentLesson();
      const wv = l && l.vocab[vocabLabState.writeIdx % l.vocab.length];
      const wchars = wv ? Array.from(wv.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch)) : [];
      const curCh = wchars[vocabLabState.writeCharIdx] || wchars[0];
      const ov = document.getElementById("writeStrokeOverlay");
      const stepBtn = e.target.closest("[data-write-step]");
      if (curCh && ov) {
        ov.classList.remove("hidden");
        if (stepBtn) {
          playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, Number(stepBtn.dataset.writeStep), false, () => ov.classList.add("hidden"));
        } else {
          playStrokeSequence("writeStrokeOverlay", null, "data-write-step", curCh, 0, true, () => ov.classList.add("hidden"));
        }
      }
      return;
    }
    if (e.target.id === "btnCharMiniClear") {
      charInspectorState.strokes = [];
      redrawCharMiniPad();
      return;
    }
    if (e.target.id === "btnCharMiniGhost") {
      charInspectorState.showGhost = !charInspectorState.showGhost;
      renderCharModalBody();
      return;
    }
    if (e.target.id === "btnCharSaveNotebook") {
      const ch = charInspectorState.char;
      const idxData = getCharIndex();
      const ex = idxData.wordExact[ch];
      const rad = idxData.radicalByChar[ch];
      const py = ex ? ex.pinyin : ((idxData.pinyinHints[ch] && idxData.pinyinHints[ch][0]) || (rad ? rad.py : "—"));
      const vi = ex ? ex.vi : (rad ? `Bộ ${rad.hv}: ${rad.vi}` : "Chữ Hán tra nhanh");
      const existingIdx = state.savedWords.findIndex((w) => w.hanzi === ch);
      if (existingIdx >= 0) state.savedWords.splice(existingIdx, 1);
      else {
        state.savedWords.unshift({ hanzi: ch, pinyin: py, vi, source: "Tra chữ nhanh" });
        addXp(5);
      }
      saveState();
      updateHeaderStats();
      renderCharModalBody();
      return;
    }
    if (e.target.id === "btnCharJumpWrite") {
      const vIdx = Number(e.target.dataset.vidx);
      const l = getCurrentLesson();
      if (l && l.vocab[vIdx]) {
        const wchars = Array.from(l.vocab[vIdx].hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
        const cIdx = Math.max(0, wchars.indexOf(charInspectorState.char));
        vocabLabState.writeIdx = vIdx;
        vocabLabState.writeCharIdx = cIdx;
      }
      vocabLabState.subMode = "write";
      state.activeTab = "vocab";
      document.getElementById("charModal").classList.add("hidden");
      saveState();
      renderTabContent();
      return;
    }
    const charJumpBtn = e.target.closest("[data-char-jump-book]");
    if (charJumpBtn) {
      document.getElementById("charModal").classList.add("hidden");
      selectBook(charJumpBtn.dataset.charJumpBook, Number(charJumpBtn.dataset.charJumpLesson), "lesson");
      return;
    }

    // Print Studio A4 controls
    const openPsBtn = e.target.closest("[data-open-print-studio]");
    if (openPsBtn) {
      openPrintStudio(openPsBtn.dataset.openPrintStudio);
      return;
    }
    if (e.target.id === "btnClosePrintStudio" || e.target.id === "printStudioModal") {
      document.getElementById("printStudioModal").classList.add("hidden");
      return;
    }
    if (e.target.id === "btnExecutePrintA4") {
      executePrintA4();
      return;
    }
    const psPropBtn = e.target.closest("[data-ps-prop]");
    if (psPropBtn) {
      printStudioState[psPropBtn.dataset.psProp] = psPropBtn.dataset.psVal;
      renderPrintStudioModal();
      return;
    }

    // Hard Workbook Challenges (Sections 5-7)
    if (e.target.id === "btnJumpHardDrills") {
      const el = document.getElementById("wbHardAnchor");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const hintNoHint = e.target.closest("[data-hint-nohint]");
    if (hintNoHint) {
      const idKey = hintNoHint.dataset.hintNohint;
      hardNoHintUsed[idKey] = !hardNoHintUsed[idKey];
      renderTabContent();
      return;
    }
    const chkNoHint = e.target.closest("[data-check-nohint]");
    if (chkNoHint) {
      const idKey = chkNoHint.dataset.checkNohint;
      const idx = Number(chkNoHint.dataset.idx);
      const prefix = lessonKey(state.bookId, state.lessonNum);
      const item = buildHardWorkbookData(getCurrentLesson(), prefix).noHintItems[idx];
      const inp = document.getElementById("input-" + idKey);
      const userVal = inp ? inp.value : (hardNoHintInputs[idKey] || "");
      hardNoHintInputs[idKey] = userVal;
      const ok = normalizeZh(userVal) === normalizeZh(item.answer);
      if (ok) { addXp(hardNoHintUsed[idKey] ? 8 : 15); speak(item.fullExample); } else playSfx("bad");
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `Đáp án đúng: <strong class="zh">${escapeHtml(item.answer)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>.`
      };
      renderTabContent();
      return;
    }
    const addHTile = e.target.closest("[data-add-htile]");
    if (addHTile) {
      const idKey = addHTile.dataset.addHtile;
      const ti = Number(addHTile.dataset.tileIdx);
      if (!hardScrambleTiles[idKey]) hardScrambleTiles[idKey] = [];
      hardScrambleTiles[idKey].push(ti);
      renderTabContent();
      return;
    }
    const remHTile = e.target.closest("[data-rem-htile]");
    if (remHTile) {
      const idKey = remHTile.dataset.remHtile;
      const pos = Number(remHTile.dataset.pos);
      if (hardScrambleTiles[idKey]) hardScrambleTiles[idKey].splice(pos, 1);
      renderTabContent();
      return;
    }
    const resetHScr = e.target.closest("[data-reset-hscr]");
    if (resetHScr) {
      const idKey = resetHScr.dataset.resetHscr;
      delete hardScrambleTiles[idKey];
      delete drillFeedback[idKey];
      renderTabContent();
      return;
    }
    const chkHScr = e.target.closest("[data-check-hscr]");
    if (chkHScr) {
      const idKey = chkHScr.dataset.checkHscr;
      const idx = Number(chkHScr.dataset.idx);
      const prefix = lessonKey(state.bookId, state.lessonNum);
      const item = buildHardWorkbookData(getCurrentLesson(), prefix).hardScrambleItems[idx];
      const built = (hardScrambleTiles[idKey] || []).map((ti) => item.tiles[ti]).join("");
      const ok = normalizeZh(built) === item.answer;
      if (ok) { addXp(18); speak(item.fullDisplay); } else playSfx("bad");
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `<strong class="zh">${escapeHtml(item.fullDisplay)}</strong> (${escapeHtml(item.pinyin)}) — <em>${escapeHtml(item.vi)}</em>`
      };
      renderTabContent();
      return;
    }
    const hMcqBtn = e.target.closest("[data-hmcq-opt]");
    if (hMcqBtn) {
      const idKey = hMcqBtn.dataset.idkey;
      const idx = Number(hMcqBtn.dataset.idx);
      const oi = Number(hMcqBtn.dataset.hmcqOpt);
      const prefix = lessonKey(state.bookId, state.lessonNum);
      const item = buildHardWorkbookData(getCurrentLesson(), prefix).mcqItems[idx];
      hardMcqChosen[idKey] = oi;
      const ok = Boolean(item.options[oi] && item.options[oi].isFaulty);
      if (ok) addXp(15); else playSfx("bad");
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `Câu sai là: <strong class="zh">${escapeHtml(item.wrong)}</strong> ➔ Sửa đúng: <strong class="zh">${escapeHtml(item.right)}</strong> (${escapeHtml(item.pinyin)}). ${escapeHtml(item.explanation)}`
      };
      renderTabContent();
      return;
    }
    const chkHTrans = e.target.closest("[data-check-htrans]");
    if (chkHTrans) {
      const idKey = chkHTrans.dataset.checkHtrans;
      const idx = Number(chkHTrans.dataset.idx);
      const prefix = lessonKey(state.bookId, state.lessonNum);
      const item = buildHardWorkbookData(getCurrentLesson(), prefix).strictTransItems[idx];
      const inp = document.getElementById("input-" + idKey);
      const userVal = inp ? inp.value : (hardTransInputs[idKey] || "");
      hardTransInputs[idKey] = userVal;
      const ok = normalizeZh(userVal) === normalizeZh(item.cn);
      if (ok) { addXp(20); speak(item.cn); } else playSfx("bad");
      const diffHtml = computeCharDiffHtml(userVal, item.cn);
      drillFeedback[idKey] = {
        status: ok ? "ok" : "bad",
        html: `Đối chiếu từng chữ: <span class="zh" style="font-size:18px;">${diffHtml}</span><br/>Đáp án chuẩn: <strong class="zh">${escapeHtml(item.cn)}</strong> (${escapeHtml(item.pinyin)})`
      };
      renderTabContent();
      return;
    }

    // Settings Modal controls
    if (e.target.closest("#btnOpenSettings")) {
      closeMobileDrawer();
      renderSettingsModal();
      document.getElementById("settingsModal").classList.remove("hidden");
      return;
    }
    if (e.target.id === "btnCloseSettings" || e.target.id === "settingsModal") {
      document.getElementById("settingsModal").classList.add("hidden");
      return;
    }
    const setLangBtn = e.target.closest("[data-set-lang]");
    if (setLangBtn) {
      state.uiLang = setLangBtn.dataset.setLang;
      saveState();
      renderAll();
      renderSettingsModal();
      return;
    }
    const setFontViBtn = e.target.closest("[data-set-fontvi]");
    if (setFontViBtn) {
      state.fontVi = setFontViBtn.dataset.setFontvi;
      saveState();
      applyAppearance();
      renderSettingsModal();
      return;
    }
    const setFontZhBtn = e.target.closest("[data-set-fontzh]");
    if (setFontZhBtn) {
      state.fontZh = setFontZhBtn.dataset.setFontzh;
      saveState();
      applyAppearance();
      renderSettingsModal();
      return;
    }
    const setScaleBtn = e.target.closest("[data-set-scale]");
    if (setScaleBtn) {
      state.fontScale = Number(setScaleBtn.dataset.setScale);
      saveState();
      applyAppearance();
      renderSettingsModal();
      return;
    }
    const setThemeBtn = e.target.closest("[data-set-theme]");
    if (setThemeBtn) {
      state.theme = setThemeBtn.dataset.setTheme;
      saveState();
      applyTheme();
      renderSettingsModal();
      return;
    }
    const setRateBtn = e.target.closest("[data-set-rate]");
    if (setRateBtn) {
      state.speechRate = Number(setRateBtn.dataset.setRate);
      saveState();
      renderSettingsModal();
      if (state.activeTab === "study") renderTabContent();
      return;
    }
    const setStyleBtn = e.target.closest("[data-set-style]");
    if (setStyleBtn) {
      state.uiStyle = setStyleBtn.dataset.setStyle;
      saveState();
      applyAppearance();
      renderSettingsModal();
      return;
    }
    const setSfxBtn = e.target.closest("[data-set-sfx]");
    if (setSfxBtn) {
      state.sfx = state.sfx === false;
      if (state.sfx) playSfx("ok");
      saveState();
      renderSettingsModal();
      return;
    }

    // Focus Mode removed in 3-tier layout (no sidebar); keep safe Tone Color, Roleplay & Floating Player controls
    if (e.target.closest("#btnToggleToneColor")) {
      state.toneColors = !state.toneColors;
      saveState();
      renderTabContent();
      return;
    }
    if (e.target.closest("#btnToggleRoleplay")) {
      stopDialoguePlayback();
      roleplayState.active = !roleplayState.active;
      roleplayState.playing = false;
      roleplayState.turnIdx = 0;
      roleplayState.runId += 1;
      renderTabContent();
      return;
    }
    const rpSpeakerBtn = e.target.closest("[data-rp-speaker]");
    if (rpSpeakerBtn) {
      roleplayState.userSpeaker = rpSpeakerBtn.dataset.rpSpeaker;
      roleplayState.playing = false;
      roleplayState.turnIdx = 0;
      roleplayState.runId += 1;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnRpMask") {
      roleplayState.maskUserText = !roleplayState.maskUserText;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnRpStart") {
      stopDialoguePlayback();
      roleplayState.playing = true;
      roleplayState.turnIdx = 0;
      stepRoleplay();
      return;
    }
    if (e.target.id === "btnRpNext") {
      roleplayState.turnIdx += 1;
      stepRoleplay();
      return;
    }
    if (e.target.id === "btnRpMic") {
      runRoleplayMic();
      return;
    }

    // 4-Part Textbook Texts, Reading Comprehension & Per-Text Dictation controls
    const textPartBtn = e.target.closest("[data-text-part]");
    if (textPartBtn) {
      stopDialoguePlayback(true);
      roleplayState.playing = false; roleplayState.turnIdx = 0; roleplayState.userSpeaker = ""; roleplayState.runId += 1;
      studyTextState.textIdx = Number(textPartBtn.dataset.textPart) || 0;
      studyTextState.subMode = "read";
      studyTextState.showRefInQuiz = false;
      renderTabContent();
      return;
    }
    const textSubBtn = e.target.closest("[data-text-submode]");
    if (textSubBtn) {
      stopDialoguePlayback(true);
      studyTextState.subMode = textSubBtn.dataset.textSubmode;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnToggleTextRef") {
      studyTextState.showRefInQuiz = !studyTextState.showRefInQuiz;
      renderTabContent();
      return;
    }
    if (e.target.id === "btnResetTextQuiz") {
      const l = getCurrentLesson();
      if (l) {
        const prefix = `${lessonKey(state.bookId, l.lesson)}-t${studyTextState.textIdx}-q`;
        Object.keys(studyTextState.quizAnswers).forEach((k) => {
          if (k.startsWith(prefix)) delete studyTextState.quizAnswers[k];
        });
        renderTabContent();
      }
      return;
    }
    const tqBtn = e.target.closest("[data-text-quiz-opt]");
    if (tqBtn) {
      const l = getCurrentLesson();
      const curText = getActiveLessonTexts(l)[studyTextState.textIdx];
      const qi = Number(tqBtn.dataset.qidx);
      const oi = Number(tqBtn.dataset.textQuizOpt);
      if (curText && curText.readingQuiz && curText.readingQuiz[qi]) {
        const qKey = `${lessonKey(state.bookId, l.lesson)}-t${studyTextState.textIdx}-q${qi}`;
        const firstTry = studyTextState.quizAnswers[qKey] === undefined;
        studyTextState.quizAnswers[qKey] = oi;
        const ok = oi === curText.readingQuiz[qi].answerIdx;
        playSfx(ok ? "ok" : "bad");
        if (ok && firstTry) addXp(5);
        renderTabContent();
      }
      return;
    }
    if (e.target.id === "btnToggleTextDictIme") {
      state.dictationIme = !state.dictationIme;
      saveState();
      renderTabContent();
      return;
    }
    const tdCheck = e.target.closest("[data-text-dict-check]");
    if (tdCheck) {
      const dKey = tdCheck.dataset.textDictCheck;
      const di = Number(tdCheck.dataset.didx);
      const lines = getActiveDialogueLines(getCurrentLesson());
      const line = lines[di];
      if (line) {
        const rawVal = (studyTextState.dictInputs[dKey] || "").trim();
        const normUser = normalizeZh(rawVal);
        const normRef = normalizeZh(line.hanzi);
        const normPyUser = rawVal.toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, "");
        const normPyRef = (line.pinyin || "").toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, "");
        const ok = (normUser && normUser === normRef) || (normPyUser && normPyUser === normPyRef);
        playSfx(ok ? "ok" : "bad");
        if (ok) addXp(5);
        const diffHtml = normUser && /[\u4e00-\u9fff]/.test(rawVal)
          ? `Đối chiếu từng chữ: <span class="zh" style="font-size:17px;">${computeCharDiffHtml(rawVal, line.hanzi)}</span>`
          : `<span>Bạn gõ: <strong>${escapeHtml(rawVal || "(trống)")}</strong></span>`;
        studyTextState.dictFeedback[dKey] = {
          status: ok ? "ok" : "bad",
          html: `${diffHtml}<br/>Đáp án: <strong class="zh">${escapeHtml(line.hanzi)}</strong> · <span style="color:var(--primary);">${escapeHtml(line.pinyin)}</span> — <em>${escapeHtml(line.vi)}</em>`,
        };
        renderTabContent();
      }
      return;
    }
    const tdReveal = e.target.closest("[data-text-dict-reveal]");
    if (tdReveal) {
      const dKey = tdReveal.dataset.textDictReveal;
      const di = Number(tdReveal.dataset.didx);
      const lines = getActiveDialogueLines(getCurrentLesson());
      const line = lines[di];
      if (line) {
        studyTextState.dictFeedback[dKey] = {
          status: "info",
          html: `<strong class="zh" style="font-size:17px;">${escapeHtml(line.hanzi)}</strong> · <span style="color:var(--primary);">${escapeHtml(line.pinyin)}</span> — <em>${escapeHtml(line.vi)}</em>`,
        };
        renderTabContent();
      }
      return;
    }

    // Floating Player Bar controls
    if (e.target.id === "btnFpPlay") {
      startOrToggleDialoguePlayback();
      return;
    }
    if (e.target.id === "btnFpStop") {
      stopDialoguePlayback();
      return;
    }
    if (e.target.id === "btnFpPrev") {
      dialoguePlayer.idx = Math.max(0, dialoguePlayer.idx - 1);
      dialoguePlayer.paused = false;
      playCurrentDialogueLine();
      return;
    }
    if (e.target.id === "btnFpNext") {
      const l = getCurrentLesson();
      const activeLines = getActiveDialogueLines(l);
      if (l && dialoguePlayer.idx < activeLines.length - 1) {
        dialoguePlayer.idx += 1;
        dialoguePlayer.paused = false;
        playCurrentDialogueLine();
      } else stopDialoguePlayback();
      return;
    }
    if (e.target.id === "btnToggleRateFp") {
      const order = [1.0, 0.65, 0.85, 1.25];
      const curIdx = order.indexOf(Number(state.speechRate));
      state.speechRate = order[(curIdx + 1) % order.length];
      saveState();
      updateFloatingPlayerBar();
      if (state.activeTab === "study") renderTabContent();
      return;
    }

    // Progress Dashboard & Heatmap controls
    if (e.target.closest("#streakBadge") || e.target.closest("#btnOpenProgressRail")) {
      closeMobileDrawer();
      renderProgressModal();
      document.getElementById("progressModal").classList.remove("hidden");
      return;
    }
    if (e.target.id === "btnCloseProgress" || e.target.id === "progressModal") {
      document.getElementById("progressModal").classList.add("hidden");
      return;
    }
    const progJumpBtn = e.target.closest("[data-prog-jump]");
    if (progJumpBtn) {
      document.getElementById("progressModal").classList.add("hidden");
      selectBook(progJumpBtn.dataset.progJump, 1, "book");
      return;
    }

    // Beginner Study Roadmap Modal controls
    if (e.target.closest("#btnOpenRoadmap")) {
      closeMobileDrawer();
      renderRoadmapModal();
      document.getElementById("roadmapModal").classList.remove("hidden");
      return;
    }
    if (e.target.id === "btnCloseRoadmap" || e.target.id === "roadmapModal") {
      document.getElementById("roadmapModal").classList.add("hidden");
      return;
    }
    const rmActionBtn = e.target.closest("[data-roadmap-action]");
    if (rmActionBtn) {
      const act = rmActionBtn.dataset.roadmapAction;
      document.getElementById("roadmapModal").classList.add("hidden");
      if (act === "tools") {
        const thost = document.getElementById("toolsModalBody");
        if (!window.PINYIN_REF && thost) {
          thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
        } else {
          renderToolsModalBody();
        }
        document.getElementById("toolsModal").classList.remove("hidden");
        if (!window.PINYIN_REF) ensureReferenceData().then(() => renderToolsModalBody());
      } else {
        state.activeTab = act;
        selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
      }
      return;
    }
    const rmBookBtn = e.target.closest("[data-roadmap-book]");
    if (rmBookBtn) {
      document.getElementById("roadmapModal").classList.add("hidden");
      selectBook(rmBookBtn.dataset.roadmapBook, 1, "book");
      return;
    }

    // Reference Tools Modal controls
    if (e.target.closest("#btnOpenTools")) {
      closeMobileDrawer();
      const thost = document.getElementById("toolsModalBody");
      if (!window.PINYIN_REF && thost) {
        thost.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải bảng Pinyin &amp; Bộ thủ...</div>';
        document.getElementById("toolsModal").classList.remove("hidden");
        ensureReferenceData().then(() => renderToolsModalBody());
      } else {
        renderToolsModalBody();
        document.getElementById("toolsModal").classList.remove("hidden");
      }
      return;
    }
    if (e.target.id === "btnCloseTools" || e.target.id === "toolsModal") {
      document.getElementById("toolsModal").classList.add("hidden");
      return;
    }
    const toolsTabBtn = e.target.closest("[data-tools-tab]");
    if (toolsTabBtn) {
      toolsState.tab = toolsTabBtn.dataset.toolsTab;
      renderToolsModalBody();
      return;
    }
    const pickSylBtn = e.target.closest("[data-pick-syl]");
    if (pickSylBtn) {
      const syl = pickSylBtn.dataset.pickSyl;
      toolsState.selectedSyl = syl;
      const insp = document.getElementById("pinyinInspectorHost");
      if (insp) insp.innerHTML = renderPinyinInspectorHtml();
      const grid = document.getElementById("pinyinGridHost");
      if (grid) grid.innerHTML = renderPinyinGridHtml();
      const entry = getPinyinRef().syllables[syl];
      const ch = entry ? firstPlayableChar(entry[2]) : "";
      if (ch) speak(ch);
      return;
    }
    const pyGrpBtn = e.target.closest("[data-py-group]");
    if (pyGrpBtn) {
      toolsState.pinyinGroup = pyGrpBtn.dataset.pyGroup;
      renderToolsModalBody();
      return;
    }
    const radStrokeBtn = e.target.closest("[data-rad-stroke]");
    if (radStrokeBtn) {
      toolsState.radicalStrokes = radStrokeBtn.dataset.radStroke;
      document.querySelectorAll("[data-rad-stroke]").forEach((b) => {
        b.classList.toggle("primary", b.dataset.radStroke === toolsState.radicalStrokes);
      });
      const host = document.getElementById("radicalsGridHost");
      if (host) host.innerHTML = renderRadicalsGridHtml();
      return;
    }

    // Search Modal controls
    if (e.target.closest("#btnOpenSearch")) {
      closeMobileDrawer();
      document.getElementById("searchModal").classList.remove("hidden");
      const sInp = document.getElementById("searchInput");
      sInp.value = "";
      renderSearchResults("");
      sInp.focus();
      if (!window.EXTENDED_DICT || BOOK_ORDER.some((id) => !curriculum[id])) {
        Promise.all([ensureExtendedDict(), ensureAllBooksLoaded()]).then(() => {
          if (!document.getElementById("searchModal").classList.contains("hidden")) {
            renderSearchResults(sInp.value || "");
          }
        });
      }
      return;
    }
    if (e.target.id === "btnCloseSearch" || e.target.id === "searchModal") {
      document.getElementById("searchModal").classList.add("hidden");
      return;
    }
    const jumpBtn = e.target.closest("[data-jump-book]");
    if (jumpBtn) {
      document.getElementById("searchModal").classList.add("hidden");
      selectBook(jumpBtn.dataset.jumpBook, Number(jumpBtn.dataset.jumpLesson), "lesson");
      return;
    }

    // Mixed Review ("Tổng ôn") Modal controls
    const openMixedBtn = e.target.closest("#btnOpenMixedReview, #btnOpenMixedReviewInline, [data-open-mixed-book]");
    if (openMixedBtn) {
      closeMobileDrawer();
      mixedReviewState.modalBookId = openMixedBtn.dataset?.openMixedBook || state.bookId || "hsk1";
      renderMixedReviewModal();
      document.getElementById("mixedReviewModal").classList.remove("hidden");
      if (!curriculum[mixedReviewState.modalBookId]) {
        ensureBookLoaded(mixedReviewState.modalBookId).then(() => renderMixedReviewModal());
      }
      return;
    }
    if (e.target.id === "btnCloseMixedReview" || e.target.id === "mixedReviewModal") {
      document.getElementById("mixedReviewModal").classList.add("hidden");
      return;
    }
    const mrBookBtn = e.target.closest("[data-mr-book]");
    if (mrBookBtn) {
      mixedReviewState.modalBookId = mrBookBtn.dataset.mrBook;
      renderMixedReviewModal();
      if (!curriculum[mixedReviewState.modalBookId]) {
        ensureBookLoaded(mixedReviewState.modalBookId).then(() => renderMixedReviewModal());
      }
      return;
    }
    const mrModeBtn = e.target.closest("[data-mr-mode]");
    if (mrModeBtn) {
      mixedReviewState.startMode = mrModeBtn.dataset.mrMode;
      renderMixedReviewModal();
      return;
    }
    if (e.target.id === "btnMrSelectAllBook" || e.target.id === "btnMrClearBook") {
      const bId = mixedReviewState.modalBookId || "hsk1";
      const b = curriculum[bId];
      const val = e.target.id === "btnMrSelectAllBook";
      if (b && Array.isArray(b.lessons)) {
        b.lessons.forEach((ls) => {
          const k = lessonKey(bId, ls.lesson);
          if (val) mixedReviewState.selectedKeys[k] = true;
          else delete mixedReviewState.selectedKeys[k];
        });
      }
      renderMixedReviewModal();
      return;
    }
    if (e.target.id === "btnMrClearAll") {
      mixedReviewState.selectedKeys = {};
      renderMixedReviewModal();
      return;
    }
    if (e.target.id === "btnStartMixedReview") {
      const { selectedKeys, uniqueWords } = computeMixedReviewSelection();
      if (!selectedKeys.length || !uniqueWords.length) return;
      stopDialoguePlayback(true);
      stopFcAutoplay();
      mixedReviewState.active = true;
      mixedReviewState.words = shuffleArr(uniqueWords);
      mixedReviewState.lessonCount = selectedKeys.length;
      mixedReviewState.title = `Tổng ôn ${selectedKeys.length} bài`;
      vocabLabState.subMode = mixedReviewState.startMode || "quiz";
      resetVocabLabForLesson();
      state.activeTab = "vocab";
      state.view = "lesson";
      document.getElementById("mixedReviewModal").classList.add("hidden");
      renderAll();
      Promise.all([ensureVocabImages(), ensureHanVietData()]).then(() => {
        if (state.view === "lesson" && state.activeTab === "vocab") renderTabContent();
      });
      return;
    }
    if (e.target.id === "btnExitMixedReview") {
      mixedReviewState.active = false;
      resetVocabLabForLesson();
      renderTabContent();
      return;
    }

    // Notebook Modal controls
    if (e.target.closest("#btnOpenNotebook")) {
      closeMobileDrawer();
      renderNotebook();
      document.getElementById("notebookModal").classList.remove("hidden");
      return;
    }
    if (e.target.id === "btnCloseNotebook" || e.target.id === "notebookModal") {
      document.getElementById("notebookModal").classList.add("hidden");
      return;
    }
    if (e.target.id === "btnPrintNotebook") {
      printNotebookA4();
      return;
    }
    const delNb = e.target.closest("[data-del-notebook]");
    if (delNb) {
      const kind = delNb.dataset.delNotebook;
      const idx = Number(delNb.dataset.idx);
      if (kind === "custom") state.customWords.splice(idx, 1);
      else state.savedWords.splice(idx, 1);
      saveState();
      updateHeaderStats();
      renderNotebook();
      if (state.activeTab === "study" || state.activeTab === "vocab") renderTabContent();
      return;
    }
  });
  document.addEventListener("input", (e) => {
    if (!e.target) return;
    if (e.target.dataset && e.target.dataset.pinyinIme === "true") {
      bindPinyinIme(e.target);
    }
    if (e.target.id === "recallInput") {
      vocabLabState.recallInput = e.target.value;
    } else if (e.target.id === "typingInput") {
      vocabLabState.typingInput = e.target.value;
    } else if (e.target.id === "toolsPinyinSandbox") {
      toolsState.sandboxText = e.target.value;
    } else if (e.target.id === "pinyinSearchInput") {
      toolsState.pinyinSearch = e.target.value;
      const grid = document.getElementById("pinyinGridHost");
      if (grid) grid.innerHTML = renderPinyinGridHtml();
    } else if (e.target.id === "radicalSearchInput") {
      toolsState.radicalSearch = e.target.value;
      const host = document.getElementById("radicalsGridHost");
      if (host) host.innerHTML = renderRadicalsGridHtml();
    } else if (e.target.id === "psCustomTextarea") {
      printStudioState.customText = e.target.value;
      const pv = document.getElementById("printPreviewHost");
      if (pv) pv.innerHTML = buildPrintWorksheetHtml();
    } else if (e.target.dataset && e.target.dataset.nohintInput) {
      hardNoHintInputs[e.target.dataset.nohintInput] = e.target.value;
    } else if (e.target.dataset && e.target.dataset.htransInput) {
      hardTransInputs[e.target.dataset.htransInput] = e.target.value;
    } else if (e.target.dataset && e.target.dataset.textDictInput) {
      studyTextState.dictInputs[e.target.dataset.textDictInput] = e.target.value;
    } else if (e.target.id === "shDictInput") {
      shadowingState.dictInput = e.target.value;
      if (shadowingState.dictErrorMsg && normalizeZh(e.target.value)) {
        shadowingState.dictErrorMsg = "";
        const errEl = document.getElementById("shDictErr");
        if (errEl) errEl.remove();
        e.target.setAttribute("aria-invalid", "false");
        e.target.setAttribute("aria-describedby", "shDictHelp");
      }
    } else if (e.target.id === "shSeekRange") {
      shSeekTo(Number(e.target.value), shadowingState.playing);
    } else if (e.target.dataset && e.target.dataset.exInputQ) {
      if (examState.submitted) return;
      const qn = Number(e.target.dataset.exInputQ);
      const val = e.target.value;
      examState.answers[qn] = val;
      const ed = getActiveExamData();
      const allEd = ed ? flattenExamQuestions(ed) : [];
      const cntEl = document.getElementById(`exEssayCount-${qn}`);
      if (cntEl) {
        const entry = allEd.find((it) => it.qNum === qn);
        const minC = Math.max(20, Number(entry?.item?.minChars) || 80);
        const chars = countHanziChars(val);
        cntEl.textContent = `Đã viết: ${chars} / ${minC} chữ Hán`;
        cntEl.style.color = chars >= minC ? "var(--success)" : "var(--ink-700)";
      }
      const kwEl = document.getElementById(`exKwStatus-${qn}`);
      if (kwEl) {
        const entry = allEd.find((it) => it.qNum === qn);
        const kw = String(entry?.item?.keyword || "");
        const ok = kw && normalizeZh(val).includes(normalizeZh(kw));
        kwEl.textContent = ok ? `✓ Đã dùng từ "${kw}"` : `Gõ 1 câu hoàn chỉnh có chứa "${kw}"`;
        kwEl.style.color = ok ? "var(--success)" : "var(--ink-500-aa)";
      }
      const jBtn = document.querySelector(`[data-ex-jump="${qn}"]`);
      if (jBtn) jBtn.classList.toggle("filled", String(val || "").trim().length > 0);
      if (allEd.length) {
        const totalAnswered = allEd.filter((it) => isExAnswered(it.qNum, it.qType)).length;
        const scEl = document.getElementById("exSheetCounter");
        if (scEl) scEl.textContent = `${totalAnswered}/${allEd.length}`;
        const sfEl = document.getElementById("exSheetFilledText");
        if (sfEl) sfEl.textContent = `Đã điền: ${totalAnswered}/${allEd.length}`;
        const secItems = allEd.filter((it) => it.secId === examState.activeSectionId);
        const secDoneN = secItems.filter((it) => isExAnswered(it.qNum, it.qType)).length;
        const secCntEl = document.getElementById(`exSecCount-${examState.activeSectionId}`);
        if (secCntEl) secCntEl.textContent = `${secDoneN}/${secItems.length}`;
      }
      scheduleSaveExamDraft();
    }
  });
  document.addEventListener("change", (e) => {
    if (!e.target) return;
    if (e.target.id === "psColsSel") {
      printStudioState.cols = Number(e.target.value);
      const pv = document.getElementById("printPreviewHost");
      if (pv) pv.innerHTML = buildPrintWorksheetHtml();
    } else if (e.target.id === "psFadedSel") {
      printStudioState.fadedCols = Number(e.target.value);
      const pv = document.getElementById("printPreviewHost");
      if (pv) pv.innerHTML = buildPrintWorksheetHtml();
    } else if (e.target.dataset && e.target.dataset.psChk) {
      printStudioState[e.target.dataset.psChk] = Boolean(e.target.checked);
      const pv = document.getElementById("printPreviewHost");
      if (pv) pv.innerHTML = buildPrintWorksheetHtml();
    } else if (e.target.dataset && e.target.dataset.mrLesson) {
      const lk = e.target.dataset.mrLesson;
      if (e.target.checked) mixedReviewState.selectedKeys[lk] = true;
      else delete mixedReviewState.selectedKeys[lk];
      renderMixedReviewModal();
    } else if (e.target.dataset && e.target.dataset.onboardChk) {
      if (!state.onboardingChecks) state.onboardingChecks = {};
      state.onboardingChecks[e.target.dataset.onboardChk] = Boolean(e.target.checked);
      saveState();
      renderStarterGuideBanner();
      renderRoadmapModal();
    } else if (e.target.id === "vocabImgFileInput") {
      const file = e.target.files && e.target.files[0];
      if (file && vocabImgTargetHanzi) {
        resizeImageFileToDataUrl(file, 320, (dataUrl) => {
          if (!state.customWordImages) state.customWordImages = {};
          state.customWordImages[vocabImgTargetHanzi] = dataUrl;
          saveState();
          openVocabImgModal(vocabImgTargetHanzi);
          renderTabContent();
        });
      }
      e.target.value = "";
    }
  });
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1024px)").matches) closeMobileDrawer();
    if (state.activeTab === "study" && memoState.open) redrawStudyMemo();
  });
  window.addEventListener("beforeunload", flushExamDraftNow);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushExamDraftNow();
  });
  document.getElementById("searchInput").addEventListener("input", (e) => {
    renderSearchResults(e.target.value);
  });
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "feedbackMessage") {
      feedbackUiState.message = e.target.value;
      const cntEl = document.getElementById("fbCharCount");
      if (cntEl) cntEl.textContent = `${e.target.value.length} / 2000 ký tự`;
    } else if (e.target && e.target.id === "feedbackContact") {
      feedbackUiState.contact = e.target.value;
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "feedbackForm") {
      e.preventDefault();
      if (!feedbackUiState.busy) submitUserFeedback();
      return;
    }
    if (e.target && e.target.id === "authForm") {
      e.preventDefault();
      if (authUiState.busy) return;
      const email = (document.getElementById("authEmail")?.value || "").trim();
      const password = document.getElementById("authPassword")?.value || "";
      if (!email || password.length < 6) {
        authUiState.msg = { type: "bad", text: "Vui lòng nhập email hợp lệ và mật khẩu từ 6 ký tự trở lên." };
        renderAuthModalBody();
        return;
      }
      if (authUiState.mode === "signup") {
        const displayName = (document.getElementById("authDisplayName")?.value || "").trim();
        authSignUp(displayName, email, password);
      } else {
        authSignIn(email, password);
      }
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target && e.target.id === "importBackupInput") {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          const incoming = parsed.state || parsed;
          if (!incoming || typeof incoming !== "object" || (!incoming.dailyXp && !incoming.completed && typeof incoming.xp !== "number")) {
            throw new Error("Tệp sao lưu không hợp lệ.");
          }
          mergeProgressState(state, incoming);
          saveState();
          renderAll();
          authUiState.msg = { type: "ok", text: "Đã khôi phục tiến độ từ tệp sao lưu!" };
        } catch (err) {
          authUiState.msg = { type: "bad", text: "Không đọc được tệp sao lưu (.json)." };
        }
        renderAuthModalBody();
      };
      reader.readAsText(file);
    }
  });
  document.getElementById("customWordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const hz = document.getElementById("cwHanzi").value.trim();
    const py = document.getElementById("cwPinyin").value.trim();
    const vi = document.getElementById("cwMeaning").value.trim();
    if (!hz || !py || !vi) return;
    state.customWords.unshift({ hanzi: hz, pinyin: py, vi, source: "Tự thêm" });
    document.getElementById("cwHanzi").value = "";
    document.getElementById("cwPinyin").value = "";
    document.getElementById("cwMeaning").value = "";
    saveState();
    updateHeaderStats();
    renderNotebook();
  });
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      document.getElementById("searchModal").classList.remove("hidden");
      const sInp = document.getElementById("searchInput");
      renderSearchResults(sInp.value || "");
      sInp.focus();
      if (!window.EXTENDED_DICT || BOOK_ORDER.some((id) => !curriculum[id])) {
        Promise.all([ensureExtendedDict(), ensureAllBooksLoaded()]).then(() => {
          if (!document.getElementById("searchModal").classList.contains("hidden")) {
            renderSearchResults(sInp.value || "");
          }
        });
      }
    } else if (e.key === "Escape") {
      stopStrokeAnim();
      closeWordPeekPopover();
      document.getElementById("searchModal").classList.add("hidden");
      document.getElementById("notebookModal").classList.add("hidden");
      document.getElementById("toolsModal").classList.add("hidden");
      document.getElementById("charModal").classList.add("hidden");
      document.getElementById("printStudioModal").classList.add("hidden");
      document.getElementById("settingsModal").classList.add("hidden");
      document.getElementById("progressModal").classList.add("hidden");
      document.getElementById("roadmapModal").classList.add("hidden");
      document.getElementById("vocabImgModal").classList.add("hidden");
      document.getElementById("mixedReviewModal").classList.add("hidden");
      document.getElementById("exImgLightbox")?.classList.add("hidden");
      document.getElementById("authModal").classList.add("hidden");
      document.getElementById("feedbackModal").classList.add("hidden");
      closeMobileDrawer();
    } else if (e.key === "Enter" && e.target && e.target.id === "shDictInput") {
      e.preventDefault();
      if (shadowingState.dictChecked) shFinishOrNextDictation();
      else shCheckDictation();
    } else if ((e.key === "Enter" || e.code === "Space") && e.target && e.target.closest && e.target.closest("[data-sh-line]") && !e.target.closest("button") && tag !== "input" && tag !== "textarea") {
      e.preventDefault();
      const row = e.target.closest("[data-sh-line]");
      shJumpToLine(Number(row.dataset.shLine), true);
    } else if (state.view === "shadowing" && shadowingState.subView === "studio" && tag !== "input" && tag !== "textarea") {
      if (e.code === "Space") {
        e.preventDefault();
        shTogglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        shPrevLine();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        shNextLine();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        shReplayCurrentLine();
      } else if (e.key.toLowerCase() === "p") {
        shadowingState.showPinyin = !shadowingState.showPinyin;
        syncShadowingControlsUi();
        renderShadowingRightPane();
      } else if (e.key.toLowerCase() === "v") {
        shadowingState.showVi = !shadowingState.showVi;
        syncShadowingControlsUi();
        renderShadowingRightPane();
      }
    } else if (/^[1-4]$/.test(e.key) && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "quiz" && vocabLabState.quizChosen === null && !vocabLabState.quizFinished) {
      const optBtn = document.querySelector(`[data-quiz-opt="${Number(e.key) - 1}"]`);
      if (optBtn) optBtn.click();
    } else if (e.key === "Enter" && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "quiz" && vocabLabState.quizChosen !== null) {
      const nb = document.getElementById("btnQuizNext");
      if (nb) nb.click();
    } else if (e.key === "Enter" && e.target && e.target.id === "typingInput") {
      e.preventDefault();
      const btn = document.getElementById(vocabLabState.typingFeedback ? "btnTypingNext" : "btnTypingCheck");
      if (btn) btn.click();
    } else if (e.key === "Enter" && tag !== "input" && tag !== "textarea" && state.activeTab === "vocab" && vocabLabState.subMode === "typing" && vocabLabState.typingFeedback) {
      const nextTp = document.getElementById("btnTypingNext");
      if (nextTp) nextTp.click();
    } else if (tag !== "input" && tag !== "textarea" && state.view === "lesson" && state.activeTab === "vocab" && vocabLabState.subMode === "flashcard") {
      if (e.code === "Space") {
        e.preventDefault();
        touchStudyDay();
        vocabLabState.flipped = !vocabLabState.flipped;
        const cardEl = document.getElementById("flashcardBox");
        if (cardEl) {
          cardEl.classList.toggle("flipped", vocabLabState.flipped);
          if (vocabLabState.flipped) startFlashcardStrokeAnimation(260);
          else stopFcStrokeAnim();
        }
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        document.getElementById("btnFcPrev")?.click();
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        document.getElementById("btnFcNext")?.click();
      } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "x") {
        document.querySelector('[data-fc-rate="hard"]')?.click();
      } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "z") {
        document.querySelector('[data-fc-rate="easy"]')?.click();
      }
    }
  });
  // Boot
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }
  touchStudyDay(true);
  saveState(true);
  renderAll();
  if (state.view !== "home" && state.bookId !== "hsk1" && (!curriculum[state.bookId] || !(window.TEXTBOOK_TEXTS && window.TEXTBOOK_TEXTS[`${state.bookId}-1`]))) {
    ensureBookLoaded(state.bookId).then(() => renderAll());
  }
  if (state.view === "lesson" && state.activeTab === "vocab" && !window.VOCAB_IMAGE_MAP) {
    ensureVocabImages().then((ok) => {
      if (ok && state.view === "lesson" && state.activeTab === "vocab") renderTabContent();
    });
  }
  if (state.view === "exams") {
    openExamsView();
  }
  if (authSession && authSession.access_token) {
    pullAndMergeCloudProgress().catch(() => {});
  }
}

// Khởi chạy ứng dụng: gọi các initXxx theo đúng thứ tự các câu lệnh trong bản app.js một hàm cũ.
// (ui.js, home.js, exams.js không có lệnh chạy ngay nên không có initXxx.)
function initHoanguApp() {
  initCore();
  initLesson();
  initTools();
  initCloud();
  initShadowing();
  initMain();
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHoanguApp);
} else {
  initHoanguApp();
}
