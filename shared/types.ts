export type Segment = 'Home' | 'Sleep' | 'Activity' | 'Calendar' | 'Infographic';

export interface ActivityTimeSeries {
  time: string;
  heartRate: number;
  pace?: number;
  power?: number;
  cadence?: number;
  calories?: number;
}

export interface ActivityLog {
  id: string;
  type: 'Running' | 'Swimming' | 'Gym' | 'Walking' | 'Cardio' | 'Strength';
  title: string;
  date: string;
  duration: string; // "36:16"
  durationMinutes: number;
  distance?: number; // km
  avgHr: number;
  maxHr: number;
  minHr: number;
  kcal: number;
  activeKcal: number;
  restingKcal: number;
  relativeEffort: number;
  pace?: string; // "6:59 /km"
  avgCadence?: number;
  maxCadence?: number;
  avgPower?: number;
  maxPower?: number;
  elevationGain?: number;
  timeSeries: ActivityTimeSeries[];
}

export interface WellnessData {
  day: string;
  date: string;
  fullDate?: string;
  steps: number;
  stepGoal: number;
  rhr: number;
  maxHr: number;
  minHr: number;
  avgHr?: number;
  hrv?: number;
  sleepScore?: number;
  sleepStatus?: 'Poor' | 'Fair' | 'Good' | 'Excellent';
  sleepDuration?: number; // in hours
  remDuration?: number; // in hours
  caffeineCups?: number;
  hasAlcohol?: boolean;
  caloriesBurned: number;
  intensityMinutes: number;
  intensityGoal: number;
  respirationHigh?: number;
  respirationLow?: number;
  respirationAvg?: number;
  distance?: number; // in km
  activityType?: 'Running' | 'Swimming' | 'Gym' | 'Cycling' | 'Walking' | 'Cardio';
  bedtimeHour?: number;
  wakeTimeHour?: number;
  recoveryScore?: number;
}

export interface ActivityStacked {
  day: string;
  Running: number;
  Cycling: number;
  Gym: number;
  Swimming: number;
  Walking: number;
  Cardio: number;
}

export interface HistoricalWeek {
  week: string;
  avgScore: number;
  avgDuration: number;
  peakRhr: number;
}

export type MonthName = 'january' | 'february' | 'march' | 'april' | 'may' | 'june' | 'july' | 'august' | 'september' | 'october' | 'november' | 'december';
export type Period = `${MonthName} ${number}`;

export type SleepDayComparison = {
  day: string;
} & Partial<Record<Period, number>>;

export interface MetricDefinition {
  id: keyof WellnessData | string;
  label: string;
  color: string;
}

export interface InfographicConfig {
  title: string;
  chartType: 'Line' | 'Bar' | 'Area' | 'Donut' | 'Pie';
  xAxis: '7D' | '30D' | '3M' | '6M';
  primaryMetric: string;
  secondaryMetric: string;
  overlayMode: 'Line' | 'Bar' | 'Scatter';
  category: 'Activity Mix' | 'Sleep Stages' | 'Intensity Distribution';
  pinToHome: boolean;
}

export interface RacePredictions {
  time5K: number;
  time10K: number;
  timeHalf: number;
  timeMarathon: number;
}
