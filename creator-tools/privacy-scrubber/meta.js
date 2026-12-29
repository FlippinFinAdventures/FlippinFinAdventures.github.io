// Privacy Image Scrubber & Resizer — metadata reader (EXIF/TIFF, GPS, XMP, IPTC, PNG text, WebP chunks, comments).
// 100% client-side. Flippin Fin Adventures.

const td = new TextDecoder("utf-8", { fatal: false });
const latin1 = new TextDecoder("latin1");

function ascii(bytes, start, len) {
  let s = "";
  for (let i = 0; i < len && start + i < bytes.length; i++) s += String.fromCharCode(bytes[start + i]);
  return s;
}
function clean(s) {
  return String(s || "").replace(/\0+/g, " ").replace(/\s+/g, " ").trim();
}

export function detectType(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8) return "jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b.length > 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return "webp";
  if (b.length > 12 && ascii(b, 4, 4) === "ftyp") {
    const brand = ascii(b, 8, 4);
    if (/^(heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1|miaf)$/.test(brand)) return "heic";
    if (/^(avif|avis)$/.test(brand)) return "avif";
  }
  if (b.length > 6 && ascii(b, 0, 3) === "GIF") return "gif";
  return "unknown";
}

// ---------- container walking ----------
function jpegSegments(b) {
  const segs = [];
  let p = 2;
  while (p + 4 <= b.length) {
    if (b[p] !== 0xff) { p++; continue; }
    let m = b[p + 1];
    while (m === 0xff && p + 2 < b.length) { p++; m = b[p + 1]; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { p += 2; continue; }
    if (m === 0xda || m === 0xd9) { segs.push({ marker: m, start: p, data: null }); break; }
    const len = (b[p + 2] << 8) | b[p + 3];
    if (len < 2) break;
    segs.push({ marker: m, start: p, data: b.subarray(p + 4, Math.min(b.length, p + 2 + len)) });
    p += 2 + len;
  }
  return segs;
}

function pngChunks(b) {
  const chunks = [];
  let p = 8;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  while (p + 8 <= b.length) {
    const len = dv.getUint32(p);
    const type = ascii(b, p + 4, 4);
    chunks.push({ type, data: b.subarray(p + 8, Math.min(b.length, p + 8 + len)) });
    if (type === "IEND") break;
    p += 12 + len;
  }
  return chunks;
}

function webpChunks(b) {
  const chunks = [];
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 12;
  while (p + 8 <= b.length) {
    const type = ascii(b, p, 4);
    const len = dv.getUint32(p + 4, true);
    chunks.push({ type, data: b.subarray(p + 8, Math.min(b.length, p + 8 + len)) });
    p += 8 + len + (len & 1);
  }
  return chunks;
}

async function inflate(bytes) {
  if (typeof DecompressionStream === "undefined") return null;
  try {
    const ds = new DecompressionStream("deflate");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch { return null; }
}

// ---------- TIFF / EXIF ----------
const TAGS = {
  0x010e: "ImageDescription", 0x010f: "Make", 0x0110: "Model", 0x0112: "Orientation",
  0x0131: "Software", 0x0132: "DateTime", 0x013b: "Artist", 0x013c: "HostComputer",
  0x8298: "Copyright", 0x9003: "DateTimeOriginal", 0x9004: "DateTimeDigitized",
  0x9286: "UserComment", 0xa420: "ImageUniqueID", 0xa430: "CameraOwnerName",
  0xa431: "BodySerialNumber", 0xa433: "LensMake", 0xa434: "LensModel", 0xa435: "LensSerialNumber",
  0x9c9b: "XPTitle", 0x9c9c: "XPComment", 0x9c9d: "XPAuthor", 0x9c9e: "XPKeywords", 0x9c9f: "XPSubject",
  0x8825: "GPSInfo", 0x8769: "ExifIFD", 0xa005: "InteropIFD", 0x02bc: "XMP", 0x83bb: "IPTC",
  0x8773: "ICCProfile", 0x0111: "StripOffsets", 0x0201: "ThumbnailOffset", 0x0202: "ThumbnailLength",
};
const GPS_TAGS = {
  0: "GPSVersionID", 1: "GPSLatitudeRef", 2: "GPSLatitude", 3: "GPSLongitudeRef", 4: "GPSLongitude",
  5: "GPSAltitudeRef", 6: "GPSAltitude", 7: "GPSTimeStamp", 16: "GPSImgDirection", 18: "GPSMapDatum",
  29: "GPSDateStamp", 27: "GPSProcessingMethod", 28: "GPSAreaInformation",
};
const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

function readTIFF(b, base) {
  const out = { ifd0: {}, exif: {}, gps: {}, thumb: null, ok: false };
  if (base + 8 > b.length) return out;
  const order = ascii(b, base, 2);
  const le = order === "II";
  if (!le && order !== "MM") return out;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const u16 = (o) => dv.getUint16(o, le);
  const u32 = (o) => dv.getUint32(o, le);
  if (u16(base + 2) !== 42) return out;
  out.ok = true;

  function readIFD(off, names) {
    const entries = {};
    const abs = base + off;
    if (off <= 0 || abs + 2 > b.length) return { entries, next: 0 };
    const n = u16(abs);
    if (n > 500) return { entries, next: 0 };
    for (let i = 0; i < n; i++) {
      const e = abs + 2 + i * 12;
      if (e + 12 > b.length) break;
      const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
      const size = (TYPE_SIZE[type] || 1) * count;
      if (size > b.length) continue;
      const voff = size <= 4 ? e + 8 : base + u32(e + 8);
      if (voff + size > b.length) continue;
      const vals = [];
      for (let k = 0; k < Math.min(count, 64); k++) {
        const o = voff + k * (TYPE_SIZE[type] || 1);
        try {
          if (type === 3 || type === 8) vals.push(type === 3 ? dv.getUint16(o, le) : dv.getInt16(o, le));
          else if (type === 4 || type === 9) vals.push(type === 4 ? dv.getUint32(o, le) : dv.getInt32(o, le));
          else if (type === 5) vals.push(dv.getUint32(o, le) / (dv.getUint32(o + 4, le) || 1));
          else if (type === 10) vals.push(dv.getInt32(o, le) / (dv.getInt32(o + 4, le) || 1));
          else if (type === 11) vals.push(dv.getFloat32(o, le));
          else if (type === 12) vals.push(dv.getFloat64(o, le));
          else vals.push(b[o]);
        } catch { break; }
      }
      let text = null;
      if (type === 2) text = clean(latin1.decode(b.subarray(voff, voff + count)));
      if (type === 7 && [0x9c9b, 0x9c9c, 0x9c9d, 0x9c9e, 0x9c9f].includes(tag)) {
        let s = "";
        for (let k = 0; k + 1 < count; k += 2) { const c = b[voff + k] | (b[voff + k + 1] << 8); if (c) s += String.fromCharCode(c); }
        text = clean(s);
      }
      if (tag === 0x9286) {
        const raw = b.subarray(voff, voff + count);
        const head = ascii(raw, 0, 8);
        text = clean(head.startsWith("ASCII") || /^\0+$/.test(head) ? latin1.decode(raw.subarray(8)) : latin1.decode(raw));
      }
      entries[tag] = { tag, type, count, vals, text, voff, size, name: names[tag] || "Tag 0x" + tag.toString(16).padStart(4, "0") };
    }
    const nextPos = abs + 2 + n * 12;
    const next = nextPos + 4 <= b.length ? u32(nextPos) : 0;
    return { entries, next };
  }

  const ifd0 = readIFD(u32(base + 4), TAGS);
  out.ifd0 = ifd0.entries;
  if (ifd0.entries[0x8769]) out.exif = readIFD(ifd0.entries[0x8769].vals[0], TAGS).entries;
  if (ifd0.entries[0x8825]) out.gps = readIFD(ifd0.entries[0x8825].vals[0], GPS_TAGS).entries;
  if (ifd0.next) {
    const ifd1 = readIFD(ifd0.next, TAGS).entries;
    const to = ifd1[0x0201], tl = ifd1[0x0202];
    if (to && tl && base + to.vals[0] + tl.vals[0] <= b.length && tl.vals[0] > 0) {
      out.thumb = b.slice(base + to.vals[0], base + to.vals[0] + tl.vals[0]);
    }
    out.ifd1 = ifd1;
  }
  out.raw = { base, le };
  return out;
}

function dms(vals, ref) {
  if (!vals || vals.length < 1) return null;
  let d = (vals[0] || 0) + (vals[1] || 0) / 60 + (vals[2] || 0) / 3600;
  if (/^[SW]/i.test(ref || "")) d = -d;
  return d;
}
function fmtCoord(lat, lon) {
  const f = (v, pos, neg) => Math.abs(v).toFixed(6) + "° " + (v >= 0 ? pos : neg);
  return f(lat, "N", "S") + ", " + f(lon, "E", "W");
}

// ---------- IPTC ----------
function parseIPTC(b) {
  const fields = [];
  // Photoshop IRB
  let p = 0;
  const blocks = [];
  if (ascii(b, 0, 13) === "Photoshop 3.0") {
    p = 14;
    while (p + 12 <= b.length) {
      if (ascii(b, p, 4) !== "8BIM") break;
      const id = (b[p + 4] << 8) | b[p + 5];
      const nameLen = b[p + 6];
      let q = p + 7 + nameLen;
      if ((nameLen + 1) & 1) q++;
      const size = ((b[q] << 24) | (b[q + 1] << 16) | (b[q + 2] << 8) | b[q + 3]) >>> 0;
      q += 4;
      if (id === 0x0404) blocks.push(b.subarray(q, q + size));
      p = q + size + (size & 1);
    }
  } else blocks.push(b);
  const names = { 0x50: "By-line (author)", 0x55: "Date created", 0x5a: "City", 0x5c: "Sub-location", 0x5f: "Province/State", 0x65: "Country", 0x69: "Headline", 0x6e: "Credit", 0x73: "Source", 0x74: "Copyright notice", 0x78: "Caption", 0x67: "Original transmission reference", 0x19: "Keywords", 0x76: "Contact" };
  for (const blk of blocks) {
    let i = 0;
    while (i + 5 <= blk.length) {
      if (blk[i] !== 0x1c) { i++; continue; }
      const rec = blk[i + 1], ds = blk[i + 2];
      let len = (blk[i + 3] << 8) | blk[i + 4];
      i += 5;
      if (len & 0x8000) { i += len & 0x7fff; continue; }
      if (rec === 2 && names[ds]) fields.push({ label: names[ds], value: clean(td.decode(blk.subarray(i, i + len))) });
      i += len;
    }
  }
  return fields;
}

// ---------- XMP ----------
function parseXMP(text) {
  const fields = [];
  const want = [
    ["GPSLatitude", "XMP GPS latitude"], ["GPSLongitude", "XMP GPS longitude"], ["GPSAltitude", "XMP GPS altitude"],
    ["Location", "XMP location"], ["City", "XMP city"], ["State", "XMP state"], ["Country", "XMP country"],
    ["CreatorTool", "XMP creator tool"], ["creator", "XMP creator"], ["rights", "XMP rights"],
    ["CreateDate", "XMP create date"], ["Make", "XMP camera make"], ["Model", "XMP camera model"],
    ["SerialNumber", "XMP serial number"], ["LensSerialNumber", "XMP lens serial"], ["OwnerName", "XMP owner name"],
    ["title", "XMP title"], ["description", "XMP description"],
  ];
  for (const [prop, label] of want) {
    const re = new RegExp("(?:[A-Za-z0-9]+:)" + prop + "(?:\\s*=\\s*[\"']([^\"']*)[\"']|\\s*>([\\s\\S]*?)</(?:[A-Za-z0-9]+:)" + prop + "\\s*>)", "i");
    const m = re.exec(text);
    if (!m) continue;
    let v = m[1] !== undefined ? m[1] : m[2];
    v = clean(String(v).replace(/<[^>]+>/g, " "));
    if (v) fields.push({ prop, label, value: v });
  }
  return fields;
}
function xmpCoord(s) {
  // e.g. "39,44.5N" or "39.7417N"
  const m = /^\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*([NSEW])?\s*$/i.exec(s || "");
  if (!m) return null;
  let v = parseFloat(m[1]) + (m[2] ? parseFloat(m[2]) / 60 : 0);
  if (/[SW]/i.test(m[3] || "")) v = -v;
  return v;
}

// ---------- main ----------
export async function readMetadata(buffer) {
  const b = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const type = detectType(b);
  const r = {
    type, orientation: 1, fields: [], gps: null, thumbnail: null, hasExif: false, hasXmp: false, hasIptc: false,
    icc: false, comments: 0, textChunks: 0, segments: [],
  };
  let tiff = null;
  const xmps = [];
  const iptcs = [];

  if (type === "jpeg") {
    for (const s of jpegSegments(b)) {
      if (!s.data) { if (s.marker === 0xda) break; continue; }
      const m = s.marker;
      if (m === 0xe1 && ascii(s.data, 0, 6) === "Exif\0\0") { tiff = readTIFF(s.data, 6); r.hasExif = true; r.segments.push("EXIF"); }
      else if (m === 0xe1 && ascii(s.data, 0, 28) === "http://ns.adobe.com/xap/1.0/") { xmps.push(td.decode(s.data.subarray(29))); r.segments.push("XMP"); }
      else if (m === 0xe1 && ascii(s.data, 0, 35) === "http://ns.adobe.com/xmp/extension/") { xmps.push(td.decode(s.data.subarray(35 + 32 + 8))); r.segments.push("XMP (extended)"); }
      else if (m === 0xed) { iptcs.push(s.data); r.segments.push("Photoshop/IPTC"); }
      else if (m === 0xe2 && ascii(s.data, 0, 11) === "ICC_PROFILE") { r.icc = true; r.segments.push("ICC profile"); }
      else if (m === 0xfe) { const c = clean(latin1.decode(s.data)); if (c) { r.comments++; r.fields.push({ group: "other", label: "Comment", value: c }); } r.segments.push("Comment"); }
      else if (m === 0xe0) r.segments.push(ascii(s.data, 0, 4) === "JFIF" ? "JFIF header" : "APP0");
      else if (m >= 0xe0 && m <= 0xef) r.segments.push("APP" + (m - 0xe0) + (ascii(s.data, 0, 4) === "MPF\0" ? " (multi-picture)" : ""));
    }
  } else if (type === "png") {
    for (const c of pngChunks(b)) {
      if (c.type === "eXIf") { tiff = readTIFF(c.data, ascii(c.data, 0, 4) === "Exif" ? 6 : 0); r.hasExif = true; r.segments.push("EXIF"); }
      else if (c.type === "iCCP") { r.icc = true; r.segments.push("ICC profile"); }
      else if (c.type === "tEXt" || c.type === "zTXt" || c.type === "iTXt") {
        const d = c.data;
        let z = d.indexOf(0);
        const key = latin1.decode(d.subarray(0, Math.max(0, z)));
        let text = "";
        if (c.type === "tEXt") text = latin1.decode(d.subarray(z + 1));
        else if (c.type === "zTXt") { const inf = await inflate(d.subarray(z + 2)); text = inf ? latin1.decode(inf) : "(compressed)"; }
        else {
          const comp = d[z + 1];
          let q = z + 3; // compression flag, method
          const l1 = d.indexOf(0, q); q = l1 + 1;
          const l2 = d.indexOf(0, q); q = l2 + 1;
          if (comp) { const inf = await inflate(d.subarray(q)); text = inf ? td.decode(inf) : "(compressed)"; }
          else text = td.decode(d.subarray(q));
        }
        r.segments.push(c.type);
        if (/xmp/i.test(key)) { xmps.push(text); }
        else { r.textChunks++; r.fields.push({ group: "other", label: "PNG text: " + key, value: clean(text).slice(0, 200) }); }
      } else if (c.type === "tIME") {
        const d = c.data;
        r.fields.push({ group: "date", label: "Last modified (PNG tIME)", value: `${(d[0] << 8) | d[1]}-${String(d[2]).padStart(2, "0")}-${String(d[3]).padStart(2, "0")} ${String(d[4]).padStart(2, "0")}:${String(d[5]).padStart(2, "0")}:${String(d[6]).padStart(2, "0")}` });
        r.segments.push("tIME");
      }
    }
  } else if (type === "webp") {
    for (const c of webpChunks(b)) {
      if (c.type === "EXIF") { tiff = readTIFF(c.data, ascii(c.data, 0, 4) === "Exif" ? 6 : 0); r.hasExif = true; r.segments.push("EXIF"); }
      else if (c.type === "XMP ") { xmps.push(td.decode(c.data)); r.segments.push("XMP"); }
      else if (c.type === "ICCP") { r.icc = true; r.segments.push("ICC profile"); }
    }
  }

  const add = (group, label, value) => { if (value !== null && value !== undefined && value !== "") r.fields.push({ group, label, value: String(value) }); };
  const txt = (e) => (e ? (e.text !== null && e.text !== undefined ? e.text : e.vals.join(" ")) : null);

  if (tiff && tiff.ok) {
    const i0 = tiff.ifd0, ex = tiff.exif;
    if (i0[0x0112]) r.orientation = i0[0x0112].vals[0] || 1;
    add("camera", "Camera make", txt(i0[0x010f]));
    add("camera", "Camera model", txt(i0[0x0110]));
    add("camera", "Lens make", txt(ex[0xa433]));
    add("camera", "Lens model", txt(ex[0xa434]));
    add("serial", "Camera serial number", txt(ex[0xa431]));
    add("serial", "Lens serial number", txt(ex[0xa435]));
    add("serial", "Camera owner name", txt(ex[0xa430]));
    add("serial", "Image unique ID", txt(ex[0xa420]));
    add("date", "Date taken", txt(ex[0x9003]));
    add("date", "Date digitized", txt(ex[0x9004]));
    add("date", "File date/time", txt(i0[0x0132]));
    add("software", "Software", txt(i0[0x0131]));
    add("software", "Host computer", txt(i0[0x013c]));
    add("author", "Artist / author", txt(i0[0x013b]));
    add("author", "Copyright", txt(i0[0x8298]));
    add("author", "Description", txt(i0[0x010e]));
    add("author", "User comment", txt(ex[0x9286]));
    add("author", "XP author", txt(i0[0x9c9d]));
    add("author", "XP title", txt(i0[0x9c9b]));
    add("author", "XP comment", txt(i0[0x9c9c]));
    add("author", "XP keywords", txt(i0[0x9c9e]));
    if (r.orientation !== 1) add("other", "Orientation tag", orientationName(r.orientation));
    if (ex[0x927c]) add("other", "Maker notes", "present (" + ex[0x927c].size + " bytes)");
    if (i0[0x02bc]) { try { xmps.push(td.decode(b.subarray(0, 0))); } catch {} }
    if (tiff.thumb && tiff.thumb.length > 4 && tiff.thumb[0] === 0xff && tiff.thumb[1] === 0xd8) {
      r.thumbnail = tiff.thumb;
      add("thumb", "Embedded thumbnail", "present (" + Math.round(tiff.thumb.length / 1024 * 10) / 10 + " KB) — can hold an uncropped copy of the photo");
    }
    const g = tiff.gps;
    if (g && Object.keys(g).length) {
      const lat = dms(g[2] && g[2].vals, g[1] && g[1].text);
      const lon = dms(g[4] && g[4].vals, g[3] && g[3].text);
      if (lat !== null && lon !== null) {
        r.gps = { lat, lon, source: "EXIF GPS" };
        add("gps", "GPS coordinates", fmtCoord(lat, lon) + "  (" + lat.toFixed(6) + ", " + lon.toFixed(6) + ")");
      } else add("gps", "GPS data", "present");
      if (g[6]) { const alt = g[6].vals[0]; const below = g[5] && g[5].vals[0] === 1; add("gps", "GPS altitude", (below ? "-" : "") + alt.toFixed(1) + " m"); }
      if (g[7]) { const t = g[7].vals; add("gps", "GPS time (UTC)", t.map((v) => String(Math.round(v)).padStart(2, "0")).join(":")); }
      if (g[29]) add("gps", "GPS date", g[29].text);
      if (g[17]) add("gps", "GPS processing method", "present");
    }
  }

  for (const x of xmps) {
    r.hasXmp = true;
    const xf = parseXMP(x);
    for (const f of xf) {
      const group = /GPS|location|city|state|country/i.test(f.label) ? "gps" : /serial|owner/i.test(f.label) ? "serial" : /creator tool/i.test(f.label) ? "software" : /date/i.test(f.label) ? "date" : /make|model/i.test(f.label) ? "camera" : "author";
      // avoid duplicate GPS text if EXIF already gave coords
      add(group, f.label, f.value);
    }
    if (!r.gps) {
      const la = xf.find((f) => f.prop === "GPSLatitude"), lo = xf.find((f) => f.prop === "GPSLongitude");
      if (la && lo) {
        const lat = xmpCoord(la.value), lon = xmpCoord(lo.value);
        if (lat !== null && lon !== null) r.gps = { lat, lon, source: "XMP GPS" };
        else r.gps = { lat: null, lon: null, source: "XMP GPS" };
      }
    }
    if (!xf.length) add("other", "XMP packet", "present (" + Math.round(x.length / 1024 * 10) / 10 + " KB)");
  }
  for (const ip of iptcs) {
    const f = parseIPTC(ip);
    if (f.length) r.hasIptc = true;
    for (const x of f) add(/city|location|state|country/i.test(x.label) ? "gps" : /date/i.test(x.label) ? "date" : "author", "IPTC " + x.label, x.value);
    if (!f.length && ascii(ip, 0, 13) === "Photoshop 3.0") add("other", "Photoshop image resources", "present");
  }
  if (r.icc) add("other", "Color profile (ICC)", "present — removed too; colors may shift very slightly");
  return r;
}

export function orientationName(o) {
  return ({ 1: "Normal", 2: "Mirrored", 3: "Rotated 180°", 4: "Mirrored & rotated 180°", 5: "Mirrored & rotated 90°", 6: "Rotated 90° CW", 7: "Mirrored & rotated 270°", 8: "Rotated 270° CW" })[o] || String(o);
}

// Count metadata that matters for the verification step. JFIF headers are structural, not personal metadata.
export function metadataCount(r) {
  let n = r.fields.length;
  if (r.gps && !r.fields.some((f) => f.group === "gps")) n++;
  return n;
}

// Remove metadata segments from an encoded file without touching pixel data (belt and braces after canvas export).
export function stripContainer(buffer) {
  const b = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const type = detectType(b);
  if (type === "jpeg") {
    const parts = [b.subarray(0, 2)];
    let p = 2;
    while (p + 4 <= b.length) {
      if (b[p] !== 0xff) { p++; continue; }
      const m = b[p + 1];
      if (m === 0xda) { parts.push(b.subarray(p)); break; }
      const len = (b[p + 2] << 8) | b[p + 3];
      const drop = (m >= 0xe0 && m <= 0xef) || m === 0xfe; // APP0 (JFIF) carries no pixels; dropped so outputs are fully clean
      if (!drop) parts.push(b.subarray(p, p + 2 + len));
      p += 2 + len;
    }
    return concat(parts);
  }
  if (type === "png") {
    const keep = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "sBIT", "bKGD", "pHYs", "acTL", "fcTL", "fdAT"]);
    const parts = [b.subarray(0, 8)];
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let p = 8;
    while (p + 8 <= b.length) {
      const len = dv.getUint32(p);
      const t = ascii(b, p + 4, 4);
      if (keep.has(t)) parts.push(b.subarray(p, p + 12 + len));
      if (t === "IEND") break;
      p += 12 + len;
    }
    return concat(parts);
  }
  if (type === "webp") {
    const chunks = webpChunks(b);
    const drop = new Set(["EXIF", "XMP ", "ICCP"]);
    if (!chunks.some((c) => drop.has(c.type))) return b;
    const kept = [];
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let p = 12;
    while (p + 8 <= b.length) {
      const t = ascii(b, p, 4);
      const len = dv.getUint32(p + 4, true);
      const total = 8 + len + (len & 1);
      const chunk = b.slice(p, Math.min(b.length, p + total));
      if (t === "VP8X" && chunk.length > 8) chunk[8] &= ~(0x20 | 0x08 | 0x04); // clear ICC, EXIF, XMP flags
      if (!drop.has(t)) kept.push(chunk);
      p += total;
    }
    const body = concat(kept);
    const out = new Uint8Array(12 + body.length);
    out.set(b.subarray(0, 12));
    out.set(body, 12);
    new DataView(out.buffer).setUint32(4, out.length - 8, true);
    return out;
  }
  return b;
}

function concat(parts) {
  const n = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
