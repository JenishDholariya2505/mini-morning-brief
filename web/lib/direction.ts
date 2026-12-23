export type Direction = "up" | "down" | "unchanged";

export function changeDirection(percent: number): Direction {
  if (percent === 0) return "unchanged";
  return percent > 0 ? "up" : "down";
}

export const TEXT_STYLES: Record<Direction, string> = {
  up: "text-up",
  down: "text-down",
  unchanged: "text-muted",
};
