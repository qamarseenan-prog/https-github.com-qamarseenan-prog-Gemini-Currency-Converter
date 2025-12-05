export interface Currency {
  code: string;
  name: string;
  flag: string;
}

export interface ConversionRate {
  rate: number;
  lastUpdated: string;
  note?: string;
}

export interface TrendPoint {
  date: string;
  rate: number;
}

export interface TrendData {
  points: TrendPoint[];
  analysis: string;
}

export enum AppTab {
  CONVERTER = 'CONVERTER',
  INSIGHTS = 'INSIGHTS',
}
