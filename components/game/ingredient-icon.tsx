import type { ReactNode } from "react";

import { INK } from "./art";

/** 재료 아이콘. 40×40 좌표의 둥근 벡터 그림(이미지 파일 없음). */
const s = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const shine = (x: number, y: number, rx = 2.6, ry = 1.4) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity=".6" />;
const sparkle = (x: number, y: number) => (
  <path d={`M${x} ${y - 4} l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2z`} fill="#fff" {...s} strokeWidth={1} />
);

const ICONS: Record<string, ReactNode> = {
  milk: (
    <>
      <path d="M12 13 L20 5 L28 13 V35 Q28 37 26 37 H14 Q12 37 12 35Z" fill="#fff" {...s} />
      <path d="M12 13 H28" {...s} />
      <rect x="12.8" y="19" width="14.4" height="10" fill="#8fd3ff" />
      <circle cx="20" cy="24" r="2.6" fill="#fff" />
    </>
  ),
  cream: (
    <>
      <path d="M8 22 H32 Q31 34 20 35 Q9 34 8 22Z" fill="#fff7e6" {...s} />
      <path d="M11 22 Q10 16 15 15 Q15 9 20 8 Q25 9 25 15 Q30 16 29 22Z" fill="#fff" {...s} />
      <path d="M15 17 q5 3 10 0" fill="none" {...s} />
    </>
  ),
  vanilla: (
    <>
      <path d="M9 33 Q18 22 31 9" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M9 33 Q18 22 31 9" fill="none" stroke="#6b4a2c" strokeWidth="2.6" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="25" cy="27" rx="2.8" ry="5" transform={`rotate(${a} 25 27) translate(0 -4)`} fill="#fff" {...s} />
      ))}
      <circle cx="25" cy="27" r="2.4" fill="#ffd84a" {...s} />
    </>
  ),
  jam: (
    <>
      <rect x="11" y="9" width="18" height="6" rx="2" fill="#c98a5a" {...s} />
      <path d="M10 15 H30 V33 Q30 36 27 36 H13 Q10 36 10 33Z" fill="#ff6b81" {...s} />
      <rect x="13" y="21" width="14" height="9" rx="2" fill="#fff4e0" {...s} />
      <circle cx="20" cy="25.5" r="2.4" fill="#ff6b81" />
    </>
  ),
  choco: (
    <>
      <rect x="9" y="8" width="22" height="26" rx="3" fill="#8a5a3c" {...s} />
      <path d="M9 16.7 H31 M9 25.3 H31 M20 8 V34" stroke={INK} strokeWidth="1.2" opacity=".6" />
      {shine(14, 12, 2, 1)}
    </>
  ),
  matcha: (
    <>
      <path d="M7 20 H33 Q32 34 20 35 Q8 34 7 20Z" fill="#fff4e0" {...s} />
      <ellipse cx="20" cy="20" rx="13" ry="4" fill="#8fcf6a" {...s} />
      <path d="M24 6 L22 18" {...s} />
      <path d="M19.5 4 H28.5 L27 10 H21Z" fill="#e8d4a2" {...s} />
    </>
  ),
  sprinkle: (
    <>
      <path d="M10 16 H30 L28 35 H12Z" fill="#fff" {...s} />
      <ellipse cx="20" cy="16" rx="10" ry="3" fill="#fff" {...s} />
      {(
        [
          ["#ff8fb3", 12, 8, 30],
          ["#7cc0ff", 20, 5, -20],
          ["#ffd84a", 25, 9, 40],
          ["#8fcf6a", 16, 2, -50],
        ] as const
      ).map(([c, x, y, r]) => (
        <rect key={c} x={x} y={y} width="6" height="2.6" rx="1.3" fill={c} transform={`rotate(${r} ${x + 3} ${y + 1})`} stroke={INK} strokeWidth=".7" />
      ))}
      <rect x="14" y="22" width="12" height="7" rx="2" fill="#ff9eb5" />
    </>
  ),
  cookie: (
    <>
      <circle cx="20" cy="21" r="13" fill="#e9b26b" {...s} />
      <g fill="#6b4a2c">
        <circle cx="15" cy="17" r="2" />
        <circle cx="24" cy="15" r="1.8" />
        <circle cx="22" cy="25" r="2.1" />
        <circle cx="14" cy="26" r="1.6" />
      </g>
    </>
  ),
  gold: (
    <>
      <path d="M20 5 L24 16 L35 20 L24 24 L20 35 L16 24 L5 20 L16 16Z" fill="#ffcd4a" {...s} />
      <path d="M20 11 L22 18 L29 20" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".8" />
      <circle cx="32" cy="9" r="2.4" fill="#ffcd4a" {...s} />
    </>
  ),
  mascarpone: (
    <>
      <path d="M8 17 H32 V31 Q32 35 28 35 H12 Q8 35 8 31Z" fill="#fff" {...s} />
      <ellipse cx="20" cy="17" rx="12" ry="4" fill="#fffbe8" {...s} />
      <path d="M14 16 q3 -5 6 -1 q3 -5 6 1" fill="#fffbe8" {...s} />
      <rect x="11" y="23" width="18" height="6" rx="2" fill="#7cc0ff" />
      <path d="M14 26 H26" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  "golden-cream": (
    <>
      <path d="M8 22 H32 Q31 34 20 35 Q9 34 8 22Z" fill="#ffcd4a" {...s} />
      <path d="M11 22 Q10 16 15 15 Q15 9 20 8 Q25 9 25 15 Q30 16 29 22Z" fill="#fff6c8" {...s} />
      <path d="M15 17 q5 3 10 0" fill="none" {...s} />
      {sparkle(31, 9)}
    </>
  ),
  strawberry: (
    <>
      <path d="M20 35 Q8 28 9 18 Q10 12 20 13 Q30 12 31 18 Q32 28 20 35Z" fill="#ff5f78" {...s} />
      <path d="M13 12 L20 15 L27 12 L23 9 L20 11 L17 9Z" fill="#62b35a" {...s} />
      <g fill="#fff3b0">
        <circle cx="15" cy="20" r="1" />
        <circle cx="21" cy="19" r="1" />
        <circle cx="26" cy="21" r="1" />
        <circle cx="18" cy="26" r="1" />
        <circle cx="24" cy="27" r="1" />
      </g>
      {shine(14, 17, 2, 1)}
    </>
  ),
  uji: (
    <>
      <rect x="11" y="8" width="18" height="27" rx="3" fill="#4f9d48" {...s} />
      <rect x="10" y="6" width="20" height="5" rx="2" fill="#2f6b34" {...s} />
      <circle cx="20" cy="23" r="6" fill="#fff4e0" {...s} />
      <path d="M17.5 23 q2.5 -4 5 0 q-2.5 4 -5 0Z" fill="#8fcf6a" stroke={INK} strokeWidth="1" />
    </>
  ),
  macadamia: (
    <>
      <circle cx="16" cy="23" r="8" fill="#f3dcb4" {...s} />
      <circle cx="25" cy="18" r="8" fill="#f3dcb4" {...s} />
      <path d="M22 13 q3 -2 6 1" fill="none" stroke="#d9b886" strokeWidth="1.6" strokeLinecap="round" />
      {shine(13, 20, 2, 1.2)}
      {shine(22, 15, 2, 1.2)}
    </>
  ),
  crystal: (
    <>
      <path d="M12 14 L17 7 H23 L28 14 L20 34Z" fill="#b8e6ff" {...s} />
      <path d="M12 14 H28 M17 7 L20 14 L23 7 M20 14 V34" fill="none" stroke={INK} strokeWidth="1" opacity=".6" />
      <path d="M15 15 L19 27" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
      {sparkle(31, 9)}
    </>
  ),
};

export function IngredientIcon({ id, size = 36 }: { id: string; size?: number }) {
  const art = ICONS[id];
  if (!art) return null;
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      // 버튼 안에서 shadcn이 svg를 16px로 줄이지 않도록 "size-" 가 들어간 클래스를 붙인다.
      className="size-icon shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
      data-icon={id}
    >
      {art}
    </svg>
  );
}
