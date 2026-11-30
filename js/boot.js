// Tiếng Trung Dễ Hiểu · js/boot.js — đặt theme/skin/pinyin/cỡ chữ từ localStorage trước khi vẽ trang (tránh nháy màu).
(function () {
  try {
    var s = JSON.parse(localStorage.getItem("hoangu_hsk30_v1") || "null") || {};
    var d = document.documentElement;
    if (s.theme === "dark") d.setAttribute("data-theme", "dark");
    d.setAttribute("data-skin", (s.uiStyle === "sketch" || s.uiStyle === "clean") ? "sketch" : "neo");
    d.setAttribute("data-pinyin", s.showPinyin === false ? "off" : "on");
    d.setAttribute("data-font-scale", String(Number(s.fontScale) || 100));
  } catch (e) {}
})();
