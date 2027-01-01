/* 배경음악. 곡을 바꾸려면 assets/bgm/의 같은 이름 mp3를 바꾸고 len을 한 번 반복하는 길이(초)로 고칩니다.
   파일은 앞뒤로 1초씩 겹쳐 있어 1초 ~ 1+len초 구간을 반복합니다. 겹침이 없는 파일이면 pad를 0으로 두세요.
   now: true인 곡은 서서히 키우지 않고 처음부터 크게 틉니다. intro: true인 곡은 파일 맨 앞(시작 신호)부터 틀고, 그 뒤로는 pad ~ pad+len초를 반복합니다. */
const BGM = {
  title: { f: 'title.mp3', len: 54.8571, pad: 1 },
  yard: { f: 'yard.mp3', len: 82.2857, pad: 1 },
  shop: { f: 'shop.mp3', len: 45.7143, pad: 1 },
  library: { f: 'library.mp3', len: 57.6, pad: 1 },
  tower: { f: 'tower.mp3', len: 59.0769, pad: 1 },
  battle: { f: 'battle.mp3', len: 42.6667, pad: 1, now: true },
  boss: { f: 'boss.mp3', len: 54.8571, pad: 4.4286, intro: true },
  victory: { f: 'victory.mp3' }, // 한 번만 나오는 소리
  encounter: { f: 'encounter.mp3' },
  cast1: { f: 'cast1.mp3' }, // 매쓰로드 교장의 공격: 등식의 저울
  cast2: { f: 'cast2.mp3' }, // 무한급수
  qed: { f: 'qed.mp3' }, // 증명 끝
  ult: { f: 'ult.mp3' }, // 기숙사 필살기를 켤 때
  ult0: { f: 'ult0.mp3' }, // 빗변의 창
  ult1: { f: 'ult1.mp3' }, // 공리의 성벽
  ult2: { f: 'ult2.mp3' }, // 유레카
  gameover: { f: 'gameover.mp3' }, // 쓰러졌을 때
  ending: { f: 'ending.mp3', len: 40, pad: 1 },
};
const Music = {
  ac: null,
  want: null, // 지금 나와야 하는 곡
  cur: null, // 지금 나오는 곡 { k, src, gain, t0, from }
  vol: 0.6,
  at: {}, // 곡마다 멈춘 자리. 전투가 끝나면 장소 음악이 이어서 나옴
  files: {},
  bufs: new Map(),
  failed: [],
  ready: {},
  keep: [],
  start(ac) {
    this.ac = ac;
    this.out = ac.createGain();
    this.out.gain.value = this.vol;
    this.out.connect(ac.destination);
    this.loadStings();
    if (this.want) this.play(this.want);
  },
  // 파일만 미리 받아 둠 (소리로 푸는 일은 재생 직전에)
  file(k) {
    return (this.files[k] ??= fetch(window.FILES?.['assets/bgm/' + BGM[k].f] || 'assets/bgm/' + BGM[k].f, {
      priority: 'high',
    }).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.arrayBuffer();
    }));
  },
  async buffer(k) {
    if (this.bufs.has(k)) return this.bufs.get(k);
    const p = this.file(k).then((d) => this.ac.decodeAudioData(d.slice(0)));
    this.bufs.set(k, p);
    for (const o of this.bufs.keys())
      if (this.bufs.size > 4 && o !== k && o !== this.want && o !== this.cur?.k && !this.keep.includes(o))
        this.bufs.delete(o); // 휴대폰 메모리를 아끼려고 4곡까지만 둠
    return p;
  },
  // 곧 쓸 전투 곡을 미리 준비해 두어 전투가 시작되자마자 나오게 함
  prepare(list) {
    this.keep = list;
    for (const k of list) (this.ac ? this.buffer(k) : this.file(k)).catch(() => {});
  },
  // 짧은 소리를 한 번 냄. 아직 준비가 안 됐으면 false
  sting(k, v = 1) {
    const b = this.ready[k];
    if (!b || !v) return false;
    const src = this.ac.createBufferSource(),
      gain = this.ac.createGain();
    src.buffer = b;
    gain.gain.value = v;
    src.connect(gain).connect(this.ac.destination);
    src.start();
    return true;
  },
  // s초 동안 배경음악을 거의 안 들리게 낮췄다가 되돌림
  duck(s) {
    if (!this.out) return;
    const t = this.ac.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(this.vol * 0.04, t, 0.06);
    this.out.gain.setTargetAtTime(this.vol, t + s, 0.3);
  },
  loadStings() {
    for (const k of [
      'encounter',
      'victory',
      'cast1',
      'cast2',
      'qed',
      'gameover',
      'ult',
      'ult0',
      'ult1',
      'ult2',
    ])
      this.file(k)
        .then((d) => this.ac.decodeAudioData(d.slice(0)))
        .then((b) => (this.ready[k] = b))
        .catch(() => {});
  },
  async play(k) {
    this.want = k;
    if (k === 'none') return this.stop(); // 잠깐 조용히
    if (!this.ac || this.cur?.k === k) return;
    this.stop(); // 새 곡을 받는 동안 이전 곡이 계속 나오지 않게 먼저 멈춤
    let buf;
    try {
      buf = await this.buffer(k);
    } catch (e) {
      if (!this.failed.includes(k)) {
        this.failed.push(k);
        console.error('배경음악을 불러오지 못했습니다: assets/bgm/' + BGM[k].f);
      }
      this.bufs.delete(k);
      delete this.files[k];
      if (this.want === k) setTimeout(() => this.want === k && this.play(k), 3000); // 통신이 끊겼으면 다시 시도
      return;
    }
    if (this.want !== k || this.cur?.k === k) return; // 받는 사이에 장면이 바뀜
    const { len, pad, intro, now } = BGM[k],
      src = this.ac.createBufferSource(),
      gain = this.ac.createGain(),
      t = this.ac.currentTime,
      from = this.at[k] || 0;
    src.buffer = buf;
    src.loop = true;
    src.loopStart = pad;
    src.loopEnd = pad + len;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + (intro || now ? 0.01 : 0.9));
    src.connect(gain).connect(this.out);
    src.start(t, intro ? 0 : pad + from);
    this.cur = { k, src, gain, t0: t, from };
  },
  stop() {
    const c = this.cur;
    if (!c) return;
    const t = this.ac.currentTime;
    this.at[c.k] = /yard|library|tower|shop/.test(c.k) ? (c.from + t - c.t0) % BGM[c.k].len : 0;
    c.gain.gain.cancelScheduledValues(t);
    c.gain.gain.setTargetAtTime(0, t, BGM[this.want]?.intro || BGM[this.want]?.now ? 0.06 : 0.25);
    c.src.stop(t + 1.5);
    this.cur = null;
  },
  volume(v) {
    this.vol = v;
    if (this.out) this.out.gain.setTargetAtTime(v, this.ac.currentTime, 0.05);
  },
};
