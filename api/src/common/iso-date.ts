export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // JavaScript turns 2026-02-30 into 2 March, so compare with the input.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
