// Tiếng Trung Dễ Hiểu · sw.js — Service Worker (phiếu 007): học được khi mất mạng, cài như app.
// Chỉ chạy trên bản web (HTTPS / localhost). Mở bằng file:// không đăng ký tệp này.
//
// Cách phục vụ (chỉ tài nguyên GET CÙNG NGUỒN; Supabase, YouTube, Google Drive, Google Fonts đi thẳng ra mạng):
//   - Trang, css/, js/, data/ : lấy MẠNG TRƯỚC (có mạng là có bản mới ngay), mất mạng hoặc mạng treo thì lấy cache.
//   - assets/ (ảnh, icon)     : đưa bản trong cache ra ngay, đồng thời tải bản mới cho lần sau.
//   - Chỉ APP_SHELL được tải sẵn; bài, đề, nét viết, ảnh khác vào cache khi học viên mở tới.
//
// Xuất bản nội dung mới KHÔNG cần sửa tệp này. Chỉ tăng CACHE_VERSION khi đổi sw.js hoặc APP_SHELL.
const CACHE_VERSION = "20261227-1";
const CACHE_PREFIX = "tdh-";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const NETWORK_TIMEOUT_MS = 4000;

const APP_SHELL = [
  "./",
  "manifest.webmanifest",
  "css/01-base.css",
  "css/02-layout.css",
  "css/03-lesson.css",
  "css/04-tools.css",
  "css/05-shadowing.css",
  "css/06-exams.css",
  "css/07-redesign.css",
  "css/08-duavit.css",
  "js/boot.js",
  "js/core.js",
  "js/ui.js",
  "js/home.js",
  "js/lesson.js",
  "js/vocab.js",
  "js/workbook.js",
  "js/tools.js",
  "js/cloud.js",
  "js/ai.js",
  "js/shadowing.js",
  "js/exams.js",
  "js/mistakes.js",
  "js/tones.js",
  "js/reader.js",
  "js/weekly.js",
  "js/nudge.js",
  "js/shortcuts.js",
  "js/games.js",
  "js/wordbank.js",
  "js/lessonquiz.js",
  "js/duavit.js",
  "js/teamgame.js",
  "js/loidai.js",
  "js/notebook.js",
  "js/main.js",
  "data/hsk1_data.js",
  "data/textbook_texts_hsk1.js",
  "data/hanzi_family_index.js",
  "data/hanviet_data.js",
  "data/vocab_images.js",
  "assets/logo_avatar.jpg",
  "assets/logo_favicon.png",
  "assets/grammar/alex_teach.webp",
  "assets/icon-180.png",
  "assets/icon-192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Bản mới: chuyển những gì học viên đã mở từ cache cũ sang (để vẫn học được khi mất mạng), rồi xoá cache cũ.
async function replaceOldCaches() {
  const cache = await caches.open(CACHE_NAME);
  const have = new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
  const oldNames = (await caches.keys()).filter((n) => n.startsWith(CACHE_PREFIX) && n !== CACHE_NAME);
  for (const name of oldNames) {
    try {
      const old = await caches.open(name);
      for (const req of await old.keys()) {
        const path = new URL(req.url).pathname;
        if (have.has(path)) continue;
        const res = await old.match(req);
        if (res) {
          await cache.put(req, res);
          have.add(path);
        }
      }
    } catch (e) {
      // Hết dung lượng: bỏ phần chưa chuyển, học viên mở lại khi có mạng.
    }
    await caches.delete(name);
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(replaceOldCaches().then(() => self.clients.claim()));
});

// Tải từ mạng (luôn hỏi lại máy chủ) và cất một bản vào cache.
function fetchAndStore(url, cacheKey) {
  const response = fetch(url, { cache: "no-cache", credentials: "same-origin" });
  const stored = response.then(async (res) => {
    if (res.status !== 200) return;
    const copy = res.clone();
    const cache = await caches.open(CACHE_NAME);
    // Cùng một tệp nhưng ?v= khác là bản cũ: bỏ đi để cache không phình.
    for (const req of await cache.keys(cacheKey, { ignoreSearch: true })) {
      if (req.url !== cacheKey) await cache.delete(req);
    }
    await cache.put(cacheKey, copy);
  }).catch(() => {});
  return { response, stored };
}

// Đúng URL trước; không có thì dùng bản khác ?v= (thà cũ hơn còn hơn không có).
async function fromCache(cacheKey) {
  const cache = await caches.open(CACHE_NAME);
  return (await cache.match(cacheKey)) || cache.match(cacheKey, { ignoreSearch: true });
}

async function networkFirst(response, cacheKey) {
  const cached = await fromCache(cacheKey);
  if (!cached) return response.catch(() => Response.error());
  let timer;
  const tooSlow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS);
  });
  const fresh = response.then((res) => (res.status >= 500 ? cached : res), () => cached);
  return Promise.race([fresh, tooSlow]).finally(() => clearTimeout(timer));
}

async function cacheFirst(response, cacheKey) {
  return (await fromCache(cacheKey)) || response.catch(() => Response.error());
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  const path = url.pathname.slice(scope.pathname.length);
  // Trang chính mở bằng "./", "./index.html" hay kèm ?fbclid=... đều dùng chung một bản cache.
  const isAppPage = request.mode === "navigate" && (path === "" || path === "index.html");
  const cacheKey = isAppPage ? scope.href : url.href;
  const { response, stored } = fetchAndStore(url.href, cacheKey);
  event.waitUntil(stored);
  event.respondWith(path.startsWith("assets/") ? cacheFirst(response, cacheKey) : networkFirst(response, cacheKey));
});
