import type { BriefCard, FlagLevel } from "./types";

export type CardLevel = FlagLevel | "none";

/** Highest level first, the same order as the cards. */
export const CARD_LEVELS: CardLevel[] = ["critical", "caution", "info", "none"];

export const LEVEL_NAMES: Record<CardLevel, string> = {
  critical: "Critical",
  caution: "Caution",
  info: "Info",
  none: "No flags",
};

export function highestLevel(card: BriefCard): CardLevel {
  return (
    CARD_LEVELS.find((level) =>
      card.flags.some((flag) => flag.level === level),
    ) ?? "none"
  );
}
