/**
 * 배경음악 악보. 소리 파일 없이 Web Audio로 연주할 음표 데이터만 둔다.
 * 음 높이는 MIDI 번호(60 = 가운데 도), null 은 쉼표다. 한 칸은 8분음표다.
 */
export type TrackId = "day" | "night";

export type Chord = { root: number; minor?: boolean };

export type Track = {
  id: TrackId;
  bpm: number;
  /** 한 마디의 칸 수(8분음표 8개 = 4/4) */
  stepsPerBar: number;
  melody: readonly (number | null)[];
  /** 마디마다 하나씩 */
  chords: readonly Chord[];
};

const _ = null;
const C = (root: number): Chord => ({ root });
const m = (root: number): Chord => ({ root, minor: true });

/** 낮: 손님이 몰려오는 가게 앞. 통통 튀는 마림바 멜로디(C장조). */
export const DAY_TRACK: Track = {
  id: "day",
  bpm: 128,
  stepsPerBar: 8,
  // prettier-ignore
  melody: [
    76, 79, 84, 79, 81, 79, 76, _,
    72, 76, 81, 76, 79, 76, 72, _,
    77, 81, 84, 81, 86, 84, 81, 79,
    71, 74, 79, 81, 83, _, 79, _,
    79, _, 76, 79, 84, _, 83, 84,
    81, _, 76, 81, 84, _, 83, 81,
    77, 81, 79, 77, 76, 77, 79, 81,
    79, 77, 76, 74, 72, _, _, _,
  ],
  chords: [C(48), m(45), C(41), C(43), C(48), m(45), C(41), C(43)],
};

/** 밤: 가게 문을 닫은 조용한 방. 느긋한 오르골 자장가(F장조). */
export const NIGHT_TRACK: Track = {
  id: "night",
  bpm: 76,
  stepsPerBar: 8,
  // prettier-ignore
  melody: [
    81, _, 84, _, 77, _, _, _,
    86, _, 84, 81, _, _, 77, _,
    82, _, 81, _, 79, _, 77, _,
    76, _, 79, _, 84, _, _, _,
    81, _, 84, _, 89, _, 88, _,
    86, _, 81, _, 77, _, 81, _,
    82, _, 81, 79, _, _, 76, _,
    77, _, _, _, _, _, _, _,
  ],
  chords: [C(53), m(50), C(46), C(48), C(53), m(50), m(43), C(48)],
};

export const TRACKS: Record<TrackId, Track> = { day: DAY_TRACK, night: NIGHT_TRACK };

export const midiToFreq = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** 8분음표 한 칸의 길이(초) */
export const stepSeconds = (track: Track) => 60 / track.bpm / 2;

/** step 칸의 화음. 곡은 끝나면 처음으로 돌아간다. */
export function chordAt(track: Track, step: number): Chord {
  const bar = Math.floor((step % track.melody.length) / track.stepsPerBar);
  return track.chords[bar];
}

/** 낮 베이스: 박마다 근음과 5도를 오가며 통통 튄다. */
export function dayBassAt(track: Track, step: number): number | null {
  const pos = step % track.stepsPerBar;
  if (pos % 2 === 1) return null;
  const { root } = chordAt(track, step);
  return [root, root + 7, root + 12, root + 7][pos / 2];
}

/** 밤 반주: 화음을 8분음표마다 하나씩 펼쳐 치는 아르페지오. */
export function nightArpAt(track: Track, step: number): number {
  const { root, minor } = chordAt(track, step);
  const third = minor ? 3 : 4;
  const pattern = [0, 7, 12 + third, 7, 12, 7, 12 + third, 7];
  return root + pattern[step % track.stepsPerBar];
}
