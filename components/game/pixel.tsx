import { FLAVORS, type FlavorIndex } from "@/lib/game/flavors";

type Palette = Record<string, string>;

/** 문자 격자로 그린 픽셀 그림. 이미지 파일 없이 SVG rect로 그린다. */
function Sprite({ rows, palette, px }: { rows: readonly string[]; palette: Palette; px: number }) {
  const width = rows[0].length;
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * px}
      height={rows.length * px}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          palette[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[ch]} /> : null,
        ),
      )}
    </svg>
  );
}

const CUSTOMER = [
  "...HHHH...",
  "..HHHHHH..",
  "..HSSSSH..",
  "..SESSES..",
  "..SSSSSS..",
  "...SSSS...",
  "..TTTTTT..",
  ".TTTTTTTT.",
  ".STTTTTTS.",
  ".STTTTTTS.",
  "..TTTTTT..",
  "..PPPPPP..",
  "..PP..PP..",
  "..BB..BB..",
];
const LOOKS = [
  { H: "#5a3418", T: "#4a90d9", P: "#3a4a7a" },
  { H: "#d9d9d9", T: "#d96aa0", P: "#6a4a6a" },
  { H: "#e0a030", T: "#e0483f", P: "#4a4a4a" },
  { H: "#2a2a2a", T: "#3f9e5a", P: "#7a5a3a" },
  { H: "#a0522d", T: "#f2b632", P: "#4a3a6a" },
];

export function CustomerSprite({ look, px, headOnly }: { look: number; px: number; headOnly?: boolean }) {
  const colors = LOOKS[look % LOOKS.length];
  return (
    <Sprite
      rows={headOnly ? CUSTOMER.slice(0, 6) : CUSTOMER}
      palette={{ ...colors, S: "#f6c9a0", E: "#2a1a10", B: "#3a2a1a" }}
      px={px}
    />
  );
}

const TUB = [
  "..FFFFFFFFFFFF..",
  ".FFfffFFFFFFFFF.",
  ".FFFFFFFFFFFFFF.",
  "RRRRRRRRRRRRRRRR",
  "WWWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWW",
  "WBBBBBBBBBBBBBBW",
  "WBBBBBBBBBBBBBBW",
  "WWWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWW",
  "DDDDDDDDDDDDDDDD",
];
const SCOOP = ["..FFFF..", ".FFfFFF.", "FFfFFFFF", "FFFFFFFF", "FFFFFFFF", ".FFFFFF."];
const CONE = ["CCcCCcCC", ".CCcCCC.", "..CCcC..", "...CC..."];

export function TubSprite({ flavor, px }: { flavor: FlavorIndex; px: number }) {
  const f = FLAVORS[flavor];
  return (
    <Sprite
      rows={TUB}
      palette={{ F: f.color, f: f.light, B: f.color, W: "#fffdf0", R: "#b9b3a4", D: "#7a4a2a" }}
      px={px}
    />
  );
}

export function ScoopSprite({ flavor, px }: { flavor: FlavorIndex; px: number }) {
  const f = FLAVORS[flavor];
  return <Sprite rows={SCOOP} palette={{ F: f.color, f: f.light }} px={px} />;
}

export function ConeSprite({ px }: { px: number }) {
  return <Sprite rows={CONE} palette={{ C: "#e0a85c", c: "#c98a3c" }} px={px} />;
}

const TREE = [
  "....GGGG....",
  "..GGGGGGGG..",
  ".GGgGGGGGGG.",
  ".GGGGGGgGGG.",
  "GGGGGGGGGGGG",
  "GGgGGGGGGgGG",
  ".GGGGGGGGGG.",
  "..GGGGGGGG..",
  ".....TT.....",
  ".....TT.....",
  ".....TT.....",
];
const BUSH = ["..GGGGGG..", ".GGRGGGGG.", "GGGGGGRGGG", "GRGGGGGGGG", ".GGGGRGGG."];

export function TreeSprite({ px }: { px: number }) {
  return <Sprite rows={TREE} palette={{ G: "#2f8f3a", g: "#47b04e", T: "#7a4a2a" }} px={px} />;
}

export function BushSprite({ px }: { px: number }) {
  return <Sprite rows={BUSH} palette={{ G: "#3a9a44", R: "#e0483f" }} px={px} />;
}
