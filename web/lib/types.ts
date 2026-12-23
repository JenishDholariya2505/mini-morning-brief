export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
}

export type FlagLevel = "critical" | "caution" | "info";

export interface Flag {
  label: string;
  level: FlagLevel;
}

export interface Facts {
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20: number;
  low20: number;
}

export interface DailyClose {
  date: string;
  close: number;
}

export interface BriefCard extends Instrument {
  status: "ready" | "not_enough_history" | "no_trade";
  facts: Facts | null;
  /** The previous 20 days and the brief date, oldest first. */
  closes: DailyClose[];
  flags: Flag[];
  sentence: string;
}

export type ReadyCard = BriefCard & { facts: Facts };

export interface Brief {
  date: string;
  firstDate: string;
  latestDate: string;
  cards: BriefCard[];
}
