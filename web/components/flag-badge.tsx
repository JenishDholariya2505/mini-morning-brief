import type { Flag, FlagLevel } from "@/lib/types";

const LEVEL_STYLES: Record<FlagLevel, string> = {
  critical: "bg-critical-soft text-critical",
  caution: "bg-caution-soft text-caution",
  info: "bg-info-soft text-info",
};

const LEVEL_NAMES: Record<FlagLevel, string> = {
  critical: "Critical",
  caution: "Caution",
  info: "Info",
};

export function FlagBadge({ flag }: { flag: Flag }) {
  return (
    <li className={`rounded px-2 py-1 text-sm ${LEVEL_STYLES[flag.level]}`}>
      <span className="font-semibold">{LEVEL_NAMES[flag.level]}:</span>{" "}
      {flag.label}
    </li>
  );
}
