/* 이미지 에셋 연결표. 원본(art/)을 가볍게 바꾼 WebP를 불러와 씁니다. 그림을 바꾸거나 더할 때는 이 파일만 고치면 됩니다.
   DIALOGUE: k = 원본 1px의 화면 단위 크기, cx = 화면 가운데에 놓을 원본 x(px), bottom = 대사창에 닿을 원본 y(px)
   legs = 걸을 때 움직일 두 발의 원본 범위 [왼쪽, 위(무릎), 오른쪽, 아래]. away = 등을 보이는 그림
   FIELD:    h = 화면 단위 키, top = 원본에서 머리 끝 y, foot = 두 발 사이 접지점의 원본 [x, y] */
const ASSET_DIR = 'assets/';
const DIALOGUE = {
  주인공: { f: '00_hero_dialogue.webp', k: 0.385, cx: 506, bottom: 1307 },
  단발: { f: '20_bob_dialogue.webp', k: 0.345, cx: 470, bottom: 1530 },
  땋은: { f: '23_braid_dialogue.webp', k: 0.345, cx: 500, bottom: 1530 },
  곱슬: { f: '26_curl_dialogue.webp', k: 0.345, cx: 530, bottom: 1530 },
  에르미: { f: '01_comma_dialogue.webp', k: 0.28, cx: 545, bottom: 1424 },
  루미: { f: '02_lumi_dialogue.webp', k: 0.365, cx: 510, bottom: 1419 },
  '매쓰로드 교장': { f: '14_mathroad.webp', k: 0.56, cx: 385, bottom: 975 },
  모순: { f: '04_mosun_dialogue.webp', k: 0.36, cx: 500, bottom: 1310 },
  메르카: { f: '50_merca_dialogue.webp', k: 0.345, cx: 500, bottom: 1518 },
  브란: { f: '70_bran_dialogue.webp', k: 0.355, cx: 520, bottom: 1530 },
  토비: { f: '72_toby_dialogue.webp', k: 0.335, cx: 520, bottom: 1530 },
  리나: { f: '74_lina_dialogue.webp', k: 0.345, cx: 640, bottom: 1530 },
  볼칸: { f: '52_smith_dialogue.webp', k: 0.335, cx: 520, bottom: 1522 },
};
const FIELD = {
  heroFront: {
    f: '05_hero_front.webp',
    h: 66,
    top: 38,
    foot: [648, 1212],
    legs: [
      [470, 1000, 635, 1240],
      [635, 1000, 830, 1240],
    ],
  },
  heroBack: {
    f: '06_hero_back.webp',
    h: 66,
    top: 28,
    foot: [621, 1200],
    legs: [
      [455, 985, 598, 1240],
      [598, 985, 800, 1240],
    ],
    away: 1,
  },
  bobFront: {
    f: '21_bob_front.webp',
    h: 64,
    top: 6,
    foot: [186, 698],
    legs: [
      [95, 560, 183, 710],
      [183, 560, 285, 710],
    ],
  },
  bobBack: {
    f: '22_bob_back.webp',
    h: 64,
    top: 6,
    foot: [150, 495],
    legs: [
      [100, 432, 137, 503],
      [137, 432, 200, 503],
    ],
    away: 1,
  },
  braidFront: {
    f: '24_braid_front.webp',
    h: 63,
    top: 6,
    foot: [100, 350],
    legs: [
      [70, 292, 100, 363],
      [100, 292, 130, 363],
    ],
  },
  braidBack: {
    f: '25_braid_back.webp',
    h: 63,
    top: 6,
    foot: [78, 326],
    legs: [
      [40, 272, 76, 336],
      [76, 272, 115, 336],
    ],
    away: 1,
  },
  curlFront: {
    f: '27_curl_front.webp',
    h: 66,
    top: 6,
    foot: [100, 365],
    legs: [
      [50, 305, 91, 380],
      [91, 305, 150, 380],
    ],
  },
  curlBack: {
    f: '28_curl_back.webp',
    h: 66,
    top: 6,
    foot: [78, 339],
    legs: [
      [40, 288, 74, 349],
      [74, 288, 115, 349],
    ],
    away: 1,
  },
  radix: {
    f: '30_radix.webp',
    h: 42,
    top: 6,
    foot: [142, 283],
    legs: [
      [74, 266, 130, 298],
      [145, 260, 210, 298],
    ],
  },
  delta: {
    f: '31_delta.webp',
    h: 47,
    top: 6,
    foot: [166, 300],
    legs: [
      [119, 272, 165, 314],
      [165, 268, 215, 314],
    ],
  },
  sig: {
    f: '32_sig.webp',
    h: 36,
    top: 6,
    foot: [125, 240],
    legs: [
      [84, 232, 115, 254],
      [135, 228, 165, 254],
    ],
  },
  lumi: { f: '07_lumi_field.webp', h: 63, top: 77, foot: [622, 1184] },
  orr: {
    f: '16_mathroad_field.webp',
    h: 74,
    top: 89,
    foot: [700, 1200],
    legs: [
      [512, 1150, 670, 1230],
      [700, 1140, 900, 1230],
    ],
  },
  orrBack: {
    f: '17_mathroad_back.webp',
    h: 74,
    top: 28,
    foot: [600, 1200],
    legs: [
      [440, 1060, 602, 1240],
      [608, 1040, 760, 1175],
    ],
    away: 1,
  },
  orrCast: { f: '18_mathroad_cast.webp', h: 73, top: 71, foot: [490, 1205] },
  lumiCast: { f: '29_lumi_cast.webp', h: 63, top: 54, foot: [612, 1195] },
  giantS: { f: '10_minus_slime.webp', h: 88, top: 337, foot: [660, 985] },
  giantC: { f: '12_parenthesis_crab.webp', h: 128, top: 68, foot: [625, 1130] },
  giant: { f: '11_root_mushroom.webp', h: 142, top: 57, foot: [645, 1172] },
  comma: {
    f: '09_comma_field.webp',
    h: 43,
    top: 67,
    foot: [662, 1186],
    legs: [
      [533, 1092, 662, 1230],
      [662, 1092, 830, 1230],
    ],
  },
  pi: {
    f: '15_pi.webp',
    h: 42,
    top: 8,
    foot: [160, 404],
    legs: [
      [81, 371, 163, 429],
      [163, 364, 260, 429],
    ],
  },
  bran: { f: '71_bran_field.webp', h: 77, top: 18, foot: [630, 1212] },
  toby: { f: '73_toby_field.webp', h: 68, top: 16, foot: [625, 1212] },
  lina: { f: '75_lina_field.webp', h: 66, top: 35, foot: [620, 1205] },
  hedge: { f: '80_plus_hedgehog.webp', h: 64, top: 60, foot: [600, 1190] },
  beetle: { f: '81_divide_beetle.webp', h: 56, top: 202, foot: [640, 1045] },
  golem: { f: '82_crystal_golem.webp', h: 104, top: 97, foot: [640, 1105] },
  crane: { f: '83_compass_crane.webp', h: 104, top: 11, foot: [650, 1200] },
  merca: { f: '51_merca_field.webp', h: 70, top: 24, foot: [635, 1212] },
  smith: { f: '53_smith_field.webp', h: 74, top: 38, foot: [605, 1200] },
  slime: { f: '10_minus_slime.webp', h: 40, top: 337, foot: [660, 985] },
  shroom: { f: '11_root_mushroom.webp', h: 78, top: 57, foot: [645, 1172] },
  crab: { f: '12_parenthesis_crab.webp', h: 74, top: 68, foot: [625, 1130] },
  boss: { f: '13_mosun_battle.webp', h: 118, top: 70, foot: [715, 1143] },
};
// 고를 수 있는 캐릭터: 이름, 대화 그림, 필드 앞·뒤 그림
const LOOK = [
  { n: '짧은 머리', d: '주인공', f: 'heroFront', b: 'heroBack' },
  { n: '단발', d: '단발', f: 'bobFront', b: 'bobBack' },
  { n: '땋은 머리', d: '땋은', f: 'braidFront', b: 'braidBack' },
  { n: '곱슬머리', d: '곱슬', f: 'curlFront', b: 'curlBack' },
];
// 무기 그림. game.js의 WEAPON과 같은 순서
const ARMS = ['40_trainee', '41_silver', '42_luna', '43_starlord', '44_chrono', '45_infinity'].map((n) => ({
  f: n + '.webp',
}));
// 아이템 그림. errand.js의 ITEM과 같은 이름.
const GOODS = {};
for (const n of [
  '60_candy',
  '61_jelly',
  '62_cookie',
  '63_charm',
  '64_mirror',
  '65_sand',
  '66_dust',
  '67_whistle',
  '68_clover',
  '69_feather',
])
  GOODS[n.slice(3)] = { f: n + '.webp' };
const IMG = {};
for (const c of [
  DIALOGUE['주인공'],
  ...Object.values(FIELD),
  ...Object.values(DIALOGUE),
  ...ARMS,
  ...Object.values(GOODS),
])
  if (!IMG[c.f]) {
    const a = (IMG[c.f] = new Image());
    a.onerror = () => {
      a.failed = 1;
      console.error('이미지를 불러오지 못했습니다: ' + ASSET_DIR + c.f);
    };
    a.src = window.FILES?.[ASSET_DIR + c.f] || ASSET_DIR + c.f; // FILES: 한 파일로 묶었을 때
  }
const imgState = () => {
  const v = Object.entries(IMG);
  return {
    total: v.length,
    done: v.filter(([, a]) => a.complete).length,
    failed: v.filter(([, a]) => a.failed).map(([f]) => f),
  };
};
const usable = (a) => a.complete && a.naturalWidth > 0;
// 큰 원본을 작게 그릴 때 거칠어지지 않도록 절반씩 줄인 복사본을 만들어 둠 (모양과 색은 원본 그대로)
const MIP = new Map();
function drawScaled(a, x, y, w, h) {
  const m = g.getTransform(),
    q = (w / (a.naturalWidth || a.width)) * Math.hypot(m.a, m.b);
  let lv = Math.max(0, Math.min(4, Math.floor(Math.log2(1 / q)))),
    s = a;
  if (lv > 0) {
    let L = MIP.get(a);
    if (!L) MIP.set(a, (L = [a]));
    while (L.length <= lv) {
      const p = L.at(-1),
        c = document.createElement('canvas');
      c.width = Math.ceil((p.naturalWidth || p.width) / 2);
      c.height = Math.ceil((p.naturalHeight || p.height) / 2);
      const t = c.getContext('2d');
      t.imageSmoothingQuality = 'high';
      t.drawImage(p, 0, 0, c.width, c.height);
      L.push(c);
    }
    s = L[lv];
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(s, x, y, w, h);
}
