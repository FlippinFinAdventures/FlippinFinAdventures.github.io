// Flippin Fin SFX & Transition Stinger Studio — UI Controller
import {
  SOUNDS,
  STINGER_PRESETS,
  renderSound,
  renderStinger,
  encodeWav,
  getPeakDbfs,
} from "./engine.js";

const FAV_KEY = "ff_sfx_favs_v1";

const state = {
  cat: "all",
  soundId: "whoosh",
  seed: 4821,
  bits: 16,
  params: { ...SOUNDS[0].defaults },
  buffer: null,
  isRendering: false,
  audioCtx: null,
  activeSource: null,
  playStartTime: 0,
  playDur: 0,
  rafId: null,
  stingerLayers: STINGER_PRESETS["whoosh-impact"].map((l) => ({ ...l })),
};

const els = {
  activeSoundTitle: document.getElementById("activeSoundTitle"),
  durationPill: document.getElementById("durationPill"),
  peakPill: document.getElementById("peakPill"),
  seedPill: document.getElementById("seedPill"),
  statusText: document.getElementById("statusText"),
  wfCanvas: document.getElementById("waveformCanvas"),
  wfStart: document.getElementById("wfStart"),
  wfSourceTag: document.getElementById("wfSourceTag"),
  wfEnd: document.getElementById("wfEnd"),
  playBtn: document.getElementById("playBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  randomizeBtn: document.getElementById("randomizeBtn"),
  resetBtn: document.getElementById("resetBtn"),
  saveFavBtn: document.getElementById("saveFavBtn"),
  copyLinkBtn: document.getElementById("copyLinkBtn"),
  catTabs: document.getElementById("catTabs"),
  presetGrid: document.getElementById("presetGrid"),
  favList: document.getElementById("favList"),
  favCount: document.getElementById("favCount"),
  stingerTimelineViz: document.getElementById("stingerTimelineViz"),
  stingerLayers: document.getElementById("stingerLayers"),
  stingerStatus: document.getElementById("stingerStatus"),
  addLayerBtn: document.getElementById("addLayerBtn"),
  useCurrentLayerBtn: document.getElementById("useCurrentLayerBtn"),
  playStingerBtn: document.getElementById("playStingerBtn"),
  downloadStingerBtn: document.getElementById("downloadStingerBtn"),
  sliders: {
    length: document.getElementById("paramLength"),
    pitch: document.getElementById("paramPitch"),
    brightness: document.getElementById("paramBrightness"),
    intensity: document.getElementById("paramIntensity"),
    reverb: document.getElementById("paramReverb"),
    width: document.getElementById("paramWidth"),
    fade: document.getElementById("paramFade"),
  },
  vals: {
    length: document.getElementById("valLength"),
    pitch: document.getElementById("valPitch"),
    brightness: document.getElementById("valBrightness"),
    intensity: document.getElementById("valIntensity"),
    reverb: document.getElementById("valReverb"),
    width: document.getElementById("valWidth"),
    fade: document.getElementById("valFade"),
  },
};

function getSoundDef(id) {
  return SOUNDS.find((s) => s.id === id) || SOUNDS[0];
}

function setStatus(msg, busy = false) {
  els.statusText.textContent = msg;
  els.statusText.classList.toggle("busy", busy);
}

function syncSlidersFromState() {
  const p = state.params;
  els.sliders.length.value = p.length;
  els.sliders.pitch.value = p.pitch;
  els.sliders.brightness.value = p.brightness;
  els.sliders.intensity.value = p.intensity;
  els.sliders.reverb.value = p.reverb;
  els.sliders.width.value = p.width;
  els.sliders.fade.value = p.fade;

  els.vals.length.textContent = Number(p.length).toFixed(2) + " s";
  els.vals.pitch.textContent = (p.pitch > 0 ? "+" : "") + p.pitch + " st";
  els.vals.brightness.textContent = Math.round(p.brightness) + "%";
  els.vals.intensity.textContent = Math.round(p.intensity) + "%";
  els.vals.reverb.textContent = Math.round(p.reverb) + "%";
  els.vals.width.textContent = Math.round(p.width) + "%";
  els.vals.fade.textContent = Math.round(p.fade) + "%";
}

function renderPresetGrid() {
  const list = state.cat === "all" ? SOUNDS : SOUNDS.filter((s) => s.cat === state.cat);
  els.presetGrid.innerHTML = "";
  for (const s of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn" + (s.id === state.soundId ? " active" : "");
    btn.dataset.soundId = s.id;
    btn.innerHTML =
      '<div class="preset-top">' +
        '<span class="preset-title">' + escapeHtml(s.name) + '</span>' +
        '<span class="preset-tag ' + (s.source === "cc0" ? "cc0" : "synth") + '">' +
          (s.source === "cc0" ? "CC0" : "Synth") +
        '</span>' +
      '</div>' +
      '<span class="preset-desc">' + escapeHtml(s.desc) + '</span>';
    btn.addEventListener("click", () => selectSound(s.id, true));
    els.presetGrid.appendChild(btn);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

let renderDebounce = null;
function scheduleRender(autoPlay = false) {
  clearTimeout(renderDebounce);
  renderDebounce = setTimeout(() => doRender(autoPlay), 60);
}

async function doRender(autoPlay = false) {
  const def = getSoundDef(state.soundId);
  els.activeSoundTitle.textContent = def.name;
  els.seedPill.textContent = "Seed #" + state.seed;
  els.wfSourceTag.textContent = def.sourceLabel;
  setStatus("Rendering 48 kHz…", true);
  state.isRendering = true;

  try {
    const buf = await renderSound(state.soundId, state.params, state.seed);
    state.buffer = buf;
    const peak = getPeakDbfs(buf);
    els.durationPill.textContent = buf.duration.toFixed(2) + "s · 48 kHz";
    els.peakPill.textContent = "Peak " + peak.toFixed(1) + " dBFS";
    els.wfEnd.textContent = buf.duration.toFixed(2) + "s";
    drawWaveform(buf, -1);
    setStatus("Ready");
    updateUrlHash();
    if (autoPlay) playBuffer(buf);
  } catch (err) {
    console.error("Render error:", err);
    setStatus("Render error: " + err.message);
  } finally {
    state.isRendering = false;
  }
}

function selectSound(soundId, autoPlay = false) {
  const def = getSoundDef(soundId);
  state.soundId = def.id;
  state.params = { ...def.defaults };
  syncSlidersFromState();
  renderPresetGrid();
  doRender(autoPlay);
}

function ensureAudioCtx() {
  if (!state.audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    state.audioCtx = new AC();
  }
  if (state.audioCtx.state === "suspended") {
    state.audioCtx.resume();
  }
  return state.audioCtx;
}

function stopPlayback() {
  if (state.activeSource) {
    try { state.activeSource.stop(); } catch (_) {}
    state.activeSource = null;
  }
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  els.playBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">▶</span> Preview Sound';
  if (state.buffer) drawWaveform(state.buffer, -1);
}

function playBuffer(buf, isStinger = false) {
  stopPlayback();
  if (!buf) return;
  const ctx = ensureAudioCtx();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  state.activeSource = src;
  state.playStartTime = ctx.currentTime;
  state.playDur = buf.duration;

  if (!isStinger) {
    els.playBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">■</span> Stop';
  }
  src.onended = () => {
    if (state.activeSource === src) {
      state.activeSource = null;
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.rafId = null;
      els.playBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">▶</span> Preview Sound';
      if (state.buffer) drawWaveform(state.buffer, -1);
    }
  };
  src.start(0);

  if (!isStinger) {
    const tick = () => {
      if (!state.activeSource) return;
      const frac = Math.min(1, (ctx.currentTime - state.playStartTime) / state.playDur);
      drawWaveform(buf, frac);
      if (frac < 1) state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }
}

function drawWaveform(buf, playheadFrac) {
  const canvas = els.wfCanvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Background grid
  ctx.fillStyle = "#0d242c";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(159, 220, 240, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  if (!buf) return;
  const ch0 = buf.getChannelData(0);
  const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;
  const bars = 160;
  const step = Math.max(1, Math.floor(ch0.length / bars));
  const barW = w / bars;

  for (let i = 0; i < bars; i++) {
    let peak = 0;
    const start = i * step;
    const end = Math.min(ch0.length, start + step);
    for (let j = start; j < end; j++) {
      const a = Math.max(Math.abs(ch0[j]), Math.abs(ch1[j]));
      if (a > peak) peak = a;
    }
    const barH = Math.max(3, peak * (h * 0.86));
    const x = i * barW;
    const y = (h - barH) / 2;
    const past = playheadFrac >= 0 && i / bars <= playheadFrac;
    ctx.fillStyle = past ? "#e8a24a" : "#44b3d4";
    ctx.fillRect(x + 1, y, Math.max(2, barW - 2), barH);
  }

  if (playheadFrac >= 0 && playheadFrac <= 1) {
    const px = playheadFrac * w;
    ctx.strokeStyle = "#ffe3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// URL Hash Share State
function updateUrlHash() {
  const p = state.params;
  const q = new URLSearchParams({
    s: state.soundId,
    seed: String(state.seed),
    len: Number(p.length).toFixed(2),
    pit: String(p.pitch),
    br: String(Math.round(p.brightness)),
    in: String(Math.round(p.intensity)),
    rv: String(Math.round(p.reverb)),
    wd: String(Math.round(p.width)),
    fd: String(Math.round(p.fade)),
    b: String(state.bits),
  });
  history.replaceState(null, "", "#" + q.toString());
}

function loadFromUrlHash() {
  if (!location.hash || location.hash.length < 3) return;
  try {
    const q = new URLSearchParams(location.hash.slice(1));
    const sid = q.get("s");
    if (sid && SOUNDS.some((x) => x.id === sid)) {
      state.soundId = sid;
      const def = getSoundDef(sid);
      state.params = { ...def.defaults };
      if (q.has("seed")) state.seed = Math.max(1, parseInt(q.get("seed"), 10) || 4821);
      if (q.has("len")) state.params.length = Math.max(0.15, Math.min(5.0, parseFloat(q.get("len")) || def.defaults.length));
      if (q.has("pit")) state.params.pitch = Math.max(-12, Math.min(12, parseInt(q.get("pit"), 10) || 0));
      if (q.has("br")) state.params.brightness = Math.max(0, Math.min(100, parseInt(q.get("br"), 10) || 60));
      if (q.has("in")) state.params.intensity = Math.max(0, Math.min(100, parseInt(q.get("in"), 10) || 55));
      if (q.has("rv")) state.params.reverb = Math.max(0, Math.min(100, parseInt(q.get("rv"), 10) || 20));
      if (q.has("wd")) state.params.width = Math.max(0, Math.min(100, parseInt(q.get("wd"), 10) || 70));
      if (q.has("fd")) state.params.fade = Math.max(5, Math.min(60, parseInt(q.get("fd"), 10) || 25));
      if (q.get("b") === "24") state.bits = 24;
    }
  } catch (_) {}
}

// Favorites (localStorage)
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
  } catch (_) {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 24)));
  } catch (_) {}
}

function renderFavorites() {
  const favs = getFavorites();
  els.favCount.textContent = favs.length + " saved";
  if (!favs.length) {
    els.favList.innerHTML = '<p class="fav-empty">No favorites saved yet. Dial in a sound and hit <strong>★ Save Favorite</strong>.</p>';
    return;
  }
  els.favList.innerHTML = "";
  favs.forEach((f, idx) => {
    const def = getSoundDef(f.soundId);
    const row = document.createElement("div");
    row.className = "fav-item";
    row.innerHTML =
      '<button type="button" class="fav-load-btn">' +
        '<strong>' + escapeHtml(def.name) + ' · #' + f.seed + '</strong>' +
        '<small>' + Number(f.params.length).toFixed(2) + 's · Pitch ' + (f.params.pitch > 0 ? "+" : "") + f.params.pitch + ' st · Rev ' + f.params.reverb + '%</small>' +
      '</button>' +
      '<button type="button" class="fav-del-btn" aria-label="Remove favorite">✕</button>';
    row.querySelector(".fav-load-btn").addEventListener("click", () => {
      state.soundId = def.id;
      state.seed = f.seed;
      state.params = { ...def.defaults, ...f.params };
      syncSlidersFromState();
      renderPresetGrid();
      doRender(true);
    });
    row.querySelector(".fav-del-btn").addEventListener("click", () => {
      const updated = getFavorites().filter((_, i) => i !== idx);
      saveFavorites(updated);
      renderFavorites();
    });
    els.favList.appendChild(row);
  });
}

// Stinger Builder UI
function renderStingerUI() {
  const layers = state.stingerLayers;
  els.addLayerBtn.disabled = layers.length >= 3;
  els.useCurrentLayerBtn.disabled = layers.length >= 3;

  // Timeline visualization
  let maxEnd = 1.5;
  for (const l of layers) {
    maxEnd = Math.max(maxEnd, (l.offset || 0) + (l.length || 1.0));
  }
  els.stingerTimelineViz.innerHTML = "";
  layers.forEach((l, idx) => {
    const def = getSoundDef(l.soundId);
    const track = document.createElement("div");
    track.className = "tl-track";
    const bar = document.createElement("div");
    bar.className = "tl-bar c" + (idx % 3);
    const leftPct = ((l.offset || 0) / maxEnd) * 100;
    const widthPct = Math.max(8, ((l.length || 1.0) / maxEnd) * 100);
    bar.style.left = leftPct.toFixed(1) + "%";
    bar.style.width = Math.min(100 - leftPct, widthPct).toFixed(1) + "%";
    bar.textContent = (idx + 1) + ". " + def.name + " (" + Number(l.offset).toFixed(2) + "s)";
    track.appendChild(bar);
    els.stingerTimelineViz.appendChild(track);
  });

  // Layer rows
  els.stingerLayers.innerHTML = "";
  layers.forEach((l, idx) => {
    const row = document.createElement("div");
    row.className = "layer-row";

    const num = document.createElement("span");
    num.className = "layer-num";
    num.textContent = String(idx + 1);

    const sel = document.createElement("select");
    sel.className = "layer-select";
    sel.setAttribute("aria-label", "Layer " + (idx + 1) + " sound");
    for (const s of SOUNDS) {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.name;
      if (s.id === l.soundId) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener("change", () => {
      const def = getSoundDef(sel.value);
      l.soundId = def.id;
      l.length = def.defaults.length;
      delete l.params;
      renderStingerUI();
    });

    const offWrap = document.createElement("div");
    offWrap.className = "layer-ctrl";
    offWrap.innerHTML = '<label><span>Delay</span><span>' + Number(l.offset).toFixed(2) + 's</span></label>';
    const offInput = document.createElement("input");
    offInput.type = "range";
    offInput.min = "0";
    offInput.max = "3.5";
    offInput.step = "0.05";
    offInput.value = String(l.offset);
    offInput.addEventListener("input", () => {
      l.offset = parseFloat(offInput.value);
      renderStingerUI();
    });
    offWrap.appendChild(offInput);

    const gainWrap = document.createElement("div");
    gainWrap.className = "layer-ctrl";
    gainWrap.innerHTML = '<label><span>Level</span><span>' + (l.gainDb > 0 ? "+" : "") + Number(l.gainDb).toFixed(1) + ' dB</span></label>';
    const gainInput = document.createElement("input");
    gainInput.type = "range";
    gainInput.min = "-18";
    gainInput.max = "6";
    gainInput.step = "0.5";
    gainInput.value = String(l.gainDb);
    gainInput.addEventListener("input", () => {
      l.gainDb = parseFloat(gainInput.value);
      renderStingerUI();
    });
    gainWrap.appendChild(gainInput);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "fav-del-btn";
    delBtn.textContent = "✕";
    delBtn.disabled = layers.length <= 1;
    delBtn.setAttribute("aria-label", "Remove layer " + (idx + 1));
    delBtn.addEventListener("click", () => {
      state.stingerLayers.splice(idx, 1);
      renderStingerUI();
    });

    row.append(num, sel, offWrap, gainWrap, delBtn);
    els.stingerLayers.appendChild(row);
  });

  els.stingerStatus.textContent = layers.length + " layer" + (layers.length === 1 ? "" : "s") + " · ~" + maxEnd.toFixed(2) + "s";
}

// Event Listeners
els.catTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-tab");
  if (!btn) return;
  state.cat = btn.dataset.cat;
  for (const t of els.catTabs.querySelectorAll(".cat-tab")) {
    const active = t === btn;
    t.classList.toggle("active", active);
    t.setAttribute("aria-selected", String(active));
  }
  renderPresetGrid();
});

for (const [key, input] of Object.entries(els.sliders)) {
  input.addEventListener("input", () => {
    state.params[key] = key === "length" ? parseFloat(input.value) : parseInt(input.value, 10);
    syncSlidersFromState();
    scheduleRender(false);
  });
}

document.querySelectorAll(".bit-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.bits = parseInt(btn.dataset.bits, 10);
    document.querySelectorAll(".bit-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    updateUrlHash();
  });
});

els.playBtn.addEventListener("click", () => {
  if (state.activeSource) {
    stopPlayback();
  } else if (state.buffer) {
    playBuffer(state.buffer, false);
  }
});

els.downloadBtn.addEventListener("click", () => {
  if (!state.buffer) return;
  const blob = encodeWav(state.buffer, state.bits);
  triggerDownload(blob, "ff-sfx-" + state.soundId + "-48k-" + state.bits + "bit.wav");
  setStatus("Downloaded " + state.bits + "-bit WAV");
});

els.randomizeBtn.addEventListener("click", () => {
  state.seed = Math.floor(1000 + Math.random() * 8999);
  doRender(true);
});

els.resetBtn.addEventListener("click", () => {
  const def = getSoundDef(state.soundId);
  state.params = { ...def.defaults };
  syncSlidersFromState();
  doRender(false);
});

els.saveFavBtn.addEventListener("click", () => {
  const favs = getFavorites();
  favs.unshift({
    soundId: state.soundId,
    seed: state.seed,
    params: { ...state.params },
    savedAt: Date.now(),
  });
  saveFavorites(favs);
  renderFavorites();
  setStatus("Saved to Favorites ★");
});

els.copyLinkBtn.addEventListener("click", async () => {
  updateUrlHash();
  try {
    await navigator.clipboard.writeText(location.href);
    setStatus("Share link copied!");
  } catch (_) {
    setStatus("Link updated in address bar");
  }
});

// Stinger Builder Events
document.querySelectorAll("[data-stinger-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.stingerPreset;
    if (STINGER_PRESETS[key]) {
      state.stingerLayers = STINGER_PRESETS[key].map((l) => ({ ...l }));
      renderStingerUI();
    }
  });
});

els.addLayerBtn.addEventListener("click", () => {
  if (state.stingerLayers.length >= 3) return;
  const last = state.stingerLayers[state.stingerLayers.length - 1];
  const nextOffset = last ? Math.min(3.0, Number((last.offset + 0.55).toFixed(2))) : 0;
  state.stingerLayers.push({ soundId: "trailer-hit", offset: nextOffset, gainDb: 0, length: 0.95 });
  renderStingerUI();
});

els.useCurrentLayerBtn.addEventListener("click", () => {
  if (state.stingerLayers.length >= 3) return;
  const last = state.stingerLayers[state.stingerLayers.length - 1];
  const nextOffset = last ? Math.min(3.0, Number((last.offset + 0.5).toFixed(2))) : 0;
  state.stingerLayers.push({
    soundId: state.soundId,
    offset: nextOffset,
    gainDb: 0,
    length: state.params.length,
    params: { ...state.params },
  });
  renderStingerUI();
});

els.playStingerBtn.addEventListener("click", async () => {
  els.stingerStatus.textContent = "Rendering stinger…";
  try {
    const buf = await renderStinger(state.stingerLayers, state.seed);
    els.stingerStatus.textContent = "Playing " + buf.duration.toFixed(2) + "s stinger";
    playBuffer(buf, true);
  } catch (err) {
    els.stingerStatus.textContent = "Error: " + err.message;
  }
});

els.downloadStingerBtn.addEventListener("click", async () => {
  els.stingerStatus.textContent = "Exporting stinger WAV…";
  try {
    const buf = await renderStinger(state.stingerLayers, state.seed);
    const blob = encodeWav(buf, state.bits);
    triggerDownload(blob, "ff-stinger-48k-" + state.bits + "bit.wav");
    els.stingerStatus.textContent = "Exported " + buf.duration.toFixed(2) + "s (" + state.bits + "-bit WAV)";
  } catch (err) {
    els.stingerStatus.textContent = "Error: " + err.message;
  }
});

// Expose test hook for automated QC verification
window.__SFX_STUDIO__ = {
  SOUNDS,
  state,
  renderSound,
  renderStinger,
  encodeWav,
  getPeakDbfs,
  selectSound,
};

// Initialize
loadFromUrlHash();
document.querySelectorAll(".bit-btn").forEach((b) => {
  const active = parseInt(b.dataset.bits, 10) === state.bits;
  b.classList.toggle("active", active);
  b.setAttribute("aria-pressed", String(active));
});
syncSlidersFromState();
renderPresetGrid();
renderFavorites();
renderStingerUI();
doRender(false);
