/**
 * ============================================================================
 * 0. 핵심 설정 (CONFIG)
 * ============================================================================
 */
const CONFIG = {
  DEFAULT_SEED: "20260514",
  TRACE_SIZE: 2048,
  AGENT_COUNT: 640,
  FENYE_SECTOR_FORCE: 0.42,
  ZIWEI_WALL_RATIO: 0.235,
  PUPIL_IRIS_OUTER_RATIO: 0.215,
  PUPIL_CORE_RATIO: 0.092,
  PUPIL_GAZE_MAX_RATIO: 0.018,
  ZIWEI_SWIRL_FORCE: 1.15,
  EROSION_DECAY_INTERVAL: 5,
  EROSION_DECAY_ALPHA: 0.0035
};

/**
 * ============================================================================
 * 1. 동양 천문학·역법 상수 (천간·지지·12차·12분야·자미원·28수·칠정)
 *    - p5.js 전역 상수(TWO_PI, HALF_PI) 충돌 방지를 위해 TAU_2PI, QUARTER_PI_2 사용
 * ============================================================================
 */
const TAU_2PI = Math.PI * 2;
const QUARTER_PI_2 = Math.PI / 2;
const TOTAL_GODO = 365.25;

const STEMS = [
  { name: "갑", el: "목", yinyang: 1 },
  { name: "을", el: "목", yinyang: 0 },
  { name: "병", el: "화", yinyang: 1 },
  { name: "정", el: "화", yinyang: 0 },
  { name: "무", el: "토", yinyang: 1 },
  { name: "기", el: "토", yinyang: 0 },
  { name: "경", el: "금", yinyang: 1 },
  { name: "신", el: "금", yinyang: 0 },
  { name: "임", el: "수", yinyang: 1 },
  { name: "계", el: "수", yinyang: 0 }
];

const BRANCHES = [
  { name: "자", hanja: "子", cha: "현효", bunya: "제", mansions: ["여", "허", "위"] },
  { name: "축", hanja: "丑", cha: "성기", bunya: "오월", mansions: ["두", "우"] },
  { name: "인", hanja: "寅", cha: "석목", bunya: "연", mansions: ["미", "기"] },
  { name: "묘", hanja: "卯", cha: "대화", bunya: "송", mansions: ["저", "방", "심"] },
  { name: "진", hanja: "辰", cha: "수성", bunya: "정", mansions: ["각", "항"] },
  { name: "사", hanja: "巳", cha: "순미", bunya: "초", mansions: ["익", "진"] },
  { name: "오", hanja: "午", cha: "순화", bunya: "주", mansions: ["류", "성", "장"] },
  { name: "미", hanja: "未", cha: "순수", bunya: "진", mansions: ["정", "귀"] },
  { name: "신", hanja: "申", cha: "실침", bunya: "진", mansions: ["자", "삼"] },
  { name: "유", hanja: "酉", cha: "대량", bunya: "조", mansions: ["위", "묘", "필"] },
  { name: "술", hanja: "戌", cha: "강루", bunya: "노", mansions: ["규", "루"] },
  { name: "해", hanja: "亥", cha: "추자", bunya: "위", mansions: ["실", "벽"] }
];

(function precomputeBranchSectors() {
  const span = TAU_2PI / 12;
  BRANCHES.forEach((b, idx) => {
    b.startRad = idx * span - QUARTER_PI_2;
    b.spanRad = span;
    b.endRad = b.startRad + span;
    b.midRad = b.startRad + span * 0.5;
  });
})();

const ZIWEI_BUREAUS = {
  수: { name: "수2국", num: 2 },
  목: { name: "목3국", num: 3 },
  금: { name: "금4국", num: 4 },
  토: { name: "토5국", num: 5 },
  화: { name: "화6국", num: 6 }
};

const MANSIONS_28 = [
  // 동방 청룡 (75도)
  { name: "각", dir: "동·청룡", deg: 12.0, stars: 2 },
  { name: "항", dir: "동·청룡", deg: 9.0, stars: 4 },
  { name: "저", dir: "동·청룡", deg: 15.0, stars: 4 },
  { name: "방", dir: "동·청룡", deg: 5.0, stars: 4 },
  { name: "심", dir: "동·청룡", deg: 5.0, stars: 3 },
  { name: "미", dir: "동·청룡", deg: 18.0, stars: 9 },
  { name: "기", dir: "동·청룡", deg: 11.0, stars: 4 },
  // 북방 현무 (98.25도)
  { name: "두", dir: "북·현무", deg: 26.25, stars: 6 },
  { name: "우", dir: "북·현무", deg: 8.0, stars: 6 },
  { name: "여", dir: "북·현무", deg: 12.0, stars: 4 },
  { name: "허", dir: "북·현무", deg: 10.0, stars: 2 },
  { name: "위", dir: "북·현무", deg: 17.0, stars: 3 },
  { name: "실", dir: "북·현무", deg: 16.0, stars: 2 },
  { name: "벽", dir: "북·현무", deg: 9.0, stars: 2 },
  // 서방 백호 (80도)
  { name: "규", dir: "서·백호", deg: 16.0, stars: 16 },
  { name: "루", dir: "서·백호", deg: 12.0, stars: 3 },
  { name: "위", dir: "서·백호", deg: 14.0, stars: 3 },
  { name: "묘", dir: "서·백호", deg: 11.0, stars: 7 },
  { name: "필", dir: "서·백호", deg: 16.0, stars: 8 },
  { name: "자", dir: "서·백호", deg: 2.0, stars: 3 },
  { name: "삼", dir: "서·백호", deg: 9.0, stars: 7 },
  // 남방 주작 (112도)
  { name: "정", dir: "남·주작", deg: 33.0, stars: 8 },
  { name: "귀", dir: "남·주작", deg: 4.0, stars: 4 },
  { name: "류", dir: "남·주작", deg: 15.0, stars: 8 },
  { name: "성", dir: "남·주작", deg: 7.0, stars: 7 },
  { name: "장", dir: "남·주작", deg: 18.0, stars: 6 },
  { name: "익", dir: "남·주작", deg: 18.0, stars: 22 },
  { name: "진", dir: "남·주작", deg: 17.0, stars: 4 }
];

(function precomputeMansionArcs() {
  let accDeg = 0;
  MANSIONS_28.forEach((m) => {
    m.startRad = (accDeg / TOTAL_GODO) * TAU_2PI - QUARTER_PI_2;
    m.spanRad = (m.deg / TOTAL_GODO) * TAU_2PI;
    accDeg += m.deg;
  });
})();

const SEVEN_LUMINARIES = [
  { dayName: "일요일", star: "태양", hanja: "太陽", p: 4, q: 12, el: "양", yinyang: 1, tempo: 1.12 },
  { dayName: "월요일", star: "태음", hanja: "太陰", p: 4, q: 11, el: "음", yinyang: 0, tempo: 0.85 },
  { dayName: "화요일", star: "형혹성", hanja: "熒惑", p: 14, q: 12, el: "화", yinyang: 1, tempo: 1.15 },
  { dayName: "수요일", star: "진성(수)", hanja: "辰星", p: 7, q: 9, el: "수", yinyang: 0, tempo: 0.90 },
  { dayName: "목요일", star: "세성", hanja: "歲星", p: 13, q: 9, el: "목", yinyang: 1, tempo: 1.00 },
  { dayName: "금요일", star: "태백성", hanja: "太白", p: 4, q: 5, el: "금", yinyang: 0, tempo: 1.06 },
  { dayName: "토요일", star: "진성(토)", hanja: "鎭星", p: 18, q: 9, el: "토", yinyang: 1, tempo: 0.82 }
];

(function precomputeLuminaryPolygons() {
  SEVEN_LUMINARIES.forEach((l) => {
    l.n = l.p + l.q;
    l.k = Math.max(2, Math.min(Math.floor(l.n * 0.34), Math.min(l.p, l.q)));
  });
})();

/**
 * ============================================================================
 * 2. 정밀 역법 계산기 (태양 황경 · 입춘/절입일 · 독립 28수 일진 · PRNG · 2D 노이즈)
 * ============================================================================
 */
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isValidDate8(str) {
  if (!/^\d{8}$/.test(str)) return false;
  const y = parseInt(str.slice(0, 4), 10);
  const m = parseInt(str.slice(4, 6), 10);
  const d = parseInt(str.slice(6, 8), 10);
  if (y < 1000 || y > 2999 || m < 1 || m > 12) return false;
  const maxD = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return d >= 1 && d <= maxD;
}

function getSolarLongitudeDeg(y, m, d) {
  const utcMs = Date.UTC(y, m - 1, d, 3, 0, 0);
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  const n = (utcMs - j2000Ms) / 86400000;
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * (Math.PI / 180);
  let lambda = L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);
  lambda = ((lambda % 360) + 360) % 360;
  return lambda;
}

function getAstroData(seedStr) {
  const y = parseInt(seedStr.slice(0, 4), 10);
  const m = parseInt(seedStr.slice(4, 6), 10);
  const d = parseInt(seedStr.slice(6, 8), 10);

  const solarLon = getSolarLongitudeDeg(y, m, d);

  const isBeforeIpchun = m === 1 || (m === 2 && solarLon < 315 && solarLon > 200);
  const adjYear = isBeforeIpchun ? y - 1 : y;
  const yearIdx = (((adjYear - 4) % 60) + 60) % 60;
  const yearStem = yearIdx % 10;
  const yearBranch = yearIdx % 12;

  const shiftedLon = (solarLon - 315 + 360) % 360;
  const monthOffset = Math.floor(shiftedLon / 30);
  const monthBranch = (2 + monthOffset) % 12;
  const monthStem = ((yearStem % 5) * 2 + 2 + monthOffset) % 10;

  const baseUtc = Date.UTC(2000, 0, 1);
  const targetUtc = Date.UTC(y, m - 1, d);
  const daysDiff = Math.round((targetUtc - baseUtc) / 86400000);
  const dayIdx = (((54 + daysDiff) % 60) + 60) % 60;
  const dayStem = dayIdx % 10;
  const dayBranch = dayIdx % 12;

  const weekday = new Date(targetUtc).getUTCDay();
  const mansionIdx = (((daysDiff + 2) % 28) + 28) % 28;

  return {
    year: { stem: yearStem, branch: yearBranch },
    month: { stem: monthStem, branch: monthBranch },
    day: { stem: dayStem, branch: dayBranch },
    weekday,
    mansionIdx,
    solarLon
  };
}

function createNoise2D(prng) {
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  const grads = [
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [1, 0], [-1, 0], [0, 1], [0, -1]
  ];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);

  return function noise2D(x, y) {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);

    const aa = perm[perm[xi] + yi] & 7;
    const ab = perm[perm[xi] + yi + 1] & 7;
    const ba = perm[perm[xi + 1] + yi] & 7;
    const bb = perm[perm[xi + 1] + yi + 1] & 7;

    const x1 = lerp(
      grads[aa][0] * xf + grads[aa][1] * yf,
      grads[ba][0] * (xf - 1) + grads[ba][1] * yf,
      u
    );
    const x2 = lerp(
      grads[ab][0] * xf + grads[ab][1] * (yf - 1),
      grads[bb][0] * (xf - 1) + grads[bb][1] * (yf - 1),
      u
    );
    return lerp(x1, x2, v);
  };
}

/**
 * ============================================================================
 * 3. 자미성·분야설 역장 & 플로우 에이전트 시스템 빌더
 * ============================================================================
 */
let traceGfx = null;
let system = null;

function normalizeAngleDiff(a, b) {
  let d = (a - b) % TAU_2PI;
  if (d > Math.PI) d -= TAU_2PI;
  if (d < -Math.PI) d += TAU_2PI;
  return d;
}

function getFenyeInfluence(angle, fenyeSectors) {
  let maxWeight = 0;
  let dominantPolarity = 1;
  let dominantSector = null;
  for (let i = 0; i < fenyeSectors.length; i++) {
    const sec = fenyeSectors[i];
    const diff = Math.abs(normalizeAngleDiff(angle, sec.midRad));
    const halfSpan = sec.spanRad * 0.5;
    if (diff <= halfSpan * 1.25) {
      const falloff = Math.max(0, 1 - diff / (halfSpan * 1.25));
      const w = sec.weight * (0.35 + 0.65 * falloff);
      if (w > maxWeight) {
        maxWeight = w;
        dominantPolarity = sec.polarity;
        dominantSector = sec;
      }
    }
  }
  return { weight: maxWeight, polarity: dominantPolarity, sector: dominantSector };
}

function computeZiweiData(astro, yStem, dStem, luminary, resonance, prng) {
  const bureau = ZIWEI_BUREAUS[dStem.el] || ZIWEI_BUREAUS["토"];
  const palaceBranch = (astro.year.branch + astro.month.branch + astro.day.branch) % 12;
  const gateAngle = BRANCHES[palaceBranch].midRad;

  // 자미원 좌번(8성)·우번(7성) — 에이전트 스폰 링으로 활용
  const wallStars = [];
  const gateGap = 0.42;
  const leftSpan = Math.PI - gateGap * 0.85;
  const rightSpan = Math.PI - gateGap * 0.85;

  for (let i = 0; i < 8; i++) {
    const frac = (i + 0.5) / 8;
    const baseAngle = gateAngle + gateGap * 0.55 + frac * leftSpan;
    const rJitter = (prng() - 0.5) * 0.026;
    wallStars.push({
      side: "left",
      baseAngle,
      rNorm: CONFIG.ZIWEI_WALL_RATIO + rJitter,
      mag: 1.45 + prng() * 1.15,
      phase: prng() * TAU_2PI
    });
  }

  for (let i = 0; i < 7; i++) {
    const frac = (i + 0.5) / 7;
    const baseAngle = gateAngle - gateGap * 0.55 - frac * rightSpan;
    const rJitter = (prng() - 0.5) * 0.026;
    wallStars.push({
      side: "right",
      baseAngle,
      rNorm: CONFIG.ZIWEI_WALL_RATIO + rJitter,
      mag: 1.45 + prng() * 1.15,
      phase: prng() * TAU_2PI
    });
  }

  return {
    bureau,
    palaceBranch,
    gateAngle,
    wallStars
  };
}

function spawnFlowAgent(prng, R, anchorX = null, anchorY = null, forcedPolarity = null, yangRatio = 0.55) {
  let x, y;
  const minCoreR = R * CONFIG.PUPIL_CORE_RATIO * 1.15;
  if (anchorX !== null && anchorY !== null) {
    const spread = R * (0.015 + prng() * 0.055);
    const a = prng() * TAU_2PI;
    x = anchorX + Math.cos(a) * spread;
    y = anchorY + Math.sin(a) * spread;
    const d = Math.hypot(x, y);
    if (d < minCoreR) {
      const pushA = d > 0.001 ? Math.atan2(y, x) : a;
      x = Math.cos(pushA) * minCoreR;
      y = Math.sin(pushA) * minCoreR;
    }
  } else {
    const a = prng() * TAU_2PI;
    const tNorm = (prng() + prng() + prng()) / 3;
    const rNorm = CONFIG.PUPIL_CORE_RATIO * 1.15 + tNorm * (0.65 - CONFIG.PUPIL_CORE_RATIO * 1.15);
    x = Math.cos(a) * rNorm * R;
    y = Math.sin(a) * rNorm * R;
  }
  const polarity = forcedPolarity !== null ? forcedPolarity : (prng() < yangRatio ? 1 : 0);
  return {
    x,
    y,
    polarity,
    life: 0,
    maxLife: 110 + Math.floor(prng() * 210),
    speed: 0.7 + prng() * 0.95,
    weight: polarity === 1 ? (0.35 + prng() * 0.8) : (0.75 + prng() * 1.45),
    alpha: polarity === 1 ? (0.08 + prng() * 0.16) : (0.14 + prng() * 0.28)
  };
}

function buildKineticSystem(seedStr) {
  const numericSeed = parseInt(seedStr, 10) || 20260514;
  const prng = mulberry32(numericSeed);
  const noise2D = createNoise2D(mulberry32(numericSeed ^ 0x9e3779b9));
  const astro = getAstroData(seedStr);

  const yStem = STEMS[astro.year.stem];
  const yBranch = BRANCHES[astro.year.branch];
  const mStem = STEMS[astro.month.stem];
  const mBranch = BRANCHES[astro.month.branch];
  const dStem = STEMS[astro.day.stem];
  const dBranch = BRANCHES[astro.day.branch];
  const luminary = SEVEN_LUMINARIES[astro.weekday];
  const mansion = MANSIONS_28[astro.mansionIdx];

  let resonance = 0;
  [yStem, mStem, dStem].forEach((st) => {
    if (st.el === luminary.el || st.yinyang === luminary.yinyang) {
      resonance++;
    }
  });

  const elTurbulence = { 목: 2.3, 화: 3.2, 토: 1.7, 금: 2.8, 수: 2.0 };
  const flowFreq = (elTurbulence[yStem.el] + elTurbulence[dStem.el]) * 0.5;
  const swirlDir = luminary.yinyang ? 1 : -1;

  const yangCount = yStem.yinyang + mStem.yinyang + dStem.yinyang + luminary.yinyang;
  const yangRatio = 0.44 + (yangCount / 4) * 0.20;

  const solarRad = (astro.solarLon / 360) * TAU_2PI - QUARTER_PI_2;
  const baseOmega = 0.26 * luminary.tempo;
  const orbits = [
    {
      label: "년주",
      rxNorm: 0.78,
      ryNorm: 0.56 + (astro.year.stem % 3) * 0.06,
      tilt: (astro.year.branch / 12) * TAU_2PI,
      tiltSpeed: 0.031 * swirlDir,
      phase: (astro.year.branch / 12) * TAU_2PI - QUARTER_PI_2,
      speed: baseOmega * (1 + (astro.year.stem % 3) * 0.37) * (12 / 11.862),
      breathFreq: 0.17,
      yy: yStem.yinyang,
      width: 1.15,
      prev: null
    },
    {
      label: "월주",
      rxNorm: 0.60,
      ryNorm: 0.38 + (astro.month.branch % 4) * 0.045,
      tilt: solarRad,
      tiltSpeed: -0.047 * swirlDir,
      phase: solarRad,
      speed: -baseOmega * (1.618 + (astro.month.branch % 4) * 0.41),
      breathFreq: 0.23,
      yy: mStem.yinyang,
      width: 0.95,
      prev: null
    },
    {
      label: "일주",
      rxNorm: 0.42,
      ryNorm: 0.26 + (astro.day.stem % 5) * 0.032,
      tilt: mansion.startRad,
      tiltSpeed: 0.063 * swirlDir,
      phase: (astro.day.branch / 12) * TAU_2PI - QUARTER_PI_2,
      speed: baseOmega * (2.236 + (astro.day.stem % 5) * 0.33) * (28 / 27.321),
      breathFreq: 0.31,
      yy: dStem.yinyang,
      width: 0.85,
      prev: null
    },
    {
      label: "칠요",
      rxNorm: 0.24 + resonance * 0.04,
      ryNorm: 0.16 + resonance * 0.025,
      tilt: (astro.weekday / 7) * TAU_2PI,
      tiltSpeed: -0.089 * swirlDir,
      phase: (astro.weekday / 7) * TAU_2PI,
      speed: baseOmega * (luminary.yinyang ? 1.414 : -1.732) * 1.35,
      breathFreq: 0.41,
      yy: luminary.yinyang,
      width: 0.75,
      prev: null
    }
  ];

  const R_TRACE = CONFIG.TRACE_SIZE * 0.44;
  const flowAgents = [];
  for (let i = 0; i < CONFIG.AGENT_COUNT; i++) {
    flowAgents.push(spawnFlowAgent(prng, R_TRACE, null, null, null, yangRatio));
  }

  const ziwei = computeZiweiData(astro, yStem, dStem, luminary, resonance, prng);
  const fenyeSectors = [
    {
      role: "년주",
      branchIdx: astro.year.branch,
      branch: yBranch,
      startRad: yBranch.startRad,
      endRad: yBranch.endRad,
      midRad: yBranch.midRad,
      spanRad: yBranch.spanRad,
      weight: 1.0,
      polarity: yStem.yinyang
    },
    {
      role: "월주",
      branchIdx: astro.month.branch,
      branch: mBranch,
      startRad: mBranch.startRad,
      endRad: mBranch.endRad,
      midRad: mBranch.midRad,
      spanRad: mBranch.spanRad,
      weight: 0.68,
      polarity: mStem.yinyang
    },
    {
      role: "일주",
      branchIdx: astro.day.branch,
      branch: dBranch,
      startRad: dBranch.startRad,
      endRad: dBranch.endRad,
      midRad: dBranch.midRad,
      spanRad: dBranch.spanRad,
      weight: 0.45,
      polarity: dStem.yinyang
    }
  ];

  const starCount = Math.max(3, Math.min(8, mansion.stars));
  const mansionNodes = [];
  for (let s = 0; s < starCount; s++) {
    const frac = starCount === 1 ? 0.5 : s / (starCount - 1);
    const angle = mansion.startRad + frac * Math.max(mansion.spanRad, 0.24);
    const rNorm = 0.58 + prng() * 0.28;
    mansionNodes.push({
      angle,
      rNorm,
      mag: 1.5 + prng() * 1.4
    });
  }

  return {
    seedStr,
    prng,
    noise2D,
    astro,
    yStem,
    yBranch,
    mStem,
    mBranch,
    dStem,
    dBranch,
    luminary,
    mansion,
    resonance,
    flowFreq,
    swirlDir,
    yangRatio,
    ziwei,
    fenyeSectors,
    flowAgents,
    mansionNodes,
    orbits,
    baryPrev: null,
    stepCounter: 0
  };
}

function getEllipsePoint(orb, t, R) {
  const a = orb.phase + t * orb.speed;
  const breath = 1 + 0.085 * Math.sin(t * orb.breathFreq + orb.phase);
  const lx = Math.cos(a) * orb.rxNorm * R * breath;
  const ly = Math.sin(a) * orb.ryNorm * R * breath;
  const tilt = orb.tilt + t * orb.tiltSpeed;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  return {
    x: lx * cosT - ly * sinT,
    y: lx * sinT + ly * cosT
  };
}

/**
 * ============================================================================
 * 4. 시뮬레이션 스텝 (p5.Graphics 오프스크린 버퍼 음양 침식 업데이트)
 * ============================================================================
 */
function stepSimulation(dt, t, sys) {
  if (!traceGfx) return;
  const traceCtx = traceGfx.drawingContext;
  const TSIZE = CONFIG.TRACE_SIZE;
  const cx = TSIZE / 2;
  const cy = TSIZE / 2;
  const R = TSIZE * 0.44;
  const sc = TSIZE / 920;
  const maxBound = TSIZE * 0.49;

  sys.stepCounter++;

  if (sys.stepCounter % CONFIG.EROSION_DECAY_INTERVAL === 0) {
    traceCtx.save();
    traceCtx.globalCompositeOperation = "destination-out";
    traceCtx.fillStyle = `rgba(0, 0, 0, ${CONFIG.EROSION_DECAY_ALPHA})`;
    traceCtx.fillRect(0, 0, TSIZE, TSIZE);
    traceCtx.restore();
  }

  traceCtx.save();
  traceCtx.translate(cx, cy);
  traceCtx.lineCap = "round";

  const orbPts = sys.orbits.map((orb, idx) => {
    const pt = getEllipsePoint(orb, t, R);
    if (orb.prev) {
      traceCtx.beginPath();
      traceCtx.moveTo(orb.prev.x, orb.prev.y);
      traceCtx.lineTo(pt.x, pt.y);
      if (orb.yy === 1) {
        traceCtx.globalCompositeOperation = "source-over";
        traceCtx.strokeStyle = idx === 0 ? "rgba(255, 255, 255, 0.65)" : "rgba(255, 255, 255, 0.42)";
        traceCtx.lineWidth = orb.width * sc;
      } else {
        traceCtx.globalCompositeOperation = "destination-out";
        traceCtx.strokeStyle = "rgba(0, 0, 0, 0.72)";
        traceCtx.lineWidth = orb.width * 2.1 * sc;
      }
      traceCtx.stroke();
    }
    orb.prev = pt;
    return pt;
  });

  const bx = orbPts[0].x * 0.45 + orbPts[1].x * 0.35 + orbPts[2].x * 0.20;
  const by = orbPts[0].y * 0.45 + orbPts[1].y * 0.35 + orbPts[2].y * 0.20;
  if (sys.baryPrev) {
    traceCtx.beginPath();
    traceCtx.moveTo(sys.baryPrev.x, sys.baryPrev.y);
    traceCtx.lineTo(bx, by);
    if (sys.luminary.yinyang === 1) {
      traceCtx.globalCompositeOperation = "source-over";
      traceCtx.strokeStyle = "rgba(255, 255, 255, 0.48)";
      traceCtx.lineWidth = (0.85 + sys.resonance * 0.24) * sc;
    } else {
      traceCtx.globalCompositeOperation = "destination-out";
      traceCtx.strokeStyle = "rgba(0, 0, 0, 0.65)";
      traceCtx.lineWidth = (1.5 + sys.resonance * 0.35) * sc;
    }
    traceCtx.stroke();
  }
  sys.baryPrev = { x: bx, y: by };

  const timeDrift = t * 0.06 * sys.luminary.tempo;
  const freq = sys.flowFreq / R;
  const stepMag = 4.0 * sc * Math.min(dt / 0.016, 1.8);
  const ziweiRot = t * 0.018 * sys.swirlDir;
  const ziweiInfluenceR = R * CONFIG.ZIWEI_WALL_RATIO * 1.55;
  const pupilEdgeR = R * CONFIG.PUPIL_CORE_RATIO * 1.12;
  const pupilHardR = R * CONFIG.PUPIL_CORE_RATIO * 0.92;

  for (let i = 0; i < sys.flowAgents.length; i++) {
    const ag = sys.flowAgents[i];
    const prevX = ag.x;
    const prevY = ag.y;

    const phaseShift = ag.polarity === 1 ? 0 : 1.7;
    const n1 = sys.noise2D(ag.x * freq + timeDrift + phaseShift, ag.y * freq - timeDrift * 0.7);
    const n2 = sys.noise2D(ag.x * freq * 2.1 - timeDrift * 0.4, ag.y * freq * 2.1 + timeDrift + phaseShift);
    const baseAngle = n1 * Math.PI * 2.2 + n2 * Math.PI * 0.8;

    let vx = Math.cos(baseAngle);
    let vy = Math.sin(baseAngle);

    for (let k = 0; k < orbPts.length; k++) {
      const dx = orbPts[k].x - ag.x;
      const dy = orbPts[k].y - ag.y;
      const d2 = dx * dx + dy * dy + R * R * 0.018;
      const d = Math.sqrt(d2);
      const influence = (R * 0.14) / d;
      const dir = (k % 2 === 0 ? 1 : -1) * sys.swirlDir;
      vx += ((-dy / d) * dir * 0.65 + (dx / d) * 0.25) * influence;
      vy += ((dx / d) * dir * 0.65 + (dy / d) * 0.25) * influence;
    }

    const rAg = Math.hypot(ag.x, ag.y) || 1;
    const thetaAg = Math.atan2(ag.y, ag.x);
    const ux = ag.x / rAg;
    const uy = ag.y / rAg;
    const tx = -uy;
    const ty = ux;

    const fenye = getFenyeInfluence(thetaAg, sys.fenyeSectors);
    if (fenye.weight > 0.01 && rAg > pupilEdgeR) {
      const fStrength = fenye.weight * CONFIG.FENYE_SECTOR_FORCE;
      const radialSign = fenye.polarity === 1 ? 1 : -0.65;
      const swirlSign = fenye.polarity === 1 ? sys.swirlDir : -sys.swirlDir;
      vx += (ux * radialSign * 0.78 + tx * swirlSign * 0.48) * fStrength;
      vy += (uy * radialSign * 0.78 + ty * swirlSign * 0.48) * fStrength;
    }

    if (rAg < ziweiInfluenceR) {
      const zFalloff = 1 - rAg / ziweiInfluenceR;
      const swirlMag = CONFIG.ZIWEI_SWIRL_FORCE * (0.35 + 0.65 * zFalloff) * sys.swirlDir;
      vx += tx * swirlMag;
      vy += ty * swirlMag;

      if (rAg < pupilEdgeR * 1.25) {
        const edgePush = Math.max(0, 1 - (rAg - pupilHardR) / Math.max(1, pupilEdgeR * 1.25 - pupilHardR));
        vx += ux * edgePush * 1.35 + tx * sys.swirlDir * edgePush * 0.6;
        vy += uy * edgePush * 1.35 + ty * sys.swirlDir * edgePush * 0.6;
      }
    }

    const norm = Math.hypot(vx, vy) || 1;
    ag.x += (vx / norm) * stepMag * ag.speed;
    ag.y += (vy / norm) * stepMag * ag.speed;
    ag.life++;

    let dist = Math.hypot(ag.x, ag.y);
    let enteredCore = false;
    if (dist < pupilHardR) {
      if (sys.prng() < 0.45) {
        enteredCore = true;
      } else {
        const pushA = dist > 0.001 ? Math.atan2(ag.y, ag.x) : thetaAg;
        ag.x = Math.cos(pushA) * pupilEdgeR;
        ag.y = Math.sin(pushA) * pupilEdgeR;
        dist = pupilEdgeR;
      }
    }

    const lifeRatio = ag.life / ag.maxLife;
    const env = Math.sin(lifeRatio * Math.PI);
    const a = ag.alpha * env;

    if (!enteredCore && a > 0.005) {
      traceCtx.beginPath();
      traceCtx.moveTo(prevX, prevY);
      traceCtx.lineTo(ag.x, ag.y);
      if (ag.polarity === 1) {
        traceCtx.globalCompositeOperation = "source-over";
        traceCtx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
      } else {
        traceCtx.globalCompositeOperation = "destination-out";
        traceCtx.strokeStyle = `rgba(0, 0, 0, ${a.toFixed(3)})`;
      }
      traceCtx.lineWidth = ag.weight * sc;
      traceCtx.stroke();
    }

    if (enteredCore || ag.life >= ag.maxLife || dist > maxBound) {
      let fresh;
      const roll = sys.prng();
      if (roll < 0.45) {
        const pick = Math.floor(sys.prng() * (orbPts.length + 1));
        const anchor = pick < orbPts.length ? orbPts[pick] : { x: bx, y: by };
        const basePol = pick < orbPts.length ? sys.orbits[pick].yy : sys.luminary.yinyang;
        const pol = sys.prng() < 0.7 ? basePol : 1 - basePol;
        fresh = spawnFlowAgent(sys.prng, R, anchor.x, anchor.y, pol, sys.yangRatio);
      } else if (roll < 0.75) {
        const ws = sys.ziwei.wallStars[Math.floor(sys.prng() * sys.ziwei.wallStars.length)];
        const wa = ws.baseAngle + ziweiRot;
        const wr = ws.rNorm * R;
        const pol = sys.prng() < 0.62 ? sys.luminary.yinyang : 1 - sys.luminary.yinyang;
        fresh = spawnFlowAgent(sys.prng, R, Math.cos(wa) * wr, Math.sin(wa) * wr, pol, sys.yangRatio);
      } else if (roll < 0.90) {
        const sec = sys.fenyeSectors[Math.floor(sys.prng() * sys.fenyeSectors.length)];
        const sa = sec.startRad + sys.prng() * sec.spanRad;
        const sr = R * (0.28 + sys.prng() * 0.54);
        const pol = sys.prng() < 0.65 ? sec.polarity : 1 - sec.polarity;
        fresh = spawnFlowAgent(sys.prng, R, Math.cos(sa) * sr, Math.sin(sa) * sr, pol, sys.yangRatio);
      } else {
        fresh = spawnFlowAgent(sys.prng, R, null, null, null, sys.yangRatio);
      }
      ag.x = fresh.x;
      ag.y = fresh.y;
      ag.polarity = fresh.polarity;
      ag.weight = fresh.weight;
      ag.alpha = fresh.alpha;
      ag.life = 0;
      ag.maxLife = fresh.maxLife;
    }
  }

  const maskR = R * CONFIG.PUPIL_CORE_RATIO * 0.95;
  const maskGrad = traceCtx.createRadialGradient(0, 0, maskR * 0.35, 0, 0, maskR);
  maskGrad.addColorStop(0, "rgba(0, 0, 0, 0.22)");
  maskGrad.addColorStop(0.75, "rgba(0, 0, 0, 0.14)");
  maskGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  traceCtx.globalCompositeOperation = "destination-out";
  traceCtx.fillStyle = maskGrad;
  traceCtx.beginPath();
  traceCtx.arc(0, 0, maskR, 0, TAU_2PI);
  traceCtx.fill();

  traceCtx.globalCompositeOperation = "source-over";
  traceCtx.restore();
}

/**
 * ============================================================================
 * 5. p5.js 메인 프레임 렌더러 (순수 흑백: 분야설·28수·칠정 다각형·자미성 북극성)
 * ============================================================================
 */
function drawFenyeGeometry(g, R, sc, sys) {
  const ctx = g.drawingContext;
  g.push();
  g.noFill();

  g.stroke(255, 255, 255, 41);
  g.strokeWeight(0.7 * sc);
  for (let i = 0; i < 12; i++) {
    const a = BRANCHES[i].startRad;
    g.line(Math.cos(a) * R * 0.96, Math.sin(a) * R * 0.96, Math.cos(a) * R, Math.sin(a) * R);
  }

  const radii = [0.99, 0.955, 0.92];
  const alphas = [92, 61, 46];
  sys.fenyeSectors.forEach((sec, idx) => {
    const arcR = R * radii[idx];
    g.stroke(255, 255, 255, alphas[idx]);
    g.strokeWeight((idx === 0 ? 1.1 : 0.75) * sc);
    if (sec.polarity === 0) ctx.setLineDash([3 * sc, 4 * sc]);
    g.arc(0, 0, arcR * 2, arcR * 2, sec.startRad + 0.015, sec.endRad - 0.015);
    ctx.setLineDash([]);

    g.stroke(255, 255, 255, alphas[idx] * 0.35);
    g.strokeWeight(0.55 * sc);
    ctx.setLineDash([2 * sc, 5 * sc]);
    g.line(
      Math.cos(sec.midRad) * R * CONFIG.ZIWEI_WALL_RATIO * 1.06,
      Math.sin(sec.midRad) * R * CONFIG.ZIWEI_WALL_RATIO * 1.06,
      Math.cos(sec.midRad) * arcR,
      Math.sin(sec.midRad) * arcR
    );
    ctx.setLineDash([]);
  });

  g.pop();
}

function drawZiweiPupil(g, R, sc, simTime, sys, orbPts, bary) {
  let minOrbDist = R;
  for (let i = 0; i < orbPts.length; i++) {
    const d = Math.hypot(orbPts[i].x, orbPts[i].y);
    if (d < minOrbDist) minOrbDist = d;
  }
  const proximityBoost = Math.max(0, 1 - minOrbDist / (R * 0.45)) * 0.08;
  const dilation = Math.max(
    0.86,
    Math.min(1.16, 1 + 0.065 * Math.sin(simTime * 0.55 * sys.luminary.tempo) + proximityBoost)
  );

  const pupilR = R * CONFIG.PUPIL_CORE_RATIO * dilation;
  const baryDist = Math.hypot(bary.x, bary.y) || 1;
  const maxGaze = R * CONFIG.PUPIL_GAZE_MAX_RATIO;
  const gazeMag = Math.min(maxGaze, baryDist * 0.045);
  const gx = (bary.x / baryDist) * gazeMag;
  const gy = (bary.y / baryDist) * gazeMag;

  const ctx = g.drawingContext;
  g.push();

  // 0) 칠정 이름 획수 {n/k} 기반 숨쉬는 회전 다각형 원형 포락선 + 암흑 완충 지대 + 점층 끝점 그라데이션
  const n = sys.luminary.n;
  const k = sys.luminary.k;
  const envCx = gx * 0.7;
  const envCy = gy * 0.7;
  const baseInnerR = pupilR * 1.03;
  const baseOuterR = baseInnerR / Math.max(0.48, Math.cos((Math.PI * k) / n));
  const baseRot = simTime * 0.14 * sys.luminary.tempo * (sys.luminary.yinyang ? 1 : -1);
  const breath = 1 + 0.075 * Math.sin(simTime * 0.85 * sys.luminary.tempo);
  const waveClock = simTime * 1.15 * sys.luminary.tempo * (sys.luminary.yinyang ? 1 : -1);

  const bufferGrad = ctx.createRadialGradient(envCx, envCy, baseInnerR * 0.8, envCx, envCy, baseOuterR * 1.38);
  bufferGrad.addColorStop(0, "rgba(0, 0, 0, 0.88)");
  bufferGrad.addColorStop(0.55, "rgba(0, 0, 0, 0.58)");
  bufferGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = bufferGrad;
  ctx.beginPath();
  ctx.arc(envCx, envCy, baseOuterR * 1.38, 0, TAU_2PI);
  ctx.fill();

  const layerGains = [1.0, 0.52, 0.26];
  for (let layer = 2; layer >= 0; layer--) {
    const rot = baseRot + layer * (TAU_2PI / (n * 3));
    const layerBreath = 1 + 0.075 * Math.sin(simTime * 0.85 * sys.luminary.tempo - layer * 0.45);
    const layerScale = 1 + layer * 0.045;
    const layerGain = layerGains[layer];

    for (let i = 0; i < n; i++) {
      const a1 = rot + (i / n) * TAU_2PI;
      const a2 = rot + (((i + k) % n) / n) * TAU_2PI;
      const r1 = baseOuterR * layerBreath * layerScale * (1 + 0.03 * Math.sin(a1 * 2 + simTime * 0.7));
      const r2 = baseOuterR * layerBreath * layerScale * (1 + 0.03 * Math.sin(a2 * 2 + simTime * 0.7));
      const x1 = envCx + Math.cos(a1) * r1;
      const y1 = envCy + Math.sin(a1) * r1;
      const x2 = envCx + Math.cos(a2) * r2;
      const y2 = envCy + Math.sin(a2) * r2;

      const wave = 0.5 + 0.5 * Math.sin((i / n) * TAU_2PI - waveClock + layer * 0.55);
      const aStart = (0.04 + 0.14 * wave) * layerGain;
      const aMid = (0.16 + 0.34 * wave) * layerGain;
      const aEnd = (0.32 + 0.66 * wave) * layerGain;

      if (layer === 0) {
        ctx.strokeStyle = "rgba(0, 0, 0, 0.65)";
        ctx.lineWidth = 2.6 * sc;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, `rgba(255, 255, 255, ${aStart.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(255, 255, 255, ${aMid.toFixed(3)})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${aEnd.toFixed(3)})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = (layer === 0 ? 0.7 + 0.65 * wave : 0.55 + 0.25 * wave) * sc;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (layer === 0) {
        if (wave > 0.65) {
          g.noStroke();
          g.fill(255, 255, 255, (wave - 0.65) * 0.55 * 255);
          g.circle(x2, y2, (2.4 + 1.6 * wave) * 2 * sc);
        }
        g.noStroke();
        g.fill(255, 255, 255, (0.35 + 0.65 * wave) * 255);
        g.circle(x2, y2, (0.85 + 1.15 * wave) * 2 * sc);
      }
    }
  }

  // 1) 부드러운 검은 외곽 헤일로
  const haloGrad = ctx.createRadialGradient(gx, gy, pupilR * 0.85, gx, gy, pupilR * 1.45);
  haloGrad.addColorStop(0, "rgba(0, 0, 0, 0.96)");
  haloGrad.addColorStop(0.55, "rgba(0, 0, 0, 0.52)");
  haloGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(gx, gy, pupilR * 1.45, 0, TAU_2PI);
  ctx.fill();

  // 2) 순수 흑요석 동공 원 + 호흡하는 백색 헤어라인 윤곽
  g.noStroke();
  g.fill(0);
  g.circle(gx, gy, pupilR * 2);

  g.noFill();
  g.stroke(255, 255, 255, (0.58 + 0.14 * (breath - 1) / 0.075) * 255);
  g.strokeWeight(0.9 * sc);
  g.circle(gx, gy, pupilR * 2);

  // 3) 단일 북극성 (자미성)
  const starHaloR = 11 * sc;
  const starHalo = ctx.createRadialGradient(gx, gy, 0, gx, gy, starHaloR);
  starHalo.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  starHalo.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
  starHalo.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = starHalo;
  ctx.beginPath();
  ctx.arc(gx, gy, starHaloR, 0, TAU_2PI);
  ctx.fill();

  const mainRay = (7.5 + 1.6 * Math.sin(simTime * 1.4 * sys.luminary.tempo)) * sc;
  const diagRay = mainRay * 0.42;

  g.stroke(255, 255, 255, 217);
  g.strokeWeight(0.75 * sc);
  g.line(gx - mainRay, gy, gx + mainRay, gy);
  g.line(gx, gy - mainRay, gx, gy + mainRay);

  const diagOff = diagRay * Math.SQRT1_2;
  g.stroke(255, 255, 255, 115);
  g.strokeWeight(0.55 * sc);
  g.line(gx - diagOff, gy - diagOff, gx + diagOff, gy + diagOff);
  g.line(gx - diagOff, gy + diagOff, gx + diagOff, gy - diagOff);

  g.noStroke();
  g.fill(255);
  g.circle(gx, gy, 2.2 * 2 * sc);

  g.pop();
}

function renderKineticFrame(g, w, h, simTime, sys) {
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);
  const R = minDim * 0.44;
  const sc = minDim / 920;
  const ctx = g.drawingContext;

  g.push();
  g.background(0);

  if (traceGfx) {
    g.image(traceGfx, cx - minDim / 2, cy - minDim / 2, minDim, minDim);
  }

  g.translate(cx, cy);

  // 분야설(12차·12분야) 외곽 눈금 및 자오 시선
  drawFenyeGeometry(g, R, sc, sys);

  // 해당 날짜의 28수 일진 별자리 조각
  const driftRot = simTime * 0.025 * sys.swirlDir;
  const mPts = sys.mansionNodes.map((nd) => {
    const a = nd.angle + driftRot;
    return {
      x: Math.cos(a) * nd.rNorm * R,
      y: Math.sin(a) * nd.rNorm * R,
      mag: nd.mag
    };
  });

  if (mPts.length >= 2) {
    g.noFill();
    g.stroke(255, 255, 255, 82);
    g.strokeWeight(0.85 * sc);
    if (sys.dStem.yinyang === 0) ctx.setLineDash([3 * sc, 4 * sc]);
    g.beginShape();
    mPts.forEach((p) => g.vertex(p.x, p.y));
    g.endShape();
    ctx.setLineDash([]);

    const segCount = mPts.length - 1;
    const pulsePos = ((simTime * 0.22) % 1) * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(pulsePos));
    const segT = pulsePos - segIdx;
    const px = mPts[segIdx].x + (mPts[segIdx + 1].x - mPts[segIdx].x) * segT;
    const py = mPts[segIdx].y + (mPts[segIdx + 1].y - mPts[segIdx].y) * segT;

    g.noStroke();
    g.fill(255);
    g.circle(px, py, 2.0 * 2 * sc);
  }

  g.noStroke();
  g.fill(255, 255, 255, 199);
  mPts.forEach((p) => g.circle(p.x, p.y, p.mag * 2 * sc));

  // 현재 이동 중인 4개 천체 선두 점
  const orbPts = sys.orbits.map((orb, idx) => {
    const st = getEllipsePoint(orb, simTime, R);
    const rNode = (2.8 - idx * 0.3) * sc;
    if (orb.yy === 1) {
      g.noStroke();
      g.fill(255);
      g.circle(st.x, st.y, rNode * 2);
    } else {
      g.fill(0);
      g.stroke(255, 255, 255, 217);
      g.strokeWeight(1.0 * sc);
      g.circle(st.x, st.y, rNode * 2);
    }
    return st;
  });

  const bary = {
    x: orbPts[0].x * 0.45 + orbPts[1].x * 0.35 + orbPts[2].x * 0.20,
    y: orbPts[0].y * 0.45 + orbPts[1].y * 0.35 + orbPts[2].y * 0.20
  };

  // 중앙 자미성 동공 + 칠정 숨쉬는 다각형 포락선
  drawZiweiPupil(g, R, sc, simTime, sys, orbPts, bary);

  g.pop();
}

/**
 * ============================================================================
 * 6. p5.js 라이프사이클 & UI 컨트롤 바인딩
 * ============================================================================
 */
const SPEEDS = [1.0, 2.2, 0.4];
let speedIndex = 0;
let isPlaying = true;
let simTime = 0;
let toastTimer = null;

let dateInput;
let playPauseBtn;
let speedBtn;
let randomBtn;
let clearBtn;
let exportBtn;
let infoBtn;
let infoOverlay;
let infoCloseBtn;
let statusMsg;

function showStatus(msg) {
  if (!statusMsg) return;
  statusMsg.textContent = msg;
  statusMsg.classList.add("visible");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    statusMsg.classList.remove("visible");
  }, 2000);
}

function clearTraceBuffer() {
  if (traceGfx) traceGfx.clear();
}

function applySeed(seedStr) {
  if (!isValidDate8(seedStr)) {
    showStatus("Enter a valid 8-digit date (YYYYMMDD)");
    return;
  }
  if (dateInput) dateInput.value = seedStr;
  clearTraceBuffer();
  simTime = 0;
  system = buildKineticSystem(seedStr);
}

function triggerRandomSeed() {
  const y = 1950 + Math.floor(Math.random() * 100);
  const m = 1 + Math.floor(Math.random() * 12);
  const maxD = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const d = 1 + Math.floor(Math.random() * maxD);
  const str = `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
  applySeed(str);
  showStatus(`RND SEED: ${str}`);
}

function exportHighResPNG() {
  if (!system) return;
  try {
    const expGfx = createGraphics(2048, 2048);
    expGfx.pixelDensity(1);
    renderKineticFrame(expGfx, 2048, 2048, simTime, system);
    saveCanvas(expGfx, `ziwei_bunya_${system.seedStr}`, "png");
    expGfx.remove();
    showStatus("2048×2048 PNG SAVED");
  } catch (err) {
    showStatus("EXPORT ERROR");
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  angleMode(RADIANS);

  traceGfx = createGraphics(CONFIG.TRACE_SIZE, CONFIG.TRACE_SIZE);
  traceGfx.pixelDensity(1);

  dateInput = document.getElementById("dateInput");
  playPauseBtn = document.getElementById("playPauseBtn");
  speedBtn = document.getElementById("speedBtn");
  randomBtn = document.getElementById("randomBtn");
  clearBtn = document.getElementById("clearBtn");
  exportBtn = document.getElementById("exportBtn");
  infoBtn = document.getElementById("infoBtn");
  infoOverlay = document.getElementById("infoOverlay");
  infoCloseBtn = document.getElementById("infoCloseBtn");
  statusMsg = document.getElementById("statusMsg");

  dateInput.addEventListener("input", () => {
    const clean = dateInput.value.replace(/\D/g, "").slice(0, 8);
    if (dateInput.value !== clean) dateInput.value = clean;
    if (clean.length === 8) applySeed(clean);
  });

  dateInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") applySeed(dateInput.value.trim());
  });

  playPauseBtn.addEventListener("click", () => {
    isPlaying = !isPlaying;
    playPauseBtn.textContent = isPlaying ? "PAUSE" : "PLAY";
  });

  speedBtn.addEventListener("click", () => {
    speedIndex = (speedIndex + 1) % SPEEDS.length;
    speedBtn.textContent = `${SPEEDS[speedIndex].toFixed(1)}x`;
  });

  randomBtn.addEventListener("click", triggerRandomSeed);

  clearBtn.addEventListener("click", () => {
    clearTraceBuffer();
    if (system) {
      system.orbits.forEach((o) => { o.prev = null; });
      system.baryPrev = null;
    }
    showStatus("CANVAS CLEARED");
  });

  exportBtn.addEventListener("click", exportHighResPNG);

  function setInfoOpen(open) {
    if (!infoOverlay) return;
    infoOverlay.classList.toggle("open", open);
    infoOverlay.setAttribute("aria-hidden", open ? "false" : "true");
  }

  if (infoBtn && infoOverlay) {
    infoBtn.addEventListener("click", () => {
      setInfoOpen(!infoOverlay.classList.contains("open"));
    });
  }
  if (infoCloseBtn) {
    infoCloseBtn.addEventListener("click", () => setInfoOpen(false));
  }
  if (infoOverlay) {
    infoOverlay.addEventListener("click", (e) => {
      if (e.target === infoOverlay) setInfoOpen(false);
    });
  }

  applySeed(dateInput.value || CONFIG.DEFAULT_SEED);
}

function draw() {
  const rawDt = Math.min((deltaTime || 16) / 1000, 0.05);
  if (isPlaying && system) {
    const dt = rawDt * SPEEDS[speedIndex];
    simTime += dt;
    stepSimulation(dt, simTime, system);
  }
  if (system) {
    renderKineticFrame(this, width, height, simTime, system);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function keyPressed() {
  if (keyCode === ESCAPE && infoOverlay && infoOverlay.classList.contains("open")) {
    infoOverlay.classList.remove("open");
    infoOverlay.setAttribute("aria-hidden", "true");
    return false;
  }
  if (document.activeElement === dateInput) return;
  if (key === "i" || key === "I") {
    if (infoOverlay) {
      const next = !infoOverlay.classList.contains("open");
      infoOverlay.classList.toggle("open", next);
      infoOverlay.setAttribute("aria-hidden", next ? "false" : "true");
    }
    return false;
  }
  if (key === "s" || key === "S") {
    exportHighResPNG();
    return false;
  }
  if (key === "r" || key === "R") {
    triggerRandomSeed();
    return false;
  }
  if (key === " ") {
    isPlaying = !isPlaying;
    if (playPauseBtn) playPauseBtn.textContent = isPlaying ? "PAUSE" : "PLAY";
    return false;
  }
}
