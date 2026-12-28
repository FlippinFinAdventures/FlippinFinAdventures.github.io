// Flippin Fin SFX & Transition Stinger Studio — 48 kHz Stereo Web Audio Engine
export const SAMPLE_RATE = 48000;

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "transitions", label: "Transitions" },
  { id: "risers", label: "Risers & Drops" },
  { id: "hits", label: "Hits & Impacts" },
  { id: "ui", label: "UI Pops" },
  { id: "foley", label: "Outdoor Foley" },
];

export const SOUNDS = [
  // Transitions
  {
    id: "whoosh",
    name: "Cinematic Whoosh",
    cat: "transitions",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Wide stereo air-sweep for scene cuts & title reveals",
    defaults: { length: 1.1, pitch: 0, brightness: 62, intensity: 58, reverb: 28, width: 85, fade: 25 },
  },
  {
    id: "swoosh",
    name: "Quick Swoosh",
    cat: "transitions",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Snappy short-form swipe transition for Shorts & Reels",
    defaults: { length: 0.45, pitch: 2, brightness: 76, intensity: 65, reverb: 15, width: 80, fade: 22 },
  },
  {
    id: "reverse-swell",
    name: "Reverse Swell",
    cat: "transitions",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Airy suction build-up with a crisp cut-off snap",
    defaults: { length: 1.4, pitch: 0, brightness: 68, intensity: 55, reverb: 35, width: 80, fade: 8 },
  },
  // Risers & Drops
  {
    id: "riser",
    name: "Tension Riser",
    cat: "risers",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Climbing harmonic & air sweep for big reveals",
    defaults: { length: 2.2, pitch: 0, brightness: 66, intensity: 62, reverb: 32, width: 82, fade: 10 },
  },
  {
    id: "sub-drop",
    name: "Sub Bass Drop",
    cat: "risers",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Deep pitch-falling 808/cinematic drop with warm body",
    defaults: { length: 1.5, pitch: 0, brightness: 45, intensity: 70, reverb: 18, width: 35, fade: 35 },
  },
  {
    id: "tape-stop",
    name: "Tape Stop",
    cat: "risers",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Classic vinyl/tape spin-down for comedic or hard cuts",
    defaults: { length: 0.85, pitch: 0, brightness: 58, intensity: 52, reverb: 14, width: 55, fade: 20 },
  },
  // Hits & Impacts
  {
    id: "boom",
    name: "Cinematic Boom",
    cat: "hits",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Chest-thumping low impact with wide hall tail",
    defaults: { length: 1.8, pitch: 0, brightness: 48, intensity: 72, reverb: 42, width: 70, fade: 40 },
  },
  {
    id: "trailer-hit",
    name: "Punchy Hit",
    cat: "hits",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Tight percussive slam for hooks & text slams",
    defaults: { length: 0.95, pitch: 0, brightness: 68, intensity: 78, reverb: 30, width: 72, fade: 35 },
  },
  {
    id: "metallic-hit",
    name: "Metallic Stinger",
    cat: "hits",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Resonant anvil/bell strike with shimmering decay",
    defaults: { length: 1.6, pitch: 0, brightness: 74, intensity: 64, reverb: 38, width: 78, fade: 42 },
  },
  // UI Pops & Alerts
  {
    id: "pop",
    name: "Bubble Pop",
    cat: "ui",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Clean organic pop for captions, badges & callouts",
    defaults: { length: 0.22, pitch: 0, brightness: 70, intensity: 50, reverb: 10, width: 40, fade: 30 },
  },
  {
    id: "click",
    name: "Camera / UI Click",
    cat: "ui",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Crisp tactile shutter & mechanical switch click",
    defaults: { length: 0.18, pitch: 0, brightness: 78, intensity: 58, reverb: 8, width: 35, fade: 25 },
  },
  {
    id: "ding",
    name: "Bright Ding",
    cat: "ui",
    source: "synth",
    sourceLabel: "Procedural Web Audio",
    desc: "Warm harmonic chime for tips, scores & alerts",
    defaults: { length: 1.15, pitch: 0, brightness: 72, intensity: 45, reverb: 28, width: 62, fade: 45 },
  },
  // Outdoor Foley (CC0/PD Real Recordings + Physical-Modeling Procedural)
  {
    id: "water-splash",
    name: "Water Splash",
    cat: "foley",
    source: "cc0",
    sampleKey: "splash",
    sourceLabel: "Public Domain Field Recording",
    desc: "Real water splash recording for lures, fish & rivers",
    defaults: { length: 1.4, pitch: 0, brightness: 68, intensity: 55, reverb: 20, width: 72, fade: 28 },
  },
  {
    id: "bobber-plop",
    name: "Bobber Plop",
    cat: "foley",
    source: "synth",
    sourceLabel: "Physical-Modeling Synth",
    desc: "Resonant water bubble plop & micro-droplet splash",
    defaults: { length: 0.45, pitch: 0, brightness: 66, intensity: 52, reverb: 22, width: 55, fade: 30 },
  },
  {
    id: "reel-zip",
    name: "Fishing Reel Zip",
    cat: "foley",
    source: "synth",
    sourceLabel: "Physical-Modeling Synth",
    desc: "High-speed cast swoosh & metallic spool whirr",
    defaults: { length: 1.0, pitch: 0, brightness: 74, intensity: 60, reverb: 14, width: 68, fade: 22 },
  },
  {
    id: "line-drag",
    name: "Line Drag Ratchet",
    cat: "foley",
    source: "synth",
    sourceLabel: "Physical-Modeling Synth",
    desc: "Spinning-reel drag clicker bursts on a running fish",
    defaults: { length: 1.5, pitch: 0, brightness: 76, intensity: 65, reverb: 16, width: 60, fade: 20 },
  },
  {
    id: "campfire",
    name: "Campfire Crackle",
    cat: "foley",
    source: "cc0",
    sampleKey: "campfire",
    sourceLabel: "CC0 1.0 Field Recording",
    desc: "Real snapping wood embers & warm campfire crackle",
    defaults: { length: 3.0, pitch: 0, brightness: 62, intensity: 48, reverb: 14, width: 78, fade: 22 },
  },
  {
    id: "wind-gust",
    name: "Mountain Wind Gust",
    cat: "foley",
    source: "cc0",
    sampleKey: "wind",
    sourceLabel: "CC0 1.0 Field Recording",
    desc: "Real binaural forest wind shaped into a sweeping gust",
    defaults: { length: 2.6, pitch: 0, brightness: 58, intensity: 52, reverb: 24, width: 90, fade: 28 },
  },
  {
    id: "footsteps",
    name: "Trail Footsteps",
    cat: "foley",
    source: "synth",
    sourceLabel: "Physical-Modeling Synth",
    desc: "Gravel & packed-snow crunch cadence for hiking clips",
    defaults: { length: 2.0, pitch: 0, brightness: 64, intensity: 58, reverb: 16, width: 58, fade: 18 },
  },
  {
    id: "bird-chirps",
    name: "American Robin",
    cat: "foley",
    source: "cc0",
    sampleKey: "robin",
    sourceLabel: "NPS Public Domain Recording",
    desc: "Real Yellowstone American Robin morning song",
    defaults: { length: 2.4, pitch: 0, brightness: 68, intensity: 44, reverb: 22, width: 75, fade: 22 },
  },
  {
    id: "ice-crack",
    name: "Alpine Ice Crack",
    cat: "foley",
    source: "cc0",
    sampleKey: "ice_crack",
    sourceLabel: "Public Domain Field Recordings",
    desc: "Real ice crackle layered with Yellowstone singing lake ice",
    defaults: { length: 2.0, pitch: 0, brightness: 70, intensity: 62, reverb: 32, width: 82, fade: 30 },
  },
];

export const STINGER_PRESETS = {
  "whoosh-impact": [
    { soundId: "whoosh", offset: 0.0, gainDb: -1.5, length: 0.95 },
    { soundId: "boom", offset: 0.58, gainDb: 0.0, length: 1.45 },
  ],
  "riser-drop": [
    { soundId: "riser", offset: 0.0, gainDb: -2.0, length: 1.6 },
    { soundId: "sub-drop", offset: 1.48, gainDb: 0.0, length: 1.25 },
    { soundId: "ding", offset: 1.56, gainDb: -4.5, length: 0.95 },
  ],
  "fishing-cast": [
    { soundId: "reel-zip", offset: 0.0, gainDb: -1.0, length: 0.85 },
    { soundId: "water-splash", offset: 0.72, gainDb: 0.0, length: 1.1 },
    { soundId: "line-drag", offset: 1.15, gainDb: -1.5, length: 1.2 },
  ],
};

// Deterministic Mulberry32 PRNG
function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cache for decoded CC0/PD sample buffers
const sampleCache = new Map();
const SAMPLE_PATHS = {
  campfire: "./samples/campfire.mp3",
  wind: "./samples/wind.mp3",
  robin: "./samples/robin.mp3",
  ice_lake: "./samples/ice_lake.mp3",
  splash: "./samples/splash.mp3",
  ice_crack: "./samples/ice_crack.mp3",
};

export async function loadSample(key) {
  if (sampleCache.has(key)) return sampleCache.get(key);
  const url = SAMPLE_PATHS[key];
  if (!url) throw new Error("Unknown sample: " + key);
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Failed to load sample " + key + " (" + resp.status + ")");
  const arrayBuf = await resp.arrayBuffer();
  const tmpCtx = new OfflineAudioContext(2, 128, SAMPLE_RATE);
  const decoded = await tmpCtx.decodeAudioData(arrayBuf);
  sampleCache.set(key, decoded);
  return decoded;
}

// Generate stereo pink-ish sculpted noise buffer
function createNoiseBuffer(ctx, duration, rng, pink = true) {
  const len = Math.max(128, Math.ceil(duration * ctx.sampleRate));
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = rng() * 2 - 1;
      if (pink) {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.16;
        b6 = white * 0.115926;
      } else {
        data[i] = white * 0.65;
      }
    }
  }
  return buf;
}

// Procedural stereo room/hall impulse response for convolution reverb
function createReverbIR(ctx, duration = 1.4, decay = 2.6, seed = 101) {
  const rng = mulberry32(seed);
  const len = Math.floor(duration * ctx.sampleRate);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, decay);
      const raw = (rng() * 2 - 1) * env;
      // Gentle high-frequency damping over time
      const alpha = 0.25 + 0.55 * (1 - t);
      lp = lp + alpha * (raw - lp);
      d[i] = lp * 0.55;
    }
  }
  return ir;
}

// Soft analog saturation waveshaper curve
function createSaturationCurve(amount) {
  const n = 1024;
  const curve = new Float32Array(n);
  const k = 1 + amount * 4.5;
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * k) / norm;
  }
  return curve;
}

// Render a single sound into a normalized 48 kHz stereo AudioBuffer
export async function renderSound(soundId, params, seed = 4821) {
  const def = SOUNDS.find((s) => s.id === soundId) || SOUNDS[0];
  const p = { ...def.defaults, ...params };
  const rng = mulberry32(seed);
  const pitchRatio = Math.pow(2, (p.pitch || 0) / 12);
  const dur = Math.max(0.15, Math.min(6.0, Number(p.length) || def.defaults.length));
  const revAmt = Math.max(0, Math.min(1, (p.reverb ?? 20) / 100));
  const revTail = revAmt > 0.02 ? Math.min(1.2, 0.35 + revAmt * 0.85) : 0.05;
  const totalDur = dur + revTail;

  // Preload any CC0/PD sample(s) needed
  let primarySample = null;
  let secondarySample = null;
  if (def.sampleKey) {
    primarySample = await loadSample(def.sampleKey);
    if (soundId === "ice-crack") {
      secondarySample = await loadSample("ice_lake");
    }
  }

  const ctx = new OfflineAudioContext(2, Math.ceil(totalDur * SAMPLE_RATE), SAMPLE_RATE);

  // Source bus -> Tone EQ -> Saturation -> Dry/Wet Reverb -> Destination
  const srcBus = ctx.createGain();
  srcBus.gain.value = 1.0;

  // Build individual sound generator into srcBus
  buildGenerator(ctx, srcBus, soundId, dur, pitchRatio, p, rng, primarySample, secondarySample);

  // Tone / Brightness shaping (lowpass + high-shelf tilt)
  const brightNorm = Math.max(0, Math.min(1, (p.brightness ?? 60) / 100));
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1200 * Math.pow(15, brightNorm); // 1.2 kHz to 18 kHz
  lp.Q.value = 0.707;

  const tilt = ctx.createBiquadFilter();
  tilt.type = "highshelf";
  tilt.frequency.value = 2600;
  tilt.gain.value = (brightNorm - 0.5) * 10; // -5 dB to +5 dB

  // Intensity / Punch (gentle soft saturation)
  const intNorm = Math.max(0, Math.min(1, (p.intensity ?? 55) / 100));
  const shaper = ctx.createWaveShaper();
  shaper.curve = createSaturationCurve(intNorm * 0.75);
  shaper.oversample = "2x";

  const dryGain = ctx.createGain();
  dryGain.gain.value = 1.0 - revAmt * 0.25;

  srcBus.connect(lp);
  lp.connect(tilt);
  tilt.connect(shaper);
  shaper.connect(dryGain);
  dryGain.connect(ctx.destination);

  if (revAmt > 0.01) {
    const conv = ctx.createConvolver();
    conv.buffer = createReverbIR(ctx, Math.max(0.6, revTail + 0.35), 2.5, seed + 77);
    const wetGain = ctx.createGain();
    wetGain.gain.value = revAmt * 0.55;
    shaper.connect(conv);
    conv.connect(wetGain);
    wetGain.connect(ctx.destination);
  }

  const rawBuffer = await ctx.startRendering();
  return postProcessBuffer(rawBuffer, dur, p);
}

function buildGenerator(ctx, dest, id, dur, pitchRatio, p, rng, sampleA, sampleB) {
  const intNorm = (p.intensity ?? 55) / 100;

  if (id === "whoosh" || id === "swoosh") {
    const isQuick = id === "swoosh";
    const noiseBuf = createNoiseBuffer(ctx, dur + 0.1, rng, true);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const peakT = dur * (isQuick ? 0.38 : 0.48);
    const bp1 = ctx.createBiquadFilter();
    bp1.type = "bandpass";
    bp1.Q.value = isQuick ? 2.2 : 1.6;
    const fStart = (isQuick ? 320 : 140) * pitchRatio;
    const fPeak = (isQuick ? 2600 : 1450) * pitchRatio * (0.88 + rng() * 0.24);
    const fEnd = (isQuick ? 240 : 110) * pitchRatio;
    bp1.frequency.setValueAtTime(fStart, 0);
    bp1.frequency.exponentialRampToValueAtTime(Math.min(18000, fPeak), peakT);
    bp1.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), dur);

    const pan = ctx.createStereoPanner();
    const dir = rng() > 0.5 ? 1 : -1;
    pan.pan.setValueAtTime(-0.65 * dir, 0);
    pan.pan.linearRampToValueAtTime(0.65 * dir, dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, 0);
    env.gain.exponentialRampToValueAtTime(1.0, Math.max(0.02, peakT));
    env.gain.exponentialRampToValueAtTime(0.0001, dur);

    src.connect(bp1);
    bp1.connect(pan);
    pan.connect(env);
    env.connect(dest);
    src.start(0);
    src.stop(dur + 0.05);

    // Warm low air body
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(75 * pitchRatio, 0);
    sub.frequency.exponentialRampToValueAtTime(140 * pitchRatio, peakT);
    sub.frequency.exponentialRampToValueAtTime(48 * pitchRatio, dur);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, 0);
    subGain.gain.linearRampToValueAtTime(0.28 + intNorm * 0.22, peakT);
    subGain.gain.exponentialRampToValueAtTime(0.0001, dur);
    sub.connect(subGain);
    subGain.connect(dest);
    sub.start(0);
    sub.stop(dur + 0.02);
    return;
  }

  if (id === "reverse-swell") {
    const cutT = dur * 0.94;
    const noiseBuf = createNoiseBuffer(ctx, dur + 0.1, rng, true);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.9;
    bp.frequency.setValueAtTime(160 * pitchRatio, 0);
    bp.frequency.exponentialRampToValueAtTime(Math.min(16000, 3600 * pitchRatio), cutT);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, 0);
    env.gain.exponentialRampToValueAtTime(1.0, cutT);
    env.gain.linearRampToValueAtTime(0.0001, dur);

    src.connect(bp);
    bp.connect(env);
    env.connect(dest);
    src.start(0);
    src.stop(dur + 0.02);

    // Shimmering tonal suction
    const ratios = [1.0, 1.5, 2.01];
    ratios.forEach((r, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(180 * r * pitchRatio, 0);
      osc.frequency.exponentialRampToValueAtTime(360 * r * pitchRatio, cutT);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, 0);
      g.gain.exponentialRampToValueAtTime(0.22 / (idx + 1), cutT);
      g.gain.linearRampToValueAtTime(0.0001, dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(0);
      osc.stop(dur + 0.02);
    });
    return;
  }

  if (id === "riser") {
    const peakT = dur * 0.94;
    const detunes = [-9, 0, 9];
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 3.2;
    lp.frequency.setValueAtTime(220 * pitchRatio, 0);
    lp.frequency.exponentialRampToValueAtTime(Math.min(16000, 6200 * pitchRatio), peakT);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.002, 0);
    env.gain.exponentialRampToValueAtTime(0.75, peakT);
    env.gain.linearRampToValueAtTime(0.0001, dur);

    detunes.forEach((dt) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.detune.value = dt + (rng() - 0.5) * 6;
      osc.frequency.setValueAtTime(95 * pitchRatio, 0);
      osc.frequency.exponentialRampToValueAtTime(520 * pitchRatio, peakT);
      osc.connect(lp);
      osc.start(0);
      osc.stop(dur + 0.02);
    });
    lp.connect(env);
    env.connect(dest);

    // Rising airy noise layer
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = createNoiseBuffer(ctx, dur + 0.1, rng, true);
    const nBp = ctx.createBiquadFilter();
    nBp.type = "bandpass";
    nBp.Q.value = 1.4;
    nBp.frequency.setValueAtTime(300, 0);
    nBp.frequency.exponentialRampToValueAtTime(7500, peakT);
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.001, 0);
    nEnv.gain.exponentialRampToValueAtTime(0.65, peakT);
    nEnv.gain.linearRampToValueAtTime(0.0001, dur);
    nSrc.connect(nBp);
    nBp.connect(nEnv);
    nEnv.connect(dest);
    nSrc.start(0);
    nSrc.stop(dur + 0.02);
    return;
  }

  if (id === "sub-drop") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(125 * pitchRatio, 0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(26, 36 * pitchRatio), dur * 0.85);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, 0);
    g.gain.linearRampToValueAtTime(1.0, 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(0);
    osc.stop(dur + 0.02);

    // Warm 2nd harmonic so drop translates on phones
    const h2 = ctx.createOscillator();
    h2.type = "triangle";
    h2.frequency.setValueAtTime(250 * pitchRatio, 0);
    h2.frequency.exponentialRampToValueAtTime(Math.max(52, 72 * pitchRatio), dur * 0.75);
    const h2g = ctx.createGain();
    h2g.gain.setValueAtTime(0.001, 0);
    h2g.gain.linearRampToValueAtTime(0.22 + intNorm * 0.2, 0.01);
    h2g.gain.exponentialRampToValueAtTime(0.0001, dur * 0.65);
    h2.connect(h2g);
    h2g.connect(dest);
    h2.start(0);
    h2.stop(dur + 0.02);

    // Crisp transient click
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = createNoiseBuffer(ctx, 0.05, rng, false);
    const clickF = ctx.createBiquadFilter();
    clickF.type = "bandpass";
    clickF.frequency.value = 1800 * pitchRatio;
    const clickG = ctx.createGain();
    clickG.gain.setValueAtTime(0.55, 0);
    clickG.gain.exponentialRampToValueAtTime(0.0001, 0.028);
    clickSrc.connect(clickF);
    clickF.connect(clickG);
    clickG.connect(dest);
    clickSrc.start(0);
    return;
  }

  if (id === "tape-stop") {
    const notes = [220, 277.18, 329.63]; // Warm A major chord
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(4200, 0);
    lp.frequency.exponentialRampToValueAtTime(110, dur * 0.94);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, 0);
    env.gain.linearRampToValueAtTime(0.65, 0.018);
    env.gain.setValueAtTime(0.62, dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, dur);

    notes.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      const startF = f * pitchRatio * (0.97 + rng() * 0.06);
      osc.frequency.setValueAtTime(startF, 0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(22, startF * 0.14), dur * 0.95);
      osc.connect(lp);
      osc.start(0);
      osc.stop(dur + 0.02);
    });
    lp.connect(env);
    env.connect(dest);
    return;
  }

  if (id === "boom" || id === "trailer-hit") {
    const isHit = id === "trailer-hit";
    // Deep punchy body
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime((isHit ? 145 : 105) * pitchRatio, 0);
    sub.frequency.exponentialRampToValueAtTime(Math.max(28, (isHit ? 48 : 34) * pitchRatio), dur * 0.45);
    const subG = ctx.createGain();
    subG.gain.setValueAtTime(0.001, 0);
    subG.gain.linearRampToValueAtTime(1.0, 0.008);
    subG.gain.exponentialRampToValueAtTime(0.0004, dur);
    sub.connect(subG);
    subG.connect(dest);
    sub.start(0);
    sub.stop(dur + 0.02);

    // Impact crack / slam burst
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = createNoiseBuffer(ctx, dur, rng, true);
    const nF = ctx.createBiquadFilter();
    nF.type = "lowpass";
    nF.frequency.setValueAtTime((isHit ? 6500 : 3200) * pitchRatio, 0);
    nF.frequency.exponentialRampToValueAtTime(220, dur * 0.75);
    const nG = ctx.createGain();
    nG.gain.setValueAtTime(0.001, 0);
    nG.gain.linearRampToValueAtTime(isHit ? 0.95 : 0.75, 0.006);
    nG.gain.exponentialRampToValueAtTime(0.0002, dur * (isHit ? 0.65 : 0.9));
    nSrc.connect(nF);
    nF.connect(nG);
    nG.connect(dest);
    nSrc.start(0);
    nSrc.stop(dur + 0.02);
    return;
  }

  if (id === "metallic-hit") {
    const base = (310 + (rng() - 0.5) * 35) * pitchRatio;
    const partials = [
      [1.0, 0.55, 1.0],
      [2.01, 0.36, 0.8],
      [2.76, 0.28, 0.65],
      [3.89, 0.2, 0.5],
      [5.12, 0.14, 0.36],
      [6.45, 0.1, 0.25],
    ];
    partials.forEach(([ratio, amp, decScale]) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = Math.min(18000, base * ratio);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, 0);
      g.gain.linearRampToValueAtTime(amp, 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, Math.max(0.08, dur * decScale));
      osc.connect(g);
      g.connect(dest);
      osc.start(0);
      osc.stop(dur + 0.02);
    });
    // Metallic strike transient
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = createNoiseBuffer(ctx, 0.08, rng, false);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.6, 0);
    ng.gain.exponentialRampToValueAtTime(0.0001, 0.045);
    nSrc.connect(hp);
    hp.connect(ng);
    ng.connect(dest);
    nSrc.start(0);
    return;
  }

  if (id === "pop") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const startF = (230 + rng() * 50) * pitchRatio;
    const endF = (680 + rng() * 120) * pitchRatio;
    const chirpT = Math.min(dur * 0.42, 0.065);
    osc.frequency.setValueAtTime(startF, 0);
    osc.frequency.exponentialRampToValueAtTime(Math.min(12000, endF), chirpT);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, 0);
    g.gain.linearRampToValueAtTime(1.0, 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(0);
    osc.stop(dur + 0.01);
    return;
  }

  if (id === "click") {
    // Crisp double-impulse mechanical shutter/switch click
    [0, 0.014].forEach((t0, idx) => {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = createNoiseBuffer(ctx, 0.04, rng, false);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 2.6;
      bp.frequency.value = (idx === 0 ? 3100 : 4600) * pitchRatio;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(idx === 0 ? 1.0 : 0.62, t0 + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.032, dur * 0.6));
      nSrc.connect(bp);
      bp.connect(g);
      g.connect(dest);
      nSrc.start(t0);
    });
    return;
  }

  if (id === "ding") {
    const base = 880 * pitchRatio; // A5 warm bell chime
    const partials = [
      [1.0, 0.65, 1.0],
      [2.0, 0.28, 0.65],
      [2.5, 0.16, 0.45], // warm major 10th shimmer
      [3.0, 0.08, 0.3],
    ];
    partials.forEach(([ratio, amp, decScale]) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = Math.min(18000, base * ratio);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, 0);
      g.gain.linearRampToValueAtTime(amp, 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, Math.max(0.12, dur * decScale));
      osc.connect(g);
      g.connect(dest);
      osc.start(0);
      osc.stop(dur + 0.02);
    });
    return;
  }

  if (id === "bobber-plop") {
    // Entry plunk + classic Minnaert rising bubble chirp + 2 micro-droplets
    const entry = ctx.createOscillator();
    entry.type = "sine";
    entry.frequency.setValueAtTime(210 * pitchRatio, 0);
    entry.frequency.exponentialRampToValueAtTime(95 * pitchRatio, 0.035);
    const eg = ctx.createGain();
    eg.gain.setValueAtTime(0.001, 0);
    eg.gain.linearRampToValueAtTime(0.65, 0.005);
    eg.gain.exponentialRampToValueAtTime(0.0001, 0.045);
    entry.connect(eg);
    eg.connect(dest);
    entry.start(0);
    entry.stop(0.05);

    const bub = ctx.createOscillator();
    bub.type = "sine";
    const bStart = 0.022;
    const bLen = Math.min(0.13, dur * 0.45);
    bub.frequency.setValueAtTime((195 + rng() * 35) * pitchRatio, bStart);
    bub.frequency.exponentialRampToValueAtTime((620 + rng() * 90) * pitchRatio, bStart + bLen);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0005, bStart);
    bg.gain.linearRampToValueAtTime(1.0, bStart + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, bStart + bLen + 0.04);
    bub.connect(bg);
    bg.connect(dest);
    bub.start(bStart);
    bub.stop(bStart + bLen + 0.05);

    // Subtle splash burst
    const sp = ctx.createBufferSource();
    sp.buffer = createNoiseBuffer(ctx, 0.14, rng, true);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.5;
    bp.frequency.value = 2100 * pitchRatio;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, 0.012);
    sg.gain.linearRampToValueAtTime(0.45, 0.024);
    sg.gain.exponentialRampToValueAtTime(0.0001, Math.min(dur, 0.18));
    sp.connect(bp);
    bp.connect(sg);
    sg.connect(dest);
    sp.start(0.012);

    // Tiny secondary droplet plip
    const d2t = Math.min(dur * 0.52, 0.16 + rng() * 0.05);
    const d2 = ctx.createOscillator();
    d2.type = "sine";
    d2.frequency.setValueAtTime(480 * pitchRatio, d2t);
    d2.frequency.exponentialRampToValueAtTime(1050 * pitchRatio, d2t + 0.045);
    const d2g = ctx.createGain();
    d2g.gain.setValueAtTime(0.0005, d2t);
    d2g.gain.linearRampToValueAtTime(0.28, d2t + 0.006);
    d2g.gain.exponentialRampToValueAtTime(0.0001, d2t + 0.055);
    d2.connect(d2g);
    d2g.connect(dest);
    d2.start(d2t);
    d2.stop(d2t + 0.06);
    return;
  }

  if (id === "reel-zip" || id === "line-drag") {
    const isDrag = id === "line-drag";
    // Build authentic metallic pawl-click impulse train buffer
    const sr = ctx.sampleRate;
    const len = Math.ceil(dur * sr);
    const impBuf = ctx.createBuffer(2, len, sr);
    const L = impBuf.getChannelData(0);
    const R = impBuf.getChannelData(1);

    let t = 0.01;
    while (t < dur - 0.03) {
      const progress = t / dur;
      let rate;
      let amp = 1.0;
      if (isDrag) {
        // 2-3 fish-run ratchet bursts
        const burstWave = Math.sin(progress * Math.PI * 3.2);
        if (burstWave < -0.15) {
          t += 0.02;
          continue;
        }
        rate = (55 + 48 * Math.max(0, burstWave) + rng() * 14) * pitchRatio;
        amp = 0.6 + 0.4 * Math.max(0, burstWave);
      } else {
        // High-speed cast whirr that accelerates then slows
        const curve = Math.sin(progress * Math.PI);
        rate = (75 + 115 * curve) * pitchRatio;
        amp = 0.35 + 0.65 * curve;
      }
      const idx = Math.floor(t * sr);
      if (idx >= 0 && idx < len - 12) {
        const sign = rng() > 0.5 ? 1 : -1;
        const clickVal = (0.75 + rng() * 0.25) * amp * sign;
        L[idx] += clickVal;
        R[idx] += clickVal * (0.9 + rng() * 0.2);
        L[idx + 3] -= clickVal * 0.45;
        R[idx + 3] -= clickVal * 0.45;
      }
      t += 1 / Math.max(25, rate);
    }

    const impSrc = ctx.createBufferSource();
    impSrc.buffer = impBuf;

    // Dual metallic spool resonators
    const bp1 = ctx.createBiquadFilter();
    bp1.type = "bandpass";
    bp1.frequency.value = (isDrag ? 2850 : 3400) * pitchRatio;
    bp1.Q.value = isDrag ? 5.5 : 3.2;

    const bp2 = ctx.createBiquadFilter();
    bp2.type = "bandpass";
    bp2.frequency.value = (isDrag ? 5100 : 1850) * pitchRatio;
    bp2.Q.value = isDrag ? 4.5 : 2.2;

    const g1 = ctx.createGain();
    g1.gain.value = 2.6;
    const g2 = ctx.createGain();
    g2.gain.value = 1.6;

    impSrc.connect(bp1);
    bp1.connect(g1);
    g1.connect(dest);

    impSrc.connect(bp2);
    bp2.connect(g2);
    g2.connect(dest);
    impSrc.start(0);

    if (!isDrag) {
      // Subtle cast line air-swoosh
      const air = ctx.createBufferSource();
      air.buffer = createNoiseBuffer(ctx, dur, rng, true);
      const abp = ctx.createBiquadFilter();
      abp.type = "bandpass";
      abp.Q.value = 1.8;
      abp.frequency.setValueAtTime(600 * pitchRatio, 0);
      abp.frequency.exponentialRampToValueAtTime(3400 * pitchRatio, dur * 0.45);
      abp.frequency.exponentialRampToValueAtTime(900 * pitchRatio, dur);
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.001, 0);
      ag.gain.linearRampToValueAtTime(0.42, dur * 0.4);
      ag.gain.exponentialRampToValueAtTime(0.0001, dur);
      air.connect(abp);
      abp.connect(ag);
      ag.connect(dest);
      air.start(0);
    }
    return;
  }

  if (id === "footsteps") {
    // Rhythmic trail footsteps on gravel / packed snow (3 to 6 steps depending on length)
    const stepInterval = 0.42 + (rng() - 0.5) * 0.06;
    const numSteps = Math.max(2, Math.min(8, Math.floor((dur - 0.12) / stepInterval)));
    const sr = ctx.sampleRate;
    const len = Math.ceil(dur * sr);
    const grainBuf = ctx.createBuffer(2, len, sr);
    const L = grainBuf.getChannelData(0);
    const R = grainBuf.getChannelData(1);

    for (let s = 0; s < numSteps; s++) {
      const tBase = 0.06 + s * stepInterval + (rng() - 0.5) * 0.025;
      const panL = s % 2 === 0 ? 0.92 : 0.72;
      const panR = s % 2 === 0 ? 0.72 : 0.92;
      // 38 micro-grains per step (heel strike -> crunch roll -> toe lift)
      for (let g = 0; g < 38; g++) {
        const gt = tBase + Math.pow(rng(), 1.35) * 0.19;
        const idx = Math.floor(gt * sr);
        const grainLen = Math.floor((0.004 + rng() * 0.011) * sr);
        const amp = (0.35 + rng() * 0.65) * (g < 12 ? 1.0 : 0.68);
        for (let k = 0; k < grainLen && idx + k < len; k++) {
          const env = Math.sin((k / grainLen) * Math.PI);
          const v = (rng() * 2 - 1) * env * amp;
          L[idx + k] += v * panL;
          R[idx + k] += v * panR;
        }
      }
      // Soft low heel thud
      const thud = ctx.createOscillator();
      thud.type = "sine";
      thud.frequency.setValueAtTime(115 * pitchRatio, tBase);
      thud.frequency.exponentialRampToValueAtTime(48 * pitchRatio, tBase + 0.065);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, tBase);
      tg.gain.linearRampToValueAtTime(0.32, tBase + 0.006);
      tg.gain.exponentialRampToValueAtTime(0.0001, tBase + 0.075);
      thud.connect(tg);
      tg.connect(dest);
      thud.start(tBase);
      thud.stop(tBase + 0.08);
    }

    const gSrc = ctx.createBufferSource();
    gSrc.buffer = grainBuf;
    const bpLow = ctx.createBiquadFilter();
    bpLow.type = "bandpass";
    bpLow.frequency.value = 980 * pitchRatio;
    bpLow.Q.value = 1.1;
    const bpHigh = ctx.createBiquadFilter();
    bpHigh.type = "bandpass";
    bpHigh.frequency.value = 3400 * pitchRatio;
    bpHigh.Q.value = 1.2;

    const gl = ctx.createGain();
    gl.gain.value = 0.85;
    const gh = ctx.createGain();
    gh.gain.value = 0.95;

    gSrc.connect(bpLow);
    bpLow.connect(gl);
    gl.connect(dest);
    gSrc.connect(bpHigh);
    bpHigh.connect(gh);
    gh.connect(dest);
    gSrc.start(0);
    return;
  }

  // CC0 / Public Domain Field Recording-Backed Outdoor Foley
  if (sampleA) {
    const src = ctx.createBufferSource();
    src.buffer = sampleA;
    src.loop = true;
    src.playbackRate.value = pitchRatio * (0.97 + rng() * 0.06);

    // Seeded offset variation so Randomize/Variation gives fresh organic takes
    const avail = Math.max(0.1, sampleA.duration - 0.8);
    const startOffset = id === "water-splash" ? rng() * Math.min(0.25, avail) : rng() * avail;

    const env = ctx.createGain();
    if (id === "wind-gust") {
      // Shape wind recording into a natural sweeping gust
      env.gain.setValueAtTime(0.001, 0);
      env.gain.exponentialRampToValueAtTime(1.0, dur * 0.42);
      env.gain.linearRampToValueAtTime(0.85, dur * 0.62);
      env.gain.exponentialRampToValueAtTime(0.0005, dur);
    } else if (id === "water-splash") {
      env.gain.setValueAtTime(0.001, 0);
      env.gain.linearRampToValueAtTime(1.0, 0.015);
      env.gain.setValueAtTime(0.95, dur * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0005, dur);
    } else {
      env.gain.setValueAtTime(0.001, 0);
      env.gain.linearRampToValueAtTime(1.0, 0.035);
      env.gain.setValueAtTime(1.0, Math.max(0.05, dur * 0.82));
      env.gain.exponentialRampToValueAtTime(0.0005, dur);
    }

    src.connect(env);
    if (id === "campfire") {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      env.connect(comp);
      comp.connect(dest);
    } else {
      env.connect(dest);
    }
    src.start(0, startOffset);
    src.stop(dur + 0.05);

    // For Alpine Ice Crack, layer the Yellowstone Singing Lake resonant ice ring underneath
    if (id === "ice-crack" && sampleB) {
      const lakeSrc = ctx.createBufferSource();
      lakeSrc.buffer = sampleB;
      lakeSrc.loop = true;
      lakeSrc.playbackRate.value = pitchRatio * (0.96 + rng() * 0.08);
      const lakeOff = rng() * Math.max(0.1, sampleB.duration - 1.0);
      const lakeG = ctx.createGain();
      lakeG.gain.setValueAtTime(0.001, 0);
      lakeG.gain.linearRampToValueAtTime(0.72, 0.06);
      lakeG.gain.exponentialRampToValueAtTime(0.0005, dur);
      lakeSrc.connect(lakeG);
      lakeG.connect(dest);
      lakeSrc.start(0, lakeOff);
      lakeSrc.stop(dur + 0.05);
    }
  }
}

// Post-processing: Mid/Side stereo width, clean fades, silence trim, true-peak-safe -1 dBFS normalization
function postProcessBuffer(buf, targetDur, p) {
  const sr = buf.sampleRate;
  const revAmt = (p.reverb ?? 20) / 100;
  const width = Math.max(0, Math.min(1, (p.width ?? 70) / 100));
  const fadeFrac = Math.max(0.05, Math.min(0.6, (p.fade ?? 25) / 100));

  const ch0 = buf.getChannelData(0);
  const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;
  const totalLen = buf.length;

  // Apply Mid/Side stereo width & sanitize any NaN/Inf
  const sideScale = width * 1.35;
  for (let i = 0; i < totalLen; i++) {
    let l = Number.isFinite(ch0[i]) ? ch0[i] : 0;
    let r = Number.isFinite(ch1[i]) ? ch1[i] : 0;
    const mid = 0.5 * (l + r);
    const side = 0.5 * (l - r) * sideScale;
    ch0[i] = mid + side;
    ch1[i] = mid - side;
  }

  // Find peak first so we can trim trailing silence cleanly
  let maxPeak = 0;
  for (let i = 0; i < totalLen; i++) {
    const a = Math.max(Math.abs(ch0[i]), Math.abs(ch1[i]));
    if (a > maxPeak) maxPeak = a;
  }
  if (maxPeak < 1e-6) {
    // Guard against silence
    return buf;
  }

  // Determine end sample: at least targetDur, up to where signal drops below -60 dB
  const minEnd = Math.min(totalLen, Math.ceil(targetDur * sr));
  const thresh = maxPeak * 0.0012; // ~-58 dB
  let endSample = minEnd;
  if (revAmt > 0.02) {
    for (let i = totalLen - 1; i >= minEnd; i--) {
      if (Math.abs(ch0[i]) > thresh || Math.abs(ch1[i]) > thresh) {
        endSample = Math.min(totalLen, i + Math.floor(0.025 * sr));
        break;
      }
    }
  }

  // Micro fade-in (4ms) & smooth cosine Tail Fade
  const fadeInLen = Math.min(Math.floor(0.004 * sr), Math.floor(endSample * 0.1));
  const fadeOutLen = Math.min(Math.floor(endSample * fadeFrac), Math.max(Math.floor(0.02 * sr), Math.floor(endSample * fadeFrac)));

  for (let i = 0; i < fadeInLen; i++) {
    const g = i / fadeInLen;
    ch0[i] *= g;
    ch1[i] *= g;
  }
  for (let i = 0; i < fadeOutLen; i++) {
    const idx = endSample - fadeOutLen + i;
    const g = 0.5 * (1 + Math.cos((Math.PI * i) / fadeOutLen));
    ch0[idx] *= g;
    ch1[idx] *= g;
  }

  // Recompute peak & normalize to -1.0 dBFS (0.89125)
  let peak = 0;
  for (let i = 0; i < endSample; i++) {
    const a = Math.max(Math.abs(ch0[i]), Math.abs(ch1[i]));
    if (a > peak) peak = a;
  }
  const targetPeak = 0.89125; // -1.0 dBFS true-peak safe
  const norm = peak > 1e-6 ? targetPeak / peak : 1.0;

  const outCtx = new OfflineAudioContext(2, endSample, sr);
  const outBuf = outCtx.createBuffer(2, endSample, sr);
  const o0 = outBuf.getChannelData(0);
  const o1 = outBuf.getChannelData(1);
  for (let i = 0; i < endSample; i++) {
    o0[i] = Math.max(-0.98, Math.min(0.98, ch0[i] * norm));
    o1[i] = Math.max(-0.98, Math.min(0.98, ch1[i] * norm));
  }
  return outBuf;
}

// Render a 2-3 layer Stinger into a single normalized 48 kHz stereo AudioBuffer
export async function renderStinger(layers, baseSeed = 7100) {
  if (!layers || !layers.length) throw new Error("No stinger layers");
  const rendered = await Promise.all(
    layers.map(async (layer, idx) => {
      const def = SOUNDS.find((s) => s.id === layer.soundId) || SOUNDS[0];
      const params = { ...def.defaults, ...(layer.params || {}), length: layer.length ?? def.defaults.length };
      const buf = await renderSound(def.id, params, baseSeed + idx * 137);
      return {
        buf,
        offsetSamples: Math.max(0, Math.floor((layer.offset || 0) * SAMPLE_RATE)),
        gain: Math.pow(10, (layer.gainDb || 0) / 20),
      };
    })
  );

  let totalSamples = SAMPLE_RATE * 0.25;
  for (const r of rendered) {
    totalSamples = Math.max(totalSamples, r.offsetSamples + r.buf.length);
  }
  totalSamples = Math.ceil(totalSamples);

  const outCtx = new OfflineAudioContext(2, totalSamples, SAMPLE_RATE);
  const outBuf = outCtx.createBuffer(2, totalSamples, SAMPLE_RATE);
  const L = outBuf.getChannelData(0);
  const R = outBuf.getChannelData(1);

  for (const r of rendered) {
    const sL = r.buf.getChannelData(0);
    const sR = r.buf.getChannelData(1);
    for (let i = 0; i < r.buf.length; i++) {
      const d = r.offsetSamples + i;
      L[d] += sL[i] * r.gain;
      R[d] += sR[i] * r.gain;
    }
  }

  // Peak normalize combined stinger to -1.0 dBFS with soft safety guard
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (a > peak) peak = a;
  }
  const scale = peak > 1e-6 ? 0.89125 / peak : 1.0;
  for (let i = 0; i < totalSamples; i++) {
    L[i] = Math.max(-0.98, Math.min(0.98, L[i] * scale));
    R[i] = Math.max(-0.98, Math.min(0.98, R[i] * scale));
  }
  return outBuf;
}

// Compute peak dBFS of an AudioBuffer
export function getPeakDbfs(buf) {
  let peak = 0;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      if (a > peak) peak = a;
    }
  }
  return peak > 1e-7 ? 20 * Math.log10(peak) : -120;
}

// Encode AudioBuffer to 16-bit or 24-bit 48 kHz Stereo PCM WAV Blob
export function encodeWav(buf, bitDepth = 16) {
  const bits = bitDepth === 24 ? 24 : 16;
  const bytesPerSample = bits / 8;
  const numChannels = 2;
  const sr = buf.sampleRate;
  const numFrames = buf.length;
  const dataSize = numFrames * numChannels * bytesPerSample;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  function writeStr(offset, str) {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  }

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, bits, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const ch0 = buf.getChannelData(0);
  const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;

  let pos = 44;
  if (bits === 16) {
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < 2; c++) {
        const s = Math.max(-1, Math.min(1, c === 0 ? ch0[i] : ch1[i]));
        view.setInt16(pos, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), true);
        pos += 2;
      }
    }
  } else {
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < 2; c++) {
        const s = Math.max(-1, Math.min(1, c === 0 ? ch0[i] : ch1[i]));
        const val = s < 0 ? Math.round(s * 0x800000) : Math.round(s * 0x7fffff);
        view.setUint8(pos, val & 0xff);
        view.setUint8(pos + 1, (val >> 8) & 0xff);
        view.setUint8(pos + 2, (val >> 16) & 0xff);
        pos += 3;
      }
    }
  }

  return new Blob([ab], { type: "audio/wav" });
}
