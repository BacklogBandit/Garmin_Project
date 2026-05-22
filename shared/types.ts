export type Segment = 'Home' | 'Sleep' | 'Activity' | 'Calendar' | 'Infographic';

export interface ActivityTimeSeries {
  time?: string;
  distance?: number;
  heartRate?: number;
  hr?: number;
  maxHr?: number;
  pace?: number;
  power?: number;
  cadence?: number;
  maxCadence?: number;
  calories?: number;
  speed?: number;
  maxSpeed?: number;
}

export interface ActivityLog {
  id: string; // Keep as string (internally maps to anonymized act-XXXX or raw string)
  activityId?: string; // Schema: activityId
  type: 'Running' | 'Swimming' | 'Gym' | 'Walking' | 'Cardio' | 'Strength' | 'Cycling' | 'Indoor_cardio' | 'Strength_training' | 'Meditation' | 'Lap_swimming';
  activityType?: string; // Schema: activityType
  title: string;
  activityName?: string; // Schema: activityName
  date: string; // YYYY-MM-DD
  Date?: string; // Schema: Date (capitalized)
  timestamp?: number | string; // Schema: timestamp
  duration: string; // Format: "HH:MM:SS" or "MM:SS"
  durationMinutes: number;
  distance?: number; // km
  avgHr: number;
  maxHr: number;
  minHr?: number;
  kcal: number;
  totalKilocalories?: number; // Schema: totalKilocalories
  activeKcal?: number;
  restingKcal?: number;
  relativeEffort?: number;
  aerobicTrainingEffect?: number; // Schema: aerobicTrainingEffect
  anerobicTrainingEffect?: number; // Schema: anerobicTrainingEffect
  vO2MaxValue?: number | null; // Schema: vO2MaxValue
  pace?: string;
  avgCadence?: number;
  maxCadence?: number;
  avgPower?: number;
  maxPower?: number;
  elevationGain?: number;
  timeSeries?: ActivityTimeSeries[];
  hrTimeInZone_0?: number;
  hrTimeInZone_1?: number;
  hrTimeInZone_2?: number;
  hrTimeInZone_3?: number;
  hrTimeInZone_4?: number;
  hrTimeInZone_5?: number;
  hrTimeInZone_6?: number;
}

export interface WellnessData {
  // New Schema Alignment
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // e.g. "Mon"
  totalSteps: number;
  dailyStepGoal: number;
  restingHeartRate: number;
  maxHeartRate: number;
  minHeartRate: number;
  maxAvgHeartRate: number;
  minAvgHeartRate: number;
  totalKilocalories: number;
  userIntensityMinutesGoal: number;
  moderateIntensityMinutes: number;
  vigorousIntensityMinutes: number;
  overallScore: number | null;
  durationScore: number | null;
  remScore: number | null;
  remDurationMinutes: number;
  deepDurationMinutes: number;
  lightDurationMinutes: number;
  hrv: number | null;
  alcoholConsumed: boolean;
  caffeineConsumed: boolean;
  exerciseLogged: boolean;
  sleepStartTimestampGMT: string | null;
  sleepEndTimestampGMT: string | null;
  sleepDuration: number | null;

  // Compatibility fields for current React UI components
  day?: string;
  fullDate?: string;
  steps?: number;
  stepGoal?: number;
  rhr?: number;
  avgHr?: number;
  maxHr?: number;
  minHr?: number;
  sleepScore?: number | null;
  sleepStatus?: 'Poor' | 'Fair' | 'Good' | 'Excellent';
  sleepDuration?: number; // hours
  remDuration?: number; // hours
  caffeineCups?: number;
  hasAlcohol?: boolean;
  caloriesBurned?: number;
  intensityMinutes?: number;
  intensityGoal?: number;
  respirationHigh?: number;
  respirationLow?: number;
  respirationAvg?: number;
  distance?: number; // km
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
  Strength?: number;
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
  id: number;
  title: string;
  chartType: 'Line' | 'Bar' | 'Area' | 'Donut' | 'Pie';
  xAxis: '7D' | '30D' | '3M' | '6M';
  primaryMetric: string;
  secondaryMetric: string;
  overlayMode: 'Line' | 'Bar' | 'Scatter' | 'None';
  category: 'Activity Mix' | 'Sleep Stages' | 'Intensity Distribution';
  pinToHome: boolean;
}

export interface RacePredictions {
  time5K: number;
  time10K: number;
  timeHalf: number;
  timeMarathon: number;
}
