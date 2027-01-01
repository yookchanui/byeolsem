/* 주문 15가지의 모습. 단원의 뜻을 그대로 움직임으로 옮김.
   t = 맞는 순간(초), c·d = 색, run(o)의 o: a 지팡이 끝, b 상대 가운데, f 상대 발 y, hx·hy 주인공 발, c·d 색 */
{
  const M = Magic,
    R = Math.random,
    ease = (k) => 1 - (1 - k) ** 3,
    cl = (x) => Math.max(0, Math.min(1, x)),
    mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  // 빛나는 선. f가 길을 만듦
  const pen = (w, c, a, f) => {
    if (a <= 0.01) return;
    g.lineCap = g.lineJoin = 'round';
    for (const [x, q, h] of [
      [w * 3.4, 0.24, c],
      [w * 1.6, 0.65, c],
      [w * 0.6, 1, '#ffffff'],
    ]) {
      g.lineWidth = x;
      g.globalAlpha = Math.min(1, a) * q;
      g.strokeStyle = h;
      g.beginPath();
      f();
      g.stroke();
    }
  };
  // 꺾은선을 k만큼만 그림
  const trace = (p, k) => {
    const n = (p.length - 1) * cl(k);
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) {
      if (i <= n) g.lineTo(p[i][0], p[i][1]);
      else {
        const q = mix(p[i - 1], p[i], n - i + 1);
        if (n > i - 1) g.lineTo(q[0], q[1]);
        break;
      }
    }
  };
  const ring = (x, y, r, sq = 1) => {
    g.moveTo(x + r, y);
    g.ellipse(x, y, r, r * sq, 0, 0, 7);
  };
  const bolt = (x0, y0, x1, y1, z) => {
    g.moveTo(x0, y0);
    for (let i = 1; i < 7; i++) {
      const q = i / 7;
      g.lineTo(x0 + (x1 - x0) * q + (R() - 0.5) * z, y0 + (y1 - y0) * q + (R() - 0.5) * 6);
    }
    g.lineTo(x1, y1);
  };
  const later = (t, f) => M.add(1, 0.01, () => 0, t, f);
  const flame = (x, y, z, t, life, c, d) =>
    M.add(
      1,
      life,
      (k) => {
        for (let i = 0; i < 16; i++) {
          const p = (k * 1.7 + i * 0.381) % 1,
            w = Math.sin(i * 2.4 + k * 11) * z * 0.42 * (1 - p),
            a = (1 - k) * (1 - p);
          M.glow(x + w, y - p * z * 2.1, z * (0.62 - 0.42 * p), p < 0.35 ? d : c, a * 1.1);
        }
      },
      t,
    );
  const crystal = (x, y, h, t, life, c) =>
    M.add(
      1,
      life,
      (k, s) => {
        const q = ease(cl(s / 0.12)),
          a = cl((life - s) / 0.2),
          w = h * 0.2 + 3,
          H = h * q;
        for (const [o, l, z, b] of [
          [-w * 1.1, -0.28, 0.62, 0.7],
          [w * 1.1, 0.3, 0.55, 0.7],
          [0, 0.05, 1, 1],
        ]) {
          const tx = x + o + l * H * z,
            ty = y - H * z,
            m = y - H * z * 0.72;
          g.globalAlpha = a * 0.5 * b;
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x + o - w * z, y);
          g.lineTo(x + o - w * z + l * H * z * 0.7, m);
          g.lineTo(tx, ty);
          g.lineTo(x + o + w * z + l * H * z * 0.7, m);
          g.lineTo(x + o + w * z, y);
          g.fill();
          g.globalAlpha = a * b;
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(x + o, y);
          g.lineTo(x + o - w * z + l * H * z * 0.7, m);
          g.lineTo(tx, ty);
          g.lineTo(x + o + w * 0.15 * z + l * H * z * 0.7, m);
          g.fill();
          g.lineWidth = 1;
          g.strokeStyle = '#f2ffff';
          g.stroke();
        }
      },
      t,
    );

  M.SPELL = {
    // 루트 기호가 벼락을 그으며 내리침
    제곱근: {
      k: 0,
      t: 0.66,
      c: '#ffc928',
      d: '#fff2a0',
      run({ b, f, c }) {
        const [x, y] = b,
          p = [
            [x - 64, y - 8],
            [x - 50, y - 18],
            [x - 32, y + 30],
            [x - 12, y - 70],
            [x + 62, y - 70],
            [x + 62, y - 58],
          ];
        M.add(1, 1.1, (k, t) => pen(5, c, cl((1.1 - t) / 0.35), () => trace(p, t / 0.42)));
        M.add(
          1,
          0.5,
          (k) =>
            pen(2.6, c, 1 - k * k, () => {
              bolt(x - 6, y - 70, x, f, 30);
              bolt(x + 26, y - 70, x + 8, f, 34);
              if (k < 0.5) bolt(x + 52, y - 70, x - 8, y, 40);
            }),
          0.6,
        );
      },
    },
    // 커다란 괄호 두 개가 양쪽에서 짓누르고, 네 조각으로 나눔
    인수분해: {
      k: 1,
      t: 0.66,
      c: '#ff9a3c',
      d: '#ffe0a8',
      run({ b, c, d }) {
        const [x, y] = b;
        M.add(1, 1.05, (k, t) => {
          const q = cl((t - 0.3) / 0.34),
            r = t < 0.66 ? 74 - 48 * q ** 3 : 26 + 12 * Math.sin(cl((t - 0.66) / 0.2) * 3.14),
            a = cl(t / 0.15) * cl((1.05 - t) / 0.25);
          for (const s of [-1, 1])
            pen(6, c, a, () => {
              g.moveTo(x + s * r, y - 50);
              g.quadraticCurveTo(x + s * (r + 30), y, x + s * r, y + 42);
            });
        });
        M.add(
          1,
          0.55,
          (k) => {
            for (const [s, v] of [
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ])
              M.tile(x + s * (11 + 46 * ease(k)), y + v * (11 + 26 * ease(k)), 10, 1 - k, d, s * v * k * 1.5);
          },
          0.66,
        );
      },
    },
    // 포물선을 그리며 튀는 빛 공. 땅에 닿는 두 점이 두 근
    이차방정식: {
      k: 2,
      t: 0.9,
      c: '#62d96b',
      d: '#e9ffb8',
      run({ a, b, f, c, d }) {
        const p = [
            [a[0], a[1]],
            [b[0] - 34, f],
            [b[0] + 8, f - 14],
          ],
          at = (t) => {
            const i = t < 0.5 ? 0 : 1,
              q = i ? cl((t - 0.5) / 0.4) : t / 0.5,
              [x, y] = mix(p[i], p[i + 1], q);
            return [x, y - (i ? 62 : 78) * 4 * q * (1 - q)];
          };
        M.add(1, 1.15, (k, t) => {
          for (let i = 0; i < 44; i++) {
            const s = i * 0.021;
            if (s < t) M.glow(...at(s), 4.5, c, 0.9 * cl((1.15 - t) / 0.25));
          }
          if (t < 0.9) {
            const [x, y] = at(t);
            M.glow(x, y, 26, c, 1);
            M.glow(x, y, 12, d, 1);
          }
        });
        later(0.5, () => (M.ring(p[1][0], f, 34, c, 0.45), M.spark(p[1][0], f - 4, 8, [c, d], 90)));
      },
    },
    // 똑같은 간격으로 네 번 베어 나눔. 나머지 한 조각이 튀어 나옴
    나머지정리: {
      k: 0,
      t: 0.68,
      c: '#8fb4ff',
      d: '#ffffff',
      run({ b, f, c }) {
        const [x, y] = b;
        for (let i = 0; i < 4; i++)
          M.add(
            1,
            0.42,
            (k) => {
              const q = ease(cl(k * 3.2)),
                X = x - 30 + i * 20,
                y0 = y - 120,
                y1 = f + 6;
              for (const [w, h, a] of [
                [9, c, 0.45],
                [3.4, '#ffffff', 1],
              ]) {
                g.globalAlpha = a * (1 - k);
                g.fillStyle = h;
                g.beginPath();
                g.moveTo(X + 20, y0);
                g.quadraticCurveTo(X + w, (y0 + y1) / 2, X - 6 + 26 * (1 - q), y0 + (y1 - y0) * q);
                g.quadraticCurveTo(X - w * 0.2, (y0 + y1) / 2, X + 20, y0);
                g.fill();
              }
            },
            0.16 + i * 0.13,
          );
        M.add(
          1,
          0.8,
          (k) => {
            const X = x + 34 + k * 30,
              Y = f - Math.abs(Math.sin(k * 7)) * 40 * (1 - k);
            M.glow(X, Y, 14, c, 1 - k);
            M.twinkle(X, Y, 8, '#ffffff', 1 - k);
          },
          0.66,
        );
      },
    },
    // 복소평면의 두 축 위에서 빛이 90도씩 네 번 돌아 가둠 (i를 네 번 곱하기)
    복소수: {
      k: 1,
      t: 0.9,
      c: '#a56bff',
      d: '#e7d0ff',
      run({ b, c, d }) {
        const [x, y] = b,
          r = 50;
        M.add(1, 1.15, (k, t) => {
          const a = cl((1.15 - t) / 0.25),
            q = ease(cl(t / 0.16));
          pen(1.6, d, a * 0.8, () => {
            g.moveTo(x - 72 * q, y);
            g.lineTo(x + 72 * q, y);
            g.moveTo(x, y - 66 * q);
            g.lineTo(x, y + 52 * q);
          });
          const n = cl((t - 0.16) / 0.58) * 4,
            i = Math.floor(n),
            w = Math.min(4, i + ease(cl((n - i) * 1.5))) * -1.5708,
            z = t > 0.76 ? 1 - ease(cl((t - 0.76) / 0.14)) : 1;
          pen(4, c, a, () => g.arc(x, y, r * z + 0.1, 0, w, true));
          for (let j = 0; j <= Math.min(4, n); j++)
            M.twinkle(x + Math.cos(-j * 1.5708) * r * z, y + Math.sin(-j * 1.5708) * r * z, 11, '#ffffff', a);
          M.glow(x + Math.cos(w) * r * z, y + Math.sin(w) * r * z, 20, c, a);
          if (n > 0.5 && z === 1) M.sym('i', x + Math.cos(w) * 70, y + Math.sin(w) * 66, 20, c, a);
        });
      },
    },
    // 두 근이 사슬로 이어진 채 서로 감돌며 날아감
    '근과 계수': {
      k: 2,
      t: 0.78,
      c: '#ff6fa5',
      d: '#ffe0b8',
      run({ a, b, c, d }) {
        M.add(1, 1, (k, t) => {
          const q = cl(t / 0.5) ** 1.5,
            [x, y] = mix(a, b, q),
            w = t * 15,
            r = t < 0.55 ? 10 + 16 * cl(t * 3) : 26 + 16 * Math.sin(cl((t - 0.5) / 0.28) * 3.14),
            A = cl((1 - t) / 0.2),
            p = [x + Math.cos(w) * r * 0.7, y + Math.sin(w) * r],
            z = [x - Math.cos(w) * r * 0.7, y - Math.sin(w) * r];
          for (let i = 1; i < 7; i++) {
            const m = mix(p, z, i / 7);
            pen(1.2, d, A, () => ring(m[0], m[1], 3.4));
          }
          M.glow(...p, 21, c, A);
          M.glow(...z, 21, d, A);
          M.sym('α', p[0], p[1], 15, c, A);
          M.sym('β', z[0], z[1], 15, d, A);
        });
      },
    },
    // 공중의 점들을 직선으로 이어 가며 마지막에 꿰뚫음
    '도형의 방정식': {
      k: 0,
      t: 0.72,
      c: '#2fc8ff',
      d: '#d8f8ff',
      run({ a, b, c }) {
        const w = b[0] - a[0],
          p = [
            a,
            [a[0] + w * 0.22, a[1] - 74],
            [a[0] + w * 0.5, a[1] + 26],
            [a[0] + w * 0.74, a[1] - 80],
            [b[0] + 42, b[1] - 44],
            [b[0] - 32, b[1] + 16],
            [b[0] + 46, b[1] + 8],
          ];
        M.add(1, 1.05, (k, t) => {
          const A = cl((1.05 - t) / 0.3),
            n = (t / 0.72) * 6;
          p.forEach((q, i) => {
            M.glow(...q, 13, c, A * cl(t * 9 - i * 0.4));
            M.twinkle(...q, i <= n ? 13 : 7, '#ffffff', A * cl(t * 9 - i * 0.4));
          });
          pen(2.8, c, A, () => trace(p, t / 0.72));
        });
      },
    },
    // 벤 다이어그램: 두 원이 겹치는 곳(교집합)에 가둠
    '집합과 명제': {
      k: 1,
      t: 0.66,
      c: '#ff78c8',
      d: '#7fc8ff',
      run({ b, c, d }) {
        const [x, y] = b,
          r = 46;
        M.add(1, 1.15, (k, t) => {
          const A = cl(t / 0.14) * cl((1.15 - t) / 0.3),
            o = 92 - 68 * ease(cl((t - 0.18) / 0.46));
          for (const [s, h] of [
            [-1, c],
            [1, d],
          ]) {
            g.globalAlpha = A * 0.3;
            g.fillStyle = h;
            g.beginPath();
            g.arc(x + s * o, y, r, 0, 7);
            g.fill();
            pen(3.4, h, A, () => ring(x + s * o, y, r));
            M.sym(s < 0 ? 'A' : 'B', x + s * (o + 24), y - 20, 17, h, A);
          }
          if (t > 0.62) {
            g.save();
            g.beginPath();
            g.arc(x - o, y, r, 0, 7);
            g.clip();
            g.globalAlpha = A * (0.55 + 0.35 * Math.sin(t * 30));
            g.fillStyle = '#ffffff';
            g.beginPath();
            g.arc(x + o, y, r, 0, 7);
            g.fill();
            g.restore();
          }
        });
      },
    },
    // 앞의 문으로 넣은 빛이 상대 머리 위의 문에서 쏟아짐
    함수: {
      k: 2,
      t: 0.8,
      c: '#8d7bff',
      d: '#9dffe0',
      run({ a, b, f, hx, hy, c, d, kind }) {
        const A = [hx + 52, hy - 46],
          B = [b[0], b[1] - 92];
        M.add(1, 1.35, (k, t) => {
          const q = ease(cl(t / 0.2)) * cl((1.35 - t) / 0.25);
          M.glow(...A, 34, c, q * 0.7);
          M.seal(kind, A[0], A[1], 31 * q, q, 1, 0.42);
          M.glow(...B, 44, d, q * 0.6);
          M.seal(kind, B[0], B[1], 46 * q, q, 0.34);
        });
        for (let i = 0; i < 8; i++) {
          M.add(
            1,
            0.2,
            (k) => M.glow(...mix([a[0] - 16, a[1] - 18 + i * 5], A, k), 10, i % 2 ? c : d, 1),
            0.1 + i * 0.05,
          );
          M.add(
            1,
            0.24,
            (k) => {
              const x = B[0] - 30 + ((i * 37) % 60),
                y = B[1] + (f - B[1]) * k * k;
              pen(2.6, i % 2 ? c : d, 1, () => {
                g.moveTo(x, Math.max(B[1], y - 40));
                g.lineTo(x, y);
              });
            },
            0.46 + i * 0.07,
          );
          later(0.7 + i * 0.07, () => M.ring(B[0] - 30 + ((i * 37) % 60), f, 15, d, 0.3));
        }
      },
    },
    // 2배씩 커지는 불길이 땅을 타고 번져 감
    로그: {
      k: 0,
      t: 0.74,
      c: '#ff5a1f',
      d: '#ffd057',
      run({ b, f, hx, hy, c, d }) {
        const at = (k) => mix([hx + 26, hy], [b[0], f], k);
        [
          [0, 5, 0.06],
          [0.3, 10, 0.26],
          [0.62, 20, 0.48],
          [1, 42, 0.7],
        ].forEach(([k, z, t], i) => {
          const [x, y] = at(k);
          flame(x, y + 3, z, t, 0.55 + i * 0.1, c, d);
          later(
            t,
            () => (
              M.ring(x, y, z * 1.5, c, 0.4),
              M.spark(x, y - z * 0.5, 3 + i * 4, [c, d], 50 + z * 3, { up: 60 })
            ),
          );
          M.add(1, 0.5, (q) => M.sym(String(2 ** i), x, y - z * 1.9 - 16 - q * 10, 13 + i * 3, c, 1 - q), t);
        });
      },
    },
    // 사인 곡선을 그리는 물결이 밀려가 나선으로 감아올림
    삼각함수: {
      k: 1,
      t: 0.7,
      c: '#1f9dff',
      d: '#a8f0ff',
      run({ a, b, f, hy, c, d }) {
        const y0 = hy - 26,
          X0 = a[0] - 4,
          L = b[0] - X0;
        M.add(1, 1, (k, t) => {
          const head = cl(t / 0.62),
            tail = cl((t - 0.58) / 0.4),
            A = cl((1 - t) / 0.2);
          for (const [ph, h, w, m] of [
            [0, c, 5.5, 25],
            [1.5708, d, 1.6, 25],
          ])
            pen(w, h, A, () => {
              for (let i = 0; i <= 40; i++) {
                const q = tail + ((head - tail) * i) / 40;
                g.lineTo(
                  X0 + L * q,
                  y0 + (b[1] + 8 - y0) * q - Math.sin(q * 11 - t * 7 + ph) * m * Math.min(1, q * 5),
                );
              }
            });
          if (head < 1 && !M.calm && R() < 0.35)
            M.spark(X0 + L * head, y0 - 30, 1, [d], 50, { g: 260, up: 50, r: 2.4, l: 0.35 });
        });
        M.add(
          1,
          0.75,
          (k) => {
            const n = ease(cl(k * 1.8)),
              A = 1 - k * k;
            for (const o of [0, 3.14])
              pen(4, o ? d : c, A, () => {
                for (let i = 0; i <= 46 * n; i++) {
                  const q = i / 46;
                  g.lineTo(
                    b[0] + Math.cos(q * 15 + o + k * 6) * (38 - 12 * q),
                    f - q * 96 + Math.sin(q * 15 + o + k * 6) * 10,
                  );
                }
              });
          },
          0.55,
        );
      },
    },
    // 일정하게 커지는 수정이 차례로 솟아 상대 발밑에 이름
    수열: {
      k: 2,
      t: 0.72,
      c: '#48d8e8',
      d: '#e8ffff',
      run({ b, f, hx, hy, c, d }) {
        for (let i = 0; i < 6; i++) {
          const [x, y] = mix([hx + 30, hy + 2], [b[0], f + 4], i / 5),
            t = 0.1 + i * 0.12;
          crystal(x, y, 16 + i * 11, t, 1.1 - t * 0.5, c);
          later(t, () => M.spark(x, y - 6, 4, [c, d], 70));
        }
      },
    },
    // 남은 거리의 절반씩 다가가다가, 한없이 가까워진 끝에 꿰뚫음
    극한: {
      k: 0,
      t: 0.94,
      c: '#ff3f5e',
      d: '#ffc2b0',
      run({ a, b, c, d }) {
        const e = [b[0] - 20, b[1]],
          at = (n) => mix(a, e, 1 - 0.5 ** n),
          r = Math.atan2(e[1] - a[1], e[0] - a[0]);
        const arrow = (x, y, s, A) => {
          g.save();
          g.translate(x, y);
          g.rotate(r);
          M.glow(0, 0, 20 * s, c, A * 0.8);
          for (const [w, h, q] of [
            [1.5, c, 0.6],
            [0.8, '#ffffff', 1],
          ]) {
            g.globalAlpha = A * q;
            g.fillStyle = h;
            g.beginPath();
            g.moveTo(16 * s, 0);
            g.lineTo(-7 * s, -9 * w * s);
            g.lineTo(-1 * s, 0);
            g.lineTo(-7 * s, 9 * w * s);
            g.fill();
          }
          g.restore();
        };
        M.add(1, 0.94, (k, t) => {
          const n = Math.min(5, t / 0.155),
            i = Math.floor(n),
            [x, y] = at(i + ease(cl((n - i) * 2.4)));
          // 다가가는 값(점선)과 지나온 자리
          g.setLineDash([5, 5]);
          pen(1.6, d, cl(t * 5), () => {
            g.moveTo(e[0] + 8, e[1] - 62);
            g.lineTo(e[0] + 8, e[1] + 40);
          });
          g.setLineDash([]);
          for (let j = 0; j <= i; j++) {
            const q = at(j);
            arrow(...q, 1, 0.42);
            if (j < 4 && j) M.sym(['', '½', '¼', '⅛'][j], q[0], q[1] - 28 - j * 17, 17, c, 1);
          }
          arrow(x, y, 1.25, 1);
          if (n >= 4) M.glow(...e, 16 + 30 * cl((t - 0.7) / 0.24), d, 0.9);
        });
        M.add(
          1,
          0.5,
          (k) => {
            const l = ease(cl(k * 4)) * 150;
            pen(7 * (1 - k), c, 1 - k, () => {
              g.moveTo(a[0], a[1]);
              g.lineTo(e[0] + Math.cos(r) * l, e[1] + Math.sin(r) * l);
            });
          },
          0.92,
        );
      },
    },
    // 곡선 위를 접선이 미끄러지다가, 기울기가 0이 되는 순간 가름
    미분: {
      k: 1,
      t: 0.84,
      c: '#16d6b4',
      d: '#d4fff2',
      run({ b, c, d }) {
        const [x, y] = b,
          F = (s) => y - 46 + (s * s) / 46,
          p = Array.from({ length: 25 }, (_, i) => [x - 66 + i * 5.5, F(-66 + i * 5.5)]);
        M.add(1, 1.15, (k, t) => {
          const A = cl((1.15 - t) / 0.28),
            s = -62 + 62 * ease(cl((t - 0.2) / 0.6)),
            m = (2 * s) / 46,
            z = 1 / Math.hypot(1, m),
            L = t > 0.8 ? 62 + 90 * ease(cl((t - 0.8) / 0.15)) : 62;
          pen(3, c, A, () => trace(p, t / 0.26));
          if (t > 0.18) {
            const Y = t > 0.8 ? F(s) + 46 * ease(cl((t - 0.8) / 0.08)) : F(s);
            pen(t > 0.8 ? 5 : 2.4, d, A, () => {
              g.moveTo(x + s - L * z, Y - m * L * z);
              g.lineTo(x + s + L * z, Y + m * L * z);
            });
            M.glow(x + s, Y, 22, d, A);
            M.twinkle(x + s, Y, 15, '#ffffff', A);
            if (t < 0.8 && !M.calm) M.spark(x + s, Y, 1, [c, d], 80);
          }
        });
      },
    },
    // 곡선 아래를 막대로 채우고, 막대를 잘게 나눈 뒤 넓이 전체가 밀려감
    적분: {
      k: 2,
      t: 0.98,
      c: '#4fdc6a',
      d: '#fff0a0',
      run({ b, f, hx, hy, c, d }) {
        const p0 = [hx + 28, hy + 2],
          p1 = [b[0] + 24, f + 2],
          F = (q) => 24 + 62 * Math.sin(q * 2.5) ** 2 + 18 * q;
        M.add(1, 1.25, (k, t) => {
          const A = cl((1.25 - t) / 0.22),
            fine = t > 0.56,
            n = fine ? 22 : 7,
            w = (p1[0] - p0[0]) / n,
            push = cl((t - 0.8) / 0.18) ** 2;
          for (let i = 0; i < n; i++) {
            const q = (i + 0.5) / n,
              [x, y] = mix(p0, p1, q),
              up = ease(cl(((fine ? t - 0.5 : t) - q * 0.34) / 0.14)) * (1 - push * (1 - q) * 0.9),
              h = F(q) * (fine ? 1 : up) * (push ? 1 - push * (1 - q) * 0.85 + push * q * 0.35 : 1);
            if (h < 1) continue;
            g.globalAlpha = A * (0.34 + 0.4 * push * q);
            g.fillStyle = i % 2 && !fine ? d : c;
            g.fillRect(x - w / 2, y - h, w, h);
            g.globalAlpha = A * 0.9;
            g.lineWidth = fine ? 0.8 : 1.6;
            g.strokeStyle = '#f4ffe4';
            g.strokeRect(x - w / 2, y - h, w, h);
          }
          pen(3, d, A * (1 - push), () => {
            for (let i = 0; i <= 30 * cl(t / 0.45); i++) {
              const [x, y] = mix(p0, p1, i / 30);
              g.lineTo(x, y - F(i / 30));
            }
          });
          if (t < 0.98) M.sym('∫', p0[0] - 10, p0[1] - 62 - 8 * Math.sin(t * 6), 46, c, A * cl(t * 5));
        });
      },
    },
  };
  // 단원마다 번호를 붙여 마법진과 터지는 빛도 그 색을 씀
  Object.values(M.SPELL).forEach((s, i) => {
    s.kind = 4 + i;
    M.C[4 + i] = s.c;
    M.D[4 + i] = s.d;
    M.K[4 + i] = s.k;
  });

  // 매쓰로드의 등식의 저울: 커다란 저울이 나타나 접시가 내리누름. 0.86초에 맞음
  M.scales = (x, y, f) => {
    const c = M.C[3],
      ox = x - 62,
      oy = y - 96;
    M.add(1, 1.7, (k, t) => {
      const A = ease(cl(t / 0.25)) * cl((1.7 - t) / 0.35),
        fall = cl((t - 0.62) / 0.24) ** 3,
        w =
          -0.34 +
          0.34 * ease(cl(t / 0.5)) +
          0.5 * fall -
          0.07 * Math.sin(cl((t - 0.86) / 0.4) * 9) * (1 - cl((t - 0.86) / 0.4)),
        arm = (s) => [ox + Math.cos(w) * 62 * s, oy + Math.sin(w) * 62 * s];
      M.glow(ox, oy, 70, c, A * 0.35);
      pen(4, c, A, () => {
        g.moveTo(ox, oy - 14);
        g.lineTo(ox, f + 4);
        g.moveTo(ox - 20, f + 6);
        g.lineTo(ox + 20, f + 6);
        g.moveTo(...arm(-1));
        g.lineTo(...arm(1));
      });
      M.twinkle(ox, oy - 18, 15, '#ffffff', A);
      for (const s of [-1, 1]) {
        const [u, v] = arm(s),
          z = v + 42 + (s > 0 ? 30 * fall : 0);
        pen(1.4, c, A, () => {
          g.moveTo(u - 25, z);
          g.lineTo(u, v);
          g.lineTo(u + 25, z);
        });
        g.globalAlpha = A * 0.7;
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(u, z, 27, 9, 0, 0, 3.1416);
        g.fill();
        pen(2.4, c, A, () => ring(u, z, 27, 0.2));
        M.sym(s < 0 ? '=' : '1', u, z - 15, 24, c, A);
      }
    });
  };
}
