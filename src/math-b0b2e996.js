/* ---------- 수식 표시와 문제 만들기 ---------- */
const $ = (i) => document.getElementById(i);
function M(t) {
  // 작은 수식 표기: \frac{}{} \sqrt{} ^{} _{} \log
  let o = '',
    i = 0;
  const grp = () => {
    if (t[i] !== '{') return t[i++];
    let d = 0,
      s = ++i;
    for (; ; i++) {
      if (t[i] === '{') d++;
      if (t[i] === '}' && d-- === 0) break;
    }
    return t.slice(s, i++);
  };
  while (i < t.length) {
    const c = t[i];
    if (c === '\\') {
      const w = /^[a-z]+/.exec(t.slice(++i))[0];
      i += w.length;
      if (w === 'frac') {
        const a = grp(),
          b = grp();
        o += `<span class="fr"><span>${M(a)}</span><span>${M(b)}</span></span>`;
      } else if (w === 'int') o += '<span class="int">∫</span>';
      else if (w === 'lim') o += '<span class="lim">lim</span>';
      else if (w === 'sqrt') o += `<span class="rt">√<span>${M(grp())}</span></span>`;
      else if (w === 'bar') o += `<span style="border-top:1.5px solid">${M(grp())}</span>`;
      else o += w;
    } else if (c === '^' || c === '_') {
      i++;
      const k = c === '^' ? 'sup' : 'sub';
      o += `<${k}>${M(grp())}</${k}>`;
    } else {
      i++;
      o += /[a-zA-Zαβθ]/.test(c)
        ? `<i>${c}</i>`
        : c === '-'
          ? i > 1 && !'(=+-*{→| '.includes(t[i - 2])
            ? ' − '
            : '−'
          : c === '*'
            ? '×'
            : '=<+'.includes(c)
              ? ` ${c === '<' ? '&lt;' : c} `
              : c;
    }
  }
  return o;
}
const T = (s) => s.replace(/\$([^$]+)\$/g, (_, m) => `<span class="m">${M(m)}</span>`);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick = (a) => a[R(0, a.length - 1)];
const nz = (a, b) => {
  let v;
  do v = R(a, b);
  while (!v);
  return v;
};
const shuf = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = R(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const poly = (cs, v = 'x') => {
  const n = cs.length - 1;
  let s = '';
  cs.forEach((c, i) => {
    if (!c) return;
    const p = n - i,
      a = Math.abs(c);
    s += (c < 0 ? '-' : s ? '+' : '') + (a === 1 && p ? '' : a) + (p ? v + (p > 1 ? '^' + p : '') : '');
  });
  return s || '0';
};
const fac = (p) => `(x${p < 0 ? '-' : '+'}${Math.abs(p)})`,
  par = (n) => (n < 0 ? `(${n})` : n);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (a, b) => {
  if (b < 0) {
    a = -a;
    b = -b;
  }
  const g = gcd(a, b);
  a /= g;
  b /= g;
  return b === 1 ? `${a}` : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`;
};
const cx = (a, b) =>
  b === 0
    ? `${a}`
    : (a ? a : '') + (b < 0 ? '-' : a ? '+' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
const near = (a) => [a + 1, a - 1, -a, a + 2, a - 2, a * 2, a + 3, a - 3, a + 5];
const Q = (q, a, w, ex) => {
  const s = new Set([String(a)]);
  for (const x of w) {
    if (s.size > 3) break;
    s.add(String(x));
  }
  return { q, a: String(a), o: shuf([...s]), ex };
};
const nice = [2, 3, 5, 6, 7];
const kx = (r) => (r === 1 ? 'k' : r === -1 ? '-k' : r + 'k'),
  sg = (c) => (c < 0 ? '-' : '+') + Math.abs(c);
const J = (n, a, b) => n + ('013678'.includes(String(n).slice(-1)) ? a : b);
const TOPICS = {
  m3: [
    {
      n: '제곱근',
      mean: '근(根)은 <b>뿌리</b>라는 뜻이에요. 제곱해서 $a$가 되었다면, 그 $a$를 만들어 낸 뿌리가 바로 $a$의 제곱근이에요.',
      ex: '$3^2=9$, $(-3)^2=9$ 이니까 9의 제곱근은 3과 $-3$, 이렇게 두 개예요. 기호 $\\sqrt{9}$는 그중 양수인 3만 가리켜요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const n = R(2, 6),
            m = pick(nice);
          return Q(
            `다음을 간단히 하면?<br>$\\sqrt{${n * n * m}}$`,
            `${n}\\sqrt{${m}}`,
            [
              `${m}\\sqrt{${n}}`,
              `${n * n}\\sqrt{${m}}`,
              `${n + 1}\\sqrt{${m}}`,
              `${n + 2}\\sqrt{${m}}`,
              `${n + 3}\\sqrt{${m}}`,
            ],
            `$${n * n * m}=${n}^2*${m}$ 이므로 제곱인 ${J(n, '이', '가')} 밖으로 나와 $${n}\\sqrt{${m}}$`,
          );
        }
        if (k === 1) {
          const m = pick(nice),
            a = R(2, 5),
            b = R(1, 4);
          return Q(
            `$\\sqrt{${a * a * m}}+${b === 1 ? '' : b}\\sqrt{${m}}$ 의 값은?`,
            `${a + b}\\sqrt{${m}}`,
            [
              `${a * a + b}\\sqrt{${m}}`,
              `${a + b + 1}\\sqrt{${m}}`,
              `${a * b + a + b}\\sqrt{${m}}`,
              `${a + b + 2}\\sqrt{${m}}`,
              `${a + b + 3}\\sqrt{${m}}`,
            ],
            `$\\sqrt{${a * a * m}}=${a}\\sqrt{${m}}$ 이므로 $\\sqrt{${m}}$끼리 모으면 $${a}+${b}=${a + b}$개`,
          );
        }
        const b = pick([2, 3]),
          a = pick([5, 6, 7, 10, 11]);
        return Q(
          `$(\\sqrt{${a}}+\\sqrt{${b}})(\\sqrt{${a}}-\\sqrt{${b}})$ 의 값은?`,
          a - b,
          [a + b, a * a - b * b, a - b + 1, a - b + 2, a - b - 1],
          `합과 차의 곱이므로 $(\\sqrt{${a}})^2-(\\sqrt{${b}})^2=${a}-${b}=${a - b}$`,
        );
      },
    },
    {
      n: '인수분해',
      mean: '인수(因數)는 <b>곱해서 그 식을 만드는 재료</b>, 분해는 <b>쪼개기</b>예요. 그러니까 인수분해는 덧셈으로 된 식을 곱셈 재료로 쪼개는 일이에요.',
      ex: '$x^2+5x+6$ 은 더해서 5, 곱해서 6이 되는 2와 3을 찾으면 $(x+2)(x+3)$ 으로 쪼개져요.',
      g() {
        if (R(0, 3) === 0) {
          let a, b;
          do {
            a = R(2, 9);
            b = pick([1, 2, 3]);
          } while (gcd(a, b) > 1);
          const A = b === 1 ? 'x' : b + 'x';
          return Q(
            `다음 식을 인수분해하면?<br>$${poly([b * b, 0, -a * a])}$`,
            `(${A}+${a})(${A}-${a})`,
            [`(${A}-${a})^2`, `(${A}+${a})^2`, `(${A}+${a * a})(${A}-1)`],
            `제곱의 차이므로 합과 차의 곱 $(${A}+${a})(${A}-${a})$`,
          );
        }
        let p, q;
        do {
          p = nz(-7, 7);
          q = nz(-7, 7);
        } while (Math.abs(p) === Math.abs(q));
        return Q(
          `다음 식을 인수분해하면?<br>$${poly([1, p + q, p * q])}$`,
          fac(p) + fac(q),
          [fac(-p) + fac(-q), fac(p) + fac(-q), fac(-p) + fac(q)],
          `더해서 $${p + q}$, 곱해서 $${p * q}$인 두 수는 $${p}$, $${q}$ 이므로 $${fac(p) + fac(q)}$`,
        );
      },
    },
    {
      n: '이차방정식',
      mean: '방정식은 <b>문자에 무엇을 넣느냐에 따라 참도 되고 거짓도 되는 등식</b>이에요. 참으로 만드는 값을 근이라 하고, 이차방정식은 가장 높은 차수가 2라는 뜻이에요.',
      ex: '$(x-2)(x-3)=0$ 은 곱이 0이니 둘 중 하나가 0이어야 해요. 그래서 $x=2$ 또는 $x=3$이에요.',
      g() {
        if (R(0, 2) === 0) {
          const p = nz(-7, 7);
          return Q(
            `$${poly([1, 2 * p, 0])}+k=0$ 이 중근을 가질 때, $k$의 값은?`,
            p * p,
            [-p * p, 4 * p * p, Math.abs(2 * p), p * p + 1, p * p + 2, p * p + 3],
            `완전제곱식이 되어야 하므로 $k=(\\frac{${2 * p}}{2})^2=${p * p}$`,
          );
        }
        let p, q;
        do {
          p = nz(-6, 7);
          q = nz(-6, 7);
        } while (Math.abs(p) === Math.abs(q));
        const f = (a, b) => `x=${Math.min(a, b)}$ 또는 $x=${Math.max(a, b)}`;
        return Q(
          `$${poly([1, -p - q, p * q])}=0$ 의 해는?`,
          f(p, q),
          [f(-p, -q), f(p, -q), f(-p, q)],
          `$${fac(-p) + fac(-q)}=0$ 이므로 $${f(p, q)}$`,
        );
      },
    },
  ],
  h1: [
    {
      n: '나머지정리',
      mean: '나머지는 <b>나누고 남은 것</b>이에요. $P(x)=(x-a)Q(x)+R$ 에 $x=a$를 넣으면 앞부분이 0이 되어 사라지고 <b>남은 것 $R$만</b> 드러나요.',
      ex: '그래서 $P(x)$를 $x-2$로 나눈 나머지는 직접 나누지 않아도 $P(2)$예요.',
      g() {
        if (R(0, 1)) {
          const a = nz(-3, 3),
            b = nz(-4, 4),
            c = nz(-5, 5),
            r = pick([1, 2, -1, -2]),
            P = (x) => x ** 3 + a * x * x + b * x + c,
            v = P(r);
          return Q(
            `$P(x)=${poly([1, a, b, c])}$ 를 $${poly([1, -r])}$ 로 나눈 나머지는?`,
            v,
            [P(-r), c, ...near(v)],
            `나머지는 $x=${r}$일 때의 값이므로 $P(${r})=${v}$`,
          );
        }
        const r = nz(-4, 4),
          m = nz(-5, 5),
          c = r * m,
          k = -r - m;
        return Q(
          `$x^2+kx${c < 0 ? '-' : '+'}${Math.abs(c)}$ 이 $${poly([1, -r])}$ 로 나누어떨어질 때, 상수 $k$의 값은?`,
          k,
          [-k, r - m, m - r, ...near(k)],
          `나누어떨어지면 나머지가 0이에요. $x=${r}$일 때 $${r * r}${r > 0 ? '+' : ''}${kx(r)}${sg(c)}=0$ 이므로 $k=${k}$`,
        );
      },
    },
    {
      n: '복소수',
      mean: '복소(複素)는 <b>요소가 겹쳐 있다</b>는 뜻이에요. 실수부분과 허수부분, 두 요소가 함께 만든 수 $a+bi$를 말해요.',
      ex: '허수단위 $i$는 제곱해서 $-1$이 되는 수예요. $i^2=-1$ 만 기억하고 나머지는 문자처럼 계산하면 돼요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const n = R(5, 60),
            v = ['1', 'i', '-1', '-i'];
          return Q(
            `$i^{${n}}$ 의 값은?`,
            v[n % 4],
            v,
            `$i^4=1$ 이라 4번마다 되풀이돼요. ${J(n, '을', '를')} 4로 나눈 나머지가 ${n % 4}이므로 $${v[n % 4]}$`,
          );
        }
        if (k === 1) {
          const a = nz(-5, 5),
            b = nz(-5, 5),
            v = a * a + b * b;
          return Q(
            `$z=${cx(a, b)}$ 일 때, $z\\bar{z}$ 의 값은?`,
            v,
            [a * a - b * b, (a + b) ** 2, v + 1, v + 2, v - 1, v + 3],
            `켤레복소수는 $${cx(a, -b)}$ 이고 $z\\bar{z}=${par(a)}^2+${par(b)}^2=${v}$`,
          );
        }
        const a = R(1, 4),
          b = nz(-3, 3),
          c = R(1, 4),
          d = nz(-3, 3),
          x = a * c - b * d,
          y = a * d + b * c;
        return Q(
          `$(${cx(a, b)})(${cx(c, d)})$ 를 계산하면?`,
          cx(x, y),
          [cx(a * c + b * d, y), cx(x, -y), cx(a * c, b * d), cx(x + 1, y), cx(x - 1, y), cx(x + 2, y)],
          `전개한 뒤 $i^2=-1$ 을 쓰면 실수부분 $${x}$, 허수부분 $${y}$`,
        );
      },
    },
    {
      n: '근과 계수',
      mean: '계수(係數)는 <b>문자에 매여 있는 수</b>, 곧 문자 앞에 곱해진 수예요. 근을 몰라도 계수만 보면 두 근의 합과 곱을 알 수 있어요.',
      ex: '$ax^2+bx+c=0$ 의 두 근을 $α$, $β$라 하면 $α+β=-\\frac{b}{a}$, $αβ=\\frac{c}{a}$ 예요.',
      g() {
        const k = R(0, 2),
          s = nz(-6, 6),
          p = nz(-6, 6),
          e = `$${poly([1, -s, p])}=0$ 의 두 근을 $α$, $β$라 할 때, `;
        if (k === 0) {
          const v = s * s - 2 * p;
          return Q(
            e + '$α^2+β^2$ 의 값은?',
            v,
            [s * s + 2 * p, s * s, s * s - p, ...near(v)],
            `$(α+β)^2-2αβ=${par(s)}^2-2*${par(p)}=${v}$`,
          );
        }
        if (k === 1)
          return Q(
            e + '$\\frac{1}{α}+\\frac{1}{β}$ 의 값은?',
            fr(s, p),
            [fr(-s, p), fr(p, s), fr(-p, s), fr(s + p, p), fr(s + 2 * p, p), fr(s + 3 * p, p)],
            `통분하면 $\\frac{α+β}{αβ}=${fr(s, p)}$`,
          );
        const v = 1 - s + p;
        return Q(
          e + '$(1-α)(1-β)$ 의 값은?',
          v,
          [1 + s + p, p - s, ...near(v)],
          `전개하면 $1-(α+β)+αβ=1-${par(s)}+${par(p)}=${v}$`,
        );
      },
    },
  ],
  c2: [
    {
      n: '도형의 방정식',
      mean: '도형의 방정식은 <b>그 도형 위의 점이라면 모두 지키는 약속</b>을 식으로 쓴 거예요. 약속을 지키는 점을 전부 모으면 도형이 돼요.',
      ex: '원은 중심에서 <b>거리가 같은</b> 점들의 모임이에요. 그래서 중심이 $(a, b)$, 반지름이 $r$인 원은 $(x-a)^2+(y-b)^2=r^2$ 이에요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const [p, q, h] = pick([
              [3, 4, 5],
              [4, 3, 5],
              [6, 8, 10],
              [5, 12, 13],
              [8, 6, 10],
            ]),
            a = R(-4, 4),
            b = R(-4, 4),
            s = pick([1, -1]);
          return Q(
            `두 점 $A(${a}, ${b})$, $B(${a + p}, ${b + s * q})$ 사이의 거리는?`,
            h,
            [p + q, h + 1, h - 1, q - p + h, h + 2, h * 2],
            `가로 차이가 ${p}, 세로 차이가 ${q}이므로 $\\sqrt{${p}^2+${q}^2}=${h}$`,
          );
        }
        if (k === 1) {
          const p = nz(-4, 4),
            q = nz(-4, 4),
            r = R(2, 6),
            c = p * p + q * q - r * r;
          return Q(
            `원 $x^2+y^2${sg(-2 * p)}x${sg(-2 * q)}y${c ? sg(c) : ''}=0$ 의 반지름의 길이는?`,
            r,
            [r * r, r + 1, r - 1, r + 2, r + 3],
            `완전제곱식으로 고치면 $(x${sg(-p)})^2+(y${sg(-q)})^2=${r * r}$ 이므로 반지름은 ${r}`,
          );
        }
        const x = R(-3, 4),
          y = R(-3, 4),
          d = R(1, 5),
          c = pick([1, -1]) * 5 * d - 3 * x - 4 * y;
        if (!c) return this.g();
        return Q(
          `점 $(${x}, ${y})$ 과 직선 $3x+4y${sg(c)}=0$ 사이의 거리는?`,
          d,
          [5 * d, d + 1, d + 2, d - 1 || d + 4, d + 3],
          `$\\frac{|3*${par(x)}+4*${par(y)}${sg(c)}|}{\\sqrt{3^2+4^2}}=\\frac{${5 * d}}{5}=${d}$`,
        );
      },
    },
    {
      n: '집합과 명제',
      mean: '명제(命題)는 <b>참인지 거짓인지 분명하게 가릴 수 있는 문장</b>이에요. 집합(集合)은 들어가는지 아닌지가 분명한 것들의 모임이고요.',
      ex: '“3은 큰 수다”는 사람마다 답이 달라서 명제가 아니에요. “3은 홀수다”는 참이라고 분명히 말할 수 있어서 명제예요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = R(9, 18),
            b = R(8, 16),
            c = R(2, 6);
          return Q(
            `$n(A)=${a}$, $n(B)=${b}$, $n(A∩B)=${c}$ 일 때, $n(A∪B)$의 값은?`,
            a + b - c,
            [a + b, a + b + c, a + b - 2 * c, a + b - c + 1, a + b - c - 1],
            `겹친 부분을 두 번 세었으므로 한 번 빼요. $${a}+${b}-${c}=${a + b - c}$`,
          );
        }
        if (k === 1) {
          const n = R(4, 6),
            m = R(1, 2),
            v = 2 ** (n - m);
          return Q(
            `원소가 ${n}개인 집합 $A$의 부분집합 중에서 특정한 원소 ${m}개를 반드시 포함하는 것의 개수는?`,
            v,
            [2 ** n, v - 1, v * 4, v / 2, 2 ** n - 1, n * m],
            `넣을지 말지 고를 수 있는 원소가 $${n}-${m}=${n - m}$개이므로 $2^${n - m}=${v}$`,
          );
        }
        const f = R(0, 1);
        return Q(
          f ? '명제 $p → ~q$ 의 대우는?' : '명제 $p → q$ 의 대우는?',
          f ? 'q → ~p' : '~q → ~p',
          f ? ['~q → p', '~p → q', 'p → q', '~q → ~p'] : ['q → p', '~p → ~q', 'p → ~q', '~q → p'],
          '대우는 앞뒤를 바꾸고 둘 다 부정한 명제예요. 원래 명제와 참, 거짓이 항상 같아요.',
        );
      },
    },
    {
      n: '함수',
      mean: '함수(函數)의 함은 <b>상자</b>예요. 하나를 넣으면 반드시 하나가 나와야 해요. 넣었는데 안 나오거나 둘이 나오면 함수가 아니에요.',
      ex: '상자 $f$에서 나온 것을 상자 $g$에 다시 넣는 것이 합성함수 $(g∘f)(x)=g(f(x))$ 예요. 거꾸로 되돌리는 상자는 역함수고요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = R(2, 4),
            b = nz(-5, 5),
            c = nz(-3, 3),
            d = nz(-5, 5),
            t = R(-2, 3),
            m = a * t + b,
            v = c * m + d;
          return Q(
            `$f(x)=${poly([a, b])}$, $g(x)=${poly([c, d])}$ 일 때, $(g∘f)(${t})$의 값은?`,
            v,
            [a * (c * t + d) + b, m + c * t + d, m * (c * t + d), ...near(v)],
            `먼저 $f(${t})=${m}$, 다시 넣으면 $g(${m})=${v}$`,
          );
        }
        if (k === 1) {
          const a = pick([2, 3, 4, -2, -3]),
            b = nz(-6, 6),
            t = R(-4, 5),
            y = a * t + b;
          return Q(
            `함수 $f(x)=${poly([a, b])}$ 의 역함수를 $f^{-1}$라 할 때, $f^{-1}(${y})$의 값은?`,
            t,
            [a * y + b, y - b, ...near(t)],
            `$f(k)=${y}$ 인 $k$를 찾아요. $${poly([a, b], 'k')}=${y}$ 에서 $k=${t}$`,
          );
        }
        const p = nz(-5, 5),
          q = nz(-5, 5),
          c = R(1, 6);
        if (Math.abs(p) === Math.abs(q)) return this.g();
        return Q(
          `함수 $y=\\frac{${c}}{x${sg(-p)}}${sg(q)}$ 의 그래프의 두 점근선이 만나는 점의 좌표는?`,
          `(${p}, ${q})`,
          [`(${-p}, ${q})`, `(${q}, ${p})`, `(${p}, ${-q})`, `(${-p}, ${-q})`],
          `분모가 0이 되는 $x=${p}$ 와 $y=${q}$ 가 점근선이에요.`,
        );
      },
    },
  ],
  h2: [
    {
      n: '로그',
      mean: '$\\log_a N$ 은 <b>“$a$를 몇 제곱해야 $N$이 될까?”</b>라는 질문이에요. 그 답이 되는 지수가 로그의 값이에요.',
      ex: '$2^3=8$ 이니까 $\\log_2 8=3$. 밑 2를 3번 곱해야 8이 된다는 뜻이에요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = pick([2, 3, 5]),
            n = R(2, a === 2 ? 6 : a === 3 ? 4 : 3),
            m = R(0, 1) ? 1 : -1;
          return Q(
            m > 0 ? `$\\log_${a} ${a ** n}$ 의 값은?` : `$\\log_${a} \\frac{1}{${a ** n}}$ 의 값은?`,
            m * n,
            near(m * n),
            `$${a}^{${m * n}}=${m > 0 ? a ** n : `\\frac{1}{${a ** n}}`}$ 이므로 $${m * n}$`,
          );
        }
        if (k === 1) {
          const a = pick([2, 3]),
            n = R(2, 4),
            p = pick([5, 7, 10]),
            t = a ** n;
          return Q(
            `$\\log_${a} ${t * p}-\\log_${a} ${p}$ 의 값은?`,
            n,
            [n + 1, n - 1, t, n + 2, n + 3],
            `로그의 뺄셈은 진수의 나눗셈이므로 $\\log_${a} ${t}=${n}$`,
          );
        }
        const [b, n] = pick([
            [4, 2],
            [8, 3],
            [9, 2],
            [27, 3],
          ]),
          a = b % 2 ? 3 : 2,
          r = R(1, 5);
        const N = a ** r;
        if (r === n) return this.g();
        return Q(
          `$\\log_{${b}} ${N}$ 의 값은?`,
          fr(r, n),
          [fr(n, r), fr(r + 1, n), fr(r * n, 1), fr(r + n, n), fr(r + 2, n), fr(r + 4, n)],
          `$${b}=${a}^${n}$, $${N}=${a}^${r}$ 이므로 $${fr(r, n)}$`,
        );
      },
    },
    {
      n: '삼각함수',
      mean: '함수는 <b>하나를 정하면 다른 하나가 딱 정해지는 관계</b>예요. 각을 정하면 원 위의 점이 정해지고, 그 점의 좌표가 $\\cosθ$와 $\\sinθ$가 돼요.',
      ex: '반지름이 1인 원 위의 점이니까 언제나 $\\sin^2θ+\\cos^2θ=1$ 이에요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const b = R(2, 6),
            a = R(2, 5),
            f = pick(['sin', 'cos']);
          return Q(
            `$y=${a}\\${f} ${b}x$ 의 주기는?`,
            b === 2 ? 'π' : b % 2 ? `\\frac{2π}{${b}}` : `\\frac{π}{${b / 2}}`,
            [`${b}π`, '2π', `\\frac{π}{${b}}`, `${2 * b}π`, `\\frac{2π}{${a + 5}}`],
            `$2π$를 $x$의 계수 ${b}로 나눠요. 앞의 ${a}는 주기와 관계없어요.`,
          );
        }
        if (k === 1) {
          const [s, c, h] = pick([
            [3, 4, 5],
            [5, 12, 13],
            [4, 3, 5],
            [12, 5, 13],
          ]);
          return Q(
            `$θ$가 제2사분면의 각이고 $\\sinθ=\\frac{${s}}{${h}}$ 일 때, $\\cosθ$의 값은?`,
            `-\\frac{${c}}{${h}}`,
            [`\\frac{${c}}{${h}}`, `-\\frac{${s}}{${h}}`, `-\\frac{${s}}{${c}}`],
            `$\\cos^2θ=1-\\sin^2θ$ 이고, 제2사분면에서 코사인은 음수이므로 $-\\frac{${c}}{${h}}$`,
          );
        }
        const [q, a] = pick([
          ['\\sin\\frac{5π}{6}', '\\frac{1}{2}'],
          ['\\cos\\frac{2π}{3}', '-\\frac{1}{2}'],
          ['\\sin\\frac{4π}{3}', '-\\frac{\\sqrt{3}}{2}'],
          ['\\cos\\frac{π}{6}', '\\frac{\\sqrt{3}}{2}'],
          ['\\sin\\frac{7π}{6}', '-\\frac{1}{2}'],
          ['\\cos\\frac{5π}{3}', '\\frac{1}{2}'],
        ]);
        return Q(
          `$${q}$ 의 값은?`,
          a,
          ['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}'],
          `단위원에 각을 그려 사분면의 부호를 보고, 특수각의 값을 붙이면 $${a}$`,
        );
      },
    },
    {
      n: '수열',
      mean: '수열(數列)은 <b>수를 줄 세운 것</b>이에요. 등차는 이웃한 수의 <b>차가 같다</b>, 등비는 이웃한 수의 <b>비가 같다</b>는 뜻이에요.',
      ex: '첫째항이 $a$이고 공차가 $d$이면 $n$번째까지 $d$를 $n-1$번 더하니까 $a_n=a+(n-1)d$ 예요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = R(-5, 8),
            d = nz(-4, 6),
            n = R(8, 20),
            v = a + (n - 1) * d;
          return Q(
            `첫째항이 $${a}$, 공차가 $${d}$인 등차수열의 제${n}항은?`,
            v,
            [v + d, v - d, v + 2 * d, v - 2 * d, ...near(v)],
            `$${a}+${n - 1}*${par(d)}=${v}$`,
          );
        }
        if (k === 1) {
          const a = R(1, 5),
            r = pick([2, 3, -2]),
            n = R(4, 6),
            v = a * r ** (n - 1);
          return Q(
            `첫째항이 $${a}$, 공비가 $${r}$인 등비수열의 제${n}항은?`,
            v,
            [v * r, -v, a * (n - 1) * r, v / r, ...near(v)],
            `공비를 ${n - 1}번 곱하므로 $${a}*${par(r)}^${n - 1}=${v}$`,
          );
        }
        const a = R(1, 6),
          d = R(1, 4),
          n = pick([8, 10, 12]),
          l = a + (n - 1) * d,
          v = (n * (a + l)) / 2;
        return Q(
          `첫째항이 ${a}, 공차가 ${d}인 등차수열의 첫째항부터 제${n}항까지의 합은?`,
          v,
          [v + n, v - n, 2 * v, v + d, v + 2 * n],
          `제${n}항이 ${l}이므로 $\\frac{${n}(${a}+${l})}{2}=${v}$`,
        );
      },
    },
  ],
  k1: [
    {
      n: '극한',
      mean: '극한(極限)은 <b>끝까지 다가간다</b>는 뜻이에요. 그 자리에 도착한 값이 아니라, 한없이 가까이 갈 때 어디를 향하는지를 봐요.',
      ex: '$x$가 1에 한없이 가까워지면 $x+2$는 3에 한없이 가까워져요. 그래서 $\\lim_{x→1}(x+2)=3$ 이에요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = nz(-4, 5),
            b = R(-5, 5);
          if (a === b) return this.g();
          const v = a - b;
          return Q(
            `$\\lim_{x→${a}}\\frac{${poly([1, -a - b, a * b])}}{${poly([1, -a])}}$ 의 값은?`,
            v,
            [a + b, 0, ...near(v)],
            `분자를 인수분해하면 $${b ? fac(-a) + fac(-b) : 'x' + fac(-a)}$ 이므로 약분한 뒤 $x=${a}$를 넣으면 $${v}$`,
          );
        }
        if (k === 1) {
          const a = R(2, 9),
            b = R(2, 7),
            c = nz(-6, 6),
            d = nz(-6, 6);
          if (a === b) return this.g();
          return Q(
            `$\\lim_{x→∞}\\frac{${poly([a, c, 1])}}{${poly([b, 0, d])}}$ 의 값은?`,
            fr(a, b),
            [fr(b, a), 0, '∞', fr(c, d), fr(a + 1, b)],
            `분모의 가장 높은 차수 $x^2$으로 나누면 나머지는 0으로 가고 $${fr(a, b)}$만 남아요.`,
          );
        }
        const a = R(2, 6);
        return Q(
          `$\\lim_{x→0}\\frac{\\sqrt{x+${a * a}}-${a}}{x}$ 의 값은?`,
          fr(1, 2 * a),
          [fr(1, a), 0, 2 * a, fr(1, a * a), fr(1, 2 * a + 1)],
          `분자를 유리화하면 $\\frac{1}{\\sqrt{x+${a * a}}+${a}}$ 이 되므로 $\\frac{1}{${2 * a}}$`,
        );
      },
    },
    {
      n: '미분',
      mean: '미분(微分)은 <b>아주 잘게 나눈다</b>는 뜻이에요. 잘게 나눈 순간의 변화를 보면 그 점에서의 기울기를 알 수 있어요.',
      ex: '$f(x)=x^2$ 이면 $f′(x)=2x$ 예요. $x=3$ 인 점에서 접선의 기울기는 $f′(3)=6$ 이고요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = R(1, 2),
            b = nz(-4, 4),
            c = nz(-5, 6),
            t = pick([-2, -1, 1, 2]),
            v = 3 * a * t * t + 2 * b * t + c;
          return Q(
            `$f(x)=${poly([a, b, c, 0])}$ 일 때, $f′(${t})$의 값은?`,
            v,
            [a * t ** 3 + b * t * t + c * t, v - c, ...near(v)],
            `$f′(x)=${poly([3 * a, 2 * b, c])}$ 에 $x=${t}$를 넣으면 $${v}$`,
          );
        }
        if (k === 1) {
          const b = nz(-4, 4),
            c = R(-4, 9),
            p = pick([-3, -2, 2, 3]),
            v = c - p * p,
            m = 2 * p + b;
          return Q(
            `곡선 $y=${poly([1, b, c])}$ 위의 $x=${p}$ 인 점에서의 접선의 $y$절편은?`,
            v,
            [c, m, p * p + b * p + c, ...near(v)],
            `기울기는 $2*${par(p)}${sg(b)}=${m}$, 지나는 점은 $(${p}, ${p * p + b * p + c})$ 이므로 $y$절편은 $${v}$`,
          );
        }
        const a = R(1, 3),
          c = R(-5, 8),
          v = 2 * a ** 3 + c;
        return Q(
          `함수 $f(x)=${poly([1, 0, -3 * a * a, c])}$ 의 극댓값은?`,
          v,
          [-2 * a ** 3 + c, c, -a, ...near(v)],
          `$f′(x)=3(x+${a})(x-${a})$ 이므로 $x=${-a}$ 에서 극대이고 $f(${-a})=${v}$`,
        );
      },
    },
    {
      n: '적분',
      mean: '적분(積分)의 적은 <b>쌓는다</b>는 뜻이에요. 잘게 나눈 조각을 다시 차곡차곡 쌓으면 전체의 양이나 넓이가 돼요.',
      ex: '미분해서 $2x$가 되는 함수는 $x^2+C$ 예요. 그래서 $\\int_{0}^{3}2x dx=3^2-0^2=9$ 예요.',
      g() {
        const k = R(0, 2);
        if (k === 0) {
          const a = R(1, 2),
            b = nz(-3, 3),
            c = R(-4, 5),
            t = R(1, 3),
            v = a * t ** 3 + b * t * t + c * t;
          return Q(
            `$\\int_{0}^{${t}}(${poly([3 * a, 2 * b, c])})dx$ 의 값은?`,
            v,
            [3 * a * t * t + 2 * b * t + c, v + c, v - b, ...near(v)],
            `쌓은 함수는 $${poly([a, b, c, 0])}$ 이고 $x=${t}$를 넣으면 $${v}$`,
          );
        }
        if (k === 1) {
          const n = R(2, 6),
            s = R(-2, 2);
          return Q(
            `곡선 $y=${poly([1, -(2 * s + n), s * (s + n)])}$ 과 $x$축으로 둘러싸인 부분의 넓이는?`,
            fr(n ** 3, 6),
            [fr(n ** 3, 3), fr(n ** 2, 6), fr(n ** 3, 2), fr((n + 1) ** 3, 6), n ** 3],
            `$x$축과 $x=${s}$, $x=${s + n}$ 에서 만나요. 간격이 ${n}이므로 넓이는 $\\frac{${n}^3}{6}=${fr(n ** 3, 6)}$`,
          );
        }
        const a = nz(-3, 4),
          b = nz(-5, 5),
          c = R(-4, 6),
          t = pick([1, 2, 3]),
          v = a * t * t + b * t + c;
        return Q(
          `$f′(x)=${poly([2 * a, b])}$ 이고 $f(0)=${c}$ 일 때, $f(${t})$의 값은?`,
          v,
          [v - c, 2 * a * t + b, ...near(v)],
          `$f(x)=${poly([a, b, 0])}+C$ 에서 $C=${c}$ 이므로 $f(${t})=${v}$`,
        );
      },
    },
  ],
};
const optHTML = (o) => T('$' + o + '$');
