// Small original waltz for music box, soft bass and bells. No external files.
export const defaults = {
  volume: 0.66,
  music: 0.38,
  effects: 0.57,
  muted: false,
};
export class AudioGarden {
  constructor(settings) {
    this.settings = settings;
    this.step = 0;
    this.indoors = false;
  }
  start() {
    if (this.ac) {
      if (this.ac.state === "suspended") this.ac.resume();
      return;
    }
    if (!window.AudioContext) return;
    const a = (this.ac = new AudioContext());
    this.master = a.createGain();
    this.master.connect(a.destination);
    for (const name of ["music", "effects"]) {
      this[name] = a.createGain();
      this[name].connect(this.master);
    }
    this.noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
    const buffer = this.noise.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1;
    this.wind = a.createBufferSource();
    this.wind.buffer = this.noise;
    this.wind.loop = true;
    this.filter = a.createBiquadFilter();
    this.filter.frequency.value = 410;
    this.amb = a.createGain();
    this.amb.gain.value = 0.04;
    this.wind.connect(this.filter).connect(this.amb).connect(this.effects);
    this.wind.start();
    this.update();
    this.next = a.currentTime + 0.1;
    setInterval(() => this.clock(), 90);
  }
  update() {
    if (!this.ac) return;
    const v = this.settings;
    for (const [k, val] of [
      ["master", v.muted ? 0 : v.volume],
      ["music", v.music],
      ["effects", v.effects],
    ])
      this[k].gain.setTargetAtTime(val, this.ac.currentTime, 0.05);
  }
  tone(f, d = 0.7, amp = 0.15, delay = 0, out = this.effects, type = "sine") {
    if (!this.ac) return;
    const a = this.ac,
      t = a.currentTime + delay,
      g = a.createGain(),
      o = a.createOscillator();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  crunch(d, f, amp) {
    if (!this.ac) return;
    const a = this.ac,
      t = a.currentTime,
      o = a.createBufferSource(),
      g = a.createGain(),
      lp = a.createBiquadFilter();
    o.buffer = this.noise;
    lp.frequency.value = f;
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(lp).connect(g).connect(this.effects);
    o.start(t, Math.random());
    o.stop(t + d);
  }
  play(k) {
    if (k === "step")
      return this.indoors
        ? this.tone(138, 0.12, 0.064)
        : this.crunch(0.19, 1600, 0.18);
    if (k === "door") {
      this.crunch(0.45, 420, 0.27);
      this.tone(154, 0.45, 0.2, 0, this.effects, "triangle");
    }
    const seq = {
      tap: [740],
      item: [880, 1320],
      win: [523, 659, 784, 1046],
      fragment: [392, 523, 659, 784, 988, 1046, 1568],
      door: [588, 880],
      gift: [261, 392, 523, 659, 784, 988, 1046, 1318, 1568, 2093],
      ice: [958, 880],
      soft: [330, 370],
    };
    (seq[k] || []).forEach((f, i) =>
      this.tone(
        f,
        k === "tap" ? 0.12 : 1.55,
        k === "tap" ? 0.052 : 0.12,
        i * (k === "gift" ? 0.22 : 0.105),
      ),
    );
  }
  clock() {
    const time = this.ac.currentTime;
    this.amb.gain.setTargetAtTime(
      this.indoors ? 0.011 : 0.032 + 0.008 * Math.sin(time * 0.67),
      time,
      0.4,
    );
    if (this.indoors && Math.random() < 0.14)
      this.crunch(0.09 + Math.random() * 0.15, 2500, 0.045);
    if (this.next < time - 0.4) this.next = time;
    if (this.next > time + 0.2) return;
    const i = this.step++,
      k = i % 6,
      bar = Math.floor(i / 6),
      n = bar % 16;
    const chord = [
      [0, 4, 7],
      [-3, 0, 4],
      [-5, 0, 4],
      [-7, -3, 0],
      [-8, -5, 0],
      [-5, -1, 2],
      [-3, 0, 4],
      [-5, -1, 2],
      [0, 4, 7],
      [4, 7, 11],
      [-3, 0, 4],
      [-8, -5, 0],
      [-10, -7, -3],
      [-5, -1, 2],
      [0, 4, 7],
      [0, 4, 7],
    ][n];
    const delay = Math.max(0, this.next - time);
    const hz = (n) => 293.66 * 2 ** (n / 12);
    if (k === 0) this.tone(hz(chord[0] - 12), 3.7, 0.14, delay, this.music);
    if (!(k % 2))
      this.tone(
        hz(chord[[1, 2, 1][k / 2]]),
        2.1,
        0.084,
        delay,
        this.music,
        "triangle",
      );
    if (
      (k === 0 || k === 4 || (k === 3 && n % 3 === 0)) &&
      n !== 15 &&
      Math.random() > 0.19
    ) {
      const f = hz(chord[(n + k + Math.floor(bar / 16)) % 3] + 12);
      this.tone(f, 2.4, 0.102, delay, this.music);
      this.tone(f * 2.003, 1.3, 0.021, delay, this.music);
    }
    this.next += 0.396;
  }
}
