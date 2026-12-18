/** 재료 아이콘. 8×8 문자 격자로 그린 픽셀 그림(이미지 파일 없음). */
const PALETTE: Record<string, string> = {
  k: "#5a3a22",
  w: "#fffaf0",
  c: "#fff1c9",
  y: "#ffd35a",
  o: "#e8a64a",
  r: "#e84a5f",
  p: "#ff8fb3",
  b: "#8a5a3c",
  d: "#4a2c1a",
  g: "#6bbf4a",
  G: "#3f8f3a",
  l: "#d0efb4",
  s: "#8fd3ff",
  m: "#f5c542",
};

const ICONS: Record<string, readonly string[]> = {
  milk: ["..kkkk..", ".kssssk.", "kkkkkkkk", "kwwwwwwk", "kwwssswk", "kwwssswk", "kwwwwwwk", ".kkkkkk."],
  cream: ["...ww...", "..wwww..", ".wwwwww.", "..wwww..", ".wwwwww.", "kkkkkkkk", ".kccccck", "..kkkk.."],
  vanilla: [".......d", "......db", ".....db.", "....db..", "...db.w.", "..db.www", ".db...w.", "db......"],
  jam: [".kkkkkk.", ".kddddk.", "kkkkkkkk", "krrrrrrk", "krrwrrrk", "krrrrrrk", "krrrrrrk", ".kkkkkk."],
  choco: ["kkkkkkkk", "kddbddbk", "kbbbbbbk", "kddbddbk", "kbbbbbbk", "kddbddbk", "kbbbbbbk", "kkkkkkkk"],
  matcha: ["........", "..gGgg..", ".gggGgg.", "kkkkkkkk", "kllllllk", ".kllllk.", "..kkkk..", "........"],
  sprinkle: ["r...y...", ".rr..yy.", "...pp...", "b.......", ".bb..gg.", "....s...", ".p....rr", "..gg...."],
  cookie: ["..kkkk..", ".koooook", "kooddook", "kooooook", "kodooook", "kooooodk", ".koooook", "..kkkk.."],
  gold: ["...m....", "..mmm...", ".mmymm..", "..mmm.m.", ".m...mmm", "mmm...m.", ".m......", "........"],
  mascarpone: [".kkkkkk.", "kwwwwwwk", "kkkkkkkk", "kwwwwwwk", "kwyyyywk", "kwwwwwwk", "kwwwwwwk", ".kkkkkk."],
  "golden-cream": ["...mm...", "..mmmm..", ".mmyymm.", "..mmmm..", ".mmmmmm.", "kkkkkkkk", ".kyyyyk.", "..kkkk.."],
  strawberry: ["...GG...", "..GGGG..", ".rrrrrr.", "rrrwrrrr", "rrrrrrrr", ".rrwrrr.", "..rrrr..", "...rr..."],
  uji: [".kkkkkk.", "kGGGGGGk", "kGllllGk", "kGlGGlGk", "kGllllGk", "kGGGGGGk", "kGGGGGGk", ".kkkkkk."],
  macadamia: ["..kkkk..", ".kyyyyk.", "kyywyyyk", "kyyyyyyk", "kyyyyoyk", "kyyyyyyk", ".kyyyyk.", "..kkkk.."],
  crystal: ["..kkkk..", ".kswwsk.", "ksswwssk", ".ksswsk.", "..ksssk.", "...kssk.", "....kk..", "........"],
};

export function IngredientIcon({ id, px = 4 }: { id: string; px?: number }) {
  const rows = ICONS[id];
  if (!rows) return null;
  return (
    <svg
      viewBox="0 0 8 8"
      width={8 * px}
      height={8 * px}
      // 버튼 안에서 shadcn이 svg를 16px로 줄이지 않도록 "size-" 가 들어간 클래스를 붙인다.
      className="size-icon shrink-0"
      style={{ width: 8 * px, height: 8 * px }}
      shapeRendering="crispEdges"
      aria-hidden="true"
      data-icon={id}
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          PALETTE[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={PALETTE[ch]} /> : null,
        ),
      )}
    </svg>
  );
}
