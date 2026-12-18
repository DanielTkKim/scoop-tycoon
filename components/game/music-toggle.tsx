"use client";

import { useEffect, useSyncExternalStore } from "react";

import type { TrackId } from "@/lib/game/music";
import { BgmPlayer } from "./bgm-player";

/** 음악 켜기/끄기 선택은 브라우저에 남겨 다음 방문에도 이어진다. */
const KEY = "scoop-tycoon:music";
const listeners = new Set<() => void>();

function readMusicOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

function writeMusicOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // 저장소를 못 쓰는 환경에서는 이번 방문에만 적용된다.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let player: BgmPlayer | null = null;
function getPlayer() {
  if (!player && BgmPlayer.supported()) player = new BgmPlayer();
  return player;
}

/** 지금 단계에 맞는 배경음악을 틀고, 음악을 켜고 끄는 버튼을 보여 준다. */
export function MusicToggle({ track }: { track: TrackId }) {
  const on = useSyncExternalStore(subscribe, readMusicOn, () => true);

  useEffect(() => {
    getPlayer()?.select(track);
  }, [track]);

  // 브라우저는 사용자가 화면을 누르기 전에는 소리를 막는다. 켜져 있으면 첫 입력 때 시작한다.
  useEffect(() => {
    const p = getPlayer();
    if (!p) return;
    if (!on) {
      p.stop();
      return;
    }
    const begin = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
      p.start();
      remove();
    };
    const remove = () => {
      window.removeEventListener("pointerdown", begin);
      window.removeEventListener("keydown", begin);
    };
    window.addEventListener("pointerdown", begin);
    window.addEventListener("keydown", begin);
    return remove;
  }, [on]);

  useEffect(() => () => getPlayer()?.stop(), []);

  return (
    <button
      type="button"
      data-music-toggle
      data-track={track}
      aria-label="배경음악"
      aria-pressed={on}
      onClick={() => {
        writeMusicOn(!on);
        if (!on) getPlayer()?.start();
      }}
      className="gx-pill px-3 py-0.5 text-xs active:translate-y-px"
    >
      <span aria-hidden="true">{on ? "🎵 음악 켜짐" : "🔇 음악 꺼짐"}</span>
    </button>
  );
}
