import { WellnessData, ActivityLog, HistoricalWeek, ActivityStacked, SleepDayComparison } from './types';

const generateTimeSeries = (minutes: number, type: 'Running' | 'Gym' | 'Walking', totalDistance?: number) => {
  let cumulativeDistance = 0;
  const distancePerPoint = totalDistance ? totalDistance / minutes : 0;

  return Array.from({ length: minutes }, (_, i) => {
    cumulativeDistance += distancePerPoint;
    const time = `${Math.floor(i / 10)}:${(i % 10) * 6}`;
    const heartRate = type === 'Running' ? 140 + Math.random() * 40 : type === 'Gym' ? 100 + Math.random() * 30 : 90 + Math.random() * 20;
    const pace = type === 'Running' ? 6 + Math.random() : type === 'Walking' ? 9 + Math.random() : undefined;
    const power = type === 'Gym' ? 150 + Math.random() * 100 : undefined;
    const cadence = type === 'Running' ? 160 + Math.random() * 10 : undefined;
    const calories = (heartRate / 100) * 10; // dummy calc
    
    return { 
      time, 
      heartRate, 
      pace, 
      power, 
      cadence, 
      calories,
      distance: Number(cumulativeDistance.toFixed(2))
    };
  });
};

export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'act-1',
    type: 'Running',
    title: 'Afternoon Run',
    date: 'Fri, 5/1/2026',
    duration: '36:16',
    durationMinutes: 36,
    distance: 5.19,
    avgHr: 164,
    maxHr: 185,
    minHr: 120,
    kcal: 455,
    activeKcal: 405,
    restingKcal: 50,
    relativeEffort: 83,
    pace: '6:59 /km',
    avgCadence: 165,
    maxCadence: 172,
    elevationGain: 4,
    timeSeries: generateTimeSeries(36, 'Running', 5.19)
  },
  {
    id: 'act-2',
    type: 'Gym',
    title: 'Afternoon Workout',
    date: 'Sat, 5/2/2026',
    duration: '48:37',
    durationMinutes: 48,
    avgHr: 125,
    maxHr: 155,
    minHr: 95,
    kcal: 320,
    activeKcal: 260,
    restingKcal: 60,
    relativeEffort: 23,
    avgPower: 185,
    maxPower: 240,
    timeSeries: generateTimeSeries(48, 'Gym', 0)
  },
  {
    id: 'act-3',
    type: 'Walking',
    title: 'Night Walk',
    date: 'Sat, 5/2/2026',
    duration: '22:55',
    durationMinutes: 23,
    distance: 1.45,
    avgHr: 95,
    maxHr: 110,
    minHr: 80,
    kcal: 110,
    activeKcal: 80,
    restingKcal: 30,
    relativeEffort: 2,
    pace: '15:48 /km',
    timeSeries: generateTimeSeries(23, 'Walking', 1.45)
  },
  {
    id: 'act-4',
    type: 'Running',
    title: 'Evening Run',
    date: 'Tue, 5/5/2026',
    duration: '50:02',
    durationMinutes: 50,
    distance: 7.67,
    avgHr: 152,
    maxHr: 175,
    minHr: 115,
    kcal: 680,
    activeKcal: 610,
    restingKcal: 70,
    relativeEffort: 152,
    pace: '6:31 /km',
    avgCadence: 168,
    elevationGain: 24,
    timeSeries: generateTimeSeries(50, 'Running', 7.67)
  }
];

export const mockWellnessData: WellnessData[] = Array.from({ length: 31 }, (_, i) => {
  const dayIndex = (i + 4) % 7; // May 1, 2026 is Friday (5), but starting from May 04 (Mon) in original data
  // Let's just generate for May 2026. May 1 is Friday.
  const date = i + 1;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[new Date(2026, 4, date).getDay()];
  
  // Deterministic but varying data
  const baseScore = 65 + (Math.sin(i * 0.5) * 15) + (date % 5 === 0 ? 10 : 0);
  const baseRhr = 58 + (Math.cos(i * 0.4) * 5) + (date % 7 === 0 ? 5 : 0);
  
  return {
    day: dayName,
    date: `May ${date < 10 ? '0' + date : date}`,
    fullDate: `2026-05-${date < 10 ? '0' + date : date}`,
    steps: 8000 + (Math.random() * 5000),
    stepGoal: 10000,
    rhr: Math.round(baseRhr),
    maxHr: 160 + (Math.random() * 20),
    minHr: 50 + (Math.random() * 10),
    avgHr: 70 + (Math.random() * 15),
    hrv: 40 + (Math.random() * 25),
    sleepScore: Math.round(Math.min(100, Math.max(0, baseScore))),
    sleepStatus: baseScore > 85 ? 'Excellent' : baseScore > 75 ? 'Good' : baseScore > 65 ? 'Fair' : 'Poor',
    sleepDuration: 6 + (Math.random() * 3),
    remDuration: 1 + (Math.random() * 1.5),
    caffeineCups: Math.floor(Math.random() * 4),
    hasAlcohol: i % 7 === 4 || i % 7 === 5, // Fri/Sat
    caloriesBurned: 2000 + (Math.random() * 1000),
    intensityMinutes: 15 + (Math.random() * 50),
    intensityGoal: 150,
    respirationHigh: 18 + (Math.random() * 2),
    respirationLow: 11 + (Math.random() * 2),
    respirationAvg: 14 + (Math.random() * 2),
    distance: i % 3 === 0 ? 5 + (Math.random() * 10) : 0,
    activityType: i % 3 === 0 ? (['Running', 'Cycling', 'Swimming', 'Gym', 'Walking', 'Cardio'][Math.floor(Math.random() * 6)] as any) : 'Cardio',
    bedtimeHour: 22 + (Math.random() * 3), // 10 PM to 1 AM
    wakeTimeHour: 6 + (Math.random() * 3), // 6 AM to 9 AM
  };
}) as WellnessData[];

export const mockActivityStacked: ActivityStacked[] = [
  { day: 'Mon', Running: 45, Cycling: 0, Gym: 0, Swimming: 0, Walking: 10, Cardio: 0 },
  { day: 'Tue', Running: 0, Cycling: 30, Gym: 0, Swimming: 0, Walking: 15, Cardio: 0 },
  { day: 'Wed', Running: 0, Cycling: 0, Gym: 60, Swimming: 0, Walking: 5, Cardio: 5 },
  { day: 'Thu', Running: 0, Cycling: 20, Gym: 0, Swimming: 20, Walking: 10, Cardio: 0 },
  { day: 'Fri', Running: 50, Cycling: 0, Gym: 0, Swimming: 0, Walking: 20, Cardio: 0 },
  { day: 'Sat', Running: 0, Cycling: 0, Gym: 45, Swimming: 0, Walking: 30, Cardio: 10 },
  { day: 'Sun', Running: 0, Cycling: 0, Gym: 0, Swimming: 30, Walking: 25, Cardio: 0 },
];

export const mockSleepComparison: SleepDayComparison[] = [
  { day: 'Mon', march: 65, april: 72 },
  { day: 'Tue', march: 62, april: 68 },
  { day: 'Wed', march: 68, april: 81 },
  { day: 'Thu', march: 70, april: 78 },
  { day: 'Fri', march: 58, april: 65 },
  { day: 'Sat', march: 82, april: 90 },
  { day: 'Sun', march: 78, april: 85 },
];
