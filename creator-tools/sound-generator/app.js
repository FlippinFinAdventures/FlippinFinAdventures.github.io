// Flippin Fin Sound Generator — Real-Sample Web Audio Groove Engine & Seamless Loop Exporter
// 100% client-side, MIT-licensed FluidR3_GM multi-samples, zero external API calls.

const SAMPLE_RATE = 44100;

const SAMPLE_MAP = {
  guitar: [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76],
  piano:  [36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84],
  banjo:  [50, 54, 58, 62, 66, 70, 74],
  epiano: [36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84],
  strings:[36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84],
  nylon:  [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76],
  bass:   [28, 31, 34, 37, 40, 43, 46, 49, 52, 55],
  drums:  ["kick", "snare", "rim", "hat_closed", "hat_open", "shaker", "crash", "brush_tap", "brush_swish", "kick_punch", "clap", "snare_tight", "hat_trap"]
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
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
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
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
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
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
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
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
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
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
      bass:     { on: true,  vol: 78 },
      drums:    { on: true,  vol: 66 },
      ambience: { on: true,  vol: 20 }
    }
  },
  {
    id: "boom_bap_hiphop",
    name: "Boom-Bap Hip-Hop",
    slug: "boom-bap-hiphop",
    desc: "Dusty head-nod kick/snare, swung hats & mellow piano",
    bpm: 90,
    key: "A_min",
    groove: "boom_bap",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 641,
    mixer: {
      guitar:   { on: false, vol: 40 },
      piano:    { on: true,  vol: 80 },
      banjo:    { on: false, vol: 40 },
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
      bass:     { on: true,  vol: 82 },
      drums:    { on: true,  vol: 84 },
      ambience: { on: false, vol: 16 }
    }
  },
  {
    id: "modern_rap_groove",
    name: "Modern Rap Groove",
    slug: "modern-rap-groove",
    desc: "Punchy 808-style kick, crisp claps & trap hat rolls",
    bpm: 136,
    key: "D_min",
    groove: "trap_rap",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 753,
    mixer: {
      guitar:   { on: false, vol: 36 },
      piano:    { on: true,  vol: 74 },
      banjo:    { on: false, vol: 36 },
      epiano:   { on: false, vol: 60 },
      strings:  { on: false, vol: 55 },
      nylon:    { on: false, vol: 65 },
      bass:     { on: true,  vol: 84 },
      drums:    { on: true,  vol: 86 },
      ambience: { on: false, vol: 14 }
    }
  },
  {
    id: "lofi_chillhop",
    name: "Lo-Fi Chillhop",
    slug: "lofi-chillhop",
    desc: "Swung Rhodes electric piano, mellow bass & warm pocket",
    bpm: 80,
    key: "E_min",
    groove: "lofi_chillhop",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 812,
    mixer: {
      guitar:   { on: false, vol: 40 },
      piano:    { on: false, vol: 45 },
      banjo:    { on: false, vol: 35 },
      epiano:   { on: true,  vol: 84 },
      strings:  { on: false, vol: 45 },
      nylon:    { on: false, vol: 50 },
      bass:     { on: true,  vol: 76 },
      drums:    { on: true,  vol: 72 },
      ambience: { on: true,  vol: 24 }
    }
  },
  {
    id: "road_trip_rock",
    name: "Road Trip Rock",
    slug: "road-trip-rock",
    desc: "Driving full acoustic rock kit, big guitar & bright piano",
    bpm: 124,
    key: "A_maj",
    groove: "road_trip_rock",
    bars: 8,
    guitarStyle: "strum",
    ambienceType: "river",
    seed: 904,
    mixer: {
      guitar:   { on: true,  vol: 88 },
      piano:    { on: true,  vol: 58 },
      banjo:    { on: false, vol: 40 },
      epiano:   { on: false, vol: 45 },
      strings:  { on: false, vol: 40 },
      nylon:    { on: false, vol: 40 },
      bass:     { on: true,  vol: 80 },
      drums:    { on: true,  vol: 82 },
      ambience: { on: false, vol: 14 }
    }
  },
  {
    id: "cinematic_trail",
    name: "Cinematic Trail",
    slug: "cinematic-trail",
    desc: "Lush strings pad, grand piano swells & half-time drums",
    bpm: 78,
    key: "D_min",
    groove: "cinematic_trail",
    bars: 8,
    guitarStyle: "fingerpick",
    ambienceType: "river",
    seed: 961,
    mixer: {
      guitar:   { on: false, vol: 42 },
      piano:    { on: true,  vol: 78 },
      banjo:    { on: false, vol: 30 },
      epiano:   { on: false, vol: 45 },
      strings:  { on: true,  vol: 82 },
      nylon:    { on: false, vol: 45 },
      bass:     { on: true,  vol: 76 },
      drums:    { on: true,  vol: 62 },
      ambience: { on: true,  vol: 22 }
    }
  }
];

// --- Rhythm Grooves (17) ---
// Drum hits are [row, step, velocity, sample, minEnergy]
// rows: kick | snare | hat | shaker   (16th-note steps: 16 per 4/4 bar, 12 per 3/4 bar)
// minEnergy: 0 = always, 1 = balanced+full, 2 = full only
const GROOVES = {
  acoustic_strum: { label: "Acoustic Strum", beats: 4, feel: "straight", kit: "acoustic", guitar: "strum",
    drums: [["kick",0,.68,"kick",0],["kick",10,.52,"kick",1],["shaker",4,.56,"rim",0],["shaker",12,.60,"rim",0],["snare",4,.34,"brush_tap",1],["snare",12,.36,"brush_tap",1],
            ["shaker",0,.36,"shaker",1],["shaker",2,.22,"shaker",1],["shaker",6,.22,"shaker",1],["shaker",8,.36,"shaker",1],["shaker",10,.22,"shaker",2],["shaker",14,.22,"shaker",2]] },
  driving_adventure: { label: "Driving Adventure", beats: 4, feel: "straight", kit: "acoustic", guitar: "strum",
    drums: [["kick",0,.78,"kick",0],["kick",6,.54,"kick",1],["kick",8,.68,"kick",0],["snare",4,.68,"snare",0],["snare",12,.72,"snare",0],
            ["hat",0,.44,"hat_closed",0],["hat",2,.28,"hat_closed",1],["hat",4,.44,"hat_closed",0],["hat",6,.28,"hat_closed",1],["hat",8,.44,"hat_closed",0],["hat",10,.28,"hat_closed",1],["hat",12,.44,"hat_closed",0],["hat",14,.30,"hat_closed",1],
            ["hat",1,.18,"hat_closed",2],["hat",3,.18,"hat_closed",2],["hat",5,.18,"hat_closed",2],["hat",7,.18,"hat_closed",2],["hat",9,.18,"hat_closed",2],["hat",11,.18,"hat_closed",2],["hat",13,.18,"hat_closed",2],["hat",15,.18,"hat_closed",2]],
    crashOnFirstBar: true, openHatEnd: true },
  laid_back_brush: { label: "Laid-Back Brush", beats: 4, feel: "straight", kit: "acoustic", guitar: "fingerpick",
    drums: [["kick",0,.56,"kick",0],["kick",10,.42,"kick",1],["snare",4,.54,"brush_swish",0],["snare",12,.56,"brush_swish",0],["snare",2,.28,"brush_tap",1],["snare",8,.30,"brush_tap",1],["snare",14,.28,"brush_tap",2],
            ["shaker",0,.22,"shaker",1],["shaker",4,.22,"shaker",1],["shaker",8,.22,"shaker",2],["shaker",12,.22,"shaker",2]] },
  folk_bounce: { label: "Folk Bounce", beats: 4, feel: "straight", kit: "acoustic", guitar: "fingerpick",
    drums: [["kick",0,.74,"kick",0],["kick",8,.68,"kick",0],["shaker",4,.60,"rim",0],["shaker",12,.64,"rim",0],["snare",4,.44,"brush_tap",1],["snare",12,.46,"brush_tap",1],
            ["shaker",2,.40,"shaker",1],["shaker",6,.40,"shaker",1],["shaker",10,.40,"shaker",1],["shaker",14,.40,"shaker",1],["shaker",0,.26,"shaker",2],["shaker",8,.26,"shaker",2]] },
  minimal_pulse: { label: "Minimal Pulse", beats: 4, feel: "straight", kit: "acoustic", guitar: "strum",
    drums: [["kick",0,.60,"kick",0],["shaker",8,.48,"rim",0],
            ["shaker",0,.32,"shaker",1],["shaker",2,.18,"shaker",1],["shaker",4,.32,"shaker",1],["shaker",6,.18,"shaker",1],["shaker",10,.18,"shaker",2],["shaker",12,.32,"shaker",2],["shaker",14,.18,"shaker",2]] },
  country_train: { label: "Country Train", beats: 4, feel: "straight", kit: "acoustic", guitar: "strum",
    drums: [["kick",0,.74,"kick",0],["kick",8,.70,"kick",0],["kick",4,.40,"kick",2],["kick",12,.40,"kick",2],
            ["snare",2,.46,"brush_tap",0],["snare",6,.50,"brush_tap",0],["snare",10,.46,"brush_tap",0],["snare",14,.52,"brush_tap",0],
            ["shaker",0,.30,"shaker",1],["shaker",4,.30,"shaker",1],["shaker",8,.30,"shaker",1],["shaker",12,.30,"shaker",1],["hat",2,.20,"hat_closed",2],["hat",6,.20,"hat_closed",2],["hat",10,.20,"hat_closed",2],["hat",14,.22,"hat_closed",2]] },
  waltz_campfire: { label: "3/4 Campfire Waltz", beats: 3, feel: "straight", kit: "acoustic", guitar: "waltz",
    drums: [["kick",0,.66,"kick",0],["snare",4,.42,"brush_swish",0],["snare",8,.42,"brush_swish",0],
            ["shaker",2,.24,"shaker",1],["shaker",6,.24,"shaker",1],["shaker",10,.24,"shaker",1],["shaker",0,.20,"shaker",2],["shaker",4,.18,"brush_tap",2],["shaker",8,.18,"brush_tap",2]] },
  bluegrass_boom_chuck: { label: "Bluegrass Boom-Chuck", beats: 4, feel: "straight", kit: "acoustic", guitar: "chuck",
    drums: [["kick",0,.72,"kick",0],["kick",8,.70,"kick",0],["shaker",4,.62,"rim",0],["shaker",12,.64,"rim",0],
            ["hat",4,.22,"hat_closed",1],["hat",12,.22,"hat_closed",1],["shaker",2,.18,"shaker",2],["shaker",6,.18,"shaker",2],["shaker",10,.18,"shaker",2],["shaker",14,.18,"shaker",2]] },
  half_time_cinematic: { label: "Half-Time Cinematic", beats: 4, feel: "straight", kit: "acoustic", guitar: "sustain",
    drums: [["kick",0,.80,"kick",0],["kick",11,.46,"kick",1],["snare",8,.78,"snare",0],
            ["hat",0,.26,"hat_closed",1],["hat",4,.24,"hat_closed",1],["hat",8,.26,"hat_closed",1],["hat",12,.24,"hat_closed",1],["shaker",6,.20,"shaker",2],["shaker",14,.22,"shaker",2],["kick",14,.34,"kick",2]] },
  porch_blues_shuffle: { label: "Porch Blues Shuffle", beats: 4, feel: "swung", kit: "acoustic", guitar: "shuffle",
    drums: [["kick",0,.70,"kick",0],["kick",8,.66,"kick",0],["kick",10,.42,"kick",1],["snare",4,.64,"snare",0],["snare",12,.66,"snare",0],
            ["hat",0,.40,"hat_closed",0],["hat",2,.26,"hat_closed",1],["hat",4,.40,"hat_closed",0],["hat",6,.26,"hat_closed",1],["hat",8,.40,"hat_closed",0],["hat",10,.26,"hat_closed",1],["hat",12,.40,"hat_closed",0],["hat",14,.28,"hat_closed",1],
            ["snare",7,.20,"brush_tap",2],["snare",15,.22,"brush_tap",2]] },
  bossa_latin: { label: "Bossa / Acoustic Latin", beats: 4, feel: "straight", kit: "acoustic", guitar: "bossa",
    drums: [["kick",0,.62,"kick",0],["kick",6,.52,"kick",0],["kick",8,.56,"kick",1],["kick",14,.48,"kick",1],
            ["snare",0,.46,"rim",0],["snare",3,.42,"rim",0],["snare",6,.44,"rim",0],["snare",10,.42,"rim",0],["snare",12,.44,"rim",1],
            ["shaker",0,.30,"shaker",0],["shaker",2,.22,"shaker",1],["shaker",4,.30,"shaker",0],["shaker",6,.22,"shaker",1],["shaker",8,.30,"shaker",0],["shaker",10,.22,"shaker",1],["shaker",12,.30,"shaker",0],["shaker",14,.22,"shaker",1],
            ["shaker",1,.14,"shaker",2],["shaker",5,.14,"shaker",2],["shaker",9,.14,"shaker",2],["shaker",13,.14,"shaker",2]] },
  syncopated_pop: { label: "Upbeat Syncopated Pop", beats: 4, feel: "straight", kit: "acoustic", guitar: "pop",
    drums: [["kick",0,.78,"kick",0],["kick",3,.56,"kick",1],["kick",7,.50,"kick",1],["kick",10,.66,"kick",0],
            ["snare",4,.70,"snare",0],["snare",12,.72,"snare",0],["snare",15,.24,"rim",2],
            ["hat",0,.40,"hat_closed",0],["hat",2,.30,"hat_closed",0],["hat",4,.40,"hat_closed",0],["hat",6,.30,"hat_closed",0],["hat",8,.40,"hat_closed",0],["hat",10,.30,"hat_closed",0],["hat",12,.40,"hat_closed",0],["hat",14,.32,"hat_open",1],
            ["hat",1,.18,"hat_closed",2],["hat",3,.18,"hat_closed",2],["hat",5,.18,"hat_closed",2],["hat",9,.18,"hat_closed",2],["hat",11,.18,"hat_closed",2],["hat",13,.18,"hat_closed",2]] },
  boom_bap: { label: "90s Boom-Bap Hip-Hop", beats: 4, feel: "swung", kit: "hiphop", guitar: "stab",
    drums: [["kick",0,.86,"kick_punch",0],["kick",7,.62,"kick_punch",1],["kick",10,.74,"kick_punch",0],["kick",13,.40,"kick_punch",2],
            ["snare",4,.80,"snare_tight",0],["snare",12,.82,"snare_tight",0],["snare",15,.26,"snare_tight",2],
            ["hat",0,.42,"hat_trap",0],["hat",2,.30,"hat_trap",1],["hat",4,.42,"hat_trap",0],["hat",6,.30,"hat_trap",1],["hat",8,.42,"hat_trap",0],["hat",10,.30,"hat_trap",1],["hat",12,.42,"hat_trap",0],["hat",14,.30,"hat_trap",1],
            ["hat",3,.16,"hat_trap",2],["hat",11,.16,"hat_trap",2]] },
  trap_rap: { label: "Modern Rap / Trap", beats: 4, feel: "straight", kit: "hiphop", guitar: "stab",
    drums: [["kick",0,.90,"kick_punch",0],["kick",6,.72,"kick_punch",1],["kick",10,.80,"kick_punch",0],["kick",11,.60,"kick_punch",2],["kick",14,.66,"kick_punch",1],
            ["snare",8,.84,"clap",0],["snare",8,.40,"snare_tight",0],
            ["hat",0,.40,"hat_trap",0],["hat",2,.32,"hat_trap",0],["hat",4,.40,"hat_trap",0],["hat",6,.32,"hat_trap",0],["hat",8,.40,"hat_trap",0],["hat",10,.32,"hat_trap",0],["hat",12,.40,"hat_trap",0],["hat",14,.34,"hat_trap",0],
            ["hat",1,.20,"hat_trap",1],["hat",3,.20,"hat_trap",1],["hat",5,.20,"hat_trap",1],["hat",7,.20,"hat_trap",1],["hat",9,.20,"hat_trap",1],["hat",13,.20,"hat_trap",1],["hat",15,.22,"hat_trap",1]],
    trapRolls: true },
  lofi_chillhop: { label: "Lo-Fi Chillhop", beats: 4, feel: "swung", kit: "acoustic", guitar: "fingerpick",
    drums: [["kick",0,.74,"kick",0],["kick",7,.48,"kick",1],["kick",10,.64,"kick",0],
            ["snare",4,.60,"brush_swish",0],["snare",4,.42,"rim",0],["snare",12,.62,"brush_swish",0],["snare",12,.44,"rim",0],["snare",15,.22,"brush_tap",2],
            ["hat",0,.30,"hat_closed",0],["hat",2,.20,"hat_closed",1],["hat",4,.30,"hat_closed",0],["hat",6,.20,"hat_closed",1],["hat",8,.30,"hat_closed",0],["hat",10,.20,"hat_closed",1],["hat",12,.30,"hat_closed",0],["hat",14,.22,"hat_closed",1],
            ["shaker",2,.18,"shaker",1],["shaker",10,.18,"shaker",1]] },
  road_trip_rock: { label: "Road Trip Rock", beats: 4, feel: "straight", kit: "acoustic", guitar: "strum",
    drums: [["kick",0,.84,"kick",0],["kick",6,.58,"kick",1],["kick",8,.78,"kick",0],["kick",10,.56,"kick",1],
            ["snare",4,.80,"snare",0],["snare",12,.82,"snare",0],["snare",15,.28,"snare",2],
            ["hat",0,.48,"hat_closed",0],["hat",2,.34,"hat_closed",0],["hat",4,.48,"hat_closed",0],["hat",6,.34,"hat_closed",0],["hat",8,.48,"hat_closed",0],["hat",10,.34,"hat_closed",0],["hat",12,.48,"hat_closed",0],["hat",14,.38,"hat_open",1],
            ["hat",1,.18,"hat_closed",2],["hat",5,.18,"hat_closed",2],["hat",9,.18,"hat_closed",2],["hat",13,.18,"hat_closed",2]],
    crashOnFirstBar: true, openHatEnd: true },
  cinematic_trail: { label: "Cinematic Trail", beats: 4, feel: "straight", kit: "acoustic", guitar: "sustain",
    drums: [["kick",0,.78,"kick",0],["kick",10,.46,"kick",1],["snare",8,.68,"snare",0],["snare",8,.38,"brush_swish",0],
            ["shaker",0,.24,"shaker",1],["shaker",4,.20,"shaker",1],["shaker",8,.24,"shaker",1],["shaker",12,.20,"shaker",1],
            ["hat",6,.22,"hat_closed",2],["hat",14,.26,"hat_open",2]],
    crashOnFirstBar: true }
};

const GRID_ROWS = [
  { id: "kick", label: "Kick" },
  { id: "snare", label: "Snare / Clap" },
  { id: "hat", label: "Hi-Hat" },
  { id: "shaker", label: "Shaker / Rim" }
];

function grooveDef(id) { return GROOVES[id] || GROOVES.acoustic_strum; }
function beatsPerBar(grooveId) { return grooveDef(grooveId).beats; }
function stepsPerBar(grooveId) { return beatsPerBar(grooveId) * 4; }
function energyRank(energy) { return energy === "sparse" ? 0 : energy === "full" ? 2 : 1; }

// Hits active for a groove at a given energy (deduped per row+step, loudest wins)
function activeDrumHits(grooveId, energy) {
  const g = grooveDef(grooveId);
  const rank = energyRank(energy);
  const map = new Map();
  for (const [row, step, vel, sample, minE] of g.drums) {
    if (minE > rank) continue;
    if (energy === "sparse" && minE === 0 && row === "hat" && step % 4 !== 0 && g.kit !== "hiphop") continue;
    const k = row + ":" + step + ":" + sample; // keep layered hits (e.g. clap + snare) 
    const prev = map.get(k);
    if (!prev || vel > prev.vel) map.set(k, { row, step, vel, sample });
  }
  return [...map.values()];
}

function gridFromGroove(grooveId, energy) {
  const steps = stepsPerBar(grooveId);
  const grid = {};
  for (const r of GRID_ROWS) grid[r.id] = Array(steps).fill(0);
  for (const h of activeDrumHits(grooveId, energy)) {
    if (h.step < steps) {
      const level = h.vel < 0.34 ? 1 : 2; // 1 = soft ghost note, 2 = normal hit
      if (level > grid[h.row][h.step]) grid[h.row][h.step] = level;
    }
  }
  return grid;
}

function remapDrumSample(sample, drumKit) {
  if (!drumKit || drumKit === "auto") return sample;
  if (drumKit === "acoustic") {
    const m = { kick_punch: "kick", snare_tight: "snare", clap: "snare", brush_swish: "snare", brush_tap: "rim", hat_trap: "hat_closed" };
    return m[sample] || sample;
  }
  if (drumKit === "brush") {
    const m = { kick_punch: "kick", snare: "brush_swish", snare_tight: "brush_swish", clap: "brush_swish", hat_closed: "brush_tap", hat_trap: "brush_tap", hat_open: "shaker" };
    return m[sample] || sample;
  }
  if (drumKit === "boombap") {
    const m = { kick: "kick_punch", snare: "snare_tight", brush_swish: "snare_tight", brush_tap: "rim", hat_closed: "hat_trap" };
    return m[sample] || sample;
  }
  if (drumKit === "trap808") {
    const m = { kick: "kick_punch", snare: "clap", brush_swish: "clap", rim: "snare_tight", brush_tap: "snare_tight", hat_closed: "hat_trap", shaker: "hat_trap" };
    return m[sample] || sample;
  }
  return sample;
}

function customRowSample(row, grooveId) {
  const g = grooveDef(grooveId);
  if (g.kit === "hiphop") {
    return { kick: "kick_punch", snare: grooveId === "trap_rap" ? "clap" : "snare_tight", hat: "hat_trap", shaker: "rim" }[row];
  }
  const brushy = grooveId === "laid_back_brush" || grooveId === "waltz_campfire" || grooveId === "country_train";
  return { kick: "kick", snare: brushy ? "brush_swish" : "snare", hat: "hat_closed", shaker: "shaker" }[row];
}

const MIXER_META = [
  { id: "guitar",   name: "Steel Guitar",     sub: "Acoustic steel string" },
  { id: "nylon",    name: "Nylon Guitar",     sub: "Warm nylon / bossa" },
  { id: "piano",    name: "Grand Piano",      sub: "Warm acoustic piano" },
  { id: "epiano",   name: "Electric Piano",   sub: "Warm Rhodes keys" },
  { id: "strings",  name: "Strings Pad",      sub: "Lush slow strings swell" },
  { id: "banjo",    name: "Folk Banjo",       sub: "Acoustic pluck & rolls" },
  { id: "bass",     name: "Acoustic Bass",    sub: "Upright double bass" },
  { id: "drums",    name: "Drums & Kits",     sub: "Acoustic, brush & 808" },
  { id: "ambience", name: "Nature Ambience",  sub: "Seamless river / campfire" }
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
  feel: "straight",
  energy: "balanced",
  drumKit: "auto",
  voiceover: false,
  bar4Fill: false,
  customDrums: false,
  grid: null,
  mixer: structuredClone(PRESETS[0].mixer)
};
state.grid = gridFromGroove(state.groove, state.energy);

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

// --- Duration & Bar Cap Logic (honors 3/4 vs 4/4) ---
function getBarDurationSec(bpm, grooveId = state.groove) {
  return beatsPerBar(grooveId) * (60 / bpm);
}

function getClipDurationSec(bpm, bars, mode, grooveId = state.groove) {
  const base = bars * getBarDurationSec(bpm, grooveId);
  if (mode === "loop") return base;
  // One-shot adds a short resolving ring-out, capped cleanly at 30.0s
  return Math.min(30.0, base + 2.2);
}

function getMaxAllowedBars(bpm, grooveId = state.groove) {
  const barSec = getBarDurationSec(bpm, grooveId);
  if (16 * barSec <= 30.0 + 1e-9) return 16;
  if (8 * barSec <= 30.0 + 1e-9) return 8;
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
function buildEventsV1(cfg) {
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

const V1_GROOVES = new Set(["acoustic_strum", "driving_adventure", "laid_back_brush", "folk_bounce", "minimal_pulse"]);

// Shift an already-scheduled event later when it sits on a swung off-beat.
function applySwingToEvents(events, cfg) {
  if ((cfg.feel || "straight") !== "swung") return events;
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * beatsPerBar(cfg.groove);
  const loopSec = cfg.bars * barSec;
  for (const ev of events) {
    // Events that wrapped from a negative jitter land near the loop end; un-wrap for analysis.
    let t = ev.time;
    const wrapped = cfg.mode === "loop" && t > loopSec - 0.05;
    if (wrapped) t -= loopSec;
    const pos = t / beatSec;
    const nearest = Math.round(pos * 4) / 4; // nearest 16th
    if (Math.abs(pos - nearest) > 0.06) continue; // strum-roll offsets etc. keep their relative placement
    const swung = swingBeats(nearest, "swung");
    let nt = t + (swung - nearest) * beatSec;
    if (cfg.mode === "loop") {
      while (nt < 0) nt += loopSec;
      while (nt >= loopSec) nt -= loopSec;
    } else if (nt < 0) nt = 0;
    ev.time = nt;
  }
  return events;
}

// Energy on the classic v1 grooves: Balanced keeps v1 exactly; Sparse thins soft percussion
// and off-beat finger notes; Full adds light 16th-note percussion.
function applyEnergyToV1Events(events, cfg) {
  const energy = cfg.energy || "balanced";
  if (energy === "balanced") return events;
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * 4;
  const loopSec = cfg.bars * barSec;
  if (energy === "sparse") {
    return events.filter((ev) => {
      if (ev.inst === "drums" && ev.vel < 0.3 && ev.note !== "crash") return false;
      return true;
    });
  }
  // full
  const rng = mulberry32(cfg.seed * 104729 + 7);
  const extra = [];
  const kit = grooveDef(cfg.groove).kit;
  for (let bar = 0; bar < cfg.bars; bar++) {
    for (const s of [1, 3, 5, 7, 9, 11, 13, 15]) {
      let t = bar * barSec + s * 0.25 * beatSec + ((rng() * 2 - 1) * 4) / 1000;
      if (cfg.mode === "loop" && t < 0) t += loopSec;
      extra.push({ inst: "drums", note: "shaker", time: t, dur: 1.5, vel: 0.16 + rng() * 0.05 });
    }
  }
  return events.concat(extra);
}

// Custom Beat Grid drums: supports 3-state cells (0=off, 1=ghost, 2=normal) with accents & human timing.
function scheduleCustomGridDrums(cfg) {
  const rng = mulberry32(cfg.seed * 31337 + 99);
  const bpb = beatsPerBar(cfg.groove);
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * bpb;
  const loopSec = cfg.bars * barSec;
  const steps = bpb * 4;
  const out = [];
  for (let bar = 0; bar < cfg.bars; bar++) {
    for (const r of GRID_ROWS) {
      const rowArr = (cfg.grid && cfg.grid[r.id]) || [];
      for (let s = 0; s < Math.min(steps, rowArr.length); s++) {
        const level = Number(rowArr[s]) || 0;
        if (level <= 0) continue;
        let vel = s % 4 === 0 ? 0.76 : s % 2 === 0 ? 0.58 : 0.46;
        if (r.id === "hat" || r.id === "shaker") vel *= 0.72;
        if (level === 1) vel *= 0.46; // soft ghost note
        vel = Math.max(0.10, Math.min(1, vel + (rng() * 2 - 1) * 0.05));
        const beatPos = swingBeats(s * 0.25, cfg.feel || "straight");
        let t = bar * barSec + beatPos * beatSec + ((rng() * 2 - 1) * 5) / 1000;
        if (cfg.mode === "loop") {
          while (t < 0) t += loopSec;
          while (t >= loopSec) t -= loopSec;
        } else if (t < 0) t = 0;
        out.push({ inst: "drums", note: customRowSample(r.id, cfg.groove), time: t, dur: 1.5, vel });
      }
    }
  }
  return out;
}

// Schedule the 3 new instruments (Warm Electric Piano, Warm Strings Pad, Nylon Guitar)
// Uses its own deterministic PRNG so v1 classic presets are NEVER perturbed!
function scheduleExtraInstruments(cfg) {
  const hasEpiano  = cfg.mixer.epiano?.on  && cfg.mixer.epiano.vol > 0;
  const hasStrings = cfg.mixer.strings?.on && cfg.mixer.strings.vol > 0;
  const hasNylon   = cfg.mixer.nylon?.on   && cfg.mixer.nylon.vol > 0;
  if (!hasEpiano && !hasStrings && !hasNylon) return [];

  const progRng = mulberry32(cfg.seed * 7919 + 13);
  const keyDef = KEYS[cfg.key];
  const progs = keyDef.minor ? MINOR_PROGRESSIONS : MAJOR_PROGRESSIONS;
  const prog = progs[Math.floor(progRng() * progs.length)];

  const rng = mulberry32(cfg.seed * 65537 + 31);
  const gdef = grooveDef(cfg.groove);
  const bpb = gdef.beats;
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * bpb;
  const loopSec = cfg.bars * barSec;
  const feel = cfg.feel || "straight";
  const eRank = energyRank(cfg.energy || "balanced");
  const jitter = (ms) => ((rng() * 2 - 1) * ms) / 1000;
  const velVar = (base, spread = 0.06) => Math.max(0.12, Math.min(1.0, base + (rng() * 2 - 1) * spread));
  const out = [];

  const add = (inst, note, time, dur, vel) => {
    let t = time;
    if (cfg.mode === "loop") {
      while (t < 0) t += loopSec;
      while (t >= loopSec) t -= loopSec;
    } else if (t < 0) t = 0;
    out.push({ inst, note, time: t, dur, vel });
  };
  const at = (barStart, beatPos, ms = 7) => barStart + swingBeats(beatPos, feel) * beatSec + jitter(ms);

  for (let bar = 0; bar < cfg.bars; bar++) {
    const chord = degreeToChord(keyDef, prog[bar % prog.length]);
    const barStart = bar * barSec;

    // 1. Warm Electric Piano / Rhodes
    if (hasEpiano) {
      const p = chord.piano;
      const roll = (beatPos, notes, vel, durBeats, late = 0) => {
        const t0 = at(barStart, beatPos, 6) + late;
        notes.forEach((n, idx) => add("epiano", n, t0 + idx * 0.016, beatSec * durBeats, velVar(vel - idx * 0.025, 0.05)));
      };
      if (bpb === 3) {
        roll(0, p, 0.56, 2.0);
        if (eRank >= 1) roll(2, [p[2], p[3], p[4]], 0.42, 0.9);
      } else if (cfg.groove === "lofi_chillhop" || cfg.groove === "boom_bap") {
        roll(0, p, 0.58, 1.9, 0.012);
        roll(2.5, [p[1], p[2], p[3], p[4]], 0.46, 1.25, 0.014);
        if (eRank >= 1 && bar % 2 === 1) add("epiano", p[4] + (rng() > 0.5 ? 2 : 0), at(barStart, 3.5, 6), beatSec * 0.8, velVar(0.42, 0.05));
      } else {
        roll(0, p, 0.56, 2.1);
        if (eRank >= 1) roll(2, [p[0], p[2], p[3]], 0.46, 1.5);
        if (eRank === 2) roll(3.5, [p[3], p[4]], 0.36, 0.55);
      }
    }

    // 2. Warm Strings Pad (smooth sustained chord swells across the bar)
    if (hasStrings) {
      const p = chord.piano;
      const padNotes = [p[0], p[2], p[3], p[4]];
      const padDur = Math.max(1.2, barSec * 0.92);
      padNotes.forEach((n, idx) => {
        add("strings", n, barStart + idx * 0.02 + jitter(4), padDur, velVar(0.44 - idx * 0.02, 0.03));
      });
    }

    // 3. Nylon Acoustic Guitar (shines on Bossa / Latin, Waltz, and warm fingerpicking)
    if (hasNylon) {
      const g = chord.guitar;
      const pluck = (beatPos, idx, vel, durBeats = 1.25) =>
        add("nylon", g[idx], at(barStart, beatPos, 7), beatSec * durBeats, velVar(vel, 0.06));
      const chordPluck = (beatPos, vel, durBeats = 0.85) => {
        const t0 = at(barStart, beatPos, 7);
        [g[1], g[2], g[3], g[4]].forEach((n, i) => add("nylon", n, t0 + i * 0.011, beatSec * durBeats, velVar(vel, 0.05)));
      };
      if (cfg.groove === "bossa_latin") {
        pluck(0, 0, 0.66, 1.3);
        chordPluck(0.5, 0.48, 0.75);
        chordPluck(1.5, 0.46, 0.75);
        pluck(2, 1, 0.62, 1.2);
        chordPluck(2.5, 0.48, 0.75);
        if (eRank >= 1) chordPluck(3.5, 0.44, 0.6);
      } else if (bpb === 3) {
        pluck(0, 0, 0.66, 1.4);
        chordPluck(1, 0.46, 0.8);
        chordPluck(2, 0.44, 0.8);
      } else {
        const seq = [0, 3, 1, 4, 2, 3, 1, 4];
        for (let s = 0; s < 8; s++) {
          if (eRank === 0 && s % 2 === 1) continue;
          pluck(s * 0.5, seq[s], s % 2 === 0 ? 0.60 : 0.46, 1.35);
        }
      }
    }
  }

  // One-Shot resolving tonic chord for enabled extra instruments
  if (cfg.mode === "oneshot") {
    const tonic = degreeToChord(keyDef, 0);
    const endT = loopSec;
    if (hasEpiano) tonic.piano.forEach((n, idx) => add("epiano", n, endT + idx * 0.018, 2.2, 0.56 - idx * 0.03));
    if (hasStrings) [tonic.piano[0], tonic.piano[2], tonic.piano[3], tonic.piano[4]].forEach((n, idx) => add("strings", n, endT + idx * 0.02, 2.1, 0.44));
    if (hasNylon) tonic.guitar.forEach((n, idx) => add("nylon", n, endT + idx * 0.022, 2.1, 0.62 - idx * 0.04));
  }

  return out;
}

function scheduleBar4Fill(cfg) {
  if (!cfg.bar4Fill || !cfg.mixer.drums.on || cfg.mixer.drums.vol <= 0) return [];
  const bpb = beatsPerBar(cfg.groove);
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * bpb;
  const loopSec = cfg.bars * barSec;
  const gdef = grooveDef(cfg.groove);
  const rng = mulberry32(cfg.seed * 4999 + 17);
  const fillSnare = gdef.kit === "hiphop" ? "snare_tight" : "snare";
  const fillKick  = gdef.kit === "hiphop" ? "kick_punch" : "kick";
  const out = [];
  const addFill = (sample, barStart, beatPos, vel) => {
    let t = barStart + swingBeats(beatPos, cfg.feel || "straight") * beatSec + ((rng() * 2 - 1) * 4) / 1000;
    if (cfg.mode === "loop") {
      while (t < 0) t += loopSec;
      while (t >= loopSec) t -= loopSec;
    } else if (t < 0) t = 0;
    out.push({ inst: "drums", note: sample, time: t, dur: 1.4, vel });
  };
  for (let bar = 3; bar < cfg.bars; bar += 4) {
    const bs = bar * barSec;
    const startB = bpb === 3 ? 1.5 : 2.5;
    addFill(fillSnare, bs, startB, 0.44);
    addFill(fillSnare, bs, startB + 0.5, 0.52);
    addFill(fillKick,  bs, startB + 0.75, 0.56);
    addFill(fillSnare, bs, bpb - 0.5, 0.62);
    addFill(fillSnare, bs, bpb - 0.25, 0.68);
  }
  return out;
}

function buildEvents(cfg) {
  let events;
  if (V1_GROOVES.has(cfg.groove)) {
    events = buildEventsV1(cfg);
    if (cfg.customDrums && cfg.grid && cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      const ending = cfg.mode === "oneshot" ? cfg.bars * 4 * (60 / cfg.bpm) : Infinity;
      events = events.filter((ev) => ev.inst !== "drums" || ev.time >= ending - 1e-6);
      events = events.concat(scheduleCustomGridDrums(cfg));
    }
    events = applyEnergyToV1Events(events, cfg);
    events = applySwingToEvents(events, cfg);
  } else {
    events = buildEventsExpanded(cfg);
    if (cfg.customDrums && cfg.grid && cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      const ending = cfg.mode === "oneshot" ? cfg.bars * beatsPerBar(cfg.groove) * (60 / cfg.bpm) : Infinity;
      events = events.filter((ev) => ev.inst !== "drums" || ev.time >= ending - 1e-6);
      events = events.concat(scheduleCustomGridDrums(cfg));
    }
  }

  // Append any enabled new instruments (epiano, strings, nylon)
  const extra = scheduleExtraInstruments(cfg);
  if (extra.length > 0) events = events.concat(extra);

  // Optional Bar-4 turnaround drum fill
  if (cfg.bar4Fill) {
    const fills = scheduleBar4Fill(cfg);
    if (fills.length > 0) events = events.concat(fills);
  }

  // Optional Drum Kit override (only touches drum events when not "auto")
  if (cfg.drumKit && cfg.drumKit !== "auto") {
    for (const ev of events) {
      if (ev.inst === "drums") ev.note = remapDrumSample(ev.note, cfg.drumKit);
    }
  }

  // Optional Voiceover-Friendly ("Talk-Over Mix") dynamic softening
  if (cfg.voiceover) {
    const busyHats = new Set(["hat_closed", "hat_open", "hat_trap", "shaker"]);
    for (const ev of events) {
      if (ev.inst === "drums" && busyHats.has(ev.note)) ev.vel *= 0.72;
      else if (ev.inst === "banjo") ev.vel *= 0.76;
      else if ((ev.inst === "piano" || ev.inst === "epiano") && ev.note >= 72) ev.vel *= 0.80;
    }
  }

  return events;
}


function swingBeats(pos, feel) {
  if (feel !== "swung") return pos;
  const base = Math.floor(pos + 1e-6);
  const frac = pos - base;
  // 8th-note swing: off-beat 8ths move from 0.50 toward the triplet (0.64)
  if (Math.abs(frac - 0.5) < 0.03) return base + 0.64;
  // 16th-note swing: the "e" and "a" lean late
  if (Math.abs(frac - 0.25) < 0.03) return base + 0.31;
  if (Math.abs(frac - 0.75) < 0.03) return base + 0.80;
  return pos;
}

function buildEventsExpanded(cfg) {
  const rng = mulberry32(cfg.seed * 7919 + 13);
  const keyDef = KEYS[cfg.key];
  const progs = keyDef.minor ? MINOR_PROGRESSIONS : MAJOR_PROGRESSIONS;
  const prog = progs[Math.floor(rng() * progs.length)];
  const gdef = grooveDef(cfg.groove);
  const bpb = gdef.beats; // 4 for 4/4, 3 for 3/4 waltz
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * bpb;
  const loopSec = cfg.bars * barSec;
  const feel = cfg.feel || "straight";
  const energy = cfg.energy || "balanced";
  const eRank = energyRank(energy);

  const events = [];
  const jitter = (ms) => ((rng() * 2 - 1) * ms) / 1000;
  const velVar = (base, spread = 0.1) => Math.max(0.12, Math.min(1.0, base + (rng() * 2 - 1) * spread));

  const addNote = (inst, note, time, dur, vel) => {
    let t = time;
    if (cfg.mode === "loop") {
      while (t < 0) t += loopSec;
      while (t >= loopSec) t -= loopSec;
    } else if (t < 0) {
      t = 0;
    }
    events.push({ inst, note, time: t, dur, vel });
  };
  // Musical position helper: beat offset within bar, swing applied, humanized
  const at = (barStart, beatPos, ms = 7) => barStart + swingBeats(beatPos, feel) * beatSec + jitter(ms);

  const strumVariant = Math.floor(rng() * 2);
  const banjoDensity = rng() > 0.45 ? "roll" : "melodic";
  const style = gdef.guitar;

  for (let bar = 0; bar < cfg.bars; bar++) {
    const deg = prog[bar % prog.length];
    const nextDeg = prog[(bar + 1) % prog.length];
    const chord = degreeToChord(keyDef, deg);
    const nextChord = degreeToChord(keyDef, nextDeg);
    const barStart = bar * barSec;
    const lastBeat = bpb - 1;

    // ---------- 1. ACOUSTIC GUITAR ----------
    if (cfg.mixer.guitar.on && cfg.mixer.guitar.vol > 0) {
      const g = chord.guitar;
      const strum = (beatPos, dir, vel) => {
        const baseT = at(barStart, beatPos, 8);
        const strings = dir === "D" ? g : g.slice(2).reverse();
        const rollStep = dir === "D" ? 0.015 : 0.011;
        strings.forEach((n, idx) => {
          addNote("guitar", n, baseT + idx * rollStep, beatSec * 1.15,
            velVar(vel * (dir === "D" ? 1 - idx * 0.04 : 0.9), 0.06));
        });
      };
      const pick = (beatPos, idx, vel, durBeats = 1.3) => {
        addNote("guitar", g[idx], at(barStart, beatPos, 7), beatSec * durBeats, velVar(vel, 0.07));
      };

      if (bpb === 3) {
        // Waltz: bass note on 1, light chord strums on 2 and 3
        pick(0, 0, 0.66, 1.4);
        if (eRank >= 1) pick(0.5, 2, 0.42, 0.8);
        strum(1, "D", eRank === 0 ? 0.42 : 0.5);
        strum(2, "D", eRank === 0 ? 0.40 : 0.48);
        if (eRank === 2) { strum(1.5, "U", 0.34); strum(2.5, "U", 0.34); }
      } else if (style === "fingerpick" || (cfg.guitarStyle === "fingerpick" && (style === "strum" || style === "fingerpick") && cfg.groove !== "driving_adventure" && cfg.groove !== "country_train" && cfg.groove !== "syncopated_pop" && cfg.groove !== "minimal_pulse")) {
        const pickSeq = [0, 3, 1, 4, 2, 3, 1, 4];
        for (let step = 0; step < 8; step++) {
          if (eRank === 0 && step % 2 === 1) continue;
          const isThumb = step % 2 === 0;
          pick(step * 0.5, pickSeq[step], isThumb ? 0.62 : 0.50, 1.45);
          if (step === 0) addNote("guitar", g[4], at(barStart, 0, 4) + 0.008, beatSec * 1.5, velVar(0.46, 0.06));
        }
        if (eRank === 2) { pick(1.75, 4, 0.36, 0.5); pick(3.75, 3, 0.36, 0.5); }
      } else if (style === "chuck") {
        // Bluegrass chucks on the off-beats, bass notes on the beats
        pick(0, 0, 0.64, 0.9);
        strum(1, "D", 0.56);
        pick(2, 1, 0.60, 0.9);
        strum(3, "D", 0.58);
        if (eRank >= 1) { strum(1.5, "U", 0.3); }
        if (eRank === 2) { strum(0.5, "U", 0.28); strum(2.5, "U", 0.3); strum(3.5, "U", 0.28); }
      } else if (style === "sustain") {
        // Cinematic: slow ringing arpeggio
        const seq = eRank === 0 ? [0, 2, 4] : [0, 2, 3, 4, 3, 2];
        seq.forEach((idx, i) => pick((i * 4) / seq.length, idx, i === 0 ? 0.6 : 0.42, 2.0));
      } else if (style === "shuffle") {
        // Shuffle guitar: swung 8ths, low-high alternation
        for (let s = 0; s < 8; s++) {
          if (eRank === 0 && s % 2 === 1) continue;
          if (s % 2 === 0) pick(s * 0.5, s % 4 === 0 ? 0 : 1, 0.6, 0.6);
          else strum(s * 0.5, "U", 0.42);
        }
      } else if (style === "bossa") {
        pick(0, 0, 0.6, 1.2);
        strum(0.5, "D", 0.44);
        strum(1.5, "U", 0.4);
        pick(2, 1, 0.56, 1.0);
        strum(2.5, "D", 0.44);
        if (eRank >= 1) strum(3.5, "U", 0.4);
        if (eRank === 2) strum(3, "D", 0.36);
      } else if (style === "pop") {
        strum(0, "D", 0.7);
        strum(0.75, "U", 0.42);
        strum(1.5, "U", 0.46);
        strum(2, "D", 0.6);
        strum(2.75, "U", 0.42);
        strum(3.5, "D", 0.52);
        if (eRank === 0) { /* keep */ }
        if (eRank === 2) { strum(1, "D", 0.4); strum(3, "U", 0.38); }
      } else if (style === "stab") {
        // Hip-hop: short muted chord stabs, sparse and behind the beat
        const stab = (beatPos, vel) => {
          const t = at(barStart, beatPos, 6) + 0.012;
          [g[2], g[3], g[4]].forEach((n, idx) => addNote("guitar", n, t + idx * 0.006, beatSec * 0.35, velVar(vel, 0.05)));
        };
        stab(0, 0.5);
        if (eRank >= 1) stab(2.5, 0.42);
        if (eRank === 2) stab(1.75, 0.34);
      } else {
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
          if (eRank === 0 && st.dir === "U") continue;
          strum(st.b, st.dir, st.vel);
        }
        if (eRank === 2 && cfg.groove === "country_train") { strum(0.5, "U", 0.34); strum(2.5, "U", 0.36); }
      }
    }

    // ---------- 2. WARM ACOUSTIC PIANO ----------
    if (cfg.mixer.piano.on && cfg.mixer.piano.vol > 0) {
      const p = chord.piano;
      const roll = (beatPos, notes, vel, durBeats, late = 0) => {
        const t0 = at(barStart, beatPos, 6) + late;
        notes.forEach((n, idx) => addNote("piano", n, t0 + idx * 0.013, beatSec * durBeats, velVar(vel - idx * 0.025, 0.05)));
      };
      if (bpb === 3) {
        roll(0, p, 0.56, 1.6);
        if (eRank >= 1) roll(1, [p[1], p[2], p[3]], 0.42, 0.8);
        roll(2, [p[1], p[2], p[3]], 0.44, 0.8);
      } else if (style === "stab") {
        // Mellow hip-hop keys: laid-back chord on 1, syncopated answer
        roll(0, p, 0.54, 1.6, 0.014);
        if (eRank >= 1) roll(1.5, [p[2], p[3], p[4]], 0.42, 0.7, 0.014);
        roll(2.5, [p[1], p[2], p[3]], 0.46, 1.0, 0.014);
        if (eRank === 2 && bar % 2 === 1) roll(3.5, [p[4]], 0.38, 0.5, 0.012);
      } else if (style === "sustain") {
        roll(0, p, 0.56, 3.6);
        if (eRank === 2) roll(2, [p[3], p[4]], 0.36, 1.6);
      } else {
        roll(0, p, 0.56, 2.2);
        roll(2.0, [p[0], p[2], p[3]], 0.46, 1.6);
        if (eRank >= 1 && bar % 2 === 1) {
          const topNote = p[4] + (rng() > 0.5 ? 2 : 0);
          addNote("piano", topNote, at(barStart, 3.5, 6), beatSec * 0.85, velVar(0.44, 0.05));
        }
        if (eRank === 2) roll(1.5, [p[2], p[3]], 0.34, 0.6);
        if (eRank === 0) {
          // sparse: drop nothing structural, handled by velocities
        }
      }
    }

    // ---------- 3. FOLK BANJO ----------
    if (cfg.mixer.banjo.on && cfg.mixer.banjo.vol > 0) {
      const b = chord.banjo;
      if (bpb === 3) {
        const rollIdx = [0, 1, 2, 3, 2, 1];
        for (let s = 0; s < 6; s++) {
          if (eRank === 0 && s % 2 === 1) continue;
          addNote("banjo", b[rollIdx[s]], at(barStart, s * 0.5, 7), beatSec * 0.6, velVar(s % 2 === 0 ? 0.56 : 0.42, 0.06));
        }
      } else if (style === "chuck") {
        // Bluegrass roll, forward
        const rollIdx = [0, 2, 3, 1, 2, 3, 1, 2];
        for (let s = 0; s < 8; s++) {
          if (eRank === 0 && s % 2 === 1) continue;
          addNote("banjo", b[rollIdx[s]], at(barStart, s * 0.5, 6), beatSec * 0.5, velVar(s % 2 === 0 ? 0.58 : 0.44, 0.06));
        }
      } else if (banjoDensity === "roll") {
        const rollIdx = [0, 1, 2, 3, 2, 1, 3, 2];
        for (let step = 0; step < 8; step++) {
          if (eRank === 0 && step % 2 === 1) continue;
          if (step === 4 && eRank < 2 && rng() > 0.65) continue;
          const accent = step === 0 || step === 3 || step === 6 ? 0.58 : 0.42;
          addNote("banjo", b[rollIdx[step]], at(barStart, step * 0.5, 7), beatSec * 0.65, velVar(accent, 0.07));
        }
      } else {
        const spots = eRank === 0 ? [0.0, 1.5, 2.0, 3.5] : [0.0, 0.75, 1.5, 2.0, 2.75, 3.5];
        spots.forEach((sp, i) => {
          const note = i % 3 === 1 ? b[3] : b[i % b.length];
          addNote("banjo", note, at(barStart, sp, 7), beatSec * 0.6, velVar(i === 0 ? 0.6 : 0.46, 0.07));
        });
      }
    }

    // ---------- 4. ACOUSTIC UPRIGHT BASS ----------
    if (cfg.mixer.bass.on && cfg.mixer.bass.vol > 0) {
      const bass = (beatPos, note, vel, durBeats) =>
        addNote("bass", note, at(barStart, beatPos, 5), beatSec * durBeats, velVar(vel, 0.05));
      const approach = nextChord.bassRoot === chord.bassRoot
        ? chord.bassRoot + 2
        : nextChord.bassRoot > chord.bassRoot ? nextChord.bassRoot - 1 : nextChord.bassRoot + 1;

      if (bpb === 3) {
        bass(0, chord.bassRoot, 0.78, 1.3);
        if (eRank >= 1) bass(2, chord.bassFifth, 0.6, 0.9);
        if (eRank === 2 && bar % 2 === 1) bass(2.5, approach, 0.5, 0.45);
      } else if (cfg.groove === "bluegrass_boom_chuck" || cfg.groove === "country_train") {
        // Alternating bass: root, fifth, root, fifth
        bass(0, chord.bassRoot, 0.8, 0.9);
        bass(1, chord.bassFifth, 0.66, 0.9);
        bass(2, chord.bassRoot, 0.74, 0.9);
        bass(3, eRank === 2 && bar % 2 === 1 ? approach : chord.bassFifth, 0.66, 0.9);
      } else if (cfg.groove === "porch_blues_shuffle") {
        // Shuffle walking bass in swung 8ths
        const walk = [chord.bassRoot, chord.bassRoot + 4, chord.bassFifth, chord.bassRoot + 9];
        for (let s = 0; s < 8; s++) {
          if (eRank === 0 && s % 2 === 1) continue;
          const n = s < 4 ? walk[Math.floor(s / 2) % 2 === 0 ? (s % 2) : 2 + (s % 2)] : walk[s % 4];
          bass(s * 0.5, s === 7 && bar % 2 === 1 ? approach : n, s % 2 === 0 ? 0.72 : 0.56, 0.45);
        }
      } else if (cfg.groove === "boom_bap") {
        bass(0, chord.bassRoot, 0.82, 1.4);
        if (eRank >= 1) bass(1.75, chord.bassRoot, 0.6, 0.6);
        bass(2.5, chord.bassFifth, 0.7, 1.0);
        if (eRank === 2) bass(3.75, approach, 0.52, 0.3);
      } else if (cfg.groove === "trap_rap") {
        // Long sustained low root with syncopated re-trigger
        bass(0, chord.bassRoot, 0.86, 2.2);
        bass(2.5, chord.bassRoot, 0.72, 1.2);
        if (eRank >= 1) bass(3.5, chord.bassFifth, 0.58, 0.45);
      } else if (cfg.groove === "half_time_cinematic") {
        bass(0, chord.bassRoot, 0.8, 3.4);
        if (eRank === 2) bass(2.5, chord.bassFifth, 0.5, 1.2);
      } else if (cfg.groove === "bossa_latin") {
        bass(0, chord.bassRoot, 0.76, 1.3);
        bass(1.5, chord.bassFifth, 0.62, 0.6);
        bass(2, chord.bassRoot, 0.7, 1.2);
        if (eRank >= 1) bass(3.5, chord.bassFifth, 0.58, 0.45);
      } else if (cfg.groove === "driving_adventure" || cfg.groove === "folk_bounce" || cfg.groove === "syncopated_pop") {
        bass(0, chord.bassRoot, 0.78, 1.4);
        if (eRank >= 1) bass(1.5, chord.bassFifth, 0.62, 0.7);
        bass(2.0, chord.bassRoot, 0.72, 1.1);
        if (eRank >= 1 && (bar % 2 === 1 || eRank === 2)) bass(3.5, approach, 0.58, 0.48);
      } else {
        bass(0, chord.bassRoot, 0.78, 1.4);
        bass(2.0, chord.bassFifth, 0.68, 1.35);
        if (eRank >= 1 && bar % 2 === 1) bass(3.5, chord.bassRoot, 0.56, 0.5);
      }
    }

    // ---------- 5. DRUMS (groove pattern or Custom Beat Grid) ----------
    if (cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      const steps = bpb * 4;
      const hit = (sample, step, vel, subStepOffset = 0) => {
        const beatPos = (step + subStepOffset) * 0.25;
        // sub-step rolls are not swung (they're already fast subdivisions)
        const t = subStepOffset
          ? barStart + beatPos * beatSec + jitter(3)
          : barStart + swingBeats(beatPos, feel) * beatSec + jitter(4);
        addNote("drums", sample, t, 1.5, velVar(vel, 0.04));
      };

      if (!cfg.customDrums) {
        if (gdef.crashOnFirstBar && bar === 0) addNote("drums", "crash", barStart, 1.8, 0.34);
        for (const h of activeDrumHits(cfg.groove, energy)) {
          let sample = h.sample;
          if (gdef.openHatEnd && sample === "hat_closed" && h.step === 14 && bar % 2 === 1) sample = "hat_open";
          hit(sample, h.step, h.vel);
        }
        // Trap hi-hat rolls (32nd-note bursts) on full/balanced energy
        if (gdef.trapRolls && eRank >= 1) {
          const rollStep = bar % 2 === 1 ? 14 : 6;
          const subs = eRank === 2 ? [0.25, 0.5, 0.75] : [0.5];
          subs.forEach((o, i) => hit("hat_trap", rollStep, 0.26 + i * 0.04, o));
          if (eRank === 2 && bar % 4 === 3) [0.25, 0.5, 0.75].forEach((o, i) => hit("hat_trap", 15, 0.24 + i * 0.05, o));
        }
        // Full energy fill on the last bar of every 4
        if (eRank === 2 && bar % 4 === 3) {
          const fillSample = gdef.kit === "hiphop" ? "snare_tight" : "snare";
          hit(fillSample, steps - 2, 0.42);
          hit(fillSample, steps - 1, 0.5);
        }
      }
    }
  }

  // One-Shot resolving tonic chord at the end of the last bar
  if (cfg.mode === "oneshot") {
    const tonic = degreeToChord(keyDef, 0);
    const endT = loopSec;
    if (cfg.mixer.guitar.on && cfg.mixer.guitar.vol > 0) {
      tonic.guitar.forEach((n, idx) => addNote("guitar", n, endT + idx * 0.022, 2.2, 0.68 - idx * 0.04));
    }
    if (cfg.mixer.piano.on && cfg.mixer.piano.vol > 0) {
      tonic.piano.forEach((n, idx) => addNote("piano", n, endT + idx * 0.018, 2.2, 0.56 - idx * 0.03));
    }
    if (cfg.mixer.bass.on && cfg.mixer.bass.vol > 0) addNote("bass", tonic.bassRoot, endT, 1.8, 0.74);
    if (cfg.mixer.drums.on && cfg.mixer.drums.vol > 0) {
      addNote("drums", gdef.kit === "hiphop" ? "kick_punch" : "kick", endT, 0.8, 0.62);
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
  if (state.voiceover) {
    const talkCarve = offline.createBiquadFilter();
    talkCarve.type = "peaking";
    talkCarve.frequency.value = 2000;
    talkCarve.Q.value = 0.9;
    talkCarve.gain.value = -3.5;
    mudDip.connect(talkCarve);
    talkCarve.connect(airShelf);
  } else {
    mudDip.connect(airShelf);
  }
  airShelf.connect(comp);
  comp.connect(masterGain);
  masterGain.connect(offline.destination);

  // Instrument buses with stereo placement & tailored reverb sends
  const instConfig = {
    guitar:  { pan: -0.22, gain: 0.72, rev: 0.34 },
    nylon:   { pan: -0.26, gain: 0.72, rev: 0.38 },
    piano:   { pan:  0.22, gain: 0.68, rev: 0.42 },
    epiano:  { pan:  0.18, gain: 0.68, rev: 0.44 },
    strings: { pan:  0.00, gain: 0.50, rev: 0.62 },
    banjo:   { pan:  0.34, gain: 0.56, rev: 0.30 },
    bass:    { pan:  0.00, gain: 0.88, rev: 0.06 },
    drums:   { pan:  0.00, gain: 0.78, rev: 0.18 }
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
    if (ev.inst === "strings") {
      // Smooth orchestral swell so string pads blend organically
      noteGain.gain.setValueAtTime(0.001, ev.time);
      noteGain.gain.linearRampToValueAtTime(ev.vel, ev.time + 0.18);
      const releaseStart = ev.time + Math.max(0.25, ev.dur);
      noteGain.gain.setValueAtTime(ev.vel, releaseStart);
      noteGain.gain.exponentialRampToValueAtTime(0.001, releaseStart + 0.45);
    } else {
      noteGain.gain.setValueAtTime(ev.vel, ev.time);
      if (ev.inst !== "drums") {
        const releaseStart = ev.time + Math.max(0.08, ev.dur);
        noteGain.gain.setValueAtTime(ev.vel, releaseStart);
        noteGain.gain.exponentialRampToValueAtTime(0.001, releaseStart + 0.28);
      }
    }

    src.connect(noteGain);
    noteGain.connect(buses[ev.inst]);
    src.start(ev.time);
    if (ev.inst !== "drums") {
      src.stop(ev.time + ev.dur + (ev.inst === "strings" ? 0.52 : 0.34));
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

  document.getElementById("durationBadge").textContent = `${dur.toFixed(1)}s · ${state.bars} bars · ${beatsPerBar(state.groove)}/4`;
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

  // Feel & Energy
  document.querySelectorAll("#feelGroup .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.feel === state.feel);
  });
  document.querySelectorAll("#energyGroup .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.energy === state.energy);
  });
  const meter = beatsPerBar(state.groove);
  const meterEl = document.getElementById("beatGridMeter");
  if (meterEl) meterEl.textContent = `${meter}/4 · ${stepsPerBar(state.groove)} steps · ${grooveDef(state.groove).label}`;
  const badge = document.getElementById("customBadge");
  if (badge) badge.hidden = !state.customDrums;
  const kitEl = document.getElementById("drumKitSelect");
  if (kitEl) kitEl.value = state.drumKit;
  const voEl = document.getElementById("voiceoverToggle");
  if (voEl) voEl.checked = state.voiceover;
  const fillEl = document.getElementById("bar4FillToggle");
  if (fillEl) fillEl.checked = state.bar4Fill;
  const resetBtn = document.getElementById("resetGridBtn");
  if (resetBtn) resetBtn.disabled = !state.customDrums;
  renderBeatGrid();
  renderFavorites();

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
  state.feel = grooveDef(state.groove).feel;
  state.energy = "balanced";
  state.drumKit = "auto";
  state.bar4Fill = false;
  resetCustomGrid();
  markDirty(true);
}


function resetCustomGrid() {
  state.customDrums = false;
  state.grid = gridFromGroove(state.groove, state.energy);
}

function renderBeatGrid() {
  const host = document.getElementById("beatGrid");
  if (!host) return;
  const steps = stepsPerBar(state.groove);
  if (!state.grid || state.grid.kick.length !== steps) {
    if (!state.customDrums) state.grid = gridFromGroove(state.groove, state.energy);
  }
  host.style.setProperty("--steps", String(steps));
  let html = '<span class="bg-corner"></span>';
  for (let s = 0; s < steps; s++) {
    const beat = s % 4 === 0;
    html += `<span class="bg-step-label${beat ? " beat" : ""}">${beat ? s / 4 + 1 : "·"}</span>`;
  }
  for (const r of GRID_ROWS) {
    html += `<span class="bg-row-label">${r.label}</span>`;
    for (let s = 0; s < steps; s++) {
      const lv = Number((state.grid && state.grid[r.id] && state.grid[r.id][s]) || 0);
      const cls = lv === 2 ? " on" : lv === 1 ? " ghost" : "";
      const lbl = lv === 2 ? "normal" : lv === 1 ? "ghost" : "off";
      html += `<button type="button" class="bg-cell row-${r.id}${cls}${s % 4 === 0 ? " beat-start" : ""}" data-row="${r.id}" data-step="${s}" aria-pressed="${lv > 0}" aria-label="${r.label} step ${s + 1} (${lbl})"></button>`;
    }
  }
  host.innerHTML = html;
}

// --- Build Dynamic DOM ---

// --- Musical Drum Randomizer ---
function randomizeBeatGrid() {
  const steps = stepsPerBar(state.groove);
  const rng = mulberry32((Date.now() ^ (state.seed * 2654435761)) >>> 0);
  const g = {
    kick: Array(steps).fill(0),
    snare: Array(steps).fill(0),
    hat: Array(steps).fill(0),
    shaker: Array(steps).fill(0)
  };
  if (steps === 12) {
    // 3/4 musical waltz pattern
    g.kick[0] = 2;
    if (rng() > 0.5) g.kick[6] = 1;
    g.snare[4] = 2;
    g.snare[8] = 2;
    if (rng() > 0.55) g.snare[10] = 1;
    for (let s = 0; s < 12; s += 2) {
      if (rng() > 0.25) g.shaker[s] = s % 4 === 0 ? 2 : 1;
    }
    if (rng() > 0.4) { g.hat[4] = 1; g.hat[8] = 1; }
  } else {
    // 4/4 musical groove pattern (never random noise!)
    g.kick[0] = 2;
    const kickPool = [6, 7, 8, 10, 11, 14];
    const kCount = 1 + Math.floor(rng() * 3);
    for (let i = 0; i < kCount; i++) {
      const idx = kickPool[Math.floor(rng() * kickPool.length)];
      g.kick[idx] = rng() > 0.3 ? 2 : 1;
    }
    // Backbeat snare on 2 & 4 (or half-time on 3)
    if (rng() > 0.22) {
      g.snare[4] = 2;
      g.snare[12] = 2;
      if (rng() > 0.45) g.snare[rng() > 0.5 ? 7 : 15] = 1; // tasteful ghost note
    } else {
      g.snare[8] = 2;
      if (rng() > 0.4) g.snare[14] = 1;
    }
    // Steady hats/shaker with natural accents
    const useHat = rng() > 0.3;
    const row = useHat ? g.hat : g.shaker;
    for (let s = 0; s < 16; s += 2) {
      row[s] = s % 4 === 0 ? 2 : 1;
    }
    if (rng() > 0.5) row[15] = 1;
    if (useHat && rng() > 0.45) {
      g.shaker[4] = 1;
      g.shaker[12] = 1;
    }
  }
  state.grid = g;
  state.customDrums = true;
  if (!state.mixer.drums.on) state.mixer.drums.on = true;
}

// --- Favorites (localStorage) & Shareable Track Links ---
const FAV_STORAGE_KEY = "ff_soundgen_favs_v1";

function serializeStateObj() {
  const obj = {
    p: state.presetId, b: state.bpm, k: state.key, g: state.groove,
    n: state.bars, m: state.mode, s: state.seed, f: state.feel,
    e: state.energy, dk: state.drumKit, vo: state.voiceover ? 1 : 0,
    bf: state.bar4Fill ? 1 : 0, gs: state.guitarStyle, at: state.ambienceType,
    mx: Object.fromEntries(Object.entries(state.mixer).map(([k, v]) => [k, [v.on ? 1 : 0, v.vol]]))
  };
  if (state.customDrums && state.grid) {
    obj.cd = 1;
    obj.gr = state.grid;
  }
  return obj;
}

function applySerializedState(obj) {
  if (!obj || typeof obj !== "object") return false;
  if (obj.p && PRESETS.some((x) => x.id === obj.p)) state.presetId = obj.p;
  if (typeof obj.b === "number") state.bpm = Math.max(70, Math.min(140, Math.round(obj.b)));
  if (obj.k && KEYS[obj.k]) state.key = obj.k;
  if (obj.g && GROOVES[obj.g]) state.groove = obj.g;
  if (obj.n === 4 || obj.n === 8 || obj.n === 16) state.bars = obj.n;
  if (obj.m === "loop" || obj.m === "oneshot") {
    state.mode = obj.m;
    state.loopPreview = state.mode === "loop";
  }
  if (typeof obj.s === "number") state.seed = Math.max(1, Math.min(999, Math.round(obj.s)));
  if (obj.f === "straight" || obj.f === "swung") state.feel = obj.f;
  if (obj.e === "sparse" || obj.e === "balanced" || obj.e === "full") state.energy = obj.e;
  if (["auto", "acoustic", "brush", "boombap", "trap808"].includes(obj.dk)) state.drumKit = obj.dk;
  state.voiceover = !!obj.vo;
  state.bar4Fill = !!obj.bf;
  if (obj.gs) state.guitarStyle = obj.gs;
  if (obj.at === "river" || obj.at === "campfire") state.ambienceType = obj.at;
  if (obj.mx && typeof obj.mx === "object") {
    for (const m of MIXER_META) {
      const entry = obj.mx[m.id];
      if (Array.isArray(entry)) {
        state.mixer[m.id] = { on: !!entry[0], vol: Math.max(0, Math.min(100, Number(entry[1]) || 0)) };
      } else if (!state.mixer[m.id]) {
        state.mixer[m.id] = { on: false, vol: 50 };
      }
    }
  }
  if (obj.cd && obj.gr) {
    state.customDrums = true;
    state.grid = obj.gr;
  } else {
    resetCustomGrid();
  }
  return true;
}

function encodeShareHash() {
  const json = JSON.stringify(serializeStateObj());
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return "#t=" + b64;
}

function restoreFromHash(hashStr = window.location.hash) {
  if (!hashStr || !hashStr.startsWith("#t=")) return false;
  try {
    let b64 = hashStr.slice(3).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const json = decodeURIComponent(escape(atob(b64)));
    return applySerializedState(JSON.parse(json));
  } catch (err) {
    console.warn("Could not parse track link:", err);
    return false;
  }
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveFavoritesList(list) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {}
}

function saveCurrentFavorite() {
  const list = loadFavorites();
  const gLabel = grooveDef(state.groove).label;
  const kLabel = KEYS[state.key]?.label.replace(" Major", "").replace(" Minor", "m") || state.key;
  const label = `${gLabel} · ${state.bpm} BPM · ${kLabel}`;
  const entry = { id: String(Date.now()), label, data: serializeStateObj() };
  list.unshift(entry);
  saveFavoritesList(list);
  renderFavorites();
  setStatus(`Saved favorite: ${label}`, false);
}

function renderFavorites() {
  const bar = document.getElementById("favBar");
  const listEl = document.getElementById("favList");
  if (!bar || !listEl) return;
  const favs = loadFavorites();
  bar.hidden = favs.length === 0;
  listEl.innerHTML = favs
    .map(
      (f) => `
        <span class="fav-chip">
          <button type="button" class="fav-load" data-fav-load="${f.id}">${f.label}</button>
          <button type="button" class="fav-del" data-fav-del="${f.id}" aria-label="Delete ${f.label}" title="Remove">×</button>
        </span>
      `
    )
    .join("");
}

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
    state.feel = grooveDef(state.groove).feel;
    if (state.groove === "bossa_latin" && !state.mixer.nylon.on) {
      state.mixer.nylon = { on: true, vol: 80 };
      state.mixer.guitar.on = false;
    }
    resetCustomGrid();
    markDirty(true);
  });

  document.getElementById("drumKitSelect").addEventListener("change", (e) => {
    state.drumKit = e.target.value;
    markDirty(true);
  });

  document.getElementById("voiceoverToggle").addEventListener("change", (e) => {
    state.voiceover = e.target.checked;
    markDirty(true);
  });

  document.getElementById("bar4FillToggle").addEventListener("change", (e) => {
    state.bar4Fill = e.target.checked;
    markDirty(true);
  });

  document.getElementById("randomizeGridBtn").addEventListener("click", () => {
    randomizeBeatGrid();
    markDirty(true);
  });

  document.getElementById("saveFavBtn").addEventListener("click", () => {
    saveCurrentFavorite();
  });

  document.getElementById("copyLinkBtn").addEventListener("click", async () => {
    const hash = encodeShareHash();
    try { history.replaceState(null, "", hash); } catch {}
    const fullUrl = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      setStatus("Shareable track link copied to clipboard!", false);
    } catch {
      setStatus("Track link updated in address bar — copy URL to share!", false);
    }
  });

  document.getElementById("favList").addEventListener("click", (e) => {
    const loadBtn = e.target.closest("[data-fav-load]");
    if (loadBtn) {
      const fav = loadFavorites().find((x) => x.id === loadBtn.dataset.favLoad);
      if (fav && applySerializedState(fav.data)) {
        markDirty(true);
        setStatus(`Loaded favorite: ${fav.label}`, false);
      }
      return;
    }
    const delBtn = e.target.closest("[data-fav-del]");
    if (delBtn) {
      const next = loadFavorites().filter((x) => x.id !== delBtn.dataset.favDel);
      saveFavoritesList(next);
      renderFavorites();
    }
  });

  document.getElementById("feelGroup").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    state.feel = btn.dataset.feel;
    markDirty(true);
  });

  document.getElementById("energyGroup").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    state.energy = btn.dataset.energy;
    if (!state.customDrums) state.grid = gridFromGroove(state.groove, state.energy);
    markDirty(true);
  });

  document.getElementById("beatGrid").addEventListener("click", (e) => {
    const cell = e.target.closest(".bg-cell");
    if (!cell) return;
    const row = cell.dataset.row;
    const step = Number(cell.dataset.step);
    if (!state.grid) state.grid = gridFromGroove(state.groove, state.energy);
    const cur = Number(state.grid[row][step]) || 0;
    state.grid[row][step] = cur === 0 ? 2 : cur === 2 ? 1 : 0; // Off -> Normal -> Ghost -> Off
    state.customDrums = true;
    if (!state.mixer.drums.on) state.mixer.drums.on = true;
    markDirty(true);
  });

  document.getElementById("resetGridBtn").addEventListener("click", () => {
    resetCustomGrid();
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
      const trackSlug = state.groove === preset.groove ? preset.slug : state.groove.replaceAll("_", "-");
      const filename = `flippin-fin-${trackSlug}-${state.bpm}bpm-${keySlug}-${modeSlug}.wav`;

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

  restoreFromHash();
  syncUI();
  drawWaveform(null, 0);
}

// Expose read-only verification helper
window.__SG_TEST__ = {
  setGroove: (grooveId, opts = {}) => {
    state.groove = grooveId;
    state.feel = opts.feel || grooveDef(grooveId).feel;
    if (opts.energy) state.energy = opts.energy;
    if (opts.bpm) state.bpm = opts.bpm;
    if (opts.bars) state.bars = opts.bars;
    if (opts.mode) state.mode = opts.mode;
    resetCustomGrid();
    markDirty(false);
  },
  toggleCell: (row, step) => {
    const cur = Number(state.grid[row][step]) || 0;
    state.grid[row][step] = cur === 0 ? 2 : cur === 2 ? 1 : 0;
    state.customDrums = true;
    markDirty(false);
  },
  setOptions: (opts = {}) => {
    if (opts.drumKit !== undefined) state.drumKit = opts.drumKit;
    if (opts.voiceover !== undefined) state.voiceover = !!opts.voiceover;
    if (opts.bar4Fill !== undefined) state.bar4Fill = !!opts.bar4Fill;
    markDirty(false);
  },
  randomize: () => { randomizeBeatGrid(); markDirty(false); },
  encodeHash: () => encodeShareHash(),
  restoreHash: (h) => { const ok = restoreFromHash(h); markDirty(false); return ok; },
  saveFav: () => saveCurrentFavorite(),
  getFavs: () => loadFavorites(),
  getEvents: () => buildEvents(state),
  getState: () => ({ groove: state.groove, feel: state.feel, energy: state.energy, customDrums: state.customDrums, beats: beatsPerBar(state.groove), grid: state.grid, bpm: state.bpm, bars: state.bars }),
  grooveCount: () => Object.keys(GROOVES).length,
  presetCount: () => PRESETS.length,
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
      groove: state.groove,
      feel: state.feel,
      energy: state.energy,
      customDrums: state.customDrums,
      beatsPerBar: beatsPerBar(state.groove),
      expectedLoopSec: state.bars * beatsPerBar(state.groove) * 60 / state.bpm,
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
