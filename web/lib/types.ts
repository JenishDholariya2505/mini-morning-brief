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

export interface BriefCard extends Instrument {
  status: "ready" | "not_enough_history" | "no_trade";
  facts: Facts | null;
  flags: Flag[];
  sentence: string;
}

export interface Brief {
  date: string;
  firstDate: string;
  latestDate: string;
  cards: BriefCard[];
}
