/* 옛 서고를 뒤덮은 거대한 뿌리 (교장 퀘스트 동안만 나타남). 배경 소품이라 코드로 그림 */
const ROOTS = {
  u: 10.4,
  v: 7.4,
  // 점들을 부드럽게 이은 뒤 굵기가 점점 가늘어지는 둥근 뿌리를 그림
  tube(p, r0, r1, seed = 1, glow = 0, both = 0) {
    const q = [],
      n = p.length;
    for (let i = 0; i < n - 1; i++) {
      const a = p[Math.max(0, i - 1)],
        b = p[i],
        c = p[i + 1],
        d = p[Math.min(n - 1, i + 2)];
      for (let k = 0; k < 9; k++) {
        const t = k / 9;
        q.push(
          [0, 1].map(
            (j) =>
              0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
          ),
        );
      }
    }
    q.push(p[n - 1]);
    const m = q.length - 1,
      N = q.map((_, i) => {
        const a = q[Math.max(0, i - 1)],
          b = q[Math.min(m, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      }),
      w = q.map((_, i) => {
        const t = i / m;
        return (
          (r0 + (r1 - r0) * t ** 0.85) *
          (both ? Math.min(1, 0.15 + t * 4) : 1) *
          (1 + 0.13 * Math.sin(i * 0.9 + seed * 3) + 0.07 * Math.sin(i * 2.3 + seed))
        );
      }),
      band = (c, a, b, x = 0) => {
        g.fillStyle = c;
        g.beginPath();
        for (let i = 0; i <= m; i++)
          g.lineTo(q[i][0] + N[i][0] * (w[i] * a - x), q[i][1] + N[i][1] * (w[i] * a - x));
        for (let i = m; i >= 0; i--)
          g.lineTo(q[i][0] + N[i][0] * (w[i] * b + x), q[i][1] + N[i][1] * (w[i] * b + x));
        g.fill();
      };
    band('#21130f', -1, 1, 1.5);
    band('#4b2f22', -1, 1);
    band('#6f4a31', -0.72, 0.66);
    band('#93673f', -0.5, 0.2);
    band('#c0925c', -0.34, -0.06);
    // 나무껍질 결
    g.lineWidth = 0.8;
    g.strokeStyle = '#2f1b13aa';
    for (const o of [-0.62, 0.34, 0.68]) {
      g.beginPath();
      for (let i = 0; i <= m; i++) {
        const k = o + 0.1 * Math.sin(i * 0.8 + seed * 5 + o * 9);
        if ((i + Math.round(seed * 7 + o * 10)) % 13 > 9) g.moveTo(q[i][0], q[i][1]);
        else g[i ? 'lineTo' : 'moveTo'](q[i][0] + N[i][0] * w[i] * k, q[i][1] + N[i][1] * w[i] * k);
      }
      g.stroke();
    }
    // 마디
    for (let i = 6; i < m - 4; i += 11) {
      if (w[i] < 4) break;
      el(q[i][0], q[i][1], w[i] * 0.42, w[i] * 0.3, '#3a231a');
      el(q[i][0] - 0.6, q[i][1] - 0.6, w[i] * 0.26, w[i] * 0.17, '#7d5536');
    }
    // 안에서 새어 나오는 보랏빛 줄기
    if (glow) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(190,90,255,${0.5 * glow})`;
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= m; i++) {
        const k = 0.3 * Math.sin(i * 0.6 + seed);
        g[i ? 'lineTo' : 'moveTo'](q[i][0] + N[i][0] * w[i] * k, q[i][1] + N[i][1] * w[i] * k);
      }
      g.stroke();
      g.restore();
    }
    return q;
  },
  // 바닥을 기는 뿌리: [굵기, 칸 좌표들]
  path: [
    [13, [10.2, 7.6], [8.6, 7.9], [7, 6.9], [5.2, 7.7], [3.4, 7.1], [1.3, 7.8]],
    [10, [10.2, 7.2], [8.8, 6.6], [7.6, 6.1], [5.8, 6.3], [4.3, 5.9]],
    [13, [10.8, 7.8], [11.9, 8.8], [12.3, 10.2], [11.6, 11.7], [9.6, 12.4], [7.4, 12], [5, 12.8], [3, 12.5]],
    [9, [12.2, 10], [13.3, 10.9], [13.6, 12.4], [12.4, 13.4]],
    [9, [9.6, 12.4], [8.8, 13.4], [7, 13.7], [5.8, 14.3]],
    [11, [10.9, 7.1], [12.2, 6.8], [13.2, 7.5], [14.3, 7]],
    [9, [10.7, 7.9], [10.6, 8.7], [9.3, 8.9], [8, 8.7], [6.4, 9.1]],
    [10, [5.2, 7.7], [3.2, 6.2], [2.4, 4.9], [2.9, 3.3], [4.9, 2.4], [7, 2.8], [8.6, 2]],
    [7, [3.4, 7.1], [2.6, 8.3], [1.6, 8.9]],
    [7, [4.9, 2.4], [5.4, 1.6], [7, 1.3]],
  ],
  floor() {
    const X = -500,
      Y = -20,
      W0 = 1000,
      H0 = 520;
    this.map ??= onto(W0, H0, 2, () => {
      g.translate(-X, -Y);
      // 갈라진 마루
      for (let i = 0; i < 26; i++) {
        const a = i * 0.2417 * 2,
          r = 1.5 + rnd(i) * 2.6,
          [x0, y0] = pr(this.u + Math.cos(a) * 0.7, this.v + Math.sin(a) * 0.7),
          [x1, y1] = pr(this.u + Math.cos(a) * r, this.v + Math.sin(a) * r),
          mx = (x0 + x1) / 2 + (rnd(i + 9) - 0.5) * 22,
          my = (y0 + y1) / 2 + (rnd(i + 19) - 0.5) * 10;
        pg('#150c0c', x0 - 4, y0, mx, my, x1, y1, mx + 4, my + 3, x0 + 5, y0 + 3);
      }
      const [cx, cy] = pr(this.u, this.v);
      el(cx, cy, 74, 35, '#1a0f10');
      el(cx, cy + 3, 64, 29, '#0b0608');
      // 들려 올라온 널빤지
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * TAU + rnd(i) * 0.3,
          x = cx + Math.cos(a) * (66 + rnd(i + 3) * 16),
          y = cy + Math.sin(a) * (31 + rnd(i + 3) * 8);
        g.save();
        g.translate(x, y);
        g.rotate(Math.cos(a) * 0.7 + (rnd(i + 7) - 0.5) * 0.8);
        const h = 11 + rnd(i + 5) * 13;
        S(`M-7 3L-5 ${-h}L1 ${-h - 4}L5 ${-h + 1}L7 3Z`, ['#7a5638', '#8d6643', '#694930'][i % 3], {
          line: '#24150f',
          lw: 1.1,
        });
        st('#3b251a', 0.8, `M-2 1L-1 ${-h + 2}M3 2L2 ${-h + 4}`);
        g.restore();
      }
      this.path.forEach(([r, ...p], i) => {
        const q = p.map(([u, v]) => pr(u, v));
        // 바닥에 지는 그림자
        g.save();
        g.translate(3, r * 0.55);
        g.globalAlpha = 0.35;
        g.strokeStyle = '#0c0608';
        g.lineCap = g.lineJoin = 'round';
        g.lineWidth = r * 1.5;
        g.beginPath();
        q.forEach((a) => g.lineTo(...a));
        g.stroke();
        g.restore();
        const s = this.tube(q, r, 1.6, i + 1);
        // 잔뿌리
        for (let k = 8; k < s.length - 3; k += 7) {
          const e = rnd(k + i * 31) > 0.5 ? 1 : -1,
            l = 20 + rnd(k + i) * 26,
            [x, y] = s[k],
            ang = Math.atan2(s[k + 2][1] - y, s[k + 2][0] - x) + e * 0.8;
          this.tube(
            [
              [x, y],
              [x + Math.cos(ang) * l * 0.5, y + Math.sin(ang) * l * 0.35],
              [x + Math.cos(ang + e * 0.5) * l, y + Math.sin(ang + e * 0.5) * l * 0.6],
            ],
            Math.max(2, r * 0.32 * (1 - k / s.length)),
            0.6,
            k,
          );
        }
      });
    });
    g.drawImage(this.map, X, Y, W0, H0);
    // 뿌리를 타고 흐르는 보랏빛 기운
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const p = this.path[i].slice(1),
        k = (now * 0.24 + i * 0.3) % 1,
        t = k * (p.length - 1),
        j = Math.min(p.length - 2, t | 0),
        f = t - j,
        [x, y] = pr(p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f);
      Magic.glow(x, y, 26, '#a04dff', 0.5 * Math.sin(k * Math.PI));
    }
    g.restore();
  },
  // 책장을 넘어 늘어진 뿌리. h = 책장 높이
  hang: [
    { u: 2.2, v: 10.5, h: 60, s: 1 },
    { u: 7.4, v: 10.5, h: 60, s: -1 },
    { u: 10.4, v: 10.5, h: 60, s: 1 },
    { u: 5, v: 5.5, h: 60, s: -1 },
    { u: 9.4, v: 5.5, h: 60, s: 1 },
    { u: 12.6, v: 5.5, h: 60, s: -1 },
    { u: 2.4, v: 0.95, h: 116, s: 1 },
    { u: 9.8, v: 0.95, h: 116, s: -1 },
  ],
  one(r) {
    const [x, y] = pr(r.u, r.v),
      w = calmT_(r.u),
      h = r.h;
    for (const [dx, k, z] of [
      [-16, 0.72, 5],
      [0, 1, 8],
      [15, 0.55, 4.5],
    ]) {
      const a = x + dx * r.s,
        b = y + (dx * r.s) / 2;
      this.tube(
        [
          [a + 24, b - h - 20],
          [a + 9, b - h - 12 - z],
          [a - 1, b - h + 4],
          [a - 4 * r.s + w, b - h + h * k * 0.5],
          [a + 7 * r.s + w * 1.6, b - h + h * k * 0.96],
        ],
        z,
        1.2,
        r.u + dx,
        0,
        1,
      );
    }
  },
  // 꿈틀거리며 솟은 뿌리 몇 가닥. [시작 x, y, 기운 정도, 높이, 굵기]
  limbs(l, k = 1, glow = 0) {
    for (const [x, y, lean, h, w, s] of l) {
      const a = Math.sin(now * 1.5 + s) * 7,
        b = Math.sin(now * 1.5 + s - 0.9) * 12,
        H = h * k;
      if (H < 4) continue;
      this.tube(
        [
          [x, y + 5],
          [x + lean * 0.15, y - H * 0.34],
          [x + lean * 0.55 + a * 0.5, y - H * 0.72],
          [x + lean + a, y - H],
          [x + lean * 1.5 + b, y - H * 0.93],
          [x + lean * 1.72 + b, y - H * 0.7],
        ],
        w,
        1.2,
        s,
        glow,
      );
    }
  },
  // 서고 깊은 곳에 엉킨 뿌리 덩어리
  knot() {
    const p = 0.55 + 0.45 * Math.sin(now * 2.1);
    halo(0, -40, 120, '#8b3dff' + ((40 + 40 * p) | 0).toString(16).padStart(2, '0'));
    this.limbs([
      [-34, -14, -46, 104, 9, 1],
      [30, -16, 44, 112, 9, 2],
      [-6, -18, -14, 138, 10, 3],
    ]);
    // 안쪽에서 숨 쉬는 빛
    halo(0, -44, 46, '#d98bffcc');
    halo(0, -44, 20 + 5 * p, '#fff0ffcc');
    this.limbs(
      [
        [-20, -4, 30, 92, 12, 4],
        [20, -2, -28, 84, 12, 5],
        [-50, 2, -26, 62, 8, 6],
        [48, 4, 26, 58, 8, 7],
        [-30, 14, -8, 46, 8, 8],
        [6, 18, 20, 52, 9, 9],
        [32, 14, -10, 36, 7, 10],
      ],
      1,
      p,
    );
    for (let i = 0; i < 12; i++) {
      const k = (now * 0.22 + i * 0.083) % 1;
      Magic.glow(Math.sin(i * 2.4 + now * 0.5) * 62, 10 - k * 150, 6, '#c77dff', Math.sin(k * Math.PI) * 0.9);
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
      el(0, 0, 40 * Math.min(1, t * 9), 17 * Math.min(1, t * 9), '#120a0c');
      const up = 1 - (1 - Math.min(1, t / 0.2)) ** 3;
      this.limbs(
        [
          [-24, 0, 18, 84, 8, 1],
          [22, -2, -16, 92, 8, 2],
          [0, 6, 26, 70, 9, 3],
        ],
        up,
      );
    });
    Magic.spark(x, y, 16, ['#c08a5a', '#8b5cff'], 150, { up: 120, g: 380 });
  },
};
const calmT_ = (s) => (Magic.calm ? 0 : Math.sin(now * 1.2 + s) * 2);
