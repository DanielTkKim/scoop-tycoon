import { midiToFreq, nightArpAt, dayBassAt, stepSeconds, TRACKS, type TrackId } from "@/lib/game/music";

/** 몇 초 앞까지 미리 예약할지, 얼마나 자주 예약을 확인할지 */
const LOOKAHEAD = 0.12;
const TICK_MS = 25;
const MASTER = 0.32;
const FADE = 0.35;

type Voice = { type: OscillatorType; ratio: number; gain: number }[];

/**
 * Web Audio로 악보를 직접 연주하는 배경음악 재생기.
 * 브라우저는 사용자가 화면을 한 번 누르기 전에는 소리를 막으므로 start()는 그 뒤에 불러야 한다.
 */
export class BgmPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private track: TrackId = "night";
  private step = 0;
  private nextTime = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private switchTimer: ReturnType<typeof setTimeout> | null = null;

  static supported() {
    return typeof window !== "undefined" && typeof window.AudioContext === "function";
  }

  get playing() {
    return this.timer !== null;
  }

  get current() {
    return this.track;
  }

  /** 곡을 고른다. 재생 중이면 잠깐 소리를 줄였다가 새 곡의 처음부터 연주한다. */
  select(track: TrackId) {
    if (track === this.track) return;
    if (!this.playing || !this.ctx || !this.master) {
      this.track = track;
      this.step = 0;
      return;
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + FADE);
    if (this.switchTimer) clearTimeout(this.switchTimer);
    this.switchTimer = setTimeout(() => {
      this.switchTimer = null;
      if (!this.ctx || !this.master) return;
      this.track = track;
      this.step = 0;
      this.nextTime = this.ctx.currentTime + 0.05;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(0, t);
      this.master.gain.linearRampToValueAtTime(MASTER, t + FADE);
    }, FADE * 1000);
  }

  start() {
    if (this.playing || !BgmPlayer.supported()) return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.noise = makeNoise(this.ctx);
    }
    void this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(0, now);
    this.master!.gain.linearRampToValueAtTime(MASTER, now + FADE);
    this.nextTime = now + 0.05;
    this.timer = setInterval(() => this.schedule(), TICK_MS);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    if (this.switchTimer) clearTimeout(this.switchTimer);
    this.timer = null;
    this.switchTimer = null;
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(0, now + 0.15);
      const ctx = this.ctx;
      setTimeout(() => void ctx.suspend(), 200);
    }
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || this.switchTimer) return;
    const track = TRACKS[this.track];
    const dt = stepSeconds(track);
    // 탭이 오래 멈췄다 돌아오면 밀린 음을 한꺼번에 치지 않고 지금부터 다시 맞춘다.
    if (this.nextTime < ctx.currentTime - 0.2) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.playStep(this.step, this.nextTime, dt);
      this.step = (this.step + 1) % track.melody.length;
      this.nextTime += dt;
    }
  }

  private playStep(step: number, t: number, dt: number) {
    const track = TRACKS[this.track];
    const note = track.melody[step];
    if (track.id === "day") {
      // 마림바: 둥근 삼각파에 높은 배음을 살짝 얹고 짧게 끊는다.
      if (note !== null) this.tone(note, t, 0.32, 0.17, MARIMBA);
      const bass = dayBassAt(track, step);
      if (bass !== null) this.tone(bass, t, 0.22, 0.22, BASS);
      if (step % 2 === 1) this.tick(t, 0.035);
      if (step % 4 === 0) this.boop(t);
    } else {
      // 오르골: 맑은 사인파에 3배 배음을 섞고 길게 울린다.
      if (note !== null) this.tone(note, t, 1.6, 0.15, MUSIC_BOX);
      this.tone(nightArpAt(track, step), t, dt * 2.2, 0.055, ARP);
    }
  }

  private tone(note: number, t: number, length: number, peak: number, voice: Voice) {
    const ctx = this.ctx!;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    env.connect(this.master!);
    for (const part of voice) {
      const osc = ctx.createOscillator();
      osc.type = part.type;
      osc.frequency.value = midiToFreq(note) * part.ratio;
      const g = ctx.createGain();
      g.gain.value = part.gain;
      osc.connect(g).connect(env);
      osc.start(t);
      osc.stop(t + length + 0.05);
    }
  }

  /** 하이햇 대신 쓰는 아주 짧고 가벼운 '틱' */
  private tick(t: number, peak: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const env = ctx.createGain();
    env.gain.setValueAtTime(peak, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    src.connect(hp).connect(env).connect(this.master!);
    src.start(t);
    src.stop(t + 0.05);
  }

  /** 북 대신 쓰는 말랑한 '뽁' 소리 */
  private boop(t: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.2, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(env).connect(this.master!);
    osc.start(t);
    osc.stop(t + 0.2);
  }
}

const MARIMBA: Voice = [
  { type: "triangle", ratio: 1, gain: 1 },
  { type: "sine", ratio: 4, gain: 0.12 },
];
const BASS: Voice = [{ type: "triangle", ratio: 1, gain: 1 }];
const MUSIC_BOX: Voice = [
  { type: "sine", ratio: 1, gain: 1 },
  { type: "sine", ratio: 3, gain: 0.22 },
  { type: "sine", ratio: 6.02, gain: 0.05 },
];
const ARP: Voice = [{ type: "triangle", ratio: 1, gain: 1 }];

function makeNoise(ctx: AudioContext) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
