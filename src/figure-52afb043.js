/* 대화 화면의 큰 인물. 이미지가 없으면 다른 그림으로 대신하지 않고 파일 이름을 보여 줍니다 */
// 기숙사. on·off는 필살기 게이지의 찬 칸과 빈 칸, need는 필요한 칸 수
const HOUSE = [
  {
    n: '피타고라스관',
    s: '피타고라스',
    k: '공격',
    on: '▲',
    off: '△',
    c: '#c9574b',
    need: 3,
    d: ['이어서 맞힐수록 공격이 세져요 (최대 48%)', '받는 피해가 10% 커요'],
    u: '빗변의 창',
    ud: '다음 주문의 위력이 3배',
    ug: '이어서 맞힌 만큼 차고, 틀리면 비워져요',
    m: '직각삼각형에서 가장 긴 변, 빗변처럼 곧장 꿰뚫어요.',
  },
  {
    n: '유클리드관',
    s: '유클리드',
    k: '방어',
    on: '■',
    off: '□',
    c: '#4a7fae',
    need: 5,
    d: ['받는 피해가 15% 작고, 맞을 때마다 공격이 6%씩 세져요', '처음에는 공격이 약해요'],
    u: '공리의 성벽',
    ud: '다음 공격을 막고 1.5배로 돌려줘요',
    ug: '공격을 받을 때마다 차요',
    m: '공리는 증명하지 않아도 참인 약속이에요. 무너지지 않는 벽이 돼요.',
  },
  {
    n: '아르키메데스관',
    s: '아르키메데스',
    k: '지혜',
    on: '●',
    off: '○',
    c: '#5b9455',
    need: 5,
    d: ['맞힐 때마다 회복하고, 전투마다 한 번 틀려도 다시 골라요', '최대 체력이 15% 작아요'],
    u: '유레카!',
    ud: '다음 문제의 틀린 보기 두 개를 지우고 모두를 공격',
    ug: '맞힐 때마다 차고, 틀려도 비워지지 않아요',
    m: '유레카는 그리스어로 "찾았다!"라는 뜻이에요.',
  },
];
const UIF = "'Gothic A1',sans-serif";
const words = (o, f) => {
  g.save();
  if (o.flip) {
    g.translate(400, 0);
    g.scale(-1, 1);
  }
  f();
  g.restore();
};
const badge = (s, x, y, z) => {
  g.font = `700 ${z}px ${UIF}`;
  const w = g.measureText(s).width + z * 1.2;
  rr('#1d1520e6', x - w / 2, y - z * 0.9, w, z * 1.8, 3);
  tx(s, x, y + z * 0.06, z, '#f5dfa6', UIF);
};
function missing(c, o) {
  g.setLineDash([9, 7]);
  st('#cdbf9d', 2.4, 'M70 210H330V600H70Z');
  g.setLineDash([]);
  words(o, () => {
    badge(c.soon ? c.soon : '그림 파일 없음', 200, 380, 20);
    badge(c.soon ? '그림을 준비하고 있어요' : c.f, 200, 424, 15);
  });
}
function figure(who, o) {
  const me = who === 'me',
    c = DIALOGUE[me ? LOOK[o.hair].d : who];
  if (!c) return missing({ soon: who }, o); // 아직 원화를 받지 않은 인물
  const a = IMG[c.f];
  if (a.failed) return missing(c, o);
  if (!usable(a)) return;
  const w = a.naturalWidth * c.k,
    h = a.naturalHeight * c.k;
  g.save();
  g.translate(0, Math.sin(now * 1.5) * 1.2);
  drawScaled(a, 200 - c.cx * c.k, 577 - c.bottom * c.k, w, h);
  g.restore();
}
