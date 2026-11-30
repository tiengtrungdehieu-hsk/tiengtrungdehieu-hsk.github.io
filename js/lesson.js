// Tiếng Trung Dễ Hiểu · js/lesson.js — Năm tab trong bài: Bài khóa (renderStudyTab), Ngữ pháp, Từ vựng (renderVocabLabTab + 6 chế độ), Tổng ôn nhiều bài, Bài tập (renderWorkbookTab, tdhAcc), Kỹ năng, bảng viết (writeStore, redrawWritePad). Cuối tệp: xử lý click của mảng này (handleStudyAudioClick, handleVocabLabClick, handleStudyControlsClick, handleWriteRecallClick, handleLessonFooterClick, handleWorkbookClick, handleHardWorkbookClick, handleRoleplayClick, handleStudyTextClick, handleFloatingPlayerClick, handleMixedReviewClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: getCurrentBook, lessonKey, getActiveLessonTexts, studyTextState, roleplayState, escapeHtml … (+57)
//   - ui.js: applyAppearance, applyTheme, closeMobileDrawer
//   - home.js: renderRubyHanzi, isWordSaved
//   - tools.js: renderDictClickableChinese, memoKey, stopFcStrokeAnim, getCharStrokeData, buildStrokeStepStripHtml, startFlashcardStrokeAnimation … (+1)
"use strict";

function renderStudyTab(l) {
  const b = getCurrentBook();
  const mKey = lessonKey(b.id, l.lesson);
  const lessonTexts = getActiveLessonTexts(l);
  if (studyTextState.textIdx >= lessonTexts.length) studyTextState.textIdx = 0;
  const curText = lessonTexts[studyTextState.textIdx] || lessonTexts[0];
  const activeLines = curText.lines || [];
  const uniqueSpeakers = [];
  activeLines.forEach((d) => { if (!uniqueSpeakers.includes(d.speaker)) uniqueSpeakers.push(d.speaker); });
  if (roleplayState.active && (!roleplayState.userSpeaker || !uniqueSpeakers.includes(roleplayState.userSpeaker))) {
    roleplayState.userSpeaker = uniqueSpeakers[0] || "";
  }

  const dialoguesHtml = activeLines.map((d, i) => {
    const isRpUserTurn = roleplayState.active && roleplayState.playing && roleplayState.turnIdx === i && d.speaker === roleplayState.userSpeaker;
    const isRpUserRole = roleplayState.active && d.speaker === roleplayState.userSpeaker;
    const shouldMask = isRpUserRole && roleplayState.maskUserText;
    return `
            <div class="dialogue-row ${curText.isNarrative ? "narrative-row" : ""} ${isRpUserTurn ? "user-turn" : ""}" data-d-idx="${i}">
              <div class="speaker-badge">${escapeHtml(curText.isNarrative ? `Câu ${i + 1}` : d.speaker)}${isRpUserRole ? " (Bạn)" : ""}</div>
              <div class="dialogue-body">
                ${(() => {
            const rubyHtml = (state.showPinyin !== false && !shouldMask) ? renderRubyHanzi(d.hanzi, d.pinyin) : "";
            return rubyHtml
              ? `<div class="dialogue-zh tdh-has-ruby">${rubyHtml}</div>`
              : `<div class="dialogue-zh ${shouldMask ? "masked-role-text" : ""}">${renderColoredHanzi(d.hanzi, d.pinyin)}</div>
                <div class="dialogue-py ${state.showPinyin ? "" : "hidden"} ${shouldMask ? "masked-role-text" : ""}">${renderColoredPinyin(d.pinyin)}</div>`;
          })()}
                <div class="dialogue-vi reading-inline-vi ${state.showVi ? "" : "hidden"}">${escapeHtml(d.vi)}</div>
                ${isRpUserTurn ? `
                  <div class="roleplay-turn-box">
                    <span style="font-size:12.5px;font-weight:800;color:var(--accent);">Đến lượt bạn nói!</span>
                    <button type="button" class="btn-pill primary" id="btnRpMic">${roleplayState.micListening ? "Đang nghe..." : "Đọc bằng Mic"}</button>
                    <button type="button" class="btn-pill" id="btnRpNext">✓ Đã đọc → Câu tiếp</button>
                    ${roleplayState.micResult ? `<span style="font-size:12.5px;font-weight:700;color:var(--primary);">${escapeHtml(roleplayState.micResult)}</span>` : ""}
                  </div>
                ` : ""}
              </div>
              <div class="toolbar-row" style="flex-shrink:0;">
                <button class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" title="Nghe câu này" aria-label="Nghe câu này">${ico("volume")}</button>
                <button class="audio-btn loop-btn" data-loop-line="${i}" title="Lặp lại câu này" aria-label="Lặp lại câu này">${ico("repeat")}</button>
              </div>
            </div>
          `;
  }).join("");

  // Build Reading Comprehension HTML for current Bài khóa
  const rqList = Array.isArray(curText.readingQuiz) ? curText.readingQuiz : [];
  let rqCorrect = 0, rqAnswered = 0;
  rqList.forEach((q, qi) => {
    const qKey = `${mKey}-t${studyTextState.textIdx}-q${qi}`;
    if (studyTextState.quizAnswers[qKey] !== undefined) {
      rqAnswered++;
      if (studyTextState.quizAnswers[qKey] === q.answerIdx) rqCorrect++;
    }
  });
  const readingQuizHtml = rqList.length ? `
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:13px;color:var(--text-muted);"><strong>${escapeHtml(curText.label)}</strong> · Điểm: <strong>${rqCorrect}/${rqList.length}</strong></span>
            <div class="toolbar-row">
              <button type="button" class="btn-pill" id="btnToggleTextRef" style="font-size:12px;padding:4px 10px;">${ico(studyTextState.showRefInQuiz ? "eyeOff" : "eye")} ${studyTextState.showRefInQuiz ? "Ẩn bài khóa" : "Xem bài khóa"}</button>
              ${rqAnswered > 0 ? `<button type="button" class="btn-pill" id="btnResetTextQuiz" style="font-size:12px;padding:4px 10px;">${ico("refresh")} Làm lại</button>` : ""}
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">
            Chạm từ tiếng Trung để tra nghĩa · Chọn A–D để trả lời.
          </div>
          ${studyTextState.showRefInQuiz ? `<div style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);">${activeLines.map((d) => `<div style="margin-bottom:4px;"><strong style="color:var(--primary);">${escapeHtml(d.speaker)}:</strong> <span class="zh" style="font-size:16px;">${renderClickableHanzi(d.hanzi)}</span></div>`).join("")}</div>` : ""}
          ${rqList.map((q, qi) => {
      const qKey = `${mKey}-t${studyTextState.textIdx}-q${qi}`;
      const chosen = studyTextState.quizAnswers[qKey];
      const isAnswered = chosen !== undefined;
      const isOk = isAnswered && chosen === q.answerIdx;
      return `
              <div class="text-quiz-card">
                <div style="font-weight:800;font-size:15px;margin-bottom:6px;display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div><span style="color:var(--primary);margin-right:4px;">Câu ${qi + 1}:</span><span class="zh" style="font-size:17px;font-weight:600;">${renderDictClickableChinese(q.q)}</span></div>
                  <button type="button" class="audio-btn" data-speak="${escapeHtml(q.q)}" style="padding:2px 8px;font-size:11.5px;" title="Nghe câu hỏi">${ico("volume")} Nghe</button>
                </div>
                <div class="text-quiz-opts">
                  ${(q.options || []).map((opt, oi) => {
              let cls = "text-quiz-opt-row";
              if (isAnswered) {
                cls += " disabled";
                if (oi === q.answerIdx) cls += " correct";
                else if (oi === chosen) cls += " wrong";
              }
              const letter = String.fromCharCode(65 + oi);
              const optAttrs = isAnswered ? "" : `data-text-quiz-opt="${oi}" data-qidx="${qi}"`;
              return `
                      <div class="${cls}" ${optAttrs}>
                        <button type="button" class="text-quiz-pick" ${isAnswered ? "disabled" : `data-text-quiz-opt="${oi}" data-qidx="${qi}"`}>${letter}</button>
                        <div class="text-quiz-opt-text zh">${renderDictClickableChinese(opt)}</div>
                      </div>
                    `;
            }).join("")}
                </div>
                ${isAnswered ? `
                  <div class="feedback-box ${isOk ? "ok" : "bad"}" style="margin-top:8px;">
                    <span class="fb-status">${isOk ? "✓ Chính xác! (+5 XP)" : "✗ Chưa đúng."}</span>
                    <div style="margin-top:2px;"><strong>Giải thích:</strong> ${escapeHtml(q.explanation || "")}</div>
                  </div>
                ` : ""}
              </div>
            `;
    }).join("")}
        ` : `<div class="feedback-box info">Bài khóa này chưa có câu hỏi đọc hiểu.</div>`;

  // Build Per-Text Dictation HTML for current Bài khóa
  const textDictationHtml = `
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
            <span style="font-size:13px;color:var(--text-muted);">Nghe từng câu trong <strong>${escapeHtml(curText.label)}</strong> và gõ lại bằng Chữ Hán hoặc Pinyin:</span>
            <button type="button" class="btn-pill ${state.dictationIme ? "primary" : ""}" id="btnToggleTextDictIme" style="font-size:12px;padding:4px 10px;">${state.dictationIme ? "Pinyin số: Bật (ni3 ➔ nǐ)" : "Bật gõ Pinyin số"}</button>
          </div>
          ${activeLines.map((d, di) => {
      const dKey = `${mKey}-t${studyTextState.textIdx}-d${di}`;
      const curVal = studyTextState.dictInputs[dKey] || "";
      const fb = studyTextState.dictFeedback[dKey];
      return `
              <div class="text-dict-card">
                <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                  <span class="drill-idx">Câu ${di + 1}/${activeLines.length} · ${escapeHtml(curText.isNarrative ? "Đoạn văn" : d.speaker)}</span>
                  <div class="toolbar-row">
                    <button type="button" class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" data-speak-rate="1.0">${ico("volume")} 1.0x</button>
                    <button type="button" class="audio-btn" data-speak="${escapeHtml(d.hanzi)}" data-speak-rate="0.65">${ico("slow")} 0.65x</button>
                  </div>
                </div>
                <input type="text" class="text-input" data-text-dict-input="${dKey}" ${state.dictationIme ? 'data-pinyin-ime="true"' : ""} value="${escapeHtml(curVal)}" placeholder="${state.dictationIme ? "Gõ Pinyin có số (vd: ni3 hao3)..." : "Nghe và gõ lại chữ Hán hoặc Pinyin..."}" style="margin-bottom:8px;${state.dictationIme ? "font-family:var(--font-vi);" : ""}" />
                <div class="toolbar-row">
                  <button type="button" class="btn-pill primary" data-text-dict-check="${dKey}" data-didx="${di}">${ico("check")} Kiểm tra</button>
                  <button type="button" class="btn-pill" data-text-dict-reveal="${dKey}" data-didx="${di}">${ico("eye")} Đáp án</button>
                </div>
                ${fb ? renderFeedbackHtml(fb) : ""}
              </div>
            `;
    }).join("")}
        `;

  const memoActiveKey = memoKey();
  const memoStrokesCount = (memoStore[memoActiveKey] || []).length;
  const showMemoCanvas = studyTextState.subMode === "read" && (memoState.open || memoStrokesCount > 0);
  const showPinOn = state.showPinyin !== false;

  return `
          <div class="study-memo-shell" id="studyMemoShell">
            ${showMemoCanvas ? `<canvas id="studyMemoCanvas" class="study-memo-canvas ${(!memoState.open || memoState.tool === "cursor") ? "cursor-mode" : ""}"></canvas>` : ""}

            <div class="section-card">
              <div class="text-part-tabs" role="tablist" aria-label="Chọn bài khóa">
                ${lessonTexts.map((t, ti) => `
                  <button type="button" role="tab" aria-selected="${ti === studyTextState.textIdx ? "true" : "false"}" class="text-part-btn ${ti === studyTextState.textIdx ? "active" : ""}" data-text-part="${ti}">
                    <span>${escapeHtml(String(t.label || `Bài khóa ${ti + 1}`).replace(/\s*[（(][^）)]*[）)]\s*$/, "").replace(/^Bài khóa\s*/, "Bài "))}</span>
                  </button>
                `).join("")}
              </div>

              ${(curText.scene || curText.sceneVi) ? `
                <div class="text-scene-bar">
                  ${curText.sceneVi ? `<div style="color:var(--ink-700);">${escapeHtml(curText.sceneVi)}</div>` : (curText.scene ? `<div class="zh">${renderClickableHanzi(curText.scene)}</div>` : "")}
                </div>
              ` : ""}

              <div class="text-submode-bar">
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "read" ? "active" : ""}" data-text-submode="read">Đọc bài</button>
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "comprehension" ? "active" : ""}" data-text-submode="comprehension">Đọc hiểu</button>
                <button type="button" class="text-submode-btn ${studyTextState.subMode === "dictation" ? "active" : ""}" data-text-submode="dictation">Nghe chép</button>
              </div>

              ${studyTextState.subMode === "read" ? `
                <div class="sticky-reading-player" id="stickyReadingPlayer">
                  <div class="sticky-player-vn ${state.showVi ? "" : "hidden"}" id="stickyPlayerVnText"></div>
                  <div class="sticky-player-controls">
                    <div class="toolbar-row">
                      <button type="button" class="btn-pill soft-btn" id="btnStickyPrev" style="padding:5px 10px;" title="Câu trước" aria-label="Câu trước">⏮</button>
                      <button type="button" class="btn-pill primary" id="btnSpeakAllDialogues">${ico("play")} Phát cả đoạn</button>
                      <button type="button" class="btn-pill soft-btn" id="btnStickyNext" style="padding:5px 10px;" title="Câu sau" aria-label="Câu sau">⏭</button>
                      <button type="button" class="btn-pill hidden" id="btnStopDialogues" style="padding:5px 10px;border-color:var(--danger-border);color:var(--danger);" title="Dừng đọc" aria-label="Dừng đọc">${ico("stop")}</button>
                      <button type="button" class="btn-pill soft-btn" id="btnToggleRate" style="padding:5px 10px;" title="Tốc độ đọc">${state.speechRate}x</button>
                      <button type="button" class="btn-pill soft-btn ${state.autoPause ? "soft-active" : ""}" id="btnToggleAutoPause" style="padding:5px 10px;" title="Dừng một nhịp sau mỗi câu để đọc nhại">${state.autoPause ? "✓ " : ""}Ngắt câu</button>
                      ${!curText.isNarrative ? `<button type="button" class="btn-pill soft-btn ${roleplayState.active ? "soft-active" : ""}" id="btnToggleRoleplay" style="padding:5px 10px;" title="Đóng vai hội thoại">${ico("chat")} Đóng vai</button>` : ""}
                    </div>
                    <div class="toolbar-row">
                      <button type="button" class="btn-pill soft-btn ${showPinOn ? "soft-active" : ""}" id="btnStudyTogglePinyin" style="padding:5px 10px;">${showPinOn ? "✓ " : ""}拼 Pinyin</button>
                      <button type="button" class="btn-pill soft-btn ${state.showVi ? "soft-active" : ""}" id="btnToggleVi" style="padding:5px 10px;">${state.showVi ? "✓ " : ""}文A Bản dịch</button>
                      <button type="button" class="btn-pill soft-btn ${state.toneColors ? "soft-active" : ""}" id="btnToggleToneColor" style="padding:5px 10px;" title="Màu thanh điệu">${ico("palette")} Thanh</button>
                    </div>
                  </div>
                </div>

                ${state.toneColors ? `
                  <div class="tone-legend">
                    
                    <span class="tone-t1">Thanh 1 · Ngang</span>
                    <span class="tone-t2">Thanh 2 · Lên</span>
                    <span class="tone-t3">Thanh 3 · Xuống lên</span>
                    <span class="tone-t4">Thanh 4 · Xuống</span>
                    <span class="tone-t0">Thanh nhẹ</span>
                  </div>
                ` : ""}

                ${roleplayState.active && !curText.isNarrative ? `
                  <div class="roleplay-panel" id="roleplayPanel">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                      <div>
                        <strong>Đóng vai hội thoại</strong>
                        <div style="font-size:12px;color:var(--text-muted);">Máy đọc vai đối phương và dừng ở lượt của bạn.</div>
                      </div>
                      <div class="toolbar-row">
                        <button type="button" class="btn-pill" id="btnRpMask">${roleplayState.maskUserText ? "Hiện chữ vai bạn" : "Che chữ vai bạn"}</button>
                        <button type="button" class="btn-pill primary" id="btnRpStart">${roleplayState.playing ? "Chạy lại" : "Bắt đầu"}</button>
                      </div>
                    </div>
                    <div class="toolbar-row" style="margin-top:8px;">
                      <span style="font-size:12px;font-weight:700;">Vai của bạn:</span>
                      ${uniqueSpeakers.map((sp) => `<button type="button" class="btn-pill ${roleplayState.userSpeaker === sp ? "primary" : ""}" data-rp-speaker="${escapeHtml(sp)}">${escapeHtml(sp)}</button>`).join("")}
                    </div>
                  </div>
                ` : ""}

                <div class="dialogue-list">${dialoguesHtml}</div>
              ` : studyTextState.subMode === "comprehension" ? readingQuizHtml : textDictationHtml}
            </div>
          </div>
        `;
}

function renderGrammarTab(l) {
  const grammarHtml = (l.grammarPoints || []).map((g) => `
          <div class="grammar-card">
            <span class="bento-label">Cấu trúc</span>
            <h3 class="grammar-title">${escapeHtml(g.title)}</h3>
            <div class="bento-grid">
              <div class="bento-cell"><span class="bento-label">Cách dùng</span><p class="grammar-exp" style="margin:0">${escapeHtml(g.explanation)}</p></div>
              <div class="bento-cell"><span class="bento-label">Ví dụ</span>
                ${(g.examples || []).map((ex) => `
                  <div class="grammar-ex-row">
                    <div>
                      <div class="zh" style="font-size:17px;font-weight:700;">${renderColoredHanzi(ex.hanzi, ex.pinyin)}</div>
                      <div style="font-size:13px;color:var(--primary);" class="pinyin-aux">${renderColoredPinyin(ex.pinyin)}</div>
                      <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(ex.vi)}</div>
                    </div>
                    <button class="audio-btn" data-speak="${escapeHtml(ex.hanzi)}" title="Nghe ví dụ" aria-label="Nghe ví dụ ngữ pháp">${ico("volume")}</button>
                  </div>
                `).join("")}
              </div>
              <div class="bento-cell bento-trap"><span class="bento-label">Lưu ý</span>${escapeHtml(g.trap)}</div>
            </div>
          </div>
        `).join("");

  return `
          <div class="section-card">
            <div class="section-head">
              <h2 class="section-title">${(l.grammarPoints || []).length} điểm ngữ pháp</h2>
              <button type="button" class="btn-pill" data-switch-tab="workbook" style="font-size:12px;padding:5px 10px;">Làm bài tập</button>
            </div>
            ${l.etymology ? `
              <div class="etym-box">
                <h3 class="etym-title">${escapeHtml(l.etymology.title)}</h3>
                <p class="etym-body">${escapeHtml(l.etymology.detail)}</p>
              </div>
            ` : ""}
            <div class="grammar-list">${grammarHtml}</div>
          </div>
        `;
}

function shuffleArr(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRelatedVocab(targetWord) {
  const b = getCurrentBook();
  if (!b || !targetWord || !targetWord.hanzi) return [];
  const chars = Array.from(targetWord.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const seen = new Set([targetWord.hanzi]);
  const related = [];
  for (const lsn of b.lessons) {
    for (const v of lsn.vocab) {
      if (seen.has(v.hanzi)) continue;
      if (chars.some((ch) => v.hanzi.includes(ch))) {
        seen.add(v.hanzi);
        related.push({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi, lesson: lsn.lesson });
        if (related.length >= 4) return related;
      }
    }
  }
  return related;
}

function buildCharPoolForWord(targetVocab, lessonVocab) {
  const chars = Array.from(targetVocab.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const distractors = [];
  for (const v of lessonVocab) {
    if (v.hanzi === targetVocab.hanzi) continue;
    for (const ch of Array.from(v.hanzi)) {
      if (/[\u4e00-\u9fff]/.test(ch) && !chars.includes(ch) && !distractors.includes(ch)) {
        distractors.push(ch);
      }
    }
  }
  return shuffleArr([...chars, ...shuffleArr(distractors).slice(0, 6)]);
}

function markLessonModeDone(lKey, modeId) {
  if (!lKey || lKey === "mixed" || !modeId) return;
  if (!state.lessonModesDone || typeof state.lessonModesDone !== "object") state.lessonModesDone = {};
  const arr = Array.isArray(state.lessonModesDone[lKey]) ? state.lessonModesDone[lKey] : [];
  if (!arr.includes(modeId)) {
    arr.push(modeId);
    state.lessonModesDone[lKey] = arr;
    saveState();
  }
}

function stopFcAutoplay() {
  if (vocabLabState.fcAutoTimer) {
    clearTimeout(vocabLabState.fcAutoTimer);
    vocabLabState.fcAutoTimer = null;
  }
  vocabLabState.fcAutoplay = false;
  stopFcStrokeAnim();
}

function getActiveVocabSource(l) {
  if (mixedReviewState.active && Array.isArray(mixedReviewState.words) && mixedReviewState.words.length) {
    return {
      isMixed: true,
      title: mixedReviewState.title || `Tổng ôn (${mixedReviewState.lessonCount} bài)`,
      vocab: mixedReviewState.words,
      distractorPool: mixedReviewState.words,
      lKey: "mixed",
    };
  }
  const b = getCurrentBook();
  const vocab = (l && Array.isArray(l.vocab)) ? l.vocab : [];
  const pool = [...vocab];
  if (b && Array.isArray(b.lessons)) {
    b.lessons.forEach((other) => {
      if (!l || other.lesson !== l.lesson) {
        (other.vocab || []).forEach((ov) => pool.push(ov));
      }
    });
  }
  return {
    isMixed: false,
    title: `Từ vựng · Bài ${formatLessonDisplayNum(state.bookId, l ? l.lesson : 1)}`,
    vocab,
    distractorPool: pool,
    lKey: l ? lessonKey(state.bookId, l.lesson) : "",
  };
}

function buildQuizQuestionForTarget(target, pool) {
  const seenOpt = new Set([target.hanzi]);
  const seenVi = new Set([target.vi]);
  const others = [];
  for (const p of shuffleArr(pool)) {
    if (!seenOpt.has(p.hanzi) && !seenVi.has(p.vi)) {
      seenOpt.add(p.hanzi);
      seenVi.add(p.vi);
      others.push(p);
      if (others.length >= 3) break;
    }
  }
  const opts = shuffleArr([target, ...others]).map((o) => ({
    hanzi: o.hanzi,
    pinyin: o.pinyin,
    vi: o.vi,
    isTarget: o.hanzi === target.hanzi,
  }));
  return { target, options: opts, isRetry: false };
}

function initVocabQuiz(l) {
  const src = getActiveVocabSource(l);
  vocabLabState.quizList = shuffleArr(src.vocab).map((target) => buildQuizQuestionForTarget(target, src.distractorPool));
  vocabLabState.quizIdx = 0;
  vocabLabState.quizChosen = null;
  vocabLabState.quizScore = 0;
  vocabLabState.quizCombo = 0;
  vocabLabState.quizOrigTotal = src.vocab.length;
  vocabLabState.quizRequeuedCount = 0;
  vocabLabState.quizMistakeWords = {};
  vocabLabState.quizFinished = false;
}

function initVocabTyping(l) {
  const src = getActiveVocabSource(l);
  vocabLabState.typingList = shuffleArr(src.vocab).map((v) => ({ word: v, isRetry: false }));
  vocabLabState.typingIdx = 0;
  vocabLabState.typingInput = "";
  vocabLabState.typingFeedback = null;
  vocabLabState.typingHintLevel = 0;
  vocabLabState.typingScore = 0;
  vocabLabState.typingOrigTotal = src.vocab.length;
  vocabLabState.typingRequeuedCount = 0;
  vocabLabState.typingMistakeWords = {};
  vocabLabState.typingFinished = false;
}

function initVocabMatch(l) {
  const src = getActiveVocabSource(l);
  const sample = shuffleArr(src.vocab).slice(0, 6);
  const tiles = [];
  sample.forEach((v, idx) => {
    tiles.push({ id: `zh-${idx}`, type: "zh", hanzi: v.hanzi, label: v.hanzi, sub: "" });
    tiles.push({ id: `vi-${idx}`, type: "vi", hanzi: v.hanzi, label: v.vi, sub: v.pinyin });
  });
  vocabLabState.matchTiles = shuffleArr(tiles);
  vocabLabState.matchSelected = null;
  vocabLabState.matchMatchedIds = {};
  vocabLabState.matchWrongPair = null;
  vocabLabState.matchStartMs = Date.now();
  vocabLabState.matchElapsedSec = null;
}

function initVocabRecall(l) {
  const src = getActiveVocabSource(l);
  vocabLabState.recallList = shuffleArr(src.vocab).map((v) => ({
    word: v,
    charPool: buildCharPoolForWord(v, src.vocab),
  }));
  vocabLabState.recallIdx = 0;
  vocabLabState.recallInput = "";
  vocabLabState.recallFeedback = null;
}

function resetVocabLabForLesson() {
  stopFcAutoplay();
  vocabLabState.fcIndex = 0;
  vocabLabState.writeIdx = 0;
  vocabLabState.writeCharIdx = 0;
  vocabLabState.flipped = false;
  vocabLabState.fcShuffled = false;
  vocabLabState.fcOrder = [];
  vocabLabState.quizList = [];
  vocabLabState.typingList = [];
  vocabLabState.typingInput = "";
  vocabLabState.typingFeedback = null;
  vocabLabState.matchTiles = [];
  vocabLabState.recallList = [];
}

function renderFlashcardTianziRow(v) {
  const chars = Array.from(String(v.hanzi || "")).filter((c) => /[\u4e00-\u9fff]/.test(c));
  if (!chars.length) {
    return `
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="zh" style="font-size:26px;font-weight:700;">${escapeHtml(v.hanzi)}</span>
              <span class="pinyin-aux" style="color:var(--primary);font-weight:700;">${escapeHtml(v.pinyin)}</span>
            </div>
          `;
  }
  const pys = splitVocabPinyinForChars(v.hanzi, v.pinyin);
  const hvs = getHanVietParts(v.hanzi);
  const isCompact = chars.length > 4;
  return `
          <div class="tianzige-word-row">
            ${chars.map((ch, idx) => `
              <div class="tianzige-unit">
                <span class="tianzige-py pinyin-aux">${escapeHtml(pys[idx] || "")}</span>
                <button type="button" class="tianzige-box ${isCompact ? "compact" : ""}" data-inspect-char="${escapeHtml(ch)}" data-fc-char-idx="${idx}" data-no-flip="1" title="Bấm xem thứ tự nét &amp; bộ thủ chữ ${escapeHtml(ch)}">${renderColoredHanzi(ch, pys[idx] || "")}</button>
                <span class="tianzige-hv">${escapeHtml(hvs[idx] || "—")}</span>
              </div>
            `).join("")}
          </div>
        `;
}

function renderVocabLabTab(l) {
  const b = getCurrentBook();
  const src = getActiveVocabSource(l);
  const vocab = src.vocab;
  const totalWords = vocab.length;
  const masteredCount = vocab.filter((v) => !!state.masteredWords[v.hanzi]).length;
  const masteredPct = totalWords ? Math.round((masteredCount / totalWords) * 100) : 0;
  const toneHelperChars = ["ā", "á", "ǎ", "à", "ē", "é", "ě", "è", "ī", "í", "ǐ", "ì", "ō", "ó", "ǒ", "ò", "ū", "ú", "ǔ", "ù", "ǖ", "ǘ", "ǚ", "ǜ", "ü"];

  let stageHtml = "";

  if (vocabLabState.subMode === "flashcard") {
    let baseCards = vocabLabState.onlyUnmastered
      ? vocab.filter((v) => !state.masteredWords[v.hanzi])
      : vocab;
    if (vocabLabState.fcShuffled && vocabLabState.fcOrder.length === baseCards.length) {
      const byHz = new Map(baseCards.map((w) => [w.hanzi, w]));
      const ordered = vocabLabState.fcOrder.map((hz) => byHz.get(hz)).filter(Boolean);
      if (ordered.length === baseCards.length) baseCards = ordered;
    }
    const cards = baseCards;

    if (!cards.length) {
      stageHtml = `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <p style="font-size:16px;font-weight:800;margin:0 0 8px;">Tuyệt vời! Bạn đã thuộc 100% từ vựng trong bộ thẻ này!</p>
                <button class="btn-pill primary" id="btnShowAllCards">Xem lại tất cả ${totalWords} thẻ từ</button>
              </div>
            `;
    } else {
      if (vocabLabState.fcIndex >= cards.length) vocabLabState.fcIndex = 0;
      if (vocabLabState.fcIndex < 0) vocabLabState.fcIndex = cards.length - 1;
      const v = cards[vocabLabState.fcIndex];
      const isMastered = !!state.masteredWords[v.hanzi];
      const related = getRelatedVocab(v);
      const fullHv = getHanVietLabel(v.hanzi);
      stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                <div class="toolbar-row">
                  <button class="btn-pill soft-btn ${vocabLabState.onlyUnmastered ? "soft-active" : ""}" id="btnToggleFcFilter">${vocabLabState.onlyUnmastered ? `Tất cả (${totalWords})` : `Chưa thuộc (${totalWords - masteredCount})`}</button>
                  <button class="btn-pill soft-btn ${!vocabLabState.fcShowPinyin ? "soft-active" : ""}" id="btnToggleFcPinyin">${ico(vocabLabState.fcShowPinyin ? "eyeOff" : "eye")} ${vocabLabState.fcShowPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}</button>
                  <button class="btn-pill soft-btn ${vocabLabState.fcShuffled ? "soft-active" : ""}" id="btnFcShuffle" title="Xáo trộn thứ tự thẻ">Xáo</button>
                  <button class="btn-pill soft-btn ${vocabLabState.fcAutoplay ? "soft-active" : ""}" id="btnFcAutoplay" title="Tự động phát &amp; lật thẻ">${vocabLabState.fcAutoplay ? "⏸ Tự động" : "▶ Tự động"}</button>
                </div>
                <span class="drill-idx">Thẻ ${vocabLabState.fcIndex + 1} / ${cards.length}</span>
              </div>

              <div class="flashcard-stage">
                <div class="flashcard-3d ${vocabLabState.flipped ? "flipped" : ""}" id="flashcardBox" data-fc-flip="1">
                  <div class="flashcard-face">
                    <div class="toolbar-row" style="justify-content:space-between;">
                      <span class="pos-tag">${escapeHtml(v.pos)}</span>
                      <span class="drill-idx" style="${isMastered ? "background:var(--success-soft);color:var(--success);" : ""}">${isMastered ? "✓ Đã thuộc" : "Đang ôn"}</span>
                    </div>
                    <div style="text-align:center;margin:auto 0;">
                      <div class="flashcard-hanzi-lg">${escapeHtml(v.hanzi)}</div>
                      ${vocabLabState.fcShowPinyin ? `<div class="vocab-py" style="font-size:17px;">${escapeHtml(v.pinyin)}</div>` : '<div style="font-size:12.5px;color:var(--text-soft);">Đang ẩn Pinyin</div>'}
                      <div class="toolbar-row" style="justify-content:center;margin-top:14px;">
                        <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" data-speak-rate="1.0">${ico("volume")} Nghe</button>
                        <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" data-speak-rate="0.65">${ico("slow")} Chậm</button>
                      </div>
                    </div>
                    <div class="tdh-kbd-hint" style="text-align:center;font-size:12px;color:var(--text-soft);">Phím tắt: Space lật thẻ, ← → chuyển thẻ</div>
                  </div>

                  <div class="flashcard-face flashcard-back">
                    <div class="toolbar-row" style="justify-content:space-between;align-items:flex-start;">
                      <div style="flex:1;min-width:180px;">
                        ${renderFlashcardTianziRow(v)}
                      </div>
                      <div class="toolbar-row" style="gap:6px;flex-shrink:0;">
                        <button type="button" class="audio-btn" id="btnFcReplayStroke" data-no-flip="1" title="Chạy lại thứ tự nét viết">Viết lại</button>
                        <button type="button" class="audio-btn" data-speak="${escapeHtml(v.hanzi)}">${ico("volume")} Đọc</button>
                      </div>
                    </div>
                    <div class="fc-back-split">
                      <div class="fc-back-main">
                        <div class="toolbar-row" style="margin-bottom:4px;">
                          <span class="pos-tag">${escapeHtml(v.pos)}</span>
                          ${fullHv ? `<span class="hanviet-badge">${escapeHtml(fullHv)}</span>` : ""}
                          <span class="pinyin-aux" style="font-size:13px;font-weight:700;color:var(--primary);">${escapeHtml(v.pinyin)}</span>
                          ${!getVocabImgSrc(v) && !(window.VOCAB_USAGE_TIPS && window.VOCAB_USAGE_TIPS[v.hanzi]) ? `<button type="button" class="vocab-tip-add-btn" data-no-flip="1" data-edit-vocab-img="${escapeHtml(v.hanzi)}" title="Thêm ảnh minh họa riêng cho từ này" style="margin-left:auto;">+ Ảnh</button>` : ""}
                        </div>
                        <div style="font-size:18px;font-weight:800;color:var(--text-main);margin:2px 0 6px;">${escapeHtml(v.vi)}</div>
                        <div class="vocab-ex" style="margin:0;">
                          <span><strong>Ví dụ:</strong> <span class="zh">${escapeHtml(v.example)}</span></span>
                          <button class="audio-btn" data-speak="${escapeHtml(v.example)}" title="Nghe ví dụ" aria-label="Nghe câu ví dụ">${ico("volume")}</button>
                        </div>
                      </div>
                      ${renderVocabVisualHtml(v, false)}
                    </div>
                    <div>
                      <div style="font-size:12px;font-weight:700;color:var(--text-muted);">Từ ghép liên quan:</div>
                      <div class="char-network-list">
                        ${related.length
                    ? related.map((r) => `<button type="button" class="char-net-chip" data-speak="${escapeHtml(r.hanzi)}"><strong class="zh">${escapeHtml(r.hanzi)}</strong> (${escapeHtml(r.pinyin)}): ${escapeHtml(r.vi)}</button>`).join("")
                    : '<span style="font-size:12px;color:var(--text-soft);">Từ gốc mới trong bài.</span>'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="srs-bar">
                <button class="btn-pill" id="btnFcPrev">${ico("arrowLeft")} Trước</button>
                <button class="btn-pill btn-srs-hard" data-fc-rate="hard">Chưa nhớ</button>
                <button class="btn-pill btn-srs-mid" data-fc-rate="mid">Tạm nhớ (+3)</button>
                <button class="btn-pill btn-srs-easy" data-fc-rate="easy">Đã thuộc (+5)</button>
                <button class="btn-pill" id="btnFcNext">Tiếp ${ico("arrowRight")}</button>
              </div>
            `;
    }
  } else if (vocabLabState.subMode === "quiz") {
    if (!vocabLabState.quizList.length) initVocabQuiz(l);
    const qTotal = vocabLabState.quizList.length;

    stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:14px;">
              <div class="toolbar-row">
                <button class="btn-pill ${vocabLabState.quizDir === "zh_vi" ? "primary" : ""}" data-quiz-dir="zh_vi">Hán → Việt</button>
                <button class="btn-pill ${vocabLabState.quizDir === "audio_zh" ? "primary" : ""}" data-quiz-dir="audio_zh">${ico("headphones")} Nghe → Hán</button>
                <button class="btn-pill ${vocabLabState.quizDir === "vi_zh" ? "primary" : ""}" data-quiz-dir="vi_zh">Việt → Hán</button>
              </div>
              <div class="streak-pill">${ico("flame", "flame-ico")} Combo ${vocabLabState.quizCombo} · ${vocabLabState.quizScore}/${qTotal}</div>
            </div>
          `;

    if (vocabLabState.quizFinished) {
      const missCount = Object.keys(vocabLabState.quizMistakeWords || {}).length;
      stageHtml += `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <h3 style="margin:0 0 8px;">Hoàn thành trắc nghiệm (kèm đẩy lại câu sai)!</h3>
                <p style="margin:0 0 14px;">Đã hoàn tất <strong>${qTotal}</strong> lượt (${vocabLabState.quizOrigTotal || totalWords} từ gốc${vocabLabState.quizRequeuedCount ? ` · đẩy lại ${vocabLabState.quizRequeuedCount} lượt ôn câu sai` : ""}${missCount ? ` · sai ${missCount} từ` : ""}).</p>
                <button class="btn-pill primary" id="btnQuizRestart">Luyện lại vòng mới</button>
              </div>
            `;
    } else {
      const qItem = vocabLabState.quizList[vocabLabState.quizIdx];
      const t = qItem.target;
      const hv = getHanVietLabel(t.hanzi);
      let promptBlock = "";
      if (vocabLabState.quizDir === "zh_vi") {
        promptBlock = `
                <div style="text-align:center;padding:12px 0;">
                  <div class="flashcard-hanzi-lg" style="font-size:46px;">${escapeHtml(t.hanzi)}</div>
                  ${hv ? `<div style="margin-bottom:8px;"><span class="hanviet-badge">${escapeHtml(hv)}</span></div>` : ""}
                  <button class="audio-btn" data-speak="${escapeHtml(t.hanzi)}">Bí quá thì nghe</button>
                  <div style="font-size:11.5px;color:var(--text-soft);margin-top:6px;">Nhấn phím 1–4 để chọn nhanh · Enter sang câu tiếp</div>
                </div>
              `;
      } else if (vocabLabState.quizDir === "audio_zh") {
        promptBlock = `
                <div style="text-align:center;padding:16px 0;">
                  <p style="font-weight:700;color:var(--text-muted);margin:0 0 10px;">Bấm nghe âm thanh rồi chọn chữ Hán tương ứng:</p>
                  <button class="btn-pill primary" data-speak="${escapeHtml(t.hanzi)}" style="font-size:15px;padding:10px 20px;">Nghe từ vựng này</button>
                </div>
              `;
      } else {
        promptBlock = `
                <div style="text-align:center;padding:14px 0;">
                  ${renderVocabVisualHtml(t, true)}
                  <div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px;">
                    <span class="pos-tag">${escapeHtml(t.pos)}</span>
                    ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                  </div>
                  <div style="font-size:24px;font-weight:800;">“${escapeHtml(t.vi)}”</div>
                  <button class="audio-btn" data-speak="${escapeHtml(t.hanzi)}" style="margin-top:8px;">Bí quá thì nghe</button>
                  <div style="font-size:11.5px;color:var(--text-soft);margin-top:6px;">Nhấn phím 1–4 để chọn nhanh · Enter sang câu tiếp</div>
                </div>
              `;
      }

      const optsHtml = qItem.options.map((o, i) => {
        let cls = "quiz-opt-btn";
        if (vocabLabState.quizDir !== "zh_vi") cls += " opt-zh";
        if (vocabLabState.quizChosen !== null) {
          if (o.isTarget) cls += " correct";
          else if (i === vocabLabState.quizChosen) cls += " wrong";
        }
        const text = vocabLabState.quizDir === "zh_vi" ? o.vi : o.hanzi;
        return `<button class="${cls}" data-quiz-opt="${i}" ${vocabLabState.quizChosen !== null ? "disabled" : ""}><span class="quiz-opt-keycap">${i + 1}</span><span>${escapeHtml(text)}</span></button>`;
      }).join("");

      let resBox = "";
      if (vocabLabState.quizChosen !== null) {
        const isOk = qItem.options[vocabLabState.quizChosen].isTarget;
        resBox = `
                <div class="feedback-box ${isOk ? "ok" : "bad"}" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  ${vocabLabState.quizDir !== "vi_zh" ? renderVocabVisualHtml(t, true) : ""}
                  <div style="flex:1;min-width:200px;">
                    <span class="fb-status">${isOk ? "Chính xác!" : "Chưa đúng — đã đẩy lại câu này vào hàng đợi để ôn lại!"}</span>
                    <strong class="zh">${escapeHtml(t.hanzi)}</strong> (${escapeHtml(t.pinyin)}${hv ? ` · ${escapeHtml(hv)}` : ""}) — ${escapeHtml(t.vi)}.
                    <em>Ví dụ:</em> <span class="zh">${escapeHtml(t.example)}</span>
                  </div>
                </div>
                <div style="margin-top:12px;text-align:right;">
                  <button class="btn-pill primary" id="btnQuizNext">${vocabLabState.quizIdx + 1 >= qTotal ? "Xem tổng kết →" : "Câu tiếp theo →"}</button>
                </div>
              `;
      }

      stageHtml += `
              <div class="drill-item">
                <div class="drill-q-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span class="drill-idx">Câu ${vocabLabState.quizIdx + 1} / ${qTotal}${vocabLabState.quizRequeuedCount ? ` (+${vocabLabState.quizRequeuedCount} đẩy lại)` : ""}</span>
                  ${qItem.isRetry ? `<span class="pos-tag" style="background:var(--accent-soft);color:var(--accent);">Ôn lại câu từng sai</span>` : ""}
                </div>
                ${promptBlock}
                <div class="quiz-options-grid">${optsHtml}</div>
                ${resBox}
              </div>
            `;
    }
  } else if (vocabLabState.subMode === "typing") {
    if (!vocabLabState.typingList.length) initVocabTyping(l);
    const tTotal = vocabLabState.typingList.length;

    if (vocabLabState.typingFinished) {
      const missCount = Object.keys(vocabLabState.typingMistakeWords || {}).length;
      stageHtml = `
              <div class="feedback-box ok" style="text-align:center;padding:24px;">
                <h3 style="margin:0 0 8px;">Hoàn thành luyện gõ Pinyin số không cần IME!</h3>
                <p style="margin:0 0 14px;">Bạn đã vượt qua toàn bộ <strong>${tTotal}</strong> lượt gõ Pinyin (${vocabLabState.typingOrigTotal || totalWords} từ${vocabLabState.typingRequeuedCount ? ` · ôn lại ${vocabLabState.typingRequeuedCount} lượt` : ""}${missCount ? ` · sai ${missCount} từ` : ""}).</p>
                <button class="btn-pill primary" id="btnTypingRestart">Luyện lại vòng mới</button>
              </div>
            `;
    } else {
      const tItem = vocabLabState.typingList[vocabLabState.typingIdx];
      const w = tItem.word;
      const hv = getHanVietLabel(w.hanzi);
      const sylParts = String(w.pinyin || "").split("/")[0].trim().split(/\s+/).filter(Boolean);
      const hintText = vocabLabState.typingHintLevel > 0
        ? sylParts.map((s, idx) => (idx < vocabLabState.typingHintLevel ? s : "___")).join(" ")
        : "";
      stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:10px;">
                <div class="toolbar-row">
                  <span class="drill-idx">Câu ${vocabLabState.typingIdx + 1} / ${tTotal}${vocabLabState.typingRequeuedCount ? ` (+${vocabLabState.typingRequeuedCount} đẩy lại)` : ""}</span>
                  ${tItem.isRetry ? `<span class="pos-tag" style="background:var(--accent-soft);color:var(--accent);">Ôn lại từ sai</span>` : ""}
                </div>
                <button type="button" class="btn-pill ${vocabLabState.typingShowHelp ? "ink-active" : ""}" id="btnToggleTypingHelp" style="font-size:12px;padding:4px 10px;">Hướng dẫn gõ số</button>
              </div>

              ${vocabLabState.typingShowHelp ? `
                <div class="ime-hint-bar">
                  <span><strong>Bộ gõ Pinyin số (Zero-IME):</strong> Gõ số <code>1–4</code> ngay sau âm tiết (vd: <code>ni3hao3</code> → <strong>nǐhǎo</strong>, <code>nv3</code> → <strong>nǚ</strong>, <code>5/0</code> thanh nhẹ). Nhập nhầm dấu? Gõ đè số mới ngay sau âm tiết đó (<code>ni1</code> + <code>3</code> → <strong>nǐ</strong>) không cần xóa!</span>
                </div>
              ` : ""}

              <div class="drill-item">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
                  <div style="flex:1;min-width:200px;">
                    <div class="zh" style="font-size:38px;font-weight:700;line-height:1.15;">${escapeHtml(w.hanzi)}</div>
                    <div class="toolbar-row" style="margin:6px 0;">
                      <span class="pos-tag">${escapeHtml(w.pos)}</span>
                      ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                      <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}">${ico("volume")} Nghe</button>
                    </div>
                    <div style="font-size:17px;font-weight:800;color:var(--text-main);">${escapeHtml(w.vi)}</div>
                    ${hintText ? `<div style="margin-top:6px;font-size:14px;font-weight:800;color:var(--primary);">Gợi ý: ${escapeHtml(hintText)}</div>` : ""}
                  </div>
                  ${renderVocabVisualHtml(w, true)}
                </div>

                <input type="text" class="text-input" id="typingInput" data-pinyin-ime="true" value="${escapeHtml(vocabLabState.typingInput)}" placeholder="Gõ pinyin, số là thanh điệu (ni3 → nǐ)..." style="font-family:'Pinyin Patch',var(--font-vi);font-size:17px;font-weight:700;" />

                <div class="char-helper-pool" style="margin-top:8px;">
                  ${toneHelperChars.map((ch) => `<button type="button" class="ime-tone-key" data-typing-char="${ch}">${ch}</button>`).join("")}
                </div>

                <div class="typing-action-split">
                  <button type="button" class="btn-pill" id="btnTypingHint" style="justify-content:center;">Gợi ý (${vocabLabState.typingHintLevel}/${Math.max(1, sylParts.length)})</button>
                  <button type="button" class="btn-pill primary" id="btnTypingCheck" style="justify-content:center;">✓ Kiểm tra (Enter)</button>
                </div>

                ${vocabLabState.typingFeedback ? `
                  ${renderFeedbackHtml(vocabLabState.typingFeedback)}
                  <div style="margin-top:10px;text-align:right;">
                    <button type="button" class="btn-pill primary" id="btnTypingNext">${vocabLabState.typingIdx + 1 >= tTotal ? "Xem tổng kết →" : "Từ tiếp theo →"}</button>
                  </div>
                ` : ""}
              </div>
            `;
    }
  } else if (vocabLabState.subMode === "match") {
    if (!vocabLabState.matchTiles.length) initVocabMatch(l);
    const totalPairs = vocabLabState.matchTiles.length / 2;
    const matchedPairs = Object.keys(vocabLabState.matchMatchedIds).length / 2;
    const isFinished = matchedPairs === totalPairs && totalPairs > 0;

    stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
              <span style="font-size:13.5px;color:var(--text-muted);">Ghép từng ô <strong>Chữ Hán</strong> với ô <strong>Nghĩa + Pinyin</strong> tương ứng (Đã ghép ${matchedPairs}/${totalPairs} cặp)</span>
              <button class="btn-pill" id="btnMatchRestart">Trộn ván mới</button>
            </div>
            ${isFinished ? `
              <div class="feedback-box ok" style="text-align:center;padding:18px;margin-bottom:12px;">
                <span class="fb-status">Hoàn thành!</span> Bạn đã ghép xong ${totalPairs} cặp từ trong <strong>${vocabLabState.matchElapsedSec} giây</strong> (+15 XP).
              </div>
            ` : ""}
            <div class="match-grid">
              ${vocabLabState.matchTiles.map((tile, idx) => {
          const isMatched = !!vocabLabState.matchMatchedIds[tile.id];
          const isSelected = vocabLabState.matchSelected === idx;
          const isWrong = vocabLabState.matchWrongPair && vocabLabState.matchWrongPair.includes(idx);
          let cls = "match-tile";
          if (isMatched) cls += " matched";
          else if (isWrong) cls += " mismatch";
          else if (isSelected) cls += " selected";
          return `
                  <button class="${cls}" data-match-idx="${idx}" ${isMatched ? "disabled" : ""}>
                    ${tile.type === "zh"
                ? `<span class="zh" style="font-size:23px;font-weight:700;">${escapeHtml(tile.label)}</span>`
                : `<span style="font-size:13.5px;font-weight:700;">${escapeHtml(tile.label)}</span><span style="font-size:11.5px;color:var(--primary);margin-top:3px;">${escapeHtml(tile.sub)}</span>`}
                  </button>
                `;
        }).join("")}
            </div>
          `;
  } else if (vocabLabState.subMode === "write") {
    const wv = vocab[vocabLabState.writeIdx % vocab.length];
    const wchars = Array.from(wv.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
    if (!wchars.length) {
      stageHtml = `
              <div class="drill-item">
                <div class="zh" style="font-size:24px;font-weight:700;">${escapeHtml(wv.hanzi)}</div>
                <p style="color:var(--text-muted);">Mẫu câu cố định, không có chữ đơn để tập viết.</p>
                <button class="btn-pill primary" id="btnWriteNext">Từ tiếp theo →</button>
              </div>`;
    } else {
      if (vocabLabState.writeCharIdx >= wchars.length) vocabLabState.writeCharIdx = 0;
      const curCh = wchars[vocabLabState.writeCharIdx];
      const hv = getHanVietLabel(wv.hanzi);
      stageHtml = `
              <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
                <span class="drill-idx">Từ ${(vocabLabState.writeIdx % vocab.length) + 1} / ${vocab.length}</span>
                <div class="toolbar-row">
                  <button class="btn-pill" id="btnWritePrev">← Từ trước</button>
                  <button class="btn-pill" id="btnWriteNext">Từ tiếp →</button>
                </div>
              </div>
              <div class="drill-item" style="text-align:center;">
                <div style="display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;margin-bottom:8px;">
                  <div>
                    <div class="zh" style="font-size:28px;font-weight:700;">${escapeHtml(wv.hanzi)}
                      <span style="font-size:15px;color:var(--primary);font-weight:600;">${escapeHtml(wv.pinyin)}</span></div>
                    ${hv ? `<div style="margin:3px 0;"><span class="hanviet-badge">${escapeHtml(hv)}</span></div>` : ""}
                    <div style="font-size:14px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(wv.vi)}</div>
                  </div>
                  ${renderVocabVisualHtml(wv, true)}
                </div>
                <div class="toolbar-row" style="justify-content:center;">
                  ${wchars.map((ch, i) => `<button class="btn-pill ${i === vocabLabState.writeCharIdx ? "primary" : ""}" data-write-char="${i}" style="font-family:var(--font-zh);font-size:18px;">${escapeHtml(ch)}</button>`).join("")}
                  <button class="audio-btn" data-speak="${escapeHtml(wv.hanzi)}">Nghe</button>
                </div>
                <div class="write-stage sketch-keep" id="writeStage">
                  ${vocabLabState.writeGhost ? `<div class="write-ghost">${escapeHtml(curCh)}</div>` : ""}
                  <div id="writeStrokeOverlay" class="hidden" style="position:absolute;inset:0;pointer-events:none;z-index:3;background:var(--bg-surface);"></div>
                  <canvas id="writePad" width="680" height="680"></canvas>
                </div>
                <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Số nét đã vẽ: <strong id="writeStrokeCount">0</strong> · Tô theo chữ mờ, vẽ bằng chuột hoặc ngón tay</div>
                <div class="toolbar-row" style="justify-content:center;margin-bottom:10px;">
                  ${getCharStrokeData(curCh) ? `<button type="button" class="btn-pill" id="btnWriteAnimate">▶ Xem cách viết “${escapeHtml(curCh)}”</button>` : ""}
                  <button class="btn-pill" id="btnWriteUndo">↶ Xóa nét cuối</button>
                  <button class="btn-pill" id="btnWriteClear">Xóa hết</button>
                  <button class="btn-pill" id="btnWriteGhost">${vocabLabState.writeGhost ? "Ẩn chữ mờ (tự viết)" : "Hiện chữ mờ"}</button>
                  <button class="btn-pill primary" id="btnWriteDone">✓ Đã viết xong (+3 XP)</button>
                </div>
                ${getCharStrokeData(curCh) ? `<div style="text-align:left;">${buildStrokeStepStripHtml(curCh, -1, "data-write-step")}</div>` : ""}
              </div>`;
    }
  } else {
    if (!vocabLabState.recallList.length) initVocabRecall(l);
    const rTotal = vocabLabState.recallList.length;
    if (vocabLabState.recallIdx >= rTotal) vocabLabState.recallIdx = 0;
    const curItem = vocabLabState.recallList[vocabLabState.recallIdx];
    const w = curItem.word;
    const hv = getHanVietLabel(w.hanzi);
    const maskedExample = w.example && w.example.includes(w.hanzi)
      ? w.example.replaceAll(w.hanzi, "【 ____ 】")
      : w.example;

    const isPyRecall = vocabLabState.recallMode === "pinyin";
    stageHtml = `
            <div class="toolbar-row" style="justify-content:space-between;margin-bottom:12px;">
              <div class="toolbar-row">
                <button class="btn-pill ${!isPyRecall ? "primary" : ""}" data-recall-mode="hanzi">🈷️ Gõ Chữ Hán</button>
                <button class="btn-pill ${isPyRecall ? "primary" : ""}" data-recall-mode="pinyin">Gõ Pinyin (ni3 ➔ nǐ)</button>
                <button class="btn-pill" id="btnRecallTogglePy">${vocabLabState.recallShowPinyin ? "Ẩn gợi ý Pinyin" : "Hiện gợi ý Pinyin"}</button>
              </div>
              <span class="drill-idx">Từ ${vocabLabState.recallIdx + 1} / ${rTotal}</span>
            </div>
            <div class="drill-item">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
                <div style="flex:1;min-width:200px;">
                  <div class="toolbar-row" style="margin-bottom:4px;">
                    <span class="pos-tag">${escapeHtml(w.pos)}</span>
                    ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
                  </div>
                  <div style="font-size:20px;font-weight:800;margin-top:4px;">Nghĩa: ${escapeHtml(w.vi)}</div>
                  ${vocabLabState.recallShowPinyin && !isPyRecall ? `<div style="font-size:14.5px;color:var(--primary);font-weight:600;">Pinyin: ${escapeHtml(w.pinyin)}</div>` : ""}
                  ${isPyRecall ? `<div style="font-size:14.5px;color:var(--primary);font-weight:600;">Chữ Hán gợi ý: <span class="zh" style="font-size:19px;">${escapeHtml(w.hanzi)}</span></div>` : ""}
                </div>
                ${renderVocabVisualHtml(w, true)}
              </div>

              <div class="vocab-ex" style="margin-bottom:12px;font-size:15px;padding:10px 12px;">
                <span><strong>Ngữ cảnh câu:</strong> <span class="zh">${escapeHtml(isPyRecall ? w.example : maskedExample)}</span></span>
                <button class="audio-btn" data-speak="${escapeHtml(w.example)}">Nghe câu ví dụ</button>
              </div>

              ${isPyRecall ? `
                <div class="ime-hint-bar">
                  <span><strong>Bộ gõ Pinyin số → dấu:</strong> Gõ số <code>1–4</code> sau âm tiết (vd: <code>ni3 hao3</code> ➔ <strong>nǐ hǎo</strong>, <code>nv3</code> ➔ <strong>nǚ</strong>, <code>5/0</code> thanh nhẹ).</span>
                </div>
                <input type="text" class="text-input" id="recallInput" data-pinyin-ime="true" value="${escapeHtml(vocabLabState.recallInput)}" placeholder="Gõ Pinyin (vd: ni3 hao3, xie4 xie5)..." style="font-family:var(--font-vi);" />
                <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Hoặc bấm chèn nhanh nguyên âm có dấu:</div>
                <div class="char-helper-pool">
                  ${toneHelperChars.map((ch) => `<button type="button" class="ime-tone-key" data-recall-char="${ch}">${ch}</button>`).join("")}
                  <button type="button" class="btn-pill" id="btnRecallBackspace">⌫ Xóa 1 chữ</button>
                  <button type="button" class="btn-pill" id="btnRecallClear">✕ Xóa hết</button>
                </div>
              ` : `
                <input type="text" class="text-input" id="recallInput" value="${escapeHtml(vocabLabState.recallInput)}" placeholder="Gõ chữ Hán bằng bàn phím hoặc bấm chọn từng chữ bên dưới..." />
                <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Ghép nhanh từ bảng chữ Hán gợi ý:</div>
                <div class="char-helper-pool">
                  ${curItem.charPool.map((ch) => `<button type="button" class="char-key-btn" data-recall-char="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join("")}
                  <button type="button" class="btn-pill" id="btnRecallBackspace">⌫ Xóa 1 chữ</button>
                  <button type="button" class="btn-pill" id="btnRecallClear">✕ Xóa hết</button>
                </div>
              `}

              <div class="toolbar-row" style="justify-content:space-between;">
                <button class="btn-pill primary" id="btnRecallCheck">✓ Kiểm tra đáp án</button>
                <button class="btn-pill" id="btnRecallNext">Từ tiếp theo →</button>
              </div>
              ${vocabLabState.recallFeedback ? renderFeedbackHtml(vocabLabState.recallFeedback) : ""}
            </div>
          `;
  }

  const doneModes = (state.lessonModesDone && !src.isMixed && Array.isArray(state.lessonModesDone[src.lKey]))
    ? state.lessonModesDone[src.lKey]
    : [];
  const studioModes = [
    { id: "flashcard", icon: "layers", name: "Thẻ từ", desc: "" },
    { id: "quiz", icon: "headphones", name: "Trắc nghiệm", desc: "Tự đẩy lại câu sai" },
    { id: "typing", icon: "grid", name: "Gõ pinyin", desc: "" },
    { id: "match", icon: "puzzle", name: "Ghép cặp", desc: "Nối nhanh Hán – Nghĩa" },
    { id: "recall", icon: "pen", name: "Điền từ", desc: "Nhớ chữ theo ngữ cảnh" },
    { id: "write", icon: "sparkles", name: "Tập viết", desc: "Viết theo nét động" },
  ];

  const vocabCardsHtml = vocab.map((v) => {
    const saved = isWordSaved(v.hanzi);
    const hv = getHanVietLabel(v.hanzi);
    const srcTxt = src.isMixed ? "Tổng ôn HSK 3.0" : `${b.shortName} B${formatLessonDisplayNum(b.id, l.lesson)}`;
    const ruby = state.showPinyin !== false ? renderRubyHanzi(v.hanzi, v.pinyin) : "";
    const meta = [v.pos, hv ? `Hán Việt: ${hv}` : ""].filter(Boolean).join(", ");
    return `
            <div class="vocab-card tdh-vrow">
              <div class="tdh-vrow-hz zh">${ruby || `${state.showPinyin !== false ? `<span class="tdh-vrow-py">${renderColoredPinyin(v.pinyin)}</span>` : ""}${renderColoredHanzi(v.hanzi, v.pinyin)}`}</div>
              <div class="tdh-vrow-main">
                <b>${escapeHtml(v.vi)}</b>
                <span class="tdh-vrow-meta">${escapeHtml(meta)}</span>
                ${v.example ? `<span class="tdh-vrow-ex zh">${renderClickableHanzi(v.example)} <button class="tdh-ex-speak" data-speak="${escapeHtml(v.example)}" title="Nghe câu ví dụ" aria-label="Nghe câu ví dụ">${ico("volume")}</button></span>` : ""}
              </div>
              <div class="tdh-vrow-btns">
                <button class="audio-btn" data-speak="${escapeHtml(v.hanzi)}" title="Phát âm" aria-label="Phát âm từ ${escapeHtml(v.hanzi)}">${ico("volume")}</button>
                <button class="star-btn ${saved ? "saved" : ""}" data-save-word='${escapeHtml(JSON.stringify({ hanzi: v.hanzi, pinyin: v.pinyin, vi: v.vi, source: srcTxt }))}' title="Lưu vào Sổ tay" aria-label="Lưu từ ${escapeHtml(v.hanzi)} vào Sổ tay">${saved ? "★" : "☆"}</button>
              </div>
            </div>
          `;
  }).join("");

  return `
          ${src.isMixed ? `
            <div class="mixed-active-banner">
              <div>
                <strong style="font-size:14.5px;display:block;">${escapeHtml(src.title)}</strong>
                <span style="font-size:12.5px;color:var(--ink-700);">Đang luyện trộn ${totalWords} từ vựng đã lọc trùng.</span>
              </div>
              <div class="toolbar-row">
                <button type="button" class="btn-pill" id="btnOpenMixedReviewInline">Đổi bài chọn</button>
                <button type="button" class="btn-pill" id="btnExitMixedReview">✕ Về bài học</button>
              </div>
            </div>
          ` : ""}

          <div class="tdh-vmodes" role="tablist" aria-label="Cách luyện từ vựng">
            ${studioModes.map((m) => {
        const isAct = vocabLabState.subMode === m.id;
        const isDone = doneModes.includes(m.id);
        return `<button type="button" role="tab" aria-selected="${isAct}" class="${isAct ? "active" : ""}" data-vmode="${m.id}">${m.name}${isDone ? ' <span class="tdh-vdone" aria-label="đã xong">✓</span>' : ""}</button>`;
      }).join("")}
          </div>

          <div class="section-card tdh-vstage">
            <div class="tdh-vbar">
              <span class="tdh-vprogress"><span class="tdh-bar" style="width:120px;display:inline-block;vertical-align:middle;"><i style="width:${masteredPct}%"></i></span> Đã thuộc ${masteredCount}/${totalWords} từ</span>
              <span class="tdh-vbar-links">
                <button type="button" class="tdh-mini-link" id="btnToggleVocabImg">${state.showVocabImages !== false ? "Tắt ảnh" : "Bật ảnh"}</button>
                ${!src.isMixed ? `<button type="button" class="tdh-mini-link" id="btnOpenMixedReviewInline">Ôn nhiều bài</button>` : ""}
              </span>
            </div>
            <div class="vocab-studio-stage">
              ${stageHtml}
            </div>
          </div>

          <div class="section-card tdh-vlist">
            <div class="tdh-acc-hint" style="padding:0 0 4px;">
              <b style="color:var(--ink-900);font-size:17px;">${totalWords} từ của bài</b>
              <span style="display:flex;gap:16px;">
                <button class="tdh-mini-link" data-open-print-studio="lesson">In phiếu tập viết</button>
                <button type="button" class="tdh-mini-link" id="btnToggleVocabList">${vocabLabState.showVocabList ? "Thu gọn" : "Xem danh sách"}</button>
              </span>
            </div>
            ${vocabLabState.showVocabList ? `<div class="tdh-vrows">${vocabCardsHtml}</div>` : ""}
          </div>
        `;
}

function computeMixedReviewSelection() {
  const selectedKeys = Object.keys(mixedReviewState.selectedKeys).filter((k) => mixedReviewState.selectedKeys[k]);
  const uniqueWords = [];
  const seen = new Set();
  selectedKeys.forEach((k) => {
    const [bid, lstr] = k.split("-");
    const b = curriculum[bid];
    const ls = b && (b.lessons || []).find((x) => x.lesson === Number(lstr));
    if (!ls) return;
    (ls.vocab || []).forEach((v) => {
      if (!v || !v.hanzi || seen.has(v.hanzi)) return;
      seen.add(v.hanzi);
      uniqueWords.push(v);
    });
  });
  return { selectedKeys, uniqueWords };
}

function renderMixedReviewModal() {
  const host = document.getElementById("mixedReviewModalBody");
  if (!host) return;
  const activeBookId = mixedReviewState.modalBookId || state.bookId || "hsk1";
  const meta = BOOK_META[activeBookId] || BOOK_META.hsk1;
  const b = curriculum[activeBookId];
  const { selectedKeys, uniqueWords } = computeMixedReviewSelection();

  const bookTabsHtml = BOOK_ORDER.map((bid) => {
    const bm = BOOK_META[bid];
    return `<button type="button" class="tools-tab ${activeBookId === bid ? "active" : ""}" data-mr-book="${bid}">${escapeHtml(bm.shortName)}</button>`;
  }).join("");

  let lessonsHtml = "";
  if (!b || !b.lessons) {
    lessonsHtml = `<div style="padding:24px;text-align:center;color:var(--text-muted);">Đang tải danh sách bài ${escapeHtml(meta.shortName)}...</div>`;
  } else {
    lessonsHtml = b.lessons.map((l) => {
      const k = lessonKey(activeBookId, l.lesson);
      const chk = !!mixedReviewState.selectedKeys[k];
      return `
              <label class="mixed-lesson-row ${chk ? "checked" : ""}">
                <input type="checkbox" data-mr-lesson="${k}" ${chk ? "checked" : ""} style="accent-color:var(--ink-900);width:17px;height:17px;flex-shrink:0;" />
                <span class="lesson-num" style="width:30px;height:30px;font-size:12px;">${formatLessonDisplayNum(activeBookId, l.lesson)}</span>
                <div style="flex:1;min-width:0;">
                  <div class="zh" style="font-weight:700;font-size:15.5px;">${escapeHtml(l.title)}</div>
                  <div style="font-size:12px;color:var(--ink-500-aa);">${escapeHtml(l.viTitle)}</div>
                </div>
                <span class="count-pill">${(l.vocab || []).length} từ</span>
              </label>
            `;
    }).join("");
  }

  const mrModes = [
    ["quiz", "Trắc nghiệm"],
    ["typing", "Gõ Pinyin"],
    ["flashcard", "Thẻ nhớ"],
    ["match", "Ghép cặp"],
    ["recall", "Điền từ"],
  ];

  host.innerHTML = `
          <div class="tools-tabs" style="margin-bottom:10px;">${bookTabsHtml}</div>
          <div class="toolbar-row" style="justify-content:space-between;margin-bottom:8px;">
            <div class="toolbar-row">
              <button type="button" class="btn-pill" id="btnMrSelectAllBook">✓ Chọn tất cả ${escapeHtml(meta.shortName)}</button>
              <button type="button" class="btn-pill" id="btnMrClearBook">Bỏ chọn tập này</button>
              ${selectedKeys.length ? `<button type="button" class="btn-pill" id="btnMrClearAll">Xóa hết</button>` : ""}
            </div>
            <span class="streak-pill">Đã chọn <strong>${selectedKeys.length}</strong> bài · <strong>${uniqueWords.length}</strong> từ</span>
          </div>

          <div class="mixed-lesson-list">${lessonsHtml}</div>

          <div style="border-top:1.5px solid var(--border);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div class="toolbar-row">
              <span style="font-size:12.5px;font-weight:800;">Chế độ:</span>
              ${mrModes.map(([id, lbl]) => `
                <button type="button" class="btn-pill ${mixedReviewState.startMode === id ? "ink-active" : ""}" data-mr-mode="${id}" style="padding:5px 10px;font-size:12px;">${lbl}</button>
              `).join("")}
            </div>
            <button type="button" class="btn-pill primary" id="btnStartMixedReview" ${selectedKeys.length === 0 ? "disabled" : ""}>Bắt đầu tổng ôn (${uniqueWords.length} từ)</button>
          </div>
        `;
}

function buildHardWorkbookData(l, prefix) {
  if (hardDrillCache[prefix]) return hardDrillCache[prefix];

  // 5. Blind Cloze (no word bank, type missing keyword in context)
  const noHintItems = [];
  const seenNoHint = new Set();
  (l.vocab || []).forEach((v) => {
    if (noHintItems.length >= 3) return;
    if (!v.example || !v.hanzi || v.hanzi.includes("…") || v.hanzi.includes("...")) return;
    if (v.example.includes(v.hanzi) && !seenNoHint.has(v.hanzi)) {
      seenNoHint.add(v.hanzi);
      noHintItems.push({
        prompt: v.example.replaceAll(v.hanzi, "【 ______ 】"),
        answer: v.hanzi,
        pinyin: v.pinyin,
        vi: v.vi,
        pos: v.pos,
        fullExample: v.example,
      });
    }
  });

  // 6. Character-level Scramble with 3 distractor characters from lesson vocab
  const allLessonChars = [];
  (l.vocab || []).forEach((v) => {
    Array.from(v.hanzi).forEach((ch) => {
      if (/[\u4e00-\u9fff]/.test(ch) && !allLessonChars.includes(ch)) allLessonChars.push(ch);
    });
  });
  const hardScrambleItems = [];
  const candSentences = [];
  (l.exercises.scramble || []).forEach((sc) => candSentences.push({ hanzi: sc.answer, pinyin: sc.pinyin, vi: sc.vi }));
  (l.grammarPoints || []).forEach((g) => (g.examples || []).forEach((ex) => candSentences.push({ hanzi: ex.hanzi, pinyin: ex.pinyin, vi: ex.vi })));
  (l.vocab || []).forEach((v) => { if (v.example) candSentences.push({ hanzi: v.example, pinyin: "", vi: `${v.hanzi} — ${v.vi}` }); });
  (l.dialogues || []).forEach((d) => candSentences.push({ hanzi: d.hanzi, pinyin: d.pinyin, vi: d.vi }));
  const seenScr = new Set();
  candSentences.forEach((s) => {
    if (hardScrambleItems.length >= 2) return;
    const clean = normalizeZh(s.hanzi);
    const chars = Array.from(clean).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (chars.length >= 4 && chars.length <= 24 && !seenScr.has(clean)) {
      seenScr.add(clean);
      const distractors = shuffleArr(allLessonChars.filter((c) => !chars.includes(c))).slice(0, 3);
      const tiles = shuffleArr([...chars, ...distractors]);
      hardScrambleItems.push({
        answer: clean,
        fullDisplay: s.hanzi,
        pinyin: s.pinyin,
        vi: s.vi,
        tiles,
        distractorCount: distractors.length,
      });
    }
  });

  // 7A. Error-Hunt 4-Option MCQs (1 faulty sentence from correction + 3 valid sentences from lesson)
  const validPool = [];
  (l.grammarPoints || []).forEach((g) => (g.examples || []).forEach((ex) => validPool.push(ex.hanzi)));
  (l.dialogues || []).forEach((d) => validPool.push(d.hanzi));
  (l.exercises.scramble || []).forEach((sc) => validPool.push(sc.answer));
  const mcqItems = (l.exercises.correction || []).slice(0, 2).map((corr) => {
    const rightMain = corr.right.split("/")[0].trim();
    const others = shuffleArr(validPool.filter((s) => normalizeZh(s) !== normalizeZh(corr.wrong))).slice(0, 3);
    while (others.length < 3) {
      if (!others.includes(rightMain)) others.push(rightMain);
      else break;
    }
    const options = shuffleArr([
      { text: corr.wrong, isFaulty: true },
      ...others.slice(0, 3).map((t) => ({ text: t, isFaulty: false })),
    ]);
    return {
      options,
      wrong: corr.wrong,
      right: corr.right,
      pinyin: corr.pinyin,
      explanation: corr.explanation,
    };
  });

  // 7B. Strict Vietnamese -> Chinese sentence translation
  const strictTransItems = (l.exercises.translation && l.exercises.translation.vi_to_cn ? l.exercises.translation.vi_to_cn : []).slice(0, 2);

  hardDrillCache[prefix] = { noHintItems, hardScrambleItems, mcqItems, strictTransItems };
  return hardDrillCache[prefix];
}

// ===== REDESIGN: mục gập/mở (accordion) cho Bài tập & Kỹ năng =====
const tdhAccOpen = new Set(["wb-1", "sk-1"]);

// ↳ (đoạn lệnh chạy ngay ở đây được dời vào initLesson())
function tdhAcc(o) {
  const n = (String(o.body || "").match(/class="drill-item/g) || []).length;
  return `
          <details class="tdh-acc" data-acc="${o.id}" ${tdhAccOpen.has(o.id) ? "open" : ""} ${o.anchor ? `id="${o.anchor}"` : ""}>
            <summary>
              <span class="tdh-acc-num">${o.num}</span>
              <span class="tdh-acc-title">${escapeHtml(o.title)}${o.zh ? ` <span class="zh">${escapeHtml(o.zh)}</span>` : ""}</span>
              ${o.hard ? `<span class="tdh-acc-tag">Nâng cao</span>` : ""}
              <span class="tdh-acc-count">${n ? `${n} câu` : ""}</span>
              <svg class="tdh-acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="tdh-acc-body">
              ${o.hint || o.tools ? `<div class="tdh-acc-hint"><span>${o.hint || ""}</span>${o.tools || ""}</div>` : ""}
              ${o.body}
            </div>
          </details>`;
}

function renderWorkbookTab(l) {
  const b = getCurrentBook();
  const prefix = lessonKey(b.id, l.lesson);
  const cloze = l.exercises.cloze;
  const scramble = l.exercises.scramble;
  const correction = l.exercises.correction;
  const tf = l.exercises.true_false;

  // Track cloze items & remaining word-bank availability
  const ansCounts = {};
  cloze.items.forEach((it) => {
    (it.answers || []).forEach((a) => { ansCounts[a] = (ansCounts[a] || 0) + 1; });
  });
  const usedCounts = {};
  cloze.items.forEach((it, idx) => {
    const idKey = `${prefix}-cloze-${idx}`;
    (clozeUserAnswers[idKey] || []).forEach((val) => {
      if (val) usedCounts[val] = (usedCounts[val] || 0) + 1;
    });
  });
  const availableBankChips = [];
  cloze.words.forEach((w) => {
    const totalAvail = Math.max(1, ansCounts[w] || 0);
    const rem = totalAvail - (usedCounts[w] || 0);
    if (rem > 0) availableBankChips.push({ word: w, rem });
  });

  const clozeHtml = cloze.items.map((item, idx) => {
    const idKey = `${prefix}-cloze-${idx}`;
    const savedAns = clozeUserAnswers[idKey] || new Array(item.answers.length).fill("");
    let blankIdx = 0;
    const renderedPrompt = escapeHtml(item.prompt).replace(/____/g, () => {
      const bIdx = blankIdx++;
      const val = savedAns[bIdx] || "";
      const isFilled = Boolean(val);
      const isFocused = activeClozeSlot && activeClozeSlot.idKey === idKey && activeClozeSlot.blankIdx === bIdx;
      return `<span class="cloze-slot ${isFilled ? "filled" : ""} ${isFocused ? "focused" : ""}" data-cloze-slot="${idKey}" data-blank-idx="${bIdx}" title="${isFilled ? "Bấm để bỏ chọn từ này (trả lại kho gợi ý)" : "Bấm để chọn ô trống này"}">${escapeHtml(val || "____")}</span>`;
    });
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <button class="btn-pill" data-check-cloze="${idKey}" data-idx="${idx}">Kiểm tra</button>
              </div>
              <div class="cloze-sentence">${renderedPrompt}</div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const scrambleHtml = scramble.map((item, idx) => {
    const idKey = `${prefix}-scr-${idx}`;
    const chosenIndices = scrambleUserTiles[idKey] || [];
    const builtSentence = chosenIndices.map((ti) => item.parts[ti]).join("");
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <div class="toolbar-row">
                  <button class="btn-pill" data-reset-scr="${idKey}">↺ Xếp lại</button>
                  <button class="btn-pill primary" data-check-scr="${idKey}" data-idx="${idx}">Kiểm tra</button>
                </div>
              </div>
              <div class="scramble-answer-zone">
                ${chosenIndices.length
            ? chosenIndices.map((ti, pos) => `<button class="tile-btn in-answer" data-remove-tile="${idKey}" data-pos="${pos}">${escapeHtml(item.parts[ti])}</button>`).join("")
            : '<span style="font-size:13px;color:var(--text-soft);">Chọn từ bên dưới</span>'}
              </div>
              <div class="scramble-pool">
                ${item.parts.map((part, ti) => chosenIndices.includes(ti)
            ? ""
            : `<button class="tile-btn" data-add-tile="${idKey}" data-tile-idx="${ti}">${escapeHtml(part)}</button>`).join("")}
              </div>
              ${builtSentence ? `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">Câu hiện tại: <strong class="zh">${escapeHtml(builtSentence)}</strong></div>` : ""}
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const correctionHtml = correction.map((item, idx) => {
    const idKey = `${prefix}-corr-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <button class="btn-pill" data-prefill-corr="${idKey}" data-wrong="${escapeHtml(item.wrong)}">Chép câu sai để sửa</button>
              </div>
              <div class="faulty-box">✕ ${escapeHtml(item.wrong)}</div>
              <input type="text" class="text-input" id="input-${idKey}" placeholder="Gõ câu đúng" />
              <div class="toolbar-row">
                <button class="btn-pill primary" data-check-corr="${idKey}" data-idx="${idx}">Kiểm tra câu sửa</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const tfHtml = tf.map((item, idx) => {
    const idKey = `${prefix}-tf-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Nhận định ${idx + 1}</span></div>
              <div style="font-size:14.5px;font-weight:600;margin-bottom:4px;">${escapeHtml(item.statement)}</div>
              <div class="tf-actions">
                <button class="tf-btn" data-check-tf="${idKey}" data-idx="${idx}" data-choice="true">✓ Đúng</button>
                <button class="tf-btn" data-check-tf="${idKey}" data-idx="${idx}" data-choice="false">✕ Sai</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const hard = buildHardWorkbookData(l, prefix);

  const noHintHtml = hard.noHintItems.map((item, idx) => {
    const idKey = `${prefix}-nohint-${idx}`;
    const fb = drillFeedback[idKey];
    const val = hardNoHintInputs[idKey] || "";
    const showHint = !!hardNoHintUsed[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Thử thách ${idx + 1} <span class="hard-badge">KHÓ · Không kho từ</span></span>
                <button type="button" class="btn-pill" data-hint-nohint="${idKey}">${showHint ? "Ẩn gợi ý" : "Xin gợi ý Pinyin"}</button>
              </div>
              <div class="cloze-sentence">${escapeHtml(item.prompt)}</div>
              <div style="font-size:13.5px;color:var(--text-muted);margin-bottom:8px;">
                <span class="pos-tag">${escapeHtml(item.pos)}</span> Nghĩa từ cần điền: <strong>${escapeHtml(item.vi)}</strong>
                ${showHint ? `<span style="color:var(--primary);font-weight:700;margin-left:8px;">(Pinyin: ${escapeHtml(item.pinyin)} · ${Array.from(item.answer).length} chữ)</span>` : ""}
              </div>
              <input type="text" class="text-input" id="input-${idKey}" data-nohint-input="${idKey}" value="${escapeHtml(val)}" placeholder="Gõ chữ còn thiếu" />
              <button type="button" class="btn-pill primary" data-check-nohint="${idKey}" data-idx="${idx}">✓ Chấm đáp án (+15 XP)</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const hardScrHtml = hard.hardScrambleItems.map((item, idx) => {
    const idKey = `${prefix}-hscr-${idx}`;
    const chosen = hardScrambleTiles[idKey] || [];
    const built = chosen.map((ti) => item.tiles[ti]).join("");
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1} <span class="hard-badge">KHÓ · +${item.distractorCount} chữ nhiễu</span></span>
                <div class="toolbar-row">
                  <button type="button" class="btn-pill" data-reset-hscr="${idKey}">↺ Xếp lại</button>
                  <button type="button" class="btn-pill primary" data-check-hscr="${idKey}" data-idx="${idx}">Kiểm tra (+18 XP)</button>
                </div>
              </div>
              <div style="font-size:14px;font-weight:700;margin-bottom:8px;">🇻🇳 Dịch nghĩa cần ghép: “${escapeHtml(item.vi)}”</div>
              <div class="scramble-answer-zone">
                ${chosen.length
            ? chosen.map((ti, pos) => `<button type="button" class="tile-btn in-answer" data-rem-htile="${idKey}" data-pos="${pos}">${escapeHtml(item.tiles[ti])}</button>`).join("")
            : '<span style="font-size:13px;color:var(--text-soft);">Chọn chữ bên dưới</span>'}
              </div>
              <div class="scramble-pool">
                ${item.tiles.map((ch, ti) => chosen.includes(ti) ? "" : `<button type="button" class="tile-btn" data-add-htile="${idKey}" data-tile-idx="${ti}">${escapeHtml(ch)}</button>`).join("")}
              </div>
              ${built ? `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">Câu hiện tại: <strong class="zh">${escapeHtml(built)}</strong></div>` : ""}
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const mcqHtml = hard.mcqItems.map((item, idx) => {
    const idKey = `${prefix}-hmcq-${idx}`;
    const chosen = hardMcqChosen[idKey];
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Săn lỗi #${idx + 1} <span class="hard-badge">语病题 · Chuẩn đề HSK</span></span>
              </div>
              <div style="font-size:14.5px;font-weight:700;margin-bottom:8px;">Chọn 1 câu MẮC LỖI NGỮ PHÁP / DIỄN ĐẠT SAI dưới đây:</div>
              <div>
                ${item.options.map((opt, oi) => {
            let cls = "hmcq-opt";
            if (typeof chosen === "number") {
              if (opt.isFaulty) cls += " correct";
              else if (chosen === oi) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-hmcq-opt="${oi}" data-idkey="${idKey}" data-idx="${idx}" ${typeof chosen === "number" ? "disabled" : ""}>${String.fromCharCode(65 + oi)}. ${escapeHtml(opt.text)}</button>`;
          }).join("")}
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const strictTransHtml = hard.strictTransItems.map((item, idx) => {
    const idKey = `${prefix}-htrans-${idx}`;
    const fb = drillFeedback[idKey];
    const val = hardTransInputs[idKey] || "";
    return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Dịch ngược #${idx + 1} <span class="hard-badge">KHÓ · Chấm từng chữ</span></span></div>
              <div style="font-size:15px;font-weight:700;margin-bottom:8px;">“${escapeHtml(item.vi)}”</div>
              <input type="text" class="text-input" id="input-${idKey}" data-htrans-input="${idKey}" value="${escapeHtml(val)}" placeholder="Gõ bản dịch bằng chữ Hán" />
              <button type="button" class="btn-pill primary" data-check-htrans="${idKey}" data-idx="${idx}">✓ Chấm đối chiếu từng chữ (+20 XP)</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const bankHtml = `
            <div class="word-bank">
              ${availableBankChips.length
          ? availableBankChips.map((c) => `<button class="bank-chip" data-bank-word="${escapeHtml(c.word)}">${escapeHtml(c.word)}${c.rem > 1 ? ` <span style="font-size:11px;color:var(--primary);font-weight:800;">×${c.rem}</span>` : ""}</button>`).join("")
          : '<span style="font-size:13px;color:var(--text-soft);align-self:center;">Đã dùng hết từ trong kho.</span>'}
            </div>`;
  return `
          <div class="tdh-acc-list">
            ${tdhAcc({ id: "wb-1", num: 1, title: "Điền từ", zh: "选词填空", hint: "Bấm từ trong kho để điền, bấm lại để bỏ.", tools: `<button class="tdh-mini-link" id="btnResetCloze">Làm lại</button>`, body: bankHtml + clozeHtml })}
            ${tdhAcc({ id: "wb-2", num: 2, title: "Sắp xếp thành câu", zh: "连词成句", hint: "Bấm các từ theo đúng thứ tự.", body: scrambleHtml })}
            ${tdhAcc({ id: "wb-3", num: 3, title: "Sửa câu sai", zh: "改错句", hint: "Gõ lại câu cho đúng.", body: correctionHtml })}
            ${tdhAcc({ id: "wb-4", num: 4, title: "Đúng hay sai", zh: "判断题", hint: "Đọc câu và chọn Đúng hoặc Sai.", body: tfHtml })}
            ${tdhAcc({ id: "wb-5", num: 5, title: "Điền từ không gợi ý", zh: "无提示填空", hard: true, anchor: "wbHardAnchor", hint: "Tự gõ chữ còn thiếu.", body: noHintHtml })}
            ${tdhAcc({ id: "wb-6", num: 6, title: "Ghép chữ thành câu", zh: "散字组句", hard: true, hint: "Có chữ thừa, chọn đúng chữ cần dùng.", body: hardScrHtml })}
            ${tdhAcc({ id: "wb-7", num: 7, title: "Bắt lỗi và dịch", zh: "语病与翻译", hard: true, body: mcqHtml + strictTransHtml })}
          </div>
        `;
}

function renderSkillsTab(l) {
  const b = getCurrentBook();
  const prefix = lessonKey(b.id, l.lesson);
  const dictHtml = l.exercises.dictation.map((item, idx) => {
    const idKey = `${prefix}-dict-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Câu ${idx + 1}</span>
                <div class="toolbar-row">
                  <button class="audio-btn" data-speak-rate="1.0" data-speak="${escapeHtml(item.hanzi)}">Nghe</button>
                  <button class="audio-btn" data-speak-rate="0.65" data-speak="${escapeHtml(item.hanzi)}">Nghe chậm</button>
                </div>
              </div>
              <input type="text" class="text-input" id="input-${idKey}" ${state.dictationIme ? 'data-pinyin-ime="true" style="font-family:var(--font-vi);"' : ""} placeholder="${state.dictationIme ? "Gõ pinyin có số, ví dụ ni3 hao3" : "Gõ câu bạn nghe được"}" />
              <div class="toolbar-row">
                <button class="btn-pill primary" data-check-dict="${idKey}" data-idx="${idx}">Chấm chính tả</button>
                <button class="btn-pill" data-reveal-dict="${idKey}" data-idx="${idx}">Xem đáp án</button>
              </div>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const cnViHtml = l.exercises.translation.cn_to_vi.map((item, idx) => {
    const idKey = `${prefix}-cnvi-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Trung sang Việt, câu ${idx + 1}</span>
                <button class="audio-btn" data-speak="${escapeHtml(item.cn)}">Nghe</button>
              </div>
              <div class="zh" style="font-size:18.5px;font-weight:700;margin-bottom:4px;">${escapeHtml(item.cn)}</div>
              <div style="font-size:13px;color:var(--primary);margin-bottom:8px;">${escapeHtml(item.pinyin)}</div>
              <textarea class="text-area" id="input-${idKey}" placeholder="Bản dịch của bạn"></textarea>
              <button class="btn-pill primary" data-reveal-trans="cn_to_vi" data-idkey="${idKey}" data-idx="${idx}">Xem đáp án</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const viCnHtml = l.exercises.translation.vi_to_cn.map((item, idx) => {
    const idKey = `${prefix}-vicn-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header"><span class="drill-idx">Việt sang Trung, câu ${idx + 1}</span></div>
              <div style="font-size:15px;font-weight:700;margin-bottom:8px;">“${escapeHtml(item.vi)}”</div>
              <input type="text" class="text-input" id="input-${idKey}" placeholder="Gõ bằng chữ Hán" />
              <button class="btn-pill primary" data-reveal-trans="vi_to_cn" data-idkey="${idKey}" data-idx="${idx}">Xem đáp án</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  const qaHtml = l.exercises.qa.map((item, idx) => {
    const idKey = `${prefix}-qa-${idx}`;
    const fb = drillFeedback[idKey];
    return `
            <div class="drill-item">
              <div class="drill-q-header">
                <span class="drill-idx">Tình huống ${idx + 1}</span>
                <button class="audio-btn" data-speak="${escapeHtml(item.q)}">Nghe câu hỏi</button>
              </div>
              <div class="zh" style="font-size:18px;font-weight:700;">${escapeHtml(item.q)}</div>
              <div style="font-size:13px;color:var(--primary);margin-bottom:4px;">${escapeHtml(item.pinyin)}</div>
              <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Gợi ý: ${escapeHtml(item.hint)}</div>
              <textarea class="text-area" id="input-${idKey}" placeholder="Câu trả lời của bạn"></textarea>
              <button class="btn-pill primary" data-reveal-qa="${idKey}" data-idx="${idx}">Xem câu trả lời mẫu</button>
              ${fb ? renderFeedbackHtml(fb) : ""}
            </div>
          `;
  }).join("");

  return `
          <div class="tdh-acc-list">
            ${tdhAcc({ id: "sk-1", num: 1, title: "Nghe chép", zh: "听写", hint: state.dictationIme ? "Gõ pinyin kèm số, ví dụ <code>da4 jia1</code> thành dà jiā." : "Nghe rồi gõ lại câu.", tools: `<button class="tdh-mini-link" id="btnToggleDictIme">${state.dictationIme ? "Tắt gõ pinyin số" : "Gõ bằng pinyin số"}</button>`, body: dictHtml })}
            ${tdhAcc({ id: "sk-2", num: 2, title: "Dịch hai chiều", zh: "翻译", hint: "Tự dịch rồi mở đáp án để so.", body: cnViHtml + viCnHtml })}
            ${tdhAcc({ id: "sk-3", num: 3, title: "Hỏi đáp", zh: "情境问答", hint: "Trả lời bằng mẫu câu của bài.", body: qaHtml })}
          </div>
        `;
}

function renderFeedbackHtml(fb) {
  const cls = fb.status === "ok" ? "ok" : fb.status === "bad" ? "bad" : "info";
  const label = fb.status === "ok" ? "Chính xác!" : fb.status === "bad" ? "Chưa chuẩn xác." : "Gợi ý / Đáp án tham khảo:";
  return `
          <div class="feedback-box ${cls}">
            <span class="fb-status">${label}</span> ${fb.html}
          </div>
        `;
}

const writeStore = {};
let writeDrawing = null;

function writeKey() {
  return `${state.bookId}-${state.lessonNum}-${vocabLabState.writeIdx}-${vocabLabState.writeCharIdx}`;
}

function redrawWritePad() {
  const cv = document.getElementById("writePad");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 15;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim() || "#111";
  const strokes = writeStore[writeKey()] || [];
  strokes.forEach((st) => {
    ctx.beginPath();
    st.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y);
    ctx.stroke();
  });
  const cnt = document.getElementById("writeStrokeCount");
  if (cnt) cnt.textContent = String(strokes.length);
}

function canvasPoint(cv, ev) {
  const r = cv.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) * cv.width) / r.width, y: ((ev.clientY - r.top) * cv.height) / r.height };
}

// Các lệnh trước đây chạy ngay trong thân initHoanguApp (đọc DOM/localStorage/window hoặc gắn listener),
// giữ đúng thứ tự gốc. Được initHoanguApp() trong js/main.js gọi lúc DOMContentLoaded.
function initLesson() {
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d && d.matches && d.matches("details[data-acc]")) {
      if (d.open) tdhAccOpen.add(d.dataset.acc); else tdhAccOpen.delete(d.dataset.acc);
    }
  }, true);
}

// ===== Xử lý click của tệp này (tách từ listener click trong js/main.js, phiếu tasks/003) =====
// Click: nút đọc [data-speak], đọc tiêu đề, phát/dừng toàn bộ hội thoại.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleStudyAudioClick(e) {
  const speakBtn = e.target.closest("[data-speak]");
  if (speakBtn) {
    const r = speakBtn.dataset.speakRate ? Number(speakBtn.dataset.speakRate) : undefined;
    speak(speakBtn.dataset.speak, r);
    return true;
  }

  if (e.target.closest("#btnSpeakTitle")) {
    const l = getCurrentLesson();
    if (l) speak(l.title);
    return true;
  }

  if (e.target.closest("#btnSpeakAllDialogues")) {
    startOrToggleDialoguePlayback();
    return true;
  }

  if (e.target.closest("#btnStopDialogues")) {
    stopDialoguePlayback();
    return true;
  }
  return false;
}

// Click: tab Từ vựng: ảnh từ vựng, chọn chế độ, Thẻ từ, Trắc nghiệm, Gõ pinyin, Ghép cặp.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleVocabLabClick(e) {
  // Smart Vocab Lab Interactions
  const editVocabImgBtn = e.target.closest("[data-edit-vocab-img]");
  if (editVocabImgBtn) {
    openVocabImgModal(editVocabImgBtn.dataset.editVocabImg);
    return true;
  }

  if (e.target.id === "btnToggleVocabImg") {
    state.showVocabImages = state.showVocabImages === false;
    saveState();
    renderTabContent();
    return true;
  }

  if (e.target.id === "btnCloseVocabImg" || e.target.id === "vocabImgModal") {
    document.getElementById("vocabImgModal").classList.add("hidden");
    return true;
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
    return true;
  }

  if (e.target.id === "btnResetVocabImg") {
    if (vocabImgTargetHanzi && state.customWordImages) {
      delete state.customWordImages[vocabImgTargetHanzi];
      saveState();
      openVocabImgModal(vocabImgTargetHanzi);
      renderTabContent();
    }
    return true;
  }

  const vModeBtn = e.target.closest("[data-vmode]");
  if (vModeBtn) {
    stopFcAutoplay();
    vocabLabState.subMode = vModeBtn.dataset.vmode;
    renderTabContent();
    return true;
  }

  const switchTabBtn = e.target.closest("[data-switch-tab]");
  if (switchTabBtn) {
    stopDialoguePlayback(true);
    stopFcAutoplay();
    state.activeTab = switchTabBtn.dataset.switchTab;
    saveState();
    renderTabContent();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  if (e.target.closest("#btnToggleVocabList")) {
    vocabLabState.showVocabList = !vocabLabState.showVocabList;
    renderTabContent();
    return true;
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
    return true;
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
    return true;
  }

  if (e.target.closest("#btnFcReplayStroke")) {
    startFlashcardStrokeAnimation(0);
    return true;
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
    return true;
  }

  if (e.target.id === "btnToggleFcFilter" || e.target.id === "btnShowAllCards") {
    stopFcStrokeAnim();
    vocabLabState.onlyUnmastered = !vocabLabState.onlyUnmastered;
    vocabLabState.fcIndex = 0;
    vocabLabState.flipped = false;
    vocabLabState.fcOrder = [];
    renderTabContent();
    return true;
  }

  if (e.target.id === "btnToggleFcPinyin") {
    vocabLabState.fcShowPinyin = !vocabLabState.fcShowPinyin;
    renderTabContent();
    return true;
  }

  if (e.target.id === "btnFcPrev") {
    stopFcStrokeAnim();
    vocabLabState.fcIndex -= 1;
    vocabLabState.flipped = false;
    renderTabContent();
    return true;
  }

  if (e.target.id === "btnFcNext") {
    stopFcStrokeAnim();
    vocabLabState.fcIndex += 1;
    vocabLabState.flipped = false;
    renderTabContent();
    return true;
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
    return true;
  }

  const qDirBtn = e.target.closest("[data-quiz-dir]");
  if (qDirBtn) {
    vocabLabState.quizDir = qDirBtn.dataset.quizDir;
    initVocabQuiz(getCurrentLesson());
    renderTabContent();
    if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
      speak(vocabLabState.quizList[0].target.hanzi);
    }
    return true;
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
    return true;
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
    return true;
  }

  if (e.target.id === "btnQuizRestart") {
    initVocabQuiz(getCurrentLesson());
    renderTabContent();
    if (vocabLabState.quizDir === "audio_zh" && vocabLabState.quizList.length) {
      speak(vocabLabState.quizList[0].target.hanzi);
    }
    return true;
  }

  // Dedicated Zero-IME Pinyin Typing controls
  if (e.target.id === "btnToggleTypingHelp") {
    vocabLabState.typingShowHelp = !vocabLabState.typingShowHelp;
    renderTabContent();
    return true;
  }
  const tpCharBtn = e.target.closest("[data-typing-char]");
  if (tpCharBtn) {
    vocabLabState.typingInput += tpCharBtn.dataset.typingChar;
    const inp = document.getElementById("typingInput");
    if (inp) { inp.value = vocabLabState.typingInput; inp.focus(); }
    return true;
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
    return true;
  }
  if (e.target.id === "btnTypingCheck") {
    const inp = document.getElementById("typingInput");
    if (inp) {
      bindPinyinIme(inp);
      vocabLabState.typingInput = inp.value;
    }
    const tItem = vocabLabState.typingList[vocabLabState.typingIdx];
    if (!tItem) return true;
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
    return true;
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
    return true;
  }
  if (e.target.id === "btnTypingRestart") {
    initVocabTyping(getCurrentLesson());
    renderTabContent();
    return true;
  }

  const matchBtn = e.target.closest("[data-match-idx]");
  if (matchBtn && !vocabLabState.matchWrongPair) {
    const idx = Number(matchBtn.dataset.matchIdx);
    const tile = vocabLabState.matchTiles[idx];
    if (!tile || vocabLabState.matchMatchedIds[tile.id]) return true;
    if (tile.type === "zh") speak(tile.hanzi);

    if (vocabLabState.matchSelected === null) {
      vocabLabState.matchSelected = idx;
      renderTabContent();
      return true;
    }
    if (vocabLabState.matchSelected === idx) {
      vocabLabState.matchSelected = null;
      renderTabContent();
      return true;
    }
    const first = vocabLabState.matchTiles[vocabLabState.matchSelected];
    if (first.type === tile.type) {
      vocabLabState.matchSelected = idx;
      renderTabContent();
      return true;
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
    return true;
  }

  if (e.target.id === "btnMatchRestart") {
    initVocabMatch(getCurrentLesson());
    renderTabContent();
    return true;
  }
  return false;
}

// Click: tab Bài khóa: lặp câu, tự dừng, Pinyin, câu trước/sau trên thanh dính.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleStudyControlsClick(e) {
  const loopBtn = e.target.closest("[data-loop-line]");
  if (loopBtn) {
    toggleLoopLine(Number(loopBtn.dataset.loopLine));
    return true;
  }
  if (e.target.closest("#btnToggleAutoPause")) {
    state.autoPause = !state.autoPause;
    saveState();
    renderTabContent();
    return true;
  }
  if (e.target.closest("#btnStudyTogglePinyin")) {
    state.showPinyin = state.showPinyin === false;
    saveState();
    applyAppearance();
    renderTabContent();
    return true;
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
    return true;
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
    return true;
  }
  return false;
}

// Click: tab Từ vựng: Tập viết và Điền từ.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleWriteRecallClick(e) {
  const wCharBtn = e.target.closest("[data-write-char]");
  if (wCharBtn) {
    vocabLabState.writeCharIdx = Number(wCharBtn.dataset.writeChar);
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnWriteNext" || e.target.id === "btnWritePrev") {
    const src = getActiveVocabSource(getCurrentLesson());
    const n = Math.max(1, src.vocab.length);
    vocabLabState.writeIdx = (vocabLabState.writeIdx + (e.target.id === "btnWriteNext" ? 1 : n - 1)) % n;
    vocabLabState.writeCharIdx = 0;
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnWriteUndo") {
    const arr = writeStore[writeKey()];
    if (arr) arr.pop();
    redrawWritePad();
    return true;
  }
  if (e.target.id === "btnWriteClear") {
    delete writeStore[writeKey()];
    redrawWritePad();
    return true;
  }
  if (e.target.id === "btnWriteGhost") {
    vocabLabState.writeGhost = !vocabLabState.writeGhost;
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnWriteDone") {
    addXp(3);
    e.target.textContent = "✓ Đã ghi nhận!";
    return true;
  }

  const rcModeBtn = e.target.closest("[data-recall-mode]");
  if (rcModeBtn) {
    vocabLabState.recallMode = rcModeBtn.dataset.recallMode;
    vocabLabState.recallInput = "";
    vocabLabState.recallFeedback = null;
    renderTabContent();
    return true;
  }
  const rcCharBtn = e.target.closest("[data-recall-char]");
  if (rcCharBtn) {
    vocabLabState.recallInput += rcCharBtn.dataset.recallChar;
    const inp = document.getElementById("recallInput");
    if (inp) inp.value = vocabLabState.recallInput;
    return true;
  }
  if (e.target.id === "btnRecallBackspace") {
    const chars = Array.from(vocabLabState.recallInput);
    chars.pop();
    vocabLabState.recallInput = chars.join("");
    const inp = document.getElementById("recallInput");
    if (inp) inp.value = vocabLabState.recallInput;
    return true;
  }
  if (e.target.id === "btnRecallClear") {
    vocabLabState.recallInput = "";
    const inp = document.getElementById("recallInput");
    if (inp) inp.value = "";
    return true;
  }
  if (e.target.id === "btnRecallTogglePy") {
    vocabLabState.recallShowPinyin = !vocabLabState.recallShowPinyin;
    renderTabContent();
    return true;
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
    return true;
  }
  if (e.target.id === "btnRecallNext") {
    vocabLabState.recallIdx = (vocabLabState.recallIdx + 1) % vocabLabState.recallList.length;
    vocabLabState.recallInput = "";
    vocabLabState.recallFeedback = null;
    renderTabContent();
    return true;
  }
  return false;
}

// Click: đóng dấu bài, bài tiếp, bật/tắt bản dịch, tốc độ đọc, đổi Sáng/Tối.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleLessonFooterClick(e) {
  if (e.target.closest("[data-tdh-complete]")) {
    const realBtn = document.getElementById("btnToggleComplete");
    if (realBtn) realBtn.click();
    return true;
  }
  if (e.target.closest("[data-tdh-next-lesson]")) {
    const realNext = document.getElementById("btnNextLesson");
    if (realNext) realNext.click();
    return true;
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
    return true;
  }

  if (e.target.closest("#btnNextLesson")) {
    const b = getCurrentBook();
    if (b && state.lessonNum < b.lessons.length) selectLesson(state.lessonNum + 1);
    else {
      const bi = BOOK_ORDER.indexOf(state.bookId);
      if (bi >= 0 && bi < BOOK_ORDER.length - 1) selectBook(BOOK_ORDER[bi + 1], 1, "lesson");
    }
    return true;
  }

  if (e.target.id === "btnToggleVi") {
    state.showVi = !state.showVi;
    saveState();
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnToggleRate") {
    const order = [1.0, 0.65, 0.85, 1.25];
    const curIdx = order.indexOf(Number(state.speechRate));
    state.speechRate = order[(curIdx + 1) % order.length];
    saveState();
    renderTabContent();
    return true;
  }
  if (e.target.closest("#btnToggleTheme")) {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
    return true;
  }
  return false;
}

// Click: tab Bài tập: điền chỗ trống, xếp chữ, sửa lỗi, đúng/sai, nghe chép, hiện đáp án.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleWorkbookClick(e) {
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
    return true;
  }

  const bankChip = e.target.closest("[data-bank-word]");
  if (bankChip) {
    const l = getCurrentLesson();
    const slot = activeClozeSlot || setFirstUnfilledCloze(l);
    if (!slot) return true;
    const item = l.exercises.cloze.items[slot.itemIdx];
    if (!clozeUserAnswers[slot.idKey]) clozeUserAnswers[slot.idKey] = new Array(item.answers.length).fill("");
    clozeUserAnswers[slot.idKey][slot.blankIdx] = bankChip.dataset.bankWord;
    delete drillFeedback[slot.idKey];
    activeClozeSlot = null;
    setFirstUnfilledCloze(l);
    renderTabContent();
    return true;
  }

  if (e.target.id === "btnResetCloze") {
    const prefix = lessonKey(state.bookId, state.lessonNum) + "-cloze-";
    Object.keys(clozeUserAnswers).forEach((k) => { if (k.startsWith(prefix)) delete clozeUserAnswers[k]; });
    Object.keys(drillFeedback).forEach((k) => { if (k.startsWith(prefix)) delete drillFeedback[k]; });
    activeClozeSlot = null;
    renderTabContent();
    return true;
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
    return true;
  }

  // Scramble tiles
  const addTile = e.target.closest("[data-add-tile]");
  if (addTile) {
    const idKey = addTile.dataset.addTile;
    const ti = Number(addTile.dataset.tileIdx);
    if (!scrambleUserTiles[idKey]) scrambleUserTiles[idKey] = [];
    scrambleUserTiles[idKey].push(ti);
    renderTabContent();
    return true;
  }
  const remTile = e.target.closest("[data-remove-tile]");
  if (remTile) {
    const idKey = remTile.dataset.removeTile;
    const pos = Number(remTile.dataset.pos);
    if (scrambleUserTiles[idKey]) scrambleUserTiles[idKey].splice(pos, 1);
    renderTabContent();
    return true;
  }
  const resetScr = e.target.closest("[data-reset-scr]");
  if (resetScr) {
    const idKey = resetScr.dataset.resetScr;
    delete scrambleUserTiles[idKey];
    delete drillFeedback[idKey];
    renderTabContent();
    return true;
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
    return true;
  }

  // Error correction
  const preCorr = e.target.closest("[data-prefill-corr]");
  if (preCorr) {
    const inp = document.getElementById("input-" + preCorr.dataset.prefillCorr);
    if (inp) { inp.value = preCorr.dataset.wrong; inp.focus(); }
    return true;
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
    return true;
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
    return true;
  }

  // Dictation
  if (e.target.id === "btnToggleDictIme") {
    state.dictationIme = !state.dictationIme;
    saveState();
    renderTabContent();
    return true;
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
    return true;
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
    return true;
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
    return true;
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
    return true;
  }
  return false;
}

// Click: Bài tập nâng cao (mục 5–7).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleHardWorkbookClick(e) {
  // Hard Workbook Challenges (Sections 5-7)
  if (e.target.id === "btnJumpHardDrills") {
    const el = document.getElementById("wbHardAnchor");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }
  const hintNoHint = e.target.closest("[data-hint-nohint]");
  if (hintNoHint) {
    const idKey = hintNoHint.dataset.hintNohint;
    hardNoHintUsed[idKey] = !hardNoHintUsed[idKey];
    renderTabContent();
    return true;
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
    return true;
  }
  const addHTile = e.target.closest("[data-add-htile]");
  if (addHTile) {
    const idKey = addHTile.dataset.addHtile;
    const ti = Number(addHTile.dataset.tileIdx);
    if (!hardScrambleTiles[idKey]) hardScrambleTiles[idKey] = [];
    hardScrambleTiles[idKey].push(ti);
    renderTabContent();
    return true;
  }
  const remHTile = e.target.closest("[data-rem-htile]");
  if (remHTile) {
    const idKey = remHTile.dataset.remHtile;
    const pos = Number(remHTile.dataset.pos);
    if (hardScrambleTiles[idKey]) hardScrambleTiles[idKey].splice(pos, 1);
    renderTabContent();
    return true;
  }
  const resetHScr = e.target.closest("[data-reset-hscr]");
  if (resetHScr) {
    const idKey = resetHScr.dataset.resetHscr;
    delete hardScrambleTiles[idKey];
    delete drillFeedback[idKey];
    renderTabContent();
    return true;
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
    return true;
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
    return true;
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
    return true;
  }
  return false;
}

// Click: màu thanh điệu và Đóng vai.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleRoleplayClick(e) {
  // Focus Mode removed in 3-tier layout (no sidebar); keep safe Tone Color, Roleplay & Floating Player controls
  if (e.target.closest("#btnToggleToneColor")) {
    state.toneColors = !state.toneColors;
    saveState();
    renderTabContent();
    return true;
  }
  if (e.target.closest("#btnToggleRoleplay")) {
    stopDialoguePlayback();
    roleplayState.active = !roleplayState.active;
    roleplayState.playing = false;
    roleplayState.turnIdx = 0;
    roleplayState.runId += 1;
    renderTabContent();
    return true;
  }
  const rpSpeakerBtn = e.target.closest("[data-rp-speaker]");
  if (rpSpeakerBtn) {
    roleplayState.userSpeaker = rpSpeakerBtn.dataset.rpSpeaker;
    roleplayState.playing = false;
    roleplayState.turnIdx = 0;
    roleplayState.runId += 1;
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnRpMask") {
    roleplayState.maskUserText = !roleplayState.maskUserText;
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnRpStart") {
    stopDialoguePlayback();
    roleplayState.playing = true;
    roleplayState.turnIdx = 0;
    stepRoleplay();
    return true;
  }
  if (e.target.id === "btnRpNext") {
    roleplayState.turnIdx += 1;
    stepRoleplay();
    return true;
  }
  if (e.target.id === "btnRpMic") {
    runRoleplayMic();
    return true;
  }
  return false;
}

// Click: 4 bài khóa, Đọc hiểu, Nghe chép theo bài khóa.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleStudyTextClick(e) {
  // 4-Part Textbook Texts, Reading Comprehension & Per-Text Dictation controls
  const textPartBtn = e.target.closest("[data-text-part]");
  if (textPartBtn) {
    stopDialoguePlayback(true);
    roleplayState.playing = false; roleplayState.turnIdx = 0; roleplayState.userSpeaker = ""; roleplayState.runId += 1;
    studyTextState.textIdx = Number(textPartBtn.dataset.textPart) || 0;
    studyTextState.subMode = "read";
    studyTextState.showRefInQuiz = false;
    renderTabContent();
    return true;
  }
  const textSubBtn = e.target.closest("[data-text-submode]");
  if (textSubBtn) {
    stopDialoguePlayback(true);
    studyTextState.subMode = textSubBtn.dataset.textSubmode;
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnToggleTextRef") {
    studyTextState.showRefInQuiz = !studyTextState.showRefInQuiz;
    renderTabContent();
    return true;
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
    return true;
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
    return true;
  }
  if (e.target.id === "btnToggleTextDictIme") {
    state.dictationIme = !state.dictationIme;
    saveState();
    renderTabContent();
    return true;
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
    return true;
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
    return true;
  }
  return false;
}

// Click: thanh phát nổi (phát/dừng/câu trước/câu sau/tốc độ).
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleFloatingPlayerClick(e) {
  // Floating Player Bar controls
  if (e.target.id === "btnFpPlay") {
    startOrToggleDialoguePlayback();
    return true;
  }
  if (e.target.id === "btnFpStop") {
    stopDialoguePlayback();
    return true;
  }
  if (e.target.id === "btnFpPrev") {
    dialoguePlayer.idx = Math.max(0, dialoguePlayer.idx - 1);
    dialoguePlayer.paused = false;
    playCurrentDialogueLine();
    return true;
  }
  if (e.target.id === "btnFpNext") {
    const l = getCurrentLesson();
    const activeLines = getActiveDialogueLines(l);
    if (l && dialoguePlayer.idx < activeLines.length - 1) {
      dialoguePlayer.idx += 1;
      dialoguePlayer.paused = false;
      playCurrentDialogueLine();
    } else stopDialoguePlayback();
    return true;
  }
  if (e.target.id === "btnToggleRateFp") {
    const order = [1.0, 0.65, 0.85, 1.25];
    const curIdx = order.indexOf(Number(state.speechRate));
    state.speechRate = order[(curIdx + 1) % order.length];
    saveState();
    updateFloatingPlayerBar();
    if (state.activeTab === "study") renderTabContent();
    return true;
  }
  return false;
}

// Click: Tổng ôn nhiều bài.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleMixedReviewClick(e) {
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
    return true;
  }
  if (e.target.id === "btnCloseMixedReview" || e.target.id === "mixedReviewModal") {
    document.getElementById("mixedReviewModal").classList.add("hidden");
    return true;
  }
  const mrBookBtn = e.target.closest("[data-mr-book]");
  if (mrBookBtn) {
    mixedReviewState.modalBookId = mrBookBtn.dataset.mrBook;
    renderMixedReviewModal();
    if (!curriculum[mixedReviewState.modalBookId]) {
      ensureBookLoaded(mixedReviewState.modalBookId).then(() => renderMixedReviewModal());
    }
    return true;
  }
  const mrModeBtn = e.target.closest("[data-mr-mode]");
  if (mrModeBtn) {
    mixedReviewState.startMode = mrModeBtn.dataset.mrMode;
    renderMixedReviewModal();
    return true;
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
    return true;
  }
  if (e.target.id === "btnMrClearAll") {
    mixedReviewState.selectedKeys = {};
    renderMixedReviewModal();
    return true;
  }
  if (e.target.id === "btnStartMixedReview") {
    const { selectedKeys, uniqueWords } = computeMixedReviewSelection();
    if (!selectedKeys.length || !uniqueWords.length) return true;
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
    return true;
  }
  if (e.target.id === "btnExitMixedReview") {
    mixedReviewState.active = false;
    resetVocabLabForLesson();
    renderTabContent();
    return true;
  }
  return false;
}
