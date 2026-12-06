// Tiếng Trung Dễ Hiểu · js/lesson.js — Tab Bài khóa (renderStudyTab), tab Ngữ pháp & truyện tranh (renderGrammarTab), hàm dùng chung (shuffleArr, renderFeedbackHtml), initLesson. Cuối tệp: xử lý click của mảng này (handleStudyAudioClick, handleStudyControlsClick (gồm nút Ngữ pháp), handleLessonFooterClick (#btnToggleComplete), handleRoleplayClick, handleStudyTextClick, handleFloatingPlayerClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30; vocab.js và workbook.js tách ra từ tệp này, phiếu tasks/008, 2026-12-04).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: getCurrentBook, lessonKey, getActiveLessonTexts, studyTextState, roleplayState, escapeHtml … (+29)
//   - ui.js: tr, applyAppearance, applyTheme
//   - home.js: renderRubyHanzi
//   - workbook.js: tdhAccOpen
//   - tools.js: renderDictClickableChinese, memoKey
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
                ${roleplayState.active ? "" : `<div class="tdh-say-row"><button type="button" class="audio-btn tdh-say-btn" data-say-try="${escapeHtml(d.hanzi)}" title="Đọc to câu này, web sẽ chấm từng chữ" aria-label="Nói thử câu này">🎤 Nói thử</button><span class="tdh-say-res" data-say-res aria-live="polite"></span></div>`}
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

function grammarCharSrc(charKey) {
  return `assets/grammar/${encodeURIComponent(String(charKey || ""))}.webp`;
}

function formatGrammarInline(text) {
  return escapeHtml(String(text || ""))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/_(.+?)_/g, "<em>$1</em>");
}

function renderGrammarBubble(b, fnPrefix, isSoloPanel, isSingleInDuo) {
  const side = isSoloPanel ? "center" : (b.side || "left");
  const alignCls = isSingleInDuo
    ? ` align-${side} solo-${side}`
    : (isSoloPanel ? " align-center" : "");
  const tailCls = `tail-${side}`;
  const fnHtml = b.fn
    ? `<button type="button" class="gm-fn-ref" data-gm-fn="${escapeHtml(`${fnPrefix}-${b.fn}`)}" title="Xem chú thích *${b.fn}">*${b.fn}</button>`
    : "";
  const zhHtml = b.zh
    ? `<div class="gm-zh${b.wrong ? " is-wrong" : ""}">${b.wrong ? escapeHtml(b.zh) : renderColoredHanzi(b.zh, b.py)}${fnHtml}</div>`
    : "";
  const speakBtnHtml = (!b.wrong && b.speak && b.zh)
    ? `<button type="button" class="gm-audio-mini" data-speak="${escapeHtml(b.zh)}" title="Nghe câu mẫu" aria-label="Nghe câu mẫu">${ico("volume")}</button>`
    : "";
  const topHtml = zhHtml
    ? (speakBtnHtml ? `<div class="gm-line-top">${zhHtml}${speakBtnHtml}</div>` : zhHtml)
    : "";
  const pyHtml = (!b.wrong && b.py)
    ? `<div class="gm-py pinyin-aux">${renderColoredPinyin(b.py)}</div>`
    : "";
  const sayViHtml = b.sayVi
    ? `<div class="gm-say-vi">${formatGrammarInline(b.sayVi)}${!b.zh ? fnHtml : ""}</div>`
    : "";
  const viHtml = b.vi
    ? `<div class="gm-vi">${formatGrammarInline(b.vi)}</div>`
    : "";
  return `<div class="gm-speech${alignCls} has-tail ${tailCls}">${topHtml}${pyHtml}${sayViHtml}${viHtml}</div>`;
}

function renderGrammarComicsHtml(l, comics, key) {
  const chaptersHtml = (l.grammarPoints || []).map((g, idx) => {
    const c = comics[idx];
    if (!c) return "";
    const fnPrefix = `gm-fn-${key}-${idx}`;
    const panelsHtml = (c.panels || []).map((p, pIdx) => {
      const isDuo = p.layout === "duo";
      const bubbles = p.bubbles || [];
      const isDuoRow = isDuo && bubbles.length > 1;
      const isSingleInDuo = isDuo && bubbles.length === 1;
      const bubblesHtml = bubbles
        .map((b) => renderGrammarBubble(b, fnPrefix, !isDuo, isSingleInDuo))
        .join("");
      const charsHtml = (p.chars || []).map((cKey) => {
        const isMao = String(cKey).startsWith("mao_");
        return `<img class="${isMao ? "is-mao" : "is-alex"}" src="${grammarCharSrc(cKey)}" alt="${isMao ? "Tiểu Mao" : "Thầy Alex"}" loading="lazy">`;
      }).join("");
      return `
        <div class="gm-panel">
          <span class="gm-koma-num">${pIdx + 1}</span>
          ${p.stamp ? `<span class="gm-stamp">${escapeHtml(p.stamp)}</span>` : ""}
          <div class="gm-bubbles${isDuoRow ? " duo-row" : ""}${p.stamp ? " has-stamp" : ""}">${bubblesHtml}</div>
          <div class="gm-cast${isDuo ? " duo" : ""}">${charsHtml}</div>
        </div>
      `;
    }).join("");
    const footnotesHtml = (c.footnotes && c.footnotes.length)
      ? `<div class="gm-footnotes">${c.footnotes.map((fn, fnIdx) =>
          `<p class="gm-fn-item" id="${escapeHtml(`${fnPrefix}-${fnIdx + 1}`)}"><span class="gm-fn-mark">${escapeHtml(fn.mark || `*${fnIdx + 1}`)}</span>${formatGrammarInline(fn.text)}</p>`
        ).join("")}</div>`
      : "";
    return `
      <section class="gm-chapter">
        <div class="gm-chapter-head">
          <div class="gm-chapter-title-row">
            <span class="gm-ch-index">${String(idx + 1).padStart(2, "0")}</span>
            <h3 class="gm-ch-title">${escapeHtml(g.title)}</h3>
          </div>
          <div class="gm-chapter-right">
            ${c.formula ? `<span class="gm-ch-formula">${escapeHtml(c.formula)}</span>` : ""}
            <button type="button" class="tdh-share-btn" data-share-grammar="${idx}" title="Lưu ảnh PNG thẻ ngữ pháp này"><svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Lưu ảnh thẻ</span></button>
          </div>
        </div>
        <div class="gm-page cols-${c.cols === 3 ? 3 : 2}">${panelsHtml}</div>
        ${footnotesHtml}
      </section>
    `;
  }).join("");
  return `<div class="gm-chapters">${chaptersHtml}</div>`;
}

function renderGrammarTab(l) {
  const key = lessonKey(state.bookId, l.lesson);
  const comics = window.GRAMMAR_COMICS && window.GRAMMAR_COMICS[key];
  const hasComics = Array.isArray(comics) && comics.length > 0;
  const activeMode = hasComics && grammarTabState.mode !== "text" ? "comic" : "text";

  const grammarHtml = (l.grammarPoints || []).map((g, idx) => `
          <div class="grammar-card">
            <div class="tdh-gm-text-head">
              <div>
                <span class="bento-label">Cấu trúc</span>
                <h3 class="grammar-title">${escapeHtml(g.title)}</h3>
              </div>
              <button type="button" class="tdh-share-btn" data-share-grammar="${idx}" title="Lưu ảnh PNG thẻ ngữ pháp này"><svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Lưu ảnh thẻ</span></button>
            </div>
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

  const headHtml = hasComics ? `
            <div class="gm-bar">
              <div>
                <h2 class="gm-bar-title">${(l.grammarPoints || []).length} điểm ngữ pháp</h2>
                <p class="gm-bar-sub">Đọc nhanh qua truyện ngắn của Thầy Alex &amp; Tiểu Mao — chi tiết dài xem ở dấu <strong style="color:var(--seal,#bb3a30)">*</strong> hoặc chuyển Dạng chữ</p>
              </div>
              <div class="gm-bar-actions">
                <div class="gm-switch" role="tablist" aria-label="Chế độ xem ngữ pháp">
                  <button type="button" class="gm-switch-btn${activeMode === "comic" ? " active" : ""}" data-gm-mode="comic" role="tab" aria-selected="${activeMode === "comic" ? "true" : "false"}">Truyện tranh</button>
                  <button type="button" class="gm-switch-btn${activeMode === "text" ? " active" : ""}" data-gm-mode="text" role="tab" aria-selected="${activeMode === "text" ? "true" : "false"}">Dạng chữ</button>
                </div>
                <button type="button" class="btn-pill" data-switch-tab="workbook" style="font-size:12px;padding:6px 12px;">Làm bài tập</button>
              </div>
            </div>
          ` : `
            <div class="section-head">
              <h2 class="section-title">${(l.grammarPoints || []).length} điểm ngữ pháp</h2>
              <button type="button" class="btn-pill" data-switch-tab="workbook" style="font-size:12px;padding:5px 10px;">Làm bài tập</button>
            </div>
          `;

  return `
          <div class="section-card">
            ${headHtml}
            ${l.etymology ? `
              <div class="etym-box">
                <h3 class="etym-title">${escapeHtml(l.etymology.title)}</h3>
                <p class="etym-body">${escapeHtml(l.etymology.detail)}</p>
              </div>
            ` : ""}
            ${activeMode === "comic" ? renderGrammarComicsHtml(l, comics, key) : `<div class="grammar-list">${grammarHtml}</div>`}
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

function renderFeedbackHtml(fb) {
  const cls = fb.status === "ok" ? "ok" : fb.status === "bad" ? "bad" : "info";
  const label = fb.status === "ok" ? "Chính xác!" : fb.status === "bad" ? "Chưa chuẩn xác." : "Gợi ý / Đáp án tham khảo:";
  return `
          <div class="feedback-box ${cls}">
            <span class="fb-status">${label}</span> ${fb.html}
          </div>
        `;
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
  const sayBtn = e.target.closest("[data-say-try]");
  if (sayBtn) {
    runSayTry(sayBtn);
    return true;
  }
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

// Click: tab Bài khóa: lặp câu, tự dừng, Pinyin, câu trước/sau trên thanh dính.
// Gọi từ listener click trong initMain() (js/main.js) theo đúng thứ tự cũ; trả về true khi đã xử lý xong (listener dừng).
function handleStudyControlsClick(e) {
  const gmModeBtn = e.target.closest("[data-gm-mode]");
  if (gmModeBtn) {
    grammarTabState.mode = gmModeBtn.dataset.gmMode === "text" ? "text" : "comic";
    renderTabContent();
    return true;
  }
  const gmFnBtn = e.target.closest("[data-gm-fn]");
  if (gmFnBtn) {
    const target = document.getElementById(gmFnBtn.dataset.gmFn);
    if (target) {
      document.querySelectorAll(".gm-fn-item.is-flash").forEach((el) => el.classList.remove("is-flash"));
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      target.classList.add("is-flash");
      setTimeout(() => target.classList.remove("is-flash"), 1500);
    }
    return true;
  }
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
