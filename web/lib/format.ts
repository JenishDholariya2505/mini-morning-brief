const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatPrice(value: number): string {
  return rupees.format(value);
}

/** "2026-12-17" becomes "17 Dec 2026". */
export function formatDate(isoDate: string): string {
  return longDate.format(new Date(`${isoDate}T00:00:00Z`));
}

/** "2026-12-17" becomes "17 Dec". */
export function formatShortDate(isoDate: string): string {
  return shortDate.format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatRatio(value: number): string {
  return `${value.toFixed(2)}×`;
}

export function formatChange(percent: number): string {
  if (percent === 0) return "0.00%";
  const rounded = Math.abs(percent).toFixed(2);
  // A tiny move is not zero, so it must not look like zero.
  const size = rounded === "0.00" ? "<0.01%" : `${rounded}%`;
  return percent > 0 ? `▲ ${size}` : `▼ ${size}`;
}
