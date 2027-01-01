/* 옛 서고를 뒤덮은 거대한 뿌리 (교장 퀘스트 동안만 나타남). 그림은 tools/roots.py가 만든 assets/roots/ */
const ROOTS = {
  u: 10.4,
  v: 7.4,
  k: 1, // 자란 정도 0~1. 서고에 처음 들어설 때 0에서 1로 자라남
  img: {},
  load() {
    return Promise.all(
      ['floor', 'limb0', 'limb1', 'limb2', 'limb3', 'limb4', 'hang0', 'hang1', 'hang2'].map((n) => {
        if (this.img[n]) return this.img[n].ok;
        const a = (this.img[n] = new Image()),
          f = 'assets/roots/' + n + '.webp';
        a.ok = new Promise((r) => (a.onload = a.onerror = r));
        a.src = window.FILES?.[f] || f;
        return a.ok;
      }),
    );
  },
  ready(n) {
    const a = this.img[n];
    return a && a.complete && a.naturalWidth ? a : null;
  },
  // 뿌리를 타고 흐르는 기운이 지나는 길 (칸 좌표). 그림의 뿌리와 같은 자리
  path: [
    [
      [10.2, 7.6],
      [8.6, 7.9],
      [7, 6.9],
      [5.2, 7.7],
      [3.4, 7.1],
      [1.3, 7.8],
    ],
    [
      [10.2, 7.2],
      [8.8, 6.6],
      [7.6, 6.1],
      [5.8, 6.3],
    ],
    [
      [10.8, 7.8],
      [11.9, 8.8],
      [12.3, 10.2],
      [11.6, 11.7],
      [9.6, 12.4],
      [7.4, 12],
      [5, 12.8],
      [3, 12.5],
    ],
    [
      [10.9, 7.1],
      [12.2, 6.8],
      [13.2, 7.5],
      [14.3, 7],
    ],
    [
      [5.2, 7.7],
      [3.2, 6.2],
      [2.4, 4.9],
      [2.9, 3.3],
      [4.9, 2.4],
      [7, 2.8],
    ],
  ],
  // 밀려나 기울어진 책장. [책장의 u, v]: [옆으로, 위로, 기운 각도]
  push: {
    '8.7,9.6': [9, -9, 0.1],
    '5.8,9.6': [-5, -4, -0.06],
    '2.9,9.6': [-7, 2, 0.045],
    '9.2,4.6': [7, -8, -0.1],
    '6.3,4.6': [-8, -3, -0.065],
    '12.1,4.6': [10, -4, 0.08],
    '3.4,4.6': [-4, 1, 0.04],
    '4.2,0.05': [-3, 0, -0.03],
    '8.6,0.05': [4, 0, 0.035],
  },
  grow(t, a, b) {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return 1 - (1 - x) ** 3;
  },
  floor() {
    const X = -500,
      Y = -40,
      W0 = 1000,
      H0 = 560,
      [cx, cy] = pr(this.u, this.v);
    this.map ??= onto(W0, H0, 2, () => {
      g.translate(-X, -Y);
      // 갈라진 마루
      for (let i = 0; i < 30; i++) {
        const a = i * 0.4834,
          r = 1.6 + rnd(i) * 3,
          [x0, y0] = pr(this.u + Math.cos(a) * 0.7, this.v + Math.sin(a) * 0.7),
          [x1, y1] = pr(this.u + Math.cos(a) * r, this.v + Math.sin(a) * r),
          mx = (x0 + x1) / 2 + (rnd(i + 9) - 0.5) * 26,
          my = (y0 + y1) / 2 + (rnd(i + 19) - 0.5) * 12;
        pg('#150c0c', x0 - 4, y0, mx, my, x1, y1, mx + 4, my + 3, x0 + 5, y0 + 3);
      }
      el(cx, cy, 82, 38, '#1a0f10');
      el(cx, cy + 3, 72, 32, '#0b0608');
      this.planks(0, Math.PI, 2);
      // 책장에서 쏟아진 책
      const C0 = ['#7a3430', '#35586a', '#4d6b47', '#8a6a30', '#57406a', '#39414f'];
      for (let i = 0; i < 46; i++) {
        const row = i % 2,
          [x, y] = pr(0.6 + rnd(i + 3) * 13.6, (row ? 10.7 : 5.7) + rnd(i + 21) * 1.1),
          c = C0[i % 6],
          w = 12 + rnd(i + 8) * 5;
        g.save();
        g.translate(x, y);
        g.transform(1, (rnd(i + 2) - 0.5) * 0.9, -0.5 + rnd(i + 5), 0.62, 0, 0);
        rr('#120a1077', -w / 2 + 2, -4 + 4, w, 11);
        rr('#21151a', -w / 2 - 1, -6, w + 2, 12, 1);
        rr('#e9dcbb', -w / 2, -2, w, 7);
        rr(c, -w / 2, -5, w, 8, 1);
        rr('#ffffff2e', -w / 2, -5, w, 1.6);
        rr('#d9b66a', -w / 2 + 2.4, -5, 1.2, 8);
        g.restore();
      }
    });
    const k = this.k;
    if (k <= 0) return;
    g.save();
    if (k < 1) {
      // 가운데에서 바깥으로 퍼져 나감
      g.beginPath();
      g.ellipse(cx, cy, 700 * k, 350 * k, 0, 0, TAU);
      g.clip();
    }
    g.drawImage(this.map, X, Y, W0, H0);
    const im = this.ready('floor');
    if (im) g.drawImage(im, X, Y, W0, H0);
    g.globalCompositeOperation = 'lighter';
    this.path.forEach((p, i) => {
      const s = (now * 0.2 + i * 0.31) % 1,
        t = s * (p.length - 1),
        j = Math.min(p.length - 2, t | 0),
        f = t - j,
        [x, y] = pr(p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f);
      Magic.glow(x, y, 30, '#a04dff', 0.42 * Math.sin(s * Math.PI));
    });
    g.restore();
  },
  // 구멍 둘레로 들려 올라온 널빤지
  planks(a0, a1, sgn) {
    const [cx, cy] = pr(this.u, this.v),
      n = 15;
    for (let i = 0; i < n; i++) {
      const a = (sgn === 1 ? a0 : Math.PI) + ((i + 0.5) / n) * (a1 - a0),
        x = cx + Math.cos(a) * (72 + rnd(i + 3 + a1) * 15),
        y = cy + Math.sin(a) * (33 + rnd(i + 3) * 8),
        h = 11 + rnd(i + 5) * 14;
      g.save();
      g.translate(x, y);
      g.rotate(Math.cos(a) * 0.75 + (rnd(i + 7) - 0.5) * 0.8);
      S(
        `M-7 3L-6 ${-h}L-2 ${-h + 3}L1 ${-h - 5}L5 ${-h + 1}L7 3Z`,
        ['#7a5638', '#8d6643', '#694930'][i % 3],
        {
          line: '#24150f',
          lw: 1.2,
        },
      );
      st('#a47c55', 0.9, `M-5 1L-4 ${-h + 3}`);
      st('#3b251a', 0.8, `M-2 1L-1 ${-h + 4}M3 2L2 ${-h + 4}`);
      g.restore();
    }
  },
  // 책장을 타고 넘어 늘어진 뿌리. i = 그림 번호, h = 책장 높이
  hang: [
    { u: 1.4, v: 10.5, i: 1, h: 60 },
    { u: 4.7, v: 10.5, i: 0, h: 60 },
    { u: 7.4, v: 10.5, i: 1, h: 60 },
    { u: 10.2, v: 10.5, i: 0, h: 60 },
    { u: 4.9, v: 5.5, i: 1, h: 60 },
    { u: 7.9, v: 5.5, i: 0, h: 60 },
    { u: 10.6, v: 5.5, i: 1, h: 60 },
    { u: 13.4, v: 5.5, i: 0, h: 60 },
    { u: 5.5, v: 0.95, i: 2, h: 118 },
    { u: 9.9, v: 0.95, i: 2, h: 118 },
  ],
  one(r) {
    const im = this.ready('hang' + r.i),
      k = this.grow(
        this.k,
        0.35 + Math.hypot(r.u - this.u, r.v - this.v) * 0.045,
        0.75 + Math.hypot(r.u - this.u, r.v - this.v) * 0.03,
      );
    if (!im || k <= 0.01) return;
    const [x, y] = pr(r.u, r.v),
      w = 160,
      h = r.h + 110;
    g.save();
    g.beginPath();
    g.rect(x - 90, y - r.h - 62, 180, 4 + h * k);
    g.clip();
    this.sway(im, x - 80, y - r.h - 60, w, h, r.u, 2.2, 1);
    g.restore();
  },
  // 그림을 가로로 얇게 나눠 조금씩 밀어 꿈틀거리게 함. down = 1이면 아래로 갈수록 많이 움직임
  sway(im, x, y, w, h, s, amp, down) {
    const n = Magic.calm ? 1 : 22,
      sh = im.naturalHeight / n,
      dh = h / n;
    for (let i = 0; i < n; i++) {
      const t = down ? i / n : 1 - i / n,
        o = Magic.calm ? 0 : Math.sin(now * 1.25 + s * 2.3 - t * 1.9) * amp * t * t;
      g.drawImage(im, 0, i * sh, im.naturalWidth, sh + 0.6, x + o, y + i * dh, w, dh + 0.5);
    }
  },
  // 땅에서 솟은 뿌리 한 가닥. z 크기(음수면 뒤집음), k 솟은 정도
  limb(i, x, y, z, s, k = this.k) {
    const im = this.ready('limb' + i);
    if (!im || k <= 0.01) return;
    const Z = Math.abs(z);
    g.save();
    g.translate(x, y);
    g.scale(z, Z);
    g.beginPath();
    g.rect(-130, -200, 260, 213);
    g.clip();
    this.sway(im, -100, -180 + (1 - k) * 178, 200, 200, s, 9, 0);
    g.restore();
  },
  // 서고 깊은 곳에 엉킨 뿌리 덩어리
  knot() {
    const p = 0.55 + 0.45 * Math.sin(now * 2.1),
      k = this.k,
      G0 = (a) => this.grow(k, a, a + 0.5);
    if (k <= 0) return;
    g.globalAlpha = Math.min(1, k * 2);
    halo(0, -50, 130, '#8b3dff' + ((48 + 40 * p) | 0).toString(16).padStart(2, '0'));
    g.globalAlpha = 1;
    this.limb(2, 6, -14, 0.98, 1, G0(0.05));
    this.limb(0, -40, -8, 0.86, 2, G0(0.12));
    this.limb(1, 42, -8, 0.86, 3, G0(0.18));
    g.globalAlpha = Math.min(1, k * 1.5);
    halo(0, -34, 50, '#c77dffbb');
    halo(0, -34, 20 + 6 * p, '#fff0ffcc');
    g.globalAlpha = 1;
    this.limb(3, -18, 8, 0.8, 4, G0(0.25));
    this.limb(4, 26, 9, 0.84, 5, G0(0.3));
    this.limb(3, 54, 14, -0.6, 6, G0(0.4));
    this.limb(4, -52, 15, -0.62, 7, G0(0.36));
    const [cx, cy] = pr(this.u, this.v);
    g.save();
    g.translate(-cx, -cy);
    g.globalAlpha = Math.min(1, k * 3);
    this.planks(0, Math.PI, 1);
    g.restore();
    for (let i = 0; i < 12; i++) {
      const t = (now * 0.2 + i * 0.083) % 1;
      Magic.glow(
        Math.sin(i * 2.4 + now * 0.5) * 66,
        8 - t * 165,
        6,
        '#c77dff',
        Math.sin(t * Math.PI) * 0.9 * k,
      );
    }
    g.globalAlpha = 1;
  },
  // 싸울 때 머쉬룸 타이탄 뒤에 서리는 기운
  crown() {
    // 뒤를 어둡게 하고 보랏빛을 둘러 뿌리 사이에서도 몸이 또렷하게 보이게 함
    halo(0, -74, 128, '#0d0614f2');
    halo(0, -74, 112, '#0d0614e0');
    halo(0, -84, 104 + 5 * Math.sin(now * 2), '#9a4dff88');
    for (let i = 0; i < 14; i++) {
      const k = (now * 0.2 + i * 0.0714) % 1;
      Magic.glow(Math.sin(i * 2.4 + now * 0.4) * 78, 6 - k * 176, 6, '#c77dff', Math.sin(k * Math.PI) * 0.9);
    }
    g.globalAlpha = 1;
  },
  // 발밑에서 뿌리가 솟구치는 공격
  erupt(x, y) {
    Magic.add(1, 0.95, (k, t) => {
      g.globalCompositeOperation = 'source-over';
      g.translate(x, y);
      g.globalAlpha = Math.min(1, (0.95 - t) / 0.2);
      el(0, 0, 42 * Math.min(1, t * 9), 18 * Math.min(1, t * 9), '#120a0c');
      const up = 1 - (1 - Math.min(1, t / 0.2)) ** 3;
      this.limb(3, -20, 3, -0.66, 1, up);
      this.limb(4, 22, 2, -0.62, 2, up);
      this.limb(1, 2, 7, 0.52, 3, up);
    });
    Magic.spark(x, y, 16, ['#c08a5a', '#8b5cff'], 150, { up: 120, g: 380 });
  },
};
