/* 필드·전투의 작은 캐릭터. 그림은 원본 한 장이고, 걸을 때는 원본에서 두 발만 떼어 번갈아 움직입니다 */
const RIG = new Map();
function rig(c, a) {
  let r = RIG.get(c);
  if (r) return r;
  const z = 0.5,
    layer = (f) => {
      const v = document.createElement('canvas');
      v.width = Math.ceil(a.naturalWidth * z);
      v.height = Math.ceil(a.naturalHeight * z);
      const t = v.getContext('2d');
      t.imageSmoothingQuality = 'high';
      t.scale(z, z);
      f(t);
      return v;
    },
    over = (c.foot[1] - c.top) * 0.05; // 무릎 위로 겹쳐 두는 부분 (몸 그림 뒤에 숨음)
  r = {
    body: layer((t) => {
      t.drawImage(a, 0, 0);
      for (const [x0, y0, x1, y1] of c.legs) t.clearRect(x0, y0, x1 - x0, y1 - y0);
    }),
    legs: c.legs.map(([x0, y0, x1, y1]) =>
      layer((t) => {
        t.beginPath();
        t.rect(x0, y0 - over, x1 - x0, y1 - y0 + over);
        t.clip();
        t.drawImage(a, 0, 0);
      }),
    ),
  };
  RIG.set(c, r);
  return r;
}
function walkDraw(c, a, k, ph) {
  const r = rig(c, a),
    L = c.foot[1] - c.top,
    x = -c.foot[0] * k,
    y = -c.foot[1] * k,
    w = a.naturalWidth * k,
    h = a.naturalHeight * k;
  r.legs.forEach((v, i) => {
    const p = ph + i * Math.PI,
      fwd = Math.sin(p) * L * k, // 앞뒤로 내딛기
      up = Math.max(0, Math.cos(p)) * L * k * 0.05; // 앞으로 옮기는 동안만 발을 듦
    // 무릎은 붙여 두고 발끝으로 갈수록 많이 움직이게 기울임
    const [, knee, , foot] = c.legs[i],
      ky = y + knee * k,
      lean = (fwd * 0.05) / ((foot - knee) * k);
    g.save();
    g.translate(0, -up);
    g.transform(1, 0, lean, 1 + ((c.away ? -1 : 1) * fwd * 0.012) / ((foot - knee) * k), 0, ky);
    drawScaled(v, x, y - ky, w, h);
    g.restore();
  });
  drawScaled(r.body, x, y - Math.abs(Math.cos(ph)) * L * k * 0.012, w, h);
}
function sprite(key, o = {}) {
  const c = FIELD[key],
    a = IMG[c.f];
  if (a.failed) {
    g.setLineDash([4, 3]);
    st('#f5dfa6', 1.4, 'M-24-46H24V0H-24Z');
    g.setLineDash([]);
    tx('그림 파일 없음', 0, -27, 6.6, '#f5dfa6', UIF);
    tx(c.f, 0, -17, 4.6, '#f4ecdd', UIF);
    return;
  }
  if (!usable(a)) return;
  const k = c.h / (c.foot[1] - c.top);
  g.save();
  if (o.flip) g.scale(-1, 1);
  g.translate(o.dx || 0, -(o.hop || 0));
  if (o.lean) g.rotate(o.lean);
  if (o.sq) g.scale(1 + o.sq, 1 - o.sq);
  if (o.ph != null && c.legs) walkDraw(c, a, k, o.ph);
  else drawScaled(a, -c.foot[0] * k, -c.foot[1] * k, a.naturalWidth * k, a.naturalHeight * k);
  g.restore();
}
const breathe = (i = 0) => Math.sin(now * 2.2 + i) * 0.006;
// 무기: 평소에는 등에 비스듬히 메고, 주문을 쓸 때는 앞으로 들어 휘두름
function arm(i, x, y, rot, len, grip = 0.62) {
  const a = IMG[ARMS[i].f];
  if (!usable(a)) return;
  const k = len / a.naturalHeight;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  drawScaled(
    a,
    (-a.naturalWidth * k) / 2,
    -len * (i === 4 && Math.abs(rot) > 2 ? 0.2 : grip),
    a.naturalWidth * k,
    len,
  );
  g.restore();
}
// 창은 지팡이보다 길고, 대검은 조금 큼
const LONG = (i) => ({ 6: 1.35, 7: 1.12, 8: 1.3 })[i] || 1;
const SHIELD = (i) => i === 9 || i === 11; // 방패는 등에 반듯하게 메고, 주문을 쓸 때 앞으로 내밂
function hero(o) {
  const L = LOOK[o.look || 0],
    s = o.flip ? -1 : 1;
  const sh = SHIELD(o.arm);
  if (!o.cast && !o.back && sh) arm(o.arm, -11 * s, -24, -0.12 * s, 34, 0.5);
  else if (!o.cast && !o.back) arm(o.arm || 0, -3 * s, -26, 0.62 * s, 58 * LONG(o.arm));
  sprite(
    o.back ? L.b : L.f,
    o.mov
      ? { flip: o.flip, lean: 0.02, ph: o.ph * 0.62 }
      : { flip: o.flip, sq: breathe(), lean: o.cast ? 0.07 : 0, dx: o.cast ? 3 : 0 },
  );
  if (o.back && !o.cast && sh) arm(o.arm, 0, -22, 0, 31, 0.5);
  else if (o.back && !o.cast) arm(o.arm || 0, 0, -27, -0.62 * s, 58 * LONG(o.arm));
  if (o.cast) {
    const t = Math.min(1, Math.max(0, (0.9 - o.cast) / 0.45)),
      x = 20 * s;
    const i = o.arm || 0,
      swing = (0.1 + 0.9 * Math.sin(t * Math.PI)) * s;
    if (sh) {
      arm(i, (14 + 9 * Math.sin(t * Math.PI)) * s, -23, 0.05 * s, 36, 0.5);
      halo(24 * s, -25, 30, '#9fd0ff88');
      return;
    }
    arm(
      i,
      19 * s,
      -20,
      swing + (i === 4 ? Math.PI : 0),
      (i === 5 ? 46 : 54) * LONG(i),
      i === 7 || i === 8 ? 0.82 : 0.62,
    ); // 검은 칼끝이 위로 가게
    halo(x, -46, 22, '#fff0a8aa');
  }
}
function petDraw(o) {
  sprite(o.k, o.mov ? { flip: o.flip, lean: 0.02, ph: o.ph } : { flip: o.flip, sq: breathe(2) });
}
// 몬스터는 받은 방향(왼쪽)만 씁니다. 모순의 ≠, 버섯의 √가 뒤집히면 안 되므로 flip을 주지 마세요
function mob(k, mad, atk) {
  if (k === 'boss') halo(0, -58, 84, mad ? '#e0607c77' : '#5c4f7c66');
  if (k[0] === 'x') {
    // 녹스가 스며든 몬스터를 감도는 보랏빛
    const h = FIELD[k].h * 0.5;
    halo(0, -h, h * 1.9, '#a24dff' + ((80 + 35 * Math.sin(now * 2.6)) | 0).toString(16));
    for (let i = 0; i < 8; i++) {
      const t = (now * 0.35 + i * 0.125) % 1;
      Magic.glow(
        Math.sin(i * 2.4 + now) * h * 0.95,
        4 - t * h * 2.5,
        5,
        '#c77dff',
        Math.sin(t * Math.PI) * 0.9,
      );
    }
    g.globalAlpha = 1;
  }
  const s = Math.sin(now * 3);
  sprite(k, { lean: atk ? -0.09 : 0, sq: /slime$/.test(k) ? s * 0.045 : s * 0.01 });
}
