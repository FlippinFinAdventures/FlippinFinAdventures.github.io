// Flippin Fin Privacy Image Scrubber & Resizer — 100% client-side. Photos never leave the device.
import { readMetadata, metadataCount, stripContainer, detectType } from "./meta.js";
import { zipSync } from "./vendor/fflate.js";
import { initMobile } from "./mobile.js";

const STORE_KEY = "ff_privacy_scrubber_v1";
const $ = (id) => document.getElementById(id);

const PRESETS = [
  { id: "yt", name: "YouTube Thumbnail", w: 1280, h: 720 },
  { id: "short", name: "Shorts / Reels / TikTok", w: 1080, h: 1920 },
  { id: "square", name: "Instagram Square", w: 1080, h: 1080 },
  { id: "portrait", name: "Instagram Portrait", w: 1080, h: 1350 },
  { id: "x", name: "X / Twitter", w: 1600, h: 900 },
  { id: "og", name: "Website / OG", w: 1200, h: 630 },
  { id: "original", name: "Original size", w: 0, h: 0 },
  { id: "custom", name: "Custom size", w: 0, h: 0 },
];

const DEFAULTS = {
  preset: "yt", customW: 1280, customH: 720, fit: "crop", padBg: "color", padColor: "#0f2a33",
  format: "jpeg", quality: 90, nameMode: "numbered", prefix: "", redactStyle: "blur", redactStrength: 70,
};

const settings = loadSettings();
const items = [];
let selectedId = null;
let nextId = 1;
let viewMode = "output"; // output | redact
let drawState = null;
let mobileUI = null;

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { ...DEFAULTS };
    const s = JSON.parse(raw);
    const out = { ...DEFAULTS };
    for (const k of Object.keys(DEFAULTS)) if (k in s && typeof s[k] === typeof DEFAULTS[k]) out[k] = s[k];
    if (!PRESETS.some((p) => p.id === out.preset)) out.preset = DEFAULTS.preset;
    return out;
  } catch { return { ...DEFAULTS }; }
}
function saveSettings() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch {}
}

const selected = () => items.find((it) => it.id === selectedId) || null;
const fmtBytes = (n) => (n < 1024 ? n + " B" : n < 1024 * 1024 ? (n / 1024).toFixed(1) + " KB" : (n / (1024 * 1024)).toFixed(2) + " MB");
const extFor = (f) => (f === "jpeg" ? "jpg" : f);
const mimeFor = (f) => "image/" + f;

// ---------------- decoding & orientation ----------------
function orientDims(w, h, o) { return o >= 5 && o <= 8 ? { w: h, h: w } : { w, h }; }

function applyOrientation(src, o) {
  const w = src.width, h = src.height;
  if (!o || o === 1) return src;
  const swap = o >= 5 && o <= 8;
  const c = document.createElement("canvas");
  c.width = swap ? h : w;
  c.height = swap ? w : h;
  const ctx = c.getContext("2d");
  switch (o) {
    case 2: ctx.transform(-1, 0, 0, 1, w, 0); break;
    case 3: ctx.transform(-1, 0, 0, -1, w, h); break;
    case 4: ctx.transform(1, 0, 0, -1, 0, h); break;
    case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
    case 6: ctx.transform(0, 1, -1, 0, h, 0); break;
    case 7: ctx.transform(0, -1, -1, 0, h, w); break;
    case 8: ctx.transform(0, -1, 1, 0, 0, w); break;
  }
  ctx.drawImage(src, 0, 0);
  return c;
}

async function decodeBitmap(blob) {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(blob, { imageOrientation: "none" }); } catch {}
    try { return await createImageBitmap(blob); } catch {}
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

// Returns an upright canvas of the source pixels.
async function decodeUpright(blob, meta) {
  const bmp = await decodeBitmap(blob);
  const bw = bmp.width || bmp.naturalWidth, bh = bmp.height || bmp.naturalHeight;
  const o = meta.orientation || 1;
  const raw = document.createElement("canvas");
  let srcW = bw, srcH = bh;
  // Stored (unrotated) size from EXIF if available
  const stored = meta.storedSize;
  let alreadyOriented = false;
  if (o >= 5 && o <= 8 && stored && bw === stored.h && bh === stored.w && stored.w !== stored.h) alreadyOriented = true;
  raw.width = bw; raw.height = bh;
  raw.getContext("2d").drawImage(bmp, 0, 0);
  if (bmp.close) bmp.close();
  if (alreadyOriented) return raw;
  return applyOrientation(raw, o);
}

function jpegStoredSize(b) {
  let p = 2;
  while (p + 9 < b.length) {
    if (b[p] !== 0xff) { p++; continue; }
    const m = b[p + 1];
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { p += 2; continue; }
    if (m === 0xda || m === 0xd9) break;
    const len = (b[p + 2] << 8) | b[p + 3];
    if ((m >= 0xc0 && m <= 0xcf) && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { h: (b[p + 5] << 8) | b[p + 6], w: (b[p + 7] << 8) | b[p + 8] };
    }
    p += 2 + len;
  }
  return null;
}

// ---------------- loading ----------------
async function addFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const msgs = $("loadMessages");
  let added = 0;
  for (const file of files) {
    $("loadStatus").textContent = "Reading " + (added + 1) + " of " + files.length + "…";
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const type = detectType(buf);
      if (!["jpeg", "png", "webp", "heic", "avif", "gif"].includes(type)) {
        addMsg(msgs, "\"" + safeName(file.name) + "\" isn't a supported image. Please use JPG, PNG, or WebP.");
        continue;
      }
      let meta;
      try { meta = await readMetadata(buf); } catch { meta = { type, orientation: 1, fields: [], gps: null }; }
      if (type === "jpeg") meta.storedSize = jpegStoredSize(buf);
      const blob = new Blob([buf], { type: file.type || mimeFor(type === "jpeg" ? "jpeg" : type) });
      let canvas;
      try {
        canvas = await decodeUpright(blob, meta);
      } catch (e) {
        if (type === "heic") addMsg(msgs, "This browser can't open HEIC photos (\"" + safeName(file.name) + "\"). Please export or convert it to JPG first, then add it again.");
        else addMsg(msgs, "Couldn't open \"" + safeName(file.name) + "\". The file may be damaged or use an unsupported format.");
        continue;
      }
      const it = {
        id: nextId++, canvas, width: canvas.width, height: canvas.height, meta,
        origType: type, origBytes: buf.length, redactions: [], focal: { x: 0.5, y: 0.5 },
        thumbUrl: null, result: null,
      };
      it.thumbUrl = canvas.toDataURL("image/jpeg", 0.6);
      if (meta.thumbnail) it.exifThumbUrl = URL.createObjectURL(new Blob([meta.thumbnail], { type: "image/jpeg" }));
      items.push(it);
      selectedId = it.id;
      added++;
    } catch (e) {
      addMsg(msgs, "Couldn't read \"" + safeName(file.name) + "\".");
    }
  }
  $("loadStatus").textContent = added ? "Added " + added + " photo" + (added === 1 ? "" : "s") + ". Original file names are not kept in downloads." : "";
  renderAll();
}

function safeName(n) { return String(n || "file").replace(/[<>&"]/g, "").slice(0, 60); }
function addMsg(ul, text) {
  const li = document.createElement("li");
  li.textContent = text;
  ul.appendChild(li);
}

// ---------------- rendering pipeline ----------------
function targetSize(it) {
  const p = PRESETS.find((x) => x.id === settings.preset) || PRESETS[0];
  if (p.id === "original") return { w: it.width, h: it.height, original: true };
  if (p.id === "custom") return { w: clampDim(settings.customW), h: clampDim(settings.customH) };
  return { w: p.w, h: p.h };
}
function clampDim(v) { v = Math.round(Number(v) || 0); return Math.max(16, Math.min(10000, v)); }

function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

// Source with redactions burned in.
function redactedSource(it) {
  if (!it.redactions.length) return it.canvas;
  const c = makeCanvas(it.width, it.height);
  const ctx = c.getContext("2d");
  ctx.drawImage(it.canvas, 0, 0);
  for (const r of it.redactions) applyRedaction(ctx, it.canvas, r, it.width, it.height);
  return c;
}

function applyRedaction(ctx, src, r, W, H) {
  let x = Math.round(r.x * W), y = Math.round(r.y * H);
  let w = Math.round(r.w * W), h = Math.round(r.h * H);
  x = Math.max(0, x); y = Math.max(0, y);
  w = Math.min(W - x, w); h = Math.min(H - y, h);
  if (w < 1 || h < 1) return;
  const s = Math.max(0.1, Math.min(1, r.strength / 100));
  const m = Math.min(w, h); // strength is relative to the box, so small plates get hidden too
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (r.style === "pixelate") {
    // 10% -> ~14 blocks across the short side, 100% -> ~3 big blocks
    const blocks = Math.max(2, Math.round(14 - 11 * s));
    const block = Math.max(3, m / blocks);
    const sw = Math.max(1, Math.round(w / block)), sh = Math.max(1, Math.round(h / block));
    const tmp = makeCanvas(sw, sh);
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(src, x, y, w, h, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, sw, sh, x, y, w, h);
    ctx.imageSmoothingEnabled = true;
  } else {
    // Sample only inside the box (so outside pixels never bleed in), shrink heavily, then scale back up.
    const radius = Math.max(2, m * (0.04 + 0.2 * s));
    const scale = Math.max(1, radius / 2);
    const tmp = makeCanvas(Math.max(1, Math.round(w / scale)), Math.max(1, Math.round(h / scale)));
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(src, x, y, w, h, 0, 0, tmp.width, tmp.height);
    // second shrink pass averages further
    const t2 = makeCanvas(Math.max(1, Math.round(tmp.width / 2)), Math.max(1, Math.round(tmp.height / 2)));
    const t2c = t2.getContext("2d");
    t2c.imageSmoothingQuality = "high";
    t2c.drawImage(tmp, 0, 0, t2.width, t2.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // overdraw slightly so the smoothed edge stays inside the clip without fading
    ctx.drawImage(t2, 0, 0, t2.width, t2.height, x, y, w, h);
  }
  ctx.restore();
}

function renderOutput(it) {
  const t = targetSize(it);
  const src = redactedSource(it);
  const out = makeCanvas(t.w, t.h);
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const fillBg = () => {
    if (settings.format === "jpeg" || settings.padBg === "color") {
      ctx.fillStyle = settings.format === "jpeg" && settings.fit !== "pad" ? "#ffffff" : settings.padColor;
      if (settings.fit === "pad" || settings.format !== "png") { ctx.fillStyle = settings.padColor; ctx.fillRect(0, 0, t.w, t.h); }
    }
  };
  if (t.original) {
    if (settings.format === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, t.w, t.h); }
    ctx.drawImage(src, 0, 0);
    return out;
  }
  const fit = settings.fit;
  if (fit === "stretch") {
    if (settings.format === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, t.w, t.h); }
    ctx.drawImage(src, 0, 0, it.width, it.height, 0, 0, t.w, t.h);
  } else if (fit === "pad") {
    if (settings.padBg === "blur") {
      const sc = Math.max(t.w / it.width, t.h / it.height) * 1.1;
      const bw = it.width * sc, bh = it.height * sc;
      ctx.save();
      ctx.filter = "blur(" + Math.max(8, Math.round(Math.min(t.w, t.h) * 0.04)) + "px)";
      ctx.drawImage(src, (t.w - bw) / 2, (t.h - bh) / 2, bw, bh);
      ctx.restore();
      ctx.fillStyle = "rgba(15, 42, 51, 0.18)";
      ctx.fillRect(0, 0, t.w, t.h);
    } else {
      ctx.fillStyle = settings.padColor;
      ctx.fillRect(0, 0, t.w, t.h);
    }
    const sc = Math.min(t.w / it.width, t.h / it.height);
    const dw = it.width * sc, dh = it.height * sc;
    drawScaled(ctx, src, 0, 0, it.width, it.height, (t.w - dw) / 2, (t.h - dh) / 2, dw, dh);
  } else {
    // crop to fill around focal point
    if (settings.format === "jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, t.w, t.h); }
    const cr = cropRect(it, t);
    drawScaled(ctx, src, cr.x, cr.y, cr.w, cr.h, 0, 0, t.w, t.h);
  }
  void fillBg;
  return out;
}

// High-quality downscale in steps to avoid aliasing.
function drawScaled(ctx, src, sx, sy, sw, sh, dx, dy, dw, dh) {
  let cur = src, cx = sx, cy = sy, cw = sw, ch = sh;
  while (cw / 2 >= dw && ch / 2 >= dh && cw > 2 && ch > 2) {
    const tmp = makeCanvas(Math.max(1, Math.round(cw / 2)), Math.max(1, Math.round(ch / 2)));
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(cur, cx, cy, cw, ch, 0, 0, tmp.width, tmp.height);
    cur = tmp; cx = 0; cy = 0; cw = tmp.width; ch = tmp.height;
  }
  ctx.drawImage(cur, cx, cy, cw, ch, dx, dy, dw, dh);
}

function cropRect(it, t) {
  const targetRatio = t.w / t.h;
  const srcRatio = it.width / it.height;
  let cw, ch;
  if (srcRatio > targetRatio) { ch = it.height; cw = ch * targetRatio; }
  else { cw = it.width; ch = cw / targetRatio; }
  let x = it.focal.x * it.width - cw / 2;
  let y = it.focal.y * it.height - ch / 2;
  x = Math.max(0, Math.min(it.width - cw, x));
  y = Math.max(0, Math.min(it.height - ch, y));
  return { x, y, w: cw, h: ch };
}

function canvasToBlob(canvas, format, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), mimeFor(format), format === "png" ? undefined : quality / 100);
  });
}

async function encodeClean(it) {
  const canvas = renderOutput(it);
  let blob = await canvasToBlob(canvas, settings.format, settings.quality);
  let actual = settings.format;
  if (blob.type && blob.type !== mimeFor(settings.format)) actual = blob.type.replace("image/", "");
  const bytes = stripContainer(new Uint8Array(await blob.arrayBuffer()));
  const check = await readMetadata(bytes);
  return { bytes, format: actual, width: canvas.width, height: canvas.height, metaLeft: metadataCount(check), check };
}

// ---------------- file names ----------------
function cleanPrefix(s) {
  return String(s || "").normalize("NFKD").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}
function outputName(index, total, format) {
  const digits = Math.max(2, String(total).length);
  const num = String(index + 1).padStart(digits, "0");
  let base = "image";
  if (settings.nameMode === "prefix") base = cleanPrefix(settings.prefix) || "image";
  return base + "-" + num + "." + extFor(format);
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------------- UI rendering ----------------
function renderAll() {
  const has = items.length > 0;
  $("filesSection").hidden = !has;
  $("settingsSection").hidden = !has;
  if (has && !selected()) selectedId = items[0].id;
  renderFileList();
  renderSettings();
  renderStage();
  renderReport();
  scheduleEstimate();
  if (mobileUI) mobileUI.update();
}

function renderFileList() {
  const ul = $("fileList");
  ul.innerHTML = "";
  items.forEach((it, i) => {
    const li = document.createElement("li");
    li.className = "ps-file";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ps-file-btn" + (it.id === selectedId ? " selected" : "");
    btn.setAttribute("aria-pressed", it.id === selectedId ? "true" : "false");
    btn.dataset.id = it.id;
    const img = document.createElement("img");
    img.src = it.thumbUrl; img.alt = "";
    const txt = document.createElement("span");
    const nm = document.createElement("span");
    nm.className = "ps-file-name";
    nm.textContent = "Photo " + (i + 1);
    const mt = document.createElement("span");
    mt.className = "ps-file-meta";
    mt.textContent = it.width + "×" + it.height + " · " + it.origType.toUpperCase() + " · " + fmtBytes(it.origBytes);
    txt.append(nm, mt);
    const flag = document.createElement("span");
    const n = metadataCount(it.meta);
    if (it.meta.gps) { flag.className = "ps-file-flag gps"; flag.textContent = "⚠ GPS location"; }
    else if (n) { flag.className = "ps-file-flag meta"; flag.textContent = n + " metadata field" + (n === 1 ? "" : "s"); }
    else { flag.className = "ps-file-flag clean"; flag.textContent = "No metadata found"; }
    txt.appendChild(flag);
    btn.append(img, txt);
    btn.setAttribute("aria-label", "Photo " + (i + 1) + ", " + it.width + " by " + it.height + ", " + flag.textContent);
    btn.addEventListener("click", () => { selectedId = it.id; renderAll(); });
    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "ps-file-remove";
    rm.textContent = "✕";
    rm.setAttribute("aria-label", "Remove photo " + (i + 1));
    rm.addEventListener("click", () => removeItem(it.id));
    li.append(btn, rm);
    ul.appendChild(li);
  });
  $("fileCount").textContent = items.length + " photo" + (items.length === 1 ? "" : "s") + " loaded";
}

function removeItem(id) {
  const i = items.findIndex((x) => x.id === id);
  if (i < 0) return;
  const [it] = items.splice(i, 1);
  if (it.exifThumbUrl) URL.revokeObjectURL(it.exifThumbUrl);
  if (selectedId === id) selectedId = items[Math.min(i, items.length - 1)]?.id ?? null;
  renderAll();
}

function renderSettings() {
  const grid = $("presetGrid");
  if (!grid.children.length) {
    for (const p of PRESETS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ps-preset";
      b.dataset.preset = p.id;
      b.setAttribute("aria-pressed", "false");
      const s = document.createElement("strong"); s.textContent = p.name;
      const d = document.createElement("span");
      d.textContent = p.id === "original" ? "Keep photo dimensions" : p.id === "custom" ? "Set width × height" : p.w + " × " + p.h;
      b.append(s, d);
      b.addEventListener("click", () => { settings.preset = p.id; saveSettings(); renderAll(); });
      grid.appendChild(b);
    }
  }
  for (const b of grid.children) {
    const on = b.dataset.preset === settings.preset;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  $("customSize").hidden = settings.preset !== "custom";
  if (document.activeElement !== $("customW")) $("customW").value = settings.customW;
  if (document.activeElement !== $("customH")) $("customH").value = settings.customH;
  document.querySelectorAll('input[name="fitMode"]').forEach((r) => { r.checked = r.value === settings.fit; });
  document.querySelectorAll('input[name="padBg"]').forEach((r) => { r.checked = r.value === settings.padBg; });
  document.querySelectorAll('input[name="outFormat"]').forEach((r) => { r.checked = r.value === settings.format; });
  document.querySelectorAll('input[name="nameMode"]').forEach((r) => { r.checked = r.value === settings.nameMode; });
  document.querySelectorAll('input[name="redactStyle"]').forEach((r) => { r.checked = r.value === settings.redactStyle; });
  $("padColor").value = settings.padColor;
  const original = settings.preset === "original";
  $("fitFieldset").disabled = original;
  $("fitFieldset").style.opacity = original ? 0.5 : 1;
  $("padOpts").hidden = original || settings.fit !== "pad";
  $("padColorWrap").hidden = settings.padBg !== "color";
  $("quality").value = settings.quality;
  $("qualityVal").textContent = settings.quality + "%";
  $("qualityWrap").hidden = settings.format === "png";
  if (document.activeElement !== $("namePrefix")) $("namePrefix").value = settings.prefix;
  $("namePrefix").disabled = settings.nameMode !== "prefix";
  $("redactStrength").value = settings.redactStrength;
  $("redactStrengthVal").textContent = settings.redactStrength + "%";
  const it = selected();
  if (it) {
    const t = targetSize(it);
    $("resizeSummary").textContent = "Output: " + t.w + " × " + t.h + " px";
  }
  $("downloadAllBtn").textContent = items.length > 1 ? "↓ Download all " + items.length + " as ZIP" : "↓ Download as ZIP";
}

function renderReport() {
  const it = selected();
  const body = $("reportBody");
  body.innerHTML = "";
  if (!it) return;
  const m = it.meta;
  const n = metadataCount(m);
  if (m.gps) {
    const w = document.createElement("div");
    w.className = "ps-gps-warning";
    w.setAttribute("role", "alert");
    const ic = document.createElement("span"); ic.className = "ps-warn-icon"; ic.setAttribute("aria-hidden", "true"); ic.textContent = "⚠️";
    const tx = document.createElement("div");
    const st = document.createElement("strong"); st.textContent = "This photo contains your location";
    tx.appendChild(st);
    if (m.gps.lat !== null && m.gps.lat !== undefined) {
      const c = document.createElement("span"); c.className = "ps-gps-coords";
      c.textContent = "Stored GPS: " + m.gps.lat.toFixed(6) + ", " + m.gps.lon.toFixed(6) + " (" + m.gps.source + "). Scrubbing removes it.";
      tx.appendChild(c);
    }
    w.append(ic, tx);
    body.appendChild(w);
  }
  if (!n) {
    const ok = document.createElement("div");
    ok.className = "ps-ok-banner";
    ok.textContent = "✓ No metadata found in this photo. It will still be re-encoded and renamed for safety.";
    body.appendChild(ok);
  } else {
    const ul = document.createElement("ul");
    ul.className = "ps-fields";
    for (const f of m.fields) {
      const li = document.createElement("li");
      if (f.group === "gps") li.className = "gps";
      const k = document.createElement("span"); k.className = "k"; k.textContent = f.label;
      const v = document.createElement("span"); v.className = "v"; v.textContent = f.value;
      li.append(k, v);
      ul.appendChild(li);
    }
    body.appendChild(ul);
  }
  if (it.exifThumbUrl) {
    const d = document.createElement("div");
    d.className = "ps-thumb";
    const p = document.createElement("p"); p.textContent = "Embedded thumbnail found (removed when scrubbed):";
    const img = document.createElement("img"); img.src = it.exifThumbUrl; img.alt = "Embedded EXIF thumbnail";
    d.append(p, img);
    body.appendChild(d);
  }
  const foot = document.createElement("p");
  foot.className = "ps-report-foot";
  foot.textContent = n + " metadata field" + (n === 1 ? "" : "s") + " found" + (m.segments && m.segments.length ? " · blocks: " + Array.from(new Set(m.segments)).join(", ") : "");
  body.appendChild(foot);
  if (it.result) {
    const v = document.createElement("p");
    v.className = "ps-report-foot ps-verified";
    v.textContent = it.result.metaLeft === 0 ? "✓ Last export verified: 0 metadata fields" : "⚠ Last export still has " + it.result.metaLeft + " metadata fields";
    body.appendChild(v);
  }
}

// ---------------- stage ----------------
function renderStage() {
  const it = selected();
  if (!it) return;
  const canvas = $("previewCanvas");
  const stage = $("stage");
  const redact = viewMode === "redact";
  $("modeOutput").classList.toggle("active", !redact);
  $("modeRedact").classList.toggle("active", redact);
  $("modeRedact").classList.toggle("redact", redact);
  $("modeOutput").setAttribute("aria-pressed", String(!redact));
  $("modeRedact").setAttribute("aria-pressed", String(redact));
  stage.classList.toggle("redacting", redact);
  const maxW = Math.max(200, stage.clientWidth - 2);
  const mobile = window.matchMedia("(max-width: 760px)").matches;
  const maxH = mobile ? Math.max(120, stage.clientHeight - 2) : Math.min(620, Math.max(260, window.innerHeight * 0.7));

  if (redact) {
    const src = redactedSource(it);
    const sc = Math.min(maxW / it.width, maxH / it.height, 1.5);
    canvas.width = Math.max(1, Math.round(it.width * sc));
    canvas.height = Math.max(1, Math.round(it.height * sc));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    // outlines
    ctx.lineWidth = 2;
    it.redactions.forEach((r, i) => {
      ctx.strokeStyle = i === it.redactions.length - 1 ? "#e8a24a" : "rgba(255,255,255,0.85)";
      ctx.strokeRect(r.x * canvas.width + 1, r.y * canvas.height + 1, r.w * canvas.width - 2, r.h * canvas.height - 2);
    });
    if (drawState && drawState.rect) {
      const r = drawState.rect;
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#7fd4ea";
      ctx.strokeRect(r.x * canvas.width, r.y * canvas.height, r.w * canvas.width, r.h * canvas.height);
      ctx.setLineDash([]);
    }
    $("dimsLabel").textContent = it.width + " × " + it.height + " · " + it.redactions.length + " redact box" + (it.redactions.length === 1 ? "" : "es");
    $("stageHint").textContent = "Drag on the photo to cover a private detail. Use a mouse, pen, or touch to draw.";
    $("focalHandle").hidden = true;
  } else {
    const out = renderOutput(it);
    const sc = Math.min(maxW / out.width, maxH / out.height, 1.5);
    canvas.width = Math.max(1, Math.round(out.width * sc));
    canvas.height = Math.max(1, Math.round(out.height * sc));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(out, 0, 0, canvas.width, canvas.height);
    const t = targetSize(it);
    const showFocal = settings.fit === "crop" && !t.original && (cropRect(it, t).w < it.width - 0.5 || cropRect(it, t).h < it.height - 0.5);
    $("dimsLabel").textContent = "Output " + out.width + " × " + out.height;
    if (showFocal) {
      const cr = cropRect(it, t);
      // show crop rectangle overlay on... output preview shows the cropped result, so show focal marker at its position within the output
      const fx = (it.focal.x * it.width - cr.x) / cr.w;
      const fy = (it.focal.y * it.height - cr.y) / cr.h;
      const h = $("focalHandle");
      h.hidden = false;
      h.style.left = canvas.offsetLeft + Math.max(0, Math.min(1, fx)) * canvas.clientWidth + "px";
      h.style.top = canvas.offsetTop + Math.max(0, Math.min(1, fy)) * canvas.clientHeight + "px";
      $("stageHint").textContent = "Crop to fill: drag the amber focal point (or focus it and use arrow keys) to choose what stays in frame.";
    } else {
      $("focalHandle").hidden = true;
      $("stageHint").textContent = t.original ? "Original size: pixels are kept as-is, metadata is removed." : "Preview of the exported image.";
    }
  }
  $("undoRedactBtn").disabled = !it.redactions.length;
  $("clearRedactBtn").disabled = !it.redactions.length;
}

// ---------------- size estimate ----------------
let estTimer = null, estSeq = 0;
function scheduleEstimate() {
  clearTimeout(estTimer);
  estTimer = setTimeout(updateEstimate, 180);
}
async function updateEstimate() {
  const it = selected();
  if (!it) return;
  const seq = ++estSeq;
  try {
    const canvas = renderOutput(it);
    const blob = await canvasToBlob(canvas, settings.format, settings.quality);
    const bytes = stripContainer(new Uint8Array(await blob.arrayBuffer()));
    if (seq !== estSeq) return;
    let total = bytes.length;
    if (items.length > 1) {
      $("sizeEstimate").textContent = "Estimated size: ~" + fmtBytes(bytes.length) + " for the selected photo (" + canvas.width + " × " + canvas.height + " " + extFor(settings.format).toUpperCase() + ")";
    } else {
      $("sizeEstimate").textContent = "Estimated size: ~" + fmtBytes(total) + " (" + canvas.width + " × " + canvas.height + " " + extFor(settings.format).toUpperCase() + ")";
    }
  } catch {
    $("sizeEstimate").textContent = "Estimated size: unavailable";
  }
}

// ---------------- export ----------------
async function exportItems(list) {
  const results = [];
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    $("exportStatus").textContent = "Scrubbing " + (i + 1) + " of " + list.length + "…";
    const res = await encodeClean(it);
    // verify again after stripping
    const re = await readMetadata(res.bytes);
    res.metaLeft = metadataCount(re);
    it.result = res;
    results.push({ it, res, index: items.indexOf(it) });
    await new Promise((r) => setTimeout(r, 0));
  }
  return results;
}

function showResults(results, names) {
  const ul = $("resultsList");
  ul.innerHTML = "";
  results.forEach((r, i) => {
    const li = document.createElement("li");
    if (r.res.metaLeft !== 0) li.className = "warn";
    const a = document.createElement("span");
    a.textContent = names[i] + " · " + r.res.width + "×" + r.res.height + " · " + fmtBytes(r.res.bytes.length);
    const b = document.createElement("span");
    b.className = "ps-verified";
    b.textContent = r.res.metaLeft === 0 ? "✓ 0 metadata fields" : "⚠ " + r.res.metaLeft + " metadata fields left";
    li.append(a, b);
    ul.appendChild(li);
  });
}

async function downloadSelected() {
  const it = selected();
  if (!it) return;
  try {
    const results = await exportItems([it]);
    const name = outputName(items.indexOf(it), items.length, results[0].res.format);
    downloadBlob(new Blob([results[0].res.bytes], { type: mimeFor(results[0].res.format) }), name);
    showResults(results, [name]);
    $("exportStatus").textContent = "Saved " + name + ".";
    renderFileList(); renderReport();
  } catch (e) {
    $("exportStatus").textContent = "Sorry, that export failed. Try a smaller size or a different format.";
  }
}

async function downloadAll() {
  if (!items.length) return;
  try {
    const results = await exportItems(items);
    const names = results.map((r, i) => outputName(i, results.length, r.res.format));
    if (results.length === 1) {
      downloadBlob(new Blob([results[0].res.bytes], { type: mimeFor(results[0].res.format) }), names[0]);
    } else {
      const files = {};
      results.forEach((r, i) => { files[names[i]] = [r.res.bytes, { level: 0 }]; });
      const zipped = zipSync(files);
      const prefix = settings.nameMode === "prefix" ? cleanPrefix(settings.prefix) : "";
      downloadBlob(new Blob([zipped], { type: "application/zip" }), (prefix || "scrubbed-images") + ".zip");
    }
    showResults(results, names);
    $("exportStatus").textContent = "Saved " + results.length + " scrubbed photo" + (results.length === 1 ? "" : "s") + ".";
    renderFileList(); renderReport();
  } catch (e) {
    $("exportStatus").textContent = "Sorry, the export failed. Try fewer photos or a smaller size.";
  }
}

// ---------------- redact drawing ----------------
function canvasPoint(ev) {
  const c = $("previewCanvas");
  const rect = c.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)),
    y: Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height)),
  };
}
function normRect(a, b) {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

function bindRedact() {
  const c = $("previewCanvas");
  c.addEventListener("pointerdown", (ev) => {
    if (viewMode !== "redact" || !selected()) return;
    ev.preventDefault();
    c.setPointerCapture(ev.pointerId);
    const p = canvasPoint(ev);
    drawState = { start: p, rect: { x: p.x, y: p.y, w: 0, h: 0 } };
  });
  c.addEventListener("pointermove", (ev) => {
    if (!drawState) return;
    drawState.rect = normRect(drawState.start, canvasPoint(ev));
    renderStage();
  });
  const finish = (ev) => {
    if (!drawState) return;
    const r = drawState.rect;
    drawState = null;
    const it = selected();
    if (it && r && r.w > 0.005 && r.h > 0.005) {
      it.redactions.push({ ...r, style: settings.redactStyle, strength: settings.redactStrength });
      it.result = null;
    }
    renderStage();
    scheduleEstimate();
  };
  c.addEventListener("pointerup", finish);
  c.addEventListener("pointercancel", () => { drawState = null; renderStage(); });
}

// ---------------- focal drag ----------------
function bindFocal() {
  const h = $("focalHandle");
  let active = false;
  const move = (ev) => {
    const it = selected();
    if (!active || !it) return;
    const c = $("previewCanvas");
    const rect = c.getBoundingClientRect();
    const t = targetSize(it);
    const cr = cropRect(it, t);
    const fx = (ev.clientX - rect.left) / rect.width;
    const fy = (ev.clientY - rect.top) / rect.height;
    // pointer position maps into the crop rect in source space
    it.focal.x = Math.max(0, Math.min(1, (cr.x + fx * cr.w) / it.width));
    it.focal.y = Math.max(0, Math.min(1, (cr.y + fy * cr.h) / it.height));
    renderStage();
  };
  h.addEventListener("pointerdown", (ev) => { active = true; h.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  h.addEventListener("pointermove", move);
  h.addEventListener("pointerup", () => { active = false; scheduleEstimate(); });
  h.addEventListener("pointercancel", () => { active = false; });
  h.addEventListener("keydown", (ev) => {
    const it = selected();
    if (!it) return;
    const step = ev.shiftKey ? 0.1 : 0.02;
    const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!map[ev.key]) return;
    ev.preventDefault();
    it.focal.x = Math.max(0, Math.min(1, it.focal.x + map[ev.key][0]));
    it.focal.y = Math.max(0, Math.min(1, it.focal.y + map[ev.key][1]));
    renderStage(); scheduleEstimate();
  });
}

// ---------------- events ----------------
function bindInputs() {
  const dz = $("dropZone");
  $("pickBtn").addEventListener("click", () => $("fileInput").click());
  dz.addEventListener("click", (e) => { if (e.target === dz || e.target.closest(".ps-drop-inner") && e.target.tagName !== "BUTTON") $("fileInput").click(); });
  $("fileInput").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
  for (const el of [dz, $("stage")]) {
    el.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
    el.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    el.addEventListener("drop", (e) => {
      e.preventDefault(); dz.classList.remove("dragover");
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
  }
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => e.preventDefault());
  document.addEventListener("paste", (e) => {
    const files = [];
    for (const it of (e.clipboardData && e.clipboardData.items) || []) {
      if (it.kind === "file") { const f = it.getAsFile(); if (f) files.push(f); }
    }
    if (files.length) { e.preventDefault(); addFiles(files); }
  });

  $("clearAllBtn").addEventListener("click", () => {
    for (const it of items) if (it.exifThumbUrl) URL.revokeObjectURL(it.exifThumbUrl);
    items.length = 0; selectedId = null;
    $("resultsList").innerHTML = ""; $("exportStatus").textContent = ""; $("loadStatus").textContent = "";
    renderAll();
  });

  $("modeOutput").addEventListener("click", () => { viewMode = "output"; renderStage(); });
  $("modeRedact").addEventListener("click", () => { viewMode = "redact"; renderStage(); });
  $("undoRedactBtn").addEventListener("click", () => { const it = selected(); if (it) { it.redactions.pop(); renderStage(); scheduleEstimate(); } });
  $("clearRedactBtn").addEventListener("click", () => { const it = selected(); if (it) { it.redactions = []; renderStage(); scheduleEstimate(); } });
  document.querySelectorAll('input[name="redactStyle"]').forEach((r) => r.addEventListener("change", () => {
    settings.redactStyle = r.value; saveSettings();
    const it = selected();
    if (it && it.redactions.length) { it.redactions.forEach((b) => { b.style = r.value; }); renderStage(); scheduleEstimate(); }
  }));
  $("redactStrength").addEventListener("input", (e) => {
    settings.redactStrength = Number(e.target.value);
    $("redactStrengthVal").textContent = settings.redactStrength + "%";
    saveSettings();
    const it = selected();
    if (it && it.redactions.length) { it.redactions.forEach((b) => { b.strength = settings.redactStrength; }); renderStage(); scheduleEstimate(); }
  });

  document.querySelectorAll('input[name="fitMode"]').forEach((r) => r.addEventListener("change", () => { settings.fit = r.value; saveSettings(); renderAll(); }));
  document.querySelectorAll('input[name="padBg"]').forEach((r) => r.addEventListener("change", () => { settings.padBg = r.value; saveSettings(); renderAll(); }));
  $("padColor").addEventListener("input", (e) => { settings.padColor = e.target.value; saveSettings(); renderStage(); scheduleEstimate(); });
  document.querySelectorAll(".ps-swatch").forEach((b) => b.addEventListener("click", () => { settings.padColor = b.dataset.color; saveSettings(); renderSettings(); renderStage(); scheduleEstimate(); }));
  $("customW").addEventListener("input", (e) => { settings.customW = clampDim(e.target.value); saveSettings(); renderStage(); renderSettings(); scheduleEstimate(); });
  $("customH").addEventListener("input", (e) => { settings.customH = clampDim(e.target.value); saveSettings(); renderStage(); renderSettings(); scheduleEstimate(); });

  document.querySelectorAll('input[name="outFormat"]').forEach((r) => r.addEventListener("change", () => { settings.format = r.value; saveSettings(); renderSettings(); renderStage(); scheduleEstimate(); }));
  $("quality").addEventListener("input", (e) => { settings.quality = Number(e.target.value); $("qualityVal").textContent = settings.quality + "%"; saveSettings(); scheduleEstimate(); });
  document.querySelectorAll('input[name="nameMode"]').forEach((r) => r.addEventListener("change", () => { settings.nameMode = r.value; saveSettings(); renderSettings(); }));
  $("namePrefix").addEventListener("input", (e) => { settings.prefix = e.target.value; settings.nameMode = "prefix"; saveSettings(); renderSettings(); });

  $("downloadOneBtn").addEventListener("click", downloadSelected);
  $("downloadAllBtn").addEventListener("click", downloadAll);
  window.addEventListener("resize", () => renderStage());
}

bindInputs();
bindRedact();
bindFocal();
renderAll();
mobileUI = initMobile(() => ({
  items, it: selected(), settings,
  download: (which) => which === "one" ? downloadSelected() : downloadAll(),
}), PRESETS, renderStage);

document.querySelectorAll(".ps-clear-settings").forEach((button) => {
  button.addEventListener("click", () => {
    let message;
    try {
      localStorage.removeItem(STORE_KEY);
      Object.assign(settings, DEFAULTS);
      renderAll();
      message = "Saved settings cleared. Defaults restored.";
    } catch {
      message = "Your browser did not allow access to saved settings. You can clear them in your browser's site settings.";
    }
    for (const status of document.querySelectorAll(".ps-clear-status")) status.textContent = "";
    button.nextElementSibling.textContent = message;
  });
});

// Expose a tiny hook for automated checks (no data leaves the page).
window.__psScrubber = { items, settings, renderOutput, encodeClean };
