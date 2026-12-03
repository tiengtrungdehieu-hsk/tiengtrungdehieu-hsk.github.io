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

// PWA (phiếu 007): gắn manifest chỉ khi mở qua web; trên file:// Chrome/Edge sẽ báo lỗi CORS nếu có thẻ này.
(function () {
  if (location.protocol !== "https:" && location.protocol !== "http:") return;
  var link = document.createElement("link");
  link.rel = "manifest";
  link.href = "manifest.webmanifest";
  document.head.appendChild(link);
})();
