/* 별셈 마법학교 1화: 이동, 이야기, 전투 */
let S0;
{
  const cv = $('cv'),
    main = cv.getContext('2d'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  g = main;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const LV = { m3: '중3', h1: '공통수학1', c2: '공통수학2', h2: '대수', k1: '미적분Ⅰ' };
  const ROLE = [
    { n: '꿰뚫기', d: '가장 센 공격', c: '#c9574b', p: 20 },
    { n: '감싸기', d: '공격하고 다음 피해를 막기', c: '#4a7fae', p: 14 },
    { n: '되돌리기', d: '공격하고 체력 회복', c: '#5b9455', p: 14 },
  ];
  const MOB = {
    slime: { n: '빼기 슬라임', hp: 70, at: 8, xp: 20, gold: 8, t: 52 },
    shroom: { n: '루트 버섯', hp: 86, at: 9, xp: 26, gold: 10, t: 84 },
    crab: { n: '괄호 게', hp: 104, at: 11, xp: 32, gold: 12, t: 80 },
    hedge: {
      n: '더하기 고슴도치',
      hp: 78,
      at: 9,
      xp: 24,
      gold: 9,
      t: 64,
      tr: { n: '더하기 가시', d: '꿰뚫기가 덜 통하고, 감싸기에 약해요', mul: [0.6, 1.4, 1] },
    },
    beetle: {
      n: '나누기 딱정벌레',
      hp: 96,
      at: 9,
      xp: 30,
      gold: 11,
      t: 56,
      tr: { n: '단단한 등껍질', d: '감싸기가 덜 통하고, 되돌리기에 약해요', mul: [1, 0.6, 1.4] },
    },
    crane: {
      n: '콤파스 두루미',
      hp: 84,
      at: 10,
      xp: 32,
      gold: 13,
      t: 104,
      tr: { n: '빠른 회전', d: '센 공격을 두 차례마다 해요', mul: [1, 1.15, 1], quick: 1 },
    },
    // 가끔만 나오는 희귀 몬스터
    golem: {
      n: '별빛 수정 골렘',
      hp: 170,
      at: 12,
      xp: 70,
      gold: 60,
      t: 104,
      tr: { n: '빛나는 수정', d: '차례마다 체력을 조금 회복해요', mul: [0.9, 1, 1.15], heal: 0.05 },
    },
    giant: { n: '머쉬룸 타이탄', hp: 1600, at: 40, xp: 80, gold: 40, t: 168 },
    giantS: { n: '거대 빼기 슬라임', hp: 140, at: 11, xp: 60, gold: 45, t: 92 },
    giantC: { n: '거대 괄호 게', hp: 150, at: 13, xp: 70, gold: 45, t: 134 },
    boss: { n: '모순', hp: 230, at: 13, xp: 80, gold: 60, t: 128 },
  };
  // 검은 잉크가 스며든 몬스터 (희귀). 본래 몬스터보다 세고, 차례마다 체력을 조금 회복함
  for (const k of ['slime', 'shroom', 'hedge', 'crab', 'beetle', 'crane']) {
    const m = MOB[k];
    MOB['x' + k] = {
      ...m,
      n: '녹스 ' + m.n,
      hp: Math.round(m.hp * 1.5),
      at: m.at * 1.2,
      xp: m.xp * 2,
      gold: m.gold * 3,
      tr: {
        mul: [1, 1, 1],
        ...m.tr,
        n: '녹스의 기운',
        d: (m.tr ? m.tr.d + '. ' : '') + '차례마다 체력을 조금 회복해요',
        heal: 0.04,
      },
    };
  }
  /* 전투 규칙. 숫자를 바꾸면 난이도가 크게 달라집니다 */
  const RULE = {
    fast: 1.25, // 빛이 남았을 때 맞히면
    again: [1, 0.7, 0.5], // 같은 주문을 이어 쓰면 줄어드는 위력
    chain: 1.5, // 서로 다른 주문 세 개를 이어 맞히면
    crowd: [1, 0.62, 0.46], // 1, 2, 3마리일 때 한 마리의 체력과 공격력
    // 이야기 전투에서 상대의 공격력 배수. 첫 전투는 순하고 레벨 4까지 빠르게, 그 뒤로는 천천히 세짐
    hurt: (rank, k) =>
      k === 'boss'
        ? 1.35
        : k === 'golem'
          ? 1.5
          : k === 'giant'
            ? 1
            : Math.min(0.9 + 0.3 * rank, 2 + 0.06 * rank) * (rank < 2 ? 1 : k[0] === 'x' ? 0.95 : 1.12),
    // 이야기 전투에서 상대의 체력 배수. 주문은 레벨마다 세지므로 몬스터도 함께 단단해짐 (희귀는 원래 체력이 높아 조금만)
    tough: (rank, k) =>
      k === 'boss' ? 1.4 : k === 'giant' ? 1 : 1 + (/^x|^giant|golem/.test(k) ? 0.04 : 0.1) * (rank - 1),
    heavy: 1.8, // 세 번째 차례마다 오는 센 공격
    flee: [0.6, 0.2], // 도망칠 확률, 실패할 때마다 더해지는 확률
    rare: 0.12, // 안개구름에서 희귀 몬스터가 나올 확률
    myth: 0.025, // 안개구름에서 이미 이긴 전설이 다시 나올 확률
    rest: 0.15, // 이야기 전투에서 이긴 뒤 회복
  };
  /* ---------- 별빛 수련: 루미와 함께 한 단계씩 올라감. 단계의 내용은 번호로 정해져 다시 해도 같음 ---------- */
  // 몬스터의 성질. mul = 꿰뚫기, 감싸기, 되돌리기가 통하는 정도
  const TRAIT = [
    null,
    { n: '껍질', d: '꿰뚫기가 절반만 통하고, 감싸기에 약해요', mul: [0.5, 1.4, 1] },
    { n: '안개', d: '감싸기가 절반만 통하고, 되돌리기에 약해요', mul: [1, 0.5, 1.4] },
    { n: '뿌리', d: '차례마다 체력을 조금 회복해요', mul: [1.15, 1, 1], heal: 0.05 },
    { n: '성난', d: '센 공격을 두 차례마다 해요', mul: [1, 1.15, 1], quick: 1 },
  ];
  const TWIST = {
    norep: '같은 주문을 두 번 이어서 쓸 수 없어요',
    quick: '20초 안에 답해야 해요',
    clean: '한 문제라도 틀리면 끝나요',
  };
  const MILE = { 5: 50, 10: 100, 15: 150, 20: 250, 25: 200, 30: 500 }; // 처음 돌파할 때 더 받는 금화
  const GIFT = {
    10: '최대 체력 +10, 루미의 이야기',
    15: '루미의 회복이 더 강해짐',
    20: "칭호 '별빛 수련생', 루미의 이야기",
    30: "칭호 '루미의 단짝', 루미의 이야기",
  };
  function stageOf(n) {
    const big = n % 5 === 0,
      cnt = big ? 1 : n < 3 ? n : [1, 2, 1, 3, 2][(n * 3) % 5],
      ks = big
        ? [n % 10 === 0 ? 'boss' : ['giantC', 'giantS'][((n - 5) / 10) % 2]]
        : Array.from({ length: cnt }, (_, i) => KINDS[(n * 5 + i * 2 + ((n / 4) | 0)) % 6]),
      tr = n < 3 ? null : TRAIT[(n + ((n / 5) | 0)) % 5],
      hpx = (0.95 + 0.1 * n) * RULE.crowd[cnt - 1],
      atx = (1.1 + 0.075 * n) * RULE.crowd[cnt - 1];
    return {
      n,
      ks,
      tr,
      rule: n % 3 ? null : ['norep', 'quick', 'clean'][(n / 3 - 1) % 3],
      ms: ks.map((k) => {
        const m = k === 'boss' ? { n: '모순의 잔상', hp: 150, at: 12, xp: 70 } : MOB[k];
        return {
          n: (tr ? tr.n + ' ' : '') + m.n,
          hp: Math.round(m.hp * hpx),
          at: m.at * atx,
          xp: Math.round(m.xp * (1 + n * 0.05)),
        };
      }),
      gold: 5 + Math.min(10, (n / 3) | 0) + (MILE[n] || (n > 30 && big ? 150 : 0)),
    };
  }
  // 보통 몬스터. 뜻 책을 읽을수록 앞에서부터 더 많이 나옴
  const KINDS = ['slime', 'shroom', 'hedge', 'crab', 'beetle', 'crane'];
  const SPOT = [
    [[0, 0]],
    [
      [-36, 16],
      [10, -22],
    ],
    [
      [-52, -4],
      [6, -34],
      [4, 28],
    ],
  ]; // 몬스터가 서는 자리
  // 머쉬룸 타이탄과 싸울 때: 가운데 뒤에 타이탄, 앞쪽 아래에 루트 버섯 둘
  const LAIR = [
    [-62, 26],
    [-22, -18],
    [30, 40],
  ];
  const FOE = {
    slime: [63, 7],
    shroom: [70, 8.5],
    crab: [77, 10],
    hedge: [66, 8],
    beetle: [75, 8.5],
    crane: [70, 9.5],
    boss: [95, 9.5],
  }; // 전투장 기본 체력과 공격력
  /* 상점과 전투장 숫자는 여기서 고칩니다. badge = [전투장 등급 번호, 필요한 휘장 수] */
  const WEAPON = [
    { n: '견습 완드', p: 0, d: '입학할 때 받은 지팡이' },
    { n: '실버 완드', p: 4, d: '주문 위력 +4', gold: 240, badge: [0, 2] },
    { n: '루나 스태프', p: 8, heal: 3, d: '주문 위력 +8, 맞힐 때마다 체력 +3', gold: 650, badge: [1, 3] },
    {
      n: '스타로드',
      p: 13,
      shield: 1,
      d: '주문 위력 +13, 보호막을 두르고 전투 시작',
      gold: 1500,
      badge: [2, 4],
    },
    {
      n: '크로노 블레이드',
      p: 19,
      twice: 0.2,
      d: '주문 위력 +19, 20% 확률로 한 번 더 공격',
      gold: 3200,
      badge: [3, 5],
    },
    {
      n: '인피니티 스태프',
      p: 27,
      heal: 6,
      shield: 1,
      d: '주문 위력 +27, 맞힐 때마다 체력 +6, 보호막을 두르고 전투 시작',
      gold: 7000,
      badge: [4, 6],
    },
    // 기숙사 전용 무기. h = 기숙사 번호. 그림을 받으면 assets.js의 ARMS에 같은 순서로 넣고 ready를 1로 바꿈
    {
      n: '라이트앵글 스피어',
      h: 0,
      p: 9,
      chain: 0.2,
      d: '직각의 창. 주문 위력 +9, 세 주문 연계가 더 세짐',
      gold: 700,
      badge: [1, 2],
      ready: 1,
    },
    {
      n: '트라이앵글 소드',
      h: 0,
      p: 17,
      run: 0.05,
      d: '세 변의 검. 주문 위력 +17, 이어서 맞힐 때 더 많이 세짐',
      gold: 1900,
      badge: [2, 4],
      ready: 1,
    },
    {
      n: '하이포테누스',
      h: 0,
      p: 30,
      ult: 1,
      d: '빗변의 대검. 주문 위력 +30, 빗변의 창이 4배',
      gold: 7500,
      badge: [4, 6],
      ready: 1,
    },
    {
      n: '데피니션 실드',
      h: 1,
      p: 6,
      cut: 0.1,
      d: '정의의 방패. 주문 위력 +6, 받는 피해 10% 더 감소',
      gold: 700,
      badge: [1, 2],
      ready: 1,
    },
    {
      n: '액시엄 해머',
      h: 1,
      p: 14,
      grit: 1,
      d: '공리의 망치. 주문 위력 +14, 맞을 때 힘이 두 배로 쌓임',
      gold: 1900,
      badge: [2, 4],
    },
    {
      n: '엘리멘츠 이지스',
      h: 1,
      p: 24,
      cut: 0.1,
      ult: 1,
      d: '원론의 성벽. 주문 위력 +24, 피해 10% 더 감소, 공리의 성벽이 2.5배',
      gold: 7500,
      badge: [4, 6],
    },
    {
      n: '레버 스태프',
      h: 2,
      p: 7,
      heal: 3,
      d: '지렛대 지팡이. 주문 위력 +7, 맞힐 때마다 체력 +3',
      gold: 700,
      badge: [1, 2],
    },
    {
      n: '유레카 오브',
      h: 2,
      p: 14,
      redo: 1,
      d: '깨달음의 구슬. 주문 위력 +14, 다시 고르기가 전투마다 두 번',
      gold: 1900,
      badge: [2, 4],
    },
    {
      n: '스파이럴 스태프',
      h: 2,
      p: 25,
      heal: 5,
      ult: 1,
      d: '나선 지팡이. 주문 위력 +25, 맞힐 때마다 체력 +5, 유레카가 한 칸 빨리 참',
      gold: 7500,
      badge: [4, 6],
    },
  ];
  // ready: 필드 그림이 있는 펫. 새 그림이 오면 assets.js에 넣고 ready를 1로 바꿉니다
  const PET = {
    comma: { n: '에르미', d: '전투마다 한 번 틀린 보기 두 개를 지워 줘요', ready: 1 },
    pi: {
      n: '파이',
      d: '빛이 남는 시간 30초 → 45초, 받는 피해 15% 감소',
      gold: 900,
      badge: [1, 2],
      ready: 1,
    },
    radix: {
      n: '라딕스',
      d: '전투마다 한 번 답을 가린 풀이를 보여 줘요',
      gold: 2000,
      badge: [2, 3],
      ready: 1,
    },
    delta: { n: '델타', d: '전투마다 한 번 틀려도 다시 고를 수 있어요', gold: 4000, badge: [3, 4], ready: 1 },
    sig: { n: '시그', d: '힘을 모아 세 번째 정답마다 2.5배로 공격해요', gold: 6500, badge: [4, 4], ready: 1 },
  };
  const ARENA = [
    { n: '브론즈', lv: 1, fee: 0, gold: 12, hp: 1.1, at: 1.1 },
    { n: '실버', lv: 3, fee: 15, gold: 20, hp: 1.9, at: 1.45 },
    { n: '골드', lv: 5, fee: 35, gold: 32, hp: 2.9, at: 1.9 },
    { n: '플래티넘', lv: 8, fee: 70, gold: 48, hp: 4.2, at: 2.4 },
    { n: '다이아몬드', lv: 11, fee: 120, gold: 72, hp: 5.6, at: 2.85 },
  ];
  const STEP = [1, 1.5, 2.5]; // 1·2·3번째 상대의 상금 배수
  // 저장 칸 3개. 첫 칸은 예전부터 쓰던 이름이라 하던 저장이 그대로 이어짐
  const KEYS = ['byeolsem-ep1', 'byeolsem-ep1-2', 'byeolsem-ep1-3'];
  let slot = 0;
  const peek = (i) => {
    try {
      const d = JSON.parse(localStorage.getItem(KEYS[i]));
      return d?.name ? d : null;
    } catch (e) {
      return null;
    }
  };
  const fresh = () => ({
    v: 3,
    name: '',
    hair: 0,
    house: 0,
    hs: 0, // 기숙사를 이미 정했는지. 예전 저장은 설정에서 한 번 바꿀 수 있음
    lv: 'h1',
    q: 0,
    scene: 'yard',
    u: 8,
    v2: 10.6,
    hp: 70,
    xp: 0,
    rank: 1,
    books: 0,
    dead: [],
    wrong: [],
    ok: 0,
    no: 0,
    best: 0,
    run: 0,
    gold: 0,
    wp: 0,
    wps: [0],
    pt: 'comma',
    pts: ['comma'],
    em: [0, 0, 0, 0, 0],
    clr: 0,
    tr: 0, // 별빛 수련에서 깬 단계
    weak: {}, // 단원마다 틀린 만큼 쌓이고, 수련에서 맞히면 줄어듦
    met2: 0, // 브란, 토비, 리나와 처음 인사했는지
    met3: 0,
    met4: 0,
    it: {}, // 아이템 개수
    gift: 0, // 메르카의 첫 선물을 받았는지
    clover: 0, // 네잎 수첩을 펼쳐 둠
    rq: {}, // 부탁: 번호마다 1 맡음, 2 끝냄
    wd: [], // 찾은 뜻 카드
    pg: 0, // 주운 풀이 쪽지
    streak: 0, // '꺼지지 않는 빛'을 맡은 뒤 이어서 맞힌 수
    sl: 0, // 교장의 소매를 살펴본 횟수
    tru: [], // 진실의 조각
    dr: {}, // 받은 도감 보상
    mb: {}, // 몬스터 도감 { 이름표: 이긴 횟수 }. 만나기만 했으면 0
    qk: 0, // 학교가 흔들린 사건을 겪었는지
    rg: 0, // 서고에서 뿌리가 솟는 장면을 봤는지
    sq: 0, // 함께 퀘스트 '흔들리는 학교': 1 함께 다니는 중, 2 거대 버섯을 이기고 돌아가는 중, 3 끝
    tip: 0,
    mv: 6,
    sv: 7,
  });
  S0 = fresh();
  let mode = 'title',
    busy = false,
    B = null;
  const maxHp = () =>
    Math.round(
      (60 + S0.rank * 10 + (S0.tr >= 10 ? 10 : 0) + (S0.dr['1m'] ? 10 : 0)) * (S0.house === 2 ? 0.85 : 1),
    );
  // 상점 진열 순서: 살 수 있는 전용 무기, 일반 무기, 그림을 기다리는 전용 무기
  const wrank = (x) => (x.h == null ? 1 : x.ready ? 2 : 0);
  const needUlt = () => HOUSE[S0.house].need - (S0.house === 2 && WEAPON[S0.wp].ult ? 1 : 0);
  const honor = () =>
    (S0.dr['1a'] ? '안개 수집가' : '') ||
    (S0.rq && ERRAND.every((_, i) => S0.rq[i] === 2) ? '학교의 해결사' : '') ||
    rise();
  const rise = () => (S0.tr >= 30 ? '루미의 단짝' : S0.tr >= 20 ? '별빛 수련생' : '');
  const save = () => {
    if (mode !== 'play') return;
    try {
      localStorage.setItem(KEYS[slot], JSON.stringify(S0));
    } catch (e) {}
    if (!B && sig() !== lastSig) point();
  };
  /* ---------- 저장 지점: 쓰러지면 여기로 돌아옴. 장소를 옮기거나, 이야기가 나아가거나, 샘에서 쉬면 새로 남김 ---------- */
  let lastSig = '';
  const sig = () =>
    JSON.stringify([
      S0.scene,
      S0.q,
      S0.books,
      S0.sq,
      S0.rq,
      S0.tru.length,
      S0.wd.length,
      S0.pg,
      S0.tr,
      S0.clr,
      S0.dead.filter((x) => /^(m|book|giant|boss|chest)/.test(x)).length,
    ]);
  const cpKey = (i) => KEYS[i] + '-point';
  function point(quiet) {
    lastSig = sig();
    try {
      localStorage.setItem(cpKey(slot), JSON.stringify(S0));
    } catch (e) {}
    if (quiet) return;
    const e = $('saved');
    e.hidden = false;
    e.style.animation = 'none';
    void e.offsetWidth; // 이어서 저장돼도 처음부터 다시 보이게
    e.style.animation = '';
    clearTimeout(point.t);
    point.t = setTimeout(() => (e.hidden = true), 2000);
  }
  const lastPoint = () => {
    try {
      const d = JSON.parse(localStorage.getItem(cpKey(slot)));
      return d?.name === S0.name ? d : null;
    } catch (e) {
      return null;
    }
  };
  const where = (d) =>
    SC[d.scene].t +
    (d.scene === 'library' && d.q === 2 && d.books
      ? `, 안개구름 ${['m0', 'm1', 'm2'].filter((x) => d.dead.includes(x)).length} / 3`
      : '');
  // 저장 지점으로 되돌림. 오답노트와 푼 문제 기록은 배운 것이므로 그대로 둠
  function rewind() {
    const d = lastPoint() || { ...S0, u: SC[S0.scene].spawn[0], v2: SC[S0.scene].spawn[1] },
      keep = {};
    for (const k of ['wrong', 'weak', 'ok', 'no', 'best', 'lv', 'mv', 'sv', 'hair', 'mb', 'dr'])
      keep[k] = S0[k];
    S0 = { ...fresh(), ...d, ...keep };
    S0.hp = maxHp();
    lastSig = sig();
  }
  const load = (d) => {
    S0 = { ...fresh(), ...d, v: 3 };
    if (!d.weak) for (const w of S0.wrong) S0.weak[w.t] = (S0.weak[w.t] || 0) + 1;
    if (S0.snd === 0) S0.mv = S0.sv = 0; // 예전 저장의 '소리 끄기'
    delete S0.snd;
    if (d.v !== 3) {
      [S0.u, S0.v2] = SC[S0.scene].spawn;
      delete S0.x;
      delete S0.y;
    }
  }; // 이전 판에서 저장한 진행도 이어짐
  window.claude?.hot?.snapshot?.(() => (mode === 'play' ? { S: S0, slot } : {}));
  const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  /* ---------- 소리 ---------- */
  let ac;
  const tone = (f, d = 0.15, v = 0.08, type = 'triangle', at = 0) => {
    if (!ac || !S0.sv) return;
    v *= S0.sv / 7;
    const t = ac.currentTime + at,
      o = ac.createOscillator(),
      a = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(v, t + 0.012);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a).connect(ac.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  // 바람처럼 쓸고 가는 소리. 잡음을 거른 높이를 a에서 b로 옮김
  let noise;
  const air = (d, a, b, v) => {
    if (!ac || !S0.sv) return;
    const t = ac.currentTime,
      n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      q = ac.createGain();
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const w = noise.getChannelData(0);
      for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    }
    n.buffer = noise;
    f.type = 'bandpass';
    f.Q.value = 1.1;
    f.frequency.setValueAtTime(a, t);
    f.frequency.exponentialRampToValueAtTime(b, t + d);
    q.gain.setValueAtTime(0.0001, t);
    q.gain.linearRampToValueAtTime((v * S0.sv) / 8, t + d * 0.25);
    q.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(f).connect(q).connect(ac.destination);
    n.start(t);
    n.stop(t + d + 0.02);
  };
  const sfx = {
    tap: () => tone(660, 0.07, 0.04),
    step: () => tone(150 + Math.random() * 40, 0.05, 0.018, 'sine'),
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 0.08, 'triangle', i * 0.07)),
    no: () => [220, 185].forEach((f, i) => tone(f, 0.3, 0.09, 'sawtooth', i * 0.12)),
    hit: () => {
      tone(110, 0.2, 0.14, 'square');
      tone(70, 0.25, 0.12);
    },
    // 주문을 욀 때 반짝이며 올라가는 소리와 맞는 순간의 소리 (0 꿰뚫기, 1 감싸기, 2 되돌리기)
    cast: (i) => {
      const s = [
        [587, 784, 988, 1175, 1568],
        [523, 659, 784, 1047, 1319],
        [440, 587, 740, 880, 1175],
      ][i];
      s.forEach((f, k) => tone(f * 2, 0.35, 0.035, 'sine', k * 0.06));
      air(0.5, 500, 4200, 0.05);
    },
    boom: (i, v = 1) => {
      tone([92, 110, 130][i], 0.45, 0.16 * v);
      tone([1568, 1319, 1760][i], 0.6, 0.05 * v, 'triangle');
      tone([2349, 1976, 2637][i], 0.7, 0.03 * v, 'sine', 0.05);
      air(0.4, 5200, 300, 0.14 * v);
    },
    up: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 0.08, 'triangle', i * 0.1)),
  };
  // 장면에 맞는 곡 고르기
  let tune = null; // 이야기 장면에서 잠깐 다른 곡을 쓸 때. 'none'이면 조용히
  const setTune = (k) => {
    tune = k;
    bgm();
  };
  const song = () =>
    tune || (mode !== 'play' ? 'title' : B ? (B.o.mob === 'boss' ? 'boss' : 'battle') : S0.scene);
  const bgm = () => {
    Music.volume(S0.mv / 10);
    Music.play(song());
    Music.prepare(mode === 'play' && S0.scene === 'tower' ? ['battle', 'boss'] : ['battle']);
  };
  setInterval(() => song() !== Music.want && bgm(), 200);
  Music.prepare(['title', 'battle']);
  // 휴대폰은 화면을 한 번 누른 뒤에만 소리를 낼 수 있음
  const wake = () => {
    try {
      if (!ac) {
        ac = new (window.AudioContext || webkitAudioContext)();
        Music.start(ac);
        Music.prepare(['battle']);
        for (const k of ['yard', 'boss']) Music.file(k).catch(() => {});
      }
      if (ac.state !== 'running' && !document.hidden) ac.resume();
    } catch (e) {}
  };
  for (const k of ['pointerdown', 'pointerup', 'keydown']) addEventListener(k, wake, { passive: true });
  document.addEventListener('visibilitychange', () => ac && (document.hidden ? ac.suspend() : ac.resume()));

  /* ---------- 에셋 굽기와 길 찾기 ---------- */
  let RS = 2,
    W = 0,
    H = 0,
    DPR = 1;
  // 가운데를 기준으로 그린 둥근 가구
  const ROUND = /pillar|plant|globe|barrel|urn|gear|anvil|staffs|cauldron|cushion/;
  const SPR = {},
    world = {};
  let come = 0, // 교장 선생님이 다가오는 중
    look = null; // 이야기 장면에서 잠깐 비추는 곳 [u, v]
  const walking = () => S0.sq === 1 || S0.sq === 2 || come;
  const gone = (o) => S0.dead.includes(o.id) || (o.id === 'owl' && walking());
  const doorKey = () =>
    [S0.q >= 2, S0.q >= 3, S0.q >= 5, walking(), [1, 2].every((k) => usable(IMG[ARMS[k].f]))].join();
  function spr(p) {
    const [k, , , w, d, h, a = [], , rot] = p,
      id = k + '|' + a + '|' + (rot || 0);
    if (SPR[id]) return SPR[id];
    const x0 = -d * C - 26,
      y0 = -h - 26,
      ww = (w + d) * C + 52,
      hh = (w + d) * Q2 + h + 60;
    const c = onto(ww, hh, RS, () => {
      g.translate(-x0, -y0);
      if (rot) {
        box(
          w,
          d,
          17,
          lid('#8a6244'),
          (q, e) => {
            rr('#3b281f', 0, -e, q, e);
            rr('#7a563c', 0, -e, q, 6);
          },
          (q, e) => {
            rr('#3b281f', 0, -e, q, e);
            rr('#6a4a33', 0, -e, q, 6);
            for (const x of [4, q - 12]) rr('#5a3e2b', x, -e, 8, e);
          },
        );
      } else {
        if (ROUND.test(k)) (g.translate(...pr(w / 2, d / 2), 0), g.translate(0, -8));
        PR[k](...a);
      }
    });
    return (SPR[id] = { c, x0, y0, ww, hh });
  }
  function build(n) {
    const s = SC[n],
      key = doorKey();
    if (world[n]?.key === key) return world[n];
    const [bx, by, bw, bh] = s.box;
    const ps = s
      .props()
      .map((p) => ({ p, k: p[0], u: p[1], v: p[2], w: p[3], d: p[4], h: p[5], z: p[7] || 0 }))
      .sort((a, b) => a.u + a.w / 2 + a.v + a.d / 2 - (b.u + b.w / 2 + b.v + b.d / 2));
    const ground = onto(bw, bh, RS, () => {
      g.translate(-bx, -by);
      s.ground(S0.q);
      for (const p of ps)
        if (!/steps|bal|rail/.test(p.k))
          onFloor(p.z, () => {
            const m = /shelf|cabinet/.test(p.k) ? 1.1 : 0.55;
            g.fillStyle = '#120a1055';
            g.beginPath();
            if (ROUND.test(p.k))
              g.ellipse(
                (p.u + p.w * 0.7) * U,
                (p.v + p.d * 0.7) * U,
                p.w * 0.8 * U,
                p.d * 0.8 * U,
                0,
                0,
                TAU,
              );
            else {
              const a = p.u * U,
                b = p.v * U,
                q = p.w * U,
                e = p.d * U,
                r = m * 14;
              g.moveTo(a + q, b);
              g.lineTo(a + q + r, b + r);
              g.lineTo(a + q + r, b + e + r);
              g.lineTo(a + r, b + e + r);
              g.lineTo(a, b + e);
              g.lineTo(a + q, b + e);
            }
            g.fill();
          });
    });
    const K = 0.25,
      mu = Math.max(...s.poly.map((p) => p[2])),
      mv = Math.max(...s.poly.map((p) => p[3])),
      cw = (mu / K) | 0,
      ch = (mv / K) | 0,
      grid = new Uint8Array(cw * ch),
      R = 0.24;
    const inR = (a, u, v, r = 0) => u > a[0] - r && u < a[2] + r && v > a[1] - r && v < a[3] + r,
      solid = ps.filter((p) => !/steps|bal|rail/.test(p.k));
    const free = (u, v) => {
      const wk = s.walk.some((a) => inR(a, u, v));
      if (!wk && (!s.area.some((a) => inR(a, u, v)) || s.block.some((a) => inR(a, u, v, 0.12)))) return false;
      if (solid.some((p) => inR([p.u, p.v, p.u + p.w, p.v + p.d], u, v, R))) return false;
      return !s.o.some((o) => o.r && !gone(o) && Math.hypot(u - o.u, v - o.v) < o.r + R);
    };
    for (let j = 0; j < ch; j++)
      for (let i = 0; i < cw; i++) grid[j * cw + i] = free((i + 0.5) * K, (j + 0.5) * K) ? 1 : 0;
    return (world[n] = { ps, ground, grid, cw, ch, K, free, key });
  }
  function route(u0, v0, u1, v1) {
    const w = build(S0.scene),
      { K, cw, ch, grid, free } = w,
      id = (u, v) =>
        Math.max(0, Math.min(ch - 1, (v / K) | 0)) * cw + Math.max(0, Math.min(cw - 1, (u / K) | 0)),
      pt = (c) => [((c % cw) + 0.5) * K, (((c / cw) | 0) + 0.5) * K];
    // 칸마다 바닥 높이. 이웃 칸과 높이가 크게 다르면 (단의 옆면) 지나가지 못하고 계단으로만 오르내림
    const hi = Float32Array.from(grid, (_, i) => SC[S0.scene].z(...pt(i))),
      step = 12;
    const from = new Int32Array(grid.length).fill(-1),
      cost = new Float32Array(grid.length).fill(1e9);
    const near = (u, v, ok) => {
      let b = -1,
        bd = 1e9;
      for (let i = 0; i < grid.length; i++)
        if (grid[i] && (!ok || cost[i] < 1e8)) {
          const [a, c] = pt(i),
            d = (a - u) ** 2 + (c - v) ** 2;
          if (d < bd) {
            bd = d;
            b = i;
          }
        }
      return b;
    };
    const s = near(u0, v0),
      bk = [[s]];
    cost[s] = 0;
    from[s] = s; // 가까운 칸부터 퍼져 나가며 모든 칸까지의 길이를 구함
    for (let q = 0; q < bk.length; q++)
      for (const c of bk[q] || []) {
        if (cost[c] < q / 2 - 0.51) continue;
        const x = c % cw,
          y = (c / cw) | 0;
        for (let dy = -1; dy < 2; dy++)
          for (let dx = -1; dx < 2; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx,
              ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= cw || ny >= ch) continue;
            const n = ny * cw + nx;
            if (!grid[n] || (dx && dy && (!grid[y * cw + nx] || !grid[ny * cw + x]))) continue;
            if (Math.abs(hi[n] - hi[c]) > step) continue;
            const nc = cost[c] + (dx && dy ? 1.414 : 1);
            if (nc < cost[n] - 0.01) {
              cost[n] = nc;
              from[n] = c;
              (bk[Math.ceil(nc * 2)] ||= []).push(n);
            }
          }
      }
    let t = id(u1, v1),
      ex = grid[t] && cost[t] < 1e8 && free(u1, v1);
    if (!ex) t = near(u1, v1, 1);
    let ps = [],
      c = t;
    while (c !== s) {
      ps.unshift(pt(c));
      c = from[c];
    }
    if (ex) {
      ps.pop();
      ps.push([u1, v1]);
    }
    const zf = SC[S0.scene].z,
      los = (a, b) => {
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08);
        let z = zf(...a);
        for (let i = 1; i <= n; i++) {
          const u = a[0] + ((b[0] - a[0]) * i) / n,
            v = a[1] + ((b[1] - a[1]) * i) / n,
            q = zf(u, v);
          if (!free(u, v) || Math.abs(q - z) > 6) return false;
          z = q;
        }
        return true;
      };
    const out = [];
    let a = [u0, v0],
      i = 0;
    while (i < ps.length) {
      let j = ps.length - 1;
      while (j > i && !los(a, ps[j])) j--;
      out.push(ps[j]);
      a = ps[j];
      i = j + 1;
    }
    return out;
  }

  /* ---------- 화면 ---------- */
  const P = {
    u: 8,
    v: 10.6,
    x: 0,
    y: 0,
    path: [],
    flip: 0,
    back: 0,
    ph: 0,
    cast: 0,
    hurt: 0,
    hop: 0,
    near: null,
    want: null,
  };
  let cx = 0,
    cy = 0,
    zoom = 1,
    anc = 0.55,
    shake = 0,
    parts = [],
    floats = [],
    ripple = null,
    sBase = 1,
    pet = { u: 7, v: 11, lu: 7, lv: 11, f: 0 },
    capT = 0,
    capS = '';
  const place = () => {
      const p = pr(P.u, P.v, SC[S0.scene].z(P.u, P.v));
      P.x = p[0];
      P.y = p[1];
    },
    caption = (s) => {
      capS = s;
      capT = 2.4;
    };
  const turn = (du, dv) => {
    const sx = du - dv,
      sy = du + dv;
    if (Math.abs(sx) > 0.02) P.flip = sx < 0;
    if (Math.abs(sy) > 0.02) P.back = sy < -0.02;
  };
  function size() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth || 1;
    H = cv.clientHeight || 1;
    cv.width = W * DPR;
    cv.height = H * DPR;
    $('stage').width = W * DPR;
    $('stage').height = H * DPR;
    sBase = Math.max(0.95, Math.min(W, H) / 440);
    const r = Math.min(2.6, Math.max(1.3, sBase * DPR * 1.05));
    if (Math.abs(r / RS - 1) > 0.2 || !Object.keys(world).length) {
      RS = r;
      for (const k in SPR) delete SPR[k];
      for (const k in world) delete world[k];
    }
  }
  size();
  place();
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  const keys = {};
  let last = 0,
    stepT = 0;
  const done = (i) =>
    [S0.rq[0] === 1 && S0.rq.p0, S0.rq[1] === 1 && S0.rq.p1, S0.clr > 0, S0.rq.p3, S0.streak >= 5][i];
  const news = () => ERRAND.some((e, i) => (!S0.rq[i] && e.need(S0)) || (S0.rq[i] === 1 && done(i)));
  const offer = () => S0.q >= 3 && !S0.sq && S0.books > 2;
  const mark = (id) =>
    (offer() && id === 'owl') ||
    (id === 'board' && news()) ||
    /^pg/.test(id) ||
    (S0.sq === 1 && id === (S0.scene === 'yard' ? 'toLib' : 'giant')) ||
    {
      0: 'owl',
      1: 'lumi',
      2: S0.scene === 'yard' ? 'toLib' : 'chest',
      3: S0.scene === 'library' ? 'out' : S0.scene === 'yard' ? 'toTow' : 'boss',
    }[S0.q] === id;
  const HSH = (r, a = 0.42) => {
    g.fillStyle = `rgba(18,10,16,${a})`;
    g.beginPath();
    g.ellipse(1.5, 0.5, r, r * 0.42, 0, 0, TAU);
    g.fill();
  };
  function label(s, x, y, on) {
    g.font = `700 11px 'Gothic A1',sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const w = g.measureText(s).width + 9;
    rr(on ? '#1d1520e0' : '#1d152099', x - w / 2, y - 7.5, w, 15, 2);
    if (on) st('#c9a55a', 0.9, rp(x - w / 2, y - 7.5, w, 15, 2));
    g.fillStyle = on ? '#f5dfa6' : '#f4ecdd';
    g.fillText(s, x, y + 0.6);
  }
  function bang(x, y) {
    const b = Math.sin(now * 4) * 2.2;
    at(x, y + b, 1, 1, () => {
      halo(0, -7, 18, '#f7dc9a77');
      S('M0 4L-5.5-4L-3.4-16H3.4L5.5-4Z', '#e0b04c', {
        lw: 1,
        in() {
          F('#fff4cc', 'M0 4L-5.5-4L-3.4-16H-.6L-1.4-4Z');
        },
      });
    });
  }
  // 아직 찾지 않은 뜻 카드: 통통 튀며 갸웃거리는 빨간 물음표
  function ask1(x, y, i) {
    const t = now * 3.4 + i * 1.3,
      hop = calm ? 0 : Math.abs(Math.sin(t)),
      z = 1 + (calm ? 0 : 0.07 * Math.sin(t * 2));
    at(x, y - hop * 8, z, 2 - z, () => {
      halo(0, -11, 25, '#ff5a4a88');
      if (!calm) g.rotate(Math.sin(t) * 0.2);
      g.font = `700 32px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 7;
      g.strokeStyle = '#3a0d12';
      g.strokeText('?', 0, -11);
      g.lineWidth = 3.4;
      g.strokeStyle = '#fff3dc';
      g.strokeText('?', 0, -11);
      g.fillStyle = '#e0322b';
      g.fillText('?', 0, -11);
    });
  }
  const inFront = (u, v, p) => u >= p.u + p.w - 0.02 || v >= p.v + p.d - 0.02;
  function draw(t) {
    requestAnimationFrame(draw);
    const dt = Math.min((t - last) / 1000, 0.05) || 0;
    last = t;
    now = t / 1000;
    const s0 = SC[S0.scene],
      wd = build(S0.scene);
    g = main;
    let mv = false;
    if (mode === 'play' && !busy) {
      let kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0),
        ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0),
        du = 0,
        dv = 0;
      const sp = 3.5 * dt;
      if (kx || ky) {
        P.path = [];
        P.want = null;
        du = kx + ky * 1.4;
        dv = ky * 1.4 - kx;
        const l = Math.hypot(du, dv);
        du /= l;
        dv /= l;
      } else if (P.path.length) {
        const [a, b] = P.path[0],
          d = Math.hypot(a - P.u, b - P.v);
        if (d <= sp) {
          P.path.shift();
          P.u = a;
          P.v = b;
          mv = P.path.length > 0;
        } else {
          du = (a - P.u) / d;
          dv = (b - P.v) / d;
        }
      }
      if (du || dv) {
        const ou = P.u,
          ov = P.v,
          nu = P.u + du * sp,
          nv = P.v + dv * sp,
          zc = (a, b) => Math.abs(s0.z(a, b) - s0.z(P.u, P.v)) < 9,
          ok = (a, b) => P.path.length || (wd.free(a, b) && zc(a, b));
        if (ok(nu, nv)) {
          P.u = nu;
          P.v = nv;
        } else if (ok(nu, P.v)) P.u = nu;
        else if (ok(P.u, nv)) P.v = nv;
        const dd = Math.hypot(P.u - ou, P.v - ov);
        mv = dd > 0.002;
        P.ph += dd * 6.2;
        if (mv) turn(P.u - ou, P.v - ov);
        stepT += dd;
        if (stepT > 0.62) {
          stepT = 0;
          sfx.step();
        }
        if (mv) $('tip').hidden = true;
      }
      S0.u = P.u;
      S0.v2 = P.v;
      place();
      const ds = (o) => Math.hypot(o.u - P.u, o.v - P.v);
      drift(dt);
      for (const o of objs()) {
        const d = ds(o);
        if (o.fog && d < (o.still ? 1.5 : 0.95)) {
          P.path = [];
          fight(ambush(o));
          break;
        }
        if (o.mob && o.mob === 'boss' && !S0.dead.includes('m3')) {
          if (d < 3) hint('시계탑의 안개구름을 먼저 걷어 내야 해요');
          continue;
        }
        if (o.mob && d < (o.mob === 'boss' ? 2.3 : 2.05)) {
          P.path = [];
          fight(o);
          break;
        }
        if (o.wall && d < 2 && cleared() < +o.id[4]) {
          hint('안개구름을 걷어 내야 책이 보여요');
          continue;
        }
        if (o.wall && d < 2) {
          P.path = [];
          use(o);
          break;
        }
      }
      const n = busy
        ? null
        : objs()
            .filter(
              (o) =>
                !o.mob &&
                !o.fog &&
                !o.wall &&
                !o.deco &&
                ds(o) < 1.35 + (o.r || 0) &&
                Math.abs(s0.z(o.u, o.v) - s0.z(P.u, P.v)) < 20,
            )
            .sort((a, b) => ds(a) - ds(b))[0];
      if (P.want && !P.path.length) {
        const o = P.want;
        P.want = null;
        if (n === o) use(o);
      }
      if (n !== P.near) {
        P.near = n;
        $('act').hidden = !n;
        if (n) $('act').textContent = n.v2;
      }
    } else if (P.near) {
      P.near = null;
      $('act').hidden = true;
    }
    P.mov = mv;
    if (!B && walking()) {
      // 주인공이 지나온 길을 1.3칸 뒤에서 그대로 밟음 (가구를 뚫지 않게)
      const t = ally.trail,
        e = t.at(-1);
      if (!e || Math.hypot(e[0] - P.u, e[1] - P.v) > 0.12) t.push([P.u, P.v]);
      if (t.length > 60) t.shift();
      let far = Math.hypot(P.u - ally.u, P.v - ally.v);
      ally.mov = false;
      if (far > 1.3 && t.length) {
        let left = Math.min(3.7, 3.5 * (far - 0.8)) * dt;
        const ou = ally.u,
          ov = ally.v;
        while (left > 0 && t.length) {
          const [a, b] = t[0],
            l = Math.hypot(a - ally.u, b - ally.v);
          if (l <= left) {
            [ally.u, ally.v] = t.shift();
            left -= l;
          } else {
            ally.u += ((a - ally.u) / l) * left;
            ally.v += ((b - ally.v) / l) * left;
            left = 0;
          }
        }
        const du = ally.u - ou,
          dv = ally.v - ov,
          dd = Math.hypot(du, dv);
        ally.mov = dd > 0.002;
        ally.ph += dd * 6.2;
        if (Math.abs(du - dv) > 0.004) ally.flip = du - dv < 0;
        if (Math.abs(du + dv) > 0.004) ally.back = du + dv < 0;
      }
    }
    if (!B) {
      // 펫은 주인공 곁을 따라다니되, 벽 속이나 높이가 다른 바닥으로는 가지 않음
      const f = P.flip ? 1 : -1,
        h = s0.z(P.u, P.v),
        side = [f * 0.5 * (P.back ? -1 : 1) + 0.15, -f * 0.5 + 0.3],
        [du, dv] = [
          side,
          [side[0], -side[1]],
          [-side[0], side[1]],
          [0.6, 0],
          [-0.6, 0],
          [0, 0.6],
          [0, -0.6],
        ].find(([a, b]) => wd.free(P.u + a, P.v + b) && Math.abs(s0.z(P.u + a, P.v + b) - h) < 30) || [0, 0],
        tu = P.u + du,
        tv = P.v + dv;
      if (Math.abs(s0.z(pet.u, pet.v) - h) > 34) [pet.u, pet.v] = [P.u, P.v];
      pet.u += (tu - pet.u) * Math.min(1, dt * 4);
      pet.v += (tv - pet.v) * Math.min(1, dt * 4);
    }
    const port = W / H < 0.8,
      zt = mode === 'title' ? (port ? 1 : 1.05) : B ? 1.35 : busy && !$('talk').hidden ? 1.12 : 1,
      at0 = mode === 'title' ? 0.62 : B ? (port ? 0.36 : 0.42) : 0.54;
    zoom += (zt - zoom) * Math.min(1, dt * 5);
    anc += (at0 - anc) * Math.min(1, dt * 5);
    const s = sBase * zoom,
      vw = W / s,
      vh = H / s,
      [bx, by, bw, bh] = s0.box;
    const T0 = pr(7, 6);
    let lx = mode === 'title' ? T0[0] : P.x + (B ? B.gap / 2 : 0),
      ty = (mode === 'title' ? T0[1] : P.y - 24) - vh * anc;
    if (look && mode === 'play' && !B) {
      const q = pr(...look);
      lx = q[0];
      ty = q[1] - 50 - vh * 0.5;
    } else if (mode === 'play' && !B && $('talk').hidden && bh > vh * 0.8)
      ty = Math.max(by - vh * 0.1, Math.min(ty, by + bh - vh * 0.88));
    if (P.snap) {
      cx = lx;
      cy = ty;
      P.snap = 0;
    } else {
      cx += (lx - cx) * Math.min(1, dt * 6);
      cy += (ty - cy) * Math.min(1, dt * 6);
    }
    shake *= 0.86;
    const jx = calm ? 0 : (Math.random() - 0.5) * shake,
      jy = calm ? 0 : (Math.random() - 0.5) * shake;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = '#171116';
    g.fillRect(0, 0, W, H);
    g.setTransform(DPR * s, 0, 0, DPR * s, (-(cx - vw / 2) * s + jx) * DPR, (-cy * s + jy) * DPR);
    g.drawImage(wd.ground, bx, by, bw, bh);
    const rooted = S0.sq === 1 && S0.scene === 'library' && mode === 'play';
    if (rooted) ROOTS.floor();
    sun += ((B?.gone ? 1 : 0) - sun) * Math.min(1, dt * (B?.gone ? 3.2 : 5));
    if (B && sun > 0.01) sunPool();
    // 가구는 정해진 순서로, 움직이는 것은 앞뒤를 따져 사이에 끼워 그림
    const D = [],
      vis = (x, y, w, h) => x + w > cx - vw / 2 && x - w < cx + vw / 2 && y > cy - 30 && y - h < cy + vh + 30;
    if (mode !== 'make')
      for (const o of objs()) {
        if (B && (o.mob || o.fog)) continue;
        const q = pr(o.u, o.v, s0.z(o.u, o.v));
        o.x = q[0];
        o.y = q[1];
        if (o.hid) continue;
        if (
          B &&
          Math.abs(q[0] - P.x - B.gap / 2) < B.gap + (B.ally ? 40 : 0) &&
          Math.abs(q[1] - P.y) < (B.ally ? 110 : 70)
        )
          continue;
        D.push([
          o.u,
          o.v,
          () =>
            at(o.x, o.y, 1, 1, () => {
              if (o.still) ROOTS.knot();
              else if (o.fog) fogDraw(o);
              else if (o.mob) {
                HSH(o.mob === 'boss' ? 34 : 26);
                mob(o.mob);
              } else {
                if (/owl|lumi|merca|smith|bran|toby|lina|^sell/.test(o.id)) HSH(12);
                else if (!o.deco) HSH(20, 0.35);
                o.d();
              }
            }),
        ]);
      }
    if (rooted)
      for (const r of ROOTS.hang)
        if (!B || Math.abs(pr(r.u, r.v)[0] - P.x - B.gap / 2) > 175 || Math.abs(pr(r.u, r.v)[1] - P.y) > 80)
          D.push([r.u, r.v, () => ROOTS.one(r)]);
    if (B && !B.gone)
      for (const f of B.foes) {
        if (f.hp <= 0 && f.flash <= 0) continue;
        const eu = P.u + (B.gap + f.dx) / 2 / C + f.dy / 2 / Q2,
          ev = P.v - (B.gap + f.dx) / 2 / C + f.dy / 2 / Q2;
        D.push([
          eu,
          ev,
          () =>
            at(
              P.x + B.gap + f.dx + f.kick,
              P.y + f.dy - lift(f),
              f.k === 'giant'
                ? 1
                : B.foes[1]?.k === 'giant'
                  ? 0.62
                  : B.foes.length > 1
                    ? 0.74
                    : /^giant/.test(f.k)
                      ? 0.85
                      : 1,
              f.k === 'giant'
                ? 1
                : B.foes[1]?.k === 'giant'
                  ? 0.62
                  : B.foes.length > 1
                    ? 0.74
                    : /^giant/.test(f.k)
                      ? 0.85
                      : 1,
              () => {
                HSH(f.k === 'boss' ? 34 : 26);
                if (f.k === 'giant') ROOTS.crown();
                if (f.flash > 0 && Math.sin(now * 50) > 0) g.globalAlpha = 0.5;
                mob(f.k, B.mad, f.kick < -3);
                g.globalAlpha = 1;
              },
            ),
          1,
        ]);
      }
    if (mode === 'play')
      D.push([
        P.u,
        P.v,
        () =>
          at(P.x + P.hop + (B?.away || 0), P.y, 1, 1, () => {
            HSH(11.5);
            if (P.hurt > 0 && Math.sin(now * 50) > 0) g.globalAlpha = 0.55;
            hero({
              flip: P.flip,
              back: P.back,
              ph: P.ph,
              mov: P.mov || B?.away < 0,
              cast: Math.max(0, P.cast),
              look: S0.hair,
              arm: S0.wp,
            });
            g.globalAlpha = 1;
          }),
        B,
      ]);
    if (mode === 'play' && (B ? B.ally : walking())) {
      const w = B?.ally || 'orr',
        [dx, dy] = [-23, -30],
        u = B ? P.u + dx / 2 / C + dy / 2 / Q2 : ally.u,
        v = B ? P.v - dx / 2 / C + dy / 2 / Q2 : ally.v,
        q = B ? [P.x + dx, P.y + dy] : pr(u, v, s0.z(Math.max(0.1, u), Math.max(0.1, v)));
      ally.x = q[0];
      ally.y = q[1];
      D.push([
        u,
        v,
        () =>
          at(
            q[0] +
              (B?.away || 0) +
              (ally.cast > 0 ? 10 * Math.sin(Math.min(1, (1.1 - ally.cast) * 4) * 1.57) : 0),
            q[1],
            1,
            1,
            () => {
              HSH(13);
              if (B && ally.cast > 0) {
                halo(w === 'orr' ? 44 : 30, w === 'orr' ? -48 : -36, 26, '#fff0a8aa');
                sprite(w + 'Cast');
              } else if (ally.mov && !B)
                sprite(ally.back ? 'orrBack' : 'orr', { flip: ally.flip, lean: 0.02, ph: ally.ph * 0.62 });
              else sprite(ally.back && !B ? 'orrBack' : w, { flip: !B && ally.flip, sq: breathe(3) });
            },
          ),
        B,
      ]);
    }
    if (S0.q >= 2 && mode === 'play') {
      const u = B ? P.u - 0.45 : pet.u,
        v = B ? P.v + 0.45 : pet.v,
        q = pr(u, v, s0.z(Math.max(0.1, u), Math.max(0.1, v)));
      D.push([
        u,
        v,
        () =>
          at(q[0] + (B?.away || 0), q[1], 1, 1, () => {
            const mv = B?.away < 0 || Math.abs(u - pet.lu) + Math.abs(v - pet.lv) > 0.004;
            if (mv && !B) pet.f = u - pet.lu - (v - pet.lv) < 0;
            if (B) pet.f = B.away < 0 && P.flip;
            pet.lu = u;
            pet.lv = v;
            HSH(9, 0.36);
            pet.ph = (pet.ph || 0) + dt * 13;
            petDraw({ k: S0.pt, flip: pet.f, mov: mv, ph: pet.ph });
          }),
        B,
      ]);
    }
    const slot = D.map((d) => {
      let i = 0;
      wd.ps.forEach((p, k) => {
        // 화면에서 좌우로 겹치는 가구하고만 앞뒤를 따짐
        const m = (d[0] - d[1]) * C;
        if (m + 42 < (p.u - p.v - p.d) * C || m - 42 > (p.u + p.w - p.v) * C) return;
        // 계단 위와 계단참에 선 것은 계단보다 늘 나중에 그림 (발이 계단 밑으로 들어가지 않게)
        if (inFront(d[0], d[1], p) || (p.k === 'steps' && s0.z(d[0], d[1]) > 0)) i = k + 1;
      });
      return [d[3] ? wd.ps.length : i, d[0] + d[1], d[2]]; // 싸우는 동안 주인공, 펫, 동료, 몬스터는 가구에 가려지지 않음
    }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let di = 0;
    if (ripple) {
      ripple.l -= dt;
      if (ripple.l <= 0) ripple = null;
      else {
        const k = 1 - ripple.l / 0.5;
        g.globalAlpha = (1 - k) * 0.9;
        st('#f5dfa6', 1.4, op(ripple.x, ripple.y, 4 + 13 * k, 2 + 6.5 * k));
        g.globalAlpha = 1;
      }
    }
    Magic.step(dt);
    for (let i = 0; i <= wd.ps.length; i++) {
      if (B && i === wd.ps.length) {
        // 싸울 때 캐릭터는 가구보다 나중에 그리므로, 어둠과 바닥 마법진은 그 사이에 둠
        while (di < slot.length && slot[di][0] < i) slot[di++][2]();
        Magic.veil(cx - vw, cy - vh, vw * 2, vh * 3);
        if (B.go && !B.cut) Magic.aura(P.x, P.y, S0.house);
        Magic.draw(0);
      }
      while (di < slot.length && slot[di][0] <= i) slot[di++][2]();
      const p = wd.ps[i];
      if (!p) break;
      const q = pr(p.u, p.v, p.z),
        S1 = spr(p.p),
        x = q[0] + S1.x0,
        y = q[1] + S1.y0;
      if (x > cx + vw / 2 || x + S1.ww < cx - vw / 2 || y > cy + vh || y + S1.hh < cy) continue;
      const hide =
        mode === 'play' &&
        !/steps|bal|rail/.test(p.k) &&
        !inFront(P.u, P.v, p) &&
        (p.k === 'pillar'
          ? Math.abs(q[0] - P.x) < 20 && q[1] - P.y < 170 && q[1] > P.y
          : P.x > x + 20 && P.x < x + S1.ww - 20 && y + 20 < P.y && q[1] + p.d * Q2 > P.y);
      p.a = (p.a ?? 1) + ((hide ? 0.38 : 1) - (p.a ?? 1)) * Math.min(1, dt * 9);
      g.globalAlpha = p.a;
      const sh = rooted && p.k === 'shelf' && ROOTS.push[p.u + ',' + p.v];
      if (sh) {
        // 뿌리에 밀려 기운 책장. 바닥 가운데를 축으로 기울임
        const e = ROOTS.grow(ROOTS.k, 0.3, 0.8),
          ax = q[0] + ((p.w - p.d) * C) / 2,
          ay = q[1] + ((p.w + p.d) * Q2) / 2;
        g.save();
        g.translate(ax + sh[0] * e, ay + sh[1] * e);
        g.rotate(sh[2] * e);
        g.drawImage(S1.c, x - ax, y - ay, S1.ww, S1.hh);
        g.restore();
      } else g.drawImage(S1.c, x, y, S1.ww, S1.hh);
      g.globalAlpha = 1;
    }
    if (B) Magic.draw(1);
    if (!calm) {
      g.fillStyle = '#fff0c4';
      for (let i = 0; i < 26; i++) {
        const x = bx + rnd(i) * bw + Math.sin(now * 0.4 + i) * 16,
          y = by + ((rnd(i + 9) * bh - now * 5 * (0.5 + rnd(i + 2)) + bh * 9) % bh);
        g.globalAlpha = 0.16 + 0.16 * Math.sin(now * 1.4 + i * 2);
        g.fillRect(x, y, 1.5, 1.5);
      }
      g.globalAlpha = 1;
    }
    if (B && !B.gone && B.foes.length > 1)
      for (const f of B.foes) {
        if (f.hp <= 0) continue;
        const x = P.x + B.gap + f.dx,
          y = P.y + f.dy + 7;
        rr('#1d1520', x - 19, y, 38, 6);
        rr(f === B.now ? '#e0606c' : '#a06a70', x - 18, y + 1, (36 * f.hp) / f.max, 4);
        if (f === B.now)
          S(`M${x - 5} ${y - 21 - MOB[f.k].t * 0.74 + Math.sin(now * 5) * 2}h10l-5 7Z`, '#f5dfa6', { lw: 1 });
      }
    if (mode === 'play' && !B && $('talk').hidden)
      for (const o of objs()) {
        if (o.fog || o.deco) continue;
        if (o.w != null && !S0.wd.includes(o.w)) {
          ask1(o.x, o.y - (o === P.near ? o.h + 14 : o.h * 0.62), o.w); // 가까이 가면 이름표 위로
        }
        const h = o.mob ? MOB[o.mob].t : o.h;
        if (!vis(o.x, o.y, 90, h + 60)) continue;
        const on = o === P.near;
        if (!o.nl && (!o.hid || on || mark(o.id)))
          label(o.mob ? MOB[o.mob].n : o.n, o.x, o.hid ? o.y - h : o.y + 12, on);
        if (mark(o.id) && !busy) bang(o.x, o.y - h - (o.hid && !o.nl ? 14 : 4) - (o.nl ? 18 : 0));
      }
    P.cast -= dt;
    ally.cast -= dt;
    P.hurt -= dt;
    P.hop *= 0.85;
    if (B) {
      for (const f of B.foes) {
        f.flash -= dt;
        f.kick *= 0.85;
      }
    }
    if (B && sun > 0.01) sunBeam(cy);
    parts = parts.filter((p) => (p.l -= dt) > 0);
    for (const p of parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g ?? 120) * dt;
      g.globalAlpha = Math.min(1, p.l * 2.5);
      if (p.t) {
        g.font = `700 ${p.r}px ${FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.lineWidth = 2.6;
        g.strokeStyle = '#2b2027';
        g.strokeText(p.t, p.x, p.y);
        g.fillStyle = p.c;
        g.fillText(p.t, p.x, p.y);
      } else if (p.d) el(p.x, p.y, p.r, p.r * 0.8, p.c);
      else star(p.x, p.y, p.r * 0.7, p.c);
      g.globalAlpha = 1;
    }
    floats = floats.filter((p) => (p.l -= dt) > 0);
    for (const p of floats) {
      p.y -= 16 * dt;
      g.globalAlpha = Math.min(1, p.l * 2);
      g.lineWidth = 3.4;
      g.strokeStyle = '#1d1520';
      g.lineJoin = 'round';
      g.font = `700 ${p.z}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.strokeText(p.s, p.x, p.y);
      g.fillStyle = p.c;
      g.fillText(p.s, p.x, p.y);
      g.globalAlpha = 1;
    }
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = vig();
    g.fillRect(0, 0, W, H);
    Magic.screen(W, H);
    if (capT > 0) {
      capT -= dt;
      g.globalAlpha = Math.min(1, capT, (2.4 - capT) * 3);
      tx(capS, W / 2, H * 0.27, Math.min(24, (W * 0.94) / capS.length), '#f5dfa6');
      st('#c9a55a', 1, `M${W / 2 - 70} ${H * 0.27 + 22}h140`);
      g.globalAlpha = 1;
    }
    if (B?.qed > 0) cutIn(dt);
    if (B?.cut > 0) ultCut(dt);
    if (mode === 'play') hudArt();
    if (!$('stage').hidden) stage();
  }
  /* ---------- 승리 햇살: 천장 창에서 비스듬히 들어와 주인공과 펫(함께 싸운 인물) 자리에 떨어짐 ---------- */
  let sun = 0,
    beamC = null;
  const SUN = { w: 78, h: 30, lean: 0.34 }; // 바닥에 닿는 타원의 반지름과 빛이 기운 정도
  const sunAt = () => [P.x - 14, P.y - (B.ally ? 12 : 2)]; // 두(세) 캐릭터의 한가운데
  // 바닥에 고인 빛. 가구와 캐릭터보다 먼저 그려 발밑에 깔림
  function sunPool() {
    const [x, y] = sunAt(),
      pool = (k, a, c) => {
        g.save();
        g.translate(x, y);
        g.scale(1, SUN.h / SUN.w);
        g.globalAlpha = a * sun;
        g.fillStyle = RG(0, 0, SUN.w * k, c, c.slice(0, 7) + '00');
        g.beginPath();
        g.arc(0, 0, SUN.w * k, 0, TAU);
        g.fill();
        g.restore();
      };
    g.save();
    g.globalCompositeOperation = 'lighter';
    pool(1.55, 0.5, '#8a5a1c');
    pool(1, 0.75, '#d8a24a');
    g.restore();
  }
  // 빛줄기 한 벌을 한 번만 그려 두고 기울여서 씀
  function beamArt() {
    const c = document.createElement('canvas'),
      w = 320,
      h = 512;
    c.width = w;
    c.height = h;
    const t = c.getContext('2d');
    t.globalCompositeOperation = 'lighter';
    for (const [x, q, a] of [
      [160, 150, 0.3],
      [92, 34, 0.34],
      [138, 52, 0.42],
      [190, 30, 0.38],
      [226, 46, 0.32],
      [164, 14, 0.4],
    ]) {
      const l = t.createLinearGradient(x - q, 0, x + q, 0);
      l.addColorStop(0, '#ffd98000');
      l.addColorStop(0.5, `rgba(255,232,168,${a})`);
      l.addColorStop(1, '#ffd98000');
      t.fillStyle = l;
      t.fillRect(x - q, 0, q * 2, h);
    }
    // 바닥 쪽은 타원을 따라 부드럽게 사라짐
    t.globalCompositeOperation = 'destination-in';
    const v = t.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, '#000b');
    v.addColorStop(0.62, '#000f');
    v.addColorStop(0.86, '#000a');
    v.addColorStop(1, '#0000');
    t.fillStyle = v;
    t.fillRect(0, 0, w, h);
    return c;
  }
  function sunBeam(top) {
    beamC ||= beamArt();
    const [x, y] = sunAt(),
      foot = y + SUN.h * 0.8,
      h = foot - top + 40, // 화면 맨 위보다 조금 더 위에서 내려옴
      calmT = calm ? 0 : now;
    // 둘레를 살짝 어둡게 해서 빛이 떨어지는 자리가 또렷해짐
    g.save();
    g.globalAlpha = 0.5 * sun;
    g.fillStyle = (() => {
      const q = g.createRadialGradient(x, y - 26, 50, x, y - 26, 230);
      q.addColorStop(0, '#120a1000');
      q.addColorStop(1, '#120a10');
      return q;
    })();
    g.fillRect(x - 1500, y - 1500, 3000, 3000);
    g.restore();
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [k, a, d] of [
      [1, 0.44, 0],
      [0.72, 0.24, 1.7],
    ]) {
      const w = SUN.w * 2.3 * k * (0.55 + 0.45 * sun);
      g.save();
      g.transform(1, 0, -SUN.lean, 1, x + Math.sin(calmT * 0.7 + d) * 3, foot);
      g.globalAlpha = a * sun * (0.88 + 0.12 * Math.sin(calmT * 1.9 + d * 2));
      g.drawImage(beamC, -w / 2, -h, w, h);
      g.restore();
    }
    // 빛 속에서 천천히 떠오르는 먼지
    for (let i = 0; i < 22; i++) {
      const p = (rnd(i * 7 + 2) + calmT * (0.05 + rnd(i) * 0.06)) % 1,
        b = foot - 12 - p * 190,
        a = x + (rnd(i * 3 + 1) - 0.5) * SUN.w * 1.5 + (foot - b) * SUN.lean + Math.sin(calmT + i) * 4;
      g.globalAlpha = sun * Math.sin(p * Math.PI) * (0.5 + 0.5 * Math.sin(calmT * 2.4 + i * 1.9));
      star(a, b, 1.4 + rnd(i + 40) * 2, '#ffe9ad', 0.01);
    }
    g.restore();
  }
  let vg,
    vk = '';
  const vig = () => {
    if (vk !== W + 'x' + H) {
      vk = W + 'x' + H;
      vg = g.createRadialGradient(
        W / 2,
        H * 0.5,
        Math.min(W, H) * 0.42,
        W / 2,
        H * 0.5,
        Math.hypot(W, H) * 0.6,
      );
      vg.addColorStop(0, '#120a1000');
      vg.addColorStop(1, '#120a1080');
    }
    return vg;
  };
  /* ---------- 함께 싸우는 인물: 매쓰로드(퀘스트), 루미(연습) ---------- */
  const ally = { u: 0, v: 0, x: 0, y: 0, ph: 0, cast: 0, flip: 0, back: 0, mov: false, trail: [] };
  const regroup = () => {
    // 장소가 바뀌거나 전투가 끝나면 주인공 옆에서 다시 시작
    const w = build(S0.scene);
    [ally.u, ally.v] = [
      [P.u - 0.9, P.v],
      [P.u, P.v - 0.9],
      [P.u + 0.9, P.v],
      [P.u, P.v + 0.9],
    ].find(([a, b]) => w.free(a, b)) || [P.u, P.v];
    ally.trail = [];
    ally.back = 0;
    ally.flip = 0;
  };
  const QED = 3.43; // 음악 qed.mp3에서 마지막 화음이 내리치는 때(초)
  function cutIn(dt) {
    B.qed -= dt;
    const t = QED - B.qed,
      a = Math.min(1, t * 5, B.qed * 4),
      h = Math.min(H * 0.36, 330),
      y = H * 0.17,
      sl = calm ? 0 : (1 - Math.min(1, t * 3.2)) ** 3;
    g.save();
    g.globalAlpha = a;
    g.fillStyle = '#120a10b0';
    g.fillRect(0, 0, W, H);
    g.beginPath();
    g.moveTo(0, y + 22);
    g.lineTo(W, y);
    g.lineTo(W, y + h - 22);
    g.lineTo(0, y + h);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = G(0, y, W, y + h, '#2a2140', '#6a4f8c');
    g.fillRect(0, y, W, h);
    g.strokeStyle = '#f5dfa633';
    g.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const q = y + ((i * 47) % h),
        x = (((i * 131 - (calm ? 0 : t * 900)) % (W + 200)) + W + 200) % (W + 200);
      g.beginPath();
      g.moveTo(x - 200, q);
      g.lineTo(x - 60, q - 6);
      g.stroke();
    }
    const im = IMG[FIELD.orrCast.f];
    if (usable(im)) {
      const z = (h * 1.28) / im.naturalHeight,
        x = Math.min(W * 0.34, W / 2 - 40) - im.naturalWidth * z * 0.5 - sl * W;
      drawScaled(im, x, y + 6, im.naturalWidth * z, im.naturalHeight * z);
    }
    g.restore();
    g.strokeStyle = '#e8c878';
    g.lineWidth = 3;
    g.stroke();
    // 음악의 박(0.43초)에 맞춰 한 글자씩
    const n = Math.floor((t - 1.28) / 0.4286);
    if (n > 0) {
      const s = ['Q.', 'Q.E.', 'Q.E.D.'][Math.min(2, n - 1)],
        k = Math.min(1, (t - 1.28 - Math.min(3, n) * 0.4286) * 6),
        z = Math.min(58, W * 0.135) * (calm ? 1 : 1.6 - 0.6 * k);
      g.globalAlpha = a;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      g.strokeStyle = '#1d1520';
      g.lineWidth = 8;
      g.font = `700 ${z}px 'Gowun Batang',serif`;
      const x = W - 16 - g.measureText('Q.E.D.').width;
      g.strokeText(s, x, y + h - 44);
      g.fillStyle = '#f8e6b0';
      g.fillText(s, x, y + h - 44);
      if (n > 2) {
        g.textAlign = 'right';
        g.font = `700 15px 'Gothic A1',sans-serif`;
        g.lineWidth = 5;
        g.strokeText('이것으로 증명은 끝났네', W - 18, y + h - 20);
        g.fillText('이것으로 증명은 끝났네', W - 18, y + h - 20);
      }
    }
    g.restore();
  }
  // 정답을 맞힌 뒤 이어지는 동료의 차례. 매쓰로드는 연속 정답 수에 따라 스킬이 달라짐
  async function allyTurn() {
    const say1 = (s, c = '#f5dfa6') => float(s, P.x + B.gap / 2, up(116), c, 17);
    const strike = async (f, d, gap) => {
      f.hp -= d;
      f.flash = 0.3;
      f.kick = 18;
      shake = 8;
      sfx.hit();
      foeBar();
      const [x, y, z] = body(f);
      Magic.hit(x, y, 3, Math.min(1.9, 0.7 + d / 80), z - y);
      sfx.boom(1, 0.7);
      float(d, P.x + B.gap + f.dx, P.y + f.dy - 66, '#f5dfa6', 19);
      await wait(gap);
    };
    ally.cast = 1.1;
    const wand = () => (B.ally === 'orr' ? [ally.x + 52, ally.y - 49] : [ally.x + 34, ally.y - 37]);
    if (B.ally === 'lumi') {
      const h = Math.round(maxHp() * (S0.tr >= 15 ? 0.18 : 0.12));
      S0.hp = Math.min(maxHp(), S0.hp + h);
      say1('루미의 빛의 손');
      Magic.dark(0.3, 0.9);
      Magic.cast(3, ally.x, ally.y, wand, 0.8);
      Magic.swirl(wand(), [P.x, up(30)], 9, 0.7, 3);
      Magic.floor(3, P.x, P.y, 40, 0.9, 0.2);
      sfx.cast(2);
      float('+' + h, P.x, up(76), '#c9f0b0', 15);
      hud();
      return wait(900);
    }
    // 교장 선생님이 나설 때는 배경음악을 낮추고 웅장한 곡을 냄. 곡마다 내리치는 순간에 맞춰 공격함
    const grand = (k, s) => {
      if (Music.sting(k, S0.mv / 6.5)) Music.duck(s);
      else sfx.up();
    };
    if (B.run >= 3) {
      setTune('none');
      B.qed = QED;
      grand('qed', 0);
      await wait(QED * 1000);
      shake = 30;
      sfx.hit();
      Magic.dark(0.6, 2.4);
      Magic.blink(0.45, '#fff3d0');
      Magic.floor(3, P.x + B.gap * 0.6, P.y, 150, 2.6);
      for (const f of alive()) {
        const [x, y, z] = body(f);
        Magic.pillar(x, z, 3, 62, 1.6);
        Magic.hit(x, y, 3, 2.3, z - y);
        float(f.hp + 999, P.x + B.gap + f.dx, P.y + f.dy - 70, '#fff0a8', 24);
        f.hp = 0;
        f.flash = 0.7;
      }
      foeBar();
      await wait(1700);
      // 마지막 화음에 맞춰 별빛이 한 번 더 터짐
      shake = 8;
      for (const x of [P.x, ally.x, P.x + B.gap]) {
        Magic.ring(x, P.y, 70, Magic.C[3], 0.8);
        Magic.spark(x, P.y - 40, 22, [Magic.C[3], Magic.D[3]], 170);
      }
      return wait(900);
    }
    if (B.run === 1) {
      grand('cast1', 2.5);
      say1('등식의 저울');
      const f = B.now.hp > 0 ? B.now : alive()[0],
        [x, , z] = body(f);
      Magic.dark(0.5, 1.6);
      Magic.cast(3, ally.x, ally.y, wand, 1.1);
      Magic.scales(x, body(f)[1], z);
      await wait(560);
      ally.cast = 1.1;
      await wait(300);
      Magic.blink(0.22, '#fff3d0');
      await strike(f, 60 + 2 * B.took, 1100);
      return;
    }
    grand('cast2', 3.3);
    say1('무한급수');
    Magic.dark(0.5, 2.6);
    Magic.cast(3, ally.x, ally.y, wand, 2.2);
    await wait(560);
    ally.cast = 1.1;
    await wait(100);
    const row = alive();
    // 별빛 창이 반씩 작아지며 차례로 날아감. 닿는 때가 음악의 타격과 맞음
    for (let i = 0; i < 5; i++)
      Magic.lance(wand(), body(row[i % row.length]), 3, 1.9 * 0.74 ** i, 0.2, i * 0.23, 30 - i * 12);
    await wait(200);
    for (let d = 80, i = 0; d >= 5; d /= 2, i++) {
      const l = alive();
      if (!l.length) break;
      ally.cast = 1.1;
      await strike(l[i % l.length], d, 230);
    }
    say1('아무리 더해도 160을 넘지 않지', '#fff6e0');
    await wait(900);
  }
  const objs = () =>
    SC[S0.scene].o.filter((o) =>
      o.pet
        ? !S0.pts.includes(o.pet)
        : o.still
          ? S0.sq === 1
          : /^pg/.test(o.id)
            ? S0.rq[1] === 1 && !S0.dead.includes(o.id)
            : o.fog
              ? S0.books && S0.sq !== 1 && now > (o.back || 0) // 뿌리가 뒤덮은 동안에는 안개구름이 숨음
              : !gone(o),
    );

  /* ---------- 안개구름: 몬스터는 보이지 않고, 떠도는 구름에 닿아야 무엇이 있는지 알 수 있음 ---------- */
  const cleared = () => ['m0', 'm1', 'm2'].filter((x) => S0.dead.includes(x)).length;
  let hintT = 0,
    quiet = 0; // 구름 호루라기가 듣는 때까지
  const hint = (s) => {
    if (now < hintT) return;
    hintT = now + 4;
    float(s, P.x, P.y - 84, '#f5dfa6', 13);
  };
  function drift(dt) {
    const w = build(S0.scene);
    for (const o of objs()) {
      if (!o.fog || o.still) continue;
      o.hu ??= o.u;
      o.hv ??= o.v;
      const d = Math.hypot(P.u - o.u, P.v - o.v),
        see = d < 3.4 && now > (o.calm || 0) && now > quiet;
      if (see && !o.see) float('!', P.x, P.y - 78, '#ffb09a', 22);
      o.see = see;
      if (!see && (!(now < o.next) || Math.hypot(o.tu - o.u, o.tv - o.v) < 0.2)) {
        o.next = now + 2 + Math.random() * 3;
        o.tu = o.hu + (Math.random() - 0.5) * 7;
        o.tv = o.hv + (Math.random() - 0.5) * 3.4;
      }
      const a = see ? P.u : o.tu,
        b = see ? P.v : o.tv,
        l = Math.hypot(a - o.u, b - o.v) || 1,
        v = ((see ? 1.7 : 0.8) * dt) / l,
        nu = o.u + (a - o.u) * v,
        nv = o.v + (b - o.v) * v;
      if (w.free(nu, nv)) [o.u, o.v] = [nu, nv];
      else if (w.free(nu, o.v)) o.u = nu;
      else if (w.free(o.u, nv)) o.v = nv;
      else o.next = 0;
    }
  }
  const calmFog = () => {
    for (const o of SC[S0.scene].o)
      if (o.fog) {
        if (o.hu) [o.u, o.v] = [o.hu, o.hv];
        o.calm = now + 2.5;
      }
  };
  let puff;
  function fogDraw(o) {
    puff ??= ['#6d6288', '#3d3452'].map((c) =>
      onto(64, 64, 2, () => {
        halo(32, 32, 32, c + 'cc');
        halo(32, 32, 20, c + '88');
      }),
    );
    HSH(o.still ? 40 : 24, 0.35);
    const k = o.still ? 1.8 : o.see ? 1.16 : 1,
      t = now * (o.see ? 2.4 : 1);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + t * 0.55,
        x = Math.cos(a) * (9 + (i % 4) * 5) * k,
        y = -25 * k + Math.sin(a * 1.3) * (6 + (i % 3) * 5) * k + Math.sin(t + i) * 2,
        z = (44 + (i % 3) * 9) * k;
      g.globalAlpha = 0.8;
      g.drawImage(puff[i % 2], x - z / 2, y - z / 2, z, z);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const b = Math.max(0, Math.sin(now * 1.7 + i * 2.1));
      halo(
        Math.cos(now + i * 2) * 13,
        -26 + Math.sin(now * 1.3 + i) * 9,
        5,
        b > 0.4 ? '#d9c8ff99' : '#d9c8ff22',
      );
    }
  }
  // 구름 속에 누가 몇 마리 있는지는 닿는 순간 정해짐. 처음 걷는 구름은 정해 둔 수, 다시 생긴 구름은 1~3마리
  function ambush(o) {
    if (o.still) return { id: 'giant', fog: o, foes: ['shroom', 'giant', 'shroom'] };
    // 서고에서는 어느 구름을 걷어도 횟수가 하나씩 줄어듦. 이미 이긴 구름을 또 만나도 남은 차례로 셈
    const left = S0.scene === 'library' && ['m0', 'm1', 'm2'].find((x) => !S0.dead.includes(x)),
      at = left ? SC.library.o.find((x) => x.id === left) : o,
      again = S0.dead.includes(at.id),
      [lo, hi] = again ? [1, 3] : at.fog,
      n = lo + ((Math.random() * (hi - lo + 1)) | 0),
      pool = KINDS.slice(0, [1, 1, 3, 6][Math.min(3, S0.books)]);
    const one = { id: at.id, fog: o, again, step: !!left },
      luck = Math.random(),
      // 전설은 이야기에서 먼저 이겨야 구름에도 나타남
      myth = [S0.sq === 3 && 'giant', S0.q >= 5 && 'boss'].filter(Boolean);
    if (luck < RULE.myth && myth.length) {
      const k = pick(myth),
        m = MOB[k];
      if (k === 'giant') ROOTS.load();
      return {
        ...one,
        again: 0,
        foes: [k],
        ms: [{ ...m, hp: 330 + S0.rank * 20, at: 18 + S0.rank * 0.5, xp: 150, gold: 250 }],
      };
    }
    if (luck < RULE.myth + RULE.rare && S0.books > 1) {
      const l = pool.map((k) => 'x' + k);
      if (S0.q >= 3) l.push('golem', 'giantC', 'giantS');
      return { ...one, again: 0, foes: [pick(l)] };
    }
    return { id: at.id, fog: o, again, step: !!left, foes: Array.from({ length: n }, () => pick(pool)) };
  }
  const burst = (x, y, cs, n = 22) => {
    n = calm ? 6 : n;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU,
        v = 40 + Math.random() * 130;
      parts.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 40,
        l: 0.4 + Math.random() * 0.5,
        r: 3 + Math.random() * 4,
        c: pick(cs),
      });
    }
  };
  // 천장에서 떨어지거나 바닥에서 이는 먼지
  const dust = (x, y, w, n, up = 0) => {
    for (let i = 0; i < (calm ? 4 : n); i++)
      parts.push({
        x: x + (Math.random() - 0.5) * w,
        y: y + (Math.random() - 0.5) * w * 0.4,
        vx: (Math.random() - 0.5) * 40,
        vy: up ? -30 - Math.random() * 90 : 20 + Math.random() * 50,
        g: up ? 190 : 120,
        l: 0.6 + Math.random() * 0.8,
        r: 1.2 + Math.random() * 2.8,
        c: pick(['#8a7660', '#6b5846', '#b09a7c']),
        d: 1,
      });
  };
  // 땅이 울림. s초 동안 커졌다가 잦아듦
  async function rumble(s, big = 15, f) {
    air(s, 70, 110, 1);
    const n = Math.round(s * 10);
    for (let i = 0; i < n; i++) {
      const k = Math.sin(((i + 0.5) / n) * Math.PI) ** 0.6;
      shake = Math.max(shake, big * k);
      if (i % 2 === 0) tone(36 + Math.random() * 16, 0.34, 0.13 * k, 'triangle');
      if (i % 5 === 2) tone(70 + Math.random() * 50, 0.16, 0.05 * k, 'square');
      f?.((i + 1) / n);
      await wait(100);
    }
  }
  const float = (s, x, y, c = '#fff6e0', z = 16) => floats.push({ s, x, y, c, z, l: 1.3 });

  /* ---------- 대화 장면, 아이콘, 작은 지도 ---------- */
  const dim = document.createElement('canvas');
  let speaker = '',
    talking = false,
    cast = [null, true],
    slide = 0;
  const moods = {};
  function stage() {
    const old = g;
    g = $('stage').getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.clearRect(0, 0, W, H);
    if (mode === 'make') {
      const ph = $('make').offsetHeight + 18,
        av = H - ph,
        z = Math.max(0.72, Math.min(av / 330, 1.2));
      g.fillStyle = G(0, 0, 0, H, '#120a1000', '#120a10cc');
      g.fillRect(0, 0, W, H);
      at(W / 2 - 200 * z, W > 800 ? H / 2 - 300 : av - Math.min(av - 8, 430 * z), z, z, () =>
        figure('me', { hair: S0.hair, house: S0.house, make: 1 }),
      );
      g = old;
      return;
    }
    slide = Math.min(1, slide + 0.09);
    const strip = $('talk').offsetHeight,
      base = H - strip,
      z = Math.min((base - 54) / 600, (W * 0.62) / 330, 1.12),
      e = 1 - (1 - slide) ** 3;
    g.fillStyle = G(0, 0, 0, H, '#120a1055', '#120a1022', '#120a10aa');
    g.fillRect(0, 0, W, H);
    const mid = W / 2,
      off = Math.min(W * 0.255, 250 * z + 40);
    const one = (who, o, x, flip, on) => {
      const put = () => {
        g.save();
        g.scale(flip ? -z : z, z);
        g.translate(-200, 0);
        figure(who, { ...o, flip });
        g.restore();
      };
      if (on) {
        g.save();
        g.translate(x, base - 575 * z);
        put();
        g.restore();
        return;
      }
      const w = 460 * z,
        h = 680 * z;
      if (dim.width !== Math.ceil(w * DPR) || dim.height !== Math.ceil(h * DPR)) {
        dim.width = Math.ceil(w * DPR);
        dim.height = Math.ceil(h * DPR);
      }
      const main = g;
      g = dim.getContext('2d');
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, w, h);
      g.save();
      g.translate(w / 2, 20 * z);
      put();
      g.restore();
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#1d152047';
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      g = main;
      g.drawImage(dim, x - w / 2, base - 575 * z - 20 * z + 5, w, h);
    };
    const me = [
        'me',
        { hair: S0.hair, house: S0.house, mood: moods.me },
        mid + off + (1 - e) * 60,
        1,
        speaker === S0.name,
      ],
      np = cast[0] && [cast[0], { mood: moods[cast[0]] }, mid - off - (1 - e) * 60, 0, speaker !== S0.name];
    g.globalAlpha = e;
    const order = speaker === S0.name ? [np, me] : [me, np];
    for (const a of order) if (a) one(...a);
    g = old;
  }
  const ICON = {
    bag() {
      S('M-12-12Q-12-28 0-28Q12-28 12-12', '', { lw: 5, line: DK });
      st('#8a6244', 3, 'M-12-12Q-12-28 0-28Q12-28 12-12');
      S('M-26-14H26L29 20Q29 28 20 28H-20Q-29 28-29 20Z', '#7a563c', {
        lw: 1.6,
        in() {
          g.fillStyle = G(-28, 0, 28, 0, '#fff3d633', '#0000', '#1d101877');
          g.fillRect(-32, -20, 64, 54);
        },
      });
      S('M-28-14H28Q26 8 0 10Q-26 8-28-14Z', '#94694a', { lw: 1.6 });
      S(rp(-5, 2, 10, 13, 2), '#c99a3c', { lw: 1.4 });
    },
    book() {
      at(0, 2, 1.9, 1.9, () => {
        S('M0-4Q-7-9-14-6V6Q-7 3 0 8Q7 3 14 6V-6Q7-9 0-4Z', '#efe3c4', {
          lw: 0.9,
          in() {
            for (let k = 0; k < 3; k++)
              st('#7a6a5899', 0.7, `M-11 ${-2 + k * 2.6}q4-2 9 1M2 ${-1 + k * 2.6}q4-3 9-1`);
          },
        });
        st('#7a5236', 1, 'M0-4V8');
      });
    },
    bar() {
      S(rp(-28, -7, 56, 14, 2), '#7c3b38', {
        lw: 1.6,
        in() {
          rr('#e0a07a66', -28, -7, 56, 4);
        },
      });
    },
    pair() {
      for (const y of [-17, 5])
        S(rp(-28, y, 56, 12, 2), '#7c3b38', {
          lw: 1.6,
          in() {
            rr('#e0a07a66', -28, y, 56, 4);
          },
        });
    },
    comma() {
      const a = IMG[FIELD.comma.f];
      if (usable(a)) g.drawImage(a, 455, 55, 480, 400, -33, -28, 66, 55);
    },
    s0() {
      st(DK, 6, 'M-22 22L12-12');
      st('#cfc9d2', 3, 'M-22 22L12-12');
      S('M27-27L3-17L17-3Z', '#8f4038', { lw: 1.6 });
    },
    s1() {
      S('M-22-22Q0-28 22-22Q24 12 0 27Q-24 12-22-22Z', '#4a5f78', {
        lw: 1.6,
        in() {
          F('#7d94a8', 'M-26-30H0V30H-26Z');
        },
      });
      st('#c99a3c', 2, 'M0-22V22M-18-4H18');
    },
    s2() {
      S('M0-27Q22-24 24-4Q20 22-8 22Q-26 16-22-4Q-10-4 0-27Z', '#56724a', {
        lw: 1.6,
        in() {
          F('#8aa36c', 'M0-30Q-10-4-26-2V26Q0 10 0-30Z');
        },
      });
      st('#e6e0b8', 1.6, 'M-12 15Q2 4 12-13');
    },
  };
  function icon(c, k) {
    const old = g;
    g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    const z = c.width / 70;
    g.setTransform(z, 0, 0, z, c.width / 2, c.height / 2);
    ICON[k]();
    g = old;
  }
  let hudT = 0;
  const mp = $('map').getContext('2d');
  function hudArt() {
    if (now - hudT < 0.1 || B) return;
    hudT = now;
    const old = g,
      s = SC[S0.scene];
    g = mp;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 200, 132);
    const mu = Math.max(...s.poly.map((p) => p[2])),
      mv = Math.max(...s.poly.map((p) => p[3])),
      k = Math.min(186 / (mu + mv), 118 / ((mu + mv) / 2)),
      X = (u, v) => [7 + (u - v + mv) * k, 7 + ((u + v) * k) / 2];
    const q = (a, c, l) => {
      let d = '';
      for (const [i, [u, v]] of [
        [a[0], a[1]],
        [a[2], a[1]],
        [a[2], a[3]],
        [a[0], a[3]],
      ].entries()) {
        const p = X(u, v);
        d += (i ? 'L' : 'M') + p[0] + ' ' + p[1];
      }
      S(d + 'Z', c, { lw: l ? 1.4 : 0, line: '#d8ccb0aa' });
    };
    for (const a of s.poly) q(a, '#4a3f3acc', 1);
    for (const a of s.poly) q(a, '#5e5148');
    for (const p of build(S0.scene).ps)
      if (p.w > 0.6 && !/bal|rail/.test(p.k))
        q([p.u, p.v, p.u + p.w, p.v + p.d], p.k === 'steps' ? '#8f4a40' : '#2c2226');
    for (const a of s.walk) if (a[2] - a[0] > 4) q(a, '#7a6a5a');
    for (const o of objs())
      if (mark(o.id)) {
        const p = X(o.u, o.v);
        star(p[0], p[1], 9 + Math.sin(now * 4), '#e0b04c', 1.2);
      }
    const p = X(P.u, P.v);
    S(op(p[0], p[1], 5), '#d8574a', { lw: 1.6, line: '#fff' });
    g = old;
  }

  /* ---------- 상태 표시, 대화 ---------- */
  const GOAL = [
    '매쓰로드 교장 선생님께 인사하기',
    '오른쪽 복도의 루미 만나기',
    '옛 서고에서 등호 조각 찾기',
    '시계탑 꼭대기로 올라가기',
    '모순에게서 남은 조각 되찾기',
    '1화 끝! 루미와 별빛 수련하기',
  ];
  function hud() {
    $('who').textContent = S0.name;
    $('lvl').textContent = B ? `${Math.max(0, S0.hp)} / ${maxHp()}` : 'Lv.' + S0.rank;
    $('hp').style.width = Math.max(0, (S0.hp / maxHp()) * 100) + '%';
    $('quest').textContent =
      S0.q === 2 && S0.scene === 'library' && S0.books && cleared() < 3
        ? `안개구름 걷어 내기 ${cleared()} / 3`
        : GOAL[S0.q === 3 && S0.scene === 'tower' ? 4 : S0.q];
    $('quest2').textContent = offer()
      ? '함께 퀘스트: 매쓰로드 교장과 이야기하기'
      : S0.sq === 1
        ? S0.scene === 'library'
          ? '함께 퀘스트: 뿌리를 따라 굵게 엉킨 곳 찾기'
          : '함께 퀘스트: 옛 서고로 가기'
        : S0.sq === 2
          ? '함께 퀘스트: 중앙 홀로 돌아가기'
          : S0.rq[1] === 1 && S0.pg < 3 && S0.scene === 'library'
            ? `부탁: 풀이 쪽지 찾기 ${S0.pg} / 3`
            : news()
              ? '게시판에서 부탁을 확인해 보세요'
              : '';
    $('quest2').hidden = !!B;
    $('quest').hidden = !!B;
    $('gold').textContent = `금화 ${S0.gold.toLocaleString()}`;
    $('gold').hidden = !!B;
    document.body.classList.toggle('fighting', !!B);
  }
  let typing;
  // 받침이 있으면 '아', 없으면 '야'를 붙여 부름
  const call = () => {
    const c = S0.name.charCodeAt(S0.name.length - 1) - 0xac00;
    return S0.name + (c >= 0 && c < 11172 ? (c % 28 ? '아' : '야') : '');
  };
  function say(...ls) {
    busy = true;
    const b = $('talk'),
      n = b.querySelector('b'),
      s = b.querySelector('span');
    cast = [
      ls.find((l) => l[0] !== S0.name)?.[0] || null,
      ls.some((l) => l[0] === S0.name) || mode === 'play',
    ];
    for (const k in moods) delete moods[k];
    slide = 0;
    document.body.classList.add('talking');
    return new Promise(async (done) => {
      b.hidden = false;
      $('stage').hidden = false;
      for (const [who, line, md] of ls) {
        speaker = who;
        if (who !== S0.name) cast[0] = who;
        moods[who === S0.name ? 'me' : who] = md || '';
        n.textContent = who;
        const txt = (Array.isArray(line) ? line[S0.hair] : line)
          .replaceAll('{이름아}', call())
          .replaceAll('{이름}', S0.name);
        let i = 0,
          full = false;
        const end = () => {
          clearInterval(typing);
          full = true;
          talking = false;
          b.querySelector('em').hidden = false;
        };
        s.textContent = '';
        talking = true;
        b.querySelector('em').hidden = true;
        clearInterval(typing);
        typing = setInterval(() => {
          s.textContent = txt.slice(0, ++i);
          if (i >= txt.length) end();
        }, 24);
        await new Promise((r) => {
          b.onclick = () => {
            sfx.tap();
            if (!full) {
              s.textContent = txt;
              end();
            } else r();
          };
        });
      }
      b.onclick = null;
      b.hidden = true;
      $('stage').hidden = true;
      document.body.classList.remove('talking');
      busy = false;
      done();
    });
  }
  function sheet(html, ok = '닫기') {
    busy = true;
    const d = $('sheet'),
      b = d.querySelector('.in');
    b.innerHTML = html + `<button class="btn go" id="shok">${ok}</button>`;
    d.hidden = false;
    b.scrollTop = 0;
    return new Promise(
      (r) =>
        ($('shok').onclick = () => {
          sfx.tap();
          d.hidden = true;
          busy = !!B;
          r();
        }),
    );
  }
  const bookHTML = (t) => `<h3>${t.n}</h3><p>${T(t.mean)}</p><p>${T(t.ex)}</p>`;
  const fade = async (f, hold = 60) => {
    $('fade').style.opacity = 1;
    await wait(calm ? 0 : 240);
    f();
    await wait(hold);
    $('fade').style.opacity = 0;
  };

  /* ---------- 이야기 ---------- */
  async function go(scene, u, v) {
    busy = true;
    sfx.tap();
    const from = S0.scene,
      first = S0.sq === 1 && scene === 'library' && !S0.rg;
    if (S0.sq === 1 && scene === 'library') await Promise.race([ROOTS.load(), wait(6000)]);
    await fade(() => {
      if (first) ROOTS.k = 0;
      S0.scene = scene;
      calmFog();
      P.u = S0.u = u;
      P.v = S0.v2 = v;
      place();
      P.path = [];
      P.want = null;
      P.back = 0;
      P.flip = 0;
      P.snap = 1;
      pet.u = u;
      pet.v = v + 0.7;
      build(scene);
      regroup();
    });
    busy = false;
    hud();
    lastSig = ''; // 장소를 옮기면 늘 저장 지점을 남김
    save();
    caption(SC[scene].t);
    const stir = scene === 'yard' && from === 'library' && offer() && !S0.qk;
    if (first || stir) $('quest2').hidden = true; // 무슨 일이 생길지 미리 알려 주지 않음
    if (first) await sprout();
    if (stir) await quake();
    if (S0.sq === 2 && scene === 'yard') walkEnd();
  }
  // 서고에 들어서자 뿌리가 솟아 책장을 밀어내는 장면
  async function sprout() {
    busy = true;
    setTune('none');
    await wait(900);
    await rumble(0.9, 7);
    look = [ROOTS.u - 1, ROOTS.v];
    await wait(700);
    sfx.hit();
    const [x, y] = pr(ROOTS.u, ROOTS.v);
    await rumble(3, 20, (k) => {
      ROOTS.k = k;
      const a = Math.random() * TAU;
      dust(x + Math.cos(a) * 330 * k, y + Math.sin(a) * 160 * k, 90, 9, 1);
      if (Math.random() < 0.3) sfx.hit();
    });
    ROOTS.k = 1;
    S0.rg = 1;
    await wait(1100);
    look = null;
    await wait(500);
    setTune(null);
    await say(
      [
        S0.name,
        [
          '으악, 바닥에서 뿌리가! 책장이 다 밀려나잖아!',
          '…뿌리예요. 책장을 통째로 밀어내고 있어요.',
          '우와, 저게 전부 뿌리예요? 어디까지 이어진 거지?',
          '하하… 저게 전부 뿌리라고요? 판이 크네요.',
        ],
      ],
      ['매쓰로드 교장', '진동의 정체가 이거였군. 땅속 깊은 곳에서 무언가 깨어났어.'],
      ['에르미', '뿌리가 이만하면… 주인은 대체 얼마나 크다는 거야?'],
      ['매쓰로드 교장', '뿌리를 따라가 보세. 가장 굵게 엉킨 곳에 그 주인이 있을 게야. 내 곁을 떠나지 말게.'],
    );
    busy = false;
    save();
    hud();
  }
  // 등호 조각을 찾아 서고에서 나온 뒤, 학교 전체가 흔들렸다가 멎음
  async function quake(here) {
    S0.qk = 1;
    busy = true;
    ROOTS.load();
    await wait(here ? 100 : 1300);
    setTune('none');
    await wait(500);
    await rumble(2.8, 17, () => dust(P.x + (Math.random() - 0.5) * 240, P.y - 130, 120, 5));
    shake = 0;
    await wait(1300); // 갑자기 조용해짐
    await say(
      [
        S0.name,
        [
          '으앗, 깜짝이야! 방금 학교가 통째로 흔들린 거 맞지?',
          '…멎었다. 지진은 아니야. 학교 전체가 한꺼번에 울렸어.',
          '방금 뭐였지? 땅 밑에서 뭔가 움직인 것 같았어!',
          '어이쿠. 학교가 재채기라도 했나?',
        ],
      ],
      ['에르미', '털이 다 곤두섰어…. 땅속에서 아주 큰 게 꿈틀했다고!'],
    );
    busy = true;
    if (here) return setTune(null);
    // 교장 선생님이 홀에서 걸어옴
    const o = SC.yard.o.find((x) => x.id === 'owl');
    come = 1;
    build(S0.scene);
    [ally.u, ally.v] = [o.u, o.v];
    ally.trail = route(o.u, o.v, P.u, P.v);
    float('!', P.x, P.y - 78, '#ffe0a0', 22);
    setTune(null);
    for (let i = 0; i < 60 && Math.hypot(ally.u - P.u, ally.v - P.v) > 1.5; i++) await wait(100);
    await wait(250);
    await say(
      ['매쓰로드 교장', '{이름아}! 다친 데는 없나?'],
      [
        S0.name,
        [
          '네, 멀쩡해요! 방금 그건 뭐예요, 교장 선생님?',
          '저는 괜찮아요. 교장 선생님, 방금 그 진동은 뭔가요?',
          '괜찮아요! 교장 선생님도 느끼셨어요?',
          '이 정도로는 끄떡없죠. 그런데 방금 그건 뭐예요?',
        ],
      ],
      ['매쓰로드 교장', '학교에 무슨 일이 생긴 모양일세. 이런 울림은… 아주 오랜만이군.'],
      ['매쓰로드 교장', '혼자 두기에는 마음이 놓이지 않는군. 같이 가 보세, {이름아}.'],
      ['매쓰로드 교장', '우선 가장 가까운 옛 서고부터 가 볼까?'],
    );
    busy = true;
    if (+(await invite())) {
      come = 0;
      S0.sq = 1;
      build(S0.scene);
      sfx.up();
      caption('흔들리는 학교');
      await wait(900);
      return go('library', ...SC.library.spawn);
    }
    await say(['매쓰로드 교장', '그래, 서두를 것 없네. 준비가 되면 홀에 있는 나를 찾아오게.']);
    await fade(() => {
      come = 0;
      build(S0.scene);
    });
    busy = false;
    hud();
    save();
  }
  const invite = () =>
    choose(
      '<h2>흔들리는 학교</h2><p>매쓰로드 교장과 함께 <b>진동이 시작된 곳</b>을 찾아요. 먼저 옛 서고부터 가 봐요.</p><p>싸울 때 문제를 맞히면 교장 선생님이 이어서 공격하고, 틀리면 막아 줘요. 세 번 연속 맞히면 필살기 <b>Q.E.D.</b>가 나가요.</p><p class="purse">보상: 금화 100, 브론즈 휘장 1개</p>',
      [
        ['함께 가기', 1],
        ['나중에 하기', 0],
      ],
    );
  const facing = (o) => turn(o.u - P.u, o.v - P.v);
  async function use(o) {
    if (busy) return;
    P.path = [];
    busy = true;
    facing(o);
    const me = S0.name,
      chat = S0.q > 0 && !offer(); // 이야기가 끝난 뒤의 평범한 대화
    switch (o.id) {
      case 'owl':
        if (S0.q === 0) {
          await say(
            [
              '매쓰로드 교장',
              `${HOUSE[S0.house].n}의 새 학생이로군. ${['빗변처럼 곧장 나아가는 아이들이 모이는 곳이지.', '기초가 성벽처럼 단단한 아이들이 모이는 곳이지.', '틀려도 다시 생각할 줄 아는 아이들이 모이는 곳이지.'][S0.house]}`,
            ],
            [
              '매쓰로드 교장',
              '어서 오게, {이름}! 별셈 마법학교의 주문은 모두 식에서 나온다네. 양쪽이 꼭 같을 때 비로소 주문이 완성되지.',
              'smile',
            ],
            [
              '매쓰로드 교장',
              '그런데 어젯밤, 시계탑에 걸려 있던 커다란 등호가 사라졌네. 두 줄이 몽땅 말이야!',
            ],
            [
              me,
              [
                '그거 큰일 아니에요? 제가 찾아올게요!',
                '등호가 없으면… 어떻게 되는 건가요?',
                '등호가 사라져요? 그럼 어떻게 되는데요?',
                '등호가 사라졌다고요? 얘기가 재밌어지는데요.',
              ],
            ],
            ['매쓰로드 교장', '같은 것을 같다고 말할 수 없게 되지. 벌써 아이들 주문이 전부 헛돌고 있다네.'],
            [
              '매쓰로드 교장',
              '마침 어젯밤 시계탑 근처에 있던 학생이 하나 있네. 이름이… 루미. 그래, 루미라고 하더군.',
            ],
            [me, '교장 선생님? 왜 그러세요?'],
            [
              '매쓰로드 교장',
              '아무것도 아닐세. 오른쪽 복도의 기하 교실 앞에 있을 거야. 길을 잃으면 언제든 돌아오게.',
            ],
          );
          S0.q = 1;
        } else if (offer()) {
          if (!S0.qk) await quake(1);
          await say(
            ['매쓰로드 교장', '{이름아}, 마침 잘 왔네. 방금 그 진동이 영 마음에 걸리는군.'],
            ['매쓰로드 교장', '땅 밑에서, 그것도 옛 서고 쪽에서 울린 것 같네. 나와 함께 가 보지 않겠나?'],
            ['에르미', '교장 선생님이랑 같이 간다고? 우와…!'],
          );
          const c = await invite();
          if (+c) {
            [ally.u, ally.v] = [o.u, o.v];
            ally.trail = [];
            S0.sq = 1;
            build(S0.scene);
            sfx.up();
            caption('흔들리는 학교');
          }
        } else
          await say([
            '매쓰로드 교장',
            S0.q < 5
              ? '서두르지 말게. 문제를 틀렸다면, 어떤 말의 뜻을 놓쳤는지부터 돌아보면 된다네.'
              : '훌륭했네, {이름}. 뜻을 아는 마법사는 쉽게 길을 잃지 않지.',
            'smile',
          ]);
        if (chat && S0.sl < 2) {
          const c = await choose('<h2>매쓰로드 교장</h2><p>소매 끝에 검은 얼룩이 있어요.</p>', [
            ['인사하고 물러나기', 0],
            ['소매를 살펴보기', 1],
          ]);
          busy = true;
          if (+c && !S0.sl++)
            await say([
              '매쓰로드 교장',
              '음? 아, 이 얼룩 말인가. 별것 아닐세. 나이가 들면 이것저것 묻히는 법이지.',
            ]);
          else if (+c)
            await say(
              ['매쓰로드 교장', '…눈이 좋군. 아침에 책상에서 잉크병을 엎질렀다네. 그뿐일세.'],
              ['에르미', '…책상? 서고에 있는 그 책상 말이지.'].map((x) =>
                S0.q < 2 && x === '에르미' ? me : x,
              ),
            );
        }
        break;
      case 'lumi':
        if (S0.q === 0) await say(['루미', '{이름}! 교장 선생님이 너를 찾으셨어. 먼저 다녀와.']);
        else if (S0.q === 1) {
          await say(
            [
              '루미',
              '{이름}, 왔구나! 검은 망토가 등호를 둘로 쪼개서, 한 줄은 옛 서고에 떨어뜨리고 갔어.',
              'sad',
            ],
            [
              '루미',
              '등호(等號)가 무슨 뜻인지 알아? 같을 등(等)에, 기호를 뜻하는 호(號)야. 뜻을 알면 잊어버리지 않더라.',
            ],
            [
              '루미',
              '서고에는 뜻 책이 숨어 있어. 읽으면 새 주문을 쓸 수 있을 거야. 이 아이도 데려가! 이상하게 나를 졸졸 따라다니더라.',
              'smile',
            ],
            [me, '너는 이 학교를 잘 아는구나. 언제부터 다녔어?'],
            ['루미', '나? 음… 언제부터 여기 있었더라? 헤헤, 이상하네. 생각이 잘 안 나.'],
            [
              '에르미',
              '…안녕, 나는 에르미! 헷갈릴 때 부르면 틀린 보기 두 개를 지워 줄게. 전투마다 한 번씩이야!',
            ],
          );
          S0.q = 2;
          sfx.up();
          pet.u = o.u;
          pet.v = o.v;
          burst(o.x, o.y - 40, ['#fff0a8', '#f7a3c0', '#b394d2']);
        } else if (S0.q < 5)
          await say([
            '루미',
            S0.q === 2
              ? '옛 서고는 중앙 홀 왼쪽 벽, 푸른 문이야. 조심해!'
              : '한 줄을 찾았구나! 이제 중앙 계단 위 붉은 문, 시계탑이야.',
          ]);
        else {
          await say([
            '루미',
            S0.tr
              ? `다음은 ${S0.tr + 1}단계야. 준비됐어?`
              : '같이 별빛 수련 할래? 한 단계씩 올라가는 거야. 져도 잃는 건 없으니까 걱정 마!',
            'smile',
          ]);
          busy = false;
          return train();
        }
        break;
      case 'board':
        busy = false;
        return board();
      case 'desk':
        if (S0.sl > 1 && !S0.tru.includes('ink')) {
          await say(
            [me, '펜과 종이는 있는데… 잉크병이 없어. 엎지른 자국도 없고.'],
            [me, '그럼 소매의 얼룩은 어디서 묻은 거지?', 'sad'],
          );
          await truth('ink', '교장 선생님의 책상에는 잉크병이 없다.');
        } else
          await say([
            me,
            S0.tru.includes('ink')
              ? '다시 봐도 잉크병은 없어.'
              : '교장 선생님의 책상이야. 펜과 종이가 가지런히 놓여 있어.',
          ]);
        break;
      case 'photo':
        if (S0.tru.includes('photo')) await say([me, '하얀 자리는 여전히 하얗기만 해.']);
        else {
          await say(
            [me, '30년 전 겨울 방학식 사진이야. 다들 웃고 있네. 가운데 젊은 선생님은… 매쓰로드 교장 선생님?'],
            [me, '그런데 맨 앞줄 한 자리만 하얗게 비어 있어. 누가 서 있던 것처럼.'],
          );
          await truth('photo', '30년 전 사진에 한 사람의 자리가 하얗게 비어 있다.');
        }
        break;
      case 'shop':
        for (const [i, f] of [1568, 2093].entries()) tone(f, 0.5, 0.05, 'sine', i * 0.13); // 문에 달린 종
        return go('shop', ...SC.shop.spawn);
      case 'bran':
        if (!S0.met2) {
          S0.met2 = 1;
          await say(
            ['브란', '하하하! 새 얼굴이군! 나는 전투장을 맡고 있는 브란이다. 이 문 너머가 바로 전투장이지!'],
            [me, '가슴에 달린 깃발은 뭐예요?'],
            ['브란', '다섯 등급을 모두 이긴 증표다. 브론즈부터 다이아몬드까지, 한 칸도 건너뛴 적이 없지!'],
          );
        } else await say(['브란', next('bran', BRAN)]);
        if (S0.books && !walking()) {
          const c = await choose('<h2>브란</h2><p>전투장에 들어갈까요?</p>', [
            ['전투장 들어가기', 1],
            ['다음에 할게요', 0],
          ]);
          busy = false;
          if (+c) return arena();
        }
        break;
      case 'toby':
        if (!S0.met3) {
          S0.met3 = 1;
          await say(
            ['토비', '앗, 가까이 오지 마! 이거 지금 터질지도… 아, 괜찮다. 연기만 났네.'],
            [me, ['야, 너 누구야!', '…너는 누구지?', '안녕? 너는 누구야?', '못 보던 얼굴인데. 너는 누구야?']],
            [
              '토비',
              '토비! 실험을 아주 좋아하는 1학년이야. 참, 메르카 아줌마네 물약 이름표… 그거 내가 섞은 거 비밀이다?',
            ],
          );
        } else await say(['토비', next('toby', TOBY)]);
        break;
      case 'lina':
        if (!S0.met4) {
          S0.met4 = 1;
          await say(
            ['리나', '어서 와. 나는 도서부 리나야. 서고에서는 목소리를 조금만 낮춰 줄래?'],
            [me, '혹시 루미를 알아? 뜻 책이 여기 있다고 알려 줬어.'],
            [
              '리나',
              '루미…? 이상하네. 나는 책을 빌려 간 학생 이름을 전부 외우는데, 그 이름은 한 번도 적은 적이 없어.',
            ],
          );
        } else
          await say([
            '리나',
            S0.rq[1] === 1 && S0.pg < 3
              ? `쪽지는 아직 ${3 - S0.pg}장 남았어. 느낌표가 떠 있는 바닥을 살펴봐 줘.`
              : next('lina', LINA),
          ]);
        break;
      case 'merca':
      case 'smith':
        return keeperTalk(o.id);
      case 'arena':
        busy = false;
        if (walking())
          return say([
            '매쓰로드 교장',
            '전투장에 내가 들어가면 반칙이지. 진동이 어디서 왔는지부터 찾아보세.',
            'smile',
          ]);
        if (!S0.books)
          return say([me, '전투장이야. 아직 쓸 수 있는 주문이 없어. 옛 서고에서 뜻 책을 먼저 읽고 오자.']);
        return arena();
      case 'well':
        S0.hp = maxHp();
        sfx.up();
        burst(o.x, o.y - 50, ['#d8f3f4', '#6cc3cf', '#fff']);
        float('체력 가득!', P.x, P.y - 74, '#d8f3f4');
        point();
        hud();
        await wait(450);
        break;
      case 'toLib':
        if (S0.q < 2) await say([me, '문이 잠겨 있어. 먼저 다른 사람들 이야기를 들어 보자.']);
        else return go('library', ...SC.library.spawn);
        break;
      case 'toTow':
        if (S0.q < 3) await say([me, '문에 가로줄 모양의 홈이 하나 있어. 등호 조각을 찾아야 열리나 봐.']);
        else if (walking())
          await say(['매쓰로드 교장', '시계탑은 자네 몫일세. 그 전에 나와 서고부터 다녀오세.']);
        else return go('tower', ...SC.tower.spawn);
        break;
      case 'out':
        return S0.scene === 'library'
          ? go('yard', 1.7, 5.35)
          : S0.scene === 'shop'
            ? go('yard', 16.95, 1.5)
            : go('yard', 7, 1.3);
      case 'chest':
        if (cleared() < 3) {
          hintT = 0;
          hint(`안개가 상자를 붙들고 있어요. 안개구름 ${3 - cleared()}개를 더 걷어 내세요`);
          break;
        }
        S0.dead.push('chest');
        sfx.up();
        burst(o.x, o.y - 30, ['#ffe08a', '#fff6e0', '#b394d2'], 34);
        await say(
          [
            me,
            [
              '찾았다! 등호의 첫 번째 줄이야!',
              '찾았어. 등호의 첫 번째 줄.',
              '여기 있었구나! 등호의 첫 번째 줄이야!',
              '빙고. 등호의 첫 번째 줄, 내가 가져간다.',
            ],
            'smile',
          ],
          ['에르미', '잘했어! 그런데 한 줄만 있으니까 빼기처럼 보여. 나머지 한 줄은 시계탑에 있을 거야!'],
        );
        S0.q = 3;
        break;
      default:
        if (o.pet) {
          const x = PET[o.pet];
          await say([
            '메르카',
            `${x.n}${/[가-힣]/.test(x.n) && (x.n.charCodeAt(x.n.length - 1) - 44032) % 28 ? '이' : ''}를 보고 있구나? ${x.d}. 마음이 통하면 내게 말하렴.`,
          ]);
        }
        if (o.w != null) {
          const x = WORDS[o.w],
            first = !S0.wd.includes(o.w);
          if (first) {
            S0.wd.push(o.w);
            sfx.up();
            burst(o.x, o.y - o.h * 0.6, ['#fff0b4', '#fff', '#b394d2'], 20);
          }
          await sheet(
            `<h2>${x.n} <small>${x.h}</small></h2><p><b>${x.p}</b></p><p>${x.d}</p>${first ? `<p class="purse">뜻 카드 ${S0.wd.length} / ${WORDS.length}</p>` : ''}`,
            '알겠어요',
          );
          if (first && S0.wd.length === WORDS.length) {
            S0.gold += 80;
            hud();
            await sheet(
              '<h2>뜻 카드를 모두 모았어요</h2><p>수학의 말은 모두 뜻에서 태어났어요. 모은 카드는 가방의 퀘스트에서 다시 볼 수 있어요.</p><p class="purse">금화 +80</p>',
              '좋아요',
            );
          }
        }
        if (/^pg/.test(o.id)) {
          S0.dead.push(o.id);
          S0.pg++;
          sfx.up();
          burst(o.x, o.y - 8, ['#efe3c4', '#fff0b4'], 14);
          float(`풀이 쪽지 ${S0.pg} / 3`, P.x, P.y - 78);
          if (S0.pg === 3) await say([me, '석 장을 다 모았어. 게시판에서 순서를 맞춰 보자.', 'smile']);
        }
        if (o.id.startsWith('book')) {
          const i = +o.id[4],
            t = TOPICS[S0.lv][i],
            r = ROLE[i];
          sfx.up();
          await sheet(
            `<h2>뜻 책을 펼쳤어요</h2>${bookHTML(t)}<hr><p>새 주문 <b>${t.n} ${r.n}</b>를 배웠어요. ${r.d}.</p>`,
            '주문 익히기',
          );
          S0.books = Math.max(S0.books, i + 1);
          S0.dead.push(o.id);
          burst(o.x, o.y - 60, ['#fff0a8', '#f7a3c0', '#b394d2'], 24);
        }
    }
    busy = false;
    hud();
    save();
  }

  /* ---------- 전투 (규칙은 이전 판과 같음) ---------- */
  const up = (n) => P.y - n,
    ex = () => P.x + B.gap + B.now.dx,
    ey = (n) => P.y + B.now.dy - n,
    show = (on) => ($('fightp').hidden = !on);
  async function fight(o) {
    if (busy || B) return;
    busy = true;
    P.path = [];
    // 여럿이면 하나하나는 약해지고, 모두 합치면 한 마리보다 조금 셈
    const ks = o.foes || [o.mob],
      cut = RULE.crowd[ks.length - 1];
    if (o.mob === 'boss' && !o.ar && !S0.met) {
      await say(
        ['모순', '같으면서 같지 않은 것. 참이면서 거짓인 것. 그게 바로 나, 모순이다.'],
        [
          '에르미',
          '모순(矛盾)은 창 모, 방패 순! 뭐든 뚫는 창과 뭐든 막는 방패는 함께 있을 수 없다는 이야기에서 나온 말이야!',
        ],
        [
          S0.name,
          [
            '둘 다 참일 수는 없어. 당장 등호를 돌려줘! 루미도 네가 쪼개는 걸 봤대!',
            '둘 다 참일 수는 없어. 등호를 돌려줘. 루미가 네가 쪼개는 걸 봤다고 했어.',
            '둘 다 참일 수는 없잖아! 등호를 돌려줘. 루미도 네가 쪼개는 걸 봤대.',
            '둘 다 참이라니, 속임수가 서투르네. 등호를 돌려줘. 루미가 다 봤거든.',
          ],
          'brave',
        ],
        ['모순', '…루미. 그 아이가, 무사히 있단 말이냐.'],
        ['모순', '아니, 됐다. 그렇다면 더더욱 돌려줄 수 없다. 덤벼라!', 'mad'],
      );
      S0.met = 1;
    }
    busy = true;
    save();
    // 닿는 소리 → 필드 음악이 멎고 → 검은 화면 → 전투 음악이 처음부터 크게
    setTune('none');
    if (!Music.sting('encounter', S0.sv / 8)) sfx.hit();
    shake = 5;
    burst(P.x, P.y - 40, ['#fff0a8', '#fff', '#b394d2'], 30);
    await wait(720);
    $('fade').classList.add('dark');
    await fade(() => {
      const gap = Math.min((W / sBase) * 0.42, 190);
      const k0 = ks.includes('giant');
      B = {
        o,
        gap,
        foes: ks.map((k, i) => {
          const m = o.ms?.[i] || o.m || MOB[k],
            hp = Math.round(o.ms ? m.hp : m.hp * cut * (o.ar || o.fog?.still ? 1 : RULE.tough(S0.rank, k))),
            [dx, dy] = (k0 && ks.length > 2 ? LAIR : k0 ? [[-26, 4]] : SPOT[ks.length - 1])[i];
          return {
            k,
            m,
            hp,
            max: hp,
            at: o.ms ? m.at : m.at * cut * (o.ar || o.fog?.still ? 1 : RULE.hurt(S0.rank, k)),
            tr: o.tr?.tr || MOB[k].tr,
            dx,
            dy,
            kick: 0,
            flash: 0,
          };
        }),
        ally: o.id === 'spar' ? 'lumi' : walking() && o.fog ? 'orr' : null,
        left: o.ar ? 1 : 2, // 한 전투에서 쓸 수 있는 아이템 수
        amp: 1,
        safe: 0,
        took: 0,
        ult: 0, // 필살기 게이지
        go: 0, // 필살기를 쓰고 다음 차례를 기다리는 중
        grit: 0, // 유클리드관: 맞으면서 쌓은 힘
        redo: S0.house === 2 ? 1 + (WEAPON[S0.wp].redo || 0) : 0,
        qed: 0,
        pet: 1,
        shield: WEAPON[S0.wp].shield || 0,
        run: 0,
        bad: 0,
        charge: 0,
        lastSp: -1,
        rep: 0,
        turn: 0,
        hist: [],
      };
      const fresh1 = [...new Set(ks)].filter((k) => !(k in S0.mb));
      for (const k of fresh1) S0.mb[k] = 0;
      if (fresh1.length)
        setTimeout(
          () =>
            B &&
            float(
              fresh1.length > 1
                ? `도감에 ${fresh1.length}마리 새로 등록!`
                : `도감에 등록: ${MOB[fresh1[0]].n}`,
              P.x + gap / 2,
              P.y + 62,
              '#c9f0b0',
              13,
            ),
          1500,
        );
      B.now = B.foes.find((f) => f.k === 'giant') || B.foes[0];
      ally.cast = 0;
      const [a, b] = SC[S0.scene].bs,
        d = gap / 4 / C;
      P.u = a - d;
      P.v = b + d;
      P.back = 0;
      P.flip = 0;
      place();
      P.snap = 1;
      setTune(null);
    }, 380);
    $('fade').classList.remove('dark');
    $('foe').hidden = false;
    foeBar();
    hud();
    float(
      ks.length > 1 && !ks.includes('giant')
        ? `몬스터 ${ks.length}마리가 튀어나왔다!`
        : sub1(B.now.m.n) + (o.mob === 'boss' ? ' 막아섰다!' : ' 나타났다!'),
      P.x + B.gap / 2,
      up(112),
      '#f5dfa6',
      17,
    );
    await wait(750);
    if (S0.books > 1 && !S0.tip) {
      S0.tip = 1;
      await say(
        ['에르미', '잠깐! 같은 주문을 연달아 쓰면 힘이 빠져. 번갈아 써야 해.'],
        ['에르미', '상대가 힘을 모으면 센 공격이 온다는 뜻이야. 그럴 땐 감싸기로 막아!'],
      );
      busy = true;
    }
    if (o.tr?.rule) {
      caption(TWIST[o.tr.rule]);
      await wait(1300);
    }
    if (ks.length > 1 && !S0.tip2) {
      S0.tip2 = 1;
      await say(
        ['에르미', '한꺼번에 나왔어! 노릴 상대는 눌러서 고를 수 있어. 수를 줄이면 받는 피해도 줄어.'],
        ['에르미', '서로 다른 주문 세 개를 이으면 모두에게 맞아!'],
      );
      busy = true;
    }
    if (o.id === 'giant') {
      shake = 30;
      sfx.hit();
      air(1.2, 160, 60, 0.5);
      await wait(500);
      await say(
        [
          '매쓰로드 교장',
          '이 녀석의 뿌리가 서고 바닥을 다 헤집어 놓았다네. 제곱해도 끝이 보이지 않는 뿌리지.',
        ],
        [
          S0.name,
          [
            '엄청 크네… 그래도 해 볼게요!',
            '정면으로는 어려워요. 방법이 있나요?',
            '이렇게 큰 버섯은 처음 봐요! 어떻게 이겨요?',
            '크긴 크네요. 그래도 질 생각은 없어요.',
          ],
        ],
        [
          '매쓰로드 교장',
          '자네가 바르게 맞히면 내가 뒤를 잇겠네. 세 번 이어서 맞히면… 증명을 끝내 주지.',
          'smile',
        ],
      );
    }
    busy = true;
    menuSp();
  }
  // 받침에 맞춰 '이'나 '가'를 붙임
  const sub1 = (s) => s + ((s.charCodeAt(s.length - 1) - 0xac00) % 28 ? '이' : '가');
  const alive = () => B.foes.filter((f) => f.hp > 0);
  // 마법이 나오는 지팡이 끝, 상대의 [가운데 x, 가운데 y, 발 y]
  const tip = () => (SHIELD(S0.wp) ? [P.x + 25, up(27)] : [P.x + 22, up(46)]);
  const body = (f) => {
    const y = P.y + f.dy;
    return [P.x + B.gap + f.dx, y - Math.min(54, MOB[f.k].t * (B.foes.length > 1 ? 0.37 : 0.48)), y];
  };
  // 회오리에 떠올랐다 내려오는 높이
  const lift = (f) => {
    const k = (Magic.T - f.air) / 1.3;
    return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 42 : 0;
  };
  const foeBar = () => {
    $('fn').textContent = B.now.m.n + (alive().length > 1 ? ` 외 ${alive().length - 1}마리` : '');
    $('fh').style.width = Math.max(0, (B.now.hp / B.now.max) * 100) + '%';
  };
  const aim = (f) => {
    if (f.hp <= 0 || f === B.now) return;
    B.now = f;
    sfx.tap();
    foeBar();
    if ($('spells')) menuSp();
  };
  function menuSp() {
    const f = $('fight');
    show(1);
    const ts = TOPICS[S0.lv];
    const who = alive();
    f.innerHTML = `${B.ally === 'orr' ? `<p class="aid">매쓰로드의 증명 ${'◆'.repeat(Math.min(3, B.run))}${'◇'.repeat(Math.max(0, 3 - B.run))} 세 번 연속 맞히면 Q.E.D.</p>` : ''}${who.length > 1 ? `<div class="row" id="aim">${who.map((x, i) => `<button class="btn" data-aim="${i}" aria-pressed="${x === B.now}">${x.m.n}</button>`).join('')}</div>` : ''}${B.now.tr ? `<p class="aid">${B.now.tr.n}: ${B.now.tr.d}</p>` : ''}${B.o.tr?.rule ? `<p class="aid">규칙: ${TWIST[B.o.tr.rule]}</p>` : ''}<h3>${B.mad ? '모순이 방금 쓴 주문을 막고 있어요' : '어떤 주문을 쓸까요?'}</h3>${
      heavy()
        ? '<p class="warn">상대가 힘을 모으고 있어요! 이번 공격은 아주 세요.</p>'
        : S0.books > 2 && B.hist.length === 2
          ? `<p class="aid">다른 주문을 하나 더 이으면 ${who.length > 1 ? '모두에게 맞고 ' : ''}위력 1.5배!</p>`
          : ''
    }${ultHTML()}<div id="spells">${ts
      .slice(0, S0.books)
      .map(
        (t, i) =>
          `<button class="btn" data-i="${i}" ${(B.mad || B.o.tr?.rule === 'norep') && S0.books > 1 && i === B.lastSp ? 'disabled' : ''}><canvas width="80" height="80"></canvas>${t.n} ${ROLE[i].n}<small>${again(i) ? '연달아 써서 약해졌어요' : ROLE[i].d}</small><i>${Math.round(power(i) * RULE.again[again(i)] * (B.now.tr?.mul[i] ?? 1))}</i></button>`,
      )
      .join(
        '',
      )}</div>${B.amp > 1 ? '<p class="aid">제곱 쿠키: 다음 공격 2배</p>' : ''}${B.safe ? '<p class="aid">평행 부적이 다음 피해를 막아 줘요</p>' : ''}${B.left > 0 && haveIt('menu').length ? '<button class="btn" id="pouch">아이템</button>' : ''}${canFlee() ? `<button class="btn" id="flee">도망가기 (성공 확률 ${Math.round(fleeP() * 100)}%)</button>` : ''}`;
    f.scrollTop = 0;
    if ($('ult')) $('ult').onclick = useUlt;
    if ($('pouch'))
      $('pouch').onclick = () => {
        sfx.tap();
        pouch();
      };
    if ($('flee')) $('flee').onclick = flee;
    f.querySelectorAll('[data-aim]').forEach((b) => (b.onclick = () => aim(who[b.dataset.aim])));
    f.querySelectorAll('[data-i]').forEach((b) => {
      icon(b.firstChild, 's' + b.dataset.i);
      b.onclick = () => {
        sfx.tap();
        ask(+b.dataset.i);
      };
    });
  }
  /* ---------- 기숙사 필살기 ---------- */
  const ultHTML = () => {
    const h = HOUSE[S0.house],
      n = needUlt(),
      full = B.ult >= n;
    if (B.go) return `<p class="aid"><b>${h.u}</b> 준비 완료! ${h.ud}</p>`;
    return `<button class="btn" id="ult" style="--c:${h.c}" ${full ? '' : 'disabled'}><b>${full ? '필살기 ' : ''}${h.u}</b><span>${h.on.repeat(B.ult)}${h.off.repeat(Math.max(0, n - B.ult))}</span><small>${full ? h.ud : h.ug}</small></button>`;
  };
  async function useUlt() {
    B.ult = 0;
    B.go = 1;
    show(0);
    B.cut = 1.5;
    if (!Music.sting('ult', S0.mv / 6.5)) sfx.up();
    else Music.duck(1.5);
    await wait(1550);
    Magic.dark(0.4, 0.8);
    Magic.ring(P.x, P.y, 90, Magic.C[S0.house], 0.7);
    Magic.spark(P.x, up(20), 30, [Magic.C[S0.house], Magic.D[S0.house]], 190);
    menuSp();
  }
  // 필살기를 쓸 때 주인공 그림이 지나가는 장면
  function ultCut(dt) {
    B.cut -= dt;
    const h0 = HOUSE[S0.house],
      t = 1.5 - B.cut,
      a = Math.max(0, Math.min(1, t * 6, B.cut * 5)),
      h = Math.min(H * 0.34, 320),
      y = H * 0.18,
      sl = calm ? 0 : (1 - Math.min(1, t * 3.4)) ** 3,
      c = DIALOGUE[LOOK[S0.hair].d],
      im = IMG[c.f];
    g.save();
    g.globalAlpha = a;
    g.fillStyle = '#120a10a8';
    g.fillRect(0, 0, W, H);
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y + 24);
    g.lineTo(W, y + h);
    g.lineTo(0, y + h - 24);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = G(0, y, W, y + h, '#1d1520', h0.c);
    g.fillRect(0, y, W, h);
    g.globalAlpha = a * 0.16;
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${h * 1.5}px 'Gothic A1',sans-serif`;
    g.fillText(h0.on, W * 0.24 - sl * 60, y + h * 0.52);
    g.globalAlpha = a;
    if (usable(im)) {
      const z = (h * 1.75) / (c.bottom * 0.98);
      drawScaled(
        im,
        W - Math.min(W * 0.27, 190) - c.cx * z + sl * W,
        y + 8,
        im.naturalWidth * z,
        im.naturalHeight * z,
      );
    }
    g.restore();
    g.strokeStyle = '#e8c878';
    g.lineWidth = 3;
    g.stroke();
    if (t > 0.28) {
      const k = Math.min(1, (t - 0.28) * 7),
        z = Math.min(46, W * 0.1) * (calm ? 1 : 1.5 - 0.5 * k);
      g.globalAlpha = a * k;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      g.strokeStyle = '#1d1520';
      g.fillStyle = '#f8e6b0';
      g.lineWidth = 5;
      g.font = `700 15px 'Gothic A1',sans-serif`;
      g.strokeText(h0.n, 18, y + h - 84);
      g.fillText(h0.n, 18, y + h - 84);
      g.lineWidth = 8;
      g.font = `700 ${z}px 'Gowun Batang',serif`;
      g.strokeText(h0.u, 16, y + h - 42);
      g.fillText(h0.u, 16, y + h - 42);
    }
    g.restore();
  }
  // 안개구름에서 만난 전투에서만 도망칠 수 있음 (보스, 퀘스트의 거대 몬스터, 전투장, 수련은 안 됨)
  const canFlee = () => B.o.fog && !B.o.fog.still;
  const fleeP = () => Math.min(1, RULE.flee[0] + RULE.flee[1] * (B.tried || 0));
  async function flee() {
    const ok = Math.random() < fleeP(),
      fog = B.o.fog;
    show(0);
    B.tried = (B.tried || 0) + 1;
    P.flip = 1;
    // 왼쪽으로 달려 나감. 막히면 얼마 못 가서 돌아옴
    const run = async (to, ms) => {
      const from = B.away || 0,
        t0 = performance.now();
      for (let t = 0, n = 0; t < 1; n++) {
        await wait(16);
        t = Math.min(1, (performance.now() - t0) / ms);
        B.away = from + (to - from) * t;
        P.ph += 0.2;
        if (n % 8 === 0) {
          sfx.step();
          burst(P.x + B.away, P.y - 3, ['#d9cdb4', '#b8ab92'], 3);
        }
      }
    };
    if (ok) {
      float('무사히 도망쳤어요!', P.x + B.gap / 2, up(92), '#c9f0b0', 17);
      sfx.up();
      await run(-230, 1000);
      fog.back = now + 8; // 구름은 잠시 뒤에 다시 나타남
      return endB();
    }
    await run(-34, 280);
    sfx.no();
    float('길이 막혔어요!', P.x + B.gap / 2, up(92), '#ffb09a', 17);
    P.flip = 0;
    await run(0, 320);
    await wait(300);
    await hitMe(1);
    return after();
  }
  // 이 주문을 지금 또 쓰면 몇 번째 되풀이인지
  const haveIt = (when) => Object.keys(ITEM).filter((k) => ITEM[k].when === when && S0.it[k] > 0);
  const spend = (k) => {
    S0.it[k]--;
    B.left--;
    sfx.up();
    save();
  };
  // 주문을 고를 때 쓰는 아이템
  function pouch() {
    const f = $('fight'),
      no = {
        candy: S0.hp >= maxHp(),
        jelly: S0.hp >= maxHp(),
        cookie: B.amp > 1,
        charm: B.safe,
        mirror: !heavy(),
      };
    f.innerHTML = `<h3>아이템 (이번 전투에서 ${B.left}번 더)</h3><div id="spells">${haveIt('menu')
      .map(
        (k) =>
          `<button class="btn it" data-it="${k}" ${no[k] ? 'disabled' : ''}><canvas width="132" height="132" data-pet="${k}"></canvas>${ITEM[k].n}<small>${ITEM[k].d}</small><i>${S0.it[k]}</i></button>`,
      )
      .join('')}</div><button class="btn" id="pback">주문으로 돌아가기</button>`;
    f.scrollTop = 0;
    f.querySelectorAll('[data-pet]').forEach((c) => petIcon(c, c.dataset.pet));
    $('pback').onclick = () => {
      sfx.tap();
      menuSp();
    };
    f.querySelectorAll('[data-it]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.it;
          spend(k);
          if (k === 'candy' || k === 'jelly') {
            const h = Math.min(maxHp() - S0.hp, k === 'jelly' ? maxHp() : Math.round(maxHp() * 0.4));
            S0.hp += h;
            float('+' + h, P.x, up(76), '#c9f0b0', 17);
          }
          if (k === 'cookie') B.amp = 2;
          if (k === 'charm') B.safe = 1;
          if (k === 'mirror') B.turn++;
          float(ITEM[k].n, P.x, up(96), '#f5dfa6', 15);
          burst(P.x, up(30), ['#fff0a8', '#fff', '#c9f0b0'], 18);
          hud();
          menuSp();
        }),
    );
  }
  const again = (i) => (S0.books > 1 && i === B.lastSp ? Math.min(2, B.rep + 1) : 0);
  const heavy = () => {
    const n = alive().some((f) => f.tr?.quick) ? 2 : 3;
    return B.turn % n === n - 1;
  };
  const power = (i) => (ROLE[i].p + S0.rank * 2 + WEAPON[S0.wp].p) * [1.1, 0.8, 0.9][S0.house];
  // 전투에서 누르는 펫 도움
  const helper = () => {
    if (S0.q < 2) return '';
    const s = { comma: '에르미 부르기 (보기 두 개 지우기)', radix: '라딕스 부르기 (답을 가린 풀이 보기)' }[
      S0.pt
    ];
    if (s) return B.pet ? `<button class="btn" id="pet">${s}</button>` : '';
    if (S0.pt === 'delta') return B.pet ? '<p class="aid">델타가 한 번 다시 고르게 해 줘요</p>' : '';
    if (S0.pt === 'sig') return `<p class="aid">시그가 모은 힘 ${B.charge} / 3</p>`;
    return '';
  };
  // 풀이에서 정답을 네모로 가림
  const veil = (q) => {
    const e = q.a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return q.ex.replace(new RegExp(`(^|[^\\d.])${e}(?![\\d.])`, 'g'), '$1□');
  };
  function ask(i) {
    let t = TOPICS[S0.lv][i],
      q;
    // 수련에서는 자주 틀린 단원의 문제가 더 많이 나옴
    if (B.o.tr && Math.random() < 0.6) {
      const l = TOPICS[S0.lv]
        .slice(0, S0.books)
        .flatMap((x) => Array(Math.min(9, S0.weak[x.n] || 0)).fill(x));
      if (l.length) t = pick(l);
    }
    const drill = t !== TOPICS[S0.lv][i];
    B.tp = t.n;
    do q = t.g();
    while (q.o.length < 4 || q.q === B.prev);
    B.prev = q.q;
    B.rep = again(i);
    B.lastSp = i;
    let t0 = performance.now();
    const f = $('fight'),
      rush = B.o.tr?.rule === 'quick',
      lim =
        (rush ? 20000 : 30000) *
        (S0.pt === 'pi' && S0.q >= 2 ? 1.5 : 1) *
        (S0.hair === 1 && !rush ? 1.25 : 1);
    f.innerHTML = `<div id="glow" title="빛이 남아 있을 때 맞히면 1.25배"><i></i></div>${drill ? `<p class="aid">약한 단원 연습: ${t.n}</p>` : ''}<p id="q">${T(q.q)}</p><div id="opts">${q.o.map((o, k) => `<button class="btn" data-k="${k}">${optHTML(o)}</button>`).join('')}</div>${helper()}${
      B.left > 0 && haveIt('ask').length
        ? `<div class="row" id="its">${haveIt('ask')
            .map(
              (k) =>
                `<button class="btn" data-it="${k}" title="${ITEM[k].d}">${ITEM[k].n} ${S0.it[k]}</button>`,
            )
            .join('')}</div>`
        : ''
    }<div id="fb"></div>`;
    f.scrollTop = 0;
    const bar = f.querySelector('#glow i'),
      iv = setInterval(() => {
        const r = 1 - (performance.now() - t0) / lim;
        bar.style.width = Math.max(0, r * 100) + '%';
        if (r > 0) return;
        clearInterval(iv);
        if (!rush || !B || !bs[0]?.isConnected) return;
        bs.forEach((x) => {
          x.disabled = true;
          if (q.o[x.dataset.k] === q.a) x.classList.add('ok');
        });
        $('pet')?.remove();
        $('its')?.remove();
        wrong(i, q, '시간 초과');
      }, 100);
    const bs = [...f.querySelectorAll('[data-k]')];
    if (S0.house === 2 && B.go && S0.pt === 'comma') $('pet')?.remove(); // 유레카와 에르미가 겹치면 답만 남으므로
    if (S0.house === 2 && B.go)
      shuf(bs.filter((b) => q.o[b.dataset.k] !== q.a))
        .slice(0, 2)
        .forEach((b) => {
          b.disabled = true;
          b.style.opacity = 0.25;
        });
    f.querySelectorAll('[data-it]').forEach(
      (x) =>
        (x.onclick = () => {
          const k = x.dataset.it;
          spend(k);
          if (k === 'sand') t0 = performance.now();
          else {
            const b = pick(bs.filter((b) => q.o[b.dataset.k] !== q.a && !b.disabled));
            if (b) {
              b.disabled = true;
              b.style.opacity = 0.25;
            }
          }
          $('its').remove();
        }),
    );
    if ($('pet'))
      $('pet').onclick = () => {
        B.pet = 0;
        $('pet').remove();
        sfx.up();
        if (S0.pt === 'radix') {
          $('fb').innerHTML = `<p><b>라딕스의 풀이</b><br>${T(veil(q))}</p>`;
          f.scrollTop = f.scrollHeight;
          return;
        }
        shuf(bs.filter((b) => q.o[b.dataset.k] !== q.a && !b.disabled))
          .slice(0, 2)
          .forEach((b) => {
            b.disabled = true;
            b.style.opacity = 0.25;
          });
      };
    bs.forEach(
      (b) =>
        (b.onclick = () => {
          if (q.o[b.dataset.k] !== q.a && B.redo > 0) {
            B.redo--;
            sfx.no();
            b.disabled = true;
            b.classList.add('no');
            $('fb').innerHTML = '<p class="aid">아르키메데스관의 지혜: 한 번 더 생각하고 골라 보세요!</p>';
            return;
          }
          if (q.o[b.dataset.k] !== q.a && B.pet && S0.pt === 'delta' && S0.q >= 2) {
            B.pet = 0;
            sfx.no();
            b.disabled = true;
            b.classList.add('no');
            const aid = f.querySelector('.aid');
            if (aid) aid.textContent = '델타가 막아 줬어요. 한 번 더 골라 보세요!';
            return;
          }
          clearInterval(iv);
          const ok = q.o[b.dataset.k] === q.a,
            fast = performance.now() - t0 < lim;
          bs.forEach((x) => {
            const r = q.o[x.dataset.k] === q.a;
            x.disabled = true;
            x.style.filter = r || x === b ? 'none' : '';
            if (r) x.classList.add('ok');
          });
          if (!ok) b.classList.add('no');
          $('pet')?.remove();
          $('its')?.remove();
          ok ? right(i, fast) : wrong(i, q, q.o[b.dataset.k]);
        }),
    );
  }
  async function right(i, fast) {
    S0.ok++;
    S0.run++;
    if (S0.rq[4] === 1 && S0.streak < 5 && ++S0.streak === 5)
      hint('꺼지지 않는 빛을 완성했어요! 게시판으로 가세요');
    B.run++;
    S0.best = Math.max(S0.best, S0.run);
    sfx.ok();
    if (B.o.tr && S0.weak[B.tp]) S0.weak[B.tp]--;
    const r = ROLE[i],
      eff = (f, n) => Math.round(n * (f.tr?.mul[i] ?? 1));
    P.cast = 1.05;
    Magic.dark(0.42, 1.25);
    const sp = Magic.SPELL[B.tp],
      tk = sp.kind;
    Magic.cast(tk, P.x, P.y, tip, 1.05);
    sfx.cast(i);
    await wait(420);
    show(0);
    // 서로 다른 주문을 이어 맞히면 세 번째에 연계
    B.hist = B.hist.includes(i) ? [i] : [...B.hist, i];
    const link = B.hist.length === 3;
    if (link) B.hist = [];
    let d = power(i) * RULE.again[B.rep] * (0.92 + Math.random() * 0.16);
    if (link) d *= RULE.chain;
    d *= B.amp;
    B.amp = 1;
    if (fast) d *= RULE.fast;
    if (S0.hair === 0 && B.slip) {
      d *= 1.3;
      float('오뚝이!', P.x, up(102), '#ffd9a0', 14);
    }
    B.slip = 0;
    const w0 = WEAPON[S0.wp],
      ult = B.go;
    if (link && w0.chain) d *= 1 + w0.chain;
    if (S0.house === 0) d *= 1 + (0.12 + (w0.run || 0)) * Math.min(4, B.run - 1);
    if (S0.house === 1) d *= 1 + 0.06 * B.grit;
    if (S0.house === 0 && ult) d *= 3 + (w0.ult || 0);
    if (S0.house !== 1) {
      B.go = 0;
      if (!ult) B.ult = Math.min(needUlt(), B.ult + 1);
    }
    let burstUp = 0;
    if (S0.pt === 'sig' && S0.q >= 2 && ++B.charge >= 3) {
      B.charge = 0;
      d *= 2.5;
      burstUp = 1;
    }
    d = Math.round(d);
    const all = ult && S0.house === 2,
      big = ult && S0.house !== 1,
      near = body(B.now);
    if (big) {
      // 필살기: 음악의 세 번째 박(1.2초)에 맞춰 내리침
      P.cast = 1.7;
      if (Music.sting('ult' + S0.house, S0.mv / 6.5)) Music.duck(2.4);
      else sfx.up();
      if (all) {
        Magic.eureka(P.x + B.gap, P.y - 4, alive().map(body));
        for (const f of alive()) f.air = Magic.T + Magic.ULT - 0.15;
      } else Magic.spear(P.x, P.y, near, near[2]);
      await wait(Magic.ULT * 1000);
    } else {
      // 단원의 뜻을 그대로 보여 주는 공격 (src/spells.js)
      P.cast = Math.max(P.cast, sp.t + 0.25);
      Magic.dark(0.46, sp.t + 0.5);
      sp.run({ a: tip(), b: near, f: near[2], hx: P.x, hy: P.y, c: sp.c, d: sp.d, kind: tk });
      if (link) for (const f of alive()) Magic.pillar(body(f)[0], body(f)[2], 3, 30, 0.8, sp.t);
      await wait(sp.t * 1000);
    }
    const hurt = (f, n) => {
      f.hp -= n;
      f.flash = 0.3;
      f.kick = 16;
      const [x, y, z] = body(f);
      if (!big) Magic.hit(x, y, tk, f === B.now ? 1.15 : 0.85, z - y);
    };
    if (link || all)
      for (const f of alive())
        if (f !== B.now) {
          const e = eff(f, d * (all ? 1 : 0.6));
          hurt(f, e);
          float(e, P.x + B.gap + f.dx, P.y + f.dy - 60, '#fff0a8', 15);
        }
    d = eff(B.now, d);
    hurt(B.now, d);
    shake = big ? 24 : link || fast ? 13 : 9;
    sfx.hit();
    sfx.boom(i, big || link ? 1.3 : 1);
    foeBar();
    float(
      (ult && S0.house !== 1
        ? HOUSE[S0.house].u.replace('!', '') + '! '
        : burstUp
          ? '모은 힘! '
          : link
            ? '세 주문 연계! '
            : fast
              ? '빛나는 일격 '
              : '') + d,
      ex() - (fast ? 14 : 0),
      ey(72),
      '#fff0a8',
      fast ? 18 : 16,
    );
    const wp = WEAPON[S0.wp];
    if (wp.twice && B.now.hp > 0 && Math.random() < wp.twice) {
      await wait(380);
      const e = Math.round(d * 0.6);
      hurt(B.now, e);
      sfx.hit();
      foeBar();
      float('한 번 더! ' + e, ex(), ey(90), '#d8f3f4', 16);
    }
    let h = wp.heal || 0;
    if (i === 1) {
      B.shield = 1;
      Magic.dome(P.x, up(30), 1, 42, 1.1);
      float('보호막', P.x, up(88), '#d8f3f4', 14);
    }
    if (i === 2) h += 14;
    if (S0.house === 2) h += 3 + (S0.rank >> 1);
    if (h) {
      S0.hp = Math.min(maxHp(), S0.hp + h);
      if (i === 2 && !big) Magic.swirl(near, [P.x, up(30)], 7, 0.6, tk);
      float('+' + h, P.x, up(76), '#c9f0b0', 15);
    }
    hud();
    await wait(big ? 1150 : 800);
    if (B.ally && alive().length) await allyTurn();
    if (!alive().length) return winB();
    if (B.now.hp <= 0) {
      B.now = alive()[0];
      foeBar();
    }
    if (B.o.ar && B.o.mob === 'boss' && !B.mad && B.now.hp < B.now.max / 2) {
      B.mad = 1;
      shake = 16;
      sfx.no();
      float('방금 쓴 주문은 막는다!', ex() - 20, ey(140), '#ffb09a', 15);
      await wait(700);
    } else if (B.o.mob === 'boss' && !B.mad && B.now.hp < B.now.max / 2) {
      B.mad = 1;
      shake = 16;
      sfx.no();
      await say(
        ['모순', '같은 수법이 두 번 통할 것 같으냐! 방금 쓴 주문은 방패로 막아 주마.', 'mad'],
        ['에르미', '이제 같은 주문을 연달아 쓸 수 없어. 번갈아 써야 해!'],
      );
      busy = true;
    }
    await hitMe(0.5);
    return after();
  }
  function wrong(i, q, mine) {
    S0.no++;
    B.bad++;
    B.slip = 1;
    S0.run = 0;
    if (S0.streak < 5) S0.streak = 0;
    B.run = 0;
    B.hist = [];
    if (S0.house === 0 && B.ult < needUlt()) B.ult = 0;
    if (S0.house !== 1) B.go = 0;
    sfx.no();
    S0.weak[B.tp] = (S0.weak[B.tp] || 0) + 1;
    S0.wrong = [{ t: B.tp, q: q.q, a: q.a, m: mine, ex: q.ex }, ...S0.wrong].slice(0, 30);
    save();
    $('fb').innerHTML =
      `<p><b>${mine === '시간 초과' ? '시간이 다 됐어요' : '주문이 흩어졌어요'}</b><br>${T(q.ex)}</p><button class="btn go">확인했어요</button>`;
    const f = $('fight');
    f.scrollTop = f.scrollHeight;
    $('fb').lastChild.onclick = async () => {
      show(0);
      if (B.o.tr?.rule === 'clean') return lose();
      float(LOOK[S0.hair].no, P.x + 10, up(96), '#fff6e0', 14);
      await hitMe(1);
      return after();
    };
  }
  // 상대의 차례가 끝난 뒤. 공리의 성벽으로 되돌려 모두 쓰러뜨렸을 수도 있음
  function after() {
    if (S0.hp <= 0) return lose();
    if (!alive().length) return winB();
    if (B.now.hp <= 0) {
      B.now = alive()[0];
      foeBar();
    }
    menuSp();
  }
  async function hitMe(k) {
    const big = heavy();
    B.turn++;
    const guard = B.ally === 'orr' && k === 1; // 틀렸을 때는 매쓰로드가 막아 줌
    if (guard) ally.cast = 1.1;
    for (const f of alive()) {
      f.kick = big ? -70 : -48;
      await wait(B.foes.length > 1 ? 130 : 200);
    }
    if (alive().some((f) => f.k === 'giant')) {
      ROOTS.erupt(P.x + 10, P.y + 4);
      shake = 16;
      sfx.hit();
      await wait(260);
    }
    let d = alive().reduce((s, f) => s + f.at, 0) * k * (B.mad ? 1.2 : 1) * (big ? RULE.heavy : 1);
    if (guard) {
      float('항등의 방패, 피해 0', P.x + 20, up(112), '#d8f3f4', 16);
      Magic.dark(0.3, 0.7);
      Magic.dome(P.x, up(32), 3, 50, 1);
      Magic.spark(P.x + 30, up(34), 16, [Magic.C[3], '#ffffff'], 130);
      sfx.tap();
      return wait(900);
    }
    if (S0.house === 1 && B.go) {
      B.go = 0;
      float('공리의 성벽! 피해 0', P.x + 20, up(112), '#d8f3f4', 16);
      if (Music.sting('ult1', S0.mv / 6.5)) Music.duck(2);
      else sfx.tap();
      Magic.wall(P.x, P.y, alive().map(body));
      shake = 8;
      await wait(1000);
      shake = 20;
      sfx.hit();
      sfx.boom(1, 1.3);
      for (const f of alive()) {
        const e = Math.round(
          f.at * (B.mad ? 1.2 : 1) * (big ? RULE.heavy : 1) * (WEAPON[S0.wp].ult ? 2.5 : 1.5),
        );
        f.hp -= e;
        f.flash = 0.4;
        f.kick = 20;
        float(e, P.x + B.gap + f.dx, P.y + f.dy - 62, '#cfe6ff', 18);
      }
      foeBar();
      return wait(900);
    }
    if (B.safe) {
      B.safe = 0;
      float('평행 부적! 피해 0', P.x + 20, up(92), '#d8f3f4', 16);
      Magic.dome(P.x, up(32), 1, 46, 1);
      sfx.tap();
      return wait(900);
    }
    if (B.ally === 'lumi' && k === 1) d *= 0.5;
    if (S0.house === 0) d *= 1.1;
    if (S0.house === 1) d *= 0.85 - (WEAPON[S0.wp].cut || 0);
    if (S0.pt === 'pi' && S0.q >= 2) d *= 0.85;
    if (S0.hair === 3 && big) d *= 0.75;
    if (B.shield) {
      d *= 0.3;
      B.shield = 0;
      Magic.dome(P.x, up(30), 1, 42, 0.6);
    }
    d = Math.max(1, Math.round(d));
    S0.hp -= d;
    B.took += d;
    if (S0.house === 1) {
      B.grit = Math.min(5, B.grit + 1 + (WEAPON[S0.wp].grit || 0));
      B.ult = Math.min(needUlt(), B.ult + 1);
    }
    P.hurt = 0.45;
    P.hop = -12;
    shake = 7;
    sfx.hit();
    burst(P.x, up(24), ['#f09a88', '#fff6e0'], 8);
    float((big ? '센 공격! -' : '-') + d, P.x, up(72), '#ffb09a', big ? 18 : 16);
    hud();
    for (const f of alive())
      if (f.tr?.heal && f.hp < f.max) {
        const h = Math.min(f.max - f.hp, Math.ceil(f.max * f.tr.heal));
        f.hp += h;
        float('+' + h, P.x + B.gap + f.dx, P.y + f.dy - 60, '#c9f0b0', 14);
      }
    foeBar();
    await wait(750);
  }
  async function endB() {
    await fade(() => {
      B = null;
      Magic.clear();
      calmFog();
      if (tune === 'none') tune = null;
      P.u = S0.u;
      P.v = S0.v2;
      place();
      P.snap = 1;
      regroup();
      $('foe').hidden = true;
      show(0);
    });
    busy = false;
    hud();
    save();
  }
  async function winB() {
    const o = B.o,
      cut = [1, 0.7, 0.6][B.foes.length - 1] * (o.again ? 0.5 : 1),
      sum = (k) => Math.max(1, Math.round(B.foes.reduce((s, f) => s + (f.m[k] || 0), 0) * cut)),
      xp = sum('xp') * (S0.clover ? 2 : 1);
    S0.clover = 0;
    const had = gifts();
    for (const f of B.foes) S0.mb[f.k] = (S0.mb[f.k] || 0) + 1;
    if (!had && gifts())
      setTimeout(() => float('도감 보상을 받을 수 있어요!', P.x, P.y - 84, '#ffe0a0', 15), 5200);
    B.gone = 1;
    burst(ex(), ey(28), ['#fff0a8', '#f7a3c0', '#6cc3cf', '#fff6e0'], 44);
    show(0);
    setTune('none');
    if (!Music.sting('victory', S0.sv / 7)) sfx.up();
    $('win').hidden = false;
    float(LOOK[S0.hair].ok, P.x + 10, up(66), '#fff6e0', 14);
    S0.xp += xp;
    await wait(700);
    const coin = o.ar ? 0 : (o.gold ?? sum('gold'));
    S0.gold += coin;
    if (o.ar) o.ar.clean = !B.bad;
    float(`경험치 +${xp}${coin ? `   금화 +${coin}` : ''}`, P.x + B.gap / 2, P.y + 46, '#f5dfa6', 16);
    await wait(2300);
    $('win').hidden = true;
    if (o.fog) o.fog.back = now + 25;
    if (o.id !== 'spar' && !o.ar && !S0.dead.includes(o.id)) S0.dead.push(o.id);
    if (o.id === 'giant') S0.sq = 2;
    if (!o.ar)
      S0.hp = Math.min(maxHp(), S0.hp + Math.ceil(maxHp() * (S0.hair === 2 ? RULE.rest * 1.75 : RULE.rest)));
    while (S0.xp >= S0.rank * 30) {
      S0.xp -= S0.rank * 30;
      S0.rank++;
      S0.hp = maxHp();
      float(`${S0.rank}레벨이 됐어요!`, P.x + B.gap / 2, up(108), '#f5dfa6', 18);
      burst(P.x, up(34), ['#ffe08a', '#fff'], 26);
      hud();
      sfx.up();
      await wait(1000);
    }
    if (o.mob === 'boss' && !o.ar) tune = 'ending'; // 그 밖에는 endB에서 장소 음악으로 돌아감
    await endB();
    if (o.step)
      float(
        cleared() < 3 ? `안개구름 ${cleared()} / 3` : '서고의 안개가 모두 걷혔어요!',
        P.x,
        P.y - 84,
        '#c9f0b0',
        16,
      );
    if (o.ar) return o.done(true);
    if (o.mob === 'boss') finale();
    if (o.id === 'giant') afterGiant();
  }
  async function lose() {
    const o = B.o;
    show(0);
    S0.hp = 0;
    hud();
    await wait(300);
    if (o.ar) {
      sfx.no();
      await wait(500);
      S0.hp = maxHp();
      await endB();
      return o.done(false);
    }
    // GAME OVER: 마지막 저장 지점에서 다시 할지 고름
    setTune('none');
    if (!Music.sting('gameover', S0.mv / 7)) sfx.no();
    const e = $('over'),
      n = B.bad;
    e.querySelector('p').textContent = `마지막 저장: ${where(lastPoint() || S0)}`;
    e.querySelector('small').textContent = n
      ? `이번에 틀린 문제 ${n}개는 가방 속 오답노트에 적어 뒀어요.`
      : '체력을 채우고 다시 시작해요.';
    e.hidden = false;
    await wait(900);
    const again = await new Promise((done) => {
      $('retry').onclick = () => done(1);
      $('quit').onclick = () => done(0);
    });
    sfx.tap();
    await fade(() => {
      e.hidden = true;
      rewind();
      B = null;
      tune = null;
      shake = 0;
      parts = [];
      floats = [];
      $('foe').hidden = true;
      for (const o of SC[S0.scene].o) if (o.fog) o.back = 0;
      if (again) play();
      else {
        save();
        home();
      }
    });
    if (again) caption(SC[S0.scene].t);
  }
  async function afterGiant() {
    await say(
      [
        S0.name,
        [
          '한 번에 사라졌어! 나도 저렇게 되고 말 거야!',
          '한 번에… 저게 교장 선생님의 힘이구나.',
          '우와, 한 번에 사라졌어! 저건 무슨 주문이지?',
          '한 방이라. 교장 선생님은 못 이기겠는데.',
        ],
        'brave',
      ],
      ['에르미', '…저 주문, 어디서 본 것 같은데. 아니, 아무것도 아니야.'],
      [
        '매쓰로드 교장',
        'Q.E.D.는 라틴어로 "이것이 보이려던 것이었다"는 말의 머리글자라네. 증명이 끝났을 때 쓰지.',
      ],
      [
        '매쓰로드 교장',
        '힘이 세서 이긴 것이 아닐세. 자네가 세 번을 바르게 이어 준 덕에 끝맺을 수 있었던 게야.',
        'smile',
      ],
      ['매쓰로드 교장', '자, 돌아가세. 오랜만에 걸었더니… 콜록, 콜록.'],
      [S0.name, '교장 선생님, 괜찮으세요? 손수건에 검은 점이….'],
      ['매쓰로드 교장', '잉크일세. 아까 책상에서 묻은 모양이야. 신경 쓰지 말게.'],
    );
    busy = false;
    hud();
    save();
  }
  async function walkEnd() {
    ally.back = 0;
    await say(
      ['매쓰로드 교장', '이제 학교가 조용하군. 함께 싸워 주어 고맙네, {이름}.', 'smile'],
      ['매쓰로드 교장', '이건 스승이 주는 심부름값일세. 전투장에서도 통할 휘장도 하나 넣었네.'],
    );
    S0.sq = 3;
    S0.gold += 100;
    S0.em[0]++;
    sfx.up();
    save();
    hud();
    await sheet(
      '<h2>흔들리는 학교 완료</h2><p>매쓰로드 교장과 함께 거대한 뿌리를 막아 냈어요.</p><p class="purse">금화 100, 브론즈 휘장 1개를 받았어요.</p>',
      '고맙습니다',
    );
    busy = false;
    build(S0.scene);
    hud();
  }
  async function finale() {
    S0.q = 5;
    hud();
    shake = 12;
    burst(P.x, P.y - 60, ['#b394d2', '#fff0a8'], 50);
    sfx.up();
    save();
    tune = 'ending';
    await say(
      ['모순', '등호가… 이어진다. 같은 것은, 같을 수밖에 없는 건가…'],
      ['모순', '너는 무엇을 닫았는지 모르고 있다. 사라진 건, 등호가 처음이 아니다.'],
      ['에르미', '두 줄이 나란해졌어! 길이도 같고, 영원히 만나지 않는 두 줄. 이보다 더 같은 건 없지!'],
      ['매쓰로드 교장', '장하네, {이름}! 뜻을 알고 쓴 주문이 온 학교를 살렸어.', 'smile'],
      ['루미', '정말 고마워! …어? 방금 내 손끝이 잠깐 투명해 보였는데. 기분 탓이겠지?'],
      ['루미', '그런데 저기 봐. 호수 위에 입을 크게 벌린 이상한 기호가 떠올랐어…'],
    );
    await report();
    tune = null;
    go('yard', 16.9, 2.6);
  }
  async function report() {
    const n = S0.ok + S0.no;
    await sheet(
      `<h2>1화 끝</h2><p>${esc(S0.name)} 마법사가 사라진 등호를 되찾았어요.</p><div class="stat"><div><b>${n ? Math.round((S0.ok / n) * 100) : 0}%</b>정답률</div><div><b>${S0.ok}</b>맞힌 문제</div><div><b>${S0.best}</b>최고 연속 정답</div></div><hr><h3>다음 이야기</h3><p>2화. 부등호의 입은 왜 큰 쪽으로 벌어질까?</p>`,
      '중앙 홀로 돌아가기',
    );
  }

  /* ---------- 전투장: 세 상대를 잇따라 이김. 이길수록 상금이 커지지만 지면 절반만 남음 ---------- */
  // 고르는 창. html 안의 [data-r]과 아래 버튼 bs = [[이름, 값]] 중 누른 것의 값을 돌려줌
  const choose = (html, bs = [], wire) => {
    busy = true;
    const d = $('sheet'),
      b = d.querySelector('.in');
    b.innerHTML =
      html +
      bs.map(([n, v], i) => `<button class="btn ${i ? 'sub' : 'go'}" data-r="${v}">${n}</button>`).join('');
    d.hidden = false;
    b.scrollTop = 0;
    return new Promise((r) => {
      b.querySelectorAll('[data-r]').forEach(
        (x) =>
          (x.onclick = () => {
            sfx.tap();
            d.hidden = true;
            busy = false;
            r(x.dataset.r);
          }),
      );
      wire?.(b);
    });
  };
  const num = (n) => n.toLocaleString(),
    badge = ([t, n]) => `${ARENA[t].n} 휘장 ${n}개`,
    purse = () => `<p class="purse">가진 금화 <b>${num(S0.gold)}</b></p>`,
    prize = (a, r) => Math.round(a.gold * STEP[r]);
  async function arena() {
    const why = (a, i) =>
      i > S0.clr
        ? `${ARENA[i - 1].n} 우승 필요`
        : S0.rank < a.lv
          ? `레벨 ${a.lv} 필요`
          : i === 4 && S0.q < 5
            ? '1화를 끝내면 열려요'
            : S0.gold < a.fee
              ? '참가비 부족'
              : '';
    const t = await choose(
      `<h2>전투장</h2><p>세 상대를 잇따라 이기면 우승이에요. 도중에는 체력이 회복되지 않아요. 중간에 멈추면 모은 상금을 모두 받고, 지면 절반만 받아요.</p>${purse()}<div class="goods">${ARENA.map(
        (a, i) => {
          const no = why(a, i);
          return `<div class="${no ? 'off' : ''}"><p><b>${a.n}</b><br>우승 상금 ${STEP.reduce((s, _, r) => s + prize(a, r), 0)}, 참가비 ${a.fee || '없음'}<br>가진 휘장 ${S0.em[i]}개</p><button class="btn" data-r="${i}" ${no ? 'disabled' : ''}>${no || '도전하기'}</button></div>`;
        },
      ).join('')}</div>`,
      [['나가기', -1]],
    );
    if (+t < 0) return hud();
    const a = ARENA[+t];
    S0.gold -= a.fee;
    S0.hp = maxHp();
    save();
    hud();
    let pot = 0,
      last = '';
    for (let r = 0; r < 3; r++) {
      const end = r === 2,
        k = end && +t === 4 ? 'boss' : pick(KINDS.filter((x) => x !== last)),
        b = MOB[k],
        ar = {};
      last = k;
      const [base, hit] = FOE[k];
      const m = {
        n: k === 'boss' ? '모순의 잔상' : `${a.n} ${b.n}`,
        hp: Math.round(base * a.hp * [1, 1.15, 1.35][r]),
        at: (hit + (end ? 1 : 0)) * a.at,
        xp: Math.round((k === 'boss' ? 40 : b.xp) * (1 + 0.5 * +t)),
      };
      const won = await new Promise((done) => fight({ id: 'arena', mob: k, m, ar, done }));
      if (!won) {
        const g = Math.floor(pot / 2);
        S0.gold += g;
        hud();
        save();
        return sheet(
          `<h2>아쉽게 졌어요</h2><p>${['첫', '두', '세'][r]} 번째 상대에게 막혔어요. ${pot ? `모은 상금 ${pot} 가운데 절반인 <b>금화 ${g}</b>를 받았어요.` : '아직 모은 상금이 없었어요.'}</p><p>틀린 문제는 가방 속 오답노트에 풀이와 함께 있어요.</p>`,
          '확인했어요',
        );
      }
      const g = prize(a, r),
        plus = ar.clean ? Math.round(g * 0.3) : 0;
      pot += g + plus;
      const line = `<p>상금 ${g}${plus ? ` + 한 문제도 안 틀린 보너스 ${plus}` : ''}</p><p class="purse">모은 상금 <b>${pot}</b></p>`;
      if (!end) {
        const c = await choose(
          `<h2>${['첫', '두'][r]} 번째 승리</h2>${line}<p>남은 체력 ${S0.hp} / ${maxHp()}. 다음 상대는 더 세고, 상금은 ${prize(a, r + 1)}이에요.</p>`,
          [
            ['다음 상대와 싸우기', 1],
            ['여기서 멈추고 상금 받기', 0],
          ],
        );
        if (+c) continue;
      } else {
        S0.em[+t]++;
        S0.clr = Math.max(S0.clr, +t + 1);
      }
      S0.gold += pot;
      S0.hp = maxHp();
      hud();
      save();
      if (end) sfx.up();
      return sheet(
        end
          ? `<h2>${a.n} 우승!</h2>${line}<p><b>${a.n} 휘장</b> 1개를 받았어요. 지금 ${S0.em[+t]}개예요.</p>`
          : `<h2>상금을 받았어요</h2><p>금화 ${pot}을 챙겨 나왔어요. 휘장은 세 번 모두 이겨야 받을 수 있어요.</p>`,
        '중앙 홀로 돌아가기',
      );
    }
  }

  const mobs = (s) => {
    const c = {};
    for (const m of s.ms) c[m.n] = (c[m.n] || 0) + 1;
    return Object.entries(c)
      .map(([n, k]) => (k > 1 ? `${n} ${k}마리` : n))
      .join(', ');
  };
  async function train() {
    for (let n = S0.tr + 1; ;) {
      const s = stageOf(n),
        first = n > S0.tr,
        goal = (((S0.tr / 5) | 0) + 1) * 5,
        left = goal - S0.tr,
        pay = first ? s.gold : 2;
      const c = await choose(
        `<h2>별빛 수련 ${n}단계</h2>${honor() ? `<p>칭호: <b>${honor()}</b></p>` : ''}<p class="steps" aria-label="${goal}단계까지 ${left}번 남음">${'★'.repeat(5 - left)}${'☆'.repeat(left)}<small>${goal}단계 보상: 금화 ${stageOf(goal).gold}${GIFT[goal] ? `, ${GIFT[goal]}` : ''}</small></p><hr><p><b>${mobs(s)}</b>${s.tr ? `<br>${s.tr.d}` : ''}${s.rule ? `<br><span class="cost">규칙: ${TWIST[s.rule]}</span>` : ''}</p><p class="purse">${first ? '첫 돌파 보상' : '다시 하기 보상'}: 금화 ${pay}</p>`,
        [['루미와 도전하기', 'go'], ...(S0.tr ? [['깬 단계 다시 하기', 'old']] : []), ['그만하기', 'out']],
      );
      if (c === 'out') return hud();
      if (c === 'old') {
        const o = await choose(
          `<h2>깬 단계 다시 하기</h2><p>경험치는 그대로, 금화는 2만 받아요.</p><div class="row old">${Array.from({ length: S0.tr }, (_, i) => `<button class="btn" data-r="${S0.tr - i}">${S0.tr - i}</button>`).join('')}</div>`,
          [['뒤로', 0]],
        );
        n = +o || S0.tr + 1;
        continue;
      }
      S0.hp = maxHp();
      hud();
      const won = await new Promise((done) =>
        fight({ id: 'spar', mob: s.ks[0], foes: s.ks, ms: s.ms, tr: s, ar: {}, done }),
      );
      if (!won) {
        const a = await choose(
          `<h2>아쉬워요</h2><p>${s.rule === 'clean' ? '한 문제도 틀리면 안 되는 단계였어요. ' : ''}잃은 것은 없어요. 틀린 문제는 오답노트에 풀이와 함께 있고, 수련에서 비슷한 문제가 다시 나와요.</p>`,
          [
            ['다시 도전하기', 1],
            ['그만하기', 0],
          ],
        );
        if (+a) continue;
        return hud();
      }
      S0.gold += pay;
      if (first) S0.tr = n;
      S0.hp = maxHp();
      hud();
      save();
      if (first && TALE[n]) await say(...TALE[n]);
      const a = await choose(
        `<h2>${n}단계 ${first ? '돌파!' : '성공'}</h2><p class="purse">금화 +${pay}</p>${first && GIFT[n] ? `<p><b>${GIFT[n]}</b></p>` : ''}`,
        [
          [`${S0.tr + 1}단계로`, 1],
          ['그만하기', 0],
        ],
      );
      if (!+a) return hud();
      n = S0.tr + 1;
    }
  }
  // 루미의 기억. 정체는 5화에서 밝혀지므로 여기서는 실마리만 줌
  const TALE = {
    10: [
      ['루미', '있잖아, 방금 싸우다가 생각난 게 있어.', 'smile'],
      [
        '루미',
        '누가 나한테 창이랑 방패 이야기를 해 주곤 했어. 잠들기 전마다. 목소리는 기억나는데 얼굴이 안 떠올라.',
      ],
      ['에르미', '…그 이야기, 끝이 어떻게 돼?'],
      ['루미', '모르겠어. 늘 끝나기 전에 잠들었거든.'],
    ],
    20: [
      ['루미', '학교 종소리 말이야. 지금은 세 번 울리잖아. 그런데 나는 자꾸 네 번째를 기다리게 돼.'],
      ['에르미', '네 번 울리던 건 아주 옛날 일이야. …라고 들었어. 나도 들은 거야!'],
      ['루미', '에르미, 너 가끔 이상해.', 'smile'],
    ],
    30: [
      ['루미', '계단이 보였어. 아주 긴 계단. 누가 내 손을 꼭 잡고 있었어.'],
      ['루미', '그런데 그다음이 없어. 책장이 뜯긴 것처럼 거기서 뚝 끊겨.', 'sad'],
      ['에르미', '비어 있는 거랑 없는 건 달라. 분명히 있었던 거야.'],
      ['루미', '…응. 고마워. 너희랑 있으면 꼭 다 떠오를 것 같아.', 'smile'],
    ],
  };

  /* ---------- 부탁 게시판과 숨은 퀘스트 ---------- */
  async function truth(id, line) {
    S0.tru.push(id);
    sfx.up();
    save();
    await sheet(
      `<h2>진실의 조각</h2><p>${line}</p><p>무엇을 뜻하는지는 아직 알 수 없어요. 가방의 퀘스트에 적어 두었어요.</p>`,
      '기억해 두기',
    );
  }
  async function board() {
    for (;;) {
      const rows = ERRAND.map((e, i) => {
        const st = S0.rq[i],
          open = e.need(S0),
          ok = st === 1 && done(i),
          lab =
            st === 2
              ? '끝냄'
              : !open
                ? '아직 못 맡음'
                : !st
                  ? '맡기'
                  : ok
                    ? '보상 받기'
                    : e.go && (e.go !== 'order' || S0.pg > 2)
                      ? '시작하기'
                      : '하는 중';
        return `<div class="${st === 2 || !open ? 'off' : ''}"><p><b>${e.n}</b><br>${e.by}<br>${st === 1 ? e.todo + (i === 1 ? ` ${S0.pg} / 3` : i === 4 ? ` ${S0.streak} / 5` : '') : e.d}<br><span class="cost">금화 ${e.gold}</span></p><button class="btn" data-r="${i}" ${/끝냄|아직|하는/.test(lab) ? 'disabled' : ''}>${lab}</button></div>`;
      }).join('');
      const c = await choose(
        `<h2>부탁 게시판</h2><p>학교 사람들이 붙여 둔 부탁이에요.</p><div class="goods">${rows}</div>`,
        [['나가기', -1]],
      );
      if (+c < 0) break;
      const e = ERRAND[c];
      if (!S0.rq[c]) S0.rq[c] = 1;
      else if (done(+c)) {
        S0.rq[c] = 2;
        S0.gold += e.gold;
        sfx.up();
        hud();
        save();
        await sheet(
          `<h2>${e.n} 완료</h2><p>${e.by}: "${e.bye}"</p><p class="purse">금화 +${e.gold}</p>`,
          '고맙습니다',
        );
        if (ERRAND.every((_, i) => S0.rq[i] === 2))
          await sheet(
            "<h2>부탁을 모두 들어줬어요</h2><p>칭호 <b>'학교의 해결사'</b>를 얻었어요.</p>",
            '뿌듯해요',
          );
        busy = false;
      } else if (await { pair: potions, order: papers, scale: scales }[e.go]()) S0.rq['p' + c] = 1;
      save();
    }
    hud();
    save();
  }
  // 놀이 창. draw(창)가 그리고, 끝나면 end(true)를 부름
  const play1 = (html, wire) =>
    new Promise((done1) => {
      choose(html, [['그만하기', 0]], (b) =>
        wire(b, (v) => {
          $('sheet').hidden = true;
          busy = false;
          done1(v);
        }),
      ).then(() => done1(false));
    });
  function potions() {
    const l = [];
    for (const p of shuf([...PAIRS[S0.lv]])) if (l.length < 4 && !l.some((x) => x[1] === p[1])) l.push(p);
    const cards = shuf(l.flatMap((p, i) => p.map((t) => [i, t])));
    let on = null,
      left = 4;
    return play1(
      `<h2>뒤섞인 물약</h2><p>값이 같은 병 두 개를 차례로 누르세요.</p><div class="flask">${cards.map(([i, t]) => `<button class="btn" data-p="${i}">${optHTML(t)}</button>`).join('')}</div>`,
      (b, end) =>
        b.querySelectorAll('[data-p]').forEach(
          (x) =>
            (x.onclick = () => {
              if (x === on) {
                x.classList.remove('on');
                on = null;
                return;
              }
              if (!on) {
                sfx.tap();
                on = x;
                x.classList.add('on');
                return;
              }
              const y = on;
              on = null;
              y.classList.remove('on');
              if (x.dataset.p !== y.dataset.p) return sfx.no();
              sfx.ok();
              for (const z of [x, y]) {
                z.disabled = true;
                z.classList.add('ok');
              }
              if (!--left) setTimeout(() => end(true), 600);
            }),
        ),
    );
  }
  function papers() {
    const s = pick(STEPS),
      l = shuf(s.l.map((t, i) => [i, t]));
    let next = 0;
    return play1(
      `<h2>흩어진 풀이 쪽지</h2><p>${T('$' + s.e + '$')}</p><p>먼저 할 일부터 차례로 누르세요.</p><div class="flask" style="grid-template-columns:1fr">${l.map(([i, t]) => `<button class="btn" data-p="${i}">${T(t)}</button>`).join('')}</div>`,
      (b, end) =>
        b.querySelectorAll('[data-p]').forEach(
          (x) =>
            (x.onclick = () => {
              if (+x.dataset.p !== next) return sfx.no();
              sfx.ok();
              x.disabled = true;
              x.classList.add('ok');
              x.prepend(`${++next}. `);
              if (next === 3) setTimeout(() => end(true), 700);
            }),
        ),
    );
  }
  async function scales() {
    for (let n = 0; n < 3; n++) {
      // 양쪽 합이 같게 나눌 수 있는 추를 만듦
      const k = 4 + n;
      let w;
      do {
        const a = Array.from({ length: k - 1 }, () => 1 + ((Math.random() * (7 + n * 3)) | 0)),
          half = 1 + ((Math.random() * (k - 2)) | 0),
          d = a.slice(0, half).reduce((x, y) => x + y, 0) - a.slice(half).reduce((x, y) => x + y, 0);
        w = [...a, Math.abs(d)];
      } while (!w[k - 1] || w[k - 1] > 20 || new Set(w).size < k - 1);
      w = shuf(w);
      const side = w.map(() => 0); // 0 왼쪽, 1 오른쪽
      const ok = await play1(
        `<h2>기울어진 저울 ${n + 1} / 3</h2><p>추를 누르면 반대쪽으로 옮겨져요. 양쪽을 같게 하세요.</p><div class="pan"><div></div><div></div></div><p class="purse" id="eq"></p>`,
        (b, end) => {
          const pans = b.querySelectorAll('.pan > div');
          const paint = () => {
            const sum = [0, 1].map((s) => w.reduce((t, x, i) => t + (side[i] === s ? x : 0), 0));
            pans.forEach((p, s) => {
              p.innerHTML = w
                .map((x, i) => (side[i] === s ? `<button class="btn" data-w="${i}">${x}</button>` : ''))
                .join('');
              p.style.transform = `translateY(${Math.max(-9, Math.min(9, (sum[s] - sum[1 - s]) * 0.7))}px)`;
            });
            $('eq').textContent =
              `${sum[0]} ${sum[0] === sum[1] ? '=' : sum[0] > sum[1] ? '>' : '<'} ${sum[1]}`;
            b.querySelectorAll('[data-w]').forEach(
              (x) =>
                (x.onclick = () => {
                  sfx.tap();
                  side[x.dataset.w] ^= 1;
                  paint();
                }),
            );
            if (sum[0] === sum[1]) {
              sfx.ok();
              b.querySelectorAll('[data-w]').forEach((x) => (x.disabled = true));
              setTimeout(() => end(true), 900);
            }
          };
          paint();
        },
      );
      if (!ok) return false;
    }
    return true;
  }
  function questHTML() {
    const row = (t, ok) => `<p class="quest ${ok ? 'done' : ''}">${t}</p>`,
      main = [
        '매쓰로드 교장에게 인사하기',
        '루미를 만나 이야기 듣기',
        '옛 서고에서 등호 조각 찾기',
        '시계탑에 올라가 모순 이기기',
      ];
    return `<h3>1화. 사라진 등호</h3>${main.map((t, i) => (i <= S0.q ? row(t, i < 3 ? S0.q > i : S0.q > 4) : '')).join('')}${
      S0.q >= 3 ? `<h3>함께 퀘스트</h3>${row('흔들리는 학교', S0.sq === 3)}` : ''
    }${S0.q >= 5 ? `<h3>별빛 수련</h3>${row(`루미와 ${S0.tr}단계까지 돌파`, S0.tr >= 30)}` : ''}<h3>부탁 ${ERRAND.filter((_, i) => S0.rq[i] === 2).length} / ${ERRAND.length}</h3>${
      ERRAND.map((e, i) =>
        S0.rq[i]
          ? row(
              `${e.n}${S0.rq[i] === 1 ? `: ${done(i) ? '게시판에서 보상 받기' : e.todo}` : ''}`,
              S0.rq[i] === 2,
            )
          : '',
      ).join('') || '<p>중앙 홀 왼쪽 위의 게시판에서 맡을 수 있어요.</p>'
    }<h3>뜻 카드 ${S0.wd.length} / ${WORDS.length}</h3>${WORDS.map((x, i) =>
      S0.wd.includes(i) ? row(`<b>${x.n}</b> ${x.h}, ${x.p}<br>${x.d}`, 1) : row('아직 찾지 못했어요'),
    ).join('')}<h3>진실의 조각 ${S0.tru.length}</h3>${
      [
        ['ink', '교장 선생님의 책상에는 잉크병이 없다.'],
        ['photo', '30년 전 사진에 한 사람의 자리가 하얗게 비어 있다.'],
      ]
        .filter(([k]) => S0.tru.includes(k))
        .map(([, t]) => row(t, 1))
        .join('') || '<p>이상한 점을 스스로 알아채면 모을 수 있어요.</p>'
    }`;
  }

  /* ---------- 상점: 금화와 휘장이 모두 있어야 삼 ---------- */
  const said = {}; // 사람마다 지난번에 한 말
  const next = (who, l) => l[(said[who] = ((said[who] ?? -1) + 1) % l.length)];
  const line = (who, kind) => {
    const l = KEEP[who][kind],
      k = who + kind;
    return l[(said[k] = ((said[k] ?? -1) + 1) % l.length)];
  };
  async function keeperTalk(who) {
    const x = KEEP[who];
    if (who === 'merca' && !S0.gift) {
      S0.gift = 1;
      S0.it.candy = (S0.it.candy || 0) + 2;
      save();
      await say(
        [x.n, '어서 와, 처음 보는 얼굴이구나! 여기는 별빛 상점, 나는 주인 메르카란다.'],
        [
          x.n,
          '첫 손님에게는 별사탕을 주는 게 우리 가게 규칙이지. 자, 두 개. 전투 중에 먹으면 기운이 날 거야.',
        ],
      );
      await sheet(
        '<h2>별사탕 2개를 받았어요</h2><p>전투에서 주문을 고를 때 <b>아이템</b>을 눌러 쓸 수 있어요.</p>',
        '고맙습니다',
      );
    } else await say([x.n, line(who, 'hi')]);
    for (;;) {
      const c = await choose(`<h2>${x.n}</h2><p>무엇을 할까요?</p>`, [
        [who === 'smith' ? '무기 보기' : '물건 보기', 'buy'],
        ['이야기하기', 'talk'],
        ['인사하고 물러나기', 'out'],
      ]);
      if (c === 'out') break;
      if (c === 'talk') await say(...line(who, 'talk').map((t) => [x.n, t]));
      else await shop(who);
    }
    busy = false;
    hud();
  }
  async function shop(who) {
    const keep = KEEP[who];
    let shelf = keep.shelf[0],
      word = who === 'smith' ? '손에 맞는 걸 골라 봐라.' : '뭘 구매할래?';
    for (let sure = ''; ;) {
      const own = shelf === 'w' ? S0.wps : S0.pts,
        now1 = shelf === 'w' ? S0.wp : S0.pt,
        names = { i: '아이템', p: '펫', w: '무기' };
      const goods =
        shelf === 'i'
          ? Object.entries(ITEM).map(([k, x]) => {
              const n = S0.it[k] || 0,
                lab = n >= 9 ? '가득 참' : S0.gold < x.gold ? '금화 부족' : '사기';
              return `<div class="${lab === '사기' ? '' : 'off'}"><canvas width="132" height="132" data-pet="${k}"></canvas><p><b>${x.n}</b>${n ? ` ${n}개` : ''}<br>${x.d}<br><span class="cost">금화 ${x.gold}</span></p><button class="btn" data-r="item:${k}" ${lab === '사기' ? '' : 'disabled'}>${lab}</button></div>`;
            })
          : (shelf === 'w'
              ? WEAPON.map((x, i) => [i, x])
                  .filter(([, x]) => x.h == null || x.h === S0.house)
                  .sort((a, b) => wrank(b[1]) - wrank(a[1]))
              : Object.entries(PET)
            ).map(([k, x]) => {
              const have = own.includes(k) && (shelf === 'w' || k !== 'comma' || S0.q >= 2),
                soon = (shelf === 'p' || x.h != null) && !x.ready,
                lack = !x.gold
                  ? '루미를 만나면 함께해요'
                  : S0.em[x.badge[0]] < x.badge[1]
                    ? '휘장 부족'
                    : S0.gold < x.gold
                      ? '금화 부족'
                      : '';
              const [txt, off] = have
                ? k === now1
                  ? ['쓰는 중', 1]
                  : [shelf === 'w' ? '바꿔 들기' : '데려가기', 0]
                : soon
                  ? ['그림 준비 중', 1]
                  : lack
                    ? [lack, 1]
                    : [sure === String(k) ? '정말 살까요?' : '사기', 0];
              return `<div class="${have ? '' : lack || soon ? 'off' : ''}"><canvas width="132" height="132" data-pet="${k}"></canvas><p>${x.h != null ? `<em>${HOUSE[x.h].n} 전용</em><br>` : ''}<b>${x.n}</b><br>${x.d}${
                have || !x.gold
                  ? ''
                  : `<br><span class="cost">금화 ${num(x.gold)}, ${badge(x.badge)} (지금 ${S0.em[x.badge[0]]}개)</span>`
              }</p><button class="btn" data-r="${have ? 'use' : 'buy'}:${k}" ${off ? 'disabled' : ''}>${txt}</button></div>`;
            });
      const top = $('sheet').querySelector('.in').scrollTop;
      const act = await choose(
        `<h2>${who === 'smith' ? '볼칸의 대장간' : '별빛 상점'}</h2><p class="quote">${keep.n}: "${word}"</p>${
          keep.shelf.length > 1
            ? `<div class="row two" id="tabs">${keep.shelf.map((k) => `<button class="btn" data-r="tab:${k}" aria-pressed="${k === shelf}">${names[k]}</button>`).join('')}</div>`
            : ''
        }${purse()}<div class="goods">${goods.join('')}</div>`,
        [['그만 보기', 'out']],
        (b) => {
          b.querySelectorAll('[data-pet]').forEach((c) => petIcon(c, c.dataset.pet));
          if (word !== '뭘 구매할래?') b.scrollTop = top;
        },
      );
      const [what, key] = act.split(':'),
        id = shelf === 'w' ? +key : key;
      if (what === 'out') break;
      if (what === 'tab') {
        shelf = key;
        sure = '';
        word = '뭘 구매할래?';
        continue;
      }
      if (what === 'item') {
        const x = ITEM[key];
        if (S0.gold < x.gold) continue;
        S0.gold -= x.gold;
        S0.it[key] = (S0.it[key] || 0) + 1;
        word = line(who, 'sold');
        sfx.ok();
        hud();
        save();
        continue;
      }
      if (what === 'buy' && sure !== key) {
        sure = key;
        word = who === 'smith' ? '정말 그걸로 하겠나?' : '정말 그걸로 할래?';
        continue;
      }
      sure = '';
      if (what === 'buy') {
        const x = shelf === 'w' ? WEAPON[id] : PET[id];
        if (S0.gold < x.gold || S0.em[x.badge[0]] < x.badge[1]) continue;
        S0.gold -= x.gold;
        S0.em[x.badge[0]] -= x.badge[1];
        (shelf === 'w' ? S0.wps : S0.pts).push(id);
        word = line(who, 'sold');
        sfx.up();
      }
      if (shelf === 'w') S0.wp = id;
      else S0.pt = id;
      hud();
      save();
    }
    hud();
  }
  function petIcon(c, k) {
    const t = c.getContext('2d'),
      w = ARMS[k] || GOODS[k],
      f = w || FIELD[k],
      a = f && IMG[f.f];
    if (!a || !usable(a)) {
      t.fillStyle = '#6a5a4a';
      t.font = `700 20px 'Gothic A1',sans-serif`;
      t.textAlign = 'center';
      t.fillText('그림', 66, 62);
      t.fillText('준비 중', 66, 88);
      return;
    }
    if (w) {
      const z = Math.min(124 / a.naturalHeight, 124 / a.naturalWidth);
      t.translate(66, 66);
      if (a.naturalHeight > a.naturalWidth * 1.6 && k !== '5') t.rotate(0.5);
      t.imageSmoothingQuality = 'high';
      t.drawImage(
        a,
        (-a.naturalWidth * z) / 2,
        (-a.naturalHeight * z) / 2,
        a.naturalWidth * z,
        a.naturalHeight * z,
      );
      return;
    }
    const h = f.foot[1] - f.top,
      z = 118 / h;
    t.imageSmoothingQuality = 'high';
    t.drawImage(a, 66 - f.foot[0] * z, 7 - f.top * z, a.naturalWidth * z, a.naturalHeight * z);
  }

  /* ---------- 도감: 만난 몬스터와 함께하는 펫. 아직 못 만난 것은 그림자로 보임 ---------- */
  // d 소개, h 아직 못 만났을 때 보이는 실마리
  const DEX = {
    slime: {
      d: '몸이 빼기(−) 모양이에요. 부딪힐 때마다 기운을 조금씩 빼 가요.',
      h: '옛 서고의 안개구름 속에 숨어 있어요.',
    },
    shroom: {
      d: '갓에 루트(√)가 새겨져 있어요. 제곱하면 처음 수가 되는 뿌리를 찾아다녀요.',
      h: '뜻 책을 두 권 읽으면 안개구름에서 나타나요.',
    },
    hedge: {
      d: '가시가 모두 더하기(+) 모양이에요. 친구를 만나면 가시부터 더해요.',
      h: '뜻 책을 두 권 읽으면 안개구름에서 나타나요.',
    },
    crab: {
      d: '집게가 괄호 모양이에요. 괄호 안에 든 것은 먼저 계산해야 직성이 풀려요.',
      h: '뜻 책을 모두 읽으면 안개구름에서 나타나요.',
    },
    beetle: {
      d: '등에 나누기(÷)를 지고 다녀요. 무엇이든 똑같이 나누고 싶어 해요.',
      h: '뜻 책을 모두 읽으면 안개구름에서 나타나요.',
    },
    crane: {
      d: '한 발로 서서 다른 발로 원을 그려요. 한 점에서 거리가 같은 점을 모두 모으면 원이 돼요.',
      h: '뜻 책을 모두 읽으면 안개구름에서 나타나요.',
    },
    golem: {
      d: '별빛이 오랫동안 굳어 생긴 희귀한 골렘이에요. 이기면 금화를 많이 줘요.',
      h: '등호 조각을 찾은 뒤, 안개구름에서 가끔 나와요.',
      rare: 1,
    },
    giant: {
      d: '땅속에서 수백 년을 잠들었던 거대한 버섯이에요. 서고를 뒤덮은 뿌리의 주인이에요.',
      h: '등호 조각을 찾은 뒤, 학교가 흔들리면 그 원인을 쫓아가 보세요.',
      myth: 1,
    },
    boss: {
      d: '뭐든 뚫는 창과 뭐든 막는 방패를 함께 들었어요. 둘 다 참일 수는 없으니, 그 이름이 모순이에요.',
      h: '시계탑 꼭대기에서 기다리고 있어요.',
      myth: 1,
    },
    giantC: {
      d: '괄호 속에 괄호를 겹겹이 지고 커진 게예요. 가장 안쪽부터 차근차근 풀어야 해요.',
      h: '안개구름에서 가끔 나와요. 1화를 마친 뒤 별빛 수련 5단계에도 있어요.',
      rare: 1,
    },
    giantS: {
      d: '빼고 또 빼도 줄지 않는 슬라임이에요. 음수를 빼면 오히려 커지거든요.',
      h: '안개구름에서 가끔 나와요. 1화를 마친 뒤 별빛 수련 15단계에도 있어요.',
      rare: 1,
    },
    xslime: { d: '검은 잉크가 스며든 슬라임이에요. 빼앗은 기운으로 제 몸을 채워요.', rare: 1 },
    xshroom: { d: '검은 잉크가 스며든 버섯이에요. 뿌리가 어디로 뻗는지 저도 몰라요.', rare: 1 },
    xhedge: { d: '검은 잉크가 스며든 고슴도치예요. 가시를 멈추지 못하고 계속 더해요.', rare: 1 },
    xcrab: { d: '검은 잉크가 스며든 게예요. 괄호를 열기만 하고 닫는 법을 잊었어요.', rare: 1 },
    xbeetle: { d: '검은 잉크가 스며든 딱정벌레예요. 0으로도 나누려고 해서 큰일이에요.', rare: 1 },
    xcrane: { d: '검은 잉크가 스며든 두루미예요. 중심을 잃어 원이 자꾸 어긋나요.', rare: 1 },
  };
  // 화마다 등급별로 모두 이기면 받는 보상. 다음 화의 몬스터에는 DEX에 ep: 2처럼 적음
  const GRADE = [
    {
      k: 'c',
      n: '일반',
      f: (x) => !x.rare && !x.myth,
      gold: 200,
      it: ['candy', 3],
      t: '금화 200, 별사탕 3개',
    },
    { k: 'r', n: '희귀', f: (x) => x.rare, gold: 600, it: ['clover', 3], t: '금화 600, 네잎 수첩 3개' },
    { k: 'm', n: '전설', f: (x) => x.myth, gold: 1000, hp: 10, t: '금화 1,000, 최대 체력 +10' },
  ];
  const SET = { k: 'a', n: '도감 완성', gold: 1000, t: "칭호 '안개 수집가', 금화 1,000" };
  const DEXP = [1]; // 도감이 열린 화
  const team = (ep, gr) => Object.keys(DEX).filter((k) => (DEX[k].ep || 1) === ep && (!gr || gr.f(DEX[k])));
  const full = (ep, gr) => team(ep, gr.f && gr).every((k) => S0.mb[k] > 0);
  const gift = (ep, gr) => full(ep, gr) && !S0.dr[ep + gr.k];
  const gifts = () => DEXP.some((ep) => [...GRADE, SET].some((gr) => gift(ep, gr)));
  let dex = null;
  const owned = (k) => (k === 'comma' ? S0.q >= 2 : S0.pts.includes(k));
  function dexHTML() {
    const ms = Object.keys(DEX),
      ps = Object.keys(PET),
      met = ms.filter((k) => k in S0.mb),
      got = ps.filter(owned),
      cell = (k, on) =>
        `<button class="btn dex${on ? '' : ' un'}" data-dex="${k}" aria-pressed="${dex === k}"><canvas width="132" height="132" data-shape="${k}" data-on="${on ? 1 : ''}"></canvas>${on ? (MOB[k] || PET[k]).n : '???'}</button>`;
    if (!dex || !(DEX[dex] || PET[dex])) dex = met.at(-1) || got[0] || ms[0];
    const m = MOB[dex],
      on = m ? dex in S0.mb : owned(dex),
      about = m
        ? on
          ? `${DEX[dex].d}</p><p>${m.tr ? `<b>${m.tr.n}</b> ${m.tr.d}<br>` : ''}${S0.mb[dex] ? `이긴 횟수 <b>${S0.mb[dex]}</b>번` : '<b>아직 이기지 못했어요</b>'}`
          : DEX[dex].h || '검은 잉크가 스며들어 모습이 달라진 몬스터예요. 안개구름에서 가끔 나와요.'
        : on
          ? `${PET[dex].d}</p><p>${S0.pt === dex ? '지금 함께 다니고 있어요.' : '상점에서 바꿔 데려갈 수 있어요.'}`
          : dex === 'comma'
            ? '루미를 만나면 함께해요.'
            : `메르카의 상점에서 기다리고 있어요.</p><p>${PET[dex].d}`;
    return `<div id="dexcard"${m && DEX[dex].myth ? ' class="myth"' : ''}><canvas width="264" height="264" data-shape="${dex}" data-on="${on ? 1 : ''}"></canvas><div><h3>${on ? (m || PET[dex]).n : '???'}${m && DEX[dex].myth ? ' <em class="myth">전설</em>' : m && DEX[dex].rare ? ' <em>희귀</em>' : ''}</h3><p>${about}</p></div></div>
${DEXP.map((ep) => {
  const row = (gr, l) => {
    const n = l.filter((k) => S0.mb[k] > 0).length,
      got1 = S0.dr[ep + gr.k];
    return `<div class="prize${got1 ? ' got' : ''}"><span><b>${gr.f ? '모두 이기면' : ep + '화 도감을 완성하면'}</b> ${gr.t}</span>${got1 ? '<i>받았어요</i>' : gift(ep, gr) ? `<button class="btn" data-gift="${ep}${gr.k}">받기</button>` : `<i>${n} / ${l.length}</i>`}</div>`;
  };
  return `<h3 class="ep">${ep}화 도감</h3>${row(SET, team(ep))}${[GRADE[2], GRADE[1], GRADE[0]]
    .map((gr) => {
      const l = team(ep, gr);
      return `<h3>${gr.n} <small>${{ m: '이야기의 보스. 이긴 뒤에는 안개구름에서도 아주 드물게', r: '안개구름에서 가끔', c: '안개구름에서 자주' }[gr.k]}</small></h3><div class="dexs${gr.k === 'm' ? ' myth' : gr.k === 'r' ? ' rare' : ''}">${l.map((k) => cell(k, k in S0.mb)).join('')}</div>${row(gr, l)}`;
    })
    .join('')}`;
}).join('')}
<h3>펫 <small>${got.length} / ${ps.length}</small></h3><div class="dexs">${ps.map((k) => cell(k, owned(k))).join('')}</div>
<p class="aid">2화가 열리면 2화 도감이 새로 펼쳐져요.</p>`;
  }
  // 그림을 칸에 꽉 차게. 아직 못 만났으면 검은 그림자로
  const BOX = {};
  function shape(c) {
    const f = FIELD[c.dataset.shape],
      a = f && IMG[f.f],
      t = c.getContext('2d'),
      W1 = c.width;
    if (!a) return;
    const put = () => {
      const b = (BOX[f.f] ??= (() => {
        const n = 96,
          o = document.createElement('canvas'),
          q = o.getContext('2d', { willReadFrequently: true });
        o.width = o.height = n;
        q.drawImage(a, 0, 0, n, n);
        const d = q.getImageData(0, 0, n, n).data;
        let [x0, y0, x1, y1] = [n, n, 0, 0];
        for (let i = 0; i < n * n; i++)
          if (d[i * 4 + 3] > 60) {
            x0 = Math.min(x0, i % n);
            x1 = Math.max(x1, (i % n) + 1);
            y0 = Math.min(y0, (i / n) | 0);
            y1 = Math.max(y1, ((i / n) | 0) + 1);
          }
        return [x0 / n, y0 / n, (x1 - x0) / n, (y1 - y0) / n].map(
          (v, i) => v * (i % 2 ? a.naturalHeight : a.naturalWidth),
        );
      })());
      const z = (W1 * 0.92) / Math.max(b[2], b[3]);
      t.clearRect(0, 0, W1, W1);
      t.imageSmoothingQuality = 'high';
      t.drawImage(a, ...b, (W1 - b[2] * z) / 2, W1 * 0.96 - b[3] * z, b[2] * z, b[3] * z);
      if (c.dataset.on) return;
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = '#3a2c34';
      t.fillRect(0, 0, W1, W1);
    };
    usable(a) ? put() : a.addEventListener('load', put, { once: true });
  }

  /* ---------- 가방 ---------- */
  let tab = 0;
  function bagHTML() {
    const ts = TOPICS[S0.lv],
      items = [
        ...ts.slice(0, S0.books).map((t) => ['book', t.n]),
        ...(S0.q >= 2 ? [['comma', '에르미']] : []),
        ...(S0.q >= 5 ? [['pair', '되찾은 등호']] : S0.q >= 3 ? [['bar', '등호 조각']] : []),
      ];
    while (items.length < 8) items.push([]);
    return (
      `<h2>가방</h2><p>${HOUSE[S0.house].on} <b>${HOUSE[S0.house].n}</b> ${HOUSE[S0.house].k}<br>${LOOK[S0.hair].n}의 특성 <b>${LOOK[S0.hair].tn}</b>: ${LOOK[S0.hair].td}</p>${honor() ? `<p>칭호: <b>${honor()}</b></p>` : ''}<div class="row" id="tabs">${[
        [0, '소지품'],
        [1, '퀘스트'],
        [4, gifts() ? '도감 !' : '도감'],
        [2, '오답'],
        [3, '설정'],
      ]
        .map(([i, n]) => `<button class="btn" data-tab="${i}" aria-pressed="${i === tab}">${n}</button>`)
        .join('')}</div>` +
      [
        `<div id="slots">${items.map(([k, n]) => `<div><canvas width="120" height="120" data-ic="${k || ''}"></canvas>${n || '&nbsp;'}</div>`).join('')}</div>${
          Object.keys(ITEM).some((k) => S0.it[k])
            ? `<h3>아이템</h3><div class="goods">${Object.entries(ITEM)
                .filter(([k]) => S0.it[k])
                .map(
                  ([k, x]) =>
                    `<div><canvas width="132" height="132" data-pet="${k}"></canvas><p><b>${x.n}</b> ${S0.it[k]}개<br>${x.d}</p>${x.when === 'walk' ? `<button class="btn" data-use="${k}" ${(k === 'clover' && S0.clover) || (k === 'feather' && S0.scene === 'yard') ? 'disabled' : ''}>${k === 'clover' && S0.clover ? '펼쳐 둠' : '쓰기'}</button>` : '<span class="cost">전투에서</span>'}</div>`,
                )
                .join('')}</div>`
            : ''
        }${
          S0.books
            ? ts
                .slice(0, S0.books)
                .map((t) => `<h3>${t.n}</h3><p>${T(t.mean)}</p>`)
                .join('')
            : '<p style="margin-top:12px">아직 읽은 뜻 책이 없어요. 옛 서고에서 찾을 수 있어요.</p>'
        }`,
        questHTML(),
        S0.wrong
          .map(
            (w) =>
              `<h3>${w.t}</h3><p>${T(w.q)}<br>내 답 ${optHTML(w.m)}, 정답 ${optHTML(w.a)}<br>${T(w.ex)}</p>`,
          )
          .join('<hr>') || '<p>틀린 문제가 여기에 풀이와 함께 쌓여요.</p>',
        `<h3>문제 난이도</h3><div class="row">${Object.entries(LV)
          .map(([k, n]) => `<button class="btn" data-lv="${k}" aria-pressed="${k === S0.lv}">${n}</button>`)
          .join(
            '',
          )}</div>${S0.hs ? '' : '<h3>기숙사 다시 고르기</h3><p>기숙사마다 싸우는 방식이 새로 생겼어요. 이 캐릭터는 한 번만 바꿀 수 있어요.</p><div class="row" id="house2"></div><div id="hinfo2"></div><button class="btn sub" id="hok">이 기숙사로 정하기</button>'}<h3>소리</h3>${[
          ['mv', '배경음악'],
          ['sv', '효과음'],
        ]
          .map(
            ([k, n]) =>
              `<label class="vol"><span>${n}</span><input type="range" id="${k}" min="0" max="10" value="${S0[k]}"><output>${S0[k]}</output></label>`,
          )
          .join('')}<h3>저장</h3><button class="btn sub" id="rst">이 캐릭터를 지우고 새로 시작</button>`,
        tab === 4 ? dexHTML() : '',
      ][tab] +
      '<button class="btn sub" id="home">저장하고 첫 화면으로</button>'
    );
  }
  function bag() {
    sheet(bagHTML());
    document.querySelectorAll('[data-ic]').forEach((c) => c.dataset.ic && icon(c, c.dataset.ic));
    document.querySelectorAll('[data-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          sfx.tap();
          tab = +b.dataset.tab;
          bag();
        }),
    );
    document.querySelectorAll('[data-lv]').forEach(
      (b) =>
        (b.onclick = () => {
          sfx.tap();
          S0.lv = b.dataset.lv;
          save();
          bag();
        }),
    );
    document.querySelectorAll('#sheet [data-pet]').forEach((c) => petIcon(c, c.dataset.pet));
    document.querySelectorAll('[data-use]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.use;
          S0.it[k]--;
          sfx.up();
          $('sheet').hidden = true;
          busy = false;
          if (k === 'clover') {
            S0.clover = 1;
            float('다음 전투 경험치 2배', P.x, P.y - 84, '#f5dfa6', 14);
          }
          if (k === 'whistle') {
            quiet = now + 60;
            float('1분 동안 구름이 잠잠해요', P.x, P.y - 84, '#f5dfa6', 14);
          }
          save();
          if (k === 'feather') go('yard', ...SC.yard.spawn);
        }),
    );
    $('home').onclick = () => {
      sfx.tap();
      home();
    };
    document.querySelectorAll('[data-shape]').forEach(shape);
    document.querySelectorAll('[data-gift]').forEach(
      (b) =>
        (b.onclick = () => {
          const ep = parseInt(b.dataset.gift),
            gr = [...GRADE, SET].find((x) => x.k === b.dataset.gift.slice(-1));
          if (!gift(ep, gr)) return;
          S0.dr[ep + gr.k] = 1;
          S0.gold += gr.gold;
          if (gr.it) S0.it[gr.it[0]] = Math.min(9, (S0.it[gr.it[0]] || 0) + gr.it[1]);
          if (gr.hp) S0.hp += gr.hp;
          sfx.up();
          hud();
          save();
          const y = document.querySelector('#sheet .in').scrollTop;
          bag();
          document.querySelector('#sheet .in').scrollTop = y;
        }),
    );
    document.querySelectorAll('[data-dex]').forEach(
      (b) =>
        (b.onclick = () => {
          sfx.tap();
          dex = b.dataset.dex;
          bag();
        }),
    );
    if (tab !== 3) return;
    if ($('house2')) {
      let v2 = S0.house;
      opts(
        'house2',
        HOUSE.map((h, i) => [i, `${h.s}<small>${h.on} ${h.k}</small>`]),
        v2,
        (v) => ($('hinfo2').innerHTML = houseInfo((v2 = +v))),
      );
      $('hinfo2').innerHTML = houseInfo(v2);
      $('hok').onclick = () => {
        S0.house = v2;
        S0.hs = 1;
        S0.hp = Math.min(S0.hp, maxHp());
        sfx.up();
        hud();
        save();
        bag();
      };
    }
    for (const k of ['mv', 'sv']) {
      $(k).oninput = (e) => {
        S0[k] = +e.target.value;
        e.target.nextElementSibling.value = S0[k];
        if (k === 'mv') bgm();
      };
      $(k).onchange = () => {
        save();
        if (k === 'sv') sfx.ok();
      };
    }
    $('rst').onclick = (e) => {
      if (e.target.dataset.y) {
        try {
          localStorage.removeItem(KEYS[slot]);
          localStorage.removeItem(cpKey(slot));
        } catch (x) {}
        S0 = fresh();
        B = null;
        busy = false;
        for (const i of ['sheet', 'hud', 'foe', 'fightp', 'tip']) $(i).hidden = true;
        make();
      } else {
        e.target.dataset.y = 1;
        e.target.textContent = '정말 지울까요?';
      }
    };
  }
  $('menu').onclick = () => {
    if (busy) return;
    sfx.tap();
    P.path = [];
    tab = 0;
    bag();
  };

  /* ---------- 시작 ---------- */
  const hairOpts = () =>
    LOOK.map((h, i) => [i, `<canvas width="120" height="120" data-face="${i}"></canvas>${h.n}`]);
  // 캐릭터 고르기 단추의 얼굴. 필드 앞모습 그림의 머리 부분을 보여 줌
  const faces = () =>
    document.querySelectorAll('[data-face]').forEach((c) => {
      const f = FIELD[LOOK[c.dataset.face].f],
        a = IMG[f.f],
        t = c.getContext('2d');
      const put = () => {
        const h = (f.foot[1] - f.top) * 0.53,
          z = 114 / h;
        t.imageSmoothingQuality = 'high';
        t.drawImage(a, 60 - f.foot[0] * z, 4 - f.top * z, a.naturalWidth * z, a.naturalHeight * z);
      };
      usable(a) ? put() : a.addEventListener('load', put, { once: true });
    });
  const opts = (id, a, cur, f) => {
    $(id).innerHTML = a
      .map(
        ([k, h, no]) =>
          `<button class="btn" data-v="${k}" aria-pressed="${k == cur}" ${no ? 'disabled' : ''}>${h}</button>`,
      )
      .join('');
    $(id)
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            sfx.tap();
            f(b.dataset.v);
            $(id)
              .querySelectorAll('button')
              .forEach((x) => x.setAttribute('aria-pressed', x === b));
            0;
          }),
      );
  };
  const houseInfo = (i) => {
    const h = HOUSE[i];
    return `<p><b class="up">좋은 점</b> ${h.d[0]}</p><p><b class="dn">약한 점</b> ${h.d[1]}</p><p><b>필살기 ${h.u}</b> ${h.ud}</p>`;
  };
  function make() {
    mode = 'make';
    P.u = 8;
    P.v = 9;
    place();
    P.back = 0;
    P.flip = 0;
    P.snap = 1;
    $('stage').hidden = false;
    $('title').hidden = true;
    $('make').hidden = false;
    const who = () => {
      const c = LOOK[S0.hair];
      $('cinfo').innerHTML =
        `<p class="q">“${c.q}”</p><p>${c.s}</p><p><b class="up">특성 ${c.tn}</b> ${c.td}</p>`;
    };
    opts('hairs', hairOpts(), S0.hair, (v) => {
      S0.hair = +v;
      who();
    });
    who();
    faces();
    opts(
      'houses',
      HOUSE.map((h, i) => [i, `${h.s}<small>${h.on} ${h.k}</small>`]),
      S0.house,
      (v) => {
        S0.house = +v;
        $('hinfo').innerHTML = houseInfo(S0.house);
      },
    );
    $('hinfo').innerHTML = houseInfo(S0.house);
    opts('levels', Object.entries(LV), S0.lv, (v) => (S0.lv = v));
  }
  function play() {
    if (!Object.keys(S0.mb).length) {
      const was = (c, ...l) => c && l.forEach((k) => (S0.mb[k] = 1));
      was(S0.dead.includes('m0'), 'slime');
      was(S0.dead.includes('m1'), 'shroom');
      was(S0.sq >= 2, 'giant', 'shroom');
      was(S0.q >= 5, 'boss');
    }
    calmFog();
    mode = 'play';
    busy = false;
    for (const i of ['title', 'make']) $(i).hidden = true;
    $('hud').hidden = false;
    $('stage').hidden = true;
    come = 0;
    look = null;
    ROOTS.k = 1;
    if (S0.q >= 3 && S0.sq < 2) ROOTS.load();
    S0.hp = Math.min(S0.hp, maxHp());
    P.u = S0.u;
    P.v = S0.v2;
    place();
    P.path = [];
    P.snap = 1;
    regroup();
    if (S0.sq === 2 && S0.scene === 'yard') setTimeout(walkEnd, 900);
    pet.u = P.u;
    pet.v = P.v + 0.7;
    icon($('menu').firstChild, 'bag');
    hud();
    if (!lastPoint()) point(1);
    lastSig = sig();
    save();
  }
  // 첫 화면의 저장 칸. 비어 있으면 새 캐릭터, 있으면 이어서 하기
  function slots() {
    $('saves').innerHTML = KEYS.map((_, i) => {
      const d = peek(i);
      if (!d)
        return `<div><button class="btn slot" data-slot="${i}"><span class="plus">+</span><span><b>새 캐릭터 만들기</b><small>비어 있는 칸 ${i + 1}</small></span></button></div>`;
      return `<div><button class="btn slot" data-slot="${i}"><canvas width="120" height="120" data-face="${LOOK[d.hair] ? d.hair : 0}"></canvas><span><b>${esc(d.name)} <em>Lv.${d.rank || 1}</em></b><small>${(LOOK[d.hair] || LOOK[0]).n}, ${HOUSE[d.house || 0].n}</small><small>${LV[d.lv] || ''}, ${d.q >= 5 ? '1화 완료' : GOAL[d.q] || GOAL[0]}</small></span></button><button class="btn del" data-del="${i}" aria-label="${esc(d.name)} 저장 지우기">지우기</button></div>`;
    }).join('');
    faces();
    $('saves')
      .querySelectorAll('[data-slot]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            slot = +b.dataset.slot;
            const d = peek(slot);
            sfx.tap();
            if (d) {
              load(d);
              play();
            } else {
              S0 = fresh();
              make();
            }
          }),
      );
    $('saves')
      .querySelectorAll('[data-del]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (!b.dataset.y) {
              b.dataset.y = 1;
              b.textContent = '정말요?';
              setTimeout(() => {
                delete b.dataset.y;
                b.textContent = '지우기';
              }, 3000);
              return;
            }
            try {
              localStorage.removeItem(KEYS[b.dataset.del]);
              localStorage.removeItem(cpKey(b.dataset.del));
            } catch (e) {}
            slots();
          }),
      );
  }
  function home() {
    if (mode === 'play') save();
    mode = 'title';
    S0 = { ...fresh(), mv: S0.mv, sv: S0.sv };
    B = null;
    busy = false;
    P.path = [];
    P.near = null;
    for (const i of ['sheet', 'hud', 'foe', 'fightp', 'tip', 'make', 'stage', 'act', 'saved', 'over'])
      $(i).hidden = true;
    $('title').hidden = false;
    slots();
  }
  $('start').onclick = () => {
    S0.name = $('nm').value.trim() || '별이';
    try {
      localStorage.removeItem(cpKey(slot)); // 같은 칸의 예전 캐릭터 저장 지점
    } catch (e) {}
    S0.hs = 1;
    S0.hp = maxHp();
    document.activeElement?.blur();
    sfx.up();
    play();
    $('tip').hidden = false;
  };
  $('back').onclick = home;
  slots();
  $('act').onclick = () => P.near && use(P.near);
  cv.addEventListener('pointerdown', (e) => {
    if (mode !== 'play' || (busy && !(B && $('spells') && !$('fightp').hidden))) return;
    const s = sBase * zoom,
      x = cx - W / s / 2 + e.clientX / s,
      y = cy + e.clientY / s,
      sc = SC[S0.scene];
    if (B) {
      const f = alive().find(
        (f) => Math.abs(P.x + B.gap + f.dx - x) < 24 && y < P.y + f.dy + 12 && y > P.y + f.dy - 80,
      );
      return f && aim(f);
    }
    const o = objs()
      .filter(
        (o) =>
          !o.mob &&
          !o.fog &&
          !o.wall &&
          !o.deco &&
          Math.abs(o.x - x) < 30 &&
          y < o.y + 20 &&
          y > o.y - (o.h || 60) - 6,
      )
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    P.want = o || null;
    let u, v;
    if (o) {
      const d = o.r ? o.r + 0.6 : 0,
        a = o.r ? Math.atan2(P.v - o.v, P.u - o.u) : 0;
      u = o.u + Math.cos(a) * d;
      v = o.v + Math.sin(a) * d;
    } else {
      let best = null;
      for (let z = 64; z >= 0; z -= 4) {
        const p = (y + z) / Q2,
          q = x / C,
          a = (p + q) / 2,
          b = (p - q) / 2;
        if (Math.abs(sc.z(a, b) - z) <= 4 && (z === 0 || build(S0.scene).free(a, b))) {
          best = [a, b];
          break;
        }
      }
      if (!best) return;
      [u, v] = best;
    }
    P.path = route(P.u, P.v, u, v);
    const l = P.path.at(-1);
    if (l) {
      const p = pr(l[0], l[1], sc.z(...l));
      ripple = { x: p[0], y: p[1], l: 0.5 };
    }
  });
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    keys[e.key] = 1;
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target.tagName === 'BUTTON') return;
      if (!$('talk').hidden) $('talk').click();
      else if (P.near) $('act').click();
      e.preventDefault();
    }
    if (/^[1-4]$/.test(e.key) && !$('fightp').hidden)
      $('fight').querySelectorAll('#spells .btn,#opts .btn')[e.key - 1]?.click();
  });
  addEventListener('keyup', (e) => (keys[e.key] = 0));
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
  });
  document.fonts?.ready.then(() => {
    for (const k in SPR) delete SPR[k];
    for (const k in world) delete world[k];
  }); // 문패 글씨를 웹폰트로 다시 굽기
  P.snap = 1;
  const boot = (d) => {
    if (d?.S?.name) {
      slot = d.slot || 0;
      load(d.S);
      play();
    }
  };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
  if (location.hash === '#test')
    window.__t = {
      stageOf,
      ally,
      S: () => S0,
      P,
      B: () => B,
      route,
      go,
      fight,
      say,
      build,
      SC,
      objs,
      quake,
      ambush,
    }; // 자동 점검용
  const loadNote = () => {
    const l = imgState(),
      e = $('load');
    e.textContent = l.failed.length
      ? '없는 그림 파일: ' + l.failed.join(', ')
      : l.done < l.total
        ? `그림을 불러오는 중 ${l.done}/${l.total}`
        : '';
    if (l.done < l.total) setTimeout(loadNote, 200);
  };
  loadNote();
  requestAnimationFrame(draw);
}
