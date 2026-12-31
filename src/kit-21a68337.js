/* 그리기 기본 도구. 선은 가늘고, 색마다 어두운 같은 계열 선을 씁니다 */
let g,
  now = 0;
// 2022년 이전 브라우저에는 roundRect가 없음
if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
const TAU = Math.PI * 2,
  INK = '#2b2027';
const rnd = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const G = (x0, y0, x1, y1, ...c) => {
  const l = g.createLinearGradient(x0, y0, x1, y1);
  c.forEach((k, i) => l.addColorStop(i / (c.length - 1), k));
  return l;
};
const RG = (x, y, r, ...c) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  c.forEach((k, i) => l.addColorStop(i / (c.length - 1), k));
  return l;
};
const el = (x, y, a, b = a, c, r = 0) => {
  if (c) g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const rp = (x, y, w, h, r = 0) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const op = (x, y, a, b = a) => `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z`;
const S = (d, fill, o = {}) => {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (o.in) {
    g.save();
    g.clip(p);
    o.in();
    g.restore();
  }
  if (o.lw !== 0) {
    g.strokeStyle = o.line || INK;
    g.lineWidth = o.lw || 1.2;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(p);
  }
};
const F = (c, d) => S(d, c, { lw: 0 });
const st = (c, w, d) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(new Path2D(d));
};
const rr = (c, x, y, w, h, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const pa = (c, d) => S(d, c, { lw: c.length === 7 ? 1.7 : 0 });
const pg = (c, ...p) => {
  let d = '';
  for (let i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + p[i] + ' ' + p[i + 1];
  pa(c, d + 'Z');
};
const star = (x, y, r, c, ln) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      k = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * k) + ' ' + (y + Math.sin(a) * k);
  }
  S(d + 'Z', c, { lw: ln || 0 });
};
const halo = (x, y, r, c) => {
  g.fillStyle = RG(x, y, r, c, c.slice(0, 7) + '00');
  g.fillRect(x - r, y - r, r * 2, r * 2);
};
const at = (x, y, sx, sy, f) => {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  f();
  g.restore();
};
const FONT = "'Gowun Batang','Nanum Myeongjo','Noto Serif KR',serif";
const tx = (s, x, y, z, c, f = FONT, w = 700) => {
  g.font = `${w} ${z}px ${f}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = c;
  g.fillText(s, x, y);
};
const mul = (a, f) => {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = a;
  f();
  g.restore();
};
const onto = (w, h, sc, f) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * sc);
  c.height = Math.ceil(h * sc);
  const old = g;
  g = c.getContext('2d');
  g.scale(sc, sc);
  f();
  g = old;
  return c;
};
// 끝이 뾰족해지는 펜선: 점 배열을 따라 굵기가 변함
const pen = (c, w, ...p) => {
  const n = p.length / 2,
    L = [],
    R = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1) * 2,
      b = Math.min(n - 1, i + 1) * 2,
      dx = p[b] - p[a],
      dy = p[b + 1] - p[a + 1],
      l = Math.hypot(dx, dy) || 1,
      h = w * Math.sin((Math.PI * (i + 0.12)) / (n - 0.76)) * 0.5;
    L.push([p[i * 2] - (dy / l) * h, p[i * 2 + 1] + (dx / l) * h]);
    R.unshift([p[i * 2] + (dy / l) * h, p[i * 2 + 1] - (dx / l) * h]);
  }
  const q = [...L, ...R];
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(...q[0]);
  for (let i = 1; i < q.length; i++) {
    const m = q[(i + 1) % q.length];
    g.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + m[0]) / 2, (q[i][1] + m[1]) / 2);
  }
  g.closePath();
  g.fill();
};
