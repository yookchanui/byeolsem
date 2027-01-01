/* 대화 화면의 큰 인물. 이미지가 없으면 다른 그림으로 대신하지 않고 파일 이름을 보여 줍니다 */
const HOUSE = [
  { n: '세모', d: '연속 정답이면 더 세져요' },
  { n: '네모', d: '공격을 덜 아프게 받아요' },
  { n: '동글', d: '맞힐 때마다 조금 회복' },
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
