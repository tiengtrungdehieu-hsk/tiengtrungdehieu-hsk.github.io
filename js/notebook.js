// Tiếng Trung Dễ Hiểu · js/notebook.js — Sổ tay & Phòng học từ vựng cá nhân (Personal Vocab Studio)
// Tương thích 100% offline qua file:///, không sửa state schema (chỉ dùng state.customWords, state.savedWords, state.vocabSrs["u:..."]).
// Tùy chọn/kỷ lục/đếm XP ngày lưu riêng ở localStorage["tdh_notebook_v1"].
// Cấp ngoài chỉ khai báo (const / let x = null / function); mọi listener & đọc localStorage nằm trong initNotebook().
"use strict";

const NB_STORE_KEY = "tdh_notebook_v1";
const NB_PAGE_SIZE = 120;
const NB_DAILY_XP_LIMIT = 5;
const NB_XP_DEEP = 10;
const NB_XP_OTHER = 5;
const NB_MIN_XP_ITEMS = 5;
const NB_COL_ROLES = [
  ["ignore", "— Bỏ qua —"],
  ["hanzi", "Chữ Hán *"],
  ["pinyin", "Pinyin"],
  ["vi", "Nghĩa tiếng Việt"],
  ["example", "Câu ví dụ"],
  ["exampleVi", "Dịch ví dụ"],
  ["note", "Ghi chú / Mẹo nhớ"],
  ["source", "Bộ từ / Bài"],
];
const NB_MODES = [
  { id: "deep", ico: "🎯", title: "Học sâu", sub: "Khám phá → Nhận diện → Gõ/Nói → SRS" },
  { id: "srs", ico: "🃏", title: "Thẻ lật SRS", sub: "" },
  { id: "reflex", ico: "⚡", title: "Phản xạ nhanh", sub: "" },
  { id: "dict", ico: "🎧", title: "Nghe & Chép", sub: "Nghe âm · Gõ hoặc ghép chữ" },
  { id: "write", ico: "✍️", title: "Tập viết", sub: "Chấm đúng thứ tự nét" },
];
const NB_STARTER_WORDS = [
  { hanzi: "你好", pinyin: "nǐ hǎo", vi: "xin chào", example: "你好，请问你叫什么名字？", exampleVi: "Xin chào, xin hỏi bạn tên gì?", note: "Lời chào phổ biến nhất mọi tình huống." },
  { hanzi: "谢谢", pinyin: "xièxie", vi: "cảm ơn", example: "谢谢你的帮助！", exampleVi: "Cảm ơn sự giúp đỡ của bạn!", note: "Chữ thứ 2 đọc thanh nhẹ." },
  { hanzi: "对不起", pinyin: "duìbuqǐ", vi: "xin lỗi", example: "对不起，我来晚了。", exampleVi: "Xin lỗi, tôi đến muộn rồi.", note: "Đáp lại thường dùng 没关系." },
  { hanzi: "没关系", pinyin: "méi guānxi", vi: "không sao đâu", example: "没关系，别客气。", exampleVi: "Không sao đâu, đừng khách sáo.", note: "Dùng đáp lời xin lỗi." },
  { hanzi: "喜欢", pinyin: "xǐhuan", vi: "thích", example: "我喜欢喝热茶。", exampleVi: "Tôi thích uống trà nóng.", note: "Âm Hán-Việt: HỈ HOAN." },
  { hanzi: "学习", pinyin: "xuéxí", vi: "học tập", example: "我每天学习汉语。", exampleVi: "Tôi học tiếng Trung mỗi ngày.", note: "Âm Hán-Việt: HỌC TẬP." },
  { hanzi: "朋友", pinyin: "péngyou", vi: "bạn bè", example: "他是我的好朋友。", exampleVi: "Cậu ấy là bạn thân của tôi.", note: "Âm Hán-Việt: BẰNG HỮU." },
  { hanzi: "时间", pinyin: "shíjiān", vi: "thời gian", example: "你明天有时间吗？", exampleVi: "Ngày mai bạn có thời gian không?", note: "Âm Hán-Việt: THỜI GIAN." },
  { hanzi: "方便", pinyin: "fāngbiàn", vi: "tiện lợi, thuận tiện", example: "坐地铁很方便。", exampleVi: "Đi tàu điện ngầm rất tiện.", note: "Âm Hán-Việt: PHƯƠNG TIỆN." },
  { hanzi: "加油", pinyin: "jiāyóu", vi: "cố lên", example: "考试快到了，加油！", exampleVi: "Sắp thi rồi, cố lên nhé!", note: "Nghĩa gốc là đổ thêm xăng/dầu." },
];
const NB_SAMPLE_ROWS = [
  ["Chữ Hán", "Pinyin", "Nghĩa tiếng Việt", "Câu ví dụ", "Dịch ví dụ", "Ghi chú", "Bộ từ"],
  ["习惯", "xíguàn", "thói quen, quen với", "我习惯早睡早起。", "Tôi quen ngủ sớm dậy sớm.", "Hán-Việt: TẬP QUÁN", "Giao tiếp hằng ngày"],
  ["安排", "ānpái", "sắp xếp, bố trí", "周末你有什么安排？", "Cuối tuần bạn có kế hoạch gì?", "Hán-Việt: AN BÀI", "Công việc"],
  ["舒服", "shūfu", "thoải mái, dễ chịu", "这件衣服穿起来很舒服。", "Cái áo này mặc vào rất thoải mái.", "Thanh nhẹ ở chữ 服", "Đời sống"],
  ["决定", "juédìng", "quyết định", "我们决定下个月去旅游。", "Chúng tôi quyết định tháng sau đi du lịch.", "Hán-Việt: QUYẾT ĐỊNH", "Giao tiếp hằng ngày"],
  ["清楚", "qīngchu", "rõ ràng", "请你说得清楚一点。", "Xin hãy nói rõ hơn một chút.", "Hán-Việt: THANH SỞ", "Giao tiếp hằng ngày"],
  ["努力", "nǔlì", "cố gắng, nỗ lực", "只要努力，一定能学好。", "Chỉ cần cố gắng, chắc chắn học tốt.", "Hán-Việt: NỖ LỰC", "Học tập"],
];

let nb = null; // Khởi tạo trong initNotebook()
let nbCrcTable = null;

function nbDefaultState() {
  return {
    tab: "list",          // "list" | "import" | "study"
    deck: "",             // "" = tất cả
    filter: "all",        // "all" | "new" | "due" | "learning" | "known"
    query: "",
    limit: NB_PAGE_SIZE,
    quickOpen: false,
    addFormOpen: false,
    newDeckOpen: false,
    pendingDeck: "",
    shuffled: false,
    shuffleOrder: [],
    exportMenu: false,
    editIdx: -1,
    editKind: "",
    delDeckConfirm: "",
    audioLoop: { active: false, idx: 0, timer: 0, list: [] },
    toast: null,          // { kind: "ok"|"bad"|"info", msg: "", deck: "" }
    imp: {
      mode: "file",       // "file" | "paste"
      busy: false,
      error: "",
      warning: "",
      fileName: "",
      format: "",
      sheets: [],         // [{ name, rows }]
      sheetIdx: 0,
      allSheets: false,
      hasHeader: true,
      colMap: [],
      deckName: "",
      dupMode: "skip",    // "skip" | "update" | "deck"
      autoSrs: true,
      enrichedCount: 0,
      enrichDone: false,
      pasteText: "",
      previewItems: [],   // enriched items for active sheet (or all sheets preview)
      commitResult: null, // { added, updated, skipped, deck }
    },
    study: {
      screen: "hub",      // "hub" | "run" | "done"
      mode: "deep",
      srcDeck: "",        // "" | "__due__" | "__new__" | <deck name>
      size: 5,            // 5 | 8 | 12 | 0 (all)
      srsDir: "zh2vi",    // "zh2vi" | "vi2zh" | "audio"
      reflexKind: "quiz", // "quiz" | "match"
      inputKind: "type",  // "type" | "tiles"
      shuffle: false,
      justShuffled: false,
      session: null,
      timer: 0,
      strokeRaf: 0,
      strokeRunId: 0,
      strokePlaying: false,
      write: {
        charIdx: 0,
        drawing: false,
        curStroke: [],
        strokes: [],      // free mode strokes
        done: 0,
        misses: 0,
        curMisses: 0,
        finished: false,
        hint: false,
        ghost: true,
        grade: "",
        msg: "",
        tone: "",
        canvasSize: 320,
      },
    },
  };
}

function nbLoadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(NB_STORE_KEY) || "{}");
    const p = raw && typeof raw === "object" ? raw : {};
    return {
      xpDay: typeof p.xpDay === "string" ? p.xpDay : "",
      xpCount: Math.max(0, Number(p.xpCount) || 0),
      size: [0, 5, 8, 12].includes(Number(p.size)) ? Number(p.size) : 5,
      srsDir: ["zh2vi", "vi2zh", "audio"].includes(p.srsDir) ? p.srsDir : "zh2vi",
      inputKind: p.inputKind === "tiles" ? "tiles" : "type",
      shuffle: Boolean(p.shuffle),
      bestMatchSec: Number(p.bestMatchSec) > 0 ? Number(p.bestMatchSec) : 0,
      bestQuizScore: Math.max(0, Number(p.bestQuizScore) || 0),
    };
  } catch (e) {
    return { xpDay: "", xpCount: 0, size: 5, srsDir: "zh2vi", inputKind: "type", shuffle: false, bestMatchSec: 0, bestQuizScore: 0 };
  }
}

function nbSavePrefs(p) {
  try { localStorage.setItem(NB_STORE_KEY, JSON.stringify(p)); } catch (e) {}
}

function nbGrantXp(amount, count) {
  if (count < NB_MIN_XP_ITEMS) return 0;
  const prefs = nbLoadPrefs();
  const today = getLocalDateKey();
  if (prefs.xpDay !== today) { prefs.xpDay = today; prefs.xpCount = 0; }
  if (prefs.xpCount >= NB_DAILY_XP_LIMIT) return 0;
  prefs.xpCount += 1;
  nbSavePrefs(prefs);
  addXp(amount);
  return amount;
}

/* ==========================================================================
   PHẦN A1: Engine ZIP (Đọc + Ghi) & Tạo file Excel .xlsx thật 100% offline
   ========================================================================== */
function nbGetCrcTable() {
  if (nbCrcTable) return nbCrcTable;
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  nbCrcTable = t;
  return t;
}

function nbCrc32(bytes) {
  const table = nbGetCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function nbUtf8Bytes(str) {
  return new TextEncoder().encode(String(str == null ? "" : str));
}

function nbDecodeBytes(bytes, forceEncoding) {
  if (forceEncoding) return new TextDecoder(forceEncoding).decode(bytes);
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }
  return new TextDecoder("utf-8").decode(bytes);
}

// Fallback Inflate RFC 1951 thuần JS (dùng nếu DecompressionStream không khả dụng hoặc lỗi)
function nbInflateRaw(src) {
  const FIXED_LIT = (() => {
    const l = new Uint8Array(288);
    for (let i = 0; i <= 143; i++) l[i] = 8;
    for (let i = 144; i <= 255; i++) l[i] = 9;
    for (let i = 256; i <= 279; i++) l[i] = 7;
    for (let i = 280; i <= 287; i++) l[i] = 8;
    return l;
  })();
  const FIXED_DIST = new Uint8Array(32).fill(5);
  const LEN_BASE = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const LEN_EXTRA = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DIST_BASE = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const DIST_EXTRA = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  const CL_ORDER = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

  let pos = 0, bitBuf = 0, bitCnt = 0;
  const need = (n) => {
    while (bitCnt < n) {
      if (pos >= src.length) throw new Error("Dữ liệu nén bị cắt ngắn.");
      bitBuf |= src[pos++] << bitCnt;
      bitCnt += 8;
    }
  };
  const bits = (n) => {
    need(n);
    const v = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCnt -= n;
    return v;
  };
  const buildTree = (lengths) => {
    let maxLen = 0;
    for (let i = 0; i < lengths.length; i++) if (lengths[i] > maxLen) maxLen = lengths[i];
    if (!maxLen) return null;
    const count = new Int32Array(maxLen + 1);
    for (let i = 0; i < lengths.length; i++) if (lengths[i]) count[lengths[i]]++;
    const nextCode = new Int32Array(maxLen + 1);
    let code = 0;
    for (let i = 1; i <= maxLen; i++) { code = (code + count[i - 1]) << 1; nextCode[i] = code; }
    const table = new Int32Array(1 << maxLen).fill(-1);
    for (let sym = 0; sym < lengths.length; sym++) {
      const len = lengths[sym];
      if (!len) continue;
      let c = nextCode[len]++;
      let rev = 0;
      for (let b = 0; b < len; b++) { rev = (rev << 1) | (c & 1); c >>>= 1; }
      const val = (sym << 5) | len;
      const step = 1 << len;
      for (let j = rev; j < table.length; j += step) table[j] = val;
    }
    return { table, maxLen, mask: (1 << maxLen) - 1 };
  };
  const decodeSym = (tree) => {
    while (bitCnt < tree.maxLen && pos < src.length) {
      bitBuf |= src[pos++] << bitCnt;
      bitCnt += 8;
    }
    const entry = tree.table[bitBuf & tree.mask];
    if (entry === -1) throw new Error("Mã Huffman không hợp lệ.");
    const len = entry & 31;
    if (len > bitCnt) throw new Error("Dữ liệu nén bị cắt ngắn.");
    bitBuf >>>= len;
    bitCnt -= len;
    return entry >>> 5;
  };

  let out = new Uint8Array(Math.max(1024, src.length * 3));
  let outLen = 0;
  const ensureCap = (add) => {
    if (outLen + add <= out.length) return;
    let next = out.length * 2;
    while (next < outLen + add) next *= 2;
    const grown = new Uint8Array(next);
    grown.set(out.subarray(0, outLen));
    out = grown;
  };

  let bfinal = 0;
  while (!bfinal) {
    bfinal = bits(1);
    const btype = bits(2);
    if (btype === 0) {
      bitBuf = 0; bitCnt = 0;
      const len = src[pos] | (src[pos + 1] << 8);
      pos += 4;
      ensureCap(len);
      out.set(src.subarray(pos, pos + len), outLen);
      pos += len;
      outLen += len;
    } else if (btype === 1 || btype === 2) {
      let litTree, distTree;
      if (btype === 1) {
        litTree = buildTree(FIXED_LIT);
        distTree = buildTree(FIXED_DIST);
      } else {
        const hlit = bits(5) + 257;
        const hdist = bits(5) + 1;
        const hclen = bits(4) + 4;
        const clLens = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) clLens[CL_ORDER[i]] = bits(3);
        const clTree = buildTree(clLens);
        const total = hlit + hdist;
        const lens = new Uint8Array(total);
        let idx = 0;
        while (idx < total) {
          const sym = decodeSym(clTree);
          if (sym < 16) lens[idx++] = sym;
          else if (sym === 16) {
            const rep = bits(2) + 3;
            const prev = idx > 0 ? lens[idx - 1] : 0;
            for (let r = 0; r < rep && idx < total; r++) lens[idx++] = prev;
          } else if (sym === 17) {
            idx += bits(3) + 3;
          } else {
            idx += bits(7) + 11;
          }
        }
        litTree = buildTree(lens.subarray(0, hlit));
        distTree = buildTree(lens.subarray(hlit));
      }
      for (;;) {
        const sym = decodeSym(litTree);
        if (sym < 256) {
          ensureCap(1);
          out[outLen++] = sym;
        } else if (sym === 256) {
          break;
        } else {
          const lIdx = sym - 257;
          const length = LEN_BASE[lIdx] + (LEN_EXTRA[lIdx] ? bits(LEN_EXTRA[lIdx]) : 0);
          const dSym = decodeSym(distTree);
          const dist = DIST_BASE[dSym] + (DIST_EXTRA[dSym] ? bits(DIST_EXTRA[dSym]) : 0);
          ensureCap(length);
          for (let i = 0; i < length; i++) {
            out[outLen] = out[outLen - dist];
            outLen++;
          }
        }
      }
    } else {
      throw new Error("Kiểu khối nén Deflate không hợp lệ.");
    }
  }
  return out.subarray(0, outLen);
}

async function nbInflateBytes(compBytes) {
  if (typeof DecompressionStream === "function") {
    try {
      const stream = new Blob([compBytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch (e) {
      return nbInflateRaw(compBytes);
    }
  }
  return nbInflateRaw(compBytes);
}

async function nbReadZipEntries(uint8) {
  const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  let eocd = -1;
  const minPos = Math.max(0, uint8.length - 65557);
  for (let i = uint8.length - 22; i >= minPos; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Tệp không phải định dạng ZIP/Office hợp lệ.");
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  const cdCount = view.getUint16(eocd + 10, true);
  const dec = new TextDecoder("utf-8");
  const entries = new Map();
  let p = cdOffset;
  for (let i = 0; i < cdCount && p + 46 <= uint8.length && p < cdOffset + cdSize; i++) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true);
    const compSize = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const localOff = view.getUint32(p + 42, true);
    const name = dec.decode(uint8.subarray(p + 46, p + 46 + nameLen)).replace(/\\/g, "/");
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/") || localOff + 30 > uint8.length) continue;
    if (view.getUint32(localOff, true) !== 0x04034b50) continue;
    const lNameLen = view.getUint16(localOff + 26, true);
    const lExtraLen = view.getUint16(localOff + 28, true);
    const dataOff = localOff + 30 + lNameLen + lExtraLen;
    const slice = uint8.subarray(dataOff, dataOff + compSize);
    entries.set(name, { method, slice });
  }
  return {
    names: Array.from(entries.keys()),
    has(name) { return entries.has(name); },
    async readBytes(name) {
      const e = entries.get(name);
      if (!e) return null;
      if (e.method === 0) return e.slice;
      if (e.method === 8) return nbInflateBytes(e.slice);
      throw new Error(`Không hỗ trợ phương thức nén #${e.method} trong "${name}".`);
    },
    async readText(name) {
      const b = await this.readBytes(name);
      return b ? nbDecodeBytes(b) : "";
    },
  };
}

function nbBuildZip(files) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;
  for (const f of files) {
    const nameBytes = nbUtf8Bytes(f.name);
    const data = f.bytes instanceof Uint8Array ? f.bytes : nbUtf8Bytes(f.bytes);
    const crc = nbCrc32(data);
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true);      // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    localParts.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    cdParts.push(ch);

    offset += lh.length + data.length;
  }
  const cdSize = cdParts.reduce((s, a) => s + a.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + cdSize + eocd.length;
  const out = new Uint8Array(total);
  let p = 0;
  for (const part of [...localParts, ...cdParts, eocd]) {
    out.set(part, p);
    p += part.length;
  }
  return out;
}

function nbEscXml(s) {
  return String(s == null ? "" : s)
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nbIdxToColRef(idx) {
  let n = idx + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function nbColRefToIdx(ref) {
  const m = /^([A-Za-z]+)/.exec(String(ref || ""));
  if (!m) return -1;
  const s = m[1].toUpperCase();
  let n = 0;
  for (let i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
  return n - 1;
}

function nbBuildXlsxBytes(rows, sheetName) {
  const sName = nbEscXml(String(sheetName || "TuVung").replace(/[\\/*?:\[\]]/g, " ").slice(0, 31) || "TuVung");
  const rowsXml = (rows || []).map((r, rIdx) => {
    const style = rIdx === 0 ? ` s="1"` : "";
    const cells = (r || []).map((val, cIdx) => {
      const ref = `${nbIdxToColRef(cIdx)}${rIdx + 1}`;
      return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${nbEscXml(val)}</t></is></c>`;
    }).join("");
    return `<row r="${rIdx + 1}">${cells}</row>`;
  }).join("");
  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<cols><col min="1" max="1" width="16" customWidth="1"/><col min="2" max="2" width="18" customWidth="1"/><col min="3" max="3" width="28" customWidth="1"/><col min="4" max="4" width="32" customWidth="1"/><col min="5" max="5" width="32" customWidth="1"/><col min="6" max="6" width="22" customWidth="1"/><col min="7" max="7" width="20" customWidth="1"/></cols>`
    + `<sheetData>${rowsXml}</sheetData></worksheet>`;
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
    + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`
    + `<Default Extension="xml" ContentType="application/xml"/>`
    + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>`
    + `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    + `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`
    + `</Types>`;
  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>`
    + `</Relationships>`;
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
    + `<sheets><sheet name="${sName}" sheetId="1" r:id="rId1"/></sheets></workbook>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>`
    + `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
    + `</Relationships>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFCF3EA"/><name val="Arial"/></font></fonts>`
    + `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFBB3A30"/></patternFill></fill></fills>`
    + `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>`
    + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
    + `<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>`
    + `</styleSheet>`;
  return nbBuildZip([
    { name: "[Content_Types].xml", bytes: contentTypes },
    { name: "_rels/.rels", bytes: rootRels },
    { name: "xl/workbook.xml", bytes: workbook },
    { name: "xl/_rels/workbook.xml.rels", bytes: wbRels },
    { name: "xl/styles.xml", bytes: styles },
    { name: "xl/worksheets/sheet1.xml", bytes: sheetXml },
  ]);
}

function nbDownloadBlob(bytesOrText, fileName, mime) {
  const blob = bytesOrText instanceof Blob ? bytesOrText : new Blob([bytesOrText], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}

function nbCsvEscape(val) {
  const s = String(val == null ? "" : val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function nbBuildCsvText(rows) {
  return "\uFEFF" + (rows || []).map((r) => (r || []).map(nbCsvEscape).join(",")).join("\r\n");
}

function nbExportNotebook(fmt) {
  const words = getAllNotebookWords();
  const rows = [["Chữ Hán", "Pinyin", "Nghĩa tiếng Việt", "Câu ví dụ", "Dịch ví dụ", "Ghi chú", "Bộ từ"]];
  words.forEach((w) => {
    rows.push([w.hanzi || "", w.pinyin || "", w.vi || "", w.example || "", w.exampleVi || "", w.note || "", w.source || "Tự thêm"]);
  });
  const stamp = getLocalDateKey();
  if (fmt === "xlsx") {
    nbDownloadBlob(nbBuildXlsxBytes(rows, "SoTayTuVung"), `so-tay-tu-vung-${stamp}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  } else if (fmt === "csv") {
    nbDownloadBlob(nbBuildCsvText(rows), `so-tay-tu-vung-${stamp}.csv`, "text/csv;charset=utf-8");
  } else if (fmt === "json") {
    const data = words.map((w) => ({
      hanzi: w.hanzi || "",
      pinyin: w.pinyin || "",
      vi: w.vi || "",
      example: w.example || "",
      exampleVi: w.exampleVi || "",
      note: w.note || "",
      source: w.source || "Tự thêm",
    }));
    nbDownloadBlob(JSON.stringify(data, null, 2), `so-tay-tu-vung-${stamp}.json`, "application/json;charset=utf-8");
  }
  nb.exportMenu = false;
  renderNotebook();
}

function nbDownloadTemplate(fmt) {
  if (fmt === "xlsx") {
    nbDownloadBlob(nbBuildXlsxBytes(NB_SAMPLE_ROWS, "MauTuVung"), "mau-nhap-tu-vung-TDH.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  } else {
    nbDownloadBlob(nbBuildCsvText(NB_SAMPLE_ROWS), "mau-nhap-tu-vung-TDH.csv", "text/csv;charset=utf-8");
  }
}

/* ==========================================================================
   PHẦN A2: Đọc đa định dạng (.xlsx, .xls, .ods, .docx, .csv, .tsv, .txt, .md, .json) & Tự điền offline
   ========================================================================== */
function nbXmlChildren(parent, localName) {
  if (!parent) return [];
  if (typeof parent.getElementsByTagNameNS === "function") {
    const res = parent.getElementsByTagNameNS("*", localName);
    if (res && res.length) return Array.from(res);
  }
  return Array.from(parent.getElementsByTagName ? parent.getElementsByTagName(localName) : []);
}

function nbXmlDirect(parent, localName) {
  if (!parent || !parent.childNodes) return [];
  const out = [];
  for (let i = 0; i < parent.childNodes.length; i++) {
    const n = parent.childNodes[i];
    if (n.nodeType === 1 && (n.localName === localName || n.nodeName === localName || String(n.nodeName).endsWith(":" + localName))) {
      out.push(n);
    }
  }
  return out;
}

function nbXmlAttr(el, name) {
  if (!el) return "";
  if (el.getAttribute) {
    const direct = el.getAttribute(name);
    if (direct !== null) return direct;
  }
  if (el.attributes) {
    for (let i = 0; i < el.attributes.length; i++) {
      const a = el.attributes[i];
      if (a.localName === name || a.name === name || String(a.name).endsWith(":" + name)) return a.value || "";
    }
  }
  return "";
}

function nbTrimRows(rows) {
  return (rows || [])
    .map((r) => (r || []).map((c) => String(c == null ? "" : c).replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").trim()))
    .filter((r) => r.some((c) => c !== ""));
}

async function nbParseXlsx(uint8) {
  const zip = await nbReadZipEntries(uint8);
  const parser = new DOMParser();

  // sharedStrings.xml
  const shared = [];
  if (zip.has("xl/sharedStrings.xml")) {
    const ssXml = await zip.readText("xl/sharedStrings.xml");
    const ssDoc = parser.parseFromString(ssXml, "application/xml");
    nbXmlChildren(ssDoc, "si").forEach((si) => {
      const ts = nbXmlChildren(si, "t");
      const text = ts.length ? ts.map((t) => t.textContent || "").join("") : (si.textContent || "");
      shared.push(text);
    });
  }

  // workbook.xml + rels
  const relMap = {};
  if (zip.has("xl/_rels/workbook.xml.rels")) {
    const relDoc = parser.parseFromString(await zip.readText("xl/_rels/workbook.xml.rels"), "application/xml");
    nbXmlChildren(relDoc, "Relationship").forEach((rel) => {
      const id = nbXmlAttr(rel, "Id");
      let target = nbXmlAttr(rel, "Target").replace(/\\/g, "/");
      if (target.startsWith("/")) target = target.slice(1);
      else if (!target.startsWith("xl/")) target = "xl/" + target.replace(/^\.\//, "");
      if (id && target) relMap[id] = target;
    });
  }

  const sheetDefs = [];
  if (zip.has("xl/workbook.xml")) {
    const wbDoc = parser.parseFromString(await zip.readText("xl/workbook.xml"), "application/xml");
    nbXmlChildren(wbDoc, "sheet").forEach((sh, idx) => {
      const name = nbXmlAttr(sh, "name") || `Sheet ${idx + 1}`;
      const rId = nbXmlAttr(sh, "id");
      const path = relMap[rId] || `xl/worksheets/sheet${idx + 1}.xml`;
      if (zip.has(path)) sheetDefs.push({ name, path });
    });
  }
  if (!sheetDefs.length) {
    zip.names.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(n)).sort().forEach((path, i) => {
      sheetDefs.push({ name: `Sheet ${i + 1}`, path });
    });
  }

  const sheets = [];
  for (const def of sheetDefs) {
    const xml = await zip.readText(def.path);
    const doc = parser.parseFromString(xml, "application/xml");
    const rows = [];
    nbXmlChildren(doc, "row").forEach((rowEl) => {
      const row = [];
      let nextCol = 0;
      nbXmlDirect(rowEl, "c").forEach((cEl) => {
        const ref = nbXmlAttr(cEl, "r");
        let col = ref ? nbColRefToIdx(ref) : nextCol;
        if (col < 0) col = nextCol;
        if (col > 60) return;
        nextCol = col + 1;
        const type = nbXmlAttr(cEl, "t");
        let val = "";
        if (type === "s") {
          const vEl = nbXmlDirect(cEl, "v")[0];
          const sIdx = vEl ? Number(vEl.textContent) : -1;
          val = shared[sIdx] != null ? shared[sIdx] : "";
        } else if (type === "inlineStr") {
          const ts = nbXmlChildren(cEl, "t");
          val = ts.length ? ts.map((t) => t.textContent || "").join("") : (cEl.textContent || "");
        } else if (type === "b") {
          const vEl = nbXmlDirect(cEl, "v")[0];
          val = vEl && vEl.textContent === "1" ? "TRUE" : "FALSE";
        } else {
          const vEl = nbXmlDirect(cEl, "v")[0];
          val = vEl ? (vEl.textContent || "") : "";
        }
        while (row.length <= col) row.push("");
        row[col] = val;
      });
      if (row.some((x) => String(x || "").trim() !== "")) rows.push(row);
    });
    const clean = nbTrimRows(rows);
    if (clean.length) sheets.push({ name: def.name, rows: clean });
  }
  if (!sheets.length) throw new Error("Không tìm thấy dữ liệu trong tệp Excel (.xlsx) này.");
  return { format: "Excel (.xlsx)", sheets };
}

async function nbParseOds(uint8) {
  const zip = await nbReadZipEntries(uint8);
  if (!zip.has("content.xml")) throw new Error("Tệp .ods thiếu content.xml.");
  const doc = new DOMParser().parseFromString(await zip.readText("content.xml"), "application/xml");
  const sheets = [];
  nbXmlChildren(doc, "table").forEach((tbl, idx) => {
    const name = nbXmlAttr(tbl, "name") || `Sheet ${idx + 1}`;
    const rows = [];
    nbXmlDirect(tbl, "table-row").forEach((tr) => {
      const row = [];
      nbXmlDirect(tr, "table-cell").forEach((tc) => {
        const rep = Math.min(50, Math.max(1, Number(nbXmlAttr(tc, "number-columns-repeated")) || 1));
        const ps = nbXmlChildren(tc, "p");
        const val = ps.length ? ps.map((p) => p.textContent || "").join(" ") : (tc.textContent || "");
        for (let r = 0; r < rep && row.length < 50; r++) row.push(val);
      });
      while (row.length && !String(row[row.length - 1] || "").trim()) row.pop();
      if (row.some((x) => String(x || "").trim() !== "")) rows.push(row);
    });
    const clean = nbTrimRows(rows);
    if (clean.length) sheets.push({ name, rows: clean });
  });
  if (!sheets.length) throw new Error("Không tìm thấy bảng dữ liệu trong tệp .ods.");
  return { format: "Calc (.ods)", sheets };
}

async function nbParseDocx(uint8) {
  const zip = await nbReadZipEntries(uint8);
  if (!zip.has("word/document.xml")) throw new Error("Tệp .docx thiếu nội dung word/document.xml.");
  const doc = new DOMParser().parseFromString(await zip.readText("word/document.xml"), "application/xml");
  const tables = nbXmlChildren(doc, "tbl");
  const sheets = [];
  tables.forEach((tbl, tIdx) => {
    const rows = [];
    nbXmlDirect(tbl, "tr").forEach((tr) => {
      const row = nbXmlDirect(tr, "tc").map((tc) => {
        const ps = nbXmlChildren(tc, "p");
        return ps.map((p) => nbXmlChildren(p, "t").map((t) => t.textContent || "").join("")).filter(Boolean).join(" / ");
      });
      if (row.some((c) => c.trim())) rows.push(row);
    });
    const clean = nbTrimRows(rows);
    if (clean.length) sheets.push({ name: tables.length > 1 ? `Bảng ${tIdx + 1}` : "Bảng từ Word", rows: clean });
  });
  // Lấy thêm đoạn văn ngoài bảng nếu chưa có bảng
  if (!sheets.length) {
    const lines = nbXmlChildren(doc, "p")
      .map((p) => nbXmlChildren(p, "t").map((t) => t.textContent || "").join("").trim())
      .filter(Boolean);
    const parsed = nbParseSmartText(lines.join("\n"));
    if (parsed.length) sheets.push({ name: "Văn bản Word", rows: parsed });
  }
  if (!sheets.length) throw new Error("Không tìm thấy bảng hay danh sách từ vựng trong tệp .docx.");
  return { format: "Word (.docx)", sheets };
}

function nbParseHtmlTable(html, formatLabel) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const rows = [];
  doc.querySelectorAll("tr").forEach((tr) => {
    const cells = Array.from(tr.querySelectorAll("th, td")).map((td) => (td.textContent || "").trim());
    if (cells.some(Boolean)) rows.push(cells);
  });
  const clean = nbTrimRows(rows);
  if (!clean.length) throw new Error("Không đọc được bảng dữ liệu trong tệp.");
  return { format: formatLabel, sheets: [{ name: "Dữ liệu", rows: clean }] };
}

function nbParseXmlSpreadsheet(xmlText, formatLabel) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  const sheets = [];
  nbXmlChildren(doc, "Worksheet").forEach((ws, idx) => {
    const name = nbXmlAttr(ws, "Name") || `Sheet ${idx + 1}`;
    const rows = [];
    nbXmlChildren(ws, "Row").forEach((rowEl) => {
      const row = [];
      let col = 0;
      nbXmlDirect(rowEl, "Cell").forEach((cell) => {
        const explicitIdx = Number(nbXmlAttr(cell, "Index"));
        if (explicitIdx > 0) col = explicitIdx - 1;
        const data = nbXmlChildren(cell, "Data")[0];
        while (row.length <= col) row.push("");
        row[col] = data ? (data.textContent || "") : (cell.textContent || "");
        col += 1;
      });
      if (row.some((c) => c.trim())) rows.push(row);
    });
    const clean = nbTrimRows(rows);
    if (clean.length) sheets.push({ name, rows: clean });
  });
  if (!sheets.length) throw new Error("Không tìm thấy bảng XML hợp lệ trong tệp .xls.");
  return { format: formatLabel, sheets };
}

function nbParseDelimited(text, forceDelim) {
  const clean = String(text || "").replace(/^\uFEFF/, "");
  const sampleLines = clean.split(/\r?\n/).slice(0, 10).filter((l) => l.trim());
  let delim = forceDelim || ",";
  if (!forceDelim) {
    const candidates = ["\t", ",", ";", "|"];
    let bestScore = -1;
    candidates.forEach((d) => {
      const counts = sampleLines.map((l) => l.split(d).length - 1);
      const nonZero = counts.filter((c) => c > 0).length;
      const sum = counts.reduce((a, b) => a + b, 0);
      const score = nonZero * 10 + sum;
      if (sum > 0 && score > bestScore) { bestScore = score; delim = d; }
    });
  }
  const rows = [];
  let row = [];
  let cell = "";
  let inQuote = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuote) {
      if (ch === '"' && next === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuote = false;
      else cell += ch;
    } else if (ch === '"') {
      inQuote = true;
    } else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell); rows.push(row); row = []; cell = ""; i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell); rows.push(row); row = []; cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return nbTrimRows(rows);
}

function nbParseSmartText(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
  if (!text) return [];
  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!rawLines.length) return [];

  // 1) Bảng Markdown: | a | b | c |
  const mdLines = rawLines.filter((l) => l.includes("|"));
  if (mdLines.length >= Math.max(2, Math.floor(rawLines.length * 0.6))) {
    const rows = [];
    mdLines.forEach((l) => {
      const stripped = l.replace(/^\||\|$/g, "").trim();
      if (/^[\s|:\-]+$/.test(stripped)) return; // bỏ dòng phân cách |---|---|
      const cols = stripped.split("|").map((c) => c.trim());
      if (cols.some(Boolean)) rows.push(cols);
    });
    if (rows.length) return rows;
  }

  // 2) Tab từ Excel/Google Sheets/Notion
  const tabLines = rawLines.filter((l) => l.includes("\t"));
  if (tabLines.length >= Math.max(1, Math.floor(rawLines.length * 0.5))) {
    return nbParseDelimited(text, "\t");
  }

  // 3) Phân tích từng dòng tự do
  const rows = [];
  rawLines.forEach((line) => {
    let s = line.replace(/^\s*(?:\d+[.)、]\s*|[-*•·]\s*)/, "").trim();
    if (!s) return;
    // Dạng: 你好 (nǐ hǎo): xin chào  hoặc  你好 [ni3 hao3] - xin chào
    const mBracket = /^([\u4e00-\u9fffA-Za-z0-9\s/·…，。]+?)\s*[\(\[（【]([^\]\)）】]+)[\)\]）】]\s*[:：\-–—=]\s*(.+)$/.exec(s);
    if (mBracket) {
      rows.push([mBracket[1].trim(), convertPinyinNumbers(mBracket[2].trim()), mBracket[3].trim()]);
      return;
    }
    // Dạng phân tách rõ ràng: ; , - : —
    let parts = null;
    if (s.includes(";")) parts = s.split(";");
    else if (s.includes("：")) parts = s.split("：");
    else if (/\s+[-–—=]\s+/.test(s)) parts = s.split(/\s+[-–—=]\s+/);
    else if (s.includes(",") && s.split(",").length >= 2) parts = nbParseDelimited(s, ",")[0];
    else if (s.includes(":")) parts = s.split(":");
    else if (/^([\u4e00-\u9fff]+)\s+([^\u4e00-\u9fff]+)$/.test(s)) {
      const m2 = /^([\u4e00-\u9fff]+)\s+(.+)$/.exec(s);
      if (m2) parts = [m2[1], m2[2]];
    }
    if (parts && parts.length >= 2) {
      rows.push(parts.map((x) => String(x || "").trim()));
    } else {
      rows.push([s]);
    }
  });
  return nbTrimRows(rows);
}

function nbParseJsonText(text) {
  const parsed = JSON.parse(String(text || "").replace(/^\uFEFF/, ""));
  let list = [];
  if (Array.isArray(parsed)) list = parsed;
  else if (parsed && Array.isArray(parsed.words)) list = parsed.words;
  else if (parsed && Array.isArray(parsed.customWords)) list = parsed.customWords;
  else if (parsed && Array.isArray(parsed.data)) list = parsed.data;
  else if (parsed && typeof parsed === "object" && parsed.state && Array.isArray(parsed.state.customWords)) {
    list = parsed.state.customWords;
  }
  if (!list.length) throw new Error("Tệp JSON không có danh sách từ vựng hợp lệ.");
  if (Array.isArray(list[0])) {
    const rows = nbTrimRows(list);
    return { format: "JSON", sheets: [{ name: "JSON", rows }] };
  }
  const pick = (obj, keys) => {
    for (const k of keys) if (obj && obj[k] != null && String(obj[k]).trim() !== "") return String(obj[k]).trim();
    return "";
  };
  const rows = [["Chữ Hán", "Pinyin", "Nghĩa tiếng Việt", "Câu ví dụ", "Dịch ví dụ", "Ghi chú", "Bộ từ"]];
  list.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const hz = pick(item, ["hanzi", "word", "zh", "chinese", "char", "term", "front"]);
    if (!hz) return;
    rows.push([
      hz,
      pick(item, ["pinyin", "py", "pronunciation", "reading"]),
      pick(item, ["vi", "meaning", "mean", "definition", "vietnamese", "back"]),
      pick(item, ["example", "ex", "exZh", "sentence"]),
      pick(item, ["exampleVi", "exVi", "sentenceVi"]),
      pick(item, ["note", "memo", "hint", "tip"]),
      pick(item, ["source", "deck", "topic", "lesson", "group"]),
    ]);
  });
  if (rows.length <= 1) throw new Error("Không tìm thấy trường chữ Hán (hanzi/word/zh) trong JSON.");
  return { format: "JSON", sheets: [{ name: "JSON", rows }] };
}

async function nbParseFile(file) {
  const name = String(file.name || "");
  const ext = (name.split(".").pop() || "").toLowerCase();
  const buf = await file.arrayBuffer();
  const uint8 = new Uint8Array(buf);

  if (ext === "xlsx" || ext === "xlsm") return nbParseXlsx(uint8);
  if (ext === "ods") return nbParseOds(uint8);
  if (ext === "docx") return nbParseDocx(uint8);
  if (ext === "xls") {
    const isOle2 = uint8.length >= 8
      && uint8[0] === 0xd0 && uint8[1] === 0xcf && uint8[2] === 0x11 && uint8[3] === 0xe0
      && uint8[4] === 0xa1 && uint8[5] === 0xb1 && uint8[6] === 0x1a && uint8[7] === 0xe1;
    if (isOle2) {
      throw new Error("Tệp .xls là định dạng Excel 97–2003 nhị phân. Vui lòng mở bằng Excel / Google Sheets rồi chọn Lưu dưới dạng .xlsx hoặc .csv (UTF-8) và tải lên lại!");
    }
    const text = nbDecodeBytes(uint8);
    if (/<table|<tr/i.test(text)) return nbParseHtmlTable(text, "Excel (.xls HTML)");
    if (/<Workbook|<Worksheet|<Row/i.test(text)) return nbParseXmlSpreadsheet(text, "Excel (.xls XML)");
    throw new Error("Không đọc được tệp .xls này. Vui lòng lưu lại dưới dạng .xlsx hoặc .csv (UTF-8).");
  }
  const text = nbDecodeBytes(uint8);
  if (ext === "json") return nbParseJsonText(text);
  if (ext === "tsv") {
    const rows = nbParseDelimited(text, "\t");
    if (!rows.length) throw new Error("Tệp .tsv đang trống.");
    return { format: "TSV", sheets: [{ name: name.replace(/\.[^.]+$/, "") || "TSV", rows }] };
  }
  if (ext === "csv") {
    const rows = nbParseDelimited(text);
    if (!rows.length) throw new Error("Tệp .csv đang trống.");
    return { format: "CSV", sheets: [{ name: name.replace(/\.[^.]+$/, "") || "CSV", rows }] };
  }
  if (ext === "txt" || ext === "md") {
    const rows = nbParseSmartText(text);
    if (!rows.length) throw new Error("Tệp văn bản không có dòng từ vựng nào.");
    return { format: ext === "md" ? "Markdown (.md)" : "Văn bản (.txt)", sheets: [{ name: name.replace(/\.[^.]+$/, "") || "Danh sách", rows }] };
  }
  // Thử đoán tự động theo nội dung
  if (uint8.length >= 2 && uint8[0] === 0x50 && uint8[1] === 0x4b) return nbParseXlsx(uint8);
  const rows = nbParseSmartText(text);
  if (!rows.length) throw new Error(`Chưa hỗ trợ định dạng ".${ext || "?"}". Hãy dùng .xlsx, .csv, .docx, .ods, .txt, .md hoặc .json.`);
  return { format: "Tự nhận diện", sheets: [{ name: name.replace(/\.[^.]+$/, "") || "Dữ liệu", rows }], warning: `Định dạng ".${ext}" được đọc theo dạng văn bản.` };
}

/* ==========================================================================
   PHẦN A3: Nhận diện cột tự động & Tự điền Pinyin / Nghĩa / Ví dụ offline
   ========================================================================== */
function nbHeaderRole(cell) {
  const s = String(cell || "").toLowerCase().trim()
    .replace(/[*:()\[\]_]/g, " ")
    .replace(/\s+/g, " ");
  if (!s || s.length > 32) return "";
  if (/^(stt|no|id|#|index|số thứ tự|so thu tu|thu tu|thứ tự)$/.test(s)) return "ignore";
  if (/^(chữ hán|chu han|hanzi|từ vựng|tu vung|từ mới|tu moi|từ|tu|tiếng trung|tieng trung|word|chinese|zh|汉字|中文|词语|生词|vocab|term|front)$/.test(s)) return "hanzi";
  if (/^(pinyin|phiên âm|phien am|âm đọc|am doc|pronunciation|reading|py|拼音)$/.test(s)) return "pinyin";
  if (/^(nghĩa|nghia|nghĩa tiếng việt|nghia tieng viet|tiếng việt|tieng viet|giải nghĩa|giai nghia|meaning|mean|vietnamese|vi|definition|意思|越南语|back)$/.test(s)) return "vi";
  if (/^(dịch ví dụ|dich vi du|dịch câu|dich cau|example vi|example_vi|exvi|ex_vi|meaning example|bản dịch|ban dich)$/.test(s)) return "exampleVi";
  if (/^(ví dụ|vi du|câu ví dụ|cau vi du|example|ex|sentence|例句)$/.test(s)) return "example";
  if (/^(ghi chú|ghi chu|mẹo nhớ|meo nho|lưu ý|luu y|note|memo|hint|tip|remarks|备注|hán việt|han viet)$/.test(s)) return "note";
  if (/^(bộ từ|bo tu|bộ|chủ đề|chu de|bài|bai|bài học|deck|source|topic|group|lesson|unit|category|主题|课程|级别|hsk|level)$/.test(s)) return "source";
  return "";
}

function nbDetectHasHeader(rows) {
  if (!rows || rows.length < 2) return false;
  const first = rows[0];
  const matched = first.filter((c) => nbHeaderRole(c) !== "").length;
  const hasCjkData = first.some((c) => /[\u4e00-\u9fff]{1,6}/.test(c) && !/汉字|中文|词语|生词|例句|备注|主题|课程|级别/.test(c));
  return matched >= 1 && !hasCjkData;
}

function nbHasToneMark(s) {
  return /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǘǚǜ]/.test(String(s || ""));
}

function nbLooksLikePinyin(s) {
  const t = String(s || "").trim();
  if (!t || /[\u4e00-\u9fff]/.test(t)) return false;
  if (nbHasToneMark(t)) return true;
  if (/^[a-züv]+[1-5](?:[\s'’-]+[a-züv]+[1-5]?)*$/i.test(t)) return true;
  return false;
}

function nbLooksLikeVietnamese(s) {
  const t = String(s || "").trim();
  if (!t) return false;
  return /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i.test(t);
}

function nbDetectColumns(rows) {
  const maxCols = rows.reduce((m, r) => Math.max(m, (r || []).length), 0);
  const hasHeader = nbDetectHasHeader(rows);
  const map = new Array(maxCols).fill("ignore");
  const used = new Set();

  if (hasHeader) {
    for (let c = 0; c < maxCols; c++) {
      const r = nbHeaderRole(rows[0][c]);
      if (r && (r === "ignore" || !used.has(r))) {
        map[c] = r;
        if (r !== "ignore") used.add(r);
      }
    }
  }

  // Phân tích thống kê cho cột chưa nhận diện
  const dataRows = (hasHeader ? rows.slice(1) : rows).slice(0, 25);
  for (let c = 0; c < maxCols; c++) {
    if (map[c] !== "ignore" || (hasHeader && nbHeaderRole(rows[0][c]) === "ignore")) continue;
    const vals = dataRows.map((r) => String(r[c] || "").trim()).filter(Boolean);
    if (!vals.length) continue;
    const n = vals.length;
    const seqNumRatio = vals.filter((v) => /^\d{1,5}$/.test(v)).length / n;
    const cjkVals = vals.filter((v) => /[\u4e00-\u9fff]/.test(v));
    const cjkRatio = cjkVals.length / n;
    const avgCjkLen = cjkVals.length ? cjkVals.reduce((s, v) => s + v.length, 0) / cjkVals.length : 0;
    const pyRatio = vals.filter(nbLooksLikePinyin).length / n;
    const viRatio = vals.filter(nbLooksLikeVietnamese).length / n;

    if (seqNumRatio >= 0.8) { map[c] = "ignore"; continue; }
    if (cjkRatio >= 0.5 && avgCjkLen <= 7 && !used.has("hanzi")) {
      map[c] = "hanzi"; used.add("hanzi");
    } else if (cjkRatio >= 0.5 && avgCjkLen > 7 && !used.has("example")) {
      map[c] = "example"; used.add("example");
    } else if (pyRatio >= 0.4 && !used.has("pinyin")) {
      map[c] = "pinyin"; used.add("pinyin");
    } else if ((viRatio >= 0.3 || cjkRatio < 0.2) && !used.has("vi")) {
      map[c] = "vi"; used.add("vi");
    } else if (!used.has("exampleVi") && used.has("example") && viRatio >= 0.3) {
      map[c] = "exampleVi"; used.add("exampleVi");
    } else if (!used.has("note") && used.has("vi")) {
      map[c] = "note"; used.add("note");
    }
  }
  return { hasHeader, colMap: map };
}

function nbRowsToRawItems(rows, colMap, hasHeader, fallbackDeck) {
  const start = hasHeader ? 1 : 0;
  const items = [];
  for (let i = start; i < rows.length; i++) {
    const r = rows[i] || [];
    const obj = { hanzi: "", pinyin: "", vi: "", example: "", exampleVi: "", note: "", source: fallbackDeck || "Tự thêm" };
    colMap.forEach((role, c) => {
      if (!role || role === "ignore") return;
      const val = String(r[c] || "").trim();
      if (!val) return;
      if (role === "source") obj.source = val;
      else obj[role] = val;
    });
    obj.hanzi = obj.hanzi.replace(/\s+/g, " ").trim();
    if (!obj.hanzi) continue;
    // Bỏ qua dòng chỉ có số
    if (/^\d+$/.test(obj.hanzi)) continue;
    if (obj.pinyin) obj.pinyin = convertPinyinNumbers(obj.pinyin);
    items.push(obj);
  }
  return items;
}

function nbLookupOfflineDict(hz) {
  const clean = String(hz || "").trim();
  if (!clean) return null;
  let pinyin = "", vi = "", example = "", exampleVi = "";

  // 1) Giáo trình 68 bài (nếu đã nạp)
  const idx = typeof getCharIndex === "function" ? getCharIndex() : null;
  if (idx && idx.wordExact && idx.wordExact[clean]) {
    const w = idx.wordExact[clean];
    pinyin = w.pinyin || pinyin;
    vi = w.vi || vi;
  }
  // 2) Kho từ HSK 3.0 (có cả ví dụ + dịch)
  if (typeof wbkLookupRow === "function") {
    const row = wbkLookupRow(clean);
    if (row) {
      if (!pinyin && row[1]) pinyin = row[1];
      if (!vi && row[2]) vi = row[2];
      if (!example && row[4]) example = row[4];
      if (!exampleVi && row[6]) exampleVi = row[6];
    }
  }
  // 3) Từ điển mở rộng EXTENDED_DICT
  const ext = window.EXTENDED_DICT && window.EXTENDED_DICT[clean];
  if (ext) {
    if (!pinyin && ext.p) pinyin = ext.p;
    if (!vi && ext.v) vi = ext.v;
  }
  // 4) Ghép Pinyin từng chữ nếu vẫn thiếu
  if (!pinyin && idx && idx.pinyinHints) {
    const chars = Array.from(clean).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (chars.length) {
      const parts = chars.map((c) => (idx.pinyinHints[c] && idx.pinyinHints[c][0]) || "");
      if (parts.every(Boolean)) pinyin = parts.join(" ");
    }
  }
  if (!pinyin && !vi && !example) return null;
  return { pinyin, vi, example, exampleVi };
}

async function nbEnsureDictsReady(needExamples) {
  const tasks = [
    ensureExtendedDict().catch(() => false),
    ensureHanVietData().catch(() => false),
    ensureAllBooksLoaded().catch(() => false),
  ];
  if (needExamples && typeof wbkEnsureAll === "function") {
    tasks.push(wbkEnsureAll().catch(() => false));
  }
  await Promise.all(tasks);
  if (typeof _charIndexCache !== "undefined") _charIndexCache = null;
}

async function nbAutoEnrichItems(items) {
  if (!items || !items.length) return 0;
  const needEx = items.some((it) => !it.pinyin || !it.vi || !it.example);
  await nbEnsureDictsReady(needEx);
  let enriched = 0;
  items.forEach((it) => {
    const hit = nbLookupOfflineDict(it.hanzi);
    if (!hit) return;
    let changed = false;
    if (!it.pinyin && hit.pinyin) { it.pinyin = hit.pinyin; it.enrichedPy = true; changed = true; }
    if (!it.vi && hit.vi) { it.vi = hit.vi; it.enrichedVi = true; changed = true; }
    if (!it.example && hit.example) { it.example = hit.example; it.enrichedEx = true; changed = true; }
    if (!it.exampleVi && hit.exampleVi && it.example === hit.example) it.exampleVi = hit.exampleVi;
    if (changed) enriched += 1;
  });
  return enriched;
}

function nbBuildPreview() {
  const imp = nb.imp;
  if (!imp.sheets.length) { imp.previewItems = []; return; }
  const deckFallback = imp.deckName.trim() || "Tự thêm";
  if (imp.allSheets && imp.sheets.length > 1) {
    const all = [];
    imp.sheets.forEach((sh) => {
      const det = nbDetectColumns(sh.rows);
      all.push(...nbRowsToRawItems(sh.rows, det.colMap, det.hasHeader, sh.name || deckFallback));
    });
    imp.previewItems = all;
  } else {
    const sh = imp.sheets[imp.sheetIdx] || imp.sheets[0];
    imp.previewItems = nbRowsToRawItems(sh.rows, imp.colMap, imp.hasHeader, deckFallback);
  }
  imp.enrichDone = false;
  imp.enrichedCount = 0;
}

async function nbLoadImportData(parsed, defaultDeck) {
  const imp = nb.imp;
  imp.error = "";
  imp.warning = parsed.warning || "";
  imp.format = parsed.format || "";
  imp.sheets = parsed.sheets || [];
  imp.sheetIdx = 0;
  imp.allSheets = false;
  imp.commitResult = null;
  const firstSheet = imp.sheets[0];
  const det = nbDetectColumns(firstSheet ? firstSheet.rows : []);
  imp.hasHeader = det.hasHeader;
  imp.colMap = det.colMap;
  imp.deckName = defaultDeck || (firstSheet && !/^Sheet \d+$|^Dữ liệu$|^JSON$/.test(firstSheet.name) ? firstSheet.name : "");
  nbBuildPreview();

  // Tự động chạy Auto-Enrich nếu có từ thiếu pinyin/nghĩa/ví dụ
  if (imp.previewItems.some((it) => !it.pinyin || !it.vi || !it.example)) {
    imp.busy = true;
    renderNotebook();
    try {
      imp.enrichedCount = await nbAutoEnrichItems(imp.previewItems);
      imp.enrichDone = true;
    } catch (e) {}
    imp.busy = false;
  }
  renderNotebook();
}

async function nbHandleFileSelect(file) {
  if (!file) return;
  nb.tab = "import";
  nb.imp.mode = "file";
  nb.imp.busy = true;
  nb.imp.error = "";
  nb.imp.commitResult = null;
  nb.imp.fileName = file.name || "file";
  renderNotebook();
  try {
    const parsed = await nbParseFile(file);
    nb.imp.busy = false;
    const baseName = String(file.name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    await nbLoadImportData(parsed, baseName.slice(0, 40));
  } catch (err) {
    nb.imp.busy = false;
    nb.imp.sheets = [];
    nb.imp.previewItems = [];
    nb.imp.error = (err && err.message) ? err.message : "Không đọc được tệp này.";
    renderNotebook();
  }
}

function nbCommitImport() {
  const imp = nb.imp;
  if (!imp.previewItems.length) return;
  if (!Array.isArray(state.customWords)) state.customWords = [];
  if (!state.vocabSrs || typeof state.vocabSrs !== "object" || Array.isArray(state.vocabSrs)) state.vocabSrs = {};
  const byHz = new Map();
  state.customWords.forEach((w) => { if (w && w.hanzi) byHz.set(w.hanzi, w); });
  const today = getLocalDateKey();
  const now = Date.now();
  let added = 0, updated = 0, skipped = 0;
  const toPrepend = [];
  const seenBatch = new Set();
  const lastDeck = imp.allSheets ? "" : (imp.deckName.trim() || "Tự thêm");

  imp.previewItems.forEach((it) => {
    const hz = String(it.hanzi || "").trim();
    if (!hz || seenBatch.has(hz)) return;
    seenBatch.add(hz);
    const py = convertPinyinNumbers(String(it.pinyin || "").trim());
    const vi = String(it.vi || "").trim();
    const source = String(it.source || lastDeck || "Tự thêm").trim() || "Tự thêm";
    const existing = byHz.get(hz);
    if (existing) {
      if (imp.dupMode === "update") {
        if (py) existing.pinyin = py;
        if (vi) existing.vi = vi;
        if (it.example) existing.example = it.example;
        if (it.exampleVi) existing.exampleVi = it.exampleVi;
        if (it.note) existing.note = it.note;
        existing.source = source;
        updated += 1;
      } else if (imp.dupMode === "deck") {
        if (!existing.source || existing.source === "Tự thêm") { existing.source = source; updated += 1; }
        else skipped += 1;
      } else {
        skipped += 1;
      }
      return;
    }
    const wordObj = {
      hanzi: hz,
      pinyin: py,
      vi: vi || "(chưa có nghĩa)",
      source,
      example: String(it.example || "").trim(),
      exampleVi: String(it.exampleVi || "").trim(),
      note: String(it.note || "").trim(),
      addedAt: now,
    };
    toPrepend.push(wordObj);
    byHz.set(hz, wordObj);
    if (imp.autoSrs) {
      const k = srsUserKey(hz);
      const prev = normalizeSrsEntry(state.vocabSrs[k]);
      if (prev.b === 0) {
        state.vocabSrs[k] = { b: 1, d: today, r: prev.r, l: prev.l, t: Math.max(now, prev.t + 1) };
      }
    }
    added += 1;
  });

  if (toPrepend.length) state.customWords.unshift(...toPrepend);
  saveState();
  updateHeaderStats();
  if (state.view === "home" && typeof renderHomeView === "function") renderHomeView();

  imp.commitResult = { added, updated, skipped, deck: lastDeck };
  imp.previewItems = [];
  imp.sheets = [];
  playSfx("ok");
  renderNotebook();
}

function nbLoadStarterPack() {
  if (!Array.isArray(state.customWords)) state.customWords = [];
  if (!state.vocabSrs || typeof state.vocabSrs !== "object" || Array.isArray(state.vocabSrs)) state.vocabSrs = {};
  const existing = new Set(state.customWords.map((w) => w && w.hanzi));
  const today = getLocalDateKey();
  const now = Date.now();
  const deck = "10 từ giao tiếp mẫu";
  const addList = [];
  NB_STARTER_WORDS.forEach((w) => {
    if (existing.has(w.hanzi)) return;
    addList.push(Object.assign({}, w, { source: deck, addedAt: now }));
    const k = srsUserKey(w.hanzi);
    const prev = normalizeSrsEntry(state.vocabSrs[k]);
    if (prev.b === 0) state.vocabSrs[k] = { b: 1, d: today, r: prev.r, l: prev.l, t: Math.max(now, prev.t + 1) };
  });
  if (addList.length) state.customWords.unshift(...addList);
  saveState();
  updateHeaderStats();
  nb.deck = deck;
  nb.toast = { kind: "ok", msg: `Đã nạp ${addList.length} từ giao tiếp mẫu vào bộ “${deck}”!`, deck };
  renderNotebook();
}

/* ==========================================================================
   PHẦN B: Màn 1 — Kho từ của tôi (Mastery Banner, Bộ từ, Tìm kiếm, Sửa inline, Audio Loop)
   ========================================================================== */
function nbFold(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ü/g, "u").replace(/[\s'’-]/g, "");
}

function nbWordSrsInfo(hz) {
  const today = getLocalDateKey();
  const srs = (state && state.vocabSrs) || {};
  const e = normalizeSrsEntry(srs[srsUserKey(hz)]);
  if (!e.b) return { status: "new", box: 0, due: "", label: "Mới", isDue: false, isKnown: false };
  const isDue = !!(e.d && e.d <= today);
  if (e.b >= 3) {
    const diff = e.d ? diffLocalDays(today, e.d) : 0;
    return {
      status: isDue ? "due" : "known",
      box: e.b,
      due: e.d,
      label: isDue ? "Cần ôn" : `Thuộc · ${diff > 0 ? diff + " ngày" : "hôm nay"}`,
      isDue,
      isKnown: true,
    };
  }
  const diff = e.d ? diffLocalDays(today, e.d) : 0;
  return {
    status: isDue ? "due" : "learning",
    box: e.b,
    due: e.d,
    label: isDue ? "Hôm nay" : (diff === 1 ? "Ngày mai" : `Còn ${Math.max(1, diff)} ngày`),
    isDue,
    isKnown: false,
  };
}

function nbComputeStats(words) {
  let fresh = 0, due = 0, learning = 0, known = 0;
  words.forEach((w) => {
    const info = nbWordSrsInfo(w.hanzi);
    if (info.box === 0) fresh += 1;
    else {
      if (info.isDue) due += 1;
      if (info.isKnown) known += 1;
      else learning += 1;
    }
  });
  return { total: words.length, fresh, due, learning, known };
}

function nbGetDecks(words) {
  const map = new Map();
  words.forEach((w, orderIdx) => {
    const name = String(w.source || "Tự thêm").trim() || "Tự thêm";
    const ts = Number(w.addedAt) || 0;
    if (!map.has(name)) map.set(name, { name, count: 0, due: 0, customCount: 0, savedCount: 0, lastAt: ts, firstOrder: orderIdx });
    const d = map.get(name);
    d.count += 1;
    if (w.custom) d.customCount += 1;
    else d.savedCount += 1;
    if (ts > d.lastAt) d.lastAt = ts;
    if (nbWordSrsInfo(w.hanzi).isDue) d.due += 1;
  });
  return Array.from(map.values()).sort((a, b) => (b.lastAt - a.lastAt) || (a.firstOrder - b.firstOrder));
}

function nbShuffleDifferent(arr, keyFn) {
  const src = Array.isArray(arr) ? arr.slice() : [];
  if (src.length < 2) return src;
  const origKeys = src.map((x) => (keyFn ? keyFn(x) : x));
  const origFirst = origKeys[0];
  let out = src;
  for (let t = 0; t < 6; t++) {
    out = shuffleArr(src.slice());
    const newKeys = out.map((x) => (keyFn ? keyFn(x) : x));
    const sameSeq = newKeys.every((k, i) => k === origKeys[i]);
    if (!sameSeq && newKeys[0] !== origFirst) return out;
  }
  // Đảm bảo thứ tự khác biệt rõ nếu ngẫu nhiên trùng đầu
  if (keyFn ? keyFn(out[0]) === origFirst : out[0] === origFirst) {
    const first = out.shift();
    out.push(first);
  }
  return out;
}

function nbTriggerShuffleAnim() {
  if (!nb) return;
  nb.study.justShuffled = true;
}

function nbShuffleList() {
  nbStopAudioLoop();
  const all = getAllNotebookWords();
  const visible = nbFilterWords(all);
  const visSet = new Set(visible.map((w) => w.hanzi));
  let order = nbShuffleDifferent(all.map((w) => w.hanzi));
  if (visible.length >= 2) {
    const oldFirst = visible[0].hanzi;
    for (let t = 0; t < 6; t++) {
      const nextVis = order.filter((h) => visSet.has(h));
      if (nextVis[0] !== oldFirst) break;
      order = nbShuffleDifferent(all.map((w) => w.hanzi));
    }
    const checkVis = order.filter((h) => visSet.has(h));
    if (checkVis[0] === oldFirst) {
      const idx = order.indexOf(oldFirst);
      if (idx >= 0) order.push(order.splice(idx, 1)[0]);
    }
  }
  nb.shuffleOrder = order;
  nb.shuffled = true;
  nb.limit = NB_PAGE_SIZE;
  renderNotebook();
}

function nbUnshuffleList() {
  nbStopAudioLoop();
  nb.shuffled = false;
  nb.shuffleOrder = [];
  nb.limit = NB_PAGE_SIZE;
  renderNotebook();
}

function nbShuffleActiveSession() {
  const s = nb && nb.study && nb.study.session;
  if (!s) return;
  if (s.mode === "srs") {
    if (s.idx >= s.cards.length) return;
    const head = s.cards.slice(0, s.idx);
    const tail = nbShuffleDifferent(s.cards.slice(s.idx), (c) => c.w.hanzi);
    s.cards = head.concat(tail);
    s.flipped = false;
    s.shuffled = true;
    nbTriggerShuffleAnim();
    playSfx("ok");
    if (nb.study.srsDir === "audio" && s.cards[s.idx]) speak(s.cards[s.idx].w.hanzi);
    renderNotebook();
    return;
  }
  if (s.mode === "deep" && s.phase === 1) {
    if (s.idx >= s.words.length) return;
    const head = s.words.slice(0, s.idx);
    const tail = nbShuffleDifferent(s.words.slice(s.idx), (w) => w.hanzi);
    s.words = head.concat(tail);
    s.shuffled = true;
    nbTriggerShuffleAnim();
    playSfx("ok");
    if (s.words[s.idx]) speak(s.words[s.idx].hanzi);
    renderNotebook();
    return;
  }
  if (s.mode === "dict") {
    const qCur = s.qs[s.idx];
    const start = qCur && qCur.feedback ? s.idx + 1 : s.idx;
    if (start >= s.qs.length) return;
    const prevHz = qCur && qCur.w.hanzi;
    const head = s.qs.slice(0, start);
    const tail = nbShuffleDifferent(s.qs.slice(start), (q) => q.w.hanzi);
    s.qs = head.concat(tail);
    s.shuffled = true;
    nbTriggerShuffleAnim();
    playSfx("ok");
    if (s.qs[s.idx] && s.qs[s.idx].w.hanzi !== prevHz) speak(s.qs[s.idx].w.hanzi);
    renderNotebook();
    return;
  }
  if (s.mode === "write") {
    if (s.idx >= s.words.length) return;
    const head = s.words.slice(0, s.idx);
    const tail = nbShuffleDifferent(s.words.slice(s.idx), (w) => w.hanzi);
    s.words = head.concat(tail);
    s.shuffled = true;
    nbResetWriteChar(s.idx, 0);
    nbTriggerShuffleAnim();
    playSfx("ok");
    renderNotebook();
    return;
  }
  if (s.mode === "reflex" && s.kind === "match") {
    s.left = nbShuffleDifferent(s.left, (w) => w.hanzi);
    s.right = nbShuffleDifferent(s.right, (w) => w.hanzi);
    s.sel = null;
    nbTriggerShuffleAnim();
    playSfx("ok");
    renderNotebook();
  }
}

function nbFilterWords(words) {
  const q = String(nb.query || "").trim();
  const qf = nbFold(q);
  const ql = q.toLowerCase();
  const filtered = words.filter((w) => {
    if (nb.deck && (String(w.source || "Tự thêm").trim() || "Tự thêm") !== nb.deck) return false;
    if (nb.filter !== "all") {
      const info = nbWordSrsInfo(w.hanzi);
      if (nb.filter === "new" && info.box !== 0) return false;
      if (nb.filter === "due" && !info.isDue) return false;
      if (nb.filter === "learning" && (info.box === 0 || info.isKnown)) return false;
      if (nb.filter === "known" && !info.isKnown) return false;
    }
    if (!q) return true;
    return String(w.hanzi || "").includes(q)
      || (qf && nbFold(w.pinyin || "").includes(qf))
      || String(w.vi || "").toLowerCase().includes(ql)
      || String(w.example || "").includes(q)
      || String(w.note || "").toLowerCase().includes(ql);
  });
  if (nb.shuffled && nb.shuffleOrder && nb.shuffleOrder.length) {
    const pos = new Map(nb.shuffleOrder.map((h, i) => [h, i]));
    filtered.sort((a, b) => {
      const ia = pos.has(a.hanzi) ? pos.get(a.hanzi) : -1;
      const ib = pos.has(b.hanzi) ? pos.get(b.hanzi) : -1;
      return ia - ib;
    });
  }
  return filtered;
}

function nbStopAudioLoop() {
  if (!nb) return;
  if (nb.audioLoop.timer) { clearTimeout(nb.audioLoop.timer); nb.audioLoop.timer = 0; }
  if (nb.audioLoop.active) {
    nb.audioLoop.active = false;
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
}

function nbStepAudioLoop() {
  if (!nb.audioLoop.active) return;
  const list = nb.audioLoop.list;
  if (!list.length || nb.audioLoop.idx >= list.length) {
    nbStopAudioLoop();
    renderNotebook();
    return;
  }
  const w = list[nb.audioLoop.idx];
  // Tô sáng thẻ đang đọc
  document.querySelectorAll("#notebookList .vocab-card.is-playing").forEach((el) => el.classList.remove("is-playing"));
  const card = document.querySelector(`#notebookList .vocab-card[data-nb-hz="${CSS && CSS.escape ? CSS.escape(w.hanzi) : w.hanzi}"]`);
  if (card) { card.classList.add("is-playing"); card.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  const btn = document.getElementById("nbAudioLoopBtn");
  if (btn) btn.textContent = `⏹ ${nb.audioLoop.idx + 1}/${list.length}`;
  speak(w.hanzi, Number(state.speechRate) || 1.0);
  nb.audioLoop.timer = setTimeout(() => {
    nb.audioLoop.idx += 1;
    nbStepAudioLoop();
  }, Math.max(1800, 1400 + w.hanzi.length * 420));
}

function nbToggleAudioLoop() {
  if (nb.audioLoop.active) {
    nbStopAudioLoop();
    renderNotebook();
    return;
  }
  const filtered = nbFilterWords(getAllNotebookWords());
  if (!filtered.length) return;
  nb.audioLoop = { active: true, idx: 0, timer: 0, list: filtered.slice(0, 60) };
  nbStepAudioLoop();
}

function nbMasteryRingSvg(known, total) {
  const pct = total ? Math.round((known / total) * 100) : 0;
  const r = 19;
  const c = 2 * Math.PI * r;
  const off = c - (pct / 100) * c;
  return `
    <div class="tdh-nb-ring" title="${known}/${total} đã thuộc">
      <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <circle cx="24" cy="24" r="${r}" class="tdh-nb-ring-bg"/>
        <circle cx="24" cy="24" r="${r}" class="tdh-nb-ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
      </svg>
      <span><b>${pct}%</b></span>
    </div>`;
}

function nbWordCardHtml(w, opts) {
  const inGroup = Boolean(opts && opts.inGroup);
  const info = nbWordSrsInfo(w.hanzi);
  const enrolled = isUserSrsEnrolled(w.hanzi);
  const hv = getHanVietLabel(w.hanzi);
  const colorHz = w.pinyin ? renderColoredHanzi(w.hanzi, w.pinyin) : escapeHtml(w.hanzi);
  const dots = [1, 2, 3, 4].map((n) => `<i class="${info.box >= n ? "is-on" : ""}${info.isDue && info.box >= n ? " is-due" : ""}"></i>`).join("");
  const playing = nb.audioLoop.active && nb.audioLoop.list[nb.audioLoop.idx] && nb.audioLoop.list[nb.audioLoop.idx].hanzi === w.hanzi;
  const wKind = w.custom ? "custom" : "saved";

  if (nb.editIdx === w.idx && nb.editKind === wKind) {
    return `
      <form class="vocab-card tdh-nb-card is-editing" id="nbEditWordForm" data-edit-idx="${w.idx}" data-edit-kind="${wKind}">
        <div class="tdh-nb-edit-grid">
          <input type="text" class="text-input" id="nbEdHanzi" value="${escapeHtml(w.hanzi)}" placeholder="Chữ Hán *" required />
          <input type="text" class="text-input" id="nbEdPinyin" data-pinyin-ime="true" value="${escapeHtml(w.pinyin || "")}" placeholder="Pinyin" />
          <input type="text" class="text-input" id="nbEdVi" value="${escapeHtml(w.vi || "")}" placeholder="Nghĩa tiếng Việt *" required />
          <input type="text" class="text-input" id="nbEdSource" list="nbDeckOptions" value="${escapeHtml(w.source || "Tự thêm")}" placeholder="Bài / Bộ từ" />
          <input type="text" class="text-input tdh-nb-span2" id="nbEdExample" value="${escapeHtml(w.example || "")}" placeholder="Câu ví dụ (chữ Hán)" />
          <input type="text" class="text-input tdh-nb-span2" id="nbEdNote" value="${escapeHtml(w.note || "")}" placeholder="Ghi chú / Mẹo nhớ riêng" />
        </div>
        <div class="tdh-nb-edit-acts">
          <button type="submit" class="btn-pill primary">Lưu thay đổi</button>
          <button type="button" class="btn-pill" data-nb-edit-cancel>Hủy</button>
        </div>
      </form>`;
  }

  return `
    <div class="vocab-card tdh-nb-card is-${info.status}${playing ? " is-playing" : ""}" data-nb-hz="${escapeHtml(w.hanzi)}">
      <div class="vocab-top">
        <div class="tdh-nb-word-head">
          <div class="vocab-zh zh tdh-nb-hz-wrap">${colorHz}</div>
          <div class="tdh-nb-sub-line">
            <span class="vocab-py">${escapeHtml(w.pinyin || "")}</span>
            ${hv ? `<span class="tdh-nb-hv">${escapeHtml(hv)}</span>` : ""}
          </div>
        </div>
        <div class="toolbar-row tdh-nb-card-acts">
          <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe ${escapeHtml(w.hanzi)}">🔊</button>
          <button type="button" class="btn-pill tdh-nb-srs-btn${enrolled ? " is-on" : ""}" data-srs-user="${escapeHtml(w.hanzi)}" aria-pressed="${enrolled ? "true" : "false"}" title="${enrolled ? "Bỏ khỏi lịch ôn" : "Thêm vào lịch ôn"}">${enrolled ? "✓ Đang ôn" : "＋ Ôn"}</button>
          <button type="button" class="btn-pill tdh-nb-ico-btn tdh-nb-quiet-btn" data-nb-edit="${w.idx}" data-nb-edit-kind="${wKind}" title="Sửa / Chuyển bài" aria-label="Sửa ${escapeHtml(w.hanzi)}">✎</button>
          <button type="button" class="btn-pill tdh-nb-ico-btn tdh-nb-quiet-btn" data-del-notebook="${wKind}" data-idx="${w.idx}" title="Xóa" aria-label="Xóa ${escapeHtml(w.hanzi)}">✕</button>
        </div>
      </div>
      <div class="vocab-vi">${escapeHtml(w.vi || "")}</div>
      ${w.example ? `<div class="tdh-nb-ex"><span class="zh">${escapeHtml(w.example)}</span>${w.exampleVi ? `<small>${escapeHtml(w.exampleVi)}</small>` : ""}</div>` : ""}
      ${w.note ? `<div class="tdh-nb-note">💡 ${escapeHtml(w.note)}</div>` : ""}
      <div class="tdh-nb-card-foot">
        ${!nb.deck && !inGroup ? `<span class="tdh-nb-deck-tag">${escapeHtml(w.source || "Tự thêm")}</span>` : `<span class="tdh-nb-deck-spacer"></span>`}
        <span class="tdh-nb-meter is-${info.status}" title="Hộp ${info.box}/4">
          <span class="tdh-nb-dots">${dots}</span>
          <span>${escapeHtml(info.label)}</span>
        </span>
      </div>
    </div>`;
}

function nbDeckOptionsHtml(decks) {
  return `<datalist id="nbDeckOptions">${decks.map((d) => `<option value="${escapeHtml(d.name)}">`).join("")}</datalist>`;
}

function nbQuickFormHtml(decks) {
  const defaultDeckVal = nb.pendingDeck || nb.deck || "";
  return `
    <form class="tdh-nb-quick-form" id="customWordForm">
      <div class="tdh-nb-quick-row">
        <div class="tdh-nb-hz-input">
          <input type="text" class="text-input" id="cwHanzi" placeholder="Chữ Hán *" required />
          <button type="button" class="btn-pill tdh-nb-fill-btn" data-nb-autofill-cw title="Tự điền Pinyin, nghĩa & ví dụ">✨ Tra</button>
        </div>
        <input type="text" class="text-input" id="cwPinyin" data-pinyin-ime="true" placeholder="Pinyin" required />
        <input type="text" class="text-input" id="cwMeaning" placeholder="Nghĩa Việt *" required />
        <button type="submit" class="btn-pill primary tdh-nb-add-btn">＋ Thêm</button>
      </div>
      <div class="tdh-nb-quick-extra${nb.quickOpen ? "" : " hidden"}" id="nbQuickExtra">
        <input type="text" class="text-input" id="cwDeck" list="nbDeckOptions" value="${escapeHtml(defaultDeckVal)}" placeholder="Tên bài / Bộ từ" />
        <input type="text" class="text-input" id="cwExample" placeholder="Ví dụ" />
        <input type="text" class="text-input" id="cwNote" placeholder="Ghi chú" />
      </div>
      <div class="tdh-nb-quick-meta">
        <button type="button" class="tdh-textlink tdh-nb-mini-link" data-nb-toggle-quick>${nb.quickOpen ? "Thu gọn" : "+ Chọn bài, ví dụ, ghi chú"}</button>
        <button type="button" class="tdh-nb-close-mini" data-nb-toggle-add aria-label="Đóng khung thêm từ">✕</button>
      </div>
      ${nbDeckOptionsHtml(decks)}
    </form>`;
}

function nbRenderWordsAreaHtml(filtered, decks) {
  if (!filtered.length) {
    return `<div class="tdh-empty"><p class="tdh-empty-msg">Không có từ khớp bộ lọc.</p><button type="button" class="btn-pill" data-nb-reset-filter>Xóa lọc</button></div>`;
  }
  const canGroup = !nb.deck && !nb.shuffled && !String(nb.query || "").trim();
  if (canGroup) {
    const byDeck = new Map();
    filtered.forEach((w) => {
      const dName = String(w.source || "Tự thêm").trim() || "Tự thêm";
      if (!byDeck.has(dName)) byDeck.set(dName, []);
      byDeck.get(dName).push(w);
    });
    if (byDeck.size >= 2) {
      const orderNames = (decks || []).map((d) => d.name).filter((n) => byDeck.has(n));
      byDeck.forEach((_, n) => { if (!orderNames.includes(n)) orderNames.push(n); });
      const GROUP_PREVIEW = 6;
      const sectionsHtml = orderNames.map((name) => {
        const list = byDeck.get(name) || [];
        const dueCnt = list.filter((w) => nbWordSrsInfo(w.hanzi).isDue).length;
        const preview = list.slice(0, GROUP_PREVIEW);
        const hiddenCnt = list.length - preview.length;
        return `
          <section class="tdh-nb-group">
            <div class="tdh-nb-group-head">
              <button type="button" class="tdh-nb-group-title" data-nb-deck="${escapeHtml(name)}" title="Mở riêng bài ${escapeHtml(name)}">
                <span class="tdh-nb-group-ico" aria-hidden="true">📖</span>
                <strong class="tdh-nb-group-name">${escapeHtml(name)}</strong>
                <span class="tdh-nb-group-cnt">${list.length} từ</span>
                ${dueCnt ? `<span class="tdh-nb-chip-due" title="${dueCnt} từ cần ôn">${dueCnt} cần ôn</span>` : ""}
              </button>
              <div class="tdh-nb-group-acts">
                <button type="button" class="btn-pill" data-nb-study-deck="${escapeHtml(name)}">Học bài này</button>
                <button type="button" class="btn-pill" data-nb-deck="${escapeHtml(name)}">Mở bài →</button>
              </div>
            </div>
            <div class="vocab-grid tdh-nb-grid">${preview.map((w) => nbWordCardHtml(w, { inGroup: true })).join("")}</div>
            ${hiddenCnt > 0 ? `<div class="tdh-nb-group-more"><button type="button" class="btn-pill" data-nb-deck="${escapeHtml(name)}">Xem đủ ${list.length} từ của bài “${escapeHtml(name)}” →</button></div>` : ""}
          </section>`;
      }).join("");
      return `<div class="tdh-nb-groups">${sectionsHtml}</div>`;
    }
  }
  const shown = filtered.slice(0, nb.limit);
  const hasMore = filtered.length > shown.length;
  return `<div class="vocab-grid tdh-nb-grid">${shown.map((w) => nbWordCardHtml(w)).join("")}</div>
    ${hasMore ? `<div class="tdh-nb-more"><button type="button" class="btn-pill" data-nb-show-more>Xem thêm ${Math.min(NB_PAGE_SIZE, filtered.length - shown.length)} từ</button></div>` : ""}`;
}

function nbRenderListTab() {
  const allWords = getAllNotebookWords();
  const decks = nbGetDecks(allWords);
  const deckWords = nb.deck ? allWords.filter((w) => (String(w.source || "Tự thêm").trim() || "Tự thêm") === nb.deck) : allWords;
  const stats = nbComputeStats(deckWords);
  const filtered = nbFilterWords(allWords);
  const shown = filtered.slice(0, nb.limit);
  const hasMore = filtered.length > shown.length;

  let toastHtml = "";
  if (nb.toast) {
    toastHtml = `
      <div class="tdh-nb-toast is-${nb.toast.kind}">
        <span>${escapeHtml(nb.toast.msg)}</span>
        ${nb.toast.deck ? `<button type="button" class="btn-pill primary" data-nb-study-deck="${escapeHtml(nb.toast.deck)}">🚀 Học ngay →</button>` : ""}
        <button type="button" class="btn-pill tdh-nb-ico-btn" data-nb-dismiss-toast aria-label="Đóng thông báo">✕</button>
      </div>`;
  }

  if (!allWords.length) {
    return `
      ${toastHtml}
      ${nb.addFormOpen ? nbQuickFormHtml(decks) : ""}
      <div id="notebookList">
        <div class="tdh-empty tdh-nb-empty-hero" data-nb-dropzone="1">
          <div class="tdh-nb-empty-seal zh" aria-hidden="true">词</div>
          <h3>Sổ tay từ vựng của bạn</h3>
          <p>Kéo thả file Excel, CSV, Word, TXT hoặc nạp bộ mẫu để bắt đầu.</p>
          <div class="tdh-nb-empty-acts">
            <button type="button" class="tdh-cta" data-nb-pick-file>📂 Chọn file</button>
            <button type="button" class="btn-pill primary" data-nb-load-starter>✨ 10 từ mẫu</button>
            <button type="button" class="btn-pill" data-nb-toggle-add>＋ Thêm từ</button>
          </div>
          <div class="tdh-nb-empty-foot">
            <button type="button" class="tdh-textlink" data-nb-dl-tpl="xlsx">File mẫu .xlsx</button>
            <button type="button" class="tdh-textlink" data-nb-empty-go="1">Mở bài học →</button>
          </div>
        </div>
      </div>`;
  }

  // Nút CTA thông minh theo trạng thái ôn
  let ctaLabel = `Học 5 từ mới →`;
  let ctaMode = "deep";
  let ctaScope = nb.deck || "__new__";
  if (stats.due > 0) {
    ctaLabel = `Ôn ${stats.due} từ đến hạn →`;
    ctaMode = "srs";
    ctaScope = nb.deck || "__due__";
  } else if (stats.fresh === 0) {
    ctaLabel = `Luyện ngay →`;
    ctaMode = "reflex";
    ctaScope = nb.deck || "";
  }

  const activeDeckObj = decks.find((d) => d.name === nb.deck);
  const deckBarHtml = activeDeckObj ? `
    <div class="tdh-nb-deckbar">
      <div class="tdh-nb-deckbar-acts">
        <button type="button" class="btn-pill primary" data-nb-study-deck="${escapeHtml(activeDeckObj.name)}">Học bài này</button>
        <button type="button" class="btn-pill" data-nb-study-deck-shuffle="${escapeHtml(activeDeckObj.name)}">🔀 Trộn &amp; Ôn</button>
        <button type="button" class="btn-pill" data-nb-enroll-deck="${escapeHtml(activeDeckObj.name)}">Bật lịch ôn</button>
        <button type="button" class="btn-pill" data-nb-rename-deck="${escapeHtml(activeDeckObj.name)}">Đổi tên</button>
        ${nb.delDeckConfirm === activeDeckObj.name
          ? `<button type="button" class="btn-pill tdh-nb-danger" data-nb-delete-deck-yes="${escapeHtml(activeDeckObj.name)}">Xác nhận xóa (${activeDeckObj.count})</button><button type="button" class="btn-pill" data-nb-delete-deck-no>Hủy</button>`
          : `<button type="button" class="btn-pill tdh-nb-quiet-del" data-nb-delete-deck="${escapeHtml(activeDeckObj.name)}">Xóa bài</button>`}
      </div>
    </div>` : "";

  const deckChipsHtml = `
    <div class="tdh-nb-decks" aria-label="Bài / Bộ từ">
      <button type="button" class="tdh-nb-chip${!nb.deck ? " is-active" : ""}" data-nb-deck=""><span>Tất cả</span><span class="tdh-nb-chip-cnt">${decks.length > 1 ? `${decks.length} bài · ` : ""}${allWords.length}</span></button>
      ${decks.map((d) => `<button type="button" class="tdh-nb-chip${nb.deck === d.name ? " is-active" : ""}" data-nb-deck="${escapeHtml(d.name)}"><span>${escapeHtml(d.name)}</span><span class="tdh-nb-chip-cnt">${d.count}</span>${d.due ? `<span class="tdh-nb-chip-due" title="${d.due} từ cần ôn">${d.due}</span>` : ""}</button>`).join("")}
      <button type="button" class="tdh-nb-chip tdh-nb-chip-add${nb.newDeckOpen ? " is-active" : ""}" data-nb-toggle-new-deck title="Tạo 1 bài riêng mới trong Sổ tay">＋ Bài mới</button>
    </div>
    ${nb.newDeckOpen ? `
      <form class="tdh-nb-newdeck-form" id="nbNewDeckForm">
        <input type="text" class="text-input" id="nbNewDeckInput" placeholder="Đặt tên bài mới (vd: Bài đọc: 去旅游)..." maxlength="80" required />
        <button type="submit" class="btn-pill primary">Tạo bài &amp; thêm từ →</button>
        <button type="button" class="btn-pill" data-nb-toggle-new-deck>Hủy</button>
      </form>` : ""}`;

  const filterChips = [
    ["all", `Tất cả`, stats.total],
    ["due", `Cần ôn`, stats.due],
    ["new", `Mới`, stats.fresh],
    ["learning", `Đang học`, stats.learning],
    ["known", `Đã thuộc`, stats.known],
  ].map(([k, lbl, n]) => `<button type="button" class="tdh-nb-filter${nb.filter === k ? " is-active" : ""}${k === "due" && n > 0 ? " is-hot" : ""}${n === 0 && nb.filter !== k ? " is-zero" : ""}" data-nb-filter="${k}">${lbl} <b>${n}</b></button>`).join("");

  return `
    ${toastHtml}
    <div class="tdh-nb-hero">
      <div class="tdh-nb-hero-left">
        ${nbMasteryRingSvg(stats.known, stats.total)}
        <div class="tdh-nb-hero-copy">
          <div class="tdh-nb-hero-title">${nb.deck ? `<span>${escapeHtml(nb.deck)}</span> · <b>${stats.total}</b> từ` : `${decks.length > 1 ? `<b>${decks.length}</b> bài · ` : ""}<b>${stats.total}</b> từ`}</div>
          <div class="tdh-nb-filters">${filterChips}</div>
        </div>
      </div>
      <div class="tdh-nb-hero-acts">
        <button type="button" class="tdh-cta tdh-nb-cta" data-nb-quick-study="${ctaMode}" data-nb-scope="${escapeHtml(ctaScope)}">${ctaLabel}</button>
      </div>
    </div>

    <div class="tdh-nb-toolbar">
      <input type="search" id="nbSearchInput" class="text-input tdh-nb-search" value="${escapeHtml(nb.query || "")}" placeholder="Tìm chữ Hán, pinyin, nghĩa..." autocomplete="off" />
      <div class="tdh-nb-tool-btns">
        <div class="tdh-nb-shuf-grp">
          <button type="button" class="btn-pill tdh-nb-tool-btn${nb.shuffled ? " is-active" : ""}" data-nb-shuffle-list title="Xáo trộn thứ tự từ vựng">🔀 Trộn</button>
          ${nb.shuffled ? `<button type="button" class="btn-pill tdh-nb-tool-btn tdh-nb-reset-shuf" data-nb-unshuffle-list title="Về thứ tự gốc" aria-label="Về thứ tự gốc">↺</button>` : ""}
        </div>
        <button type="button" class="btn-pill tdh-nb-tool-btn${nb.audioLoop.active ? " primary" : ""}" id="nbAudioLoopBtn" data-nb-audio-loop title="Nghe liên hoàn">${nb.audioLoop.active ? `⏹ ${nb.audioLoop.idx + 1}/${nb.audioLoop.list.length}` : "🎧 Nghe"}</button>
        <button type="button" class="btn-pill tdh-nb-tool-btn${nb.addFormOpen ? " is-active" : ""}" data-nb-toggle-add title="Thêm từ mới">＋ Thêm</button>
        <div class="tdh-nb-exp-wrap">
          <button type="button" class="btn-pill tdh-nb-tool-btn" data-nb-toggle-export title="Xuất file">⬇</button>
          ${nb.exportMenu ? `
            <div class="tdh-nb-exp-menu">
              <button type="button" data-nb-export="xlsx">Excel (.xlsx)</button>
              <button type="button" data-nb-export="csv">CSV (.csv)</button>
              <button type="button" data-nb-export="json">JSON (.json)</button>
            </div>` : ""}
        </div>
      </div>
    </div>

    ${nb.addFormOpen ? nbQuickFormHtml(decks) : ""}
    ${deckChipsHtml}
    ${deckBarHtml}
    ${!nb.addFormOpen ? nbDeckOptionsHtml(decks) : ""}

    <div id="notebookList">
      ${nbRenderWordsAreaHtml(filtered, decks)}
    </div>`;
}

/* ==========================================================================
   PHẦN C: Màn 2 — Nhập từ file / Dán từ Excel, CSV, Word, ODS, TXT, JSON
   ========================================================================== */
function nbRenderImportTab() {
  const imp = nb.imp;
  let resultBanner = "";
  if (imp.commitResult) {
    const r = imp.commitResult;
    resultBanner = `
      <div class="tdh-nb-result-card">
        <span class="tdh-seal" aria-hidden="true">入</span>
        <div class="tdh-nb-result-body">
          <h4>Nhập thành công ${r.added} từ mới${r.updated ? `, cập nhật ${r.updated} từ` : ""}!</h4>
          <p>${r.skipped ? `Đã bỏ qua ${r.skipped} từ trùng. ` : ""}${r.deck ? `Đã gom vào bộ “${escapeHtml(r.deck)}”.` : "Các sheet đã được gom thành từng bộ từ riêng."}</p>
        </div>
        <div class="tdh-nb-result-acts">
          <button type="button" class="tdh-cta" data-nb-study-deck="${escapeHtml(r.deck || "")}">🚀 Học ngay bộ vừa nhập</button>
          <button type="button" class="btn-pill" data-nb-tab="list">Xem Sổ tay</button>
        </div>
      </div>`;
  }

  const modeSwitch = `
    <div class="tdh-nb-imp-switch" role="tablist">
      <button type="button" role="tab" class="tdh-nb-imp-tab${imp.mode === "file" ? " is-active" : ""}" data-nb-imp-mode="file" aria-selected="${imp.mode === "file"}">📂 Tải file</button>
      <button type="button" role="tab" class="tdh-nb-imp-tab${imp.mode === "paste" ? " is-active" : ""}" data-nb-imp-mode="paste" aria-selected="${imp.mode === "paste"}">📋 Dán chữ</button>
    </div>`;

  let sourceHtml = "";
  if (imp.mode === "file") {
    sourceHtml = imp.sheets.length
      ? `<div class="tdh-nb-drop-mini" data-nb-dropzone="1">
          <span>📄 <b>${escapeHtml(imp.fileName || "file")}</b> · ${escapeHtml(imp.format)}</span>
          <div class="toolbar-row">
            <button type="button" class="btn-pill" data-nb-pick-file>Đổi file</button>
            <button type="button" class="btn-pill" data-nb-dl-tpl="xlsx">File mẫu</button>
          </div>
        </div>`
      : `
      <div class="tdh-nb-dropzone" data-nb-dropzone="1">
        <div class="tdh-nb-drop-ico" aria-hidden="true">📄</div>
        <h3>Kéo thả file vào đây hoặc chọn từ máy</h3>
        <div class="tdh-nb-fmt-row">
          <span>.xlsx</span><span>.csv</span><span>.tsv</span><span>.docx</span><span>.ods</span><span>.txt</span><span>.md</span><span>.json</span>
        </div>
        <div class="tdh-nb-drop-acts">
          <button type="button" class="btn-pill primary" data-nb-pick-file>📂 Chọn file</button>
          <button type="button" class="tdh-textlink tdh-nb-mini-link" data-nb-dl-tpl="xlsx">File mẫu .xlsx</button>
          <button type="button" class="tdh-textlink tdh-nb-mini-link" data-nb-dl-tpl="csv">CSV</button>
        </div>
      </div>`;
  } else {
    sourceHtml = `
      <div class="tdh-nb-paste-box">
        <textarea id="nbPasteInput" class="text-input tdh-nb-textarea" rows="7" placeholder="习惯&#9;xíguàn&#9;thói quen&#10;安排 (an1 pai2): sắp xếp&#10;舒服 - shūfu - thoải mái&#10;加油">${escapeHtml(imp.pasteText || "")}</textarea>
        <div class="tdh-nb-paste-acts">
          <button type="button" class="btn-pill primary" data-nb-parse-paste>Xem trước</button>
          <button type="button" class="btn-pill" data-nb-fill-paste-demo>Điền mẫu</button>
        </div>
      </div>`;
  }

  const busyHtml = imp.busy ? `<div class="tdh-nb-status is-info">⏳ Đang đọc tệp và tự điền dữ liệu từ từ điển offline...</div>` : "";
  const errHtml = imp.error ? `<div class="tdh-nb-status is-bad">⚠️ ${escapeHtml(imp.error)}</div>` : "";
  const warnHtml = imp.warning ? `<div class="tdh-nb-status is-info">ℹ️ ${escapeHtml(imp.warning)}</div>` : "";

  let previewHtml = "";
  if (imp.sheets.length) {
    const activeSheet = imp.sheets[imp.sheetIdx] || imp.sheets[0];
    const maxCols = activeSheet.rows.reduce((m, r) => Math.max(m, (r || []).length), 0);
    const existingSet = new Set((Array.isArray(state.customWords) ? state.customWords : []).map((w) => w && w.hanzi));
    const seen = new Set();
    let readyCount = 0, dupCount = 0, missingMeaning = 0;
    imp.previewItems.forEach((it) => {
      if (!it.hanzi || seen.has(it.hanzi)) return;
      seen.add(it.hanzi);
      if (existingSet.has(it.hanzi)) dupCount += 1;
      else readyCount += 1;
      if (!it.vi) missingMeaning += 1;
    });
    const skippedRows = Math.max(0, (imp.allSheets ? imp.sheets.reduce((s, sh) => s + Math.max(0, sh.rows.length - 1), 0) : activeSheet.rows.length - (imp.hasHeader ? 1 : 0)) - seen.size);

    const sheetBtns = imp.sheets.length > 1 ? `
      <div class="tdh-nb-sheets">
        <span class="tdh-nb-small-lbl">Trang / Bảng (${imp.sheets.length}):</span>
        ${imp.sheets.map((sh, i) => `<button type="button" class="tdh-nb-chip${!imp.allSheets && imp.sheetIdx === i ? " is-active" : ""}" data-nb-sheet="${i}">${escapeHtml(sh.name)} <small>${sh.rows.length}</small></button>`).join("")}
        <button type="button" class="tdh-nb-chip${imp.allSheets ? " is-active" : ""}" data-nb-all-sheets>📚 Tất cả sheet (mỗi sheet 1 bộ)</button>
      </div>` : "";

    const colSelectRow = !imp.allSheets ? `
      <div class="tdh-nb-table-wrap">
        <table class="tdh-nb-map-table">
          <thead>
            <tr>
              ${Array.from({ length: maxCols }).map((_, c) => `
                <th>
                  <select class="tdh-nb-col-sel" data-nb-col-map="${c}" aria-label="Ánh xạ cột ${c + 1}">
                    ${NB_COL_ROLES.map(([val, lbl]) => `<option value="${val}"${imp.colMap[c] === val ? " selected" : ""}>${lbl}</option>`).join("")}
                  </select>
                </th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${activeSheet.rows.slice(0, 6).map((r, rIdx) => `
              <tr class="${imp.hasHeader && rIdx === 0 ? "is-header-row" : ""}">
                ${Array.from({ length: maxCols }).map((_, c) => `<td>${escapeHtml(r[c] || "")}</td>`).join("")}
              </tr>`).join("")}
          </tbody>
        </table>
      </div>` : "";

    const previewRowsHtml = imp.previewItems.slice(0, 15).map((it) => {
      const isDup = existingSet.has(it.hanzi);
      return `
        <tr class="${isDup ? "is-dup" : ""}">
          <td class="zh tdh-nb-prev-hz">${escapeHtml(it.hanzi)}${isDup ? ` <span class="tdh-nb-badge-dup">Trùng</span>` : ""}</td>
          <td>${escapeHtml(it.pinyin || "—")}${it.enrichedPy ? ` <span class="tdh-nb-badge-ai">✨</span>` : ""}</td>
          <td>${escapeHtml(it.vi || "—")}${it.enrichedVi ? ` <span class="tdh-nb-badge-ai">✨</span>` : ""}</td>
          <td class="tdh-nb-prev-ex">${escapeHtml(it.example || "—")}${it.enrichedEx ? ` <span class="tdh-nb-badge-ai">✨</span>` : ""}</td>
          <td>${escapeHtml(it.source || "")}</td>
        </tr>`;
    }).join("");

    const actionTotal = imp.dupMode === "skip" ? readyCount : (readyCount + dupCount);
    previewHtml = `
      <div class="tdh-nb-preview-box">
        <div class="tdh-nb-prev-head">
          <div>
            <strong>${escapeHtml(imp.fileName || "Dữ liệu dán")}</strong>
            <span class="tdh-nb-fmt-badge">${escapeHtml(imp.format)}</span>
          </div>
          <button type="button" class="btn-pill" data-nb-enrich-now ${imp.busy ? "disabled" : ""}>✨ Tự điền Pinyin / Nghĩa / Ví dụ còn thiếu</button>
        </div>

        ${sheetBtns}

        <div class="tdh-nb-imp-opts">
          <label class="tdh-nb-opt">
            <span>Bộ từ</span>
            <input type="text" class="text-input" id="nbDeckNameInput" value="${escapeHtml(imp.deckName || "")}" placeholder="vd: HSK 3 bài 5..." ${imp.allSheets ? "disabled" : ""} />
          </label>
          <label class="tdh-nb-opt">
            <span>Từ trùng</span>
            <select class="text-input" id="nbDupMode">
              <option value="skip"${imp.dupMode === "skip" ? " selected" : ""}>Bỏ qua</option>
              <option value="update"${imp.dupMode === "update" ? " selected" : ""}>Cập nhật</option>
              <option value="deck"${imp.dupMode === "deck" ? " selected" : ""}>Gộp bộ</option>
            </select>
          </label>
          <div class="tdh-nb-opt-checks">
            ${!imp.allSheets ? `<label><input type="checkbox" id="nbHasHeader"${imp.hasHeader ? " checked" : ""} /> Dòng đầu là tiêu đề</label>` : ""}
            <label><input type="checkbox" id="nbAutoSrs"${imp.autoSrs ? " checked" : ""} /> Bật lịch ôn SRS</label>
          </div>
        </div>

        ${colSelectRow}

        <div class="tdh-nb-prev-summary">
          <span><b>${readyCount}</b> từ mới sẵn sàng</span>
          <span>·</span>
          <span><b>${dupCount}</b> từ đã có</span>
          <span>·</span>
          <span><b>${skippedRows}</b> dòng bỏ qua</span>
          ${imp.enrichedCount ? `<span>· <b class="tdh-nb-ok-txt">✨ Tự điền ${imp.enrichedCount} từ</b></span>` : ""}
          ${missingMeaning ? `<span>· <b class="tdh-nb-warn-txt">${missingMeaning} từ chưa có nghĩa</b></span>` : ""}
        </div>

        <div class="tdh-nb-table-wrap">
          <table class="tdh-nb-prev-table">
            <thead>
              <tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th><th>Ví dụ</th><th>Bộ từ</th></tr>
            </thead>
            <tbody>${previewRowsHtml}</tbody>
          </table>
        </div>
        ${imp.previewItems.length > 15 ? `<p class="tdh-nb-quick-hint">Đang xem trước 15 / ${imp.previewItems.length} từ. Khi bấm nhập sẽ nhập đủ toàn bộ.</p>` : ""}

        <div class="tdh-nb-commit-bar">
          <button type="button" class="tdh-cta" data-nb-commit-import ${actionTotal > 0 ? "" : "disabled"}>📥 Nhập ${actionTotal} từ vào Sổ tay</button>
          <button type="button" class="btn-pill" data-nb-clear-import>Hủy / Chọn file khác</button>
        </div>
      </div>`;
  }

  return `
    ${resultBanner}
    ${modeSwitch}
    ${sourceHtml}
    ${busyHtml}
    ${errHtml}
    ${warnHtml}
    ${previewHtml}`;
}

/* ==========================================================================
   PHẦN D: Màn 3 — Phòng học thông minh (5 chế độ khoa học)
   ========================================================================== */
function nbStopTimer() {
  if (nb && nb.study.timer) { clearInterval(nb.study.timer); nb.study.timer = 0; }
}

function nbStopMiniStrokeAnim() {
  if (!nb) return;
  nb.study.strokeRunId += 1;
  if (nb.study.strokeRaf) { cancelAnimationFrame(nb.study.strokeRaf); nb.study.strokeRaf = 0; }
  nb.study.strokePlaying = false;
}

function nbPlayMiniStroke(ch, svgId) {
  nbStopMiniStrokeAnim();
  const data = typeof getCharStrokeData === "function" ? getCharStrokeData(ch) : null;
  if (!data || !data.s || !data.s.length) return;
  const runId = ++nb.study.strokeRunId;
  nb.study.strokePlaying = true;
  let idx = 0;
  let start = 0;
  const perStroke = 520;
  const tick = (ts) => {
    if (runId !== nb.study.strokeRunId) return;
    const svg = document.getElementById(svgId);
    if (!svg) { nb.study.strokePlaying = false; return; }
    if (!start) start = ts;
    const elapsed = ts - start;
    const curDone = idx;
    const prog = Math.min(1, elapsed / perStroke);
    let inner = "";
    data.s.forEach((p, i) => {
      if (i < curDone) inner += `<path class="tdh-nb-stk-done" d="${p}"/>`;
      else inner += `<path class="tdh-nb-stk-ghost" d="${p}"/>`;
    });
    if (data.m && data.m[curDone] && data.m[curDone].length > 1) {
      const m = data.m[curDone];
      const maxPt = Math.max(2, Math.ceil(m.length * prog));
      const slice = m.slice(0, maxPt);
      const dStr = slice.map((p, k) => `${k === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
      inner += `<path class="tdh-nb-stk-active" d="${dStr}"/>`;
      const last = slice[slice.length - 1];
      inner += `<circle class="tdh-nb-stk-dot" cx="${last[0]}" cy="${last[1]}" r="34"/>`;
    }
    if (prog >= 1) {
      idx += 1;
      start = ts;
      if (idx >= data.s.length) {
        svg.innerHTML = `<g transform="scale(1, -1) translate(0, -900)">${data.s.map((p) => `<path class="tdh-nb-stk-done" d="${p}"/>`).join("")}</g>`;
        nb.study.strokePlaying = false;
        return;
      }
    }
    svg.innerHTML = `<g transform="scale(1, -1) translate(0, -900)">${inner}</g>`;
    nb.study.strokeRaf = requestAnimationFrame(tick);
  };
  nb.study.strokeRaf = requestAnimationFrame(tick);
}

function nbCollectPoolWords(scope) {
  const all = getAllNotebookWords();
  if (scope === "__due__") return all.filter((w) => nbWordSrsInfo(w.hanzi).isDue);
  if (scope === "__new__") return all.filter((w) => nbWordSrsInfo(w.hanzi).box === 0);
  if (scope) return all.filter((w) => (String(w.source || "Tự thêm").trim() || "Tự thêm") === scope);
  return all;
}

function nbUniqueByHanzi(list) {
  const seen = new Set();
  return (list || []).filter((w) => w && w.hanzi && !seen.has(w.hanzi) && seen.add(w.hanzi));
}

function nbCheckWordInput(userVal, w) {
  const raw = String(userVal || "").trim();
  if (!raw) return false;
  if (normalizeZh(raw) && normalizeZh(raw) === normalizeZh(w.hanzi)) return true;
  if (w.pinyin) {
    const uPy = normalizePinyinCompare(convertPinyinNumbers(raw));
    const variants = String(w.pinyin).split("/").map((v) => normalizePinyinCompare(v));
    if (uPy && variants.includes(uPy)) return true;
  }
  return false;
}

function nbBuildCharTiles(targetHz, pool) {
  const chars = Array.from(String(targetHz || "")).filter((c) => /[\u4e00-\u9fff]/.test(c));
  if (!chars.length) return [];
  const distract = [];
  shuffleArr(pool || []).forEach((w) => {
    Array.from(String(w.hanzi || "")).forEach((c) => {
      if (/[\u4e00-\u9fff]/.test(c) && !chars.includes(c) && !distract.includes(c) && distract.length < 6) {
        distract.push(c);
      }
    });
  });
  return shuffleArr(chars.concat(distract.slice(0, 6)));
}

function nbPickDistractors(target, pool, field) {
  const keyOf = (x) => (field === "vi" ? String(x.vi || "").split(/[;；]/)[0].trim().toLowerCase() : String(x.hanzi || ""));
  const tKey = keyOf(target);
  const seen = new Set([tKey]);
  const out = [];
  const combined = shuffleArr(pool).concat(shuffleArr(getAllNotebookWords()));
  for (const w of combined) {
    const k = keyOf(w);
    if (!k || seen.has(k) || w.hanzi === target.hanzi) continue;
    seen.add(k);
    out.push(w);
    if (out.length === 3) break;
  }
  // Bổ sung từ mẫu nếu sổ tay quá ít từ (< 4)
  if (out.length < 3) {
    for (const w of shuffleArr(NB_STARTER_WORDS)) {
      const k = keyOf(w);
      if (!k || seen.has(k) || w.hanzi === target.hanzi) continue;
      seen.add(k);
      out.push(w);
      if (out.length === 3) break;
    }
  }
  return out;
}

function nbBuildQuizQ(w, pool, kind, retry) {
  const field = kind === "zh2vi" ? "vi" : "hz";
  const opts = shuffleArr([w].concat(nbPickDistractors(w, pool, field)));
  return { w, kind, field, opts, answer: opts.indexOf(w), picked: -1, retry: !!retry };
}

function nbStartStudy(mode, scope, opts) {
  nbStopAudioLoop();
  nbStopTimer();
  nbStopMiniStrokeAnim();
  const prefs = nbLoadPrefs();
  if (scope !== undefined) nb.study.srcDeck = scope;
  nb.study.mode = mode || nb.study.mode || "deep";
  nb.study.inputKind = prefs.inputKind;
  nb.study.srsDir = prefs.srsDir;
  const useShuffle = (opts && typeof opts.shuffle === "boolean") ? opts.shuffle : Boolean(nb.study.shuffle);
  nb.tab = "study";

  let raw = nbCollectPoolWords(nb.study.srcDeck);
  if (nb.study.srcDeck === "__due__" && !raw.length) raw = getAllNotebookWords();
  if (nb.study.srcDeck === "__new__" && !raw.length) raw = getAllNotebookWords();
  raw = nbUniqueByHanzi(raw);
  if (!raw.length) {
    nb.study.screen = "hub";
    renderNotebook();
    return;
  }

  // Phân nhóm theo độ ưu tiên SRS; khi trộn thì xáo trong từng nhóm rồi xáo lại danh sách cuối
  const buckets = [[], [], [], []];
  raw.forEach((w) => {
    const info = nbWordSrsInfo(w.hanzi);
    const rank = info.isDue ? 0 : info.box === 0 ? 1 : info.isKnown ? 3 : 2;
    buckets[rank].push(w);
  });
  const ordered = useShuffle
    ? buckets.flatMap((b) => shuffleArr(b))
    : buckets.flat();
  const limit = nb.study.size > 0 ? nb.study.size : ordered.length;
  const sliced = ordered.slice(0, limit);
  const words = useShuffle ? shuffleArr(sliced) : sliced;
  const allPool = nbUniqueByHanzi(getAllNotebookWords());
  const chars = Array.from(new Set(words.flatMap((w) => Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c)))));
  ensureStrokeData(chars).then(() => {
    if (nb && nb.tab === "study" && nb.study.screen === "run") renderNotebook();
  }).catch(() => {});

  if (mode === "deep") {
    nb.study.session = {
      mode: "deep",
      words,
      pool: allPool,
      shuffled: useShuffle,
      phase: 1, // 1: explore, 2: recognize, 3: recall, 4: done
      idx: 0,
      knownSkip: {},
      mistakes: {},
      hinted: {},
      combo: 0,
      bestCombo: 0,
      p2Qs: [],
      p3Qs: [],
      p3Input: "",
      p3Feedback: null,
      p3Hint: 0,
      p3Picked: [],
      xpGain: 0,
      srsResults: [],
    };
    nb.study.screen = "run";
    renderNotebook();
    if (words[0]) speak(words[0].hanzi);
    return;
  }

  if (mode === "srs") {
    nb.study.session = {
      mode: "srs",
      words,
      shuffled: useShuffle,
      cards: words.map((w) => ({ w, recorded: false, requeued: false, outcome: "" })),
      idx: 0,
      flipped: false,
      tally: { again: 0, good: 0, easy: 0 },
      rated: 0,
      xpGain: 0,
    };
    nb.study.screen = "run";
    renderNotebook();
    if (nb.study.srsDir === "audio" && words[0]) speak(words[0].hanzi);
    return;
  }

  if (mode === "reflex") {
    const kind = nb.study.reflexKind || "quiz";
    if (kind === "match") {
      const mWords = shuffleArr(words).slice(0, 15);
      const rounds = [];
      for (let i = 0; i < mWords.length; i += 5) rounds.push(mWords.slice(i, i + 5));
      if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) {
        rounds[rounds.length - 2] = rounds[rounds.length - 2].concat(rounds.pop());
      }
      const r0 = rounds[0] || [];
      nb.study.session = {
        mode: "reflex",
        kind: "match",
        shuffled: useShuffle,
        words: mWords,
        rounds,
        round: 0,
        left: shuffleArr(r0),
        right: shuffleArr(r0),
        mL: new Set(),
        mR: new Set(),
        sel: null,
        bad: null,
        lock: false,
        errors: 0,
        missed: {},
        t0: Date.now(),
        elapsedSec: 0,
        isRecord: false,
        xpGain: 0,
      };
      nb.study.screen = "run";
      renderNotebook();
      nb.study.timer = setInterval(() => {
        const el = document.getElementById("nbMatchClock");
        if (!el || !nb.study.session || nb.study.session.kind !== "match") return nbStopTimer();
        const s = Math.floor((Date.now() - nb.study.session.t0) / 1000);
        el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      }, 500);
      return;
    }
    const qKinds = "speechSynthesis" in window ? ["zh2vi", "vi2zh", "audio"] : ["zh2vi", "vi2zh"];
    const qSrc = useShuffle ? shuffleArr(words) : words;
    const qs = qSrc.map((w, i) => nbBuildQuizQ(w, allPool, qKinds[i % qKinds.length], false));
    nb.study.session = {
      mode: "reflex",
      kind: "quiz",
      shuffled: useShuffle,
      words,
      pool: allPool,
      qs,
      idx: 0,
      score: 0,
      combo: 0,
      bestCombo: 0,
      right: 0,
      wrong: 0,
      missed: {},
      xpGain: 0,
      isRecord: false,
    };
    nb.study.screen = "run";
    renderNotebook();
    if (qs[0] && qs[0].kind === "audio") speak(qs[0].w.hanzi);
    return;
  }

  if (mode === "dict") {
    const dSrc = useShuffle ? shuffleArr(words) : words;
    const qs = dSrc.map((w) => ({
      w,
      tiles: nbBuildCharTiles(w.hanzi, allPool),
      picked: [],
      input: "",
      feedback: null,
    }));
    nb.study.session = {
      mode: "dict",
      shuffled: useShuffle,
      words,
      qs,
      idx: 0,
      right: 0,
      wrong: 0,
      xpGain: 0,
    };
    nb.study.screen = "run";
    renderNotebook();
    if (qs[0]) speak(qs[0].w.hanzi);
    return;
  }

  if (mode === "write") {
    nb.study.session = { mode: "write", shuffled: useShuffle, words, idx: 0, graded: 0, xpGain: 0 };
    nbResetWriteChar(0, 0);
    nb.study.screen = "run";
    renderNotebook();
    setTimeout(() => nbDrawWriteCanvas(), 30);
  }
}

function nbResetWriteChar(wordIdx, charIdx) {
  const s = nb.study.session;
  if (!s) return;
  s.idx = Math.max(0, Math.min(s.words.length - 1, wordIdx));
  const w = s.words[s.idx];
  const chars = Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
  nb.study.write = {
    charIdx: Math.max(0, Math.min(Math.max(0, chars.length - 1), charIdx || 0)),
    drawing: false,
    curStroke: [],
    strokes: [],
    done: 0,
    misses: 0,
    curMisses: 0,
    finished: false,
    hint: false,
    ghost: true,
    grade: "",
    msg: "",
    tone: "",
    canvasSize: 320,
  };
}

function nbProgressBarHtml(cur, total) {
  const pct = total > 0 ? Math.min(100, Math.round((cur / total) * 100)) : 0;
  return `<div class="tdh-nb-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
}

function nbRenderHub() {
  const all = nbUniqueByHanzi(getAllNotebookWords());
  if (!all.length) {
    return `
      <div class="tdh-empty">
        <span class="tdh-seal sm">学</span>
        <p class="tdh-empty-msg">Chưa có từ vựng nào.</p>
        <div class="tdh-nb-empty-acts">
          <button type="button" class="tdh-cta" data-nb-tab="import">📂 Nhập file</button>
          <button type="button" class="btn-pill primary" data-nb-load-starter>✨ 10 từ mẫu</button>
        </div>
      </div>`;
  }
  const decks = nbGetDecks(all);
  const dueN = all.filter((w) => nbWordSrsInfo(w.hanzi).isDue).length;
  const newN = all.filter((w) => nbWordSrsInfo(w.hanzi).box === 0).length;
  const prefs = nbLoadPrefs();
  const srcOpts = [
    `<option value=""${nb.study.srcDeck === "" ? " selected" : ""}>Tất cả · ${all.length}</option>`,
    dueN ? `<option value="__due__"${nb.study.srcDeck === "__due__" ? " selected" : ""}>Đến hạn · ${dueN}</option>` : "",
    newN ? `<option value="__new__"${nb.study.srcDeck === "__new__" ? " selected" : ""}>Chưa học · ${newN}</option>` : "",
    ...decks.map((d) => `<option value="${escapeHtml(d.name)}"${nb.study.srcDeck === d.name ? " selected" : ""}>📁 ${escapeHtml(d.name)} · ${d.count}</option>`),
  ].join("");
  const sizeBtns = [[5, "5"], [8, "8"], [12, "12"], [0, "Tất cả"]].map(([v, lbl]) =>
    `<button type="button" class="tdh-nb-seg-btn${nb.study.size === v ? " is-active" : ""}" data-nb-study-size="${v}">${lbl}</button>`
  ).join("");
  const srsDirs = [["zh2vi", "Chữ → Nghĩa"], ["vi2zh", "Nghĩa → Chữ"], ["audio", "🎧 Nghe"]].map(([v, lbl]) =>
    `<button type="button" class="tdh-nb-chip${nb.study.srsDir === v ? " is-active" : ""}" data-nb-srs-dir="${v}">${lbl}</button>`
  ).join("");

  return `
    <div class="tdh-nb-hub-head">
      <div class="tdh-nb-hub-picker tdh-nb-hub-src">
        <label class="tdh-nb-small-lbl" for="nbStudyDeckSel">Nguồn từ</label>
        <select id="nbStudyDeckSel" class="text-input">${srcOpts}</select>
      </div>
      <div class="tdh-nb-hub-picker">
        <span class="tdh-nb-small-lbl">Số từ</span>
        <div class="tdh-nb-seg">${sizeBtns}</div>
      </div>
      <div class="tdh-nb-hub-picker">
        <span class="tdh-nb-small-lbl">Thứ tự</span>
        <div class="tdh-nb-seg">
          <button type="button" class="tdh-nb-seg-btn${!nb.study.shuffle ? " is-active" : ""}" data-nb-study-order="seq">Tuần tự</button>
          <button type="button" class="tdh-nb-seg-btn is-shuf${nb.study.shuffle ? " is-active" : ""}" data-nb-study-order="shuffle">🔀 Trộn</button>
        </div>
      </div>
    </div>

    <div class="tdh-nb-modes-grid">
      ${NB_MODES.map((m) => `
        <div class="tdh-nb-mode-card${m.id === "deep" ? " is-featured" : ""}">
          <div class="tdh-nb-mode-body">
            <div class="tdh-nb-mode-head">
              <span class="tdh-nb-mode-ico" aria-hidden="true">${m.ico}</span>
              <h4>${m.title}</h4>
            </div>
            ${m.id === "deep" ? `<div class="tdh-nb-mode-steps"><span>Khám phá</span><i>→</i><span>Nhận diện</span><i>→</i><span>Gõ / Nói</span><i>→</i><span>SRS</span></div>` : (m.sub ? `<p>${m.sub}</p>` : "")}
            ${m.id === "srs" ? `<div class="tdh-nb-mode-sub">${srsDirs}</div>` : ""}
            ${m.id === "reflex" ? `
              <div class="tdh-nb-mode-sub">
                <button type="button" class="tdh-nb-chip${nb.study.reflexKind === "quiz" ? " is-active" : ""}" data-nb-reflex-kind="quiz">⚡ Đoán nhanh${prefs.bestQuizScore ? ` · ${prefs.bestQuizScore}đ` : ""}</button>
                <button type="button" class="tdh-nb-chip${nb.study.reflexKind === "match" ? " is-active" : ""}" data-nb-reflex-kind="match">🧩 Ghép cặp${prefs.bestMatchSec ? ` · ${prefs.bestMatchSec}s` : ""}</button>
              </div>` : ""}
          </div>
          <button type="button" class="${m.id === "deep" ? "tdh-cta" : "btn-pill primary"} tdh-nb-mode-btn" data-nb-start-mode="${m.id}">Bắt đầu →</button>
        </div>`).join("")}
    </div>`;
}

function nbPhaseBarHtml(phase) {
  const steps = ["1. Khám phá", "2. Nhận diện", "3. Phản xạ", "4. Đóng dấu"];
  return `<div class="tdh-nb-phases">${steps.map((lbl, i) => `<span class="${phase === i + 1 ? "is-active" : (phase > i + 1 ? "is-done" : "")}">${lbl}</span>`).join("")}</div>`;
}

function nbMiniTianziHtml(w) {
  const chars = Array.from(String(w.hanzi || "")).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const pys = splitVocabPinyinForChars(w.hanzi, w.pinyin);
  const hvs = getHanVietParts(w.hanzi);
  const idxObj = typeof getCharIndex === "function" ? getCharIndex() : null;
  if (!chars.length) return `<div class="tdh-nb-big-hz zh">${escapeHtml(w.hanzi)}</div>`;
  return `
    <div class="tdh-nb-tianzi-row">
      ${chars.map((ch, i) => {
        const rad = idxObj && idxObj.radicalByChar && idxObj.radicalByChar[ch];
        const sData = typeof getCharStrokeData === "function" ? getCharStrokeData(ch) : null;
        const svgId = `nbStk-${i}`;
        return `
          <div class="tdh-nb-tz-unit">
            <span class="tdh-nb-tz-py">${escapeHtml(pys[i] || "")}</span>
            <button type="button" class="tdh-nb-tz-box" data-inspect-char="${escapeHtml(ch)}" title="Bấm xem chi tiết chữ ${escapeHtml(ch)}">
              ${sData ? `<svg class="tdh-nb-stk-svg" id="${svgId}" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${sData.s.map((p) => `<path class="tdh-nb-stk-done" d="${p}"/>`).join("")}</g></svg>` : `<span class="zh">${escapeHtml(ch)}</span>`}
            </button>
            <span class="tdh-nb-tz-hv">${escapeHtml(hvs[i] || "—")}</span>
            ${rad ? `<span class="tdh-nb-tz-rad">Bộ ${escapeHtml(rad.r)} ${escapeHtml(rad.hv || "")}</span>` : ""}
            ${sData ? `<button type="button" class="tdh-nb-stk-btn" data-nb-play-stroke="${escapeHtml(ch)}" data-nb-svg="${svgId}">▶ Nét</button>` : ""}
          </div>`;
      }).join("")}
    </div>`;
}

function nbRenderDeepRun(s) {
  const shufCls = nb.study.justShuffled ? " is-shuffled-in" : "";
  if (s.phase === 1) {
    const w = s.words[s.idx];
    const hv = getHanVietLabel(w.hanzi);
    return `
      <div class="tdh-nb-run-head">
        <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
        ${nbPhaseBarHtml(1)}
        <div class="tdh-nb-run-right">
          ${s.words.length - s.idx >= 2 ? `<button type="button" class="btn-pill tdh-nb-shuf-mini" data-nb-deep-shuffle title="Trộn từ còn lại">🔀 Trộn</button>` : ""}
          <span class="tdh-nb-run-cnt">${s.idx + 1}/${s.words.length}</span>
        </div>
      </div>
      ${nbProgressBarHtml(s.idx + 1, s.words.length)}
      <div class="tdh-nb-stage-card tdh-nb-stage-narrow${shufCls}">
        <div class="tdh-nb-stage-top tdh-nb-stage-top-end">
          <div class="toolbar-row">
            <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="1.0" title="Nghe">🔊</button>
            <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="0.65" title="Nghe chậm">🐢</button>
          </div>
        </div>
        ${nbMiniTianziHtml(w)}
        <div class="tdh-nb-stage-meaning">
          ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
          <div class="tdh-nb-stage-vi">${escapeHtml(w.vi || "")}</div>
        </div>
        ${w.example ? `<div class="tdh-nb-stage-ex"><span class="zh">${escapeHtml(w.example)}</span><button type="button" class="audio-btn" data-speak="${escapeHtml(w.example)}" aria-label="Nghe câu ví dụ">🔊</button>${w.exampleVi ? `<small>${escapeHtml(w.exampleVi)}</small>` : ""}</div>` : ""}
        <div class="tdh-nb-memo-row">
          <input type="text" id="nbNoteInput" class="text-input" data-nb-note-hz="${escapeHtml(w.hanzi)}" value="${escapeHtml(w.note || "")}" placeholder="💡 Ghi mẹo nhớ riêng..." aria-label="Mẹo nhớ riêng" />
        </div>
        <div class="tdh-nb-stage-acts">
          <button type="button" class="btn-pill" data-nb-deep-known>Đã thuộc</button>
          <button type="button" class="tdh-cta" data-nb-deep-p1-next>${s.idx + 1 < s.words.length ? "Tiếp →" : "Kiểm tra →"}</button>
        </div>
      </div>`;
  }

  if (s.phase === 2) {
    const q = s.p2Qs[s.idx];
    const w = q.w;
    const promptHtml = q.kind === "audio"
      ? `<div class="tdh-nb-audio-prompt"><button type="button" class="tdh-cta tdh-nb-big-audio" data-speak="${escapeHtml(w.hanzi)}">🔊 Nghe</button><button type="button" class="btn-pill" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="0.65">🐢 Chậm</button></div>`
      : `<div class="tdh-nb-big-hz zh">${escapeHtml(w.hanzi)}</div>`;
    const optsHtml = q.opts.map((o, i) => {
      let cls = "tdh-nb-opt-btn";
      if (q.picked >= 0) {
        if (i === q.answer) cls += " is-ok";
        else if (i === q.picked) cls += " is-bad";
      }
      const label = q.field === "vi" ? escapeHtml(o.vi) : `<span class="zh tdh-nb-opt-hz">${escapeHtml(o.hanzi)}</span>`;
      return `<button type="button" class="${cls}" data-nb-deep-p2-opt="${i}" ${q.picked >= 0 ? "disabled" : ""}><kbd>${i + 1}</kbd><span>${label}</span></button>`;
    }).join("");
    return `
      <div class="tdh-nb-run-head">
        <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
        ${nbPhaseBarHtml(2)}
        <span class="tdh-nb-run-cnt">${s.combo >= 2 ? `🔥 x${s.combo} · ` : ""}${s.idx + 1}/${s.p2Qs.length}</span>
      </div>
      ${nbProgressBarHtml(s.idx + 1, s.p2Qs.length)}
      <div class="tdh-nb-stage-card tdh-nb-stage-narrow">
        ${promptHtml}
        <div class="tdh-nb-opts-grid">${optsHtml}</div>
        ${q.picked >= 0 ? `
          <div class="tdh-nb-fb ${q.picked === q.answer ? "is-ok" : "is-bad"}">
            <div>
              <strong>${q.picked === q.answer ? "Chính xác!" : "Chưa đúng · sẽ hỏi lại"}</strong>
              <p><span class="zh">${escapeHtml(w.hanzi)}</span> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}</p>
            </div>
            <button type="button" class="tdh-cta" data-nb-deep-p2-next>Tiếp →</button>
          </div>` : ""}
      </div>`;
  }

  if (s.phase === 3) {
    const q = s.p3Qs[s.idx];
    const w = q.w;
    const hv = getHanVietLabel(w.hanzi);
    const pyFirst = String(w.pinyin || "").split(/\s+/)[0] || "";
    const hintText = s.p3Hint >= 2 ? `${hv ? hv + " · " : ""}${pyFirst.slice(0, 2)}...` : (s.p3Hint === 1 ? (hv || pyFirst.slice(0, 2) + "...") : "");
    const tilesHtml = nb.study.inputKind === "tiles" ? `
      <div class="tdh-nb-tiles-ans">${s.p3Picked.length ? s.p3Picked.map((t, k) => `<button type="button" class="tdh-nb-tile is-picked zh" data-nb-p3-unpick="${k}">${escapeHtml(t.ch)}</button>`).join("") : `<span class="tdh-nb-quick-hint">Chạm ghép chữ</span>`}</div>
      <div class="tdh-nb-tiles-pool">${q.tiles.map((ch, k) => `<button type="button" class="tdh-nb-tile zh" data-nb-p3-pick="${k}" ${s.p3Picked.some((p) => p.i === k) ? "disabled" : ""}>${escapeHtml(ch)}</button>`).join("")}</div>` : `
      <input type="text" id="nbRecallInput" class="text-input tdh-nb-recall-inp" data-pinyin-ime="true" value="${escapeHtml(s.p3Input || "")}" placeholder="Gõ Pinyin hoặc chữ Hán..." autocomplete="off" ${s.p3Feedback ? "disabled" : ""} />`;

    return `
      <div class="tdh-nb-run-head">
        <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
        ${nbPhaseBarHtml(3)}
        <span class="tdh-nb-run-cnt">${s.idx + 1}/${s.p3Qs.length}</span>
      </div>
      ${nbProgressBarHtml(s.idx + 1, s.p3Qs.length)}
      <div class="tdh-nb-stage-card tdh-nb-stage-narrow">
        <div class="tdh-nb-stage-top tdh-nb-stage-top-end">
          <div class="tdh-nb-seg tdh-nb-seg-sm">
            <button type="button" class="tdh-nb-seg-btn${nb.study.inputKind === "type" ? " is-active" : ""}" data-nb-input-kind="type">⌨ Gõ</button>
            <button type="button" class="tdh-nb-seg-btn${nb.study.inputKind === "tiles" ? " is-active" : ""}" data-nb-input-kind="tiles">🧩 Ghép</button>
          </div>
        </div>
        <div class="tdh-nb-recall-prompt">
          <div class="tdh-nb-stage-vi">${escapeHtml(w.vi)}</div>
          ${w.exampleVi ? `<p class="tdh-nb-quick-hint">${escapeHtml(w.exampleVi)}</p>` : ""}
          ${hintText ? `<div class="tdh-nb-hint-pill">${escapeHtml(hintText)}</div>` : ""}
        </div>
        ${tilesHtml}
        <div class="tdh-nb-recall-acts">
          ${!s.p3Feedback ? `
            <button type="button" class="btn-pill" data-nb-p3-hint>💡 Gợi ý</button>
            <button type="button" class="btn-pill" data-nb-p3-mic="${escapeHtml(w.hanzi)}" ${isSpeechRecognitionSupported() ? "" : "disabled title=\"Trình duyệt chưa hỗ trợ nhận giọng\""}>🎤 Nói</button>
            <button type="button" class="tdh-cta" data-nb-p3-check>Kiểm tra</button>` : ""}
          <span id="nbMicResult" class="tdh-say-res" aria-live="polite"></span>
        </div>
        ${s.p3Feedback ? `
          <div class="tdh-nb-fb ${s.p3Feedback.ok ? "is-ok" : "is-bad"}">
            <div>
              <strong>${s.p3Feedback.ok ? "Chuẩn xác!" : "Chưa khớp · sẽ hỏi lại"}</strong>
              <p><span class="zh">${escapeHtml(w.hanzi)}</span> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}</p>
            </div>
            <button type="button" class="tdh-cta" data-nb-p3-next>Tiếp →</button>
          </div>` : ""}
      </div>`;
  }

  return nbRenderDeepDone(s);
}

function nbAdvanceDeepP1(markKnown) {
  const s = nb.study.session;
  const w = s.words[s.idx];
  if (markKnown && w) {
    s.knownSkip[w.hanzi] = true;
  }
  s.idx += 1;
  if (s.idx < s.words.length) {
    renderNotebook();
    speak(s.words[s.idx].hanzi);
    return;
  }
  // Chuyển sang Pha 2 với các từ chưa "thuộc sẵn"
  const active = s.words.filter((x) => !s.knownSkip[x.hanzi]);
  if (!active.length) { nbFinishDeep(); return; }
  const qKinds = "speechSynthesis" in window ? ["zh2vi", "audio"] : ["zh2vi"];
  s.phase = 2;
  s.idx = 0;
  s.p2Qs = shuffleArr(active).map((x, i) => nbBuildQuizQ(x, s.pool, qKinds[i % qKinds.length], false));
  renderNotebook();
  if (s.p2Qs[0] && s.p2Qs[0].kind === "audio") speak(s.p2Qs[0].w.hanzi);
}

function nbPickDeepP2(i) {
  const s = nb.study.session;
  const q = s.p2Qs[s.idx];
  if (!q || q.picked >= 0) return;
  q.picked = i;
  const ok = i === q.answer;
  if (ok) {
    s.combo += 1;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    playSfx("ok");
  } else {
    s.combo = 0;
    s.mistakes[q.w.hanzi] = true;
    playSfx("bad");
    if (!q.retry) {
      s.p2Qs.push(nbBuildQuizQ(q.w, s.pool, q.kind === "audio" ? "zh2vi" : "audio", true));
    }
  }
  speak(q.w.hanzi);
  renderNotebook();
}

function nbNextDeepP2() {
  const s = nb.study.session;
  s.idx += 1;
  if (s.idx < s.p2Qs.length) {
    renderNotebook();
    if (s.p2Qs[s.idx].kind === "audio") speak(s.p2Qs[s.idx].w.hanzi);
    return;
  }
  const active = s.words.filter((x) => !s.knownSkip[x.hanzi]);
  s.phase = 3;
  s.idx = 0;
  s.p3Input = "";
  s.p3Feedback = null;
  s.p3Hint = 0;
  s.p3Picked = [];
  s.p3Qs = shuffleArr(active).map((x) => ({ w: x, tiles: nbBuildCharTiles(x.hanzi, s.pool), retry: false }));
  renderNotebook();
  const inp = document.getElementById("nbRecallInput");
  if (inp) inp.focus();
}

function nbCheckDeepP3() {
  const s = nb.study.session;
  const q = s.p3Qs[s.idx];
  if (!q || s.p3Feedback) return;
  const inpEl = document.getElementById("nbRecallInput");
  if (inpEl) s.p3Input = inpEl.value;
  const userAns = nb.study.inputKind === "tiles" ? s.p3Picked.map((p) => p.ch).join("") : s.p3Input;
  const ok = nbCheckWordInput(userAns, q.w);
  if (s.p3Hint > 0) s.hinted[q.w.hanzi] = true;
  if (ok) {
    s.combo += 1;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    playSfx("ok");
  } else {
    s.combo = 0;
    s.mistakes[q.w.hanzi] = true;
    playSfx("bad");
    if (!q.retry) s.p3Qs.push({ w: q.w, tiles: nbBuildCharTiles(q.w.hanzi, s.pool), retry: true });
  }
  s.p3Feedback = { ok };
  speak(q.w.hanzi);
  renderNotebook();
}

function nbNextDeepP3() {
  const s = nb.study.session;
  s.idx += 1;
  s.p3Input = "";
  s.p3Feedback = null;
  s.p3Hint = 0;
  s.p3Picked = [];
  if (s.idx < s.p3Qs.length) {
    renderNotebook();
    const inp = document.getElementById("nbRecallInput");
    if (inp) inp.focus();
    return;
  }
  nbFinishDeep();
}

function nbFinishDeep() {
  const s = nb.study.session;
  s.phase = 4;
  s.srsResults = [];
  s.words.forEach((w) => {
    let outcome = "good";
    if (s.knownSkip[w.hanzi]) outcome = "easy";
    else if (s.mistakes[w.hanzi]) outcome = "again";
    else if (!s.hinted[w.hanzi]) outcome = "good";
    const res = recordVocabSrs(srsUserKey(w.hanzi), outcome, { skipSave: true });
    s.srsResults.push({ w, outcome, days: res ? res.days : 1 });
  });
  saveState();
  s.xpGain = nbGrantXp(NB_XP_DEEP, s.words.length);
  updateHeaderStats();
  if (state.view === "home" && typeof renderHomeView === "function") renderHomeView();
  playSfx("ok");
  renderNotebook();
}

function nbRenderDeepDone(s) {
  const okCount = s.srsResults.filter((r) => r.outcome !== "again").length;
  return `
    <div class="tdh-nb-done">
      <div class="tdh-nb-done-seal zh" aria-hidden="true">${okCount === s.words.length ? "熟" : "记"}</div>
      <h3>Hoàn thành cụm ${s.words.length} từ!</h3>
      <p>Nhớ chắc <b>${okCount}/${s.words.length}</b> · Combo cao nhất <b>${s.bestCombo}</b>${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
      <div class="tdh-nb-done-list">
        ${s.srsResults.map((r) => `
          <div class="tdh-nb-done-row is-${r.outcome}">
            <span class="zh"><b>${escapeHtml(r.w.hanzi)}</b></span>
            <span>${escapeHtml(r.w.vi)}</span>
            <small>${r.outcome === "again" ? "Ôn lại ngày mai" : `Hẹn ôn sau ${r.days} ngày`}</small>
          </div>`).join("")}
      </div>
      <div class="tdh-nb-done-acts">
        <button type="button" class="tdh-cta" data-nb-start-mode="deep">Học tiếp cụm kế tiếp →</button>
        <button type="button" class="btn-pill primary" data-nb-start-mode="reflex">⚡ Luyện phản xạ ngay</button>
        <button type="button" class="btn-pill" data-nb-study-hub>Chọn chế độ khác</button>
      </div>
    </div>`;
}

function nbRenderSrsRun(s) {
  if (s.idx >= s.cards.length) {
    return `
      <div class="tdh-nb-done">
        <div class="tdh-nb-done-seal zh" aria-hidden="true">温</div>
        <h3>Đã ôn xong ${s.rated} thẻ</h3>
        <p>Quên <b>${s.tally.again}</b> · Nhớ <b>${s.tally.good}</b> · Dễ <b>${s.tally.easy}</b>${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
        <div class="tdh-nb-done-acts">
          <button type="button" class="tdh-cta" data-nb-start-mode="srs">Ôn tiếp →</button>
          <button type="button" class="btn-pill" data-nb-study-hub>Về danh sách</button>
        </div>
      </div>`;
  }
  const card = s.cards[s.idx];
  const w = card.w;
  const dir = nb.study.srsDir;
  const curEntry = normalizeSrsEntry((state.vocabSrs || {})[srsUserKey(w.hanzi)]);
  const today = getLocalDateKey();
  const nextGood = computeSrsNext(curEntry, "good", today);
  const nextEasy = computeSrsNext(curEntry, "easy", today);
  const hv = getHanVietLabel(w.hanzi);
  const canShuffle = s.cards.length - s.idx >= 2;
  const shufCls = nb.study.justShuffled ? " is-shuffled-in" : "";

  const liveDirs = [["zh2vi", "Chữ→Nghĩa"], ["vi2zh", "Nghĩa→Chữ"], ["audio", "🎧"]].map(([v, lbl]) =>
    `<button type="button" class="tdh-nb-seg-btn${dir === v ? " is-active" : ""}" data-nb-srs-dir-live="${v}">${lbl}</button>`
  ).join("");

  let frontHtml = "";
  if (dir === "vi2zh") frontHtml = `<div class="tdh-nb-srs-front-vi">${escapeHtml(w.vi)}</div>`;
  else if (dir === "audio") frontHtml = `<div class="tdh-nb-audio-prompt"><button type="button" class="tdh-nb-round-audio" data-speak="${escapeHtml(w.hanzi)}" data-no-flip="1" aria-label="Nghe">🔊</button><button type="button" class="btn-pill" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="0.65" data-no-flip="1">🐢</button></div>`;
  else frontHtml = `<button type="button" class="audio-btn tdh-nb-card-audio" data-speak="${escapeHtml(w.hanzi)}" data-no-flip="1" aria-label="Nghe" title="Nghe (R)">🔊</button><div class="tdh-nb-srs-front-hz zh">${escapeHtml(w.hanzi)}</div>`;

  return `
    <div class="tdh-nb-run-head tdh-nb-srs-head">
      <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
      <div class="tdh-nb-seg tdh-nb-dir-seg" role="group" aria-label="Chiều ôn">${liveDirs}</div>
      <div class="tdh-nb-run-right">
        <span class="tdh-nb-run-cnt">${s.idx + 1} / ${s.cards.length}</span>
        <button type="button" class="btn-pill tdh-nb-shuf-mini${s.shuffled ? " is-on" : ""}" data-nb-srs-shuffle title="Trộn thẻ còn lại (S)" ${canShuffle ? "" : "disabled"}>🔀 Trộn</button>
        <button type="button" class="btn-pill tdh-nb-ico-btn" data-nb-srs-prev title="Thẻ trước (←)" aria-label="Thẻ trước" ${s.idx > 0 ? "" : "disabled"}>‹</button>
      </div>
    </div>
    ${nbProgressBarHtml(s.idx + 1, s.cards.length)}
    <div class="tdh-nb-srs-wrap">
      <div class="tdh-nb-srs-card${s.flipped ? " is-flipped" : ""}${shufCls}" data-nb-srs-flip="1">
        ${!s.flipped ? frontHtml : `
          <div class="tdh-nb-srs-back">
            ${nbMiniTianziHtml(w)}
            ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}
            <div class="tdh-nb-stage-vi">${escapeHtml(w.vi)}</div>
            ${w.example ? `<div class="tdh-nb-stage-ex"><span class="zh">${escapeHtml(w.example)}</span><button type="button" class="audio-btn" data-speak="${escapeHtml(w.example)}" data-no-flip="1" aria-label="Nghe câu ví dụ">🔊</button>${w.exampleVi ? `<small>${escapeHtml(w.exampleVi)}</small>` : ""}</div>` : ""}
            ${w.note ? `<div class="tdh-nb-note">💡 ${escapeHtml(w.note)}</div>` : ""}
            <div class="tdh-nb-back-acts">
              <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" data-no-flip="1" title="Nghe (R)">🔊</button>
              <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="0.65" data-no-flip="1" title="Nghe chậm">🐢</button>
              ${isSpeechRecognitionSupported() ? `<button type="button" class="btn-pill" data-nb-p3-mic="${escapeHtml(w.hanzi)}" data-no-flip="1" title="Nói thử">🎤</button>` : ""}
            </div>
            <span id="nbMicResult" class="tdh-say-res" aria-live="polite"></span>
          </div>`}
      </div>
    </div>
    <div class="tdh-nb-srs-rate">
      ${!s.flipped ? `<button type="button" class="tdh-cta tdh-nb-flip-btn" data-nb-srs-flip="1">Lật thẻ</button>` : (card.outcome
        ? `<button type="button" class="tdh-cta" data-nb-srs-next>Tiếp →</button>`
        : `
          <button type="button" class="btn-pill tdh-nb-rate-again" data-nb-srs-rate="again"><kbd>1</kbd><b>Quên</b><span>Lặp lại</span></button>
          <button type="button" class="btn-pill tdh-nb-rate-good" data-nb-srs-rate="good"><kbd>2</kbd><b>Nhớ</b><span>${nextGood.days} ngày</span></button>
          <button type="button" class="btn-pill tdh-nb-rate-easy" data-nb-srs-rate="easy"><kbd>3</kbd><b>Dễ</b><span>${nextEasy.days} ngày</span></button>`)}
    </div>`;
}

function nbRenderReflexRun(s) {
  if (s.kind === "match") {
    if (s.round >= s.rounds.length) {
      return `
        <div class="tdh-nb-done">
          <div class="tdh-nb-done-seal zh" aria-hidden="true">快</div>
          <h3>Hoàn thành Ghép cặp Siêu tốc!</h3>
          <p>Thời gian: <b>${s.elapsedSec} giây</b>${s.isRecord ? " 🏆 Kỷ lục mới!" : ""} · Nhầm: <b>${s.errors}</b> lần${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
          <div class="tdh-nb-done-acts">
            <button type="button" class="tdh-cta" data-nb-start-mode="reflex">Chơi lại →</button>
            <button type="button" class="btn-pill" data-nb-study-hub>Về phòng học</button>
          </div>
        </div>`;
    }
    const leftHtml = s.left.map((w) => {
      const done = s.mL.has(w.hanzi);
      const sel = s.sel && s.sel.side === "L" && s.sel.hz === w.hanzi;
      const bad = s.bad && s.bad.l === w.hanzi;
      return `<button type="button" class="tdh-nb-match-tile zh${done ? " is-done" : ""}${sel ? " is-sel" : ""}${bad ? " is-bad" : ""}" data-nb-match="L" data-hz="${escapeHtml(w.hanzi)}" ${done ? "disabled" : ""}>${escapeHtml(w.hanzi)}</button>`;
    }).join("");
    const rightHtml = s.right.map((w) => {
      const done = s.mR.has(w.hanzi);
      const sel = s.sel && s.sel.side === "R" && s.sel.hz === w.hanzi;
      const bad = s.bad && s.bad.r === w.hanzi;
      return `<button type="button" class="tdh-nb-match-tile${done ? " is-done" : ""}${sel ? " is-sel" : ""}${bad ? " is-bad" : ""}" data-nb-match="R" data-hz="${escapeHtml(w.hanzi)}" ${done ? "disabled" : ""}>${escapeHtml(w.vi)}</button>`;
    }).join("");
    return `
      <div class="tdh-nb-run-head">
        <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
        <span class="tdh-nb-run-cnt">Vòng ${s.round + 1}/${s.rounds.length}</span>
        <div class="tdh-nb-run-right">
          <button type="button" class="btn-pill tdh-nb-shuf-mini" data-nb-match-shuffle title="Trộn vị trí">🔀 Trộn</button>
          <span class="tdh-nb-clock" id="nbMatchClock">0:00</span>
        </div>
      </div>
      ${nbProgressBarHtml(s.round + 1, s.rounds.length)}
      <div class="tdh-nb-match-grid${nb.study.justShuffled ? " is-shuffled-in" : ""}">
        <div class="tdh-nb-match-col">${leftHtml}</div>
        <div class="tdh-nb-match-col">${rightHtml}</div>
      </div>`;
  }

  if (s.idx >= s.qs.length) {
    return `
      <div class="tdh-nb-done">
        <div class="tdh-nb-done-seal zh" aria-hidden="true">速</div>
        <h3>Hoàn thành!</h3>
        <p>Điểm <b>${s.score}</b>${s.isRecord ? " 🏆" : ""} · Đúng <b>${s.right}</b> · Sai <b>${s.wrong}</b> · Combo <b>x${s.bestCombo}</b>${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
        <div class="tdh-nb-done-acts">
          <button type="button" class="tdh-cta" data-nb-start-mode="reflex">Chơi lại →</button>
          <button type="button" class="btn-pill" data-nb-study-hub>Về danh sách</button>
        </div>
      </div>`;
  }
  const q = s.qs[s.idx];
  const w = q.w;
  const prompt = q.kind === "audio"
    ? `<div class="tdh-nb-audio-prompt"><button type="button" class="tdh-cta tdh-nb-big-audio" data-speak="${escapeHtml(w.hanzi)}">🔊 Nghe</button></div>`
    : q.kind === "vi2zh"
      ? `<div class="tdh-nb-stage-vi">${escapeHtml(w.vi)}</div>`
      : `<div class="tdh-nb-big-hz zh">${escapeHtml(w.hanzi)}</div>`;
  return `
    <div class="tdh-nb-run-head">
      <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
      <span class="tdh-nb-run-cnt">${s.combo >= 2 ? `🔥 x${s.combo} · ` : ""}${s.score}đ</span>
      <span class="tdh-nb-run-cnt">${s.idx + 1}/${s.qs.length}</span>
    </div>
    ${nbProgressBarHtml(s.idx + 1, s.qs.length)}
    <div class="tdh-nb-stage-card tdh-nb-stage-narrow">
      ${prompt}
      <div class="tdh-nb-opts-grid">
        ${q.opts.map((o, i) => {
          let cls = "tdh-nb-opt-btn";
          if (q.picked >= 0) {
            if (i === q.answer) cls += " is-ok";
            else if (i === q.picked) cls += " is-bad";
          }
          const lbl = q.field === "vi" ? escapeHtml(o.vi) : `<span class="zh tdh-nb-opt-hz">${escapeHtml(o.hanzi)}</span>`;
          return `<button type="button" class="${cls}" data-nb-reflex-opt="${i}" ${q.picked >= 0 ? "disabled" : ""}><kbd>${i + 1}</kbd><span>${lbl}</span></button>`;
        }).join("")}
      </div>
      ${q.picked >= 0 ? `
        <div class="tdh-nb-fb ${q.picked === q.answer ? "is-ok" : "is-bad"}">
          <div><strong>${q.picked === q.answer ? "Chính xác!" : "Chưa đúng!"}</strong><p><span class="zh">${escapeHtml(w.hanzi)}</span> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}</p></div>
          <button type="button" class="tdh-cta" data-nb-reflex-next>Tiếp →</button>
        </div>` : ""}
    </div>`;
}

function nbRenderDictRun(s) {
  if (s.idx >= s.qs.length) {
    return `
      <div class="tdh-nb-done">
        <div class="tdh-nb-done-seal zh" aria-hidden="true">听</div>
        <h3>Hoàn thành Nghe &amp; Chính tả!</h3>
        <p>Đúng <b>${s.right}/${s.qs.length}</b> · Sai <b>${s.wrong}</b>${s.xpGain ? ` · <b>+${s.xpGain} XP</b>` : ""}</p>
        <div class="tdh-nb-done-acts">
          <button type="button" class="tdh-cta" data-nb-start-mode="dict">Nghe lượt mới →</button>
          <button type="button" class="btn-pill" data-nb-study-hub>Về phòng học</button>
        </div>
      </div>`;
  }
  const q = s.qs[s.idx];
  const w = q.w;
  const canShuffle = s.qs.length - (q.feedback ? s.idx + 1 : s.idx) >= 2;
  return `
    <div class="tdh-nb-run-head">
      <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
      <div class="tdh-nb-seg tdh-nb-seg-sm">
        <button type="button" class="tdh-nb-seg-btn${nb.study.inputKind === "type" ? " is-active" : ""}" data-nb-input-kind="type">⌨ Gõ</button>
        <button type="button" class="tdh-nb-seg-btn${nb.study.inputKind === "tiles" ? " is-active" : ""}" data-nb-input-kind="tiles">🧩 Ghép</button>
      </div>
      <div class="tdh-nb-run-right">
        ${canShuffle ? `<button type="button" class="btn-pill tdh-nb-shuf-mini" data-nb-dict-shuffle title="Trộn câu còn lại">🔀 Trộn</button>` : ""}
        <span class="tdh-nb-run-cnt">${s.idx + 1}/${s.qs.length}</span>
      </div>
    </div>
    ${nbProgressBarHtml(s.idx + 1, s.qs.length)}
    <div class="tdh-nb-stage-card tdh-nb-stage-narrow${nb.study.justShuffled ? " is-shuffled-in" : ""}">
      <div class="tdh-nb-audio-prompt">
        <button type="button" class="tdh-cta tdh-nb-big-audio" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="1.0">🔊 Nghe</button>
        <button type="button" class="btn-pill" data-speak="${escapeHtml(w.hanzi)}" data-speak-rate="0.65">🐢 Chậm</button>
      </div>
      ${nb.study.inputKind === "tiles" ? `
        <div class="tdh-nb-tiles-ans">${q.picked.length ? q.picked.map((t, k) => `<button type="button" class="tdh-nb-tile is-picked zh" data-nb-dict-unpick="${k}">${escapeHtml(t.ch)}</button>`).join("") : `<span class="tdh-nb-quick-hint">Chạm ghép chữ</span>`}</div>
        <div class="tdh-nb-tiles-pool">${q.tiles.map((ch, k) => `<button type="button" class="tdh-nb-tile zh" data-nb-dict-pick="${k}" ${q.picked.some((p) => p.i === k) ? "disabled" : ""}>${escapeHtml(ch)}</button>`).join("")}</div>` : `
        <input type="text" id="nbDictInput" class="text-input tdh-nb-recall-inp" data-pinyin-ime="true" value="${escapeHtml(q.input || "")}" placeholder="Gõ chữ Hán hoặc Pinyin..." autocomplete="off" ${q.feedback ? "disabled" : ""} />`}
      ${!q.feedback ? `<div class="tdh-nb-recall-acts"><button type="button" class="tdh-cta" data-nb-dict-check>Kiểm tra</button></div>` : `
        <div class="tdh-nb-fb ${q.feedback.ok ? "is-ok" : "is-bad"}">
          <div>
            <strong>${q.feedback.ok ? "Nghe chuẩn lắm!" : "Chưa chính xác!"}</strong>
            <div class="tdh-nb-dict-diff">${q.feedback.diffHtml}</div>
            <p><span class="zh">${escapeHtml(w.hanzi)}</span> (${escapeHtml(w.pinyin)}) — ${escapeHtml(w.vi)}</p>
          </div>
          <button type="button" class="tdh-cta" data-nb-dict-next>Tiếp →</button>
        </div>`}
    </div>`;
}

function nbRenderWriteRun(s) {
  const w = s.words[s.idx];
  const chars = Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const ws = nb.study.write;
  const ch = chars[ws.charIdx] || chars[0] || "";
  const sData = ch && typeof getCharStrokeData === "function" ? getCharStrokeData(ch) : null;
  const hv = getHanVietParts(ch)[0] || "";

  let svgInner = "";
  if (sData) {
    if (ws.ghost) sData.s.forEach((p, i) => { if (i >= ws.done) svgInner += `<path class="tdh-wg-ghost" d="${p}"/>`; });
    sData.s.slice(0, ws.done).forEach((p) => { svgInner += `<path class="tdh-wg-done" d="${p}"/>`; });
    if (!ws.finished && (ws.hint || ws.curMisses >= 2) && sData.s[ws.done]) {
      svgInner += `<path class="tdh-wg-hint" d="${sData.s[ws.done]}"/>`;
      const m = sData.m && sData.m[ws.done];
      if (m && m.length > 1) {
        svgInner += `<path class="tdh-wg-hint-line" d="${medianPathD(m)}"/>`;
        svgInner += `<circle class="tdh-wg-hint-dot" cx="${m[0][0]}" cy="${m[0][1]}" r="30"/>`;
      }
    }
  }

  const canShuffle = s.words.length - s.idx >= 2;
  const writeMsg = ws.msg || (!sData ? "Viết tự do" : "");
  return `
    <div class="tdh-nb-run-head">
      <button type="button" class="btn-pill" data-nb-study-hub>← Thoát</button>
      <span class="tdh-nb-run-cnt">${sData ? `${ws.done}/${sData.s.length} nét` : "Viết tự do"}</span>
      <div class="tdh-nb-run-right">
        ${canShuffle ? `<button type="button" class="btn-pill tdh-nb-shuf-mini" data-nb-write-shuffle title="Trộn từ còn lại">🔀 Trộn</button>` : ""}
        <span class="tdh-nb-run-cnt">${s.idx + 1}/${s.words.length}</span>
      </div>
    </div>
    ${nbProgressBarHtml(s.idx + 1, s.words.length)}
    <div class="tdh-nb-write-wrap${nb.study.justShuffled ? " is-shuffled-in" : ""}">
      <div class="tdh-nb-write-info">
        <div class="tdh-nb-write-word zh">${escapeHtml(w.hanzi)}</div>
        <div class="vocab-py">${escapeHtml(w.pinyin || "")} ${hv ? `<span class="hanviet-badge">${escapeHtml(hv)}</span>` : ""}</div>
        <div class="tdh-nb-stage-vi">${escapeHtml(w.vi || "")}</div>
        ${chars.length > 1 ? `<div class="tdh-nb-char-tabs">${chars.map((c, i) => `<button type="button" class="tdh-nb-char-tab zh${i === ws.charIdx ? " is-active" : ""}" data-nb-write-char="${i}">${escapeHtml(c)}</button>`).join("")}</div>` : ""}
        ${writeMsg ? `<p class="tdh-nb-write-msg${ws.tone ? " is-" + ws.tone : ""}">${escapeHtml(writeMsg)}</p>` : ""}
        <div class="tdh-nb-write-acts">
          <button type="button" class="btn-pill" data-nb-write-clear>↺ Viết lại</button>
          ${sData ? `<button type="button" class="btn-pill" data-nb-write-ghost>${ws.ghost ? "Ẩn mẫu" : "Hiện mẫu"}</button>` : ""}
          ${sData ? `<button type="button" class="btn-pill" data-nb-write-hint>💡 Gợi ý</button>` : ""}
          <button type="button" class="audio-btn" data-speak="${escapeHtml(w.hanzi)}" aria-label="Nghe">🔊</button>
        </div>
        <div class="tdh-nb-write-nav">
          <button type="button" class="btn-pill" data-nb-write-nav="-1" ${s.idx === 0 && ws.charIdx === 0 ? "disabled" : ""}>‹ Trước</button>
          <button type="button" class="tdh-cta" data-nb-write-nav="1">${s.idx + 1 >= s.words.length && ws.charIdx + 1 >= chars.length ? "Xong ✓" : "Tiếp →"}</button>
        </div>
      </div>
      <div class="tdh-nb-pad-box">
        <div class="tdh-nb-pad-grid">
          <svg class="tdh-nb-pad-svg" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1, -1) translate(0, -900)">${svgInner}</g></svg>
          <canvas id="nbWriteCanvas" width="320" height="320"></canvas>
        </div>
      </div>
    </div>`;
}

function nbDrawWriteCanvas() {
  const cv = document.getElementById("nbWriteCanvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const dark = document.documentElement.dataset.theme === "dark";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = dark ? "#f5eadb" : "#2b2b2b";
  ctx.lineWidth = 10;
  const ws = nb.study.write;
  const drawPath = (pts) => {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  };
  (ws.strokes || []).forEach(drawPath);
  if (ws.curStroke && ws.curStroke.length > 1) drawPath(ws.curStroke);
}

function nbCanvasPt(ev, cv) {
  const r = cv.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / (r.width || 1)) * cv.width,
    y: ((ev.clientY - r.top) / (r.height || 1)) * cv.height,
  };
}

function nbRenderStudyTab() {
  if (nb.study.screen === "run" && nb.study.session) {
    const s = nb.study.session;
    if (s.mode === "deep") return nbRenderDeepRun(s);
    if (s.mode === "srs") return nbRenderSrsRun(s);
    if (s.mode === "reflex") return nbRenderReflexRun(s);
    if (s.mode === "dict") return nbRenderDictRun(s);
    if (s.mode === "write") return nbRenderWriteRun(s);
  }
  return nbRenderHub();
}

/* ==========================================================================
   PHẦN E: Điều phối render, đóng/mở modal, click & listeners (initNotebook)
   ========================================================================== */
function nbIsOpen() {
  const m = document.getElementById("notebookModal");
  return !!(m && !m.classList.contains("hidden"));
}

function renderNotebook() {
  if (!nb) nb = nbDefaultState();
  const body = document.getElementById("notebookBody");
  if (!body) return;

  const allWords = getAllNotebookWords();
  const decks = nbGetDecks(allWords);
  const stats = nbComputeStats(allWords);
  const headStat = document.getElementById("nbHeadStat");
  if (headStat) {
    headStat.textContent = allWords.length
      ? `${decks.length > 1 ? `${decks.length} bài · ` : ""}${allWords.length} từ${stats.due ? ` · ${stats.due} cần ôn` : ""}`
      : "";
  }

  const tabsHtml = `
    <div class="tdh-nb-tabs" role="tablist" aria-label="Sổ tay">
      <button type="button" role="tab" class="tdh-nb-tab${nb.tab === "list" ? " is-active" : ""}" data-nb-tab="list" aria-selected="${nb.tab === "list"}">Kho từ <span>${allWords.length}</span></button>
      <button type="button" role="tab" class="tdh-nb-tab${nb.tab === "import" ? " is-active" : ""}" data-nb-tab="import" aria-selected="${nb.tab === "import"}">Nhập file</button>
      <button type="button" role="tab" class="tdh-nb-tab${nb.tab === "study" ? " is-active" : ""}" data-nb-tab="study" aria-selected="${nb.tab === "study"}">Luyện tập${stats.due ? ` <em class="tdh-nb-due-dot">${stats.due}</em>` : ""}</button>
    </div>
    <input type="file" id="nbFileInput" class="hidden" accept=".xlsx,.xlsm,.xls,.ods,.docx,.csv,.tsv,.txt,.md,.json" />`;

  let contentHtml = "";
  if (nb.tab === "import") contentHtml = nbRenderImportTab();
  else if (nb.tab === "study") contentHtml = nbRenderStudyTab();
  else contentHtml = nbRenderListTab();

  // Giữ focus trong ô tìm kiếm / gõ đáp án khi vẽ lại nếu cần
  const activeId = document.activeElement && document.activeElement.id;
  const selStart = activeId && typeof document.activeElement.selectionStart === "number" ? document.activeElement.selectionStart : -1;
  body.innerHTML = tabsHtml + `<div class="tdh-nb-panel">${contentHtml}</div>`;
  nb.study.justShuffled = false;
  if (activeId && (activeId === "nbSearchInput" || activeId === "nbPasteInput" || activeId === "nbDeckNameInput" || activeId === "nbNoteInput")) {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (selStart >= 0 && el.setSelectionRange) { try { el.setSelectionRange(selStart, selStart); } catch (e) {} }
    }
  }
  if (nb.tab === "study" && nb.study.screen === "run" && nb.study.session && nb.study.session.mode === "write") {
    nbDrawWriteCanvas();
  }
}

function nbRenderListOnly() {
  const listEl = document.getElementById("notebookList");
  if (!listEl || nb.tab !== "list") { renderNotebook(); return; }
  const allWords = getAllNotebookWords();
  const decks = nbGetDecks(allWords);
  const filtered = nbFilterWords(allWords);
  const cntEl = document.querySelector(".tdh-nb-count");
  if (cntEl) cntEl.textContent = `${filtered.length} từ`;
  listEl.innerHTML = nbRenderWordsAreaHtml(filtered, decks);
}

function nbOpenDeckInNotebook(deckName) {
  if (!nb) nb = nbDefaultState();
  nb.tab = "list";
  nb.deck = String(deckName || "").trim();
  nb.filter = "all";
  nb.query = "";
  nb.shuffled = false;
  nb.shuffleOrder = [];
  nb.limit = NB_PAGE_SIZE;
  nb.delDeckConfirm = "";
  nb.editIdx = -1;
  nb.editKind = "";
  const m = document.getElementById("notebookModal");
  if (m) m.classList.remove("hidden");
  renderNotebook();
}

function closeNotebookModal() {
  nbStopAudioLoop();
  nbStopTimer();
  nbStopMiniStrokeAnim();
  const m = document.getElementById("notebookModal");
  if (m) m.classList.add("hidden");
  if (nb) nb.exportMenu = false;
  if (typeof updateHeaderStats === "function") updateHeaderStats();
  if (state && state.view === "home" && typeof renderHomeView === "function") renderHomeView();
}

function nbSrsRateCard(outcome) {
  const s = nb.study.session;
  if (!s || s.mode !== "srs" || !s.flipped) return;
  const card = s.cards[s.idx];
  if (!card || card.outcome) return;
  card.outcome = outcome;
  if (!card.recorded) {
    card.recorded = true;
    recordVocabSrs(srsUserKey(card.w.hanzi), outcome);
    s.tally[outcome] = (s.tally[outcome] || 0) + 1;
    s.rated += 1;
  }
  if (outcome === "again" && !card.requeued) {
    card.requeued = true;
    s.cards.push({ w: card.w, recorded: true, requeued: true, outcome: "" });
  }
  s.idx += 1;
  s.flipped = false;
  if (s.idx >= s.cards.length) {
    s.xpGain = nbGrantXp(NB_XP_OTHER, s.rated);
    updateHeaderStats();
    playSfx("ok");
  } else if (nb.study.srsDir === "audio") {
    speak(s.cards[s.idx].w.hanzi);
  }
  renderNotebook();
}

function nbPickReflexOpt(i) {
  const s = nb.study.session;
  const q = s && s.qs && s.qs[s.idx];
  if (!q || q.picked >= 0) return;
  q.picked = i;
  const ok = i === q.answer;
  if (ok) {
    s.combo += 1;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    s.right += 1;
    s.score += 10 * Math.min(s.combo, 5);
    playSfx("ok");
  } else {
    s.combo = 0;
    s.wrong += 1;
    if (!s.missed[q.w.hanzi]) {
      s.missed[q.w.hanzi] = true;
      recordVocabSrs(srsUserKey(q.w.hanzi), "again");
    }
    playSfx("bad");
    if (!q.retry) {
      s.qs.push(nbBuildQuizQ(q.w, s.pool, q.kind === "audio" ? "zh2vi" : "audio", true));
    }
  }
  speak(q.w.hanzi);
  renderNotebook();
}

function nbTapMatchTile(side, hz) {
  const s = nb.study.session;
  if (!s || s.kind !== "match" || s.lock) return;
  if (side === "L" && s.mL.has(hz)) return;
  if (side === "R" && s.mR.has(hz)) return;
  if (!s.sel || s.sel.side === side) {
    s.sel = { side, hz };
    renderNotebook();
    return;
  }
  const lHz = side === "L" ? hz : s.sel.hz;
  const rHz = side === "R" ? hz : s.sel.hz;
  s.sel = null;
  if (lHz === rHz) {
    s.mL.add(lHz);
    s.mR.add(rHz);
    playSfx("ok");
    speak(lHz);
    const roundWords = s.rounds[s.round];
    if (s.mL.size >= roundWords.length) {
      s.round += 1;
      if (s.round >= s.rounds.length) {
        nbStopTimer();
        s.elapsedSec = Math.max(1, Math.round((Date.now() - s.t0) / 1000));
        const prefs = nbLoadPrefs();
        if (!prefs.bestMatchSec || s.elapsedSec < prefs.bestMatchSec) {
          prefs.bestMatchSec = s.elapsedSec;
          s.isRecord = true;
          nbSavePrefs(prefs);
        }
        s.xpGain = nbGrantXp(NB_XP_OTHER, s.words.length);
        updateHeaderStats();
      } else {
        const nextR = s.rounds[s.round];
        s.left = shuffleArr(nextR);
        s.right = shuffleArr(nextR);
        s.mL = new Set();
        s.mR = new Set();
      }
    }
    renderNotebook();
  } else {
    s.errors += 1;
    s.bad = { l: lHz, r: rHz };
    s.lock = true;
    if (!s.missed[lHz]) {
      s.missed[lHz] = true;
      recordVocabSrs(srsUserKey(lHz), "again");
    }
    playSfx("bad");
    renderNotebook();
    setTimeout(() => {
      if (!nb.study.session || nb.study.session.kind !== "match") return;
      nb.study.session.bad = null;
      nb.study.session.lock = false;
      renderNotebook();
    }, 450);
  }
}

function nbCheckDict() {
  const s = nb.study.session;
  const q = s && s.qs && s.qs[s.idx];
  if (!q || q.feedback) return;
  const inpEl = document.getElementById("nbDictInput");
  if (inpEl) q.input = inpEl.value;
  const ans = nb.study.inputKind === "tiles" ? q.picked.map((p) => p.ch).join("") : q.input;
  const ok = nbCheckWordInput(ans, q.w);
  if (ok) { s.right += 1; playSfx("ok"); recordVocabSrs(srsUserKey(q.w.hanzi), "good"); }
  else { s.wrong += 1; playSfx("bad"); recordVocabSrs(srsUserKey(q.w.hanzi), "again"); }
  q.feedback = {
    ok,
    diffHtml: typeof computeCharDiffHtml === "function" ? computeCharDiffHtml(ans || "—", q.w.hanzi) : escapeHtml(q.w.hanzi),
  };
  renderNotebook();
}

function nbFinishWriteStroke() {
  const s = nb.study.session;
  if (!s || s.mode !== "write") return;
  const ws = nb.study.write;
  const stroke = ws.curStroke;
  ws.drawing = false;
  ws.curStroke = [];
  if (!stroke || stroke.length < 2) return;

  const w = s.words[s.idx];
  const chars = Array.from(w.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const ch = chars[ws.charIdx] || chars[0];
  const sData = ch && typeof getCharStrokeData === "function" ? getCharStrokeData(ch) : null;
  const cv = document.getElementById("nbWriteCanvas");

  if (!sData || ws.finished) {
    ws.strokes.push(stroke);
    nbDrawWriteCanvas();
    return;
  }
  const med = sData.m && sData.m[ws.done];
  if (!med || typeof wgMatchStroke !== "function" || typeof wgToDataPts !== "function") {
    ws.strokes.push(stroke);
    nbDrawWriteCanvas();
    return;
  }
  const match = wgMatchStroke(wgToDataPts(stroke, cv), med);
  if (match.ok) {
    ws.done += 1;
    ws.curMisses = 0;
    ws.hint = false;
    playSfx("ok");
    if (ws.done >= sData.s.length) {
      ws.finished = true;
      const gr = typeof wgGradeOf === "function" ? wgGradeOf(ws.misses) : { g: "A", label: "Hoàn thành!" };
      ws.grade = gr.g;
      ws.msg = `Hạng ${gr.g} — ${gr.label}`;
      ws.tone = "ok";
      s.graded += 1;
      recordVocabSrs(srsUserKey(w.hanzi), ws.misses <= 2 ? "good" : "again");
      if (s.graded === NB_MIN_XP_ITEMS && !s.xpGain) s.xpGain = nbGrantXp(NB_XP_OTHER, s.graded);
      speak(ch);
    } else {
      ws.msg = `Đúng nét ${ws.done}/${sData.s.length}! Viết tiếp nét kế.`;
      ws.tone = "ok";
    }
  } else {
    ws.misses += 1;
    ws.curMisses += 1;
    playSfx("bad");
    ws.msg = ws.curMisses >= 2 ? "Lệch hướng nét rồi — nhìn gợi ý nét đỏ nhé!" : "Chưa đúng hướng hoặc vị trí nét này, thử lại nhé.";
    ws.tone = "bad";
  }
  renderNotebook();
}

// Click: cửa sổ Sổ tay & Phòng học từ vựng cá nhân.
// Gọi từ listener click trong initMain() (js/main.js); trả về true khi đã xử lý xong.
function handleNotebookClick(e) {
  if (!nb) nb = nbDefaultState();
  // Mở modal — luôn đặt về tab "list" + không lọc để tương thích 100% bot 027.
  if (e.target.closest("#btnOpenNotebook")) {
    closeMobileDrawer();
    nbStopAudioLoop();
    nbStopTimer();
    nb.tab = "list";
    nb.deck = "";
    nb.filter = "all";
    nb.query = "";
    nb.limit = NB_PAGE_SIZE;
    nb.addFormOpen = false;
    nb.shuffled = false;
    nb.shuffleOrder = [];
    nb.editIdx = -1;
    nb.exportMenu = false;
    nb.delDeckConfirm = "";
    nb.toast = null;
    renderNotebook();
    document.getElementById("notebookModal").classList.remove("hidden");
    return true;
  }
  if (e.target.id === "btnCloseNotebook" || e.target.id === "notebookModal") {
    closeNotebookModal();
    return true;
  }
  if (e.target.closest("[data-nb-empty-go]")) {
    closeNotebookModal();
    state.activeTab = "vocab";
    selectBook(state.bookId || "hsk1", state.lessonNum || 1, "lesson");
    return true;
  }
  if (e.target.id === "btnPrintNotebook") {
    printNotebookA4();
    return true;
  }

  // Không đóng popover xuất file nếu bấm ngoài menu
  if (nb.exportMenu && !e.target.closest(".tdh-nb-exp-wrap")) {
    nb.exportMenu = false;
    renderNotebook();
  }

  const srsUserBtn = e.target.closest("[data-srs-user]");
  if (srsUserBtn) {
    const hz = srsUserBtn.dataset.srsUser;
    setUserSrsEnrolled(hz, !isUserSrsEnrolled(hz));
    renderNotebook();
    if (state.view === "home" && typeof renderHomeView === "function") renderHomeView();
    return true;
  }
  const delNb = e.target.closest("[data-del-notebook]");
  if (delNb) {
    const kind = delNb.dataset.delNotebook;
    const idx = Number(delNb.dataset.idx);
    const delList = kind === "custom" ? state.customWords : state.savedWords;
    const delHz = delList[idx] && delList[idx].hanzi;
    if (kind === "custom") state.customWords.splice(idx, 1);
    else state.savedWords.splice(idx, 1);
    if (delHz && !state.customWords.some((w) => w && w.hanzi === delHz) && !state.savedWords.some((w) => w && w.hanzi === delHz)) {
      setUserSrsEnrolled(delHz, false);
    }
    nb.editIdx = -1;
    nb.editKind = "";
    saveState();
    updateHeaderStats();
    renderNotebook();
    if (state.activeTab === "study" || state.activeTab === "vocab") renderTabContent();
    return true;
  }

  // Tab chính
  const tabBtn = e.target.closest("[data-nb-tab]");
  if (tabBtn) {
    nbStopAudioLoop();
    nbStopTimer();
    nbStopMiniStrokeAnim();
    nb.tab = tabBtn.dataset.nbTab;
    if (nb.tab === "study") nb.study.screen = "hub";
    renderNotebook();
    return true;
  }

  // Các nút ở màn Kho từ
  if (e.target.closest("[data-nb-toggle-quick]")) { nb.quickOpen = !nb.quickOpen; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-toggle-add]")) {
    nb.addFormOpen = !nb.addFormOpen;
    if (!nb.addFormOpen) nb.pendingDeck = "";
    renderNotebook();
    if (nb.addFormOpen) { const inp = document.getElementById("cwHanzi"); if (inp) inp.focus(); }
    return true;
  }
  if (e.target.closest("[data-nb-toggle-new-deck]")) {
    nb.newDeckOpen = !nb.newDeckOpen;
    renderNotebook();
    if (nb.newDeckOpen) { const inp = document.getElementById("nbNewDeckInput"); if (inp) inp.focus(); }
    return true;
  }
  if (e.target.closest("[data-nb-shuffle-list]")) { nbShuffleList(); return true; }
  if (e.target.closest("[data-nb-unshuffle-list]")) { nbUnshuffleList(); return true; }
  if (e.target.closest("[data-nb-dismiss-toast]")) { nb.toast = null; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-toggle-export]")) { nb.exportMenu = !nb.exportMenu; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-audio-loop]")) { nbToggleAudioLoop(); return true; }
  if (e.target.closest("[data-nb-show-more]")) { nb.limit += NB_PAGE_SIZE; nbRenderListOnly(); return true; }
  if (e.target.closest("[data-nb-reset-filter]")) { nb.deck = ""; nb.filter = "all"; nb.query = ""; nb.limit = NB_PAGE_SIZE; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-load-starter]")) { nbLoadStarterPack(); return true; }
  if (e.target.closest("[data-nb-autofill-cw]")) {
    const hz = (document.getElementById("cwHanzi")?.value || "").trim();
    if (!hz) { nb.toast = { kind: "info", msg: "Hãy gõ chữ Hán trước khi bấm Tự điền." }; renderNotebook(); return true; }
    nbEnsureDictsReady(true).then(() => {
      const hit = nbLookupOfflineDict(hz);
      if (!hit) { nb.toast = { kind: "info", msg: `Chưa tìm thấy “${hz}” trong từ điển offline.` }; renderNotebook(); return; }
      const pyEl = document.getElementById("cwPinyin");
      const viEl = document.getElementById("cwMeaning");
      const exEl = document.getElementById("cwExample");
      if (pyEl && hit.pinyin) pyEl.value = hit.pinyin;
      if (viEl && hit.vi) viEl.value = hit.vi;
      if (exEl && hit.example) { nb.quickOpen = true; document.getElementById("nbQuickExtra")?.classList.remove("hidden"); exEl.value = hit.example; }
    });
    return true;
  }

  const expBtn = e.target.closest("[data-nb-export]");
  if (expBtn) { nbExportNotebook(expBtn.dataset.nbExport); return true; }

  const tplBtn = e.target.closest("[data-nb-dl-tpl]");
  if (tplBtn) { nbDownloadTemplate(tplBtn.dataset.nbDlTpl); return true; }

  const deckBtn = e.target.closest("[data-nb-deck]");
  if (deckBtn) { nb.deck = deckBtn.dataset.nbDeck; nb.limit = NB_PAGE_SIZE; nb.delDeckConfirm = ""; renderNotebook(); return true; }

  const filterBtn = e.target.closest("[data-nb-filter]");
  if (filterBtn) { nb.filter = filterBtn.dataset.nbFilter; nb.limit = NB_PAGE_SIZE; renderNotebook(); return true; }

  const editBtn = e.target.closest("[data-nb-edit]");
  if (editBtn) {
    nb.editIdx = Number(editBtn.dataset.nbEdit);
    nb.editKind = editBtn.dataset.nbEditKind || "custom";
    renderNotebook();
    return true;
  }
  if (e.target.closest("[data-nb-edit-cancel]")) { nb.editIdx = -1; nb.editKind = ""; renderNotebook(); return true; }

  const enrollDeck = e.target.closest("[data-nb-enroll-deck]");
  if (enrollDeck) {
    const dName = enrollDeck.dataset.nbEnrollDeck;
    const today = getLocalDateKey();
    const now = Date.now();
    if (!state.vocabSrs || typeof state.vocabSrs !== "object") state.vocabSrs = {};
    let n = 0;
    getAllNotebookWords().forEach((w) => {
      if ((String(w.source || "Tự thêm").trim() || "Tự thêm") !== dName) return;
      const k = srsUserKey(w.hanzi);
      const prev = normalizeSrsEntry(state.vocabSrs[k]);
      if (prev.b === 0) { state.vocabSrs[k] = { b: 1, d: today, r: prev.r, l: prev.l, t: Math.max(now, prev.t + 1) }; n += 1; }
    });
    saveState();
    nb.toast = { kind: "ok", msg: n ? `Đã bật lịch ôn SRS cho ${n} từ trong bộ “${dName}”.` : `Cả bộ “${dName}” đều đang trong lịch ôn.` };
    renderNotebook();
    return true;
  }
  const renDeck = e.target.closest("[data-nb-rename-deck]");
  if (renDeck) {
    const oldName = renDeck.dataset.nbRenameDeck;
    const nextName = window.prompt("Nhập tên mới cho bài / bộ từ:", oldName);
    if (nextName && nextName.trim() && nextName.trim() !== oldName) {
      const clean = nextName.trim().slice(0, 80);
      (state.customWords || []).forEach((w) => { if (w && (String(w.source || "Tự thêm").trim() || "Tự thêm") === oldName) w.source = clean; });
      (state.savedWords || []).forEach((w) => { if (w && (String(w.source || "Tự thêm").trim() || "Tự thêm") === oldName) w.source = clean; });
      nb.deck = clean;
      saveState();
      renderNotebook();
    }
    return true;
  }
  const delDeck = e.target.closest("[data-nb-delete-deck]");
  if (delDeck) { nb.delDeckConfirm = delDeck.dataset.nbDeleteDeck; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-delete-deck-no]")) { nb.delDeckConfirm = ""; renderNotebook(); return true; }
  const delDeckYes = e.target.closest("[data-nb-delete-deck-yes]");
  if (delDeckYes) {
    const dName = delDeckYes.dataset.nbDeleteDeckYes;
    const removedHz = [];
    state.customWords = (state.customWords || []).filter((w) => {
      if (w && (String(w.source || "Tự thêm").trim() || "Tự thêm") === dName) { removedHz.push(w.hanzi); return false; }
      return true;
    });
    state.savedWords = (state.savedWords || []).filter((w) => {
      if (w && (String(w.source || "Tự thêm").trim() || "Tự thêm") === dName) { removedHz.push(w.hanzi); return false; }
      return true;
    });
    removedHz.forEach((hz) => {
      if (!state.savedWords.some((s) => s && s.hanzi === hz) && !state.customWords.some((c) => c && c.hanzi === hz)) {
        const k = srsUserKey(hz);
        if (state.vocabSrs && state.vocabSrs[k]) {
          const prev = normalizeSrsEntry(state.vocabSrs[k]);
          state.vocabSrs[k] = { b: 0, d: "", r: prev.r, l: prev.l, t: Math.max(Date.now(), prev.t + 1) };
        }
      }
    });
    nb.deck = "";
    nb.delDeckConfirm = "";
    saveState();
    updateHeaderStats();
    renderNotebook();
    if (state.activeTab === "study" || state.activeTab === "vocab") renderTabContent();
    return true;
  }

  // Màn Nhập file / Dán
  if (e.target.closest("[data-nb-pick-file]")) {
    const inp = document.getElementById("nbFileInput");
    if (inp) inp.click();
    return true;
  }
  const impModeBtn = e.target.closest("[data-nb-imp-mode]");
  if (impModeBtn) { nb.imp.mode = impModeBtn.dataset.nbImpMode; nb.imp.error = ""; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-fill-paste-demo]")) {
    nb.imp.pasteText = "习惯\txíguàn\tthói quen\n安排 (an1 pai2): sắp xếp\n舒服 - shūfu - thoải mái\n加油\n决定; juédìng; quyết định";
    renderNotebook();
    return true;
  }
  if (e.target.closest("[data-nb-parse-paste]")) {
    const raw = (document.getElementById("nbPasteInput")?.value || nb.imp.pasteText || "").trim();
    nb.imp.pasteText = raw;
    const rows = nbParseSmartText(raw);
    if (!rows.length) { nb.imp.error = "Bạn hãy dán ít nhất 1 dòng từ vựng trước nhé."; renderNotebook(); return true; }
    nb.imp.fileName = "Dữ liệu dán trực tiếp";
    nbLoadImportData({ format: "Văn bản dán", sheets: [{ name: "Từ vựng dán", rows }] }, "");
    return true;
  }
  const shBtn = e.target.closest("[data-nb-sheet]");
  if (shBtn) {
    nb.imp.allSheets = false;
    nb.imp.sheetIdx = Number(shBtn.dataset.nbSheet);
    const sh = nb.imp.sheets[nb.imp.sheetIdx];
    const det = nbDetectColumns(sh ? sh.rows : []);
    nb.imp.hasHeader = det.hasHeader;
    nb.imp.colMap = det.colMap;
    nb.imp.deckName = sh && !/^Sheet \d+$/.test(sh.name) ? sh.name : nb.imp.deckName;
    nbBuildPreview();
    renderNotebook();
    return true;
  }
  if (e.target.closest("[data-nb-all-sheets]")) { nb.imp.allSheets = true; nbBuildPreview(); renderNotebook(); return true; }
  if (e.target.closest("[data-nb-enrich-now]")) {
    nb.imp.busy = true;
    renderNotebook();
    nbAutoEnrichItems(nb.imp.previewItems).then((n) => {
      nb.imp.enrichedCount = n;
      nb.imp.enrichDone = true;
      nb.imp.busy = false;
      renderNotebook();
    }).catch(() => { nb.imp.busy = false; renderNotebook(); });
    return true;
  }
  if (e.target.closest("[data-nb-commit-import]")) { nbCommitImport(); return true; }
  if (e.target.closest("[data-nb-clear-import]")) {
    nb.imp.sheets = [];
    nb.imp.previewItems = [];
    nb.imp.error = "";
    nb.imp.warning = "";
    nb.imp.commitResult = null;
    renderNotebook();
    return true;
  }

  // Học thông minh
  const studyDeckBtn = e.target.closest("[data-nb-study-deck]");
  if (studyDeckBtn) { nbStartStudy("deep", studyDeckBtn.dataset.nbStudyDeck); return true; }
  const studyDeckShufBtn = e.target.closest("[data-nb-study-deck-shuffle]");
  if (studyDeckShufBtn) { nbStartStudy("srs", studyDeckShufBtn.dataset.nbStudyDeckShuffle, { shuffle: true }); return true; }
  const qStudyBtn = e.target.closest("[data-nb-quick-study]");
  if (qStudyBtn) {
    nbStartStudy(qStudyBtn.dataset.nbQuickStudy, qStudyBtn.dataset.nbScope, nb.shuffled ? { shuffle: true } : undefined);
    return true;
  }
  if (e.target.closest("[data-nb-study-hub]")) { nbStopTimer(); nbStopMiniStrokeAnim(); nb.study.screen = "hub"; renderNotebook(); return true; }
  const orderBtn = e.target.closest("[data-nb-study-order]");
  if (orderBtn) {
    nb.study.shuffle = orderBtn.dataset.nbStudyOrder === "shuffle";
    const p = nbLoadPrefs(); p.shuffle = nb.study.shuffle; nbSavePrefs(p);
    renderNotebook();
    return true;
  }
  const liveDirBtn = e.target.closest("[data-nb-srs-dir-live]");
  if (liveDirBtn) {
    nb.study.srsDir = liveDirBtn.dataset.nbSrsDirLive;
    const p = nbLoadPrefs(); p.srsDir = nb.study.srsDir; nbSavePrefs(p);
    const s = nb.study.session;
    if (s && s.mode === "srs") {
      s.flipped = false;
      if (nb.study.srsDir === "audio" && s.cards[s.idx]) speak(s.cards[s.idx].w.hanzi);
    }
    renderNotebook();
    return true;
  }
  if (e.target.closest("[data-nb-srs-shuffle]") || e.target.closest("[data-nb-deep-shuffle]") || e.target.closest("[data-nb-dict-shuffle]") || e.target.closest("[data-nb-write-shuffle]") || e.target.closest("[data-nb-match-shuffle]")) {
    nbShuffleActiveSession();
    return true;
  }
  const sizeBtn = e.target.closest("[data-nb-study-size]");
  if (sizeBtn) {
    nb.study.size = Number(sizeBtn.dataset.nbStudySize);
    const p = nbLoadPrefs(); p.size = nb.study.size; nbSavePrefs(p);
    renderNotebook();
    return true;
  }
  const dirBtn = e.target.closest("[data-nb-srs-dir]");
  if (dirBtn) {
    nb.study.srsDir = dirBtn.dataset.nbSrsDir;
    const p = nbLoadPrefs(); p.srsDir = nb.study.srsDir; nbSavePrefs(p);
    renderNotebook();
    return true;
  }
  const refKindBtn = e.target.closest("[data-nb-reflex-kind]");
  if (refKindBtn) { nb.study.reflexKind = refKindBtn.dataset.nbReflexKind; renderNotebook(); return true; }
  const startModeBtn = e.target.closest("[data-nb-start-mode]");
  if (startModeBtn) { nbStartStudy(startModeBtn.dataset.nbStartMode, nb.study.srcDeck); return true; }

  const playStkBtn = e.target.closest("[data-nb-play-stroke]");
  if (playStkBtn) { nbPlayMiniStroke(playStkBtn.dataset.nbPlayStroke, playStkBtn.dataset.nbSvg); return true; }

  // Deep cluster
  if (e.target.closest("[data-nb-deep-known]")) { nbAdvanceDeepP1(true); return true; }
  if (e.target.closest("[data-nb-deep-p1-next]")) { nbAdvanceDeepP1(false); return true; }
  const p2Opt = e.target.closest("[data-nb-deep-p2-opt]");
  if (p2Opt) { nbPickDeepP2(Number(p2Opt.dataset.nbDeepP2Opt)); return true; }
  if (e.target.closest("[data-nb-deep-p2-next]")) { nbNextDeepP2(); return true; }
  const inputKindBtn = e.target.closest("[data-nb-input-kind]");
  if (inputKindBtn) {
    nb.study.inputKind = inputKindBtn.dataset.nbInputKind;
    const p = nbLoadPrefs(); p.inputKind = nb.study.inputKind; nbSavePrefs(p);
    renderNotebook();
    return true;
  }
  const p3Pick = e.target.closest("[data-nb-p3-pick]");
  if (p3Pick) {
    const s = nb.study.session;
    const q = s && s.p3Qs && s.p3Qs[s.idx];
    const i = Number(p3Pick.dataset.nbP3Pick);
    if (q && !s.p3Picked.some((p) => p.i === i)) { s.p3Picked.push({ i, ch: q.tiles[i] }); renderNotebook(); }
    return true;
  }
  const p3Unpick = e.target.closest("[data-nb-p3-unpick]");
  if (p3Unpick) {
    const s = nb.study.session;
    if (s && s.p3Picked) { s.p3Picked.splice(Number(p3Unpick.dataset.nbP3Unpick), 1); renderNotebook(); }
    return true;
  }
  if (e.target.closest("[data-nb-p3-hint]")) {
    const s = nb.study.session;
    if (s) { s.p3Hint = Math.min(2, (s.p3Hint || 0) + 1); renderNotebook(); }
    return true;
  }
  const micBtn = e.target.closest("[data-nb-p3-mic]");
  if (micBtn) {
    const target = micBtn.dataset.nbP3Mic;
    const resEl = document.getElementById("nbMicResult");
    if (resEl) resEl.textContent = "Đang nghe...";
    runSpeechCheck(target, (res) => {
      const el = document.getElementById("nbMicResult");
      if (!el) return;
      if (res && res.error) el.textContent = res.error;
      else if (res && res.pct != null) el.textContent = `Bạn nói “${res.spoken}” · Khớp ${res.pct}%`;
    });
    return true;
  }
  if (e.target.closest("[data-nb-p3-check]")) { nbCheckDeepP3(); return true; }
  if (e.target.closest("[data-nb-p3-next]")) { nbNextDeepP3(); return true; }

  // SRS 3 chiều
  const srsFlip = e.target.closest("[data-nb-srs-flip]");
  if (srsFlip && !e.target.closest("[data-no-flip]") && !e.target.closest("[data-inspect-char]") && !e.target.closest("[data-nb-play-stroke]")) {
    const s = nb.study.session;
    if (s && s.mode === "srs") {
      s.flipped = !s.flipped;
      if (s.flipped && s.cards[s.idx]) speak(s.cards[s.idx].w.hanzi);
      renderNotebook();
    }
    return true;
  }
  const srsRate = e.target.closest("[data-nb-srs-rate]");
  if (srsRate) { nbSrsRateCard(srsRate.dataset.nbSrsRate); return true; }
  if (e.target.closest("[data-nb-srs-prev]")) {
    const s = nb.study.session;
    if (s && s.idx > 0) { s.idx -= 1; s.flipped = true; renderNotebook(); }
    return true;
  }
  if (e.target.closest("[data-nb-srs-next]")) {
    const s = nb.study.session;
    if (s) { s.idx += 1; s.flipped = false; renderNotebook(); }
    return true;
  }

  // Reflex
  const refOpt = e.target.closest("[data-nb-reflex-opt]");
  if (refOpt) { nbPickReflexOpt(Number(refOpt.dataset.nbReflexOpt)); return true; }
  if (e.target.closest("[data-nb-reflex-next]")) {
    const s = nb.study.session;
    s.idx += 1;
    if (s.idx >= s.qs.length) {
      const prefs = nbLoadPrefs();
      if (s.score > prefs.bestQuizScore) { prefs.bestQuizScore = s.score; s.isRecord = true; nbSavePrefs(prefs); }
      s.xpGain = nbGrantXp(NB_XP_OTHER, s.right + s.wrong);
      updateHeaderStats();
    } else if (s.qs[s.idx].kind === "audio") {
      speak(s.qs[s.idx].w.hanzi);
    }
    renderNotebook();
    return true;
  }
  const matchTile = e.target.closest("[data-nb-match]");
  if (matchTile) { nbTapMatchTile(matchTile.dataset.nbMatch, matchTile.dataset.hz); return true; }

  // Dictation
  const dPick = e.target.closest("[data-nb-dict-pick]");
  if (dPick) {
    const q = nb.study.session && nb.study.session.qs[nb.study.session.idx];
    const i = Number(dPick.dataset.nbDictPick);
    if (q && !q.picked.some((p) => p.i === i)) { q.picked.push({ i, ch: q.tiles[i] }); renderNotebook(); }
    return true;
  }
  const dUnpick = e.target.closest("[data-nb-dict-unpick]");
  if (dUnpick) {
    const q = nb.study.session && nb.study.session.qs[nb.study.session.idx];
    if (q) { q.picked.splice(Number(dUnpick.dataset.nbDictUnpick), 1); renderNotebook(); }
    return true;
  }
  if (e.target.closest("[data-nb-dict-check]")) { nbCheckDict(); return true; }
  if (e.target.closest("[data-nb-dict-next]")) {
    const s = nb.study.session;
    s.idx += 1;
    if (s.idx >= s.qs.length) {
      s.xpGain = nbGrantXp(NB_XP_OTHER, s.qs.length);
      updateHeaderStats();
    } else {
      speak(s.qs[s.idx].w.hanzi);
    }
    renderNotebook();
    return true;
  }

  // Write
  if (e.target.closest("[data-nb-write-clear]")) {
    const s = nb.study.session;
    nbResetWriteChar(s.idx, nb.study.write.charIdx);
    renderNotebook();
    return true;
  }
  if (e.target.closest("[data-nb-write-ghost]")) { nb.study.write.ghost = !nb.study.write.ghost; renderNotebook(); return true; }
  if (e.target.closest("[data-nb-write-hint]")) { nb.study.write.hint = true; renderNotebook(); return true; }
  const wChar = e.target.closest("[data-nb-write-char]");
  if (wChar) { nbResetWriteChar(nb.study.session.idx, Number(wChar.dataset.nbWriteChar)); renderNotebook(); return true; }
  const wNav = e.target.closest("[data-nb-write-nav]");
  if (wNav) {
    const dir = Number(wNav.dataset.nbWriteNav);
    const s = nb.study.session;
    const chars = Array.from(s.words[s.idx].hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (dir > 0) {
      if (nb.study.write.charIdx + 1 < chars.length) nbResetWriteChar(s.idx, nb.study.write.charIdx + 1);
      else if (s.idx + 1 < s.words.length) nbResetWriteChar(s.idx + 1, 0);
      else { nb.study.screen = "hub"; }
    } else {
      if (nb.study.write.charIdx > 0) nbResetWriteChar(s.idx, nb.study.write.charIdx - 1);
      else if (s.idx > 0) nbResetWriteChar(s.idx - 1, 0);
    }
    renderNotebook();
    return true;
  }

  return false;
}

function initNotebook() {
  nb = nbDefaultState();
  const prefs = nbLoadPrefs();
  nb.study.size = prefs.size;
  nb.study.srsDir = prefs.srsDir;
  nb.study.inputKind = prefs.inputKind;
  nb.study.shuffle = Boolean(prefs.shuffle);

  // Submit: Thêm nhanh 1 từ + Tạo bài mới + Sửa inline
  document.addEventListener("submit", (e) => {
    if (!e.target) return;
    if (e.target.id === "nbNewDeckForm") {
      e.preventDefault();
      const name = (document.getElementById("nbNewDeckInput")?.value || "").trim().slice(0, 80);
      if (!name) return;
      nb.newDeckOpen = false;
      nb.pendingDeck = name;
      nb.addFormOpen = true;
      nb.quickOpen = true;
      nb.toast = { kind: "info", msg: `Đã tạo tên bài “${name}” — nhập từ đầu tiên bên dưới để lưu bài.` };
      renderNotebook();
      const hzInp = document.getElementById("cwHanzi");
      if (hzInp) hzInp.focus();
      return;
    }
    if (e.target.id === "customWordForm") {
      e.preventDefault();
      const hz = (document.getElementById("cwHanzi")?.value || "").trim();
      const py = convertPinyinNumbers((document.getElementById("cwPinyin")?.value || "").trim());
      const vi = (document.getElementById("cwMeaning")?.value || "").trim();
      const deck = (document.getElementById("cwDeck")?.value || nb.pendingDeck || nb.deck || "").trim() || "Tự thêm";
      const example = (document.getElementById("cwExample")?.value || "").trim();
      const note = (document.getElementById("cwNote")?.value || "").trim();
      if (!hz || !py || !vi) return;
      if (!Array.isArray(state.customWords)) state.customWords = [];
      const dup = state.customWords.find((w) => w && w.hanzi === hz);
      if (dup) {
        dup.pinyin = py; dup.vi = vi; dup.source = deck; dup.addedAt = Date.now();
        if (example) dup.example = example;
        if (note) dup.note = note;
        nb.toast = { kind: "info", msg: `Đã cập nhật từ “${hz}” trong bài “${deck}”.` };
      } else {
        state.customWords.unshift({ hanzi: hz, pinyin: py, vi, source: deck, example, exampleVi: "", note, addedAt: Date.now() });
      }
      if (nb.pendingDeck && nb.pendingDeck === deck) {
        nb.deck = deck;
        nb.pendingDeck = "";
      }
      saveState();
      updateHeaderStats();
      renderNotebook();
      return;
    }
    if (e.target.id === "nbEditWordForm") {
      e.preventDefault();
      const idx = Number(e.target.dataset.editIdx);
      const kind = e.target.dataset.editKind || "custom";
      const list = kind === "saved" ? state.savedWords : state.customWords;
      const w = list && list[idx];
      if (!w) return;
      const hz = (document.getElementById("nbEdHanzi")?.value || "").trim();
      const py = convertPinyinNumbers((document.getElementById("nbEdPinyin")?.value || "").trim());
      const vi = (document.getElementById("nbEdVi")?.value || "").trim();
      if (!hz || !vi) return;
      w.hanzi = hz;
      w.pinyin = py;
      w.vi = vi;
      w.source = (document.getElementById("nbEdSource")?.value || "").trim() || "Tự thêm";
      w.example = (document.getElementById("nbEdExample")?.value || "").trim();
      w.note = (document.getElementById("nbEdNote")?.value || "").trim();
      w.addedAt = Date.now();
      nb.editIdx = -1;
      nb.editKind = "";
      saveState();
      updateHeaderStats();
      renderNotebook();
    }
  });

  // Input delegation
  document.addEventListener("input", (e) => {
    if (!e.target || !nbIsOpen()) return;
    if (e.target.id === "nbSearchInput") {
      nb.query = e.target.value;
      nb.limit = NB_PAGE_SIZE;
      nbRenderListOnly();
    } else if (e.target.id === "nbPasteInput") {
      nb.imp.pasteText = e.target.value;
    } else if (e.target.id === "nbDeckNameInput") {
      nb.imp.deckName = e.target.value;
      const fallbackDeck = e.target.value.trim() || "Tự thêm";
      if (!nb.imp.allSheets) {
        const hasSourceCol = Array.isArray(nb.imp.colMap) && nb.imp.colMap.includes("source");
        if (!hasSourceCol) {
          nb.imp.previewItems.forEach((it) => { it.source = fallbackDeck; });
          document.querySelectorAll(".tdh-nb-prev-table tbody tr td:last-child").forEach((td) => {
            td.textContent = fallbackDeck;
          });
        }
      }
      const btn = document.querySelector("[data-nb-commit-import]");
      if (btn) btn.disabled = !nb.imp.previewItems.length;
    } else if (e.target.id === "nbRecallInput" && nb.study.session) {
      nb.study.session.p3Input = e.target.value;
    } else if (e.target.id === "nbDictInput" && nb.study.session && nb.study.session.qs) {
      const q = nb.study.session.qs[nb.study.session.idx];
      if (q) q.input = e.target.value;
    } else if (e.target.id === "nbNoteInput") {
      const hz = e.target.dataset.nbNoteHz;
      const val = e.target.value;
      const target = (state.customWords || []).find((w) => w && w.hanzi === hz);
      if (target) { target.note = val; saveState(); }
      if (nb.study.session && nb.study.session.words) {
        const sw = nb.study.session.words.find((w) => w && w.hanzi === hz);
        if (sw) sw.note = val;
      }
    }
  });

  // Change delegation
  document.addEventListener("change", (e) => {
    if (!e.target || !nbIsOpen()) return;
    if (e.target.id === "nbFileInput") {
      const file = e.target.files && e.target.files[0];
      if (file) nbHandleFileSelect(file);
      e.target.value = "";
    } else if (e.target.dataset && e.target.dataset.nbColMap !== undefined) {
      const c = Number(e.target.dataset.nbColMap);
      nb.imp.colMap[c] = e.target.value;
      nbBuildPreview();
      renderNotebook();
    } else if (e.target.id === "nbDupMode") {
      nb.imp.dupMode = e.target.value;
      renderNotebook();
    } else if (e.target.id === "nbHasHeader") {
      nb.imp.hasHeader = Boolean(e.target.checked);
      nbBuildPreview();
      renderNotebook();
    } else if (e.target.id === "nbAutoSrs") {
      nb.imp.autoSrs = Boolean(e.target.checked);
    } else if (e.target.id === "nbStudyDeckSel") {
      nb.study.srcDeck = e.target.value;
    }
  });

  // Kéo thả file
  document.addEventListener("dragover", (e) => {
    const dz = e.target && e.target.closest && e.target.closest("[data-nb-dropzone]");
    if (!dz || !nbIsOpen()) return;
    e.preventDefault();
    dz.classList.add("is-dragover");
  });
  document.addEventListener("dragleave", (e) => {
    const dz = e.target && e.target.closest && e.target.closest("[data-nb-dropzone]");
    if (!dz) return;
    dz.classList.remove("is-dragover");
  });
  document.addEventListener("drop", (e) => {
    const dz = e.target && e.target.closest && e.target.closest("[data-nb-dropzone]");
    if (!dz || !nbIsOpen()) return;
    e.preventDefault();
    dz.classList.remove("is-dragover");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) nbHandleFileSelect(file);
  });

  // Pointer vẽ trên canvas tập viết
  document.addEventListener("pointerdown", (e) => {
    if (!e.target || e.target.id !== "nbWriteCanvas") return;
    e.preventDefault();
    const cv = e.target;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    nb.study.write.drawing = true;
    nb.study.write.curStroke = [nbCanvasPt(e, cv)];
    nbDrawWriteCanvas();
  });
  document.addEventListener("pointermove", (e) => {
    if (!nb.study.write.drawing) return;
    const cv = document.getElementById("nbWriteCanvas");
    if (!cv) return;
    e.preventDefault();
    nb.study.write.curStroke.push(nbCanvasPt(e, cv));
    nbDrawWriteCanvas();
  });
  const endDraw = () => {
    if (!nb.study.write.drawing) return;
    nbFinishWriteStroke();
  };
  document.addEventListener("pointerup", endDraw);
  document.addEventListener("pointercancel", endDraw);

  // Phím tắt trong Phòng học thông minh
  document.addEventListener("keydown", (e) => {
    if (!nbIsOpen() || nb.tab !== "study" || nb.study.screen !== "run" || !nb.study.session) return;
    const s = nb.study.session;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (e.key === "Enter" && e.target && e.target.id === "nbRecallInput") {
      e.preventDefault();
      if (s.p3Feedback) nbNextDeepP3();
      else nbCheckDeepP3();
      return;
    }
    if (e.key === "Enter" && e.target && e.target.id === "nbDictInput") {
      e.preventDefault();
      const q = s.qs && s.qs[s.idx];
      if (q && q.feedback) {
        s.idx += 1;
        if (s.idx >= s.qs.length) { s.xpGain = nbGrantXp(NB_XP_OTHER, s.qs.length); updateHeaderStats(); }
        else speak(s.qs[s.idx].w.hanzi);
        renderNotebook();
      } else nbCheckDict();
      return;
    }
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (s.mode === "srs") {
      if (e.code === "Space") {
        e.preventDefault();
        s.flipped = !s.flipped;
        if (s.flipped && s.cards[s.idx]) speak(s.cards[s.idx].w.hanzi);
        renderNotebook();
      } else if (s.flipped && e.key === "1") nbSrsRateCard("again");
      else if (s.flipped && e.key === "2") nbSrsRateCard("good");
      else if (s.flipped && e.key === "3") nbSrsRateCard("easy");
      else if (e.key.toLowerCase() === "r" && s.cards[s.idx]) speak(s.cards[s.idx].w.hanzi);
      else if (e.key.toLowerCase() === "s") nbShuffleActiveSession();
      else if (e.key === "ArrowLeft" && s.idx > 0) { s.idx -= 1; s.flipped = true; renderNotebook(); }
    } else if (s.mode === "deep" && s.phase === 2 && /^[1-4]$/.test(e.key)) {
      const q = s.p2Qs[s.idx];
      if (q && q.picked < 0) nbPickDeepP2(Number(e.key) - 1);
    } else if (s.mode === "deep" && s.phase === 2 && e.key === "Enter") {
      const q = s.p2Qs[s.idx];
      if (q && q.picked >= 0) nbNextDeepP2();
    } else if (s.mode === "reflex" && s.kind === "quiz" && /^[1-4]$/.test(e.key)) {
      const q = s.qs[s.idx];
      if (q && q.picked < 0) nbPickReflexOpt(Number(e.key) - 1);
    } else if (s.mode === "reflex" && s.kind === "quiz" && e.key === "Enter") {
      const q = s.qs[s.idx];
      if (q && q.picked >= 0) {
        s.idx += 1;
        if (s.idx >= s.qs.length) {
          const prefs = nbLoadPrefs();
          if (s.score > prefs.bestQuizScore) { prefs.bestQuizScore = s.score; s.isRecord = true; nbSavePrefs(prefs); }
          s.xpGain = nbGrantXp(NB_XP_OTHER, s.right + s.wrong);
          updateHeaderStats();
        } else if (s.qs[s.idx].kind === "audio") speak(s.qs[s.idx].w.hanzi);
        renderNotebook();
      }
    }
  });
}
