import { WellnessData, InfographicConfig, MetricDefinition } from '../shared/types';
import { CATEGORIES } from './categories';

export const METRIC_OPTIONS: MetricDefinition[] = [
  { id: 'steps', label: 'Steps', color: 'bg-sky-200' },
  { id: 'stepGoal', label: 'Step Goal', color: 'bg-indigo-200' },
  { id: 'rhr', label: 'Resting Heart Rate', color: 'bg-rose-200' },
  { id: 'avgHr', label: 'Avg Heart Rate', color: 'bg-rose-100' },
  { id: 'maxHr', label: 'Max Heart Rate', color: 'bg-rose-300' },
  { id: 'minHr', label: 'Min Heart Rate', color: 'bg-rose-50' },
  { id: 'hrv', label: 'HRV', color: 'bg-purple-300' },
  { id: 'sleepScore', label: 'Sleep Score', color: 'bg-purple-200' },
  { id: 'sleepDuration', label: 'Sleep Duration', color: 'bg-indigo-100' },
  { id: 'remDuration', label: 'REM Sleep', color: 'bg-indigo-300' },
  { id: 'caloriesBurned', label: 'Calories Burned', color: 'bg-orange-200' },
  { id: 'intensityMinutes', label: 'Intensity Minutes', color: 'bg-amber-200' },
  { id: 'intensityGoal', label: 'Intensity Goal', color: 'bg-amber-100' },
  { id: 'respirationAvg', label: 'Avg Respiration', color: 'bg-teal-200' },
  { id: 'respirationHigh', label: 'Peak Respiration', color: 'bg-teal-400' },
  { id: 'respirationLow', label: 'Low Respiration', color: 'bg-teal-50' },
  { id: 'caffeineCups', label: 'Morning Caffeine', color: 'bg-stone-200' },
  { id: 'hasAlcohol', label: 'Alcohol Consumption', color: 'bg-rose-300' },
  { id: 'distance', label: 'Distance', color: 'bg-emerald-200' },
  { id: 'bedtimeHour', label: 'Bedtime Hour', color: 'bg-slate-200' },
  { id: 'wakeTimeHour', label: 'Wake Time Hour', color: 'bg-yellow-100' }
];

export const CHART_TYPES = ['Line', 'Bar', 'Area', 'Donut', 'Pie'] as const;
export const TIME_HORIZONS = ['7D', '30D', '3M', '6M'] as const;

export const DEFAULT_CONFIG: InfographicConfig = {
  id: 0,
  title: 'Biometric Correlation Study',
  chartType: 'Line',
  xAxis: '7D',
  primaryMetric: 'Steps',
  secondaryMetric: 'Resting Heart Rate',
  overlayMode: 'Line',
  category: 'Activity Mix',
  pinToHome: false
};

export const SYSTEM_CHARTS_CONFIG: Record<string, Partial<InfographicConfig>> = {
  'home-sleep': {
    title: 'Sleep Performance Deep Dive',
    chartType: 'Line',
    primaryMetric: 'Sleep Score',
    secondaryMetric: 'Resting Heart Rate',
    category: 'Sleep Stages'
  },
  'sleep-tracker': {
    title: 'Sleep Performance Deep Dive',
    chartType: 'Line',
    primaryMetric: 'Sleep Score',
    secondaryMetric: 'Resting Heart Rate',
    category: 'Sleep Stages'
  },
  'home-cardiac': {
    title: 'Cardiac Efficiency Trends',
    chartType: 'Area',
    primaryMetric: 'Avg Heart Rate',
    secondaryMetric: 'Resting Heart Rate'
  },
  'home-intensity': {
    title: 'Intensity Analysis',
    chartType: 'Donut',
    primaryMetric: 'Intensity Minutes',
    category: 'Intensity Distribution'
  },
  'home-activity': {
    title: 'Activity Mix Analysis',
    chartType: 'Pie',
    xAxis: '30D',
    category: 'Activity Mix'
  },
  'calendar-activity': {
    title: 'Activity Mix Analysis',
    chartType: 'Pie',
    xAxis: '30D',
    category: 'Activity Mix'
  },
  'sleep-comparison': {
    title: 'Sleep Quality Comparison',
    chartType: 'Area',
    xAxis: '30D',
    primaryMetric: 'Sleep Score',
    secondaryMetric: 'Resting Heart Rate',
    category: 'Sleep Stages'
  },
  'sleep-consistency': {
    title: 'Schedule Consistency',
    chartType: 'Bar',
    primaryMetric: 'Bedtime Hour',
    secondaryMetric: 'Wake Time Hour',
    category: 'Sleep Stages'
  }
};

export const COLORS = {
  blue: "#7dd3fc",    // Pastel Blue
  cycling: "#fda4af", // Pastel Rose
  gym: "#93c5fd",    // Pastel Indigo
  swimming: "#fdba74", // Pastel Orange
  walking: "#bef264",  // Pastel Lime
  other: "#d8b4fe",   // Pastel Purple
  green: "#86efac",   // Pastel Green
  purple: "#d8b4fe",
  rose: "#fda4af",
  run: "#fda4af",     // Added
  walk: "#bef264",    // Added
  amber: "#fde047",   // Pastel Yellow
  orange: "#fdba74",
  maroon: "#be123c",
  brightRed: "#ef4444",
  grid: "#f1f5f9",
  text: "#64748b"
};

export const getActivityColor = (type: string) => {
  switch (type) {
    case 'Running': return COLORS.rose;
    case 'Swimming': return COLORS.blue;
    case 'Gym': return COLORS.amber;
    case 'Cardio': return COLORS.orange;
    default: return COLORS.blue;
  }
};

export const formatTime = (decimalHour: number) => {
  const h = Math.floor(decimalHour) % 24;
  const m = Math.round((decimalHour % 1) * 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${m < 10 ? '0' + m : m} ${ampm}`;
};

export const formatTickTime = (h: number) => {
  const hr = Math.floor(h) % 24;
  const ampm = hr >= 12 ? 'p' : 'a';
  const displayH = hr % 12 === 0 ? 12 : hr % 12;
  return `${displayH}${ampm}`;
};

export const METRIC_KEY_MAP: Record<string, string> = METRIC_OPTIONS.reduce((acc, m) => ({
  ...acc,
  [m.label]: m.id as string
}), {});
