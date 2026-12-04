// Tiếng Trung Dễ Hiểu · js/ui.js — Giao diện chung: lựa chọn font, ngôn ngữ (I18N, tr), applyAppearance, applyTheme, renderStaticUiLabels, updateHeaderStats, ngăn kéo di động.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: state, ensureOptionalFontLoaded, ico, escapeHtml
//   - cloud.js: updateAuthButton
"use strict";

const FONT_VI_OPTIONS = [
  { id: "be-vietnam", name: "Be Vietnam Pro", desc: "Chuẩn hiện đại", css: '"Be Vietnam Pro", "Be Vietnam Pro Fallback", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { id: "nunito", name: "Nunito", desc: "Tròn mềm, dễ đọc", css: '"Nunito", "Be Vietnam Pro", "Segoe UI Rounded", sans-serif' },
  { id: "itim", name: "Itim", desc: "Nét viết tay sổ tay", css: '"Itim", "Be Vietnam Pro", "Comic Sans MS", cursive' },
  { id: "lora", name: "Lora", desc: "Chữ in sách cổ điển", css: '"Lora", Georgia, "Times New Roman", serif' },
  { id: "system", name: "Hệ thống", desc: "Nhanh, mặc định máy", css: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
];

const FONT_ZH_OPTIONS = [
  { id: "noto-sans", name: "Chữ in hiện đại (Hệ thống)", desc: "Mặc định sắc nét, tải tức thì", css: '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans SC", "Heiti SC", sans-serif' },
  { id: "noto-serif", name: "Chữ Tống (Serif / SimSun)", desc: "Cổ điển, giống sách giáo trình", css: '"Noto Serif SC", "SimSun", "Songti SC", serif' },
  { id: "kaiti", name: "Khải Thư (KaiTi)", desc: "Nét bút Khải, chuẩn luyện viết", css: '"KaiTi", "STKaiti", "BiauKai", "Noto Serif SC", serif' },
  { id: "fangsong", name: "Phỏng Tống (FangSong)", desc: "Thanh mảnh, chuẩn đề thi giấy", css: '"ZCOOL XiaoWei", "FangSong", "STFangsong", serif' },
  { id: "mashan", name: "Thư Pháp (Ma Shan)", desc: "Nét bút lông nghệ thuật", css: '"Ma Shan Zheng", "KaiTi", "STKaiti", cursive' },
];

const UI_LANG_OPTIONS = [
  { id: "vi", label: "🇻🇳 Tiếng Việt" },
  { id: "en", label: "🇬🇧 English" },
  { id: "zh", label: "🇨🇳 中文 (简体)" },
  { id: "ja", label: "🇯🇵 日本語" },
  { id: "ko", label: "🇰🇷 한국어" },
];

const I18N = {
  vi: {
    brandSub: "Giáo trình HSK 3.0 · 68 Bài",
    navRoadmap: "Lộ trình",
    navTools: "Pinyin",
    navSearch: "Tìm",
    navNotebook: "Sổ tay",
    navLogin: "Đăng nhập",
    navSettings: "Cài đặt",
    btnMobileLessons: "Bài học",
    speakTitle: "Nghe",
    markDone: "Hoàn thành",
    doneState: "Đã học",
    nextLesson: "Bài tiếp →",
    tabStudy: "Bài khóa",
    tabVocab: "Từ vựng",
    tabGrammar: "Ngữ pháp",
    tabWorkbook: "Bài tập",
    tabSkills: "Kỹ năng",
    dayWord: "ngày",
    completedSuffix: "bài đã học",
    wbJumpHard: "Đến mục nâng cao (5–7)",
    wbSec1: "1. Điền từ vào chỗ trống",
    wbSec2: "2. Sắp xếp thành câu",
    wbSec3: "3. Tìm & sửa lỗi sai",
    wbSec4: "4. Phán đoán Đúng / Sai",
    wbSec5: "5. Điền từ không gợi ý",
    wbSec6: "6. Xếp câu từ chữ lẻ",
    wbSec7: "7. Săn lỗi HSK & Dịch",
    settingsTitle: "Cài đặt hiển thị",
  },
  en: {
    brandSub: "HSK 3.0 · 68 Lessons",
    navRoadmap: "Roadmap",
    navTools: "Pinyin",
    navSearch: "Search",
    navNotebook: "Notebook",
    navSettings: "Settings",
    btnMobileLessons: "Lessons",
    speakTitle: "Listen",
    markDone: "Complete",
    doneState: "Completed",
    nextLesson: "Next →",
    tabStudy: "Lesson",
    tabVocab: "Vocabulary",
    tabGrammar: "Grammar",
    tabWorkbook: "Workbook",
    tabSkills: "Skills",
    dayWord: "day(s)",
    completedSuffix: "lessons done",
    wbJumpHard: "Jump to Advanced (5–7)",
    wbSec1: "1. Fill in the Blanks",
    wbSec2: "2. Sentence Ordering",
    wbSec3: "3. Error Correction",
    wbSec4: "4. True / False",
    wbSec5: "5. Blind Cloze",
    wbSec6: "6. Character Scramble",
    wbSec7: "7. Error-Hunt & Translation",
    settingsTitle: "Display Settings",
  },
  zh: {
    brandSub: "新HSK 3.0 教程 · 68课",
    navRoadmap: "学习路线",
    navTools: "拼音部首",
    navSearch: "搜索",
    navNotebook: "生词本",
    navSettings: "设置",
    btnMobileLessons: "课程列表",
    speakTitle: "朗读",
    markDone: "标记已学",
    doneState: "已学完",
    nextLesson: "下一课 →",
    tabStudy: "课文",
    tabVocab: "生词训练",
    tabGrammar: "语法",
    tabWorkbook: "练习册",
    tabSkills: "综合技能",
    dayWord: "天",
    completedSuffix: "课已完成",
    wbJumpHard: "直达进阶题 (5–7)",
    wbSec1: "1. 选词填空",
    wbSec2: "2. 连词成句",
    wbSec3: "3. 改错句",
    wbSec4: "4. 判断题",
    wbSec5: "5. 无提示填空",
    wbSec6: "6. 散字组句",
    wbSec7: "7. 语病与翻译",
    settingsTitle: "显示设置",
  },
  ja: {
    brandSub: "HSK 3.0 · 全68課",
    navRoadmap: "学習計画",
    navTools: "ピンイン",
    navSearch: "検索",
    navNotebook: "単語帳",
    navSettings: "設定",
    btnMobileLessons: "レッスン",
    speakTitle: "音声",
    markDone: "完了にする",
    doneState: "学習済み",
    nextLesson: "次の課 →",
    tabStudy: "本文",
    tabVocab: "単語練習",
    tabGrammar: "文法",
    tabWorkbook: "演習問題",
    tabSkills: "総合練習",
    dayWord: "日",
    completedSuffix: "課完了",
    wbJumpHard: "上級チャレンジ (5–7)",
    wbSec1: "1. 空欄補充",
    wbSec2: "2. 並べ替え",
    wbSec3: "3. 誤文訂正",
    wbSec4: "4. 正誤判断",
    wbSec5: "5. ヒントなし穴埋め",
    wbSec6: "6. 単字並べ替え",
    wbSec7: "7. 誤文選択・翻訳",
    settingsTitle: "表示設定",
  },
  ko: {
    brandSub: "HSK 3.0 · 총 68강",
    navRoadmap: "로드맵",
    navTools: "병음·부수",
    navSearch: "검색",
    navNotebook: "단어장",
    navSettings: "설정",
    btnMobileLessons: "강의 목록",
    speakTitle: "듣기",
    markDone: "학습 완료",
    doneState: "완료됨",
    nextLesson: "다음 강의 →",
    tabStudy: "본문",
    tabVocab: "어휘 학습",
    tabGrammar: "문법",
    tabWorkbook: "워크북",
    tabSkills: "심화 연습",
    dayWord: "일",
    completedSuffix: "강 완료",
    wbJumpHard: "심화 문제 (5–7)",
    wbSec1: "1. 빈칸 채우기",
    wbSec2: "2. 문장 배열",
    wbSec3: "3. 문장 고치기",
    wbSec4: "4. O/X 판단",
    wbSec5: "5. 힌트 없는 쓰기",
    wbSec6: "6. 낱글자 배열",
    wbSec7: "7. 오류 찾기 & 번역",
    settingsTitle: "화면 설정",
  },
};

function tr(key) {
  const lang = I18N[state.uiLang] ? state.uiLang : "vi";
  return (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
}

function closeMobileDrawer() {
  const rail = document.getElementById("appRail");
  const bd = document.getElementById("railBackdrop");
  if (rail) rail.classList.remove("open");
  if (bd) bd.classList.add("hidden");
}

function applyAppearance() {
  const root = document.documentElement;
  const fv = FONT_VI_OPTIONS.find((f) => f.id === state.fontVi) || FONT_VI_OPTIONS[0];
  const fz = FONT_ZH_OPTIONS.find((f) => f.id === state.fontZh) || FONT_ZH_OPTIONS[0];
  ensureOptionalFontLoaded(fv.id);
  ensureOptionalFontLoaded(fz.id);
  root.style.setProperty("--font-vi", fv.css);
  root.style.setProperty("--font-zh", fz.css);
  const scale = Number(state.fontScale) || 100;
  root.style.setProperty("--ui-scale", String(scale / 100));
  root.setAttribute("lang", state.uiLang || "vi");
  const skin = (state.uiStyle === "sketch" || state.uiStyle === "clean") ? "sketch" : "neo";
  root.setAttribute("data-skin", skin);
  root.setAttribute("data-pinyin", state.showPinyin === false ? "off" : "on");
  root.setAttribute("data-font-scale", String(scale));
  const pyBtn = document.getElementById("btnGlobalPinyin");
  if (pyBtn) {
    const on = state.showPinyin !== false;
    pyBtn.classList.toggle("is-off", !on);
    pyBtn.setAttribute("aria-pressed", on ? "true" : "false");
    pyBtn.textContent = on ? "拼 Pinyin: Bật" : "拼 Pinyin: Tắt";
  }
}

function renderStaticUiLabels() {
  const setTxt = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
  const setHtml = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  setHtml("#btnOpenRoadmap", `${ico("compass")} <span class="rail-label" id="lblRoadmapBtn">${escapeHtml(tr("navRoadmap"))}</span>`);
  setHtml("#btnOpenTools", `${ico("grid")} <span class="rail-label">${escapeHtml(tr("navTools"))}</span>`);
  setHtml("#btnOpenSearch", `${ico("search")} <span class="rail-label">${escapeHtml(tr("navSearch"))}</span>`);
  setHtml("#btnOpenSettings", `${ico("settings")} <span class="rail-label">${escapeHtml(tr("navSettings"))}</span>`);
  const nbBtn = document.getElementById("btnOpenNotebook");
  if (nbBtn) {
    const totalSaved = state.savedWords.length + state.customWords.length;
    nbBtn.innerHTML = `${ico("bookmark")} <span class="rail-label">${escapeHtml(tr("navNotebook"))}</span> <span class="rail-badge" id="savedCountBadge">${totalSaved}</span>`;
  }
  setHtml("#btnSpeakTitle", `${ico("volume")} <span>${escapeHtml(tr("speakTitle"))}</span>`);
  setHtml("#btnNextLesson", `<span>${escapeHtml(tr("nextLesson"))}</span>`);
  setHtml('[data-tab="study"]', `${ico("book")} <span>${escapeHtml(tr("tabStudy"))}</span>`);
  setHtml('[data-tab="vocab"]', `${ico("layers")} <span>${escapeHtml(tr("tabVocab"))}</span>`);
  setHtml('[data-tab="grammar"]', `${ico("sparkles")} <span>${escapeHtml(tr("tabGrammar"))}</span>`);
  setHtml('[data-tab="workbook"]', `${ico("pen")} <span>${escapeHtml(tr("tabWorkbook"))}</span>`);
  setHtml('[data-tab="skills"]', `${ico("target")} <span>${escapeHtml(tr("tabSkills"))}</span>`);
  setTxt("#lblSettingsModalTitle", tr("settingsTitle"));
  if (typeof updateAuthButton === "function") updateAuthButton();
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const themeBtn = document.getElementById("btnToggleTheme");
  if (themeBtn) {
    themeBtn.innerHTML = `${ico(state.theme === "dark" ? "sun" : "moon")} <span class="rail-label">${state.theme === "dark" ? "Sáng" : "Tối"}</span>`;
  }
}

function updateHeaderStats() {
  const totalSaved = state.savedWords.length + state.customWords.length;
  const badge = document.getElementById("savedCountBadge");
  if (badge) badge.textContent = String(totalSaved);
  const sb = document.getElementById("streakBadge");
  if (sb) {
    sb.innerHTML = `${ico("flame", "flame-ico")} <span>${state.streak} ${tr("dayWord")}</span>`;
    sb.title = `${state.streak} ${tr("dayWord")} học liên tiếp, ${state.xp} XP. Bấm để xem tiến độ.`;
  }
  if (badge) badge.dataset.zero = totalSaved ? "0" : "1";
  const tdhNb = document.getElementById("tdhNotebookBadge");
  if (tdhNb) { tdhNb.textContent = String(totalSaved); tdhNb.classList.toggle("hidden", !totalSaved); }
  if (typeof updateAuthButton === "function") updateAuthButton();
}
