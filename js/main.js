// Tiếng Trung Dễ Hiểu · js/main.js — Khởi chạy: initMain (event delegation: listener click gọi lần lượt các hàm handleXxxClick nằm cuối tệp của từng mảng (cloud, tools, shadowing, exams, home, lesson, vocab, workbook) cùng handleViewClick/handleQuickModalClick ở tệp này; input/change/submit/keydown, resize, beforeunload, visibilitychange; các lệnh Boot cuối) và initHoanguApp gọi lần lượt các hàm initXxx đúng thứ tự cũ lúc DOMContentLoaded.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: setView, bindPinyinIme, vocabLabState, toolsState, printStudioState, hardNoHintInputs … (+20)
//   - ui.js: closeMobileDrawer, updateHeaderStats
//   - home.js: handleHomeNavClick
//   - lesson.js: handleStudyAudioClick, handleStudyControlsClick, handleLessonFooterClick, handleRoleplayClick, handleStudyTextClick, handleFloatingPlayerClick … (+1)
//   - vocab.js: handleVocabLabClick, handleWriteRecallClick, handleMixedReviewClick, renderMixedReviewModal
//   - workbook.js: handleWorkbookClick, handleHardWorkbookClick
//   - tools.js: handlePlacementClick, handlePlacementKeydown, openPlacementModal, closePlacementModal (phiếu 011),
//     openDailyReviewModal, closeDailyReviewModal, handleDailyReviewClick, handleDailyReviewKeydown, resetDailyReviewSession (phiếu 014), handleWordPeekClick, handleSaveWordClick, handleMemoClick, handleCharModalClick, handlePrintStudioClick, handleSettingsClick … (+17)
//   - cloud.js: handleFeedbackClick, handleAuthClick, feedbackUiState, submitUserFeedback, authUiState, renderAuthModalBody … (+6),
//     handleCloudOnline, handleCloudOffline, handleCloudVisibility, flushCloudSyncOnUnload (phiếu 005)
//   - mistakes.js: handleMistakeClick, handleMistakeKeydown, closeMistakeModal, resetMistakeSession (phiếu 016)
//   - ai.js: initAiTutor, handleAiTutorClick, handleAiTutorKeydown, closeAiTutorPanel, syncAiNetworkStatus (phiếu 015)
//   - shadowing.js: handleShadowingClick, shadowingState, shSeekTo, shFinishOrNextDictation, shCheckDictation, shJumpToLine … (+7)
//   - exams.js: handleExamsClick, examState, getActiveExamData, flattenExamQuestions, countHanziChars, isExAnswered … (+3)
"use strict";

// ===== Xử lý click chung (các mảng khác nằm cuối tệp của mảng đó, xem AGENTS.md mục 2b) =====
// Click: chuyển trang chính bằng nút [data-view].
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleViewClick(e) {
  const viewBtn = e.target.closest("[data-view]");
  if (viewBtn) {
    setView(viewBtn.dataset.view);
    return true;
  }
  return false;
}

// Click: nút tắt [data-open-modal] (bấm hộ nút mở cửa sổ tương ứng).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleQuickModalClick(e) {
  const quickModalBtn = e.target.closest("[data-open-modal]");
  if (quickModalBtn) {
    const targetMap = { roadmap: "btnOpenRoadmap", tools: "btnOpenTools", search: "btnOpenSearch", feedback: "btnOpenFeedback", mixed: "btnOpenMixedReview", notebook: "btnOpenNotebook", settings: "btnOpenSettings", progress: "btnOpenProgressRail", more: "btnMobileNav" };
    if (quickModalBtn.dataset.openModal === "placement") {
      openPlacementModal();
      return true;
    }
    if (quickModalBtn.dataset.openModal === "daily-review") {
      openDailyReviewModal();
      return true;
    }
    const targetEl = document.getElementById(targetMap[quickModalBtn.dataset.openModal]);
    if (targetEl) targetEl.click();
    return true;
  }
  return false;
}

// Event delegation + các lệnh Boot cuối. Chạy sau cùng trong initHoanguApp().
function initMain() {
  /* Event Delegation */
  document.addEventListener("click", (e) => {
    // Mỗi hàm handleXxxClick trả về true khi đã xử lý cú bấm. Thứ tự gọi = thứ tự khối if cũ, KHÔNG được đảo.
    if (handleFeedbackClick(e)) return;
    if (handleAuthClick(e)) return;
    if (handleWordPeekClick(e)) return;
    if (handleAiTutorClick(e)) return;
    if (handleViewClick(e)) return;
    if (handleShadowingClick(e)) return;
    if (handleQuickModalClick(e)) return;
    if (handleExamsClick(e)) return;
    if (handleHomeNavClick(e)) return;
    if (handleStudyAudioClick(e)) return;
    if (handleVocabLabClick(e)) return;
    if (handleStudyControlsClick(e)) return;
    if (handleWriteRecallClick(e)) return;
    if (handleLessonFooterClick(e)) return;
    if (handleSaveWordClick(e)) return;
    if (handleWorkbookClick(e)) return;
    if (handleMemoClick(e)) return;
    if (handleCharModalClick(e)) return;
    if (handlePrintStudioClick(e)) return;
    if (handleHardWorkbookClick(e)) return;
    if (handleSettingsClick(e)) return;
    if (handleRoleplayClick(e)) return;
    if (handleStudyTextClick(e)) return;
    if (handleFloatingPlayerClick(e)) return;
    if (handleProgressClick(e)) return;
    if (handleRoadmapClick(e)) return;
    if (handlePlacementClick(e)) return;
    if (handleDailyReviewClick(e)) return;
    if (handleMistakeClick(e)) return;
    if (handleRefToolsClick(e)) return;
    if (handleSearchClick(e)) return;
    if (handleMixedReviewClick(e)) return;
    if (handleNotebookClick(e)) return;
    if (handleToneLabClick(e)) return;
    if (handleReaderClick(e)) return;
    if (handleWeeklyClick(e)) return;
    if (handleNudgeClick(e)) return;
    if (handleShortcutClick(e)) return;
    if (handleGamesClick(e)) return;
    if (handleWordBankClick(e)) return;
    if (handleLessonQuizClick(e)) return;
    if (handleDuaVitClick(e)) return;
    if (handleTeamGameClick(e)) return;
    if (handleLoiDaiClick(e)) return;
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
    } else if (e.target.id === "shSearchInput") {
      handleShadowingSearchInput(e.target.value);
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
  window.addEventListener("beforeunload", () => {
    flushExamDraftNow();
    flushCloudSyncOnUnload();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushExamDraftNow();
    handleCloudVisibility(document.visibilityState !== "hidden");
  });
  // Đồng bộ cloud (phiếu 005): có mạng lại thì tự gửi phần tiến độ đang chờ, mất mạng thì báo trong cửa sổ Tài khoản.
  window.addEventListener("online", () => {
    handleCloudOnline();
    syncAiNetworkStatus();
  });
  window.addEventListener("offline", () => {
    handleCloudOffline();
    syncAiNetworkStatus();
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
    if (e.target && e.target.id === "goalExamDate") {
      setGoal({ examDate: e.target.value });
      renderSettingsModal();
      if (state.view === "home") renderHomeView();
      return;
    }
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
          resetDailyReviewSession();
          resetMistakeSession();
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
    if (handlePlacementKeydown(e)) return;
    if (handleDailyReviewKeydown(e)) return;
    if (handleMistakeKeydown(e)) return;
    if (handleAiTutorKeydown(e)) return;
    if (handleShortcutKeydown(e)) return;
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
      closePlacementModal();
      closeDailyReviewModal();
      closeMistakeModal();
      closeToneLabModal();
      closeReaderModal();
      closeShortcutHelp();
      closeHvGameModal();
      closeWordBankModal();
      closeDuaVitModal();
      closeTeamGameModal();
      closeLoiDaiModal();
      closeAiTutorPanel();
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
  // PWA (phiếu 007): chỉ đăng ký trên bản web (HTTPS) hoặc máy thử localhost; file:// không đụng tới.
  // Bản mới tự có ở lần mở sau (sw.js lấy mạng trước), không tự tải lại trang khi học viên đang học/thi.
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    const registerSw = () => navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
    if (document.readyState === "complete") registerSw();
    else window.addEventListener("load", registerSw, { once: true });
  }
}

// Khởi chạy ứng dụng: gọi các initXxx theo đúng thứ tự các câu lệnh trong bản app.js một hàm cũ.
// (ui.js, home.js, vocab.js, workbook.js, exams.js không có lệnh chạy ngay nên không có initXxx.)
function initHoanguApp() {
  initCore();
  initLesson();
  initTools();
  initCloud();
  initAiTutor();
  initShadowing();
  initTones();
  initReader();
  initWeekly();
  initNudge();
  initGames();
  initWordBank();
  initLessonQuiz();
  initDuaVit();
  initTeamGame();
  initLoiDai();
  initMain();
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHoanguApp);
} else {
  initHoanguApp();
}
