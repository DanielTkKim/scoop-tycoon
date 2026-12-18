import { useId } from "react";

import { FLAVORS, type FlavorIndex } from "@/lib/game/flavors";

/** 고양이 카페 테마의 그림. 이미지 파일 없이 둥근 벡터 SVG로 그린다. */
export const INK = "#5b4038";
const PINK_EAR = "#ffb3c1";
const BLUSH = "#ff9aa8";

type Coat = { base: string; light: string; stripe: string; kind: "tabby" | "calico" | "tux" | "plain" };
const COATS: Coat[] = [
  { base: "#f7a65a", light: "#fde3c4", stripe: "#d9813a", kind: "tabby" },
  { base: "#a9a9b6", light: "#ececf1", stripe: "#80809a", kind: "tabby" },
  { base: "#f3dcb4", light: "#fff7ea", stripe: "#d9b886", kind: "tabby" },
  { base: "#4b4549", light: "#f6f2ec", stripe: "#4b4549", kind: "tux" },
  { base: "#fff8f0", light: "#fff8f0", stripe: "#f7a65a", kind: "calico" },
  { base: "#fffaf4", light: "#ffffff", stripe: "#e8ddd2", kind: "plain" },
];
const ACCESSORY = ["", "bow", "", "bandana", "", "bow"] as const;
const PATCH = "#5a4a48";
const BODY = "M7.5 19 Q7.5 7 20 7 Q32.5 7 32.5 19 V33 Q32.5 41 25 41 H15 Q7.5 41 7.5 33Z";

export function CatSprite({
  look,
  size,
  headOnly,
  chef,
  happy,
}: {
  look: number;
  size: number;
  headOnly?: boolean;
  /** 셰프 모자와 앞치마를 두른 가게 주인 */
  chef?: boolean;
  happy?: boolean;
}) {
  const clip = useId();
  const c = COATS[look % COATS.length];
  const acc = chef ? "" : ACCESSORY[look % ACCESSORY.length];
  const limb = c.kind === "tux" ? c.light : c.base;
  const earR = c.kind === "calico" ? PATCH : c.base;
  const earL = c.kind === "calico" ? c.stripe : c.base;
  const tail = c.kind === "calico" ? c.stripe : c.base;
  const line = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const vb = headOnly ? "6 0 28 26" : chef ? "0 -6 40 50" : "0 0 40 44";
  const [, , w, h] = vb.split(" ").map(Number);
  return (
    <svg viewBox={vb} width={size} height={(size * h) / w} aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <clipPath id={clip}>
          <path d={BODY} />
        </clipPath>
      </defs>
      {!headOnly && <ellipse cx="20" cy="42.5" rx="13" ry="2.6" fill="#000" opacity=".12" />}
      {!headOnly && (
        <>
          <path d="M31 35 Q41 34 38.5 22" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
          <path d="M31 35 Q41 34 38.5 22" fill="none" stroke={tail} strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="15" cy="41.2" rx="3.8" ry="2.3" fill={limb} {...line} />
          <ellipse cx="25" cy="41.2" rx="3.8" ry="2.3" fill={limb} {...line} />
        </>
      )}
      <path d="M8.8 15 L10.2 2.8 L18 8.6Z" fill={earL} {...line} />
      <path d="M11 11 L11.6 5.6 L15.2 8.4Z" fill={PINK_EAR} />
      <path d="M31.2 15 L29.8 2.8 L22 8.6Z" fill={earR} {...line} />
      <path d="M29 11 L28.4 5.6 L24.8 8.4Z" fill={PINK_EAR} />
      <path d={BODY} fill={c.base} />
      <g clipPath={`url(#${clip})`}>
        {c.kind !== "tux" && <ellipse cx="20" cy="31.5" rx="7.4" ry="6.6" fill={c.light} />}
        {c.kind === "tabby" && (
          <g stroke={c.stripe} strokeWidth="1.5" strokeLinecap="round">
            <path d="M20 8.5 V12" />
            <path d="M16.6 9.3 L17.3 12" />
            <path d="M23.4 9.3 L22.7 12" />
            <path d="M7.5 25 H11" />
            <path d="M7.5 29 H10.5" />
            <path d="M32.5 25 H29" />
            <path d="M32.5 29 H29.5" />
          </g>
        )}
        {c.kind === "calico" && (
          <>
            <ellipse cx="12" cy="11" rx="7" ry="6" fill={c.stripe} />
            <ellipse cx="30" cy="14" rx="5.5" ry="5" fill={PATCH} />
            <ellipse cx="29" cy="34" rx="6" ry="5" fill={c.stripe} />
          </>
        )}
        {c.kind === "tux" && (
          <>
            <path d="M12 41 Q11 26 20 23 Q29 26 28 41Z" fill={c.light} />
            <ellipse cx="20" cy="21.5" rx="5.6" ry="3.6" fill={c.light} />
          </>
        )}
      </g>
      <path d={BODY} fill="none" {...line} />
      {!headOnly && (
        <>
          <ellipse cx="9.6" cy="28.5" rx="2.4" ry="3" fill={limb} {...line} />
          <ellipse cx="30.4" cy="28.5" rx="2.4" ry="3" fill={limb} {...line} />
        </>
      )}
      {chef && (
        <>
          <path d="M12.5 26 H27.5 V35.5 Q20 39 12.5 35.5Z" fill="#ff9eb5" {...line} />
          <path d="M14 26 L15.5 23 M26 26 L24.5 23" stroke={INK} strokeWidth="1.1" />
          <rect x="17" y="29" width="6" height="3.4" rx="1" fill="#fff" opacity=".7" />
        </>
      )}
      <ellipse cx="13.2" cy="22" rx="1.8" ry="1" fill={BLUSH} opacity=".6" />
      <ellipse cx="26.8" cy="22" rx="1.8" ry="1" fill={BLUSH} opacity=".6" />
      {happy ? (
        <g fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round">
          <path d="M14.8 19.6 Q16.2 17.6 17.6 19.6" />
          <path d="M22.4 19.6 Q23.8 17.6 25.2 19.6" />
        </g>
      ) : (
        <>
          <circle cx="16.2" cy="19" r="1.45" fill={INK} />
          <circle cx="23.8" cy="19" r="1.45" fill={INK} />
          <circle cx="16.6" cy="18.5" r=".45" fill="#fff" />
          <circle cx="24.2" cy="18.5" r=".45" fill="#fff" />
        </>
      )}
      <ellipse cx="20" cy="20.9" rx=".85" ry=".55" fill="#ff8a9a" />
      <path d="M18.2 21.8 q.9 1.1 1.8 0 q.9 1.1 1.8 0" fill="none" stroke={INK} strokeWidth=".9" strokeLinecap="round" />
      {chef && (
        <>
          <path d="M12.5 9 V5.5 H27.5 V9Z" fill="#fff" {...line} />
          <path d="M12.5 6 Q9 -1 14.5 -.5 Q17 -5 20 -1.5 Q23 -5 25.5 -.5 Q31 -1 27.5 6Z" fill="#fff" {...line} />
        </>
      )}
      {acc === "bow" && <path d="M27 8 l5 -3 v6Z M27 8 l-4 -4 v8Z" fill="#ff7a9c" {...line} />}
      {acc === "bandana" && <path d="M8.6 13 Q20 3 31.4 13 Q20 9.5 8.6 13Z" fill="#ffcf4d" {...line} />}
    </svg>
  );
}

/** 고양이 귀가 달린 아이스크림 통 */
export function TubSprite({ flavor, size }: { flavor: FlavorIndex; size: number }) {
  const f = FLAVORS[flavor];
  const s = { stroke: INK, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 90 72" width={size} height={size * 0.8} aria-hidden="true" className="shrink-0">
      <path d="M20 30 L23 10 L36 22Z" fill="#fff7e6" strokeWidth="2" {...s} />
      <path d="M70 30 L67 10 L54 22Z" fill="#fff7e6" strokeWidth="2" {...s} />
      <path d="M24 24 L25 15 L31 21Z" fill={PINK_EAR} />
      <path d="M66 24 L65 15 L59 21Z" fill={PINK_EAR} />
      <path d="M14 30 H76 L71 64 Q70 69 64 69 H26 Q20 69 19 64Z" fill="#fff7e6" strokeWidth="2.2" {...s} />
      <path d="M15.5 40 H74.5 L73.6 47 H16.4Z" fill={f.color} opacity=".85" />
      <path d="M20 30 Q21 13 45 12 Q69 13 70 30 Q58 35 45 31 Q32 35 20 30Z" fill={f.color} strokeWidth="2.2" {...s} />
      <ellipse cx="35" cy="19" rx="7" ry="3" fill="#fff" opacity=".5" />
      <circle cx="38" cy="55" r="1.8" fill={INK} />
      <circle cx="52" cy="55" r="1.8" fill={INK} />
      <path d="M42.5 58 q1.25 1.4 2.5 0 q1.25 1.4 2.5 0" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="31" cy="58.5" rx="3" ry="1.6" fill={BLUSH} opacity=".55" />
      <ellipse cx="59" cy="58.5" rx="3" ry="1.6" fill={BLUSH} opacity=".55" />
    </svg>
  );
}

export function ScoopSprite({ flavor, size }: { flavor: FlavorIndex; size: number }) {
  const f = FLAVORS[flavor];
  return (
    <svg viewBox="0 0 20 18" width={size} height={size * 0.9} aria-hidden="true" className="shrink-0">
      <path d="M2 12 Q1 2 10 2 Q19 2 18 12 Q14 15.5 10 13.5 Q6 15.5 2 12Z" fill={f.color} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <ellipse cx="7" cy="6" rx="2.6" ry="1.4" fill="#fff" opacity=".55" />
    </svg>
  );
}

export function ConeSprite({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 20 22" width={size} height={size * 1.1} aria-hidden="true" className="shrink-0">
      <path d="M2 2 L10 20 L18 2Z" fill="#f2bf6e" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M5 6 L14.5 6 M7 11 L12.8 11 M6 2 L12 15 M14 2 L8.5 14" stroke={INK} strokeWidth=".7" opacity=".4" />
    </svg>
  );
}

export function CoinIcon({ size = 18 }: { size?: number }) {
  return (
    // 버튼 안에서도 크기를 지키도록 "size-" 클래스와 인라인 크기를 함께 준다.
    <svg viewBox="-1 -1 18 18" width={size} height={size} aria-hidden="true" className="size-icon shrink-0" style={{ width: size, height: size }}>
      <circle cx="8" cy="8" r="8" fill="#ffcd4a" stroke={INK} strokeWidth="1.4" />
      <circle cx="8" cy="8" r="4.6" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".75" />
    </svg>
  );
}

export function HeartIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" className="shrink-0">
      <path
        d="M8 14 C2 10 0.5 7 2 4.4 C3.6 1.8 6.8 2.4 8 4.8 C9.2 2.4 12.4 1.8 14 4.4 C15.5 7 14 10 8 14Z"
        fill="#ff6b81"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <ellipse cx="5" cy="5.6" rx="1.4" ry="1" fill="#fff" opacity=".7" />
    </svg>
  );
}

export function ClockIcon({ size = 20, left = 1 }: { size?: number; /** 0~1 남은 비율 */ left?: number }) {
  const a = Math.PI * 2 * Math.min(0.999, Math.max(0, left));
  const x = 11 + 9.5 * Math.sin(a);
  const y = 11 - 9.5 * Math.cos(a);
  return (
    <svg viewBox="0 0 22 22" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="11" cy="11" r="9.5" fill="#fff" stroke={INK} strokeWidth="1.6" />
      {left > 0 && <path d={`M11 11 V1.5 A9.5 9.5 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}Z`} fill="#ffb84d" />}
      <circle cx="11" cy="11" r="1.6" fill={INK} />
    </svg>
  );
}

export function TreeSprite({ size }: { size: number }) {
  return (
    <svg viewBox="-28 -32 60 64" width={size} height={size * 1.07} aria-hidden="true">
      <ellipse cx="0" cy="28" rx="20" ry="4" fill="#000" opacity=".1" />
      <rect x="-4" y="10" width="8" height="18" rx="2" fill="#a8744a" stroke={INK} strokeWidth="1.6" />
      <path
        d="M-22 6 Q-26 -14 -10 -18 Q-6 -32 8 -26 Q24 -28 22 -10 Q32 2 18 12 Q6 20 -8 14 Q-24 18 -22 6Z"
        fill="#62b35a"
        stroke={INK}
        strokeWidth="1.8"
      />
      <path d="M-12 -8 q4 -4 8 0 M6 -14 q4 -4 8 0 M0 4 q4 -4 8 0" stroke="#4f9d48" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function BushSprite({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 42 16" width={size} height={(size * 16) / 42} aria-hidden="true">
      <path d="M1 15 q0 -14 12 -12 q8 -10 17 0 q12 -4 11 12Z" fill="#6dbb57" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="14" cy="9" r="1.8" fill="#ff9eb5" />
      <circle cx="28" cy="8" r="1.8" fill="#ffcd4a" />
    </svg>
  );
}
