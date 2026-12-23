import { Instrument } from '../instruments/instrument.js';

/** One trading day. Prices are in paise so that the rules use whole numbers. */
export interface DailyBar {
  date: string;
  closePaise: number;
  volume: number;
}

export interface StockHistory extends Instrument {
  /** Oldest first. */
  bars: DailyBar[];
}

export type FlagLevel = 'critical' | 'caution' | 'info';

export interface Flag {
  label: string;
  level: FlagLevel;
}

/** Prices are in rupees. Percentages and ratios are not rounded. */
export interface Facts {
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20: number;
  low20: number;
}

/** A price in rupees for the chart on a card. */
export interface DailyClose {
  date: string;
  close: number;
}

export type CardStatus = 'ready' | 'not_enough_history' | 'no_trade';

export interface BriefCard extends Instrument {
  status: CardStatus;
  /** Null unless the status is "ready". */
  facts: Facts | null;
  /** The previous 20 days and the brief date, oldest first. */
  closes: DailyClose[];
  flags: Flag[];
  sentence: string;
}

export interface Brief {
  date: string;
  firstDate: string;
  latestDate: string;
  cards: BriefCard[];
}
