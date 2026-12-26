// Flippin Fin Sound Generator — Real-Sample Web Audio Groove Engine & Seamless Loop Exporter
// 100% client-side, MIT-licensed FluidR3_GM multi-samples, zero external API calls.

const SAMPLE_RATE = 44100;

const SAMPLE_MAP = {
  guitar: [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76],
  piano:  [36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84],
  banjo:  [50, 54, 58, 62, 66, 70, 74],
  bass:   [28, 31, 34, 37, 40, 43, 46, 49, 52, 55],
  drums:  ["kick", "snare", "rim", "hat_closed", "hat_open", "shaker", "crash", "brush_tap", "brush_swish"]
};

const KEYS = {
  G_maj: { label: "G Major", slug: "gmaj", root: 55, minor: false, scale: [0, 2, 4, 5, 7, 9, 11] },
  C_maj: { label: "C Major", slug: "cmaj", root: 48, minor: false, scale: [0, 2, 4, 5, 7, 9, 11] },
  D_maj: { label: "D Major", slug: "dmaj", root: 50, minor: false, scale: [0, 2, 4, 5, 7, 9, 11] },
  A_maj: { label: "A Major", slug: "amaj", root: 57, minor: false, scale: [0, 2, 4, 5, 7, 9, 11] },
  E_min: { label: "E Minor", slug: "emin", root: 52, minor: true,  scale: [0, 2, 3, 5, 7, 8, 10] },
  A_min: { label: "A Minor", slug: "amin", root: 57, minor: true,  scale: [0, 2, 3, 5, 7, 8, 10] },
  D_min: { label: "D Minor", slug: "dmin", root: 50, minor: true,  scale: [0, 2, 3, 5, 7, 8, 10] }
};

const MAJOR_PROGRESSIONS = [
  [0, 4, 5, 3], // I - V - vi - IV
  [0, 3, 5, 4], // I - IV - vi - V
  [0, 5, 3, 4], // I - vi - IV - V
  [3, 0, 4, 5], // IV - I - V - vi
  [0, 3, 0, 4], // I - IV - I - V
  [0, 4, 3, 0]  // I - V - IV - I
];

const MINOR_PROGRESSIONS = [
  [0, 5, 2, 6], // i - VI - III - VII
  [0, 3, 5, 4], // i - iv - VI - v
  [0, 6, 5, 6], // i - VII - VI - VII
  [0, 2, 6, 3]  // i - III - VII - iv
];

const PRESETS = [
  {
    id: "campfire_acoustic",
    name: "Campfire Acoustic",
    slug: "campfire-acoustic",
    desc: "Warm strummed guitar, upright bass & cozy brushes",
    bpm: 92,
    key: "G_maj",
    groove: "acoustic_strum",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "campfire",
    seed: 104,
    mixer: {
      guitar:   { on: true,  vol: 86 },
      piano:    { on: false, vol: 45 },
      banjo:    { on: false, vol: 50 },
      bass:     { on: true,  vol: 76 },
      drums:    { on: true,  vol: 58 },
      ambience: { on: true,  vol: 26 }
    }
  },
  {
    id: "upbeat_adventure",
    name: "Upbeat Adventure",
    slug: "upbeat-adventure",
    desc: "Energetic guitar, banjo melody & crisp Shorts beat",
    bpm: 118,
    key: "D_maj",
    groove: "driving_adventure",
    bars: 8,
    guitarStyle: "strum",
    ambienceType: "river",
    seed: 217,
    mixer: {
      guitar:   { on: true,  vol: 86 },
      piano:    { on: true,  vol: 48 },
      banjo:    { on: true,  vol: 68 },
      bass:     { on: true,  vol: 76 },
      drums:    { on: true,  vol: 76 },
      ambience: { on: false, vol: 20 }
    }
  },
  {
    id: "river_chill",
    name: "River Chill",
    slug: "river-chill",
    desc: "Mellow piano, soft brush groove & Colorado river",
    bpm: 82,
    key: "E_min",
    groove: "laid_back_brush",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 332,
    mixer: {
      guitar:   { on: true,  vol: 56 },
      piano:    { on: true,  vol: 86 },
      banjo:    { on: false, vol: 40 },
      bass:     { on: true,  vol: 74 },
      drums:    { on: true,  vol: 56 },
      ambience: { on: true,  vol: 34 }
    }
  },
  {
    id: "morning_briefing",
    name: "Morning Briefing",
    slug: "morning-briefing",
    desc: "Clean rhythmic piano, crisp guitar & light pulse",
    bpm: 108,
    key: "C_maj",
    groove: "minimal_pulse",
    bars: 8,
    guitarStyle: "strum",
    ambienceType: "river",
    seed: 419,
    mixer: {
      guitar:   { on: true,  vol: 70 },
      piano:    { on: true,  vol: 82 },
      banjo:    { on: false, vol: 45 },
      bass:     { on: true,  vol: 70 },
      drums:    { on: true,  vol: 62 },
      ambience: { on: false, vol: 18 }
    }
  },
  {
    id: "backcountry_folk",
    name: "Backcountry Folk",
    slug: "backcountry-folk",
    desc: "Fingerpicked guitar, lively banjo roll & folk bounce",
    bpm: 104,
    key: "A_maj",
    groove: "folk_bounce",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 528,
    mixer: {
      guitar:   { on: true,  vol: 84 },
      piano:    { on: false, vol: 42 },
      banjo:    { on: true,  vol: 78 },
      bass:     { on: true,  vol: 78 },
      drums:    { on: true,  vol: 66 },
      ambience: { on: true,  vol: 20 }
    }
  }
];

const MIXER_META = [
  { id: "guitar",   name: "Acoustic Guitar", sub: "Multi-sampled steel string" },
  { id: "piano",    name: "Warm Piano",      sub: "Multi-sampled grand piano" },
  { id: "banjo",    name: "Folk Banjo",      sub: "Acoustic pluck & rolls" },
  { id: "bass",     name: "Acoustic Bass",   sub: "Upright double bass" },
  { id: "drums",    name: "Acoustic Drums",  sub: "Real kit & brushes" },
  { id: "ambience", name: "Nature Ambience", sub: "Seamless river / campfire" }
];

// --- State ---
const state = {
  presetId: PRESETS[0].id,
  bpm: PRESETS[0].bpm,
  key: PRESETS[0].key,
  groove: PRESETS[0].groove,
  bars: PRESETS[0].bars,
  mode: "loop", // "loop" | "oneshot"
  loopPreview: true,
  seed: PRESETS[0].seed,
  guitarStyle: PRESETS[0].guitarStyle,
  ambienceType: PRESETS[0].ambienceType,
  mixer: structuredClone(PRESETS[0].mixer)
};

// Audio runtime
let liveCtx = null;
let currentSource = null;
let currentAnalyser = null;
let isPlaying = false;
let playStartTime = 0;
let rafId = null;

let renderedBuffer = null;
let renderedKey = "";
let isRendering = false;
let rerenderTimer = null;

const sampleCache = new Map(); // url -> AudioBuffer
const loadingPromises = new Map(); // inst -> Promise

// --- Deterministic PRNG ---
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getLiveContext() {
  if (!liveCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    liveCtx = new AudioCtx({ sampleRate: SAMPLE_RATE });
  }
  return liveCtx;
}

// --- Sample Loading ---
async function loadInstrumentSamples(inst) {
  if (inst === "ambience") return;
  if (loadingPromises.has(inst)) return loadingPromises.get(inst);

  const list = SAMPLE_MAP[inst];
  const ctx = getLiveContext();
  const p = Promise.all(
    list.map(async (item) => {
      const file = inst === "drums" ? `./samples/drums/${item}.mp3` : `./samples/${inst}/n${item}.mp3`;
      if (sampleCache.has(file)) return;
      const resp = await fetch(file);
      if (!resp.ok) throw new Error(`Failed to load sample ${file} (${resp.status})`);
      const arr = await resp.arrayBuffer();
      const buf = await ctx.decodeAudioData(arr);
      sampleCache.set(file, buf);
    })
  );
  loadingPromises.set(inst, p);
  try {
    await p;
  } catch (err) {
    loadingPromises.delete(inst);
    throw err;
  }
}

async function ensureActiveSamplesLoaded() {
  const needed = Object.keys(state.mixer).filter(
    (id) => id !== "ambience" && state.mixer[id].on && state.mixer[id].vol > 0
  );
  const missing = needed.filter((id) => !loadingPromises.has(id));
  if (missing.length > 0) {
    setStatus(`Loading real ${missing.join(", ")} samples…`, true);
  }
  await Promise.all(needed.map((id) => loadInstrumentSamples(id)));
}

function findNearestSample(inst, midiNote) {
  const notes = SAMPLE_MAP[inst];
  let best = notes[0];
  let bestDiff = Math.abs(midiNote - best);
  for (let i = 1; i < notes.length; i++) {
    const d = Math.abs(midiNote - notes[i]);
    if (d < bestDiff) {
      bestDiff = d;
      best = notes[i];
    }
  }
  const file = `./samples/${inst}/n${best}.mp3`;
  return {
    buffer: sampleCache.get(file),
    rate: Math.pow(2, (midiNote - best) / 12)
  };
}

// --- Harmony & Chord Voicing Helpers ---
function degreeToChord(keyDef, degree) {
  const sc = keyDef.scale;
  const r = keyDef.root + sc[degree % 7];
  const third = keyDef.root + sc[(degree + 2) % 7] + (degree + 2 >= 7 ? 12 : 0);
  const fifth = keyDef.root + sc[(degree + 4) % 7] + (degree + 4 >= 7 ? 12 : 0);
  const seventh = keyDef.root + sc[(degree + 6) % 7] + (degree + 6 >= 7 ? 12 : 0);
  const ninth = keyDef.root + sc[(degree + 1) % 7] + 12;

  // Keep bass root in upright bass sweet spot (E1=28 to F2=41)
  let bassRoot = r - 12;
  while (bassRoot > 43) bassRoot -= 12;
  while (bassRoot < 28) bassRoot += 12;

  // Realistic 5-string acoustic guitar voicing in E2 (40) - E5 (76)
  let gRoot = r;
  while (gRoot < 40) gRoot += 12;
  while (gRoot > 52) gRoot -= 12;
  const gFifth = gRoot + (fifth - r);
  const gOct = gRoot + 12;
  const gThird = gRoot + 12 + (third - r);
  const gTop = gFifth + 12 <= 74 ? gFifth + 12 : gOct;

  // Warm open piano voicing
  let pBass = r;
  while (pBass < 43) pBass += 12;
  while (pBass > 55) pBass -= 12;
  const pVoicing = [
    pBass,
    pBass + (fifth - r),
    pBass + 12 + (third - r),
    pBass + 12 + (fifth - r),
    pBass + (ninth - r) <= 78 ? pBass + (ninth - r) : pBass + (seventh - r)
  ];

  // Banjo sweet spot (D3=50 to D5=74)
  let bRoot = r + 12;
  while (bRoot < 50) bRoot += 12;
  while (bRoot > 62) bRoot -= 12;
  const bChord = [
    bRoot,
    bRoot + (third - r),
    bRoot + (fifth - r),
    bRoot + 12
  ];

  return {
    root: r,
    bassRoot,
    bassFifth: bassRoot + (fifth - r),
    guitar: [gRoot, gFifth, gOct, gThird, gTop],
    piano: pVoicing,
    banjo: bChord,
    scalePitches: sc.map((s) => bRoot + s)
  };
}

// --- Duration & Bar Cap Logic ---
function getBarDurationSec(bpm) {
  return 4 * (60 / bpm);
}

function getClipDurationSec(bpm, bars, mode) {
  const base = bars * getBarDurationSec(bpm);
  if (mode === "loop") return base;
  // One-shot adds a short resolving ring-out, capped cleanly at 30.0s
  return Math.min(30.0, base + 2.2);
}

function getMaxAllowedBars(bpm) {
  const barSec = getBarDurationSec(bpm);
  if (16 * barSec <= 30.0) return 16;
  if (8 * barSec <= 30.0) return 8;
  return 4;
}

// --- Procedural Warm Room Impulse Response ---
function createRoomIR(ctx, duration = 1.15) {
  const length = Math.round(duration * ctx.sampleRate);
  const ir = ctx.createBuffer(2, length, ctx.sampleRate);
  const rng = mulberry32(9001);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, 2.8);
      // Warm wooden-room damping (progressively darker tail)
      const white = rng() * 2 - 1;
      const alpha = 0.24 * (1 - t * 0.65) + 0.05;
      lp += alpha * (white - lp);
      data[i] = lp * env * 0.55;
    }
  }
  return ir;
}

// --- Seamless Procedural Nature Ambience (River / Campfire) ---
function createSeamlessAmbienceBuffer(ctx, totalSamples, type, seed) {
  const fadeSamples = Math.min(Math.round(1.4 * ctx.sampleRate), Math.floor(totalSamples / 4));
  const rawLen = totalSamples + fadeSamples;
  const rng = mulberry32(seed + (type === "river" ? 777 : 555));

  const out = ctx.createBuffer(2, totalSamples, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(rawLen);
    if (type === "river") {
      // Sculpted pink-ish water flow with gentle slow stereo undulation
      let b0 = 0, b1 = 0, b2 = 0, lp = 0, hpPrev = 0;
      const phaseOffset = ch * 1.9;
      for (let i = 0; i < rawLen; i++) {
        const w = rng() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        const pink = (b0 + b1 + b2 + w * 0.018) * 1.35;
        // High-pass above ~140Hz so it doesn't muddy the bass
        const hp = pink - hpPrev * 0.975;
        hpPrev = pink;
        // Gentle low-pass around ~2.2kHz
        lp += 0.22 * (hp - lp);
        const t = i / ctx.sampleRate;
        const swell = 0.82 + 0.18 * Math.sin(t * 0.65 + phaseOffset) * Math.cos(t * 0.27);
        raw[i] = lp * swell * 0.36;
      }
    } else {
      // Campfire warmth: soft hearth rumble + sparse organic crackle ticks
      let lp = 0, lp2 = 0;
      let crackleEnv = 0;
      for (let i = 0; i < rawLen; i++) {
        const w = rng() * 2 - 1;
        lp += 0.018 * (w - lp);
        lp2 += 0.045 * (lp - lp2);
        // Occasional soft crackle pop
        if (rng() < 0.00018) {
          crackleEnv = 0.22 + rng() * 0.38;
        }
        const crackle = crackleEnv > 0.001 ? (rng() * 2 - 1) * crackleEnv * 0.45 : 0;
        crackleEnv *= 0.985;
        raw[i] = lp2 * 0.95 + crackle;
      }
    }

    // Equal-power circular crossfade so [end] flows into [0] seamlessly
    const dst = out.getChannelData(ch);
    for (let i = 0; i < totalSamples; i++) {
      dst[i] = raw[i];
    }
    for (let i = 0; i < fadeSamples; i++) {
      const p = i / fadeSamples;
      const fadeIn = Math.sin(p * Math.PI * 0.5);
      const fadeOut = Math.cos(p * Math.PI * 0.5);
      dst[i] = raw[i] * fadeIn + raw[totalSamples + i] * fadeOut;
    }
  }
  return out;
}

// --- Schedule Musical Arrangement into OfflineAudioContext ---
function buildEvents(cfg) {
  const rng = mulberry32(cfg.seed * 7919 + 13);
  const keyDef = KEYS[cfg.key];
  const progs = keyDef.minor ? MINOR_PROGRESSIONS : MAJOR_PROGRESSIONS;
  const prog = progs[Math.floor(rng() * progs.length)];
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * 4;
  const loopSec = cfg.bars * barSec;

  const events = [];
  const jitter = (ms) => ((rng() * 2 - 1) * ms) / 1000;
  const velVar = (base, spread = 0.1) => Math.max(0.15, Math.min(1.0, base + (rng() * 2 - 1) * spread));

  // Helper to wrap negative start times on bar 1 beat 1 cleanly into loop end (or clamp to 0 in oneshot)
  const addNote = (inst, note, time, dur, vel, pan = 0) => {
    let t = time;
    if (cfg.mode === "loop") {
      if (t < 0) t += loopSec;
      if (t >= loopSec) t -= loopSec;
    } else {
      if (t < 0) t = 0;
    }
    events.push({ inst, note, time: t, dur, vel, pan });
  };

  // Pick slight pattern variations based on seed
  const strumVariant = Math.floor(rng() * 2);
  const banjoDensity = rng() > 0.45 ? "roll" : "melodic";

  for (let bar = 0; bar < cfg.bars; bar++) {
    const deg = prog[bar % prog.length];
    const nextDeg = prog[(bar + 1) % prog.length];
    const chord = degreeToChord(keyDef, deg);
    const nextChord = degreeToChord(keyDef, nextDeg);
    const barStart = bar * barSec;

    // 1. ACOUSTIC GUITAR
    if (cfg.mixer.guitar.on && cfg.mixer.guitar.vol > 0) {
      const useFingerpick =
        cfg.guitarStyle === "fingerpick" ||
        cfg.groove === "laid_back_brush";

      if (useFingerpick) {
        // Warm Travis-picking 8th-note arpeggio pattern
        const g = chord.guitar;
        const pickSeq = [0, 3, 1, 4, 2, 3, 1, 4];
        for (let step = 0; step < 8; step++) {
          const t = barStart + step * (beatSec * 0.5) + jitter(7);
          const strIdx = pickSeq[step];
          const isThumb = step % 2 === 0;
          const v = velVar(isThumb ? 0.62 : 0.50, 0.08);
          addNote("guitar", g[strIdx], t, beatSec * 1.45, v);
          if (step === 0) {
            // Subtle pinch on beat 1
            addNote("guitar", g[4], t + 0.008, beatSec * 1.5, velVar(0.46, 0.06));
          }
        }
      } else {
        // Natural acoustic strumming (downstrokes roll low->high, upstrokes roll high->low)
        const pattern =
          strumVariant === 0
            ? [
                { b: 0.0, dir: "D", vel: 0.72 },
                { b: 1.0, dir: "D", vel: 0.52 },
                { b: 1.5, dir: "U", vel: 0.44 },
                { b: 2.5, dir: "U", vel: 0.48 },
                { b: 3.0, dir: "D", vel: 0.60 },
                { b: 3.5, dir: "U", vel: 0.42 }
              ]
            : [
                { b: 0.0, dir: "D", vel: 0.74 },
                { b: 0.5, dir: "U", vel: 0.36 },
                { b: 1.5, dir: "U", vel: 0.46 },
                { b: 2.0, dir: "D", vel: 0.62 },
                { b: 3.0, dir: "D", vel: 0.56 },
                { b: 3.5, dir: "U", vel: 0.44 }
              ];
        for (const st of pattern) {
          const baseT = barStart + st.b * beatSec + jitter(8);
          const strings = st.dir === "D" ? chord.guitar : chord.guitar.slice(2).reverse();
          const rollStep = st.dir === "D" ? 0.015 : 0.011;
          strings.forEach((n, idx) => {
            addNote(
              "guitar",
              n,
              baseT + idx * rollStep,
              beatSec * 1.15,
              velVar(st.vel * (st.dir === "D" ? 1 - idx * 0.04 : 0.92), 0.06)
            );
          });
        }
      }
    }

    // 2. WARM ACOUSTIC PIANO
    if (cfg.mixer.piano.on && cfg.mixer.piano.vol > 0) {
      const p = chord.piano;
      // Beat 1 warm rolled chord
      p.forEach((n, idx) => {
        addNote("piano", n, barStart + idx * 0.014 + jitter(6), beatSec * 2.2, velVar(0.56 - idx * 0.03, 0.06));
      });
      // Beat 3 gentle pulse
      [p[0], p[2], p[3]].forEach((n, idx) => {
        addNote("piano", n, barStart + 2.0 * beatSec + idx * 0.012 + jitter(7), beatSec * 1.6, velVar(0.46, 0.06));
      });
      // Tasteful melodic top note on beat 3.5 / 4 on even bars
      if (bar % 2 === 1) {
        const topNote = p[4] + (rng() > 0.5 ? 2 : 0);
        addNote("piano", topNote, barStart + 3.5 * beatSec + jitter(6), beatSec * 0.85, velVar(0.44, 0.05));
      }
    }

    // 3. FOLK BANJO / ACOUSTIC PLUCK
    if (cfg.mixer.banjo.on && cfg.mixer.banjo.vol > 0) {
      const b = chord.banjo;
      if (banjoDensity === "roll") {
        // Forward-backward acoustic roll with breathing space
        const rollIdx = [0, 1, 2, 3, 2, 1, 3, 2];
        for (let step = 0; step < 8; step++) {
          if (step === 4 && rng() > 0.65) continue; // natural breath
          const t = barStart + step * (beatSec * 0.5) + jitter(7);
          const accent = step === 0 || step === 3 || step === 6 ? 0.58 : 0.42;
          addNote("banjo", b[rollIdx[step]], t, beatSec * 0.65, velVar(accent, 0.07));
        }
      } else {
        // Syncopated melodic folk pluck
        const spots = [0.0, 0.75, 1.5, 2.0, 2.75, 3.5];
        spots.forEach((sp, i) => {
          const note = i % 3 === 1 ? b[3] : b[i % b.length];
          addNote("banjo", note, barStart + sp * beatSec + jitter(7), beatSec * 0.6, velVar(i === 0 ? 0.6 : 0.46, 0.07));
        });
      }
    }

    // 4. ACOUSTIC UPRIGHT BASS
    if (cfg.mixer.bass.on && cfg.mixer.bass.vol > 0) {
      addNote("bass", chord.bassRoot, barStart + jitter(5), beatSec * 1.4, velVar(0.78, 0.05));
      if (cfg.groove === "driving_adventure" || cfg.groove === "folk_bounce") {
        addNote("bass", chord.bassFifth, barStart + 1.5 * beatSec + jitter(6), beatSec * 0.7, velVar(0.62, 0.05));
        addNote("bass", chord.bassRoot, barStart + 2.0 * beatSec + jitter(5), beatSec * 1.1, velVar(0.72, 0.05));
        // Subtle passing tone into next bar
        const approach = nextChord.bassRoot > chord.bassRoot ? nextChord.bassRoot - 2 : nextChord.bassRoot + 2;
        addNote("bass", approach, barStart + 3.5 * beatSec + jitter(6), beatSec * 0.48, velVar(0.58, 0.05));
      } else {
        addNote("bass", chord.bassFifth, barStart + 2.0 * beatSec + jitter(6), beatSec * 1.35, velVar(0.68, 0.05));
        if (bar % 2 === 1) {
          addNote("bass", chord.bassRoot, barStart + 3.5 * beatSec + jitter(6), beatSec * 0.5, velVar(0.56, 0.05));
        }
      }
    }

    // 5. ACOUSTIC / BRUSHED DRUMS
    if (cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      const hit = (name, beatOffset, vel) => {
        addNote("drums", name, barStart + beatOffset * beatSec + jitter(5), 1.5, velVar(vel, 0.05));
      };

      if (cfg.groove === "acoustic_strum") {
        hit("kick", 0, 0.68);
        hit("kick", 2.5, 0.52);
        hit("rim", 1, 0.56);
        hit("rim", 3, 0.60);
        hit("brush_tap", 1, 0.34);
        hit("brush_tap", 3, 0.36);
        for (let s = 0; s < 8; s++) hit("shaker", s * 0.5, s % 2 === 0 ? 0.36 : 0.22);
      } else if (cfg.groove === "driving_adventure") {
        if (bar === 0) hit("crash", 0, 0.34);
        hit("kick", 0, 0.78);
        hit("kick", 1.5, 0.54);
        hit("kick", 2.0, 0.68);
        hit("snare", 1, 0.68);
        hit("snare", 3, 0.72);
        for (let s = 0; s < 8; s++) {
          if (s === 7 && bar % 2 === 1) hit("hat_open", s * 0.5, 0.38);
          else hit("hat_closed", s * 0.5, s % 2 === 0 ? 0.44 : 0.28);
        }
      } else if (cfg.groove === "laid_back_brush") {
        hit("kick", 0, 0.56);
        hit("kick", 2.5, 0.42);
        hit("brush_swish", 1, 0.54);
        hit("brush_swish", 3, 0.56);
        hit("brush_tap", 0.5, 0.28);
        hit("brush_tap", 2.0, 0.30);
        hit("brush_tap", 3.5, 0.28);
        for (let s = 0; s < 4; s++) hit("shaker", s, 0.22);
      } else if (cfg.groove === "folk_bounce") {
        hit("kick", 0, 0.74);
        hit("kick", 2, 0.68);
        hit("rim", 1, 0.60);
        hit("rim", 3, 0.64);
        hit("brush_tap", 1, 0.44);
        hit("brush_tap", 3, 0.46);
        for (let s = 0; s < 8; s++) hit("shaker", s * 0.5, s % 2 === 1 ? 0.40 : 0.26);
      } else {
        // minimal_pulse — super clean under voiceover
        hit("kick", 0, 0.60);
        hit("rim", 2, 0.48);
        for (let s = 0; s < 8; s++) hit("shaker", s * 0.5, s % 2 === 0 ? 0.32 : 0.18);
      }
    }
  }

  // One-Shot resolving tonic chord at bar N
  if (cfg.mode === "oneshot") {
    const tonic = degreeToChord(keyDef, 0);
    const endT = loopSec;
    if (cfg.mixer.guitar.on && cfg.mixer.guitar.vol > 0) {
      tonic.guitar.forEach((n, idx) => {
        addNote("guitar", n, endT + idx * 0.022, 2.2, 0.68 - idx * 0.04);
      });
    }
    if (cfg.mixer.piano.on && cfg.mixer.piano.vol > 0) {
      tonic.piano.forEach((n, idx) => {
        addNote("piano", n, endT + idx * 0.018, 2.2, 0.56 - idx * 0.03);
      });
    }
    if (cfg.mixer.bass.on && cfg.mixer.bass.vol > 0) {
      addNote("bass", tonic.bassRoot, endT, 1.8, 0.74);
    }
    if (cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      addNote("drums", "kick", endT, 0.8, 0.62);
      addNote("drums", "crash", endT, 1.8, 0.30);
    }
  }

  return events;
}

// --- Offline Render Engine (Seamless Loop Wrap + Master Polish) ---
async function renderClip() {
  const key = JSON.stringify(state);
  if (renderedBuffer && renderedKey === key) return renderedBuffer;

  isRendering = true;
  setStatus("Rendering real acoustic instruments…", true);
  await ensureActiveSamplesLoaded();

  const barSec = getBarDurationSec(state.bpm);
  const loopSec = state.bars * barSec;
  const loopSamples = Math.round(loopSec * SAMPLE_RATE);

  const isLoop = state.mode === "loop";
  const tailSec = isLoop ? 2.8 : 2.2;
  const totalSec = isLoop ? loopSec + tailSec : Math.min(30.0, loopSec + tailSec);
  const renderSamples = Math.round(totalSec * SAMPLE_RATE);

  const offline = new OfflineAudioContext(2, renderSamples, SAMPLE_RATE);

  // Master EQ + Glue Compressor
  const lowShelf = offline.createBiquadFilter();
  lowShelf.type = "lowshelf";
  lowShelf.frequency.value = 110;
  lowShelf.gain.value = 1.6;

  const mudDip = offline.createBiquadFilter();
  mudDip.type = "peaking";
  mudDip.frequency.value = 320;
  mudDip.Q.value = 1.1;
  mudDip.gain.value = -1.5;

  const airShelf = offline.createBiquadFilter();
  airShelf.type = "highshelf";
  airShelf.frequency.value = 7800;
  airShelf.gain.value = 1.4;

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 12;
  comp.ratio.value = 2.4;
  comp.attack.value = 0.015;
  comp.release.value = 0.18;

  const masterGain = offline.createGain();
  masterGain.gain.value = 1.05;

  // Shared Warm Room Reverb
  const convolver = offline.createConvolver();
  convolver.buffer = createRoomIR(offline, 1.15);
  const reverbGain = offline.createGain();
  reverbGain.gain.value = 0.24;

  const dryBus = offline.createGain();
  dryBus.connect(lowShelf);
  convolver.connect(reverbGain);
  reverbGain.connect(lowShelf);

  lowShelf.connect(mudDip);
  mudDip.connect(airShelf);
  airShelf.connect(comp);
  comp.connect(masterGain);
  masterGain.connect(offline.destination);

  // Instrument buses with stereo placement & tailored reverb sends
  const instConfig = {
    guitar: { pan: -0.22, gain: 0.72, rev: 0.34 },
    piano:  { pan:  0.22, gain: 0.68, rev: 0.42 },
    banjo:  { pan:  0.34, gain: 0.56, rev: 0.30 },
    bass:   { pan:  0.00, gain: 0.88, rev: 0.06 },
    drums:  { pan:  0.00, gain: 0.78, rev: 0.18 }
  };

  const buses = {};
  for (const [id, ic] of Object.entries(instConfig)) {
    const g = offline.createGain();
    const userVol = state.mixer[id].on ? state.mixer[id].vol / 100 : 0;
    g.gain.value = ic.gain * userVol;

    const pan = offline.createStereoPanner();
    pan.pan.value = ic.pan;

    const send = offline.createGain();
    send.gain.value = ic.rev;

    g.connect(pan);
    pan.connect(dryBus);
    pan.connect(send);
    send.connect(convolver);
    buses[id] = g;
  }

  // Schedule musical events
  const events = buildEvents(state);
  for (const ev of events) {
    if (!state.mixer[ev.inst]?.on || state.mixer[ev.inst].vol <= 0) continue;
    let buf, rate = 1.0;
    if (ev.inst === "drums") {
      buf = sampleCache.get(`./samples/drums/${ev.note}.mp3`);
    } else {
      const m = findNearestSample(ev.inst, ev.note);
      buf = m.buffer;
      rate = m.rate;
    }
    if (!buf) continue;

    const src = offline.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;

    const noteGain = offline.createGain();
    noteGain.gain.setValueAtTime(ev.vel, ev.time);
    if (ev.inst !== "drums") {
      const releaseStart = ev.time + Math.max(0.08, ev.dur);
      noteGain.gain.setValueAtTime(ev.vel, releaseStart);
      noteGain.gain.exponentialRampToValueAtTime(0.001, releaseStart + 0.28);
    }

    src.connect(noteGain);
    noteGain.connect(buses[ev.inst]);
    src.start(ev.time);
    if (ev.inst !== "drums") {
      src.stop(ev.time + ev.dur + 0.34);
    }
  }

  // Render musical mix
  const rawMusic = await offline.startRendering();

  // Build final AudioBuffer (exact loopSamples in Loop Mode, or totalSamples in One-Shot)
  const finalLen = isLoop ? loopSamples : renderSamples;
  const ctx = getLiveContext();
  const finalBuf = ctx.createBuffer(2, finalLen, SAMPLE_RATE);

  // Optional Seamless Nature Ambience
  let ambBuf = null;
  const ambVol = state.mixer.ambience.on ? (state.mixer.ambience.vol / 100) * 0.42 : 0;
  if (ambVol > 0) {
    ambBuf = createSeamlessAmbienceBuffer(ctx, finalLen, state.ambienceType, state.seed);
  }

  let peak = 0;
  for (let ch = 0; ch < 2; ch++) {
    const srcData = rawMusic.getChannelData(ch);
    const dstData = finalBuf.getChannelData(ch);
    const ambData = ambBuf ? ambBuf.getChannelData(ch) : null;

    for (let i = 0; i < finalLen; i++) {
      dstData[i] = srcData[i] + (ambData ? ambData[i] * ambVol : 0);
    }

    if (isLoop) {
      // Wrap tail [loopSamples .. renderSamples-1] additively into [0 .. tailLen-1]
      const tailLen = renderSamples - loopSamples;
      for (let i = 0; i < tailLen; i++) {
        dstData[i % loopSamples] += srcData[loopSamples + i];
      }
    } else {
      // Clean cosine fade-out on last 0.45s
      const fadeLen = Math.min(Math.round(0.45 * SAMPLE_RATE), finalLen);
      for (let i = 0; i < fadeLen; i++) {
        const p = i / fadeLen;
        const g = 0.5 * (1 + Math.cos(p * Math.PI));
        dstData[finalLen - fadeLen + i] *= g;
      }
    }

    for (let i = 0; i < finalLen; i++) {
      const a = Math.abs(dstData[i]);
      if (a > peak) peak = a;
    }
  }

  // Peak-safe normalization / soft ceiling at -1.0 dBFS (0.891) so it never clips
  const ceiling = 0.891;
  if (peak > ceiling) {
    const scale = ceiling / peak;
    for (let ch = 0; ch < 2; ch++) {
      const d = finalBuf.getChannelData(ch);
      for (let i = 0; i < finalLen; i++) d[i] *= scale;
    }
  } else if (peak > 0.01 && peak < 0.65) {
    // Gentle makeup gain if only 1 quiet instrument is soloed
    const scale = Math.min(1.6, 0.78 / peak);
    for (let ch = 0; ch < 2; ch++) {
      const d = finalBuf.getChannelData(ch);
      for (let i = 0; i < finalLen; i++) d[i] *= scale;
    }
  }

  renderedBuffer = finalBuf;
  renderedKey = key;
  isRendering = false;
  drawWaveform(finalBuf, 0);
  setStatus(
    isLoop
      ? `Ready · ${finalBuf.duration.toFixed(1)}s seamless loop (tails wrapped into bar 1)`
      : `Ready · ${finalBuf.duration.toFixed(1)}s one-shot clip with clean ending`,
    false
  );
  return finalBuf;
}

// --- 16-bit 44.1kHz Stereo PCM WAV Encoder ---
function encodeWav(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const ch0 = audioBuffer.getChannelData(0);
  const ch1 = numChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const s0 = Math.max(-1, Math.min(1, ch0[i]));
    const s1 = Math.max(-1, Math.min(1, ch1[i]));
    view.setInt16(offset, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true);
    offset += 2;
    view.setInt16(offset, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

// --- Playback & Visualizer ---
function stopPlayback() {
  if (currentSource) {
    try { currentSource.stop(); } catch {}
    currentSource.disconnect();
    currentSource = null;
  }
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  isPlaying = false;
  updatePlayButtonUI();
  if (renderedBuffer) {
    drawWaveform(renderedBuffer, 0);
    updateTimeLabel(0, renderedBuffer.duration);
  }
}

async function startPlayback() {
  try {
    const ctx = getLiveContext();
    if (ctx.state === "suspended") await ctx.resume();
    const buf = await renderClip();
    stopPlayback();

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = state.loopPreview;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyser.connect(ctx.destination);

    src.onended = () => {
      if (currentSource === src && !src.loop) {
        stopPlayback();
      }
    };

    playStartTime = ctx.currentTime;
    src.start(0);
    currentSource = src;
    currentAnalyser = analyser;
    isPlaying = true;
    updatePlayButtonUI();

    const tick = () => {
      if (!isPlaying || !renderedBuffer) return;
      const elapsed = ctx.currentTime - playStartTime;
      const dur = renderedBuffer.duration;
      const pos = state.loopPreview ? (elapsed % dur) : Math.min(elapsed, dur);
      drawWaveform(renderedBuffer, pos / dur);
      updateTimeLabel(pos, dur);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  } catch (err) {
    console.error("Playback error:", err);
    setStatus(`Error: ${err.message}`, false);
    isPlaying = false;
    updatePlayButtonUI();
  }
}

// --- Waveform Canvas Drawing ---
function drawWaveform(buf, progress = 0) {
  const canvas = document.getElementById("waveformCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 960;
  const h = canvas.clientHeight || 112;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Subtle bar gridlines
  ctx.strokeStyle = "rgba(159, 220, 240, 0.12)";
  ctx.lineWidth = 1;
  for (let b = 1; b < state.bars; b++) {
    const x = (b / state.bars) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Center line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  if (!buf) {
    // Idle placeholder wave
    ctx.fillStyle = "rgba(127, 208, 234, 0.35)";
    const barsCount = 96;
    const step = w / barsCount;
    for (let i = 0; i < barsCount; i++) {
      const amp = 8 + Math.abs(Math.sin(i * 0.28 + state.seed)) * 22;
      ctx.fillRect(i * step + 1, h / 2 - amp / 2, Math.max(2, step - 2), amp);
    }
    return;
  }

  const ch0 = buf.getChannelData(0);
  const barsCount = Math.min(180, Math.max(72, Math.floor(w / 5)));
  const step = w / barsCount;
  const samplesPerBar = Math.floor(ch0.length / barsCount);
  const playX = progress * w;

  for (let i = 0; i < barsCount; i++) {
    let maxVal = 0;
    const start = i * samplesPerBar;
    const stride = Math.max(1, Math.floor(samplesPerBar / 32));
    for (let j = 0; j < samplesPerBar; j += stride) {
      const v = Math.abs(ch0[start + j] || 0);
      if (v > maxVal) maxVal = v;
    }
    const barH = Math.max(4, maxVal * (h * 0.84));
    const x = i * step;
    ctx.fillStyle = x <= playX && isPlaying ? "#e8a24a" : "#7fd0ea";
    ctx.fillRect(x + 1, (h - barH) / 2, Math.max(2, step - 2), barH);
  }

  // Playhead line
  if (isPlaying) {
    ctx.fillStyle = "#ffe3b8";
    ctx.fillRect(playX - 1, 0, 2, h);
  }
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

function updateTimeLabel(cur, total) {
  const el = document.getElementById("waveTime");
  if (el) el.textContent = `${formatTime(cur)} / ${formatTime(total)}`;
}

function setStatus(text, busy = false) {
  const el = document.getElementById("statusText");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("busy", busy);
}

function updatePlayButtonUI() {
  const btn = document.getElementById("playBtn");
  const label = document.getElementById("playBtnLabel");
  const icon = document.getElementById("playIcon");
  if (!btn || !label || !icon) return;
  btn.classList.toggle("playing", isPlaying);
  label.textContent = isPlaying ? "Stop" : "Play Preview";
  icon.innerHTML = isPlaying
    ? '<path d="M6 6h12v12H6z"/>'
    : '<path d="M8 5v14l11-7z"/>';
}

// --- UI Sync ---
function syncUI() {
  // Enforce <= 30s bar cap
  const maxBars = getMaxAllowedBars(state.bpm);
  if (state.bars > maxBars) state.bars = maxBars;

  const dur = getClipDurationSec(state.bpm, state.bars, state.mode);
  document.getElementById("bpmSlider").value = String(state.bpm);
  document.getElementById("bpmValue").textContent = `${state.bpm} BPM`;
  document.getElementById("keySelect").value = state.key;
  document.getElementById("grooveSelect").value = state.groove;
  document.getElementById("ambienceType").value = state.ambienceType;
  document.getElementById("loopPreviewToggle").checked = state.loopPreview;

  document.getElementById("durationBadge").textContent = `${dur.toFixed(1)}s · ${state.bars} bars`;
  document.getElementById("barsDurationNote").textContent = `${dur.toFixed(1)}s`;
  document.getElementById("seedBadge").textContent = `Groove #${state.seed}`;
  document.getElementById("waveModeTag").textContent =
    state.mode === "loop" ? "Seamless Loop" : "One-Shot · Clean Ending";
  updateTimeLabel(0, dur);

  // Preset active states
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === state.presetId);
  });

  // Bars buttons
  document.querySelectorAll("#barsGroup .seg-btn").forEach((btn) => {
    const b = Number(btn.dataset.bars);
    const barSec = b * getBarDurationSec(state.bpm);
    btn.disabled = barSec > 30.0;
    btn.classList.toggle("active", b === state.bars);
  });

  const barsHint = document.getElementById("barsHint");
  barsHint.textContent =
    maxBars < 16
      ? `16 bars would exceed 30s at ${state.bpm} BPM, so length is capped at ${maxBars} bars.`
      : `All bar lengths fit under 30.0s at ${state.bpm} BPM.`;

  // Mode buttons
  document.querySelectorAll("#modeGroup .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });
  document.getElementById("modeHint").textContent =
    state.mode === "loop"
      ? "Wraps reverb & note decay tails cleanly into bar 1 so repeating in CapCut, Premiere, or games has zero click or gap."
      : "Resolves on the tonic chord at the end with natural ring-out and a smooth fade.";

  // Mixer rows
  for (const m of MIXER_META) {
    const row = document.querySelector(`.mixer-row[data-inst="${m.id}"]`);
    if (!row) continue;
    const cfg = state.mixer[m.id];
    row.classList.toggle("muted", !cfg.on);
    row.querySelector(".mix-toggle").checked = cfg.on;
    row.querySelector(".sg-range").value = String(cfg.vol);
    row.querySelector(".mix-pct").textContent = `${cfg.vol}%`;
  }
}

function markDirty(autoRestartIfPlaying = true) {
  renderedKey = "";
  syncUI();
  if (isPlaying && autoRestartIfPlaying) {
    clearTimeout(rerenderTimer);
    rerenderTimer = setTimeout(() => {
      startPlayback();
    }, 180);
  } else if (!isPlaying) {
    drawWaveform(null, 0);
  }
}

function applyPreset(presetId) {
  const p = PRESETS.find((x) => x.id === presetId);
  if (!p) return;
  state.presetId = p.id;
  state.bpm = p.bpm;
  state.key = p.key;
  state.groove = p.groove;
  state.bars = p.bars;
  state.seed = p.seed;
  state.guitarStyle = p.guitarStyle;
  state.ambienceType = p.ambienceType;
  state.mixer = structuredClone(p.mixer);
  markDirty(true);
}

// --- Build Dynamic DOM ---
function initUI() {
  const presetGrid = document.getElementById("presetGrid");
  presetGrid.innerHTML = PRESETS.map(
    (p) => `
      <button type="button" class="preset-btn" data-preset="${p.id}">
        <span class="preset-title">${p.name}</span>
        <span class="preset-desc">${p.desc}</span>
      </button>
    `
  ).join("");

  presetGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-btn");
    if (btn) applyPreset(btn.dataset.preset);
  });

  const mixerList = document.getElementById("mixerList");
  mixerList.innerHTML = MIXER_META.map(
    (m) => `
      <div class="mixer-row" data-inst="${m.id}">
        <input class="mix-toggle" type="checkbox" aria-label="Toggle ${m.name}">
        <span class="mix-name">${m.name}<small>${m.sub}</small></span>
        <input class="sg-range" type="range" min="0" max="100" step="1" aria-label="${m.name} volume">
        <span class="mix-pct">80%</span>
      </div>
    `
  ).join("");

  mixerList.addEventListener("input", (e) => {
    const row = e.target.closest(".mixer-row");
    if (!row) return;
    const id = row.dataset.inst;
    if (e.target.classList.contains("mix-toggle")) {
      state.mixer[id].on = e.target.checked;
    } else if (e.target.classList.contains("sg-range")) {
      state.mixer[id].vol = Number(e.target.value);
      if (state.mixer[id].vol > 0 && !state.mixer[id].on) state.mixer[id].on = true;
    }
    markDirty(true);
  });

  document.getElementById("bpmSlider").addEventListener("input", (e) => {
    state.bpm = Number(e.target.value);
    markDirty(true);
  });

  document.getElementById("keySelect").addEventListener("change", (e) => {
    state.key = e.target.value;
    markDirty(true);
  });

  document.getElementById("grooveSelect").addEventListener("change", (e) => {
    state.groove = e.target.value;
    markDirty(true);
  });

  document.getElementById("ambienceType").addEventListener("change", (e) => {
    state.ambienceType = e.target.value;
    markDirty(true);
  });

  document.getElementById("barsGroup").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn || btn.disabled) return;
    state.bars = Number(btn.dataset.bars);
    markDirty(true);
  });

  document.getElementById("modeGroup").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    state.mode = btn.dataset.mode;
    state.loopPreview = state.mode === "loop";
    markDirty(true);
  });

  document.getElementById("loopPreviewToggle").addEventListener("change", (e) => {
    state.loopPreview = e.target.checked;
    if (currentSource) currentSource.loop = state.loopPreview;
  });

  document.getElementById("newGrooveBtn").addEventListener("click", () => {
    state.seed = ((state.seed * 37 + 113) % 899) + 100;
    markDirty(true);
  });

  document.getElementById("playBtn").addEventListener("click", () => {
    if (isPlaying) stopPlayback();
    else startPlayback();
  });

  document.getElementById("downloadBtn").addEventListener("click", async () => {
    const btn = document.getElementById("downloadBtn");
    btn.disabled = true;
    try {
      const buf = await renderClip();
      const wavBlob = encodeWav(buf);
      const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[0];
      const keySlug = KEYS[state.key]?.slug || "key";
      const modeSlug = state.mode === "loop" ? "loop" : "oneshot";
      const filename = `flippin-fin-${preset.slug}-${state.bpm}bpm-${keySlug}-${modeSlug}.wav`;

      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus(`Downloaded ${filename} (${(wavBlob.size / 1024 / 1024).toFixed(2)} MB)`, false);
    } catch (err) {
      console.error("Export error:", err);
      setStatus(`Download failed: ${err.message}`, false);
    } finally {
      btn.disabled = false;
    }
  });

  window.addEventListener("resize", () => drawWaveform(renderedBuffer, 0));

  syncUI();
  drawWaveform(null, 0);
}

// Expose read-only verification helper
window.__SG_TEST__ = {
  renderAndInspect: async (presetId) => {
    if (presetId) applyPreset(presetId);
    const buf = await renderClip();
    const ch0 = buf.getChannelData(0);
    const ch1 = buf.getChannelData(1);
    let peak = 0;
    let sumSq = 0;
    for (let i = 0; i < ch0.length; i++) {
      const a0 = Math.abs(ch0[i]);
      const a1 = Math.abs(ch1[i]);
      if (a0 > peak) peak = a0;
      if (a1 > peak) peak = a1;
      sumSq += (ch0[i] * ch0[i] + ch1[i] * ch1[i]) * 0.5;
    }
    const rms = Math.sqrt(sumSq / ch0.length);
    const seamDiffL = Math.abs(ch0[0] - ch0[ch0.length - 1]);
    const seamDiffR = Math.abs(ch1[0] - ch1[ch1.length - 1]);
    const wav = encodeWav(buf);
    return {
      presetId: state.presetId,
      mode: state.mode,
      bpm: state.bpm,
      bars: state.bars,
      duration: buf.duration,
      sampleRate: buf.sampleRate,
      channels: buf.numberOfChannels,
      peak,
      rms,
      seamDiffL,
      seamDiffR,
      wavBytes: wav.size,
      loadedSamples: sampleCache.size
    };
  }
};

initUI();
