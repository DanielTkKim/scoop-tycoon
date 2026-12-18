import { describe, expect, test } from "vitest";

import { chordAt, dayBassAt, DAY_TRACK, midiToFreq, NIGHT_TRACK, nightArpAt, TRACKS } from "./music";

const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];
const F_MAJOR = [5, 7, 9, 10, 0, 2, 4];
const inKey = (note: number, scale: number[]) => scale.includes(note % 12);

describe.each([
  ["낮", DAY_TRACK, C_MAJOR],
  ["밤", NIGHT_TRACK, F_MAJOR],
] as const)("%s 곡", (_, track, scale) => {
  test("멜로디가 마디 단위로 끝나서 자연스럽게 처음으로 돌아간다", () => {
    expect(track.melody.length).toBe(track.chords.length * track.stepsPerBar);
    expect(chordAt(track, track.melody.length)).toEqual(track.chords[0]);
  });

  test("멜로디가 모두 조성 안의 음이고 듣기 편한 높이에 있다", () => {
    for (const note of track.melody) {
      if (note === null) continue;
      expect(inKey(note, [...scale])).toBe(true);
      expect(note).toBeGreaterThanOrEqual(60);
      expect(note).toBeLessThanOrEqual(96);
    }
  });

  test("반주도 모두 조성 안의 음이다", () => {
    for (let step = 0; step < track.melody.length; step++) {
      const accompaniment = track.id === "day" ? dayBassAt(track, step) : nightArpAt(track, step);
      if (accompaniment !== null) expect(inKey(accompaniment, [...scale])).toBe(true);
    }
  });
});

test("낮 곡은 밤 곡보다 빠르고, 둘은 서로 다른 곡이다", () => {
  expect(DAY_TRACK.bpm).toBeGreaterThan(NIGHT_TRACK.bpm + 30);
  expect(DAY_TRACK.melody).not.toEqual(NIGHT_TRACK.melody);
  expect(TRACKS.day).toBe(DAY_TRACK);
  expect(TRACKS.night).toBe(NIGHT_TRACK);
});

test("낮 베이스는 박마다 한 번씩만 친다", () => {
  const hits = Array.from({ length: 8 }, (_, step) => dayBassAt(DAY_TRACK, step) !== null);
  expect(hits).toEqual([true, false, true, false, true, false, true, false]);
});

test("밤 아르페지오는 단조 화음에서 단3도를 쓴다", () => {
  // 둘째 마디는 D단조: D(50) 위로 F(53+12)가 나와야 한다.
  expect(nightArpAt(NIGHT_TRACK, 8 + 2)).toBe(50 + 12 + 3);
});

test("MIDI 69번은 440Hz(라)다", () => {
  expect(midiToFreq(69)).toBe(440);
  expect(midiToFreq(81)).toBeCloseTo(880);
});
