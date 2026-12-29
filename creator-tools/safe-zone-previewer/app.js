// Shorts & Thumbnail Safe-Zone Previewer — 100% client-side.
import { initMobile } from "./mobile.js";

const $ = (id) => document.getElementById(id);
const STORE_KEY = "ff_safezone_v1";
const FRAME_W = 1080, FRAME_H = 1920;
const THUMB_W = 1920, THUMB_H = 1080;

/* ------------------------------------------------------------------
   Safe-zone data, in pixels on a 1080 × 1920 frame.
   Each zone is a list of unsafe rectangles {x, y, w, h, label, ui}.
   Margins are the conservative choice where published figures disagree.
   Sources are listed in README.md and CREDITS.md.
------------------------------------------------------------------- */
const rect = (x, y, w, h, label, ui) => ({ x, y, w, h, label, ui });

export const ZONES = {
  shorts: {
    id: "shorts", name: "YouTube Shorts", short: "Shorts", ui: "shorts",
    top: 288, bottom: 672, left: 65, right: 232,
    unsafe: [
      rect(0, 0, 1080, 288, "top bar", "top"),
      rect(0, 1248, 1080, 672, "channel name, title & description area", "bottom"),
      rect(0, 0, 65, 1920, "left edge", "edge"),
      rect(1015, 0, 65, 1920, "right edge", "edge"),
      rect(848, 710, 232, 538, "action-button column", "actions"),
    ],
    source: "YouTube Shorts editor guides (15% top, 6% sides, right 21.5% over the lower part) and Google's vertical ad safe zone (672 px bottom).",
  },
  tiktok: {
    id: "tiktok", name: "TikTok", short: "TikTok", ui: "tiktok",
    top: 240, bottom: 660, left: 120, right: 300,
    unsafe: [
      rect(0, 0, 1080, 240, "top bar", "top"),
      rect(0, 1260, 1080, 660, "username, caption & sound area", "bottom"),
      rect(0, 0, 120, 1920, "left edge", "edge"),
      rect(960, 0, 120, 1920, "right edge", "edge"),
      rect(780, 840, 180, 420, "action-button column", "actions"),
    ],
    source: "TikTok Creator Academy safe-zone guide and TikTok's in-feed template, scaled to 1080 × 1920.",
  },
  reels: {
    id: "reels", name: "Instagram Reels", short: "Reels", ui: "reels",
    top: 269, bottom: 672, left: 65, right: 227,
    unsafe: [
      rect(0, 0, 1080, 269, "top bar", "top"),
      rect(0, 1248, 1080, 672, "username, caption & audio area", "bottom"),
      rect(0, 0, 65, 1920, "left edge", "edge"),
      rect(1015, 0, 65, 1920, "right edge", "edge"),
      rect(853, 1152, 227, 96, "action-button column", "actions"),
    ],
    source: "Meta ads guidance: keep 14% top, 35% bottom and 6% each side clear; right 21% over the bottom 40%.",
  },
  stories: {
    id: "stories", name: "Instagram / Facebook Stories", short: "Stories", ui: "stories",
    top: 269, bottom: 672, left: 65, right: 65,
    unsafe: [
      rect(0, 0, 1080, 269, "profile bar & progress bars", "top"),
      rect(0, 1248, 1080, 672, "reply bar & link area", "bottom"),
      rect(0, 0, 65, 1920, "left edge", "edge"),
      rect(1015, 0, 65, 1920, "right edge", "edge"),
    ],
    source: "Meta ads guidance for Stories: keep 14% top, 35% bottom and 6% each side clear (cautious for organic Stories).",
  },
  universal: {
    id: "universal", name: "Universal safe zone", short: "Universal", ui: "universal",
    top: 288, bottom: 672, left: 120, right: 300,
    unsafe: [
      rect(0, 0, 1080, 288, "top bars", "top"),
      rect(0, 1248, 1080, 672, "caption, username & reply areas", "bottom"),
      rect(0, 0, 120, 1920, "left edge", "edge"),
      rect(780, 0, 300, 1920, "right edge & action-button columns", "actions"),
    ],
    source: "Intersection of the zones above: largest margin on each side.",
  },
};

const MODES = [
  { id: "shorts", label: "YouTube Shorts" },
  { id: "tiktok", label: "TikTok" },
  { id: "reels", label: "Instagram Reels" },
  { id: "stories", label: "IG / FB Stories" },
  { id: "universal", label: "Universal safe zone" },
  { id: "thumb", label: "Thumbnail 16:9" },
];

// Thumbnail overlays, in pixels on a 1920 × 1080 thumbnail.
const THUMB_BADGE = { x: 1920 - 36 - 250, y: 1080 - 30 - 96, w: 250, h: 96 };
const THUMB_PROGRESS = { x: 0, y: 1080 - 14, w: 1920, h: 14 };

const THUMB_SIZES = [
  { id: "home", label: "Home grid (desktop)", w: 360, note: "360 × 202" },
  { id: "search", label: "Search result", w: 500, note: "500 × 281" },
  { id: "sidebar", label: "Suggested sidebar", w: 168, note: "168 × 94" },
  { id: "mobile", label: "Mobile feed", w: 390, note: "full width" },
  { id: "tiny", label: "Tiny (playlists, history)", w: 120, note: "120 × 68" },
];

const DEFAULTS = {
  mode: "shorts",
  ui: true, shade: true, safe: true, grid: false, opacity: 60,
  thumbTitle: "Sample title: a day on the river",
  durationText: "12:34", duration: true, progress: false, squint: false, thumbBg: "light",
};

const state = {
  settings: { ...DEFAULTS },
  media: null, // { kind: 'image'|'video', el, w, h, url }
  boxes: [],   // { id, x, y, w, h } in frame pixels
  selected: null,
  nextId: 1,
};

/* ---------------- settings ---------------- */
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (!s || typeof s !== "object") return;
    const d = state.settings;
    if (MODES.some(m => m.id === s.mode)) d.mode = s.mode;
    for (const k of ["ui", "shade", "safe", "grid", "duration", "progress", "squint"]) if (typeof s[k] === "boolean") d[k] = s[k];
    if (Number.isFinite(s.opacity)) d.opacity = Math.min(100, Math.max(10, Math.round(s.opacity / 5) * 5));
    if (typeof s.thumbTitle === "string") d.thumbTitle = s.thumbTitle.slice(0, 100);
    if (typeof s.durationText === "string") d.durationText = s.durationText.slice(0, 8);
    if (s.thumbBg === "dark" || s.thumbBg === "light") d.thumbBg = s.thumbBg;
  } catch (e) { /* ignore unreadable settings */ }
}
function saveSettings() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.settings)); } catch (e) { /* storage unavailable */ }
}

/* ---------------- helpers ---------------- */
const isThumb = () => state.settings.mode === "thumb";
const frameSize = () => isThumb() ? [THUMB_W, THUMB_H] : [FRAME_W, FRAME_H];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function thumbUnsafe() {
  const list = [];
  if (state.settings.duration) list.push({ ...THUMB_BADGE, label: "duration badge", ui: "badge" });
  if (state.settings.progress) list.push({ ...THUMB_PROGRESS, label: "progress bar", ui: "progress" });
  return list;
}

function activeUnsafe() {
  return isThumb() ? thumbUnsafe() : ZONES[state.settings.mode].unsafe;
}

function boxHits(b) {
  const hits = [];
  for (const r of activeUnsafe()) if (intersects(b, r) && !hits.includes(r.label)) hits.push(r.label);
  return hits;
}

function fmtTime(t) {
  if (!Number.isFinite(t)) return "0:00";
  t = Math.max(0, Math.floor(t));
  const m = Math.floor(t / 60), s = t % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function setStatus(id, text) { $(id).textContent = text || ""; }
function addMessage(text, kind = "warn") {
  const li = document.createElement("li");
  li.textContent = text;
  if (kind === "error") li.classList.add("error");
  $("loadMessages").appendChild(li);
}

/* ---------------- media loading ---------------- */
const VIDEO_EXT = /\.(mp4|m4v|mov|webm)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

function kindOf(file) {
  const t = (file.type || "").toLowerCase();
  if (t.startsWith("video/")) return "video";
  if (t.startsWith("image/")) return "image";
  if (VIDEO_EXT.test(file.name || "")) return "video";
  if (IMAGE_EXT.test(file.name || "")) return "image";
  return null;
}

function releaseMedia() {
  const m = state.media;
  if (!m) return;
  if (m.kind === "video") { m.el.pause(); m.el.removeAttribute("src"); m.el.load(); }
  if (m.url) URL.revokeObjectURL(m.url);
  state.media = null;
}

async function loadFile(file) {
  $("loadMessages").innerHTML = "";
  if (!file) return;
  const kind = kindOf(file);
  if (!kind) {
    addMessage("Sorry, that file type isn't supported. Use an MP4, MOV, or WebM video, or a JPG, PNG, or WebP image.");
    return;
  }
  setStatus("loadStatus", "Opening file…");
  const url = URL.createObjectURL(file);
  try {
    if (kind === "image") {
      const img = new Image();
      img.decoding = "async";
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error("decode")); img.src = url; });
      releaseMedia();
      state.media = { kind, el: img, w: img.naturalWidth, h: img.naturalHeight, url };
    } else {
      const v = $("mediaVideo");
      await new Promise((res, rej) => {
        const ok = () => { cleanup(); res(); };
        const bad = () => { cleanup(); rej(new Error("decode")); };
        const cleanup = () => { v.removeEventListener("loadeddata", ok); v.removeEventListener("error", bad); };
        v.addEventListener("loadeddata", ok);
        v.addEventListener("error", bad);
        v.src = url;
        v.load();
      });
      if (!v.videoWidth) throw new Error("decode");
      const old = state.media;
      if (old && old.kind === "video") { old.el.pause(); }
      if (old && old.url) URL.revokeObjectURL(old.url);
      state.media = { kind, el: v, w: v.videoWidth, h: v.videoHeight, url };
      v.currentTime = 0;
    }
    onMediaLoaded();
  } catch (e) {
    URL.revokeObjectURL(url);
    setStatus("loadStatus", "");
    addMessage(kind === "video"
      ? "Sorry, this browser couldn't play that video. Try an MP4 (H.264) or WebM file, or export a still frame as an image."
      : "Sorry, this browser couldn't open that image. Try a JPG, PNG, or WebP file.");
  }
}

function onMediaLoaded() {
  const m = state.media;
  document.documentElement.classList.add("ps-has-photos");
  $("mediaInfo").textContent = (m.kind === "video" ? "Video" : "Image") + " · " + m.w + " × " + m.h + " px";
  $("videoBar").hidden = m.kind !== "video";
  setStatus("loadStatus", "Loaded. Your file stays on this device.");
  $("pickBtn").textContent = "Change file";
  document.querySelector(".ps-drop-title").textContent = "Drop another video or image";
  updateSeek();
  updateAll();
}

/* ---------------- drawing: media ---------------- */
function drawMediaCover(ctx, W, H) {
  const m = state.media;
  if (!m) { drawPlaceholder(ctx, W, H); return; }
  const sw = m.w, sh = m.h;
  const scale = Math.max(W / sw, H / sh);
  const dw = sw * scale, dh = sh * scale;
  try { ctx.drawImage(m.el, (W - dw) / 2, (H - dh) / 2, dw, dh); } catch (e) { drawPlaceholder(ctx, W, H); }
}

function drawPlaceholder(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1d4b5c"); g.addColorStop(0.45, "#2f7f8f"); g.addColorStop(0.46, "#1f4d3a"); g.addColorStop(1, "#143326");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // simple mountains
  ctx.fillStyle = "rgba(15, 42, 51, 0.55)";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.46);
  ctx.lineTo(W * 0.22, H * 0.30); ctx.lineTo(W * 0.38, H * 0.40); ctx.lineTo(W * 0.58, H * 0.26);
  ctx.lineTo(W * 0.78, H * 0.39); ctx.lineTo(W, H * 0.31); ctx.lineTo(W, H * 0.46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.textAlign = "center";
  ctx.font = "700 " + Math.round(W * 0.045) + "px system-ui, sans-serif";
  ctx.fillText("Add a video or image", W / 2, H * 0.56);
  ctx.font = "500 " + Math.round(W * 0.032) + "px system-ui, sans-serif";
  ctx.fillText("to preview it under the guides", W / 2, H * 0.56 + W * 0.06);
}

/* ---------------- drawing: generic UI mocks ---------------- */
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function pill(ctx, x, y, w, h, alpha = 0.75) {
  ctx.fillStyle = "rgba(255,255,255," + alpha + ")";
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
}
function circle(ctx, cx, cy, r, fill = "rgba(255,255,255,0.22)") {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke();
}
function iconHeart(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.8);
  ctx.bezierCurveTo(cx - s * 1.3, cy - s * 0.1, cx - s * 0.6, cy - s * 1.1, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.6, cy - s * 1.1, cx + s * 1.3, cy - s * 0.1, cx, cy + s * 0.8);
  ctx.closePath();
}
function iconComment(ctx, cx, cy, s) {
  ctx.beginPath(); ctx.arc(cx, cy - s * 0.1, s * 0.85, 0.35 * Math.PI, 0.2 * Math.PI);
  ctx.lineTo(cx - s * 0.75, cy + s * 0.95); ctx.closePath();
}
function iconShare(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx - s, cy + s * 0.2); ctx.lineTo(cx + s * 0.9, cy - s * 0.7); ctx.lineTo(cx + s * 0.2, cy + s * 0.9);
  ctx.lineTo(cx - s * 0.05, cy + s * 0.15); ctx.closePath();
}
function iconDots(ctx, cx, cy, s) {
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx, cy + i * s * 0.7, s * 0.16, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); }
}
function strokeIcon(ctx, fn, cx, cy, s) {
  fn(ctx, cx, cy, s);
  ctx.lineWidth = 6; ctx.strokeStyle = "#fff"; ctx.lineJoin = "round"; ctx.stroke();
}
function topShade(ctx, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(0,0,0,0.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, h);
}
function bottomShade(ctx, from) {
  const g = ctx.createLinearGradient(0, from, 0, 1920);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = g; ctx.fillRect(0, from, 1080, 1920 - from);
}
function avatar(ctx, cx, cy, r) {
  circle(ctx, cx, cy, r, "rgba(232,162,74,0.85)");
}

function drawUiMock(ctx, zone, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const ui = zone.ui;
  if (ui === "stories") {
    topShade(ctx, 300);
    // progress segments
    const n = 4, gap = 10, x0 = 36, w = (1080 - 72 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) pill(ctx, x0 + i * (w + gap), 70, w, 8, i === 0 ? 0.95 : 0.45);
    avatar(ctx, 96, 170, 44);
    pill(ctx, 160, 152, 220, 34, 0.85);
    pill(ctx, 396, 156, 90, 26, 0.5);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(985, 145); ctx.lineTo(1030, 190); ctx.moveTo(1030, 145); ctx.lineTo(985, 190); ctx.stroke();
    bottomShade(ctx, 1500);
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5;
    rr(ctx, 48, 1700, 720, 110, 55); ctx.stroke();
    pill(ctx, 90, 1742, 230, 26, 0.55);
    strokeIcon(ctx, iconHeart, 850, 1755, 34);
    strokeIcon(ctx, iconShare, 975, 1755, 34);
    ctx.restore(); return;
  }

  // Shorts / TikTok / Reels / universal share a similar structure
  topShade(ctx, 260);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(90, 110); ctx.lineTo(55, 145); ctx.lineTo(90, 180); ctx.stroke();
  if (ui === "tiktok" || ui === "universal") {
    pill(ctx, 380, 128, 130, 34, 0.6); pill(ctx, 560, 128, 150, 34, 0.95);
  }
  ctx.beginPath(); ctx.arc(990, 130, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1010, 150); ctx.lineTo(1035, 176); ctx.stroke();

  bottomShade(ctx, 1300);
  const bottomTop = { shorts: 1500, tiktok: 1420, reels: 1440, universal: 1420 }[ui] || 1450;
  // avatar + username
  avatar(ctx, 100, bottomTop + 40, 42);
  pill(ctx, 165, bottomTop + 24, 250, 34, 0.9);
  if (ui !== "tiktok") { ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; rr(ctx, 440, bottomTop + 14, 170, 54, 27); ctx.stroke(); }
  // caption lines
  pill(ctx, 60, bottomTop + 120, 640, 28, 0.8);
  pill(ctx, 60, bottomTop + 168, 500, 28, 0.65);
  // sound row
  circle(ctx, 82, bottomTop + 250, 18, "rgba(255,255,255,0.8)");
  pill(ctx, 120, bottomTop + 238, 330, 24, 0.6);

  // right action column
  const cx = ui === "tiktok" || ui === "universal" ? 975 : 975;
  const startY = ui === "shorts" ? 1060 : ui === "reels" ? 1180 : 900;
  const gapY = ui === "shorts" ? 150 : 160;
  if (ui === "tiktok" || ui === "universal") avatar(ctx, cx, startY - 150, 52);
  const icons = [iconHeart, iconComment, iconShare];
  icons.forEach((fn, i) => {
    const cy = startY + i * gapY;
    if (ui === "shorts") circle(ctx, cx, cy, 52, "rgba(0,0,0,0.35)");
    strokeIcon(ctx, fn, cx, cy, 32);
    pill(ctx, cx - 40, cy + 66, 80, 16, 0.7);
  });
  const cy4 = startY + 3 * gapY;
  if (ui === "shorts") { circle(ctx, cx, cy4, 52, "rgba(0,0,0,0.35)"); iconDots(ctx, cx, cy4, 34); }
  else { rr(ctx, cx - 40, cy4 - 40, 80, 80, 16); ctx.fillStyle = "rgba(232,162,74,0.9)"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#fff"; ctx.stroke(); }

  // progress bar
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, 1902, 1080, 8);
  ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.fillRect(0, 1902, 420, 8);
  ctx.restore();
}

/* ---------------- drawing: overlays ---------------- */
function drawUnsafeShading(ctx, zone, alpha) {
  ctx.save();
  ctx.beginPath();
  for (const r of zone.unsafe) ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = "rgba(214, 48, 49, " + (0.55 * alpha).toFixed(3) + ")";
  ctx.fillRect(0, 0, 1080, 1920);
  // diagonal hatch
  ctx.strokeStyle = "rgba(255,255,255," + (0.18 * alpha).toFixed(3) + ")";
  ctx.lineWidth = 3;
  for (let x = -1920; x < 1080; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 1920, 1920); ctx.stroke(); }
  ctx.restore();
}

function safePolygon(zone) {
  const L = zone.left, R = 1080 - zone.right, T = zone.top, B = 1920 - zone.bottom;
  // right edge can be narrower above the action column
  const col = zone.unsafe.find(r => r.ui === "actions" && r.x + r.w < 1080 - 1 ? false : r.ui === "actions");
  let upperRight = R, colTop = B;
  if (zone.id === "shorts") { upperRight = 1015; colTop = 710; }
  else if (zone.id === "tiktok") { upperRight = 960; colTop = 840; }
  else if (zone.id === "reels") { upperRight = 1015; colTop = 1152; }
  if (upperRight === R) return [[L, T], [R, T], [R, B], [L, B]];
  return [[L, T], [upperRight, T], [upperRight, colTop], [R, colTop], [R, B], [L, B]];
}

function drawSafeGuide(ctx, zone, alpha, forTemplate = false) {
  const pts = safePolygon(zone);
  ctx.save();
  ctx.globalAlpha = Math.max(0.35, alpha);
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.setLineDash([28, 18]);
  ctx.lineWidth = 14; ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = "#7fe3a1"; ctx.stroke();
  ctx.restore();

  // label
  const L = zone.left, T = zone.top;
  ctx.save();
  ctx.font = "800 40px system-ui, sans-serif";
  const text = "SAFE AREA";
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(15,42,51,0.82)";
  rr(ctx, L + 18, T + 18, tw + 36, 62, 14); ctx.fill();
  ctx.fillStyle = "#b9f5cd"; ctx.textBaseline = "middle";
  ctx.fillText(text, L + 36, T + 50);
  ctx.restore();
}

function drawGrid(ctx, W, H, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.3, alpha);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  for (const f of [1 / 3, 2 / 3]) {
    ctx.beginPath(); ctx.moveTo(W * f, 0); ctx.lineTo(W * f, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H * f); ctx.lineTo(W, H * f); ctx.stroke();
  }
  ctx.setLineDash([18, 14]);
  ctx.strokeStyle = "#9fdcf0"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(W / 2, H / 2 - 60); ctx.lineTo(W / 2, H / 2 + 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2 - 60, H / 2); ctx.lineTo(W / 2 + 60, H / 2); ctx.stroke();
  ctx.restore();
}

function drawZoneLabels(ctx, zone, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.5, alpha);
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tag = (text, x, y, vertical = false) => {
    ctx.save();
    ctx.translate(x, y);
    if (vertical) ctx.rotate(-Math.PI / 2);
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(60, 8, 8, 0.62)";
    rr(ctx, -tw / 2 - 18, -28, tw + 36, 56, 12); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(text, 0, 1);
    ctx.restore();
  };
  tag("Top bar area", 540, zone.top / 2 + 40 > zone.top - 30 ? zone.top / 2 : zone.top / 2 + 40);
  const bottomLabel = zone.id === "stories" ? "Reply bar area" : "Username, caption & audio area";
  tag(bottomLabel, 470, 1920 - zone.bottom / 2);
  ctx.restore();
}

/* ---------------- text boxes on canvas (exports) ---------------- */
function drawBoxesOnCanvas(ctx, scale = 1) {
  state.boxes.forEach((b, i) => {
    const bad = boxHits(b).length > 0;
    ctx.save();
    ctx.lineWidth = 8;
    ctx.strokeStyle = bad ? "#ff3b3b" : "#ffd27a";
    ctx.fillStyle = bad ? "rgba(255,59,59,0.18)" : "rgba(255,210,122,0.16)";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.font = "800 40px system-ui, sans-serif";
    const label = "Text " + (i + 1) + (bad ? " ⚠" : " ✓");
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = bad ? "#c62828" : "#1f4d3a";
    rr(ctx, b.x, Math.max(0, b.y - 58), tw + 30, 54, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textBaseline = "middle";
    ctx.fillText(label, b.x + 15, Math.max(0, b.y - 58) + 28);
    ctx.restore();
  });
}

/* ---------------- thumbnail drawing ---------------- */
function drawDurationBadge(ctx, W, H) {
  const s = W / 1920;
  const text = state.settings.durationText || "12:34";
  ctx.save();
  ctx.font = "700 " + Math.round(52 * s) + "px system-ui, sans-serif";
  const tw = ctx.measureText(text).width;
  const padX = 18 * s, h = 76 * s;
  const w = tw + padX * 2;
  const x = W - 30 * s - w, y = H - 26 * s - h;
  ctx.fillStyle = "rgba(0,0,0,0.8)";
  rr(ctx, x, y, w, h, 10 * s); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX, y + h / 2 + 2 * s);
  ctx.restore();
}
function drawThumbProgress(ctx, W, H) {
  const s = W / 1920;
  const h = Math.max(3, 14 * s);
  ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(0, H - h, W, h);
  ctx.fillStyle = "#e62117"; ctx.fillRect(0, H - h, W * 0.35, h);
}

function renderThumbCanvas(canvas, W, opts = {}) {
  const H = Math.round(W * 9 / 16);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.save();
  if (opts.squint) ctx.filter = "blur(" + Math.max(1.2, W / 110).toFixed(2) + "px)";
  if (state.media && state.media.kind === "image") {
    const m = state.media;
    const scale = Math.max(W / m.w, H / m.h);
    ctx.drawImage(m.el, (W - m.w * scale) / 2, (H - m.h * scale) / 2, m.w * scale, m.h * scale);
  } else if (state.media && state.media.kind === "video") {
    const m = state.media;
    const scale = Math.max(W / m.w, H / m.h);
    try { ctx.drawImage(m.el, (W - m.w * scale) / 2, (H - m.h * scale) / 2, m.w * scale, m.h * scale); } catch (e) {}
  } else {
    drawPlaceholder(ctx, W, H);
  }
  ctx.restore();
  if (state.settings.duration) drawDurationBadge(ctx, W, H);
  if (state.settings.progress) drawThumbProgress(ctx, W, H);
  return canvas;
}

function buildThumbGrid() {
  const grid = $("thumbGrid");
  grid.innerHTML = "";
  grid.classList.toggle("dark", state.settings.thumbBg === "dark");
  grid.classList.toggle("squint", state.settings.squint);
  for (const s of THUMB_SIZES) {
    const fig = document.createElement("figure");
    fig.className = "sz-thumb sz-thumb-" + s.id;
    fig.dataset.size = s.id;
    const frame = document.createElement("div");
    frame.className = "sz-thumb-frame";
    const c = document.createElement("canvas");
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", s.label + " thumbnail preview");
    const displayW = state.settings.squint ? Math.round(s.w * 0.6) : s.w;
    frame.style.width = displayW + "px";
    renderThumbCanvas(c, Math.max(240, s.w * 2), { squint: state.settings.squint });
    frame.appendChild(c);
    const meta = document.createElement("div");
    meta.className = "sz-thumb-meta";
    const title = document.createElement("p");
    title.className = "sz-thumb-title";
    title.textContent = state.settings.thumbTitle || "Your video title goes here";
    const sub = document.createElement("p");
    sub.className = "sz-thumb-sub";
    sub.textContent = "Channel name · 1.2K views · 2 days ago";
    meta.append(title, sub);
    const cap = document.createElement("figcaption");
    cap.textContent = s.label + " · " + s.note;
    if (s.id === "sidebar" || s.id === "tiny") {
      const row = document.createElement("div");
      row.className = "sz-thumb-row";
      row.append(frame, meta);
      fig.append(row, cap);
    } else {
      fig.append(frame, meta, cap);
    }
    grid.appendChild(fig);
  }
}

/* ---------------- main render ---------------- */
const canvas = $("previewCanvas");

function renderPreview() {
  const ctx = canvas.getContext("2d");
  if (isThumb()) {
    canvas.width = THUMB_W; canvas.height = THUMB_H;
    renderThumbCanvas(canvas, THUMB_W, { squint: state.settings.squint });
    // mark badge / progress areas lightly when text boxes exist
    if (state.boxes.length) {
      ctx.save();
      ctx.setLineDash([20, 14]); ctx.lineWidth = 6; ctx.strokeStyle = "#ff6b6b";
      for (const r of thumbUnsafe()) ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.restore();
    }
    drawBoxesOnCanvas(ctx);
    return;
  }
  canvas.width = FRAME_W; canvas.height = FRAME_H;
  const zone = ZONES[state.settings.mode];
  const a = state.settings.opacity / 100;
  drawMediaCover(ctx, FRAME_W, FRAME_H);
  if (state.settings.shade) drawUnsafeShading(ctx, zone, a);
  if (state.settings.ui) { drawUiMock(ctx, zone, Math.min(1, 0.35 + a * 0.65)); drawZoneLabels(ctx, zone, a); }
  if (state.settings.grid) drawGrid(ctx, FRAME_W, FRAME_H, a);
  if (state.settings.safe) drawSafeGuide(ctx, zone, a);
  drawBoxesOnCanvas(ctx);
}

/* ---------------- layout of DOM text boxes ---------------- */
function layoutBoxes() {
  const layer = $("boxLayer");
  const [W, H] = frameSize();
  const cr = canvas.getBoundingClientRect();
  const sr = $("stage").getBoundingClientRect();
  layer.style.left = (cr.left - sr.left) + "px";
  layer.style.top = (cr.top - sr.top) + "px";
  layer.style.width = cr.width + "px";
  layer.style.height = cr.height + "px";
  layer.querySelectorAll(".sz-box").forEach(el => {
    const b = state.boxes.find(x => x.id === Number(el.dataset.id));
    if (!b) return;
    el.style.left = (b.x / W * 100) + "%";
    el.style.top = (b.y / H * 100) + "%";
    el.style.width = (b.w / W * 100) + "%";
    el.style.height = (b.h / H * 100) + "%";
  });
}

function rebuildBoxLayer() {
  const layer = $("boxLayer");
  layer.innerHTML = "";
  state.boxes.forEach((b, i) => {
    const hits = boxHits(b);
    const el = document.createElement("div");
    el.className = "sz-box" + (hits.length ? " bad" : " ok") + (state.selected === b.id ? " selected" : "");
    el.dataset.id = b.id;
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Text box " + (i + 1) + (hits.length ? ", overlaps " + hits.join(", ") : ", inside the safe area") + ". Arrow keys move, Shift plus arrows resize, Delete removes.");
    el.innerHTML = '<span class="sz-box-label">Text ' + (i + 1) + (hits.length ? " ⚠" : " ✓") + '</span><span class="sz-box-handle" data-handle="1" aria-hidden="true"></span>';
    layer.appendChild(el);
  });
  layoutBoxes();
}

/* ---------------- checks & warnings ---------------- */
function updateChecks() {
  const list = $("boxList");
  list.innerHTML = "";
  const result = $("checkResult");
  const zoneName = isThumb() ? "thumbnail overlays" : ZONES[state.settings.mode].name;
  let bad = 0;
  state.boxes.forEach((b, i) => {
    const hits = boxHits(b);
    if (hits.length) bad++;
    const li = document.createElement("li");
    li.className = hits.length ? "bad" : "ok";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sz-boxitem";
    btn.dataset.id = b.id;
    btn.setAttribute("aria-pressed", state.selected === b.id ? "true" : "false");
    btn.innerHTML = '<strong>Text box ' + (i + 1) + '</strong> <span>' + (hits.length ? "⚠ Covered by the " + escapeHtml(hits.join(" and the ")) : "✓ Clear of overlays") + '</span>';
    btn.addEventListener("click", () => { state.selected = b.id; rebuildBoxLayer(); updateChecks(); const el = $("boxLayer").querySelector('[data-id="' + b.id + '"]'); if (el) el.focus({ preventScroll: true }); });
    const del = document.createElement("button");
    del.type = "button";
    del.className = "sz-boxdel";
    del.setAttribute("aria-label", "Remove text box " + (i + 1));
    del.textContent = "✕";
    del.addEventListener("click", () => removeBox(b.id));
    li.append(btn, del);
    list.appendChild(li);
  });
  if (!state.boxes.length) {
    result.className = "sz-check-result";
    result.textContent = "No text boxes yet. Draw or add one over your captions or titles to check them.";
  } else if (bad) {
    result.className = "sz-check-result bad";
    const details = state.boxes.map((b, i) => ({ b, i, hits: boxHits(b) })).filter(x => x.hits.length)
      .map(x => "Text box " + (x.i + 1) + " is covered by the " + x.hits.join(" and the ") + " (" + zoneName + ").");
    result.textContent = "⚠ " + bad + " of " + state.boxes.length + " text box" + (state.boxes.length === 1 ? "" : "es") + (bad === 1 ? " overlaps" : " overlap") + " an unsafe area. " + details.join(" ");
  } else {
    result.className = "sz-check-result ok";
    result.textContent = "✓ All " + state.boxes.length + " text box" + (state.boxes.length === 1 ? " is" : "es are") + " clear of the " + zoneName + " overlays.";
  }
  $("clearBoxesBtn").disabled = !state.boxes.length;
}

function escapeHtml(s) { return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function updateAspectWarning() {
  const el = $("aspectWarn");
  const m = state.media;
  if (!m) { el.hidden = true; return; }
  const msgs = [];
  if (isThumb()) {
    const ratio = m.w / m.h;
    if (Math.abs(ratio - 16 / 9) > 0.02) msgs.push("This file isn't 16:9 (" + m.w + " × " + m.h + "). It is cropped to fill the thumbnail frame here, and platforms may crop it differently.");
    if (m.w < 1280 || m.h < 720) msgs.push("This image is under 1280 × 720, the recommended thumbnail size, so it may look soft.");
    if (m.kind === "video") msgs.push("Thumbnails are usually images. A video frame is shown here for reference.");
  } else {
    const ratio = m.w / m.h;
    if (Math.abs(ratio - 9 / 16) > 0.02) msgs.push("This file isn't 9:16 (" + m.w + " × " + m.h + "). It is cropped to fill the vertical frame, the way most platforms fill the screen.");
  }
  el.hidden = !msgs.length;
  el.textContent = msgs.length ? "⚠ " + msgs.join(" ") : "";
}

function updateMargins() {
  const dl = $("marginList");
  dl.innerHTML = "";
  if (isThumb()) return;
  const z = ZONES[state.settings.mode];
  const rows = [["Top", z.top], ["Bottom", z.bottom], ["Left", z.left], ["Right (lower part)", z.right]];
  for (const [k, v] of rows) {
    const dt = document.createElement("dt"); dt.textContent = k;
    const dd = document.createElement("dd"); dd.textContent = v + " px";
    dl.append(dt, dd);
  }
  const note = document.createElement("p");
  note.className = "sz-margin-note";
  note.textContent = "Keep-clear margins on a 1080 × 1920 frame. " + z.source;
  dl.appendChild(note);
}

/* ---------------- mode & controls sync ---------------- */
function buildModes() {
  const group = $("modeGroup");
  const sel = $("modeSelect");
  group.innerHTML = ""; sel.innerHTML = "";
  for (const m of MODES) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sz-modebtn";
    b.dataset.mode = m.id;
    b.setAttribute("role", "radio");
    b.textContent = m.label;
    b.addEventListener("click", () => setMode(m.id));
    group.appendChild(b);
    const o = document.createElement("option");
    o.value = m.id; o.textContent = m.label;
    sel.appendChild(o);
  }
  group.addEventListener("keydown", (e) => {
    const idx = MODES.findIndex(m => m.id === state.settings.mode);
    let n = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (idx + 1) % MODES.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (idx - 1 + MODES.length) % MODES.length;
    if (n !== null) { e.preventDefault(); setMode(MODES[n].id); group.querySelector('[data-mode="' + MODES[n].id + '"]').focus(); }
  });
  sel.addEventListener("change", () => setMode(sel.value));
}

function setMode(id) {
  if (!MODES.some(m => m.id === id)) return;
  // Vertical and thumbnail frames use different pixel spaces, so clear text boxes when switching between them.
  if ((state.settings.mode === "thumb") !== (id === "thumb") && state.boxes.length) {
    state.boxes = [];
    state.selected = null;
  }
  state.settings.mode = id;
  saveSettings();
  updateAll();
}

function syncControls() {
  const s = state.settings;
  document.querySelectorAll(".sz-modebtn").forEach(b => {
    const on = b.dataset.mode === s.mode;
    b.classList.toggle("active", on);
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
  });
  $("modeSelect").value = s.mode;
  $("tgUi").checked = s.ui;
  $("tgShade").checked = s.shade;
  $("tgSafe").checked = s.safe;
  $("tgGrid").checked = s.grid;
  $("opacity").value = s.opacity;
  $("opacityVal").textContent = s.opacity + "%";
  $("thumbTitle").value = s.thumbTitle;
  $("durationText").value = s.durationText;
  $("tgDuration").checked = s.duration;
  $("tgProgress").checked = s.progress;
  $("tgSquint").checked = s.squint;
  document.querySelectorAll('input[name="thumbBg"]').forEach(r => { r.checked = r.value === s.thumbBg; });

  const t = isThumb();
  $("guideToggles").hidden = t;
  $("thumbOptions").hidden = !t;
  $("thumbGrid").hidden = !t;
  $("stage").hidden = false;
  $("unofficialNote").hidden = t;
  document.documentElement.classList.toggle("sz-thumb-mode", t);
  $("guideBtn").textContent = t ? "↓ Transparent guide 1920 × 1080 (PNG)" : "↓ Transparent guide 1080 × 1920 (PNG)";
  $("exportHint").textContent = t
    ? "The guide is a transparent 1920 × 1080 overlay marking the duration badge and progress bar areas, to drop on a top layer in your editor."
    : "The guide is a transparent 1080 × 1920 overlay for " + ZONES[s.mode].name + ", to drop on a top track in your editor as a guide layer. Hide or delete it before exporting.";
  const vb = $("videoBar");
  if (state.media && state.media.kind === "video") vb.hidden = false;
}

function updateAll() {
  syncControls();
  renderPreview();
  if (isThumb()) buildThumbGrid();
  rebuildBoxLayer();
  updateChecks();
  updateAspectWarning();
  updateMargins();
  if (mobileApi) mobileApi.update();
}

/* ---------------- text box interactions ---------------- */
function addBox(b) {
  const [W, H] = frameSize();
  const box = b || (isThumb()
    ? { x: 560, y: 420, w: 800, h: 220 }
    : { x: 240, y: 820, w: 600, h: 200 });
  const nb = { id: state.nextId++, x: clamp(box.x, 0, W - 40), y: clamp(box.y, 0, H - 40), w: Math.max(40, box.w), h: Math.max(40, box.h) };
  state.boxes.push(nb);
  state.selected = nb.id;
  renderPreview(); rebuildBoxLayer(); updateChecks();
  if (mobileApi) mobileApi.update();
  return nb;
}
function removeBox(id) {
  state.boxes = state.boxes.filter(b => b.id !== id);
  if (state.selected === id) state.selected = null;
  renderPreview(); rebuildBoxLayer(); updateChecks();
}

function pointerToFrame(e) {
  const cr = canvas.getBoundingClientRect();
  const [W, H] = frameSize();
  return { x: (e.clientX - cr.left) / cr.width * W, y: (e.clientY - cr.top) / cr.height * H };
}

let drag = null;
const layer = $("boxLayer");
layer.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  const boxEl = e.target.closest(".sz-box");
  const p = pointerToFrame(e);
  if (boxEl) {
    const b = state.boxes.find(x => x.id === Number(boxEl.dataset.id));
    state.selected = b.id;
    const handle = !!e.target.closest(".sz-box-handle");
    drag = { type: handle ? "resize" : "move", id: b.id, sx: p.x, sy: p.y, ox: b.x, oy: b.y, ow: b.w, oh: b.h, pid: e.pointerId };
    layer.setPointerCapture(e.pointerId);
    rebuildBoxLayer(); updateChecks();
    const again = layer.querySelector('[data-id="' + b.id + '"]');
    if (again) again.focus({ preventScroll: true });
  } else {
    drag = { type: "draw", sx: p.x, sy: p.y, pid: e.pointerId, box: null };
    layer.setPointerCapture(e.pointerId);
  }
  e.preventDefault();
});
layer.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.pid) return;
  const p = pointerToFrame(e);
  const [W, H] = frameSize();
  if (drag.type === "move") {
    const b = state.boxes.find(x => x.id === drag.id);
    b.x = clamp(drag.ox + p.x - drag.sx, 0, W - b.w);
    b.y = clamp(drag.oy + p.y - drag.sy, 0, H - b.h);
  } else if (drag.type === "resize") {
    const b = state.boxes.find(x => x.id === drag.id);
    b.w = clamp(drag.ow + p.x - drag.sx, 40, W - b.x);
    b.h = clamp(drag.oh + p.y - drag.sy, 40, H - b.y);
  } else if (drag.type === "draw") {
    const x = Math.min(drag.sx, p.x), y = Math.min(drag.sy, p.y);
    const w = Math.abs(p.x - drag.sx), h = Math.abs(p.y - drag.sy);
    if (!drag.box && (w > 30 || h > 30)) drag.box = addBox({ x, y, w: Math.max(40, w), h: Math.max(40, h) });
    if (drag.box) {
      drag.box.x = clamp(x, 0, W); drag.box.y = clamp(y, 0, H);
      drag.box.w = clamp(w, 40, W - drag.box.x); drag.box.h = clamp(h, 40, H - drag.box.y);
    }
  }
  renderPreview(); rebuildBoxLayer(); updateChecks();
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  if (drag.type === "draw" && !drag.box) { state.selected = null; rebuildBoxLayer(); }
  drag = null;
  if (mobileApi) mobileApi.update();
}
layer.addEventListener("pointerup", endDrag);
layer.addEventListener("pointercancel", endDrag);

layer.addEventListener("keydown", (e) => {
  const boxEl = e.target.closest(".sz-box");
  if (!boxEl) return;
  const b = state.boxes.find(x => x.id === Number(boxEl.dataset.id));
  if (!b) return;
  const [W, H] = frameSize();
  const step = e.altKey ? 4 : 20;
  let handled = true;
  if (e.key === "Delete" || e.key === "Backspace") { removeBox(b.id); canvas.focus({ preventScroll: true }); }
  else if (e.key.startsWith("Arrow")) {
    const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    if (e.shiftKey) { b.w = clamp(b.w + dx, 40, W - b.x); b.h = clamp(b.h + dy, 40, H - b.y); }
    else { b.x = clamp(b.x + dx, 0, W - b.w); b.y = clamp(b.y + dy, 0, H - b.h); }
  } else if (e.key === "Escape") { state.selected = null; }
  else handled = false;
  if (handled) {
    e.preventDefault();
    if (state.boxes.includes(b)) { state.selected = b.id; renderPreview(); rebuildBoxLayer(); updateChecks(); const again = layer.querySelector('[data-id="' + b.id + '"]'); if (again) again.focus({ preventScroll: true }); }
  }
});
layer.addEventListener("focusin", (e) => {
  const boxEl = e.target.closest(".sz-box");
  if (boxEl && state.selected !== Number(boxEl.dataset.id)) { state.selected = Number(boxEl.dataset.id); rebuildBoxLayer(); updateChecks(); const again = layer.querySelector('[data-id="' + boxEl.dataset.id + '"]'); if (again) again.focus({ preventScroll: true }); }
});

$("addBoxBtn").addEventListener("click", () => {
  const n = state.boxes.length;
  const [W] = frameSize();
  addBox(isThumb() ? { x: 560 + n * 40, y: 420 + n * 40, w: 800, h: 220 } : { x: 240 + n * 30, y: 820 + n * 60, w: 600, h: 200 });
});
$("clearBoxesBtn").addEventListener("click", () => { state.boxes = []; state.selected = null; renderPreview(); rebuildBoxLayer(); updateChecks(); if (mobileApi) mobileApi.update(); });

/* ---------------- video controls ---------------- */
const video = $("mediaVideo");
function updateSeek() {
  if (!state.media || state.media.kind !== "video") return;
  const d = video.duration || 0;
  $("seekBar").value = d ? Math.round(video.currentTime / d * 1000) : 0;
  $("timeLabel").textContent = fmtTime(video.currentTime) + " / " + fmtTime(d);
  $("seekBar").setAttribute("aria-valuetext", fmtTime(video.currentTime) + " of " + fmtTime(d));
}
$("playBtn").addEventListener("click", () => {
  if (!state.media || state.media.kind !== "video") return;
  if (video.paused) video.play().catch(() => {}); else video.pause();
});
video.addEventListener("play", () => { $("playBtn").textContent = "❚❚ Pause"; $("playBtn").setAttribute("aria-label", "Pause video"); loop(); });
video.addEventListener("pause", () => { $("playBtn").textContent = "▶ Play"; $("playBtn").setAttribute("aria-label", "Play video"); renderPreview(); });
video.addEventListener("timeupdate", updateSeek);
video.addEventListener("seeked", () => { updateSeek(); renderPreview(); if (isThumb()) buildThumbGrid(); });
video.addEventListener("loadedmetadata", updateSeek);
$("seekBar").addEventListener("input", () => {
  if (!state.media || state.media.kind !== "video" || !video.duration) return;
  video.currentTime = Number($("seekBar").value) / 1000 * video.duration;
  renderPreview();
});
$("muteBtn").addEventListener("click", () => {
  video.muted = !video.muted;
  $("muteBtn").textContent = video.muted ? "🔇" : "🔊";
  $("muteBtn").setAttribute("aria-pressed", video.muted ? "true" : "false");
  $("muteBtn").setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
});
let looping = false;
function loop() {
  if (looping) return;
  looping = true;
  const step = () => {
    if (!state.media || state.media.kind !== "video" || video.paused) { looping = false; return; }
    renderPreview();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------- exports ---------------- */
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const toBlob = (c) => new Promise(res => c.toBlob(res, "image/png"));

function snapshotName() {
  return isThumb() ? "thumbnail-preview-sizes.png" : "safe-zone-preview-" + state.settings.mode + ".png";
}
function guideName() {
  return isThumb() ? "thumbnail-guide-1920x1080.png" : "safe-zone-guide-" + state.settings.mode + "-1080x1920.png";
}

async function exportSnapshot() {
  const c = document.createElement("canvas");
  if (!isThumb()) {
    c.width = FRAME_W; c.height = FRAME_H;
    const ctx = c.getContext("2d");
    const zone = ZONES[state.settings.mode];
    const a = state.settings.opacity / 100;
    drawMediaCover(ctx, FRAME_W, FRAME_H);
    if (state.settings.shade) drawUnsafeShading(ctx, zone, a);
    if (state.settings.ui) { drawUiMock(ctx, zone, Math.min(1, 0.35 + a * 0.65)); drawZoneLabels(ctx, zone, a); }
    if (state.settings.grid) drawGrid(ctx, FRAME_W, FRAME_H, a);
    if (state.settings.safe) drawSafeGuide(ctx, zone, a);
    drawBoxesOnCanvas(ctx);
    // footer strip label
    ctx.save();
    ctx.font = "700 30px system-ui, sans-serif";
    ctx.textAlign = "right"; ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(zone.name + " · unofficial guide", 1060, 1896);
    ctx.restore();
  } else {
    // compose the size grid
    const ctx = c.getContext("2d");
    const dark = state.settings.thumbBg === "dark";
    const W = 1600, PAD = 48, GAP = 40;
    const ink = dark ? "#f1f1f1" : "#0f0f0f", soft = dark ? "#aaaaaa" : "#606060";
    const title = state.settings.thumbTitle || "Your video title goes here";
    const sq = state.settings.squint;
    const dw = (w) => sq ? Math.round(w * 0.6) : w;
    const dh = (w) => Math.round(dw(w) * 9 / 16);
    const place = (x, y, w) => {
      const t = document.createElement("canvas");
      renderThumbCanvas(t, Math.max(240, w * 2), { squint: sq });
      ctx.drawImage(t, x, y, dw(w), dh(w));
    };
    const searchW = 640, homeW = 360, mobW = 390, sideW = 168, tinyW = 120;
    const row1H = 34 + Math.max(dh(searchW), 150);
    const row2H = 34 + Math.max(dh(homeW) + 130, dh(mobW) + 130);
    const row3H = 34 + Math.max(dh(sideW), 70) + 44 + dh(tinyW) + 40;
    c.width = W;
    c.height = 120 + row1H + 40 + row2H + 40 + row3H + PAD;
    ctx.fillStyle = dark ? "#0f0f0f" : "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.textBaseline = "top";
    ctx.fillStyle = ink; ctx.font = "800 44px system-ui, sans-serif";
    ctx.fillText("Thumbnail preview at real sizes", PAD, 36);
    const meta = (x, y, w, titlePx, subPx) => {
      ctx.fillStyle = ink; ctx.font = "700 " + titlePx + "px system-ui, sans-serif";
      wrapText(ctx, title, x, y, w, Math.round(titlePx * 1.25), 2);
      ctx.fillStyle = soft; ctx.font = "500 " + subPx + "px system-ui, sans-serif";
      ctx.fillText("Channel name · 1.2K views · 2 days ago", x, y + Math.round(titlePx * 2.6));
    };
    const cap = (text, x, y) => { ctx.fillStyle = soft; ctx.font = "600 22px system-ui, sans-serif"; ctx.fillText(text, x, y); };

    let y = 120;
    cap("Search result · 500 × 281", PAD, y);
    y += 34;
    place(PAD, y, searchW);
    meta(PAD + dw(searchW) + GAP, y + 6, W - PAD * 2 - dw(searchW) - GAP, 34, 26);
        y += row1H + 40;

    let x = PAD;
    cap("Home grid (desktop) · 360 × 202", x, y);
    y += 34;
    place(x, y, homeW);
    meta(x, y + dh(homeW) + 12, dw(homeW), 26, 20);
        x += Math.max(dw(homeW), homeW) + GAP + 20;
    cap("Mobile feed · full width", x, y - 34);
    place(x, y, mobW);
    meta(x, y + dh(mobW) + 12, dw(mobW), 26, 20);
        x += Math.max(dw(mobW), mobW) + GAP + 20;
    cap("Suggested sidebar · 168 × 94", x, y - 34);
    place(x, y, sideW);
    meta(x + dw(sideW) + 14, y, W - PAD - x - dw(sideW) - 14, 22, 17);
    
    const yt = y + Math.max(dh(sideW), 70) + 44;
    cap("Tiny (playlists, history) · 120 × 68", x, yt - 32);
    place(x, yt, tinyW);
    meta(x + dw(tinyW) + 14, yt, W - PAD - x - dw(tinyW) - 14, 18, 15);
    
    const blob = await toBlob(c);
  downloadBlob(blob, snapshotName());
    setStatus("exportStatus", "Saved " + snapshotName() + " (" + c.width + " × " + c.height + ").");
    return;
  }
  const blob = await toBlob(c);
  downloadBlob(blob, snapshotName());
  setStatus("exportStatus", "Saved " + snapshotName() + " (" + c.width + " × " + c.height + ").");
}

function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
  const words = text.split(/\s+/);
  let line = "", lines = [];
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  lines = lines.slice(0, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
}

async function exportGuide() {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!isThumb()) {
    c.width = FRAME_W; c.height = FRAME_H;
    ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    const zone = ZONES[state.settings.mode];
    // translucent unsafe shading
    ctx.save();
    ctx.beginPath();
    for (const r of zone.unsafe) ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.fillStyle = "rgba(214, 48, 49, 0.38)";
    ctx.fillRect(0, 0, FRAME_W, FRAME_H);
    ctx.restore();
    // outlines of unsafe regions
    ctx.save();
    ctx.strokeStyle = "rgba(255, 80, 80, 0.9)"; ctx.lineWidth = 4;
    for (const r of zone.unsafe) ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    ctx.restore();
    drawSafeGuide(ctx, zone, 1, true);
    drawGrid(ctx, FRAME_W, FRAME_H, 0.6);
    // labels with backing so they read on any footage
    ctx.save();
    ctx.font = "800 36px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const tag = (text, x, y) => {
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = "rgba(15,42,51,0.8)";
      rr(ctx, x - tw / 2 - 18, y - 30, tw + 36, 60, 12); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(text, x, y + 1);
    };
    tag(zone.name + " · unofficial safe-zone guide", 540, zone.top / 2 - 30);
    tag("Top: keep clear " + zone.top + " px", 540, zone.top / 2 + 50);
    tag("Bottom: keep clear " + zone.bottom + " px", 470, 1920 - zone.bottom / 2);
    ctx.restore();
  } else {
    c.width = THUMB_W; c.height = THUMB_H;
    ctx.clearRect(0, 0, THUMB_W, THUMB_H);
    // title-safe margin guide (5%)
    ctx.save();
    ctx.setLineDash([30, 20]); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(127, 227, 161, 0.95)";
    ctx.strokeRect(96, 54, THUMB_W - 192, THUMB_H - 108);
    ctx.restore();
    drawGrid(ctx, THUMB_W, THUMB_H, 0.5);
    const b = THUMB_BADGE;
    ctx.fillStyle = "rgba(214, 48, 49, 0.45)"; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = "rgba(255,80,80,0.95)"; ctx.lineWidth = 5; ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.font = "800 34px system-ui, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("Duration badge", b.x + b.w / 2, b.y + b.h / 2);
    const p = THUMB_PROGRESS;
    ctx.fillStyle = "rgba(230, 33, 23, 0.7)"; ctx.fillRect(p.x, p.y - 6, p.w, p.h + 6);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(15,42,51,0.8)"; rr(ctx, 120, 80, 760, 64, 12); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 36px system-ui, sans-serif"; ctx.textBaseline = "middle";
    ctx.fillText("Thumbnail guide 1920 × 1080 · unofficial", 140, 113);
  }
  const blob = await toBlob(c);
  downloadBlob(blob, guideName());
  setStatus("exportStatus", "Saved " + guideName() + " (" + c.width + " × " + c.height + ", transparent).");
}

$("snapshotBtn").addEventListener("click", () => exportSnapshot().catch(() => setStatus("exportStatus", "Sorry, the snapshot couldn't be created.")));
$("guideBtn").addEventListener("click", () => exportGuide().catch(() => setStatus("exportStatus", "Sorry, the guide couldn't be created.")));

/* ---------------- input wiring ---------------- */
const fileInput = $("fileInput");
$("pickBtn").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); fileInput.value = ""; });
const drop = $("dropZone");
["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("dragover"); }));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("dragover"); }));
drop.addEventListener("drop", (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) loadFile(f); });
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => { e.preventDefault(); if (drop.contains(e.target)) return; const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) loadFile(f); });
window.addEventListener("paste", (e) => {
  const items = e.clipboardData ? Array.from(e.clipboardData.items) : [];
  const it = items.find(i => i.kind === "file" && (/^(image|video)\//.test(i.type)));
  if (it) { const f = it.getAsFile(); if (f) loadFile(f); }
});

const bind = (id, key, prop = "checked") => $(id).addEventListener("change", () => { state.settings[key] = $(id)[prop]; saveSettings(); updateAll(); });
bind("tgUi", "ui"); bind("tgShade", "shade"); bind("tgSafe", "safe"); bind("tgGrid", "grid");
bind("tgDuration", "duration"); bind("tgProgress", "progress"); bind("tgSquint", "squint");
$("opacity").addEventListener("input", () => { state.settings.opacity = Number($("opacity").value); saveSettings(); updateAll(); });
$("thumbTitle").addEventListener("input", () => { state.settings.thumbTitle = $("thumbTitle").value; saveSettings(); if (isThumb()) buildThumbGrid(); });
$("durationText").addEventListener("input", () => { state.settings.durationText = $("durationText").value.slice(0, 8); saveSettings(); updateAll(); });
document.querySelectorAll('input[name="thumbBg"]').forEach(r => r.addEventListener("change", () => { if (r.checked) { state.settings.thumbBg = r.value; saveSettings(); updateAll(); } }));

$("clearSettingsBtn").addEventListener("click", () => {
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  state.settings = { ...DEFAULTS };
  updateAll();
  $("clearSettingsStatus").textContent = "Saved settings cleared.";
});

window.addEventListener("resize", () => { syncControls(); layoutBoxes(); });
if (window.ResizeObserver) new ResizeObserver(() => layoutBoxes()).observe($("stage"));

/* ---------------- init ---------------- */
let mobileApi = null;
loadSettings();
buildModes();
updateAll();
mobileApi = initMobile({
  state,
  setMode,
  updateAll,
  hasMedia: () => !!state.media,
  snapshot: () => $("snapshotBtn").click(),
  guide: () => $("guideBtn").click(),
});
updateAll();

// Debug/testing hook (read-only helpers)
window.__safezone = { state, ZONES, boxHits };
