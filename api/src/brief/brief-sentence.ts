import { Facts } from './brief.types.js';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

export function factsSentence(symbol: string, facts: Facts): string {
  const close = rupees.format(facts.close);
  const change = describeChange(facts.dayChangePercent);
  const ratio = facts.volumeRatio.toFixed(1);
  return `${symbol} closed at ${close}, ${change}, on ${ratio} times its 20-day average volume.`;
}

export function notEnoughHistorySentence(
  symbol: string,
  days: number,
  requiredDays: number,
): string {
  return `${symbol} has ${days} trading days of data, and the brief needs ${requiredDays}.`;
}

export function noTradeSentence(symbol: string, lastDate: string): string {
  return `${symbol} has no price for this date. Its last trading day was ${lastDate}.`;
}

function describeChange(percent: number): string {
  if (percent === 0) return 'unchanged';
  const direction = percent > 0 ? 'up' : 'down';
  const size = Math.abs(percent).toFixed(2);
  // "up 0.00%" would contradict itself.
  return size === '0.00'
    ? `${direction} less than 0.01%`
    : `${direction} ${size}%`;
}
