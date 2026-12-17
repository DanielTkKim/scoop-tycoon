export type FlavorIndex = 0 | 1 | 2;
export type Counts = [number, number, number];

export const FLAVORS = [
  { name: "딸기", color: "#ff8fb3", light: "#ffd0e0" },
  { name: "초코", color: "#8a5a3c", light: "#c69470" },
  { name: "말차", color: "#8fcf6a", light: "#d0efb4" },
] as const;
