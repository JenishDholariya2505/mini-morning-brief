import { LEVEL_NAMES } from "@/lib/flags";
import type { Flag, FlagLevel } from "@/lib/types";

const LEVEL_STYLES: Record<FlagLevel, string> = {
  critical: "bg-critical text-on-critical",
  caution: "bg-caution-soft text-caution",
  info: "bg-info-soft text-info",
};

export function FlagBadge({ flag }: { flag: Flag }) {
  return (
    <li className={`rounded px-2 py-1 text-xs ${LEVEL_STYLES[flag.level]}`}>
      <span className="font-semibold">{LEVEL_NAMES[flag.level]}:</span>{" "}
      {flag.label}
    </li>
  );
}
