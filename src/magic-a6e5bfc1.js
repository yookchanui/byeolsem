/* 마법 효과: 마법진, 빛의 창, 묶는 고리, 되돌아오는 빛, 빛기둥, 방패.
   종류(kind) 0 꿰뚫기·피타고라스(삼각형), 1 감싸기·유클리드(사각형), 2 되돌리기·아르키메데스(나선), 3 매쓰로드(나침반 별) */
const Magic = {
  calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
  C: ['#ff6b4a', '#4fa8ff', '#5fe08a', '#ffcf5a'],
  D: ['#ffc46b', '#b8e4ff', '#e6ffb0', '#fff3c0'], // 밝은 곁색
  K: [0, 1, 2, 3], // 번호마다 마법진 안쪽 도형. 4번부터는 spells.js의 주문
  T: 0,
  fx: [],
  sp: [],
  art: {},
  dim: 0,
  dimTo: 0,
  dimT: 0,
  flash: 0,
  flashC: '#ffffff',
  clear() {
    this.fx = [];
    this.sp = [];
    this.dimT = this.flash = 0;
  },
  // layer 0은 캐릭터 밑, 1은 캐릭터 위. draw(k: 0~1 진행, t: 흐른 초)
  add(layer, life, draw, delay = 0, done) {
    this.fx.push({ layer, life, draw, t0: this.T + delay, done });
  },
  dark(a, s) {
    this.dimTo = a;
    this.dimT = Math.max(this.dimT, s);
  },
  blink(a, c = '#ffffff') {
    this.flash = this.calm ? a * 0.3 : a;
    this.flashC = c;
  },
  step(dt) {
    this.T += dt;
    this.dimT -= dt;
    this.dim += ((this.dimT > 0 ? this.dimTo : 0) - this.dim) * Math.min(1, dt * 7);
    this.flash = Math.max(0, this.flash - dt * 1.8);
    for (const f of this.fx)
      if (f.done && this.T >= f.t0 + f.life) {
        f.done();
        f.done = null;
      }
    this.fx = this.fx.filter((f) => this.T < f.t0 + f.life);
    for (const s of this.sp) {
      s.l -= dt;
      if (s.to) {
        // 한 점으로 모이는 빛
        const [x, y] = s.to(),
          k = Math.min(1, dt / Math.max(0.02, s.l));
        s.x += (x - s.x) * k;
        s.y += (y - s.y) * k;
      } else {
        const q = Math.exp(-(s.q ?? 2.2) * dt);
        s.vx *= q;
        s.vy = s.vy * q + (s.g || 0) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
    }
    this.sp = this.sp.filter((s) => s.l > 0);
  },
  // 화면을 어둡게 해 빛이 도드라지게 함
  veil(x, y, w, h) {
    if (this.dim < 0.01) return;
    g.fillStyle = `rgba(14,8,26,${this.dim})`;
    g.fillRect(x, y, w, h);
  },
  draw(layer) {
    if (!this.fx.length && !(layer && this.sp.length)) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const f of this.fx) {
      const t = this.T - f.t0;
      if (f.layer !== layer || t < 0) continue;
      g.save();
      f.draw(Math.min(1, t / f.life), t);
      g.restore();
    }
    if (layer)
      for (const s of this.sp) {
        const a = Math.min(1, (s.l / s.m) * 1.8);
        if (s.s) this.sym(s.s, s.x, s.y, s.r, s.c, a);
        else {
          this.glow(s.x, s.y, s.r * 2.6, s.c, a * 0.55);
          this.twinkle(s.x, s.y, s.r * (0.7 + 0.3 * Math.sin(this.T * 20 + s.m * 90)), '#ffffff', a);
        }
      }
    g.restore();
  },
  screen(w, h) {
    if (this.flash < 0.01) return;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(0.5, this.flash) * 0.7;
    g.fillStyle = this.flashC;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  },

  /* ----- 조각 그림. 한 번 그려 두고 늘려 씀 ----- */
  bake(k, w, h, f) {
    if (this.art[k]) return this.art[k];
    const c = document.createElement('canvas'),
      o = g;
    c.width = w;
    c.height = h;
    g = c.getContext('2d');
    f();
    g = o;
    return (this.art[k] = c);
  },
  glow(x, y, r, c, a = 1) {
    if (a <= 0.01 || r < 0.5) return;
    const im = this.bake('glow' + c, 96, 96, () => {
      const q = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      q.addColorStop(0, '#ffffff');
      q.addColorStop(0.16, c);
      q.addColorStop(0.45, c + '55');
      q.addColorStop(1, c + '00');
      g.fillStyle = q;
      g.fillRect(0, 0, 96, 96);
    });
    g.globalAlpha = Math.min(1, a);
    g.drawImage(im, x - r, y - r, r * 2, r * 2);
  },
  twinkle(x, y, r, c, a) {
    g.globalAlpha = Math.min(1, Math.max(0, a));
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = (i * Math.PI) / 4,
        z = i % 2 ? r * 0.22 : r;
      g.lineTo(x + Math.cos(q) * z, y + Math.sin(q) * z);
    }
    g.fill();
  },
  sym(s, x, y, z, c, a) {
    this.glow(x, y, z * 0.95, c, a * 0.5);
    g.globalAlpha = Math.min(1, a);
    g.font = `700 ${z}px 'Gowun Batang',serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fffbe8';
    g.fillText(s, x, y);
  },
  // 마법진의 바깥 고리(기호가 둘러섬)와 안쪽 도형
  rune(id, part) {
    const c = this.C[id],
      kind = this.K[id],
      R = 250;
    return this.bake('rune' + id + part, 512, 512, () => {
      g.translate(256, 256);
      const pen = (f) => {
        for (const [w, a, q] of [
          [13, 0.16, c],
          [6, 0.4, c],
          [2.4, 1, '#fff6dc'],
        ]) {
          g.lineWidth = w;
          g.globalAlpha = a;
          g.strokeStyle = q;
          g.beginPath();
          f();
          g.stroke();
        }
        g.globalAlpha = 1;
      };
      const ring = (r) => {
        g.moveTo(r, 0);
        g.arc(0, 0, r, 0, 7);
      };
      const poly = (n, r, a0) => {
        for (let i = 0; i <= n; i++) {
          const a = a0 + (i * 2 * Math.PI) / n;
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
      };
      if (part === 'o') {
        pen(() => (ring(R - 12), ring(R - 62)));
        pen(() => {
          for (let i = 0; i < 48; i++) {
            const a = (i * Math.PI) / 24,
              r = R - 12 - (i % 4 ? 6 : 12);
            g.moveTo(Math.cos(a) * (R - 12), Math.sin(a) * (R - 12));
            g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
        });
        const S = ['π', '√', 'Σ', '∞', '∫', 'θ', '×', '÷', '≠', '+', '=', 'Δ'];
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = "700 32px 'Gowun Batang',serif";
        S.forEach((s, i) => {
          g.save();
          g.rotate((i * Math.PI) / 6);
          g.translate(0, -(R - 39));
          g.strokeStyle = c + '88';
          g.lineWidth = 7;
          g.strokeText(s, 0, 0);
          g.fillStyle = '#fff6dc';
          g.fillText(s, 0, 0);
          g.restore();
        });
        return;
      }
      const r = R - 66;
      if (kind === 0) {
        // 직각삼각형을 네 번 돌려 세움
        for (let i = 0; i < 4; i++) {
          g.save();
          g.rotate((i * Math.PI) / 2);
          pen(() => {
            g.moveTo(0, 0);
            g.lineTo(r, 0);
            g.lineTo(0, -r * 0.62);
            g.closePath();
            g.moveTo(17, 0);
            g.lineTo(17, -17);
            g.lineTo(0, -17);
          });
          g.restore();
        }
        pen(() => ring(r * 0.36));
      } else if (kind === 1) {
        pen(() => (poly(4, r, 0), poly(4, r, Math.PI / 4)));
        pen(() => (poly(4, r * 0.5, 0), ring(r * 0.68)));
      } else if (kind === 2) {
        pen(() => {
          for (let j = 0; j < 3; j++)
            for (let i = 0; i <= 60; i++) {
              const a = (i / 60) * 4.4 + (j * 2 * Math.PI) / 3,
                q = (r * i) / 60;
              g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
            }
        });
        pen(() => (ring(r * 0.3), ring(r * 0.72)));
      } else {
        pen(() => {
          for (let i = 0; i <= 16; i++) {
            const a = (i * Math.PI) / 8,
              q = i % 2 ? r * 0.32 : i % 4 ? r * 0.66 : r;
            g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
          }
        });
        pen(() => (ring(r * 0.5), ring(r * 0.82)));
      }
    });
  },
  // 마법진 하나. sq = 세로로 누른 정도(바닥 0.5), lean = 세워 놓을 때 가로로 누른 정도
  seal(kind, x, y, r, a, sq = 0.5, lean = 1) {
    if (a <= 0.01 || r < 1) return;
    const s = this.calm ? 0 : this.T;
    for (const [p, w] of [
      ['o', 0.9],
      ['i', -1.3],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(lean, sq);
      g.rotate(s * w);
      g.globalAlpha = Math.min(1, a);
      g.drawImage(this.rune(kind, p), -r, -r, r * 2, r * 2);
      g.restore();
    }
  },

  /* ----- 움직이는 빛 ----- */
  spark(x, y, n, c, v = 150, o = {}) {
    n = this.calm ? Math.ceil(n / 4) : n;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283,
        q = v * (0.25 + Math.random()),
        l = (o.l || 0.55) * (0.6 + Math.random() * 0.8);
      this.sp.push({
        x,
        y,
        vx: Math.cos(a) * q,
        vy: Math.sin(a) * q * (o.fl || 0.8) - (o.up || 20),
        g: o.g ?? 60,
        l,
        m: l,
        r: (o.r || 4) * (0.6 + Math.random() * 0.9),
        c: Array.isArray(c) ? c[i % c.length] : c,
      });
    }
  },
  signs(x, y, n, c, v = 90) {
    const S = ['+', '−', '×', '÷', '=', '√', 'π', 'Σ', '∞'];
    for (let i = 0; i < (this.calm ? 2 : n); i++) {
      const a = -Math.PI * Math.random(),
        l = 0.7 + Math.random() * 0.4;
      this.sp.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        q: 1.6,
        g: 20,
        l,
        m: l,
        r: 11 + Math.random() * 6,
        c,
        s: S[(Math.random() * S.length) | 0],
      });
    }
  },
  gather(at, c, n, l = 0.5, R = 60) {
    for (let i = 0; i < (this.calm ? 4 : n); i++) {
      const a = Math.random() * 6.283,
        [x, y] = at(),
        q = l * (0.45 + Math.random() * 0.55);
      this.sp.push({
        x: x + Math.cos(a) * R * (0.6 + Math.random() * 0.6),
        y: y + Math.sin(a) * R * 0.8,
        to: at,
        l: q,
        m: q,
        r: 3 + Math.random() * 3,
        c,
      });
    }
  },
  ring(x, y, r, c, life = 0.5, sq = 0.5, delay = 0) {
    this.add(
      1,
      life,
      (k) => {
        const q = r * (1 - (1 - k) ** 3);
        for (const [w, a, h] of [
          [7, 0.25, c],
          [2, 0.9, '#ffffff'],
        ]) {
          g.globalAlpha = a * (1 - k);
          g.lineWidth = w * (1 - k * 0.6);
          g.strokeStyle = h;
          g.beginPath();
          g.ellipse(x, y, q, q * sq, 0, 0, 7);
          g.stroke();
        }
      },
      delay,
    );
  },
  // 맞은 자리에서 터지는 빛. z = 크기
  hit(x, y, kind, z = 1, foot = 22) {
    const c = this.C[kind],
      d = this.D[kind],
      k0 = this.K[kind];
    this.add(1, 0.34, (k) => {
      this.glow(x, y, (26 + 46 * k) * z, c, 1 - k);
      this.glow(x, y, 20 * z * (1 - k), d, 1);
      if (k0 === 1 || k0 === 2) return; // 뾰족한 빛살은 꿰뚫기만
      g.globalAlpha = (1 - k) * 0.9;
      g.fillStyle = d;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628 + kind,
          r0 = (8 + 26 * k) * z,
          r1 = r0 + (i % 2 ? 20 : 36) * z * (1 - k * 0.5);
        g.beginPath();
        g.moveTo(x + Math.cos(a - 0.07) * r0, y + Math.sin(a - 0.07) * r0);
        g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        g.lineTo(x + Math.cos(a + 0.07) * r0, y + Math.sin(a + 0.07) * r0);
        g.fill();
      }
    });
    if (k0 === 1)
      // 감싸기: 깨진 조각이 돌며 흩어짐
      this.add(1, 0.6, (k) => {
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698,
            q = (14 + 52 * (1 - (1 - k) ** 2)) * z;
          this.tile(
            x + Math.cos(a) * q,
            y + Math.sin(a) * q * 0.75 + 30 * k * k,
            (7 - 4 * k) * z,
            1 - k,
            c,
            a + k * 5,
          );
        }
      });
    // 되돌리기: 물방울처럼 솟았다 떨어짐
    if (k0 === 2)
      this.spark(x, y, 16 * z, [c, d, '#ffffff'], 70 * Math.sqrt(z), { up: 150, g: 420, l: 0.7, r: 5 });
    this.ring(x, y + foot, 52 * z, c, 0.55);
    this.spark(x, y, (k0 ? 9 : 18) * z, [c, d], 150 * Math.sqrt(z));
    this.signs(x, y, 3 + z, c);
  },
  // 바닥 마법진. 펼쳐졌다가 life가 끝나면 사라짐
  floor(kind, x, y, r, life, delay = 0) {
    this.add(
      0,
      life,
      (k, t) => {
        const q = 1 - (1 - Math.min(1, t / 0.32)) ** 3,
          a = q * Math.min(1, (life - t) / 0.3);
        this.glow(x, y, r * 1.15, this.C[kind], a * 0.28);
        this.seal(kind, x, y, r * (0.5 + 0.5 * q), a);
      },
      delay,
    );
  },
  // 주문을 욀 때: 발밑 마법진, 지팡이 끝으로 모이는 빛
  cast(kind, x, y, tip, life) {
    const c = this.C[kind];
    this.floor(kind, x, y, 46, life);
    this.gather(tip, c, 16, 0.5);
    this.add(1, life, (k, t) => {
      const q = Math.min(1, t / 0.4) * Math.min(1, (life - t) / 0.2),
        [a, b] = tip();
      this.glow(a, b, 17 + 3 * Math.sin(t * 22), c, q);
      this.twinkle(a, b, 12 * q + 2 * Math.sin(t * 17), '#ffffff', q);
      // 발밑에서 올라오는 빛 알갱이
      for (let i = 0; i < 9; i++) {
        const p = (t * 0.9 + i * 0.37) % 1,
          w = i * 0.7 + t;
        this.glow(x + Math.cos(w) * 38, y + Math.sin(w) * 18 - p * 62, 5, c, q * (1 - p));
      }
    });
  },
  // 꼬리를 끌며 날아가는 빛의 창. dur초 뒤에 닿음
  lance(from, to, kind, z, dur, delay = 0, bend = 0) {
    const c = this.C[kind],
      d = this.D[kind],
      at = (k) => {
        const q = k * k * (1.9 - 0.9 * k);
        return [
          from[0] + (to[0] - from[0]) * q,
          from[1] + (to[1] - from[1]) * q - Math.sin(q * Math.PI) * bend,
        ];
      };
    this.add(
      1,
      dur,
      (k) => {
        const [x, y] = at(k),
          [u, v] = at(Math.max(0, k - 0.16)),
          [u2, v2] = at(Math.max(0, k - 0.03)),
          a = Math.atan2(y - v2 || 0.001, x - u2 || 1),
          l = Math.hypot(x - u, y - v) + 12 * z;
        g.translate(x, y);
        g.rotate(a);
        for (const [w, h, q] of [
          [9 * z, c, 0.45],
          [4.5 * z, d, 0.8],
          [1.8 * z, '#ffffff', 1],
        ]) {
          const s = g.createLinearGradient(-l, 0, 8 * z, 0);
          s.addColorStop(0, h + '00');
          s.addColorStop(1, h);
          g.globalAlpha = q;
          g.fillStyle = s;
          g.beginPath();
          g.moveTo(-l, 0);
          g.quadraticCurveTo(-6 * z, -w, 13 * z, 0);
          g.quadraticCurveTo(-6 * z, w, -l, 0);
          g.fill();
        }
        this.glow(0, 0, 24 * z, c, 0.9);
        if (!this.calm && Math.random() < 0.8) this.spark(x, y, 1, [c, d], 40, { l: 0.4, r: 3.4, up: 0 });
      },
      delay,
    );
  },
  // 대상을 감싸 조여드는 고리
  bind(x, y, r, life) {
    const c = this.C[1];
    this.add(1, life, (k, t) => {
      const q = r * (1.5 - 0.75 * Math.min(1, k * 1.5)),
        a = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4);
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(x, y + (i - 1) * r * 0.42);
        g.rotate((i - 1) * 0.3);
        for (const [w, h, b] of [
          [7, c, 0.3],
          [2, '#e8f6ff', 1],
        ]) {
          g.globalAlpha = a * b;
          g.lineWidth = w;
          g.strokeStyle = h;
          g.beginPath();
          g.ellipse(0, 0, q, q * 0.3, 0, 0, 7);
          g.stroke();
        }
        for (let j = 0; j < 4; j++) {
          const w = t * 7 + j * 1.571 + i;
          this.tile(Math.cos(w) * q, Math.sin(w) * q * 0.3, 5, a, c);
        }
        g.restore();
      }
    });
  },
  tile(x, y, z, a, c, rot = 0.785) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = Math.min(1, a) * 0.5;
    g.fillStyle = c;
    g.fillRect(-z, -z, z * 2, z * 2);
    g.globalAlpha = Math.min(1, a);
    g.lineWidth = 1.5;
    g.strokeStyle = '#eef8ff';
    g.strokeRect(-z, -z, z * 2, z * 2);
    g.restore();
  },
  // 나선을 그리며 오가는 빛. back이면 되돌아옴
  swirl(from, to, n, dur, kind = 2) {
    const c = this.C[kind],
      d = this.D[kind];
    for (let i = 0; i < (this.calm ? 4 : n); i++)
      this.add(
        1,
        dur * 0.72,
        (k) => {
          for (let j = 0; j < 4; j++) {
            const q = Math.max(0, k - j * 0.035),
              e = q * q * (3 - 2 * q),
              w = q * 9 + (i * 6.283) / 3,
              r = Math.sin(q * Math.PI) * 24,
              x = from[0] + (to[0] - from[0]) * e + Math.cos(w) * r * 0.5,
              y = from[1] + (to[1] - from[1]) * e + Math.sin(w) * r;
            this.glow(x, y, 11 - j * 2, j ? c : d, 0.9 - j * 0.2);
            if (!j) this.twinkle(x, y, 6, '#ffffff', 1);
          }
        },
        (dur * 0.28 * i) / n,
      );
  },
  // 하늘에서 내려오는 빛기둥
  pillar(x, y, kind, w, life, delay = 0) {
    const c = this.C[kind],
      d = this.D[kind],
      im = this.bake('pil' + kind, 64, 256, () => {
        const q = g.createLinearGradient(0, 0, 64, 0);
        q.addColorStop(0, c + '00');
        q.addColorStop(0.3, c + '88');
        q.addColorStop(0.5, '#ffffff');
        q.addColorStop(0.7, c + '88');
        q.addColorStop(1, c + '00');
        g.fillStyle = q;
        g.fillRect(0, 0, 64, 256);
        g.globalCompositeOperation = 'destination-in';
        const v = g.createLinearGradient(0, 0, 0, 256);
        v.addColorStop(0, '#0000');
        v.addColorStop(0.35, '#000c');
        v.addColorStop(1, '#000');
        g.fillStyle = v;
        g.fillRect(0, 0, 64, 256);
      });
    this.floor(kind, x, y, w * 1.25, life + 0.35, Math.max(0, delay - 0.3));
    this.add(
      1,
      life,
      (k) => {
        const s = k < 0.14 ? k / 0.14 : 1 - ((k - 0.14) / 0.86) ** 2,
          q = w * (0.35 + 0.65 * s) * (k < 0.14 ? 0.5 : 1);
        g.globalAlpha = s * 0.95;
        g.drawImage(im, x - q, y - 330, q * 2, 334);
        g.globalAlpha = s * 0.8;
        g.drawImage(im, x - q * 0.35, y - 330, q * 0.7, 334);
        this.glow(x, y, q * 1.3, d, s);
        for (let i = 0; i < 7; i++) {
          const p = (k * 1.6 + i / 7) % 1;
          this.twinkle(x + Math.sin(i * 2.4 + k * 9) * q * 0.9, y - p * 170, 7 * (1 - p), d, s);
        }
      },
      delay,
    );
  },
  // 몸을 둘러싸는 빛의 막
  dome(x, y, kind, r, life) {
    const c = this.C[kind];
    this.add(1, life, (k, t) => {
      const a = Math.min(1, t / 0.18) * Math.min(1, (life - t) / 0.35),
        q = r * (0.8 + 0.2 * Math.min(1, t / 0.2)),
        s = g.createRadialGradient(x, y, q * 0.45, x, y, q);
      s.addColorStop(0, c + '00');
      s.addColorStop(0.8, c + '40');
      s.addColorStop(1, c + 'bb');
      g.globalAlpha = a;
      g.fillStyle = s;
      g.beginPath();
      g.arc(x, y, q, 0, 7);
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = '#f2fbff';
      g.stroke();
      g.globalAlpha = a * 0.9;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, q * 0.86, 3.6, 4.5);
      g.stroke();
    });
  },
  // 필살기를 켜 둔 동안 주인공을 도는 빛 (매 장면마다 부름)
  aura(x, y, kind) {
    const c = this.C[kind],
      t = this.calm ? 0 : this.T;
    g.save();
    g.globalCompositeOperation = 'lighter';
    this.glow(x, y, 46, c, 0.3);
    this.seal(kind, x, y, 36 + Math.sin(t * 3) * 1.5, 0.8);
    for (let i = 0; i < 8; i++) {
      const p = (t * 0.7 + i * 0.29) % 1;
      this.glow(x + Math.cos(i * 2.4 + t) * 26, y + Math.sin(i * 2.4 + t) * 12 - p * 72, 7, c, 0.9 * (1 - p));
    }
    g.restore();
  },

  /* ----- 기숙사 필살기. 모두 1.2초(음악의 세 번째 박)에 내리침 ----- */
  ULT: 1.2,
  // 빗변의 창: 등 뒤에 선 큰 마법진에서 거대한 창이 만들어져 꿰뚫음
  spear(hx, hy, to, foot) {
    const c = this.C[0],
      d = this.D[0],
      ox = hx - 6,
      oy = hy - 92;
    this.dark(0.62, 1.7);
    this.add(1, 1.45, (k, t) => {
      const a = Math.min(1, t / 0.3) * Math.min(1, (1.45 - t) / 0.3);
      this.glow(ox, oy, 84, c, a * 0.5);
      this.seal(0, ox, oy, 66 * (0.4 + 0.6 * Math.min(1, t / 0.35)), a, 1, 0.62);
    });
    this.gather(() => [ox, oy], c, 34, 0.85, 120);
    const body = (x, y, rot, s, a) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(s, s);
      this.glow(0, 0, 60, c, a * 0.5);
      for (const [w, h, q] of [
        [1.9, c, 0.5],
        [1, d, 0.9],
        [0.42, '#ffffff', 1],
      ]) {
        g.globalAlpha = a * q;
        g.fillStyle = h;
        g.beginPath(); // 긴 자루와 직각삼각형 날
        g.moveTo(-78, -1.6 * w);
        g.lineTo(22, -2.6 * w);
        g.lineTo(18, -13 * w);
        g.lineTo(70 + w * 4, 1.6 * w);
        g.lineTo(18, 5 * w);
        g.lineTo(-78, 1.6 * w);
        g.fill();
      }
      g.restore();
    };
    const rot = Math.atan2(to[1] - oy, to[0] - ox),
      go = 0.94;
    this.add(1, go, (k, t) => {
      const q = Math.min(1, t / 0.55),
        pull = t > 0.6 ? Math.sin(((t - 0.6) / 0.34) * 1.571) * 22 : 0;
      body(ox - Math.cos(rot) * pull, oy - Math.sin(rot) * pull, rot, 0.3 + 0.7 * q, q);
    });
    this.add(
      1,
      this.ULT - go,
      (k) => {
        const e = k * k,
          x = ox + (to[0] - ox) * e,
          y = oy + (to[1] - oy) * e;
        for (let i = 5; i >= 0; i--) {
          const b = Math.max(0, e - i * 0.07);
          body(ox + (to[0] - ox) * b, oy + (to[1] - oy) * b, rot, 1, i ? 0.22 : 1);
        }
        this.spark(x, y, 2, [c, d], 90);
      },
      go,
      () => {
        this.blink(0.4, '#fff0d8');
        this.hit(to[0], to[1], 0, 2.1, foot - to[1]);
        this.pillar(to[0], foot, 0, 44, 0.8);
        this.ring(to[0], foot, 130, c, 0.8);
        // 꿰뚫고 지나간 자리에 남는 빗변
        this.add(1, 0.6, (q) => {
          for (const [w, h] of [
            [12, c],
            [3, '#ffffff'],
          ]) {
            g.globalAlpha = (1 - q) * (w > 5 ? 0.45 : 1);
            g.lineWidth = w * (1 - q);
            g.strokeStyle = h;
            g.beginPath();
            g.moveTo(ox, oy);
            g.lineTo(to[0] + Math.cos(rot) * 120, to[1] + Math.sin(rot) * 120);
            g.stroke();
          }
        });
      },
    );
  },
  // 공리의 성벽: 빛의 벽돌이 쌓여 막고, 벽돌이 창이 되어 되돌아감
  wall(x, y, foes) {
    const c = this.C[1];
    this.dark(0.55, 1.5);
    this.blink(0.16, '#cfe8ff');
    this.floor(1, x - 12, y, 58, 1.5);
    this.add(1, 1, (k, t) => {
      for (let r = 0; r < 6; r++)
        for (let q = 0; q < 3; q++) {
          const s = Math.min(1, Math.max(0, (t - r * 0.028 - q * 0.02) / 0.14)),
            hum = t > 0.3 ? 0.75 + 0.25 * Math.sin(t * 16 - r - q) : 1,
            a = s * hum * Math.min(1, (1 - t) / 0.12);
          g.save();
          g.translate(x + 15 + q * 9, y + 6 - q * 9 - r * 16 - (1 - s) * 40);
          g.transform(1, -0.5, 0, 1, 0, 0);
          g.globalAlpha = a * 0.45;
          g.fillStyle = c;
          g.fillRect(-4.5, -8, 9, 15);
          g.globalAlpha = a;
          g.lineWidth = 1.2;
          g.strokeStyle = '#eef8ff';
          g.strokeRect(-4.5, -8, 9, 15);
          g.restore();
        }
      this.glow(x + 26, y - 38, 56, c, 0.4 * Math.min(1, t / 0.2) * (1 - k * 0.5));
    });
    this.ring(x + 24, y - 34, 62, c, 0.5, 1);
    foes.forEach((f, j) => {
      for (let i = 0; i < 5; i++)
        this.lance(
          [x + 24, y - 8 - i * 17],
          [f[0] + (i - 2) * 5, f[1] + (i - 2) * 5],
          1,
          1,
          0.3,
          0.66 + i * 0.01,
          12 - j * 8,
        );
    });
    this.add(
      1,
      0.01,
      () => 0,
      1,
      () => foes.forEach((f) => this.hit(f[0], f[1], 1, 1.7, f[2] - f[1])),
    );
  },
  // 유레카: 바닥에 황금빛 나선이 자라고, 상대마다 빛기둥이 솟음
  eureka(mx, my, foes) {
    const c = this.C[2],
      d = '#ffe28a';
    this.dark(0.6, 2);
    this.add(0, 2, (k, t) => {
      const q = Math.min(1, t / 1),
        a = Math.min(1, (2 - t) / 0.4);
      for (const [w, h, b] of [
        [9, c, 0.35],
        [2.6, '#fffbe0', 1],
      ]) {
        g.globalAlpha = a * b;
        g.lineWidth = w;
        g.strokeStyle = h;
        g.beginPath();
        for (let i = 0; i <= 110 * q; i++) {
          const w1 = i * 0.17 + (this.calm ? 0 : t * 0.8),
            r = i * 0.98;
          g.lineTo(mx + Math.cos(w1) * r, my + Math.sin(w1) * r * 0.5);
        }
        g.stroke();
      }
    });
    this.add(1, this.ULT, (k, t) => {
      // 물방울처럼 떠오르다가 상대에게 모이는 구슬
      for (let i = 0; i < 16; i++) {
        const w = i * 0.393 + t * 2.6,
          r = 30 + (i % 4) * 22,
          f = foes[i % foes.length],
          e = Math.max(0, (k - 0.72) / 0.28) ** 2,
          x = mx + Math.cos(w) * r,
          y = my + Math.sin(w) * r * 0.5 - 70 * Math.min(1, k * 1.5);
        this.glow(x + (f[0] - x) * e, y + (f[1] - y) * e, 9 + (i % 3) * 3, i % 2 ? c : d, Math.min(1, k * 4));
      }
    });
    // 나선 양수기처럼 물이 감겨 올라가는 회오리. 상대를 띄워 올림
    this.add(
      1,
      2.3,
      (k, t) => {
        const up = 1 - (1 - Math.min(1, t / 0.5)) ** 2,
          a = Math.min(1, t / 0.2) * Math.min(1, (2.3 - t) / 0.5),
          n = 15;
        for (let i = 0; i < n * up; i++) {
          const q = i / n,
            r = 34 + 62 * q ** 1.4 + 5 * Math.sin(t * 7 + i),
            x = mx + Math.sin(t * 3 + q * 4) * 9 * q,
            y = my + 10 - q * 190,
            s = t * (9 - 4 * q) + i * 0.9;
          for (const [w, h, o] of [
            [11, '#1f8fd8', 0.35],
            [5, '#7fe8ff', 0.5],
            [1.8, '#ffffff', 0.95],
          ]) {
            g.globalAlpha = a * o * (1 - q * 0.45);
            g.lineWidth = w;
            g.strokeStyle = h;
            g.beginPath();
            g.ellipse(x, y, r, r * 0.3, 0, s, s + 3.6);
            g.stroke();
          }
        }
        if (!this.calm && t < 1.7)
          this.spark(mx + (Math.random() - 0.5) * 130, my - Math.random() * 130, 2, ['#9feeff', d], 90, {
            g: 300,
            up: 90,
          });
      },
      this.ULT - 0.5,
    );
    foes.forEach((f, i) =>
      this.add(
        1,
        0.01,
        () => 0,
        this.ULT + i * 0.12,
        () => {
          if (!i) this.blink(0.3, '#d8f4ff');
          this.hit(f[0], f[1], 2, 1.3, f[2] - f[1]);
        },
      ),
    );
  },
};
