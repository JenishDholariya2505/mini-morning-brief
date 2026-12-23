import { changeDirection, TEXT_STYLES } from "@/lib/direction";
import { formatChange } from "@/lib/format";

export function Change({ percent }: { percent: number }) {
  return (
    <span className={`font-semibold ${TEXT_STYLES[changeDirection(percent)]}`}>
      {formatChange(percent)}
    </span>
  );
}
