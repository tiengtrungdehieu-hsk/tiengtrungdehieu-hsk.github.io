// Tiếng Trung Dễ Hiểu · js/workbook.js — Tab Bài tập (buildHardWorkbookData, mục gập/mở tdhAcc/tdhAccOpen, renderWorkbookTab) và tab Kỹ năng (renderSkillsTab). Cuối tệp: xử lý click của mảng này (handleWorkbookClick, handleHardWorkbookClick), gọi từ listener click trong main.js.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ lesson.js, phiếu tasks/008, 2026-12-04; lesson.js tách từ app.js cũ, phiếu tasks/001).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: hardDrillCache, normalizeZh, escapeHtml, getCurrentBook, lessonKey, clozeUserAnswers … (+19)
//   - ui.js: tr
//   - lesson.js: shuffleArr, renderFeedbackHtml
//   - mistakes.js: recordWorkbookCheck (phiếu 018: câu chấm sai vào Sổ lỗi sai, gọi lúc bấm Kiểm tra)
"use strict";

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
            ${tdhAcc({ id: "wb-8", num: 8, title: "Đề nhỏ 10 câu", zh: "小测验", hint: "Làm hết 10 câu, đúng từ 7 câu được +10 XP (mỗi bài 1 lần/ngày). Câu sai vào Sổ lỗi sai.", body: renderLessonQuizBlock(b.id, l.lesson) })}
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
    if (item.answers.every((ans, i) => (userArr[i] || "").trim())) recordWorkbookCheck("cloze", idx, ok); // phiếu 018: chỉ khi đã điền đủ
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
    if ((scrambleUserTiles[idKey] || []).length >= item.parts.length) recordWorkbookCheck("scr", idx, ok); // phiếu 018: chỉ khi đã xếp hết mảnh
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
    if (normalizeZh(userVal)) recordWorkbookCheck("corr", idx, ok); // phiếu 018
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
    recordWorkbookCheck("tf", idx, ok); // phiếu 018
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
    if (String(userVal).trim()) recordWorkbookCheck("dict", idx, ok); // phiếu 018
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
    if (normalizeZh(userVal)) recordWorkbookCheck("nohint", idx, ok); // phiếu 018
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
    if ((hardScrambleTiles[idKey] || []).length >= Array.from(item.answer).length) recordWorkbookCheck("hscr", idx, ok); // phiếu 018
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
    recordWorkbookCheck("hmcq", idx, ok); // phiếu 018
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
