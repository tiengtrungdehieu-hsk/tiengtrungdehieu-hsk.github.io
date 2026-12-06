// Tiếng Trung Dễ Hiểu · js/vocab.js — Tab Từ vựng (renderVocabLabTab + 6 chế độ: Thẻ nhớ, Trắc nghiệm, Gõ Pinyin, Ghép cặp, Điền từ, Tập viết), markLessonModeDone, Tổng ôn nhiều bài (renderMixedReviewModal), bảng viết (writeStore, redrawWritePad, canvasPoint). Cuối tệp: xử lý click của mảng này (handleVocabLabClick, handleWriteRecallClick, handleMixedReviewClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ lesson.js, phiếu tasks/008, 2026-12-04; lesson.js tách từ app.js cũ, phiếu tasks/001).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: getCurrentBook, state, saveState, vocabLabState, mixedReviewState, formatLessonDisplayNum … (+30),
//     recordVocabSrs (phiếu 014: Thẻ nhớ / Trắc nghiệm / Gõ Pinyin / Điền từ ghi lịch ôn vào state.vocabSrs)
//   - ui.js: tr, closeMobileDrawer
//   - home.js: isWordSaved, renderRubyHanzi
//   - lesson.js: shuffleArr, renderFeedbackHtml
//   - tools.js: stopFcStrokeAnim, getCharStrokeData, buildStrokeStepStripHtml, startFlashcardStrokeAnimation, estimateFcWordStrokeDurationMs
"use strict";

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
                        <div class="tdh-say-row" data-no-flip="1"><button type="button" class="audio-btn tdh-say-btn" data-no-flip="1" data-say-try="${escapeHtml(v.hanzi)}" title="Đọc to từ này, web sẽ chấm từng chữ">🎤 Nói thử</button><span class="tdh-say-res" data-say-res aria-live="polite"></span></div>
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
      const wgOn = wgActiveFor(curCh);
      const wgState = wgOn ? wgGetState(writeKey()) : null;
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
                <div class="write-stage sketch-keep${wgOn ? " tdh-wg-stage" : ""}" id="writeStage">
                  ${wgOn ? `<svg id="writeGradeLayer" class="tdh-wg-layer" viewBox="0 0 1024 1024" aria-hidden="true">${wgLayerInner(curCh, wgState)}</svg>` : (vocabLabState.writeGhost ? `<div class="write-ghost">${escapeHtml(curCh)}</div>` : "")}
                  <div id="writeStrokeOverlay" class="hidden" style="position:absolute;inset:0;pointer-events:none;z-index:3;background:var(--bg-surface);"></div>
                  <canvas id="writePad" width="680" height="680"></canvas>
                </div>
                ${wgOn
                  ? `<div class="tdh-wg-msg" id="writeGradeMsg" aria-live="polite">${wgMsgHtml(curCh, wgState)}</div>`
                  : `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Số nét đã vẽ: <strong id="writeStrokeCount">0</strong> · Tô theo chữ mờ, vẽ bằng chuột hoặc ngón tay</div>`}
                <div class="toolbar-row" style="justify-content:center;margin-bottom:10px;">
                  ${getCharStrokeData(curCh) ? `<button type="button" class="btn-pill ${wgOn ? "" : "primary"}" id="btnWgToggle" title="Máy chấm từng nét: đúng thứ tự, đúng hướng">${wgOn ? "✍️ Viết tự do" : "🎯 Bật chấm nét"}</button>` : ""}
                  ${getCharStrokeData(curCh) ? `<button type="button" class="btn-pill" id="btnWriteAnimate">▶ Xem cách viết “${escapeHtml(curCh)}”</button>` : ""}
                  ${wgOn ? `<button type="button" class="btn-pill" id="btnWgHint">💡 Gợi ý nét</button>` : ""}
                  <button class="btn-pill" id="btnWriteUndo">↶ Xóa nét cuối</button>
                  <button class="btn-pill" id="btnWriteClear">${wgOn ? "↻ Viết lại" : "Xóa hết"}</button>
                  <button class="btn-pill" id="btnWriteGhost">${vocabLabState.writeGhost ? "Ẩn chữ mờ (tự viết)" : "Hiện chữ mờ"}</button>
                  ${wgOn ? "" : `<button class="btn-pill primary" id="btnWriteDone">✓ Đã viết xong (+3 XP)</button>`}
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

/* ===== Chấm nét viết tay (Claude, 06/12) =====
   Mỗi nét người học vẽ được so với đường trung tâm `m` của nét kế tiếp trong HANZI_STROKE_DATA
   (toạ độ 1024, trục y lật: y_data = 900 - y). Đúng: tô nét chuẩn vào lớp SVG; sai: báo lý do
   (lệch chỗ, ngược chiều, sai thứ tự), sai 3 lần liền thì hiện gợi ý. Hết chữ: chấm A/B/C, +3 XP qua addXp()
   một lần cho mỗi chữ trong phiên. Kỷ lục từng chữ lưu riêng localStorage["tdh_write_v1"], không đụng state. */
let writeGradeOn = true;
const writeGradeStore = {};
const WG_STORE_KEY = "tdh_write_v1";
const WG_SAMPLES = 24;

function wgGetState(k) {
  if (!writeGradeStore[k]) writeGradeStore[k] = { done: 0, misses: 0, cur: 0, hint: false, finished: false, xp: false, grade: "", msg: "", tone: "", bad: "" };
  return writeGradeStore[k];
}

function wgCurrentChar() {
  const l = getCurrentLesson();
  if (!l) return "";
  const vocab = getActiveVocabSource(l).vocab || [];
  if (!vocab.length) return "";
  const wv = vocab[vocabLabState.writeIdx % vocab.length];
  const chars = Array.from(wv.hanzi).filter((ch) => /[一-鿿]/.test(ch));
  return chars[vocabLabState.writeCharIdx] || chars[0] || "";
}

function wgActiveFor(ch) {
  return !!(writeGradeOn && ch && getCharStrokeData(ch));
}

function wgPolyLen(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return len;
}

function wgResample(pts, n) {
  if (!pts.length) return [];
  const total = wgPolyLen(pts);
  if (pts.length < 2 || total === 0) return Array.from({ length: n }, () => pts[0].slice());
  const step = total / (n - 1);
  const out = [pts[0].slice()];
  let acc = 0;
  let i = 1;
  let prev = pts[0];
  while (out.length < n - 1 && i < pts.length) {
    const cur = pts[i];
    const seg = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    if (acc + seg >= step && seg > 0) {
      const t = (step - acc) / seg;
      const np = [prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t];
      out.push(np);
      prev = np;
      acc = 0;
    } else {
      acc += seg;
      prev = cur;
      i++;
    }
  }
  while (out.length < n) out.push(pts[pts.length - 1].slice());
  return out;
}

// So một nét vẽ (toạ độ dữ liệu) với một đường trung tâm. Trả về {ok, avg, reason}.
function wgMatchStroke(user, median) {
  const medLen = Math.max(40, wgPolyLen(median));
  const userLen = wgPolyLen(user);
  const short = medLen < 160;
  const a = wgResample(user, WG_SAMPLES);
  const b = wgResample(median, WG_SAMPLES);
  let sum = 0;
  for (let i = 0; i < WG_SAMPLES; i++) sum += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
  const avg = sum / WG_SAMPLES;
  const startD = Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]);
  const endD = Math.hypot(a[WG_SAMPLES - 1][0] - b[WG_SAMPLES - 1][0], a[WG_SAMPLES - 1][1] - b[WG_SAMPLES - 1][1]);
  const ratio = userLen / medLen;
  const vu = [a[WG_SAMPLES - 1][0] - a[0][0], a[WG_SAMPLES - 1][1] - a[0][1]];
  const vm = [b[WG_SAMPLES - 1][0] - b[0][0], b[WG_SAMPLES - 1][1] - b[0][1]];
  const nu = Math.hypot(vu[0], vu[1]);
  const nm = Math.hypot(vm[0], vm[1]);
  const cos = nu > 0 && nm > 0 ? (vu[0] * vm[0] + vu[1] * vm[1]) / (nu * nm) : 1;
  const avgMax = short ? 150 : 135;
  const endMax = short ? 230 : 210;
  let ok = avg <= avgMax && startD <= endMax && endD <= endMax;
  if (ok && !short && (ratio < 0.3 || ratio > 2.8)) ok = false;
  if (ok && !short && nm > 120 && cos < 0.25) ok = false;
  return { ok, avg, ratio, cos };
}

function wgToDataPts(stroke, cv) {
  const w = (cv && cv.width) || 680;
  const h = (cv && cv.height) || 680;
  return stroke.map((p) => [(p.x * 1024) / w, 900 - (p.y * 1024) / h]);
}

function wgGradeOf(misses) {
  if (misses === 0) return { g: "A", label: "Hoàn hảo! Đúng hết thứ tự và hướng nét" };
  if (misses <= 2) return { g: "B", label: "Tốt lắm! Chỉ lệch " + misses + " lần" };
  return { g: "C", label: "Viết được rồi, sai " + misses + " lần · thử lại cho nhuần tay nhé" };
}

function wgReadBest() {
  try {
    const raw = JSON.parse(localStorage.getItem(WG_STORE_KEY) || "{}");
    return raw && typeof raw === "object" && raw.best && typeof raw.best === "object" ? raw : { best: {} };
  } catch (e) {
    return { best: {} };
  }
}

function wgSaveBest(ch, g) {
  const data = wgReadBest();
  const old = data.best[ch];
  if (!old || g < old) data.best[ch] = g; // "A" < "B" < "C"
  try { localStorage.setItem(WG_STORE_KEY, JSON.stringify(data)); } catch (e) {}
}

function wgLayerInner(ch, gs) {
  const d = getCharStrokeData(ch);
  if (!d) return "";
  const parts = [];
  if (vocabLabState.writeGhost) {
    d.s.forEach((p, i) => { if (i >= gs.done) parts.push(`<path class="tdh-wg-ghost" d="${p}"/>`); });
  }
  d.s.slice(0, gs.done).forEach((p, i) => parts.push(`<path class="tdh-wg-done${i === gs.done - 1 && gs.tone === "ok" && !gs.msgShown ? " tdh-wg-new" : ""}" d="${p}"/>`));
  gs.msgShown = true;
  if (!gs.finished && (gs.hint || gs.cur >= 3) && d.s[gs.done]) {
    parts.push(`<path class="tdh-wg-hint" d="${d.s[gs.done]}"/>`);
    const m = d.m[gs.done] || [];
    if (m.length > 1) {
      parts.push(`<path class="tdh-wg-hint-line" d="${medianPathD(m)}"/>`);
      parts.push(`<circle class="tdh-wg-hint-dot" cx="${m[0][0]}" cy="${m[0][1]}" r="30"/>`);
    }
  }
  if (gs.bad) parts.push(`<path class="tdh-wg-bad" d="${gs.bad}"/>`);
  return `<g transform="scale(1, -1) translate(0, -900)">${parts.join("")}</g>`;
}

function wgMsgHtml(ch, gs) {
  const d = getCharStrokeData(ch);
  const total = d ? d.s.length : 0;
  if (gs.finished) {
    const best = wgReadBest().best[ch];
    return `<div class="tdh-wg-result tdh-wg-g${gs.grade}">
        <span class="tdh-wg-badge">${gs.grade}</span>
        <div><strong>${escapeHtml(wgGradeOf(gs.misses).label)}</strong>
          <div class="tdh-wg-sub">${total} nét · ${gs.xp ? "+3 XP" : ""}${best ? ` · Kỷ lục chữ “${escapeHtml(ch)}”: ${best}` : ""}</div></div>
        <div class="tdh-wg-actions">
          <button type="button" class="btn-pill" id="btnWgRetry">↻ Viết lại</button>
          <button type="button" class="btn-pill primary" id="btnWgNext">Chữ tiếp →</button>
        </div>
      </div>`;
  }
  const base = `<span class="tdh-wg-count">Nét <strong>${Math.min(gs.done + 1, total)}</strong> / ${total}</span>`;
  const msg = gs.msg ? `<span class="tdh-wg-note tdh-wg-t-${gs.tone || "info"}">${escapeHtml(gs.msg)}</span>` : `<span class="tdh-wg-note tdh-wg-t-info">Viết nét số ${gs.done + 1} · máy chấm ngay khi bạn nhấc bút</span>`;
  return base + msg;
}

function wgRefreshUi() {
  const ch = wgCurrentChar();
  if (!wgActiveFor(ch)) return;
  const gs = wgGetState(writeKey());
  const layer = document.getElementById("writeGradeLayer");
  if (layer) layer.innerHTML = wgLayerInner(ch, gs);
  const msg = document.getElementById("writeGradeMsg");
  if (msg) msg.innerHTML = wgMsgHtml(ch, gs);
}

// Gọi từ endWriteStroke (js/tools.js) khi người học nhấc bút khỏi #writePad.
function onWriteStrokeEnd(key) {
  if (state.activeTab !== "vocab" || vocabLabState.subMode !== "write") return;
  if (key !== writeKey()) return;
  const ch = wgCurrentChar();
  if (!wgActiveFor(ch)) return;
  const d = getCharStrokeData(ch);
  const gs = wgGetState(key);
  const arr = writeStore[key] || [];
  const raw = arr.pop(); // ở chế độ chấm, nét thô không giữ trên canvas: nét đúng được tô lại bằng nét chuẩn
  redrawWritePad();
  if (!raw) return;
  const cv = document.getElementById("writePad");
  const user = wgToDataPts(raw, cv);
  gs.bad = "";
  if (gs.finished) {
    gs.msg = "Chữ này đã xong. Bấm “Viết lại” hoặc “Chữ tiếp”.";
    gs.tone = "info";
    wgRefreshUi();
    return;
  }
  if (user.length < 2 || wgPolyLen(user) < 22) {
    wgRefreshUi(); // chạm nhẹ: bỏ qua, không tính lỗi
    return;
  }
  const total = d.s.length;
  const target = d.m[gs.done] || [];
  const res = wgMatchStroke(user, target);
  if (res.ok) {
    gs.done += 1;
    gs.cur = 0;
    gs.hint = false;
    gs.msgShown = false;
    if (gs.done >= total) {
      gs.finished = true;
      gs.grade = wgGradeOf(gs.misses).g;
      if (!gs.xp) {
        gs.xp = true;
        addXp(3);
      }
      wgSaveBest(ch, gs.grade);
      gs.msg = "";
      gs.tone = "ok";
    } else {
      gs.msg = "✓ Đúng nét " + gs.done + ". Tiếp: nét " + (gs.done + 1);
      gs.tone = "ok";
    }
    wgRefreshUi();
    return;
  }
  // Sai: tìm lý do để giải thích cho người học
  let reason = "Nét lệch chỗ hoặc lệch hình. Nhìn chữ mờ và viết lại nét " + (gs.done + 1) + ".";
  if (wgMatchStroke(user, target.slice().reverse()).ok) {
    reason = "Ngược chiều! Nét " + (gs.done + 1) + " viết từ đầu kia lại (trên → dưới, trái → phải).";
  } else {
    for (let j = gs.done + 1; j < total; j++) {
      if (wgMatchStroke(user, d.m[j] || []).ok) {
        reason = "Sai thứ tự: đó là nét số " + (j + 1) + ". Cần viết nét số " + (gs.done + 1) + " trước.";
        break;
      }
    }
  }
  gs.misses += 1;
  gs.cur += 1;
  if (gs.cur >= 3) reason += " Đã hiện gợi ý màu cam.";
  gs.msg = reason;
  gs.tone = "bad";
  gs.bad = medianPathD(user.map((p) => [Math.round(p[0]), Math.round(p[1])]));
  wgRefreshUi();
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
      // Hộp Ôn 5 phút (phiếu 014): ghi lịch ôn của từ; saveState() ở dưới lưu luôn.
      recordVocabSrs(curWord.hanzi, rating === "hard" ? "again" : rating === "mid" ? "hard" : "easy", { skipSave: true });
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
      if (!qItem.isRetry) recordVocabSrs(qItem.target.hanzi, "good", { skipSave: true }); // addXp() lưu ngay sau
      addXp(8);
    } else {
      if (!qItem.isRetry) recordVocabSrs(qItem.target.hanzi, "again");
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
      if (!tItem.isRetry) recordVocabSrs(w.hanzi, "good", { skipSave: true });
      saveState();
      addXp(10);
    } else {
      if (!tItem.isRetry) recordVocabSrs(w.hanzi, "again");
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
  if (e.target.id === "btnWgToggle") {
    writeGradeOn = !writeGradeOn;
    delete writeStore[writeKey()];
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnWgHint") {
    const gs = wgGetState(writeKey());
    if (!gs.finished) {
      gs.hint = true;
      gs.msg = "Nét " + (gs.done + 1) + " tô màu cam, chấm tròn là điểm đặt bút.";
      gs.tone = "info";
    }
    wgRefreshUi();
    return true;
  }
  if (e.target.id === "btnWgRetry") {
    const keepXp = wgGetState(writeKey()).xp; // viết lại không cộng XP lần nữa trong phiên
    delete writeGradeStore[writeKey()];
    wgGetState(writeKey()).xp = keepXp;
    delete writeStore[writeKey()];
    renderTabContent();
    return true;
  }
  if (e.target.id === "btnWgNext") {
    const src = getActiveVocabSource(getCurrentLesson());
    const n = Math.max(1, src.vocab.length);
    const wv = src.vocab[vocabLabState.writeIdx % n];
    const cnt = wv ? Array.from(wv.hanzi).filter((ch) => /[一-鿿]/.test(ch)).length : 0;
    if (vocabLabState.writeCharIdx + 1 < cnt) {
      vocabLabState.writeCharIdx += 1;
    } else {
      vocabLabState.writeIdx = (vocabLabState.writeIdx + 1) % n;
      vocabLabState.writeCharIdx = 0;
    }
    renderTabContent();
    return true;
  }
  if (wgActiveFor(wgCurrentChar()) && (e.target.id === "btnWriteUndo" || e.target.id === "btnWriteClear")) {
    const gs = wgGetState(writeKey());
    if (e.target.id === "btnWriteClear") {
      const keepXp = gs.xp;
      delete writeGradeStore[writeKey()];
      wgGetState(writeKey()).xp = keepXp;
    } else if (gs.done > 0) {
      gs.done -= 1;
      gs.finished = false;
      gs.cur = 0;
      gs.bad = "";
      gs.msg = "Đã xoá nét " + (gs.done + 1) + ". Viết lại nét đó.";
      gs.tone = "info";
    }
    delete writeStore[writeKey()];
    redrawWritePad();
    if (e.target.id === "btnWriteClear") renderTabContent();
    else wgRefreshUi();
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
    // Hộp Ôn 5 phút (phiếu 014): chỉ ghi lịch ôn ở lần kiểm tra đầu của câu này.
    const firstCheck = !vocabLabState.recallFeedback;
    if (ok) {
      state.masteredWords[w.hanzi] = true;
      if (firstCheck) recordVocabSrs(w.hanzi, "good", { skipSave: true });
      saveState();
      addXp(10);
    } else if (firstCheck) {
      recordVocabSrs(w.hanzi, "again");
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
