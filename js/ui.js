// Tiếng Trung Dễ Hiểu · js/ui.js — Giao diện chung: lựa chọn font, ngôn ngữ (I18N, tr), applyAppearance, applyTheme, renderStaticUiLabels, updateHeaderStats, ngăn kéo di động.
// Script cổ điển (không defer/async), nạp theo thứ tự core → ui → home → lesson → vocab → workbook → tools → cloud → shadowing → exams → main.
// Mọi tệp dùng chung phạm vi toàn cục (tách từ hàm initHoanguApp của app.js cũ, phiếu tasks/001, 2026-11-30).
// Dùng tên khai báo ở tệp khác (gọi lúc chạy, sau khi mọi tệp đã nạp):
//   - core.js: state, ensureOptionalFontLoaded, ico, escapeHtml
//   - cloud.js: updateAuthButton
"use strict";

const FONT_VI_OPTIONS = [
  { id: "be-vietnam", name: "Be Vietnam Pro", desc: "Mặc định · Rõ nét", css: '"Be Vietnam Pro", "Be Vietnam Pro Fallback", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { id: "nunito", name: "Nunito", desc: "Tròn mềm, dịu mắt", css: '"Nunito", "Be Vietnam Pro", "Segoe UI Rounded", sans-serif' },
  { id: "system", name: "Hệ thống", desc: "Nhanh, mặc định máy", css: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
];

const FONT_ZH_OPTIONS = [
  { id: "noto-sans", name: "Chữ in hiện đại", desc: "Sắc nét trên màn hình", css: '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans SC", "Heiti SC", sans-serif' },
  { id: "kaiti", name: "Khải thư (KaiTi)", desc: "Chuẩn mẫu tập viết", css: '"KaiTi", "STKaiti", "BiauKai", "Noto Serif SC", serif' },
  { id: "noto-serif", name: "Chữ Tống (Serif)", desc: "Kiểu sách giáo trình", css: '"Noto Serif SC", "SimSun", "Songti SC", serif' },
];

const UI_LANG_OPTIONS = [
  { id: "vi", label: "Tiếng Việt" },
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
};

function tr(key) {
  return I18N.vi[key] || key;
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
  root.setAttribute("lang", "vi");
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
