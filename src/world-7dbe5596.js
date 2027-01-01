/* 비스듬히 내려다보는 공간. u는 오른쪽 아래, v는 왼쪽 아래, z는 위 */
const C = 32,
  Q2 = 16,
  U = 48;
const pr = (u, v, z = 0) => [(u - v) * C, (u + v) * Q2 - z];
const xf = (m, f) => {
  g.save();
  g.transform(...m);
  f();
  g.restore();
};
const onFloor = (z, f) => xf([C / U, Q2 / U, -C / U, Q2 / U, 0, -z], f); // (u*48, v*48) 바닥 그림
const wallU = (v, f, z = 0) => xf([C / U, Q2 / U, 0, 1, -v * C, v * Q2 - z], f); // u를 따라가는 벽. y는 위가 음수
const wallV = (u, f, z = 0) => xf([-C / U, Q2 / U, 0, 1, u * C, u * Q2 - z], f); // v를 따라가는 벽
const wordV = (s, x, y, z, c) => {
  g.save();
  g.translate(x, y);
  g.scale(-1, 1);
  tx(s, 0, 0, z, c);
  g.restore();
};
const grain = (x, y, w, h, n, cs, seed = 1, l = 9) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cs[i % cs.length];
    const a = rnd(seed + i * 3),
      b = rnd(seed + i * 3 + 1),
      c = rnd(seed + i * 3 + 2);
    g.fillRect(x + a * w, y + b * h, 1 + c * l, 0.7 + c);
  }
};
const DK = '#2a1d24';
const brick = (x, y, w, h, bw, bh, cols, seed = 1, line = '#2a1d2455') => {
  for (let r = 0, j = 0; j < h; j += bh, r++)
    for (let i = (-(r % 2) * bw) / 2, k = 0; i < w; i += bw, k++) {
      const t = rnd(seed + r * 31 + k * 7),
        x0 = Math.max(x, x + i),
        x1 = Math.min(x + w, x + i + bw);
      if (x1 <= x0) continue;
      rr(cols[Math.floor(t * cols.length)], x0, y + j, x1 - x0, bh);
      rr('#fff3d61c', x0 + 1, y + j + 1, x1 - x0 - 2, 1.2);
      rr('#1d101833', x0, y + j + bh - 1.6, x1 - x0, 1.6);
      st(line, 0.8, `M${x0} ${y + j}H${x1}M${x0} ${y + j}v${bh}`);
      if (t > 0.86)
        pen(
          '#1d101855',
          1,
          x0 + bw * 0.3,
          y + j + 2,
          x0 + bw * 0.42,
          y + j + bh * 0.5,
          x0 + bw * 0.36,
          y + j + bh - 2,
        );
    }
};
const planks = (x, y, w, h, pw, cols, seed = 1) => {
  for (let i = 0, k = 0; i < w; i += pw, k++) {
    const t = rnd(seed + k * 5);
    rr(cols[Math.floor(t * cols.length)], x + i, y, Math.min(pw, w - i), h);
    rr('#fff0d020', x + i + 1, y, 1.2, h);
    st('#1d101866', 0.8, `M${x + i} ${y}v${h}`);
    for (let n = 0; n < h / 26; n++) {
      const yy = y + rnd(seed + k * 9 + n) * h,
        xx = x + i + 2 + rnd(k + n) * (pw - 5);
      st('#1d101822', 0.8, `M${xx} ${yy}q1.6 6 0 ${8 + rnd(n + k) * 10}`);
    }
  }
};
const panel = (x, y, w, h, c, hi = '#ffe9c433', lo = '#1d101855') => {
  rr(c, x, y, w, h);
  st(hi, 1.1, `M${x} ${y + h}V${y}H${x + w}`);
  st(lo, 1.3, `M${x + w} ${y}V${y + h}H${x}`);
};
const ao = (x, y, w, h, ...c) => {
  g.fillStyle = G(x, y, x, y + h, ...c);
  g.fillRect(x, y, w, h);
};
const WOOD = ['#6f4c33', '#76523a', '#684630', '#7c5840'],
  STONE = ['#a49680', '#998b76', '#ab9d88', '#91836f'];
/* 벽 재질: 아래는 짜맞춘 나무 판, 위는 낡은 회벽 */
function plaster(x0, x1, H, dark) {
  const w = x1 - x0;
  ao(x0, -H, w, H, dark ? '#857f66' : '#a29a7a', dark ? '#a39b7c' : '#c7bd97', dark ? '#948b6d' : '#b8ad88');
  grain(x0, -H, w, H - 62, w * 0.9, ['#fff3cf12', '#2a1d2412', '#5a604818'], x0 + 7, 16);
  for (let i = 0; i < w / 150; i++) {
    const x = x0 + 30 + rnd(i + x0) * w,
      y = -H + 30 + rnd(i + x0 + 9) * (H - 130);
    pen('#3a2c2a55', 1.2, x, y, x + 5, y + 12, x + 1, y + 22, x + 8, y + 36);
  }
  for (let i = 0; i < w / 230; i++) {
    const x = x0 + 60 + rnd(i * 3 + x0) * w,
      y = -90 - rnd(i + x0 + 4) * (H - 150);
    if (x + 50 < x1) {
      g.save();
      g.beginPath();
      g.moveTo(x - 6, y - 4);
      for (const [a, b] of [
        [4, -12],
        [20, -9],
        [31, -14],
        [44, -6],
        [40, 3],
        [46, 9],
        [30, 12],
        [18, 8],
        [6, 13],
        [-3, 6],
      ])
        g.lineTo(x + a, y + b);
      g.closePath();
      g.clip();
      brick(x - 10, y - 14, 64, 30, 17, 7, ['#8a5a48', '#7c4f40', '#946552'], i);
      g.restore();
    }
  }
  ao(x0, -H, w, 46, '#1a111acc', '#1a111a00');
  rr(dark ? '#503625' : '#604231', x0, -62, w, 62);
  for (let x = x0; x < x1 - 4; x += 48) {
    panel(x + 5, -52, 38, 40, dark ? '#5a3e2b' : '#6d4b36');
    panel(x + 10, -47, 28, 30, dark ? '#543926' : '#654532', '#1d101844', '#ffe9c422');
  }
  rr(dark ? '#6a4a33' : '#86603f', x0, -66, w, 6);
  rr('#ffe9c433', x0, -66, w, 1.4);
  rr(dark ? '#3f2a1e' : '#4c3326', x0, -9, w, 9);
  rr('#1d101866', x0, -3, w, 3);
  if (dark) {
    g.fillStyle = '#231a3a1c';
    g.fillRect(x0, -H, w, H);
  }
}
function pilaster(x, H, w = 20) {
  ao(x - w / 2, -H, w, H, '#7d7260', '#a89a80', '#8d8069');
  rr('#fff3d633', x - w / 2, -H, 3, H);
  rr('#1d101844', x + w / 2 - 4, -H, 4, H);
  for (let y = -H + 26; y < -20; y += 24) st('#1d101844', 0.9, `M${x - w / 2} ${y}h${w}`);
  panel(x - w / 2 - 4, -14, w + 8, 14, '#8d8069');
  panel(x - w / 2 - 4, -H + 8, w + 8, 10, '#a89a80');
  rr('#1d101833', x + w / 2, -H, 7, H);
}
function tallWin(x, w, h, y) {
  const d = `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`;
  S(
    `M${x - w / 2 - 8} ${y + 5}V${y - h + w / 2}A${w / 2 + 8} ${w / 2 + 8} 0 0 1 ${x + w / 2 + 8} ${y - h + w / 2}V${y + 5}Z`,
    '#8d8069',
    {
      line: DK,
      lw: 1,
      in() {
        rr('#fff3d633', x - w / 2 - 8, y - h - 8, 3, h + 20);
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (1 + i / 8);
          st(
            '#1d101855',
            0.9,
            `M${x + (Math.cos(a) * w) / 2} ${y - h + w / 2 + (Math.sin(a) * w) / 2}L${x + Math.cos(a) * (w / 2 + 9)} ${y - h + w / 2 + Math.sin(a) * (w / 2 + 9)}`,
          );
        }
      },
    },
  );
  S(d, G(0, y - h, 0, y, '#d9e3cf', '#f6e8b4', '#e6c98a'), {
    line: DK,
    lw: 1.2,
    in() {
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < Math.ceil(h / 17); j++) {
          const t = rnd(i * 7 + j * 13 + x);
          if (t > 0.55)
            F(
              ['#a9c0a855', '#e0a85a44', '#8fb0c055', '#c96f5a33'][Math.floor(t * 37) % 4],
              `M${x - w / 2 + (i * w) / 6} ${y - j * 17 - 8}l${w / 12} -8.5l${w / 12} 8.5l${-w / 12} 8.5z`,
            );
        }
      g.save();
      for (let k = -h; k < h * 2; k += 12)
        st(
          '#4a3b3088',
          0.8,
          `M${x - w / 2 - 2} ${y - k}l${w + 4} ${-w * 0.9}M${x - w / 2 - 2} ${y - k}l${w + 4} ${w * 0.9}`,
        );
      g.restore();
      rr('#ffffff44', x - w / 2, y - h, w * 0.2, h);
    },
  });
  st('#4a3b30', 3, `M${x} ${y}V${y - h}M${x - w / 2} ${y - h * 0.55}H${x + w / 2}`);
  st('#8a7358', 1, `M${x - 0.8} ${y}V${y - h}`);
  panel(x - w / 2 - 11, y + 1, w + 22, 8, '#a89a80');
}
function doorW(x, w, h, c, open, flip, label) {
  S(
    `M${x - w / 2 - 9} 0V${-h + w / 2}A${w / 2 + 9} ${w / 2 + 9} 0 0 1 ${x + w / 2 + 9} ${-h + w / 2}V0Z`,
    '#8d8069',
    {
      line: DK,
      lw: 1.1,
      in() {
        rr('#fff3d633', x - w / 2 - 9, -h - 10, 3, h + 10);
        for (let i = 0; i < 10; i++) {
          const a = Math.PI * (1 + i / 9);
          st(
            '#1d101866',
            1,
            `M${x + (Math.cos(a) * w) / 2} ${-h + w / 2 + (Math.sin(a) * w) / 2}L${x + Math.cos(a) * (w / 2 + 10)} ${-h + w / 2 + Math.sin(a) * (w / 2 + 10)}`,
          );
        }
        for (let y = -h + w / 2 + 14; y < 0; y += 15)
          st('#1d101866', 1, `M${x - w / 2 - 9} ${y}h9M${x + w / 2} ${y}h9`);
      },
    },
  );
  S(`M${x - w / 2} 0V${-h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${-h + w / 2}V0Z`, '#20151d', {
    line: DK,
    lw: 1.2,
    in() {
      if (open) {
        ao(x - w / 2, -h, w, h, '#3a2a2a', '#c99a56', '#f0d08a');
        rr(c, x - w / 2, -h, w * 0.2, h);
        rr('#1d101866', x - w / 2 + w * 0.16, -h, w * 0.06, h);
        rr(c, x + w / 2 - w * 0.2, -h, w * 0.2, h);
        rr('#1d101855', x + w / 2 - w * 0.2, -h, w * 0.2, h);
      } else {
        for (let i = 0; i < 5; i++) {
          rr(c, x - w / 2 + (i * w) / 5, -h, w / 5, h);
          rr('#fff0d022', x - w / 2 + (i * w) / 5 + 1, -h, 1.4, h);
          rr('#1d101855', x - w / 2 + (i * w) / 5 + w / 5 - 1.4, -h, 1.4, h);
        }
        ao(x - w / 2, -h, w, h, '#1d101855', '#1d101800', '#1d101833');
        for (const y of [-h * 0.26, -h * 0.62]) {
          rr('#3a3238', x - w / 2, y, w, 5);
          rr('#8a7f86', x - w / 2, y, w, 1);
          for (let i = 0; i < 4; i++) el(x - w / 2 + 6 + (i * (w - 12)) / 3, y + 2.5, 1.3, 1.3, '#b8aeb4');
        }
        S(op(x + w * 0.26, -h * 0.42, 3.6), '', { line: '#c99a3c', lw: 1.8 });
      }
    },
  });
  if (label) {
    const lw = label.length * 13 + 18;
    S(rp(x - lw / 2, -h - 30, lw, 18, 2), '#5a3e2b', {
      line: DK,
      lw: 1,
      in() {
        rr('#ffe9c433', x - lw / 2, -h - 30, lw, 1.4);
      },
    });
    (flip ? wordV : (s, a, b, z, q) => tx(s, a, b, z, q))(label, x, -h - 21, 12, '#ecd8a8');
  }
}
const sconce = (x, y) => {
  halo(x, y - 16, 58, '#f7c96a66');
  S(`M${x - 2} ${y}h4v-10h-4z`, '#3a3238', { lw: 0.8 });
  S(`M${x - 7} ${y - 10}h14l-3 6h-8z`, '#8a6a2e', { lw: 0.8 });
  S(rp(x - 3, y - 20, 6, 10, 1), '#f3e6c4', { lw: 0.8 });
  F('#ffd777', `M${x} ${y - 31}q5 7 0 11q-5-4 0-11z`);
};
const picture = (x, y, w, h, k) => {
  S(rp(x - w / 2, y - h, w, h, 1), '#8a6a2e', {
    line: DK,
    lw: 1,
    in() {
      rr('#e6c878', x - w / 2, y - h, w, 1.6);
    },
  });
  g.save();
  g.beginPath();
  g.rect(x - w / 2 + 4, y - h + 4, w - 8, h - 8);
  g.clip();
  ao(x - w / 2, y - h, w, h, k ? '#5a6a5c' : '#4a4a58', k ? '#a89a6a' : '#7a6a58');
  if (k) {
    F(
      '#4a5a48',
      `M${x - w / 2} ${y - 10}l${w * 0.35} ${-h * 0.35}l${w * 0.25} ${h * 0.2}l${w * 0.2} ${-h * 0.25}l${w * 0.4} ${h * 0.45}z`,
    );
    el(x + w * 0.18, y - h * 0.7, 5, 5, '#e8d49a');
  } else {
    F(
      '#2f2a34',
      `M${x - w * 0.34} ${y}q0 ${-h * 0.4} ${w * 0.34} ${-h * 0.42}q${w * 0.34} 0 ${w * 0.34} ${h * 0.42}z`,
    );
    el(x, y - h * 0.6, w * 0.15, h * 0.15, '#d9b494');
    F(
      '#4a3428',
      `M${x - w * 0.17} ${y - h * 0.6}q0 ${-h * 0.22} ${w * 0.17} ${-h * 0.22}t${w * 0.17} ${h * 0.22}q${-w * 0.1} ${-h * 0.12} ${-w * 0.34} 0z`,
    );
  }
  g.restore();
  rr('#ffffff14', x - w / 2 + 4, y - h + 4, w * 0.3, h - 8);
};

/* 바닥 */
function tiles(u0, v0, u1, v1, a, b, seed = 1) {
  for (let u = u0; u < u1; u++)
    for (let v = v0; v < v1; v++) {
      const t = rnd(seed + u * 17 + v * 41),
        x = u * U,
        y = v * U;
      rr((u + v) % 2 ? a[Math.floor(t * a.length)] : b[Math.floor(t * b.length)], x, y, U, U);
      rr('#fff3d61f', x + 1, y + 1, U - 2, 1.6);
      rr('#fff3d614', x + 1, y + 1, 1.6, U - 2);
      rr('#1d101826', x, y + U - 2, U, 2);
      rr('#1d10181c', x + U - 2, y, 2, U);
      if (t > 0.8)
        pen('#1d101844', 1.1, x + 8 + t * 20, y + 3, x + 20, y + 18, x + 14, y + 30, x + 26, y + 44);
      if (t < 0.12) F('#1d101822', `M${x} ${y}h12l-6 7-6 4z`);
      grain(x, y, U, U, 5, ['#fff3d61a', '#1d101818'], u * 9 + v, 8);
    }
}
function boards(u0, v0, u1, v1, seed = 1) {
  const cs = ['#8a6244', '#7f593d', '#94694a', '#84603f'];
  for (let v = v0 * U, r = 0; v < v1 * U - 1; v += 16, r++) {
    let u = u0 * U - rnd(r + seed) * 90;
    while (u < u1 * U) {
      const w = 80 + rnd(u + r) * 90,
        x = Math.max(u, u0 * U),
        x1 = Math.min(u + w, u1 * U);
      if (x1 > x) {
        rr(cs[Math.floor(rnd(u * 3 + r) * 4)], x, v, x1 - x, 16);
        rr('#fff0d01c', x, v + 1, x1 - x, 1.2);
        st('#1d101866', 0.9, `M${x} ${v}H${x1}M${x} ${v}v16`);
        st('#1d10181c', 0.8, `M${x + 8} ${v + 6}q${w * 0.3} 3 ${w * 0.6} 0`);
      }
      u += w;
    }
  }
}
const rug = (u0, v0, u1, v1, c, k) => {
  const x = u0 * U,
    y = v0 * U,
    w = (u1 - u0) * U,
    h = (v1 - v0) * U;
  rr('#1d101844', x + 4, y + 5, w, h);
  rr(c, x, y, w, h);
  st('#b89550', 2.4, rp(x + 7, y + 7, w - 14, h - 14));
  st('#b8955077', 1, rp(x + 13, y + 13, w - 26, h - 26));
  const n = w > h;
  for (let i = 30; i < (n ? w : h) - 20; i += 52) {
    const a = n ? x + i : x + w / 2,
      b = n ? y + h / 2 : y + i;
    F(k, `M${a} ${b - 15}L${a + 15} ${b}L${a} ${b + 15}L${a - 15} ${b}Z`);
    F('#b8955099', `M${a} ${b - 7}L${a + 7} ${b}L${a} ${b + 7}L${a - 7} ${b}Z`);
  }
  grain(x, y, w, h, (w * h) / 260, ['#00000018', '#ffffff10'], w, 7);
};
const beam = (u, v, w, d, sl = 0.9) => {
  g.save();
  g.globalCompositeOperation = 'soft-light';
  F('#fff0b4cc', `M${u * U} ${v * U}h${w * U}l${sl * U} ${d * U}h${-w * U}z`);
  g.globalCompositeOperation = 'source-over';
  F('#ffe9a81c', `M${u * U} ${v * U}h${w * U}l${sl * U} ${d * U}h${-w * U}z`);
  g.restore();
};
const edgeU = (u0, u1, v, c = '#5a5045') =>
    wallU(v, () => {
      rr(c, u0 * U, 0, (u1 - u0) * U, 16);
      rr('#1d101866', u0 * U, 9, (u1 - u0) * U, 7);
      rr('#fff3d633', u0 * U, 0, (u1 - u0) * U, 1.4);
    }),
  edgeV = (v0, v1, u, c = '#463d36') =>
    wallV(u, () => {
      rr(c, v0 * U, 0, (v1 - v0) * U, 16);
      rr('#1d101877', v0 * U, 9, (v1 - v0) * U, 7);
      rr('#fff3d622', v0 * U, 0, (v1 - v0) * U, 1.4);
    });

/* 상자꼴 가구: 앞면 둘과 윗면을 따로 칠함 */
const box = (w, d, h, t, l, r, z = 0) => {
  wallU(
    d,
    () => {
      g.save();
      g.beginPath();
      g.rect(0, -h, w * U, h);
      g.clip();
      l(w * U, h);
      g.restore();
      st(DK + 'cc', 1, rp(0, -h, w * U, h));
    },
    z,
  );
  wallV(
    w,
    () => {
      g.save();
      g.beginPath();
      g.rect(0, -h, d * U, h);
      g.clip();
      r(d * U, h);
      g.fillStyle = '#1c12263a';
      g.fillRect(0, -h, d * U, h);
      g.restore();
      st(DK + 'cc', 1, rp(0, -h, d * U, h));
    },
    z,
  );
  onFloor(z + h, () => {
    g.save();
    g.beginPath();
    g.rect(0, 0, w * U, d * U);
    g.clip();
    t(w * U, d * U);
    g.restore();
    st(DK + 'cc', 1, rp(0, 0, w * U, d * U));
  });
};
const flat = (c) => (w, h) => rr(c, 0, -h, w, h),
  lid = (c) => (w, d) => {
    rr(c, 0, 0, w, d);
    rr('#fff3d62e', 0, 0, w, 2);
    rr('#fff3d622', 0, 0, 2, d);
  };
const woodL = (w, h) => {
  planks(0, -h, w, h, 13, WOOD, w);
  ao(0, -h, w, h, '#fff0d018', '#1d101833');
};
const books = (x, y, w, h, s) => {
  rr('#2a1b1c', x, y - h, w, h);
  let bx = x + 1.5,
    k = 0;
  while (bx < x + w - 5) {
    const t = s + k * 3,
      bw = 3.4 + rnd(t) * 4,
      bh = h * (0.62 + rnd(t + 1) * 0.3);
    if (rnd(t + 4) > 0.1) {
      const c = ['#7a3a34', '#3f5a66', '#5a4a6a', '#a5803e', '#50684a', '#b9a47c', '#6e4a52'][
        Math.floor(rnd(t + 2) * 7)
      ];
      rr(c, bx, y - bh, bw, bh);
      rr('#ffffff2a', bx, y - bh, 1, bh);
      rr('#1d101855', bx + bw - 1, y - bh, 1, bh);
      rr('#e6cf9a88', bx, y - bh * 0.75, bw, 1.1);
    }
    bx += bw + 0.2;
    k++;
  }
  ao(x, y - h, w, h * 0.45, '#120a1099', '#120a1000');
};
const caseFace = (rows, seed) => (w, h) => {
  rr('#5c3f2c', 0, -h, w, h);
  const n = Math.max(1, Math.round(w / 72)),
    cw = (w - 6) / n,
    rh = (h - 10) / rows;
  for (let c = 0; c < n; c++)
    for (let r = 0; r < rows; r++)
      books(4 + c * cw, -h + 6 + (r + 1) * rh - 3, cw - 3, rh - 4, seed + c * 31 + r * 17);
  rr('#8a6244', 0, -h, w, 4);
  rr('#fff0d044', 0, -h, w, 1.2);
  rr('#4a3224', 0, -5, w, 5);
};
const cyl = (x, y, r, h, c, o = {}) => {
  const ry = r / 2;
  S(`M${x - r} ${y - h}V${y}A${r} ${ry} 0 0 0 ${x + r} ${y}V${y - h}Z`, c, {
    line: DK,
    lw: 1,
    in() {
      g.fillStyle = G(x - r, 0, x + r, 0, '#fff3d644', '#fff3d611', '#1d101877');
      g.fillRect(x - r, y - h - 9, r * 2, h + ry + 9);
      o.in?.();
    },
  });
  S(op(x, y - h, r, ry), o.top || c, { line: DK, lw: 1 });
};
const PR = {
  pillar() {
    const x = 0,
      y = 16;
    cyl(x, y, 24, 12, '#857a67');
    cyl(x, y - 12, 19, 6, '#978b76');
    S(`M${x - 14} ${y - 150}V${y - 18}A14 7 0 0 0 ${x + 14} ${y - 18}V${y - 150}Z`, '#a2957e', {
      line: DK,
      lw: 1,
      in() {
        g.fillStyle = G(x - 14, 0, x + 14, 0, '#fff3d655', '#fff3d600', '#1d101899');
        g.fillRect(x - 15, y - 152, 30, 150);
        for (let i = -9; i < 12; i += 6) st('#1d101833', 1, `M${x + i} ${y - 150}V${y - 10}`);
        for (let z = y - 140; z < y - 20; z += 32) st('#1d101844', 0.9, `M${x - 14} ${z}a14 7 0 0 0 28 0`);
        pen('#1d101866', 1.2, x - 6, y - 90, x - 2, y - 78, x - 7, y - 66, x - 3, y - 54);
      },
    });
    cyl(x, y - 150, 18, 8, '#b0a38b');
    cyl(x, y - 158, 23, 9, '#a2957e', { top: '#b8ab93' });
  },
  bench() {
    box(
      2.2,
      0.65,
      17,
      lid('#8a6244'),
      (w, h) => {
        rr('#3b281f', 0, -h, w, h);
        rr('#7a563c', 0, -h, w, 6);
        for (const x of [4, w - 12]) rr('#6a4a33', x, -h, 8, h);
      },
      (w, h) => {
        rr('#3b281f', 0, -h, w, h);
        rr('#6a4a33', 0, -h, w, 6);
        rr('#5a3e2b', 2, -h, w - 4, h);
      },
    );
  },
  shelf(w, seed, h = 52) {
    box(
      w,
      0.8,
      h,
      (a, b) => {
        rr('#7c5840', 0, 0, a, b);
        rr('#fff3d633', 0, 0, a, 2);
        for (let i = 0; i < a / 56; i++) {
          const x = 14 + i * 56 + rnd(i + seed) * 18;
          for (let k = 0; k < 1 + rnd(i + seed) * 3; k++) {
            rr('#1d101844', x + 2, 9 + k, 26, 18);
            rr(
              ['#7a3a34', '#3f5a66', '#a5803e', '#50684a'][Math.floor(rnd(i * 3 + k + seed) * 4)],
              x - k,
              7 - k * 2,
              26,
              18,
            );
            rr('#e6d9b8', x - k, 23 - k * 2, 26, 2);
          }
        }
      },
      caseFace(h > 70 ? 4 : 2, seed),
      (b, q) => {
        planks(0, -q, b, q, 12, WOOD, seed);
        panel(5, -q + 7, b - 10, q - 14, '#6a4a33');
      },
    );
  },
  cabinet() {
    box(
      1.9,
      0.7,
      84,
      lid('#7c5840'),
      (w, h) => {
        rr('#5c3f2c', 0, -h, w, h);
        for (const x of [5, w / 2 + 2]) {
          rr('#2c2226', x, -h + 8, w / 2 - 8, 48);
          rr('#8a6244', x, -h + 31, w / 2 - 8, 2.4);
          for (let i = 0; i < 3; i++) {
            S(`M${x + 7 + i * 11} ${-h + 30}l-3-9h8l-3 9z`, '#c99a3c', { lw: 0.7 });
            el(x + 8 + i * 11, -h + 49, 4, 4, ['#c99a3c', '#b8aeb4', '#a5803e'][i]);
          }
          rr('#d9e6e024', x, -h + 8, w / 2 - 8, 48);
          F('#ffffff1f', `M${x} ${-h + 44}L${x + 22} ${-h + 8}h8L${x} ${-h + 56}Z`);
        }
        panel(5, -26, w / 2 - 8, 20, '#6d4b36');
        panel(w / 2 + 2, -26, w / 2 - 8, 20, '#6d4b36');
        rr('#8a6244', 0, -h, w, 5);
      },
      (w, h) => {
        planks(0, -h, w, h, 12, WOOD, 3);
      },
    );
  },
  plant() {
    cyl(0, 16, 14, 20, '#8a5a42');
    el(0, -4, 12, 5, '#2f2420');
    for (let i = 0; i < 17; i++) {
      const a = -Math.PI * (0.08 + 0.84 * rnd(i + 3)),
        l = 24 + rnd(i) * 26,
        x = Math.cos(a) * l * 0.85,
        y = -6 + Math.sin(a) * l;
      S(
        `M0-5Q${x * 0.3 - 4} ${y * 0.8 - 6} ${x} ${y}Q${x * 0.6 + 5} ${y * 0.5 + 4} 2-4Z`,
        ['#4f6a44', '#5f7d4c', '#3f573c'][i % 3],
        { line: '#26331f', lw: 0.8 },
      );
      st('#a9bd7a55', 0.8, `M0-5Q${x * 0.35} ${y * 0.8 - 4} ${x * 0.94} ${y * 0.94}`);
    }
  },
  globe() {
    cyl(0, 16, 14, 7, '#6a4a33');
    st(DK, 4, 'M0 9V-6');
    st('#8a6a2e', 2.4, 'M0 9V-6');
    S(op(0, -22, 19), '#7d9a92', {
      line: DK,
      lw: 1,
      in() {
        F('#a59660', 'M-13-34q14-8 17 4q-10 8-3 16q-10 7-17-3zM8-20q9-2 12 6q-6 9-13 5z');
        g.fillStyle = RG(-7, -30, 34, '#ffffff55', '#ffffff00', '#1d101899');
        g.fillRect(-20, -42, 40, 40);
        for (const r of [7, 14]) st('#2a1d2433', 0.7, op(0, -22, r, 19));
      },
    });
    st('#c99a3c', 2, 'M-15-38A22 22 0 0 0 12-3');
    st(DK, 0.7, 'M-17-37A24 24 0 0 0 13-1');
  },
  crate() {
    box(
      0.95,
      0.95,
      30,
      (a, b) => {
        planks(0, 0, a, b, 11, ['#94724f', '#8a6846', '#9c7a56'], 3);
        st('#1d101855', 1, rp(3, 3, a - 6, b - 6));
      },
      (w, h) => {
        planks(0, -h, w, h, 11, ['#8a6846', '#806040', '#94724f'], 5);
        st('#5a3e2b', 4, `M3 ${-h + 3}H${w - 3}V-3H3ZM3-3L${w - 3} ${-h + 3}`);
        st('#b08a5e', 1, `M4 ${-h + 2}H${w - 3}`);
      },
      (w, h) => {
        planks(0, -h, w, h, 11, ['#7a5a3c', '#725436'], 8);
        st('#4f3524', 4, `M3 ${-h + 3}H${w - 3}V-3H3ZM3-3L${w - 3} ${-h + 3}`);
      },
    );
  },
  barrel() {
    S('M-15-22Q-20 0-15 16A15 7.5 0 0 0 15 16Q20 0 15-22Z', '#7a563c', {
      line: DK,
      lw: 1,
      in() {
        for (let i = -12; i < 16; i += 7) st('#1d101855', 0.9, `M${i}-26Q${i * 1.3} 0 ${i} 26`);
        for (const y of [-12, 10]) {
          st('#3a3238', 4, `M-20 ${y}a20 8 0 0 0 40 0`);
          st('#8a7f86', 0.9, `M-20 ${y - 1.4}a20 8 0 0 0 40 0`);
        }
        g.fillStyle = G(-18, 0, 18, 0, '#fff3d633', '#fff3d600', '#1d101888');
        g.fillRect(-20, -30, 40, 60);
      },
    });
    S(op(0, -22, 15, 7.5), '#94724f', { line: DK, lw: 1 });
    S(op(0, -22, 11, 5.2), '#6a4a33', { line: DK, lw: 0.7 });
  },
  urn() {
    S('M-9 14Q-22 0-17-22Q-13-34-7-40H7Q13-34 17-22Q22 0 9 14Q0 19-9 14Z', '#b39a80', {
      line: DK,
      lw: 1,
      in() {
        st('#7a3a34', 3.4, 'M-20-14Q0-6 20-14');
        for (let i = -2; i < 3; i++) S(`M${i * 8} 5q-4-7 0-14q4 7 0 14z`, '#8a4a40', { lw: 0.7 });
        g.fillStyle = G(-20, 0, 20, 0, '#fff3d655', '#fff3d600', '#1d101888');
        g.fillRect(-24, -44, 48, 64);
      },
    });
    S(op(0, -41, 10, 4), '#8a7460', { line: DK, lw: 1 });
    el(0, -41, 6.6, 2.4, '#2a1b1c');
  },
  desk(seed = 0) {
    box(
      1.7,
      0.95,
      26,
      (a, b) => {
        rr('#94694a', 0, 0, a, b);
        rr('#fff3d633', 0, 0, a, 2);
        planks(0, 0, a, b, 14, ['#94694a', '#8d6345'], 2);
        rr('#1d101833', 12, 9, 34, 26);
        rr('#efe3c4', 10, 7, 34, 26);
        for (let i = 0; i < 5; i++) st('#8a7458', 0.9, `M14 ${12 + i * 4}h${22 + rnd(i) * 4}`);
        rr('#5a4a6a', 54, 16, 18, 23);
        rr('#e6d9b8', 54, 37, 18, 2);
      },
      (w, h) => {
        rr('#2c1e1a', 0, -h, w, h);
        rr('#7a563c', 0, -h, w, 9);
        for (const x of [2, w - 9]) rr('#6a4a33', x, -h, 7, h);
      },
      (w, h) => {
        rr('#241816', 0, -h, w, h);
        rr('#6a4a33', 0, -h, w, 9);
        for (const x of [2, w - 9]) rr('#5a3e2b', x, -h, 7, h);
      },
    );
    const [x, y] = pr(1.35, 0.3, 26);
    S(rp(x - 2.6, y - 13, 5.2, 13, 1), '#f3e6c4', { lw: 0.8 });
    halo(x, y - 18, 40, '#f7c96a77');
    F('#ffd777', `M${x} ${y - 24}q5 7 0 11q-5-4 0-11z`);
  },
  rail(w) {
    for (let i = 0; i <= w * 3; i++) {
      const [x, y] = pr(i / 3, 0);
      S(`M${x - 2.4} ${y}q-2-14 0-22h4.8q2 8 0 22z`, '#9a8d78', { line: DK, lw: 0.8 });
    }
    wallU(0, () => {
      rr('#b0a38b', -4, -26, w * U + 8, 8);
      rr('#fff3d655', -4, -26, w * U + 8, 1.6);
      st(DK, 1, rp(-4, -26, w * U + 8, 8));
    });
    onFloor(26, () => rr('#bdb098', -4, -7, w * U + 8, 8));
  },
  basin() {
    box(
      1.5,
      1.1,
      24,
      (a, b) => {
        rr('#a89a80', 0, 0, a, b);
        rr('#fff3d655', 0, 0, a, 2);
        rr('#3f5a60', 8, 8, a - 16, b - 16);
        g.fillStyle = RG(a * 0.5, b * 0.4, 44, '#bfe0d8', '#5f8a90');
        g.fillRect(9, 9, a - 18, b - 18);
        st('#ffffff88', 1, `M18 22h14M34 32h18M20 40h10`);
      },
      (w, h) => {
        brick(0, -h, w, h, 24, 12, STONE, 3);
      },
      (w, h) => brick(0, -h, w, h, 24, 12, STONE, 9),
    );
    const [x, y] = pr(0.75, 0.3, 24);
    S(`M${x - 7} ${y}l3-30h8l3 30z`, '#a2957e', { line: DK, lw: 1 });
    star(x, y - 39, 12, '#d8b25a', 1);
    halo(x, y - 30, 54, '#bfe6e066');
  },
  pedestal() {
    cyl(0, 12, 17, 8, '#857a67');
    cyl(0, 4, 12, 20, '#978b76');
    cyl(0, -16, 17, 6, '#a89a80', { top: '#b8ab93' });
  },
  chest(o) {
    box(
      1.25,
      0.8,
      20,
      lid('#7a563c'),
      (w, h) => {
        planks(0, -h, w, h, 12, WOOD, 4);
        rr('#a5803e', 0, -h, w, 4);
        for (const x of [6, w - 13]) rr('#a5803e', x, -h, 7, h);
        rr('#c99a3c', w / 2 - 6, -h, 12, 13);
        el(w / 2, -h + 7, 1.8, 2.6, DK);
      },
      (w, h) => {
        planks(0, -h, w, h, 12, WOOD, 6);
        rr('#8a6a2e', 0, -h, w, 4);
      },
    );
    box(
      1.25,
      0.8,
      10,
      (a, b) => {
        rr('#8a6244', 0, 0, a, b);
        rr('#fff3d633', 0, 0, a, 3);
        for (const x of [6, a - 13]) rr('#b98c38', x, 0, 7, b);
      },
      (w, h) => {
        planks(0, -h, w, h, 12, WOOD, 2);
        rr('#c99a3c', 0, -3, w, 3);
      },
      (w, h) => planks(0, -h, w, h, 12, WOOD, 9),
      21,
    );
  },
  crystal() {
    cyl(0, 16, 28, 8, '#857a67');
    halo(0, -26, 74, '#9fd6d466');
    for (const [x, h, w, c] of [
      [-13, 38, 9, '#6fa8ac'],
      [14, 32, 8, '#8a8fb8'],
      [0, 64, 13, '#8cc4bf'],
    ])
      S(
        `M${x - w} 8L${x - w * 0.8} ${-h * 0.72}L${x} ${-h}L${x + w * 0.8} ${-h * 0.72}L${x + w} 8Q${x} 14 ${x - w} 8Z`,
        c,
        {
          line: '#2f4a50',
          lw: 1,
          in() {
            F('#ffffff77', `M${x - w} 8L${x - w * 0.8} ${-h * 0.72}L${x} ${-h}L${x - w * 0.15} 11Z`);
            F('#1d2a4044', `M${x + w * 0.3} 11L${x} ${-h}L${x + w} ${-h * 0.6}V10Z`);
          },
        },
      );
  },
  gear(r = 30) {
    const y = -r - 2;
    let d = '';
    for (let i = 0; i < 48; i++) {
      const a = (i * TAU) / 48,
        k = i % 4 < 2 ? r + 6 : r;
      d += (i ? 'L' : 'M') + Math.cos(a) * k * 0.8 + ' ' + (y + Math.sin(a) * k);
    }
    S(d + 'Z', '#8a6a2e', {
      line: DK,
      lw: 1.1,
      in() {
        g.fillStyle = G(-r, y - r, r, y + r, '#ffe9a866', '#ffe9a800', '#1d101899');
        g.fillRect(-r - 9, y - r - 9, r * 2 + 18, r * 2 + 18);
        st('#5a4320', 3, op(0, y, r * 0.62, r * 0.76));
      },
    });
    S(op(0, y, r * 0.18, r * 0.24), '#4a3a28', { line: DK, lw: 1 });
  },
  // 상점 계산대. 위에 저울과 종, 장부
  counter(w) {
    box(
      w,
      0.65,
      34,
      (a, b) => {
        planks(0, 0, a, b, 15, ['#a07650', '#966d49', '#a87e57'], 4);
        rr('#fff3d655', 0, 0, a, 2);
        rr('#1d101833', 12, 9, 30, 20);
        rr('#efe3c4', 10, 7, 30, 20);
        st('#8a7458', 0.9, 'M14 12h22M14 16h18M14 20h20');
      },
      (q, h) => {
        rr('#5c3f2c', 0, -h, q, h);
        const n = Math.round(q / 42);
        for (let i = 0; i < n; i++) panel(4 + (i * (q - 4)) / n, -h + 10, (q - 4) / n - 5, h - 16, '#74523a');
        rr('#a5803e', 0, -h, q, 4);
      },
      (q, h) => {
        rr('#4f3525', 0, -h, q, h);
        panel(4, -h + 10, q - 8, h - 16, '#68482f');
        rr('#8a6a2e', 0, -h, q, 4);
      },
    );
    const [x, y] = pr(w - 0.75, 0.3, 34);
    S(op(x, y, 9, 4), '#8a6a2e', { lw: 0.9 });
    st(DK, 3.6, `M${x} ${y}v-24M${x - 15} ${y - 21}l30-4`);
    st('#c99a3c', 1.9, `M${x} ${y}v-24M${x - 15} ${y - 21}l30-4`);
    for (const [a, b] of [
      [-15, -21],
      [15, -25],
    ]) {
      st('#8a6a2e', 0.7, `M${x + a} ${y + b}l-6 11M${x + a} ${y + b}l6 11`);
      S(`M${x + a - 8} ${y + b + 11}h16q-2 6-8 6t-8-6z`, '#c99a3c', { lw: 0.8 });
    }
    const [p, q] = pr(w / 2, 0.45, 34);
    S(`M${p - 7} ${q}q0-10 7-10t7 10z`, '#d8b25a', { lw: 0.9 });
    el(p, q - 11, 1.8, 1.8, '#8a6a2e');
  },
  // 물약 선반
  potions(w, seed) {
    box(
      w,
      0.6,
      104,
      lid('#7c5840'),
      (a, h) => {
        rr('#2e1f1c', 0, -h, a, h);
        for (let r = 0; r < 4; r++) {
          const y = -h + 27 + r * 25;
          halo(a / 2, y - 10, a * 0.5, '#f7c96a1c');
          for (let i = 0, x = 9; x < a - 8; i++) {
            const k = rnd(seed + r * 13 + i * 3),
              c = ['#7fb0a6', '#b56a72', '#8a74ae', '#c99a4c', '#6f93bd', '#87a866'][Math.floor(k * 6)],
              z = 4 + rnd(seed + i + r * 7) * 2.4,
              t = Math.floor(rnd(seed + i * 5 + r) * 3);
            if (t === 0)
              S(
                `M${x - 2} ${y - z * 3}h4v${z}q${z} ${z * 0.4} ${z} ${z}q0 ${z} -${z + 2} ${z}t-${z + 2}-${z}q0-${z * 0.6} ${z}-${z}z`,
                c,
                { lw: 0.8 },
              );
            else if (t === 1)
              S(`M${x - z * 0.7} ${y}v-${z * 2}l${z * 0.35}-3h${z * 0.7}l${z * 0.35} 3v${z * 2}z`, c, {
                lw: 0.8,
              });
            else
              S(rp(x - z, y - z * 2, z * 2, z * 2, 2), ['#8a5a42', '#a08a6a', '#5f6f5a'][i % 3], { lw: 0.8 });
            rr('#ffffff66', x - 1.6, y - z * 1.3, 1.3, z * 0.8);
            rr('#6a4a33', x - 2, y - z * (t ? 2 : 3) - 3, 4, 3);
            x += z * 2 + 4;
          }
          rr('#8a6244', 0, y, a, 3.4);
          rr('#fff0d044', 0, y, a, 1);
        }
        for (const x of [0, a - 5]) rr('#6a4a33', x, -h, 5, h);
        rr('#8a6244', 0, -h, a, 5);
        ao(0, -h, a, 20, '#120a1088', '#120a1000');
      },
      (b, q) => {
        planks(0, -q, b, q, 12, WOOD, seed);
        panel(4, -q + 7, b - 8, q - 14, '#6a4a33');
      },
    );
  },
  // 대장간 화덕
  forge() {
    box(
      2.3,
      1.2,
      46,
      (a, b) => {
        brick(0, 0, a, b, 22, 11, STONE, 5);
        rr('#2a1b1c', 16, 12, a - 32, b - 24);
        g.fillStyle = RG(a / 2, b / 2, 44, '#ffe08a', '#c9502a');
        g.fillRect(19, 15, a - 38, b - 30);
        for (let i = 0; i < 16; i++)
          el(24 + rnd(i) * (a - 48), 19 + rnd(i + 20) * (b - 38), 5, 3.6, i % 3 ? '#4a2a24' : '#e07a3a');
      },
      (q, h) => {
        brick(0, -h, q, h, 24, 12, STONE, 3);
        S(`M${q / 2 - 24} 0v-16q24-18 48 0V0z`, '#20151d', { lw: 1 });
        halo(q / 2, -8, 34, '#f2934a99');
      },
      (q, h) => brick(0, -h, q, h, 24, 12, STONE, 9),
    );
    // 굴뚝 덮개
    const [x, y] = pr(1.15, 0.25, 46);
    S(`M${x - 44} ${y - 34}L${x - 20} ${y - 76}H${x + 20}L${x + 44} ${y - 34}Z`, '#5a5058', {
      lw: 1,
      in() {
        g.fillStyle = G(x - 44, 0, x + 44, 0, '#fff3d633', '#fff3d600', '#1d101888');
        g.fillRect(x - 46, y - 78, 92, 46);
      },
    });
    S(rp(x - 20, y - 150, 40, 75), '#4c434b', {
      lw: 1,
      in() {
        g.fillStyle = G(x - 20, 0, x + 20, 0, '#fff3d633', '#fff3d600', '#1d101888');
        g.fillRect(x - 20, y - 150, 40, 75);
      },
    });
    st('#a5803e', 3, `M${x - 44} ${y - 35}H${x + 44}`);
  },
  anvil() {
    cyl(0, 15, 17, 20, '#7a563c', { top: '#94724f' });
    S('M-25-22Q-14-20-10-15H-6L-9-6H13L9-15H18V-25H-8Q-18-25-25-22Z', '#5f5a66', {
      lw: 1,
      in() {
        rr('#ffffff44', -26, -25, 46, 2.4);
        rr('#1d101855', -12, -14, 30, 10);
      },
    });
    st(DK, 5, 'M2-29L20-42');
    st('#8a6244', 3, 'M2-29L20-42');
    S('M-5-35l8-5 6 9-8 5z', '#8f8996', { lw: 0.9 });
  },
  // 지팡이 통
  staffs() {
    for (const [x, h, c] of [
      [-8, 62, '#c99a3c'],
      [-2, 74, '#b394d2'],
      [5, 66, '#8cc4bf'],
      [10, 54, '#c9574b'],
    ]) {
      st(DK, 4.4, `M${x * 0.5} 0L${x} ${-h}`);
      st('#8a6244', 2.6, `M${x * 0.5} 0L${x} ${-h}`);
      S(op(x, -h - 4, 5, 6), c, { lw: 0.9 });
      el(x - 1.4, -h - 6, 1.3, 1.8, '#ffffffaa');
    }
    PR.barrel();
  },
  cauldron() {
    halo(0, 8, 46, '#f2934a55');
    for (const a of [-13, 0, 13]) st('#3a2a26', 5, `M${a - 6} 17l12 4`);
    S('M-25-14Q-33 16 0 18Q33 16 25-14Z', '#3f3a46', {
      lw: 1,
      in() {
        g.fillStyle = G(-28, 0, 28, 0, '#ffffff33', '#ffffff00', '#0d080c99');
        g.fillRect(-34, -18, 68, 40);
      },
    });
    S(op(0, -14, 27, 10), '#57505f', { lw: 1 });
    S(op(0, -14, 22, 7.4), '#6fa88f', { lw: 0.8 });
    for (const [x, y, r] of [
      [-9, -15, 3.4],
      [4, -12, 2.6],
      [10, -16, 3],
    ])
      S(op(x, y, r, r * 0.8), '#a9d6b8', { lw: 0.6 });
  },
  // 펫이 앉는 방석
  cushion(c) {
    S(op(0, 2, 21, 10.5), c, { lw: 1 });
    S(op(0, -2, 20, 9.4), c, {
      lw: 0.8,
      in() {
        g.fillStyle = G(0, -12, 0, 8, '#ffffff44', '#ffffff00');
        g.fillRect(-22, -12, 44, 20);
      },
    });
    st('#c99a3c', 1, op(0, -2, 15, 6.6));
  },
  steps(w, d, h, n) {
    for (let i = n - 1; i >= 0; i--) {
      const z = (h * (i + 1)) / n,
        v = (d * (n - 1 - i)) / n;
      g.save();
      const p = pr(0, v);
      g.translate(...p);
      box(
        w,
        d / n + 0.01,
        z,
        (a, b) => {
          rr('#a89a80', 0, 0, a, b);
          rr('#fff3d655', 0, b - 2.4, a, 2.4);
          if (this.rug) 0;
          rr('#7c3b38', a * 0.2, 0, a * 0.6, b);
          rr('#b89550', a * 0.2 + 3, 0, 1.6, b);
          rr('#b89550', a * 0.8 - 5, 0, 1.6, b);
          rr('#fff3d62a', a * 0.2, b - 2, a * 0.6, 2);
        },
        (a, q) => {
          rr('#857a67', 0, -q, a, q);
          rr('#692f30', a * 0.2, -q, a * 0.6, q);
          rr('#1d101844', 0, -q, a, 3);
        },
        (a, q) => brick(0, -q, a, q, 26, 13, STONE, i),
      );
      g.restore();
    }
  },
  bal(d, h, n) {
    for (let i = 0; i <= n; i++) {
      const v = (d * i) / n,
        z = h * (1 - i / n),
        [x, y] = pr(0, v, z);
      S(`M${x - 2.6} ${y}q-2-14 0-24h5.2q2 10 0 24z`, '#a2957e', { line: DK, lw: 0.8 });
    }
    const a = pr(0, 0, h),
      b = pr(0, d, 0);
    S(
      `M${a[0] - 3} ${a[1] - 26}L${a[0] + 5} ${a[1] - 22}L${b[0] + 5} ${b[1] - 22}L${b[0] - 3} ${b[1] - 26}Z`,
      '#bdb098',
      { line: DK, lw: 1 },
    );
    S(
      `M${a[0] + 5} ${a[1] - 22}L${b[0] + 5} ${b[1] - 22}V${b[1] - 15}L${a[0] + 5} ${a[1] - 15}Z`,
      '#857a67',
      { line: DK, lw: 1 },
    );
    const [x, y] = b;
    cyl(x, y + 3, 6, 30, '#a2957e');
    S(op(x, y - 33, 6.5), '#c99a3c', { lw: 1 });
  },
};
/* 시계판: 벽 좌표에서 그림 */
function dial(x, y, r, on, back) {
  halo(x, y, r * 1.7, '#f7e0a055');
  S(op(x, y, r + 9), '#6a4a33', {
    line: DK,
    lw: 1.3,
    in() {
      st('#c99a3c', 3, op(x, y, r + 5));
    },
  });
  S(op(x, y, r), back ? RG(x, y, r, '#fff4cc', '#f0d79a', '#c9a25e') : '#efe3c4', {
    line: DK,
    lw: 1.2,
    in() {
      st('#8a734c66', 1, op(x, y, r * 0.6));
      if (back)
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12;
          st('#6a4a3344', 2, `M${x} ${y}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`);
        }
    },
  });
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60,
      k = i % 5 ? r * 0.93 : r * 0.84;
    st(
      '#3a2a2a',
      i % 5 ? 0.9 : r * 0.045,
      `M${x + Math.sin(a) * r * 0.97} ${y - Math.cos(a) * r * 0.97}L${x + Math.sin(a) * k} ${y - Math.cos(a) * k}`,
    );
  }
  for (const k of [-1, 1]) {
    const d = rp(x - r * 0.4, y + k * r * 0.2 - r * 0.08, r * 0.8, r * 0.16, 1);
    if (on)
      S(d, '#7c3b38', {
        lw: 1,
        in() {
          rr('#e0a07a66', x - r * 0.4, y + k * r * 0.2 - r * 0.08, r * 0.8, r * 0.04);
        },
      });
    else {
      F('#3a2a2a22', d);
      g.setLineDash([4, 3]);
      st('#5a4634', 1, d);
      g.setLineDash([]);
    }
  }
  S(
    `M${x - r * 0.04} ${y + r * 0.12}L${x - r * 0.02} ${y - r * 0.7}L${x} ${y - r * 0.8}L${x + r * 0.02} ${y - r * 0.7}L${x + r * 0.04} ${y + r * 0.12}Z`,
    '#2f2428',
    { lw: 0.8 },
  );
  S(
    `M${x - r * 0.1} ${y - r * 0.05}L${x + r * 0.46} ${y + r * 0.24}L${x + r * 0.52} ${y + r * 0.3}L${x + r * 0.42} ${y + r * 0.3}Z`,
    '#2f2428',
    { lw: 0.8 },
  );
  el(x, y, r * 0.06, r * 0.06, '#c99a3c');
}
