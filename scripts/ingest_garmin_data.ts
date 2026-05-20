import * as fs from 'fs';
import * as path from 'path';

// --- Paths ---
const BASE_DATA_DIR = '/Users/samar/Desktop/JS_Learning/Antigravity01/Garmin_project/JSON Data Available/DI_CONNECT';
const DB_FILE = path.join(process.cwd(), 'data/garmin_db.json');
const OUTPUT_FILE = path.join(process.cwd(), 'src/mockData.ts');

// --- Helper Functions ---
const findLatestFile = (dir: string, suffix: string) => {
  try {
    const files = fs.readdirSync(dir);
    const matched = files.filter(f => f.endsWith(suffix)).sort().reverse();
    return matched.length > 0 ? path.join(dir, matched[0]) : null;
  } catch (e) {
    console.warn(`Directory not found: ${dir}`);
    return null;
  }
};

const readJson = (filePath: string | null) => {
  if (!filePath) return [];
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    console.warn(`Could not read file: ${filePath}`);
    return [];
  }
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return {
    day: d.toLocaleDateString('en-US', { weekday: 'short' }),
    date: dateStr, // Keep format as YYYY-MM-DD
    fullDate: d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  };
};

const getSleepStatus = (score: number) => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Good';
  if (score >= 60) return 'Fair';
  return 'Poor';
};

// --- Ingestion Logic ---

async function main() {
  console.log('🚀 Starting Smart Garmin Data Ingestion...');

  // 0. Locate Latest Files
  const sleepFile = findLatestFile(path.join(BASE_DATA_DIR, 'DI-Connect-Wellness'), '_sleepData.json');
  const healthFile = findLatestFile(path.join(BASE_DATA_DIR, 'DI-Connect-Wellness'), '_healthStatusData.json');
  const udsFile = findLatestFile(path.join(BASE_DATA_DIR, 'DI-Connect-Aggregator'), 'UDSFile_2026-01-17_2026-04-27.json'); // Keep this specific for now or find latest
  const activitiesFile = findLatestFile(path.join(BASE_DATA_DIR, 'DI-Connect-Fitness'), '_summarizedActivities.json');
  const lifestyleFile = path.join(BASE_DATA_DIR, 'DI-Connect-Wellness/143334345_LifestyleLogging.json');

  console.log(`📂 Using Sleep: ${path.basename(sleepFile || 'Not Found')}`);
  console.log(`📂 Using Activities: ${path.basename(activitiesFile || 'Not Found')}`);

  // 1. Load Data
  const sleepRaw = readJson(sleepFile);
  const healthRaw = readJson(healthFile);
  const udsRaw = readJson(udsFile);
  const activitiesRaw = readJson(activitiesFile)[0]?.summarizedActivitiesExport || [];
  const lifestyleRaw = readJson(lifestyleFile)[0]?.dailyLogList || [];

  // 2. Load Existing DB (Source of Truth)
  let db: { wellness: Record<string, any>, activities: Record<string, any> } = { wellness: {}, activities: {} };
  if (fs.existsSync(DB_FILE)) {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  }

  // Prep lookup sets/maps
  const activityDates = new Set<string>();
  activitiesRaw.forEach((act: any) => {
    if (act.startTimeLocal) {
      const dateStr = new Date(act.startTimeLocal).toISOString().split('T')[0];
      activityDates.add(dateStr);
    }
  });

  const lifestyleMap = new Map();
  lifestyleRaw.forEach((log: any) => {
    if (log.calendarDate) {
      const [y, m, d] = log.calendarDate;
      const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      
      if (!lifestyleMap.has(dateKey)) {
        lifestyleMap.set(dateKey, { alcohol: false, caffeine: false });
      }
      const data = lifestyleMap.get(dateKey);
      if (log.behaviourName === 'Alcohol') {
        data.alcohol = log.status === 'YES';
      }
      if (log.behaviourName === 'Morning Caffeine') {
        data.caffeine = log.status === 'YES';
      }
    }
  });

  // 3. Process & Merge (The "Smart" part)
  
  // A. Process UDS (Daily Summaries)
  udsRaw.forEach((day: any) => {
    const date = day.calendarDate;
    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
    const lifestyle = lifestyleMap.get(date) || { alcohol: false, caffeine: false };
    const exerciseLogged = activityDates.has(date);

    db.wellness[date] = {
      ...(db.wellness[date] || {}),
      date,
      dayOfWeek,
      totalSteps: day.totalSteps || 0,
      dailyStepGoal: day.dailyStepGoal || 10000,
      restingHeartRate: day.restingHeartRate || 0,
      maxHeartRate: day.maxHeartRate || 0,
      minHeartRate: day.minHeartRate || 0,
      maxAvgHeartRate: day.maxAvgHeartRate || day.maxHeartRate || 0,
      minAvgHeartRate: day.minAvgHeartRate || day.minHeartRate || 0,
      totalKilocalories: day.totalKilocalories || 0,
      userIntensityMinutesGoal: day.userIntensityMinutesGoal || 150,
      moderateIntensityMinutes: day.moderateIntensityMinutes || 0,
      vigorousIntensityMinutes: day.vigorousIntensityMinutes || 0,
      overallScore: null,
      durationScore: null,
      remScore: null,
      remDurationMinutes: 0,
      deepDurationMinutes: 0,
      lightDurationMinutes: 0,
      hrv: null,
      alcoholConsumed: lifestyle.alcohol,
      caffeineConsumed: lifestyle.caffeine,
      exerciseLogged,

      // Compatibility
      day: dayOfWeek,
      fullDate: date,
      steps: day.totalSteps || 0,
      stepGoal: day.dailyStepGoal || 10000,
      rhr: day.restingHeartRate || 0,
      avgHr: Math.round(((day.maxHeartRate || 0) + (day.minHeartRate || 0)) / 2),
      sleepScore: null,
      sleepStatus: 'Poor',
      sleepDuration: 0,
      remDuration: 0,
      caffeineCups: lifestyle.caffeine ? 1 : 0,
      hasAlcohol: lifestyle.alcohol,
      caloriesBurned: day.totalKilocalories || 0,
      intensityMinutes: (day.moderateIntensityMinutes || 0) + (day.vigorousIntensityMinutes || 0),
      intensityGoal: day.userIntensityMinutesGoal || 150,
      respirationHigh: 0,
      respirationLow: 0,
      respirationAvg: 0,
      bedtimeHour: 0,
      wakeTimeHour: 0,
    };
  });

  // B. Process Sleep
  sleepRaw.forEach((day: any) => {
    if (!day.calendarDate) return;
    const date = day.calendarDate;
    const overallScore = day.sleepScores?.overallScore ?? null;
    const durationScore = day.sleepScores?.durationScore ?? null;
    const remScore = day.sleepScores?.remScore ?? null;
    const remDurationMinutes = Math.round((day.remSleepSeconds || 0) / 60);
    const deepDurationMinutes = Math.round((day.deepSleepSeconds || 0) / 60);
    const lightDurationMinutes = Math.round((day.lightSleepSeconds || 0) / 60);
    const totalSleepSeconds = (day.deepSleepSeconds || 0) + (day.lightSleepSeconds || 0) + (day.remSleepSeconds || 0);

    if (db.wellness[date]) {
      db.wellness[date] = {
        ...db.wellness[date],
        overallScore,
        durationScore,
        remScore,
        remDurationMinutes,
        deepDurationMinutes,
        lightDurationMinutes,

        // Compatibility
        sleepScore: overallScore,
        sleepStatus: getSleepStatus(overallScore ?? 0),
        sleepDuration: Number((totalSleepSeconds / 3600).toFixed(1)),
        remDuration: Number(((day.remSleepSeconds || 0) / 3600).toFixed(1)),
        respirationAvg: day.averageRespiration || 0,
        respirationLow: day.lowestRespiration || 0,
        respirationHigh: day.highestRespiration || 0,
        bedtimeHour: day.sleepStartTimestampGMT ? new Date(day.sleepStartTimestampGMT).getUTCHours() : 0,
        wakeTimeHour: day.sleepEndTimestampGMT ? new Date(day.sleepEndTimestampGMT).getUTCHours() : 0,
      };
    }
  });

  // C. Process Health Status (HRV)
  healthRaw.forEach((day: any) => {
    const date = day.calendarDate;
    const hrvMetric = day.metrics?.find((m: any) => m.type === 'HRV');
    const hrMetric = day.metrics?.find((m: any) => m.type === 'HR');

    if (db.wellness[date]) {
      db.wellness[date] = {
        ...db.wellness[date],
        hrv: hrvMetric?.value ?? null,

        // Compatibility
        avgHr: hrMetric?.value || db.wellness[date].avgHr || 0,
      };
    }
  });

  // E. Process Activities
  activitiesRaw.forEach((act: any) => {
    const id = act.activityId.toString();
    const durationSec = act.duration / 1000;
    const distanceKm = Number(((act.distance || 0) / 100000).toFixed(3));
    const kcal = act.calories || 0;
    const bmrKcal = act.bmrCalories || 0;
    const genericTitle = `${act.activityType.charAt(0).toUpperCase() + act.activityType.slice(1)} Session`;
    
    const rawType = act.activityType.charAt(0).toUpperCase() + act.activityType.slice(1);
    const validTypes = ['Running', 'Swimming', 'Gym', 'Walking', 'Cardio', 'Strength', 'Cycling', 'Indoor_cardio', 'Strength_training', 'Meditation', 'Lap_swimming'];
    const type = validTypes.includes(rawType) ? rawType : (rawType === 'Generic' ? 'Cardio' : 'Walking');
    const dateStr = new Date(act.startTimeLocal).toISOString().split('T')[0];

    const h = Math.floor(durationSec / 3600);
    const m = Math.floor((durationSec % 3600) / 60);
    const s = Math.floor(durationSec % 60);
    const durationStr = h > 0 
      ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      : `${m}:${s.toString().padStart(2, '0')}`;

    db.activities[id] = {
      // New Schema Alignment
      activityId: id,
      Date: dateStr,
      timestamp: new Date(act.startTimeLocal).toISOString(),
      activityType: act.activityType,
      activityName: act.name,
      duration: durationStr,
      distance: distanceKm,
      avgHr: act.avgHr || 0,
      maxHr: act.maxHr || 0,
      totalKilocalories: Math.round(kcal),
      aerobicTrainingEffect: act.aerobicTrainingEffect || 0,
      anerobicTrainingEffect: act.anaerobicTrainingEffect || 0,
      vO2MaxValue: act.vO2MaxValue || null,

      // Compatibility
      id: `act-${id.slice(-4)}`,
      type: type as any,
      title: act.name || genericTitle,
      date: dateStr,
      durationMinutes: durationSec / 60,
      kcal: Math.round(kcal),
      activeKcal: Math.round(kcal - bmrKcal),
      restingKcal: Math.round(bmrKcal),
      relativeEffort: Math.round((act.avgHr || 100) / 10),
      pace: act.avgSpeed ? `${(1000 / act.avgSpeed / 60).toFixed(2)} min/km` : undefined,
      avgCadence: act.avgDoubleCadence || 0,
      maxCadence: act.maxDoubleCadence || 0,
      avgPower: act.avgPower || 0,
      timeSeries: []
    };
  });

  // 4. Save Database
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  console.log(`💾 Database updated: ${DB_FILE}`);

  // 5. Generate UI-Ready TypeScript File
  const sortedWellness = Object.values(db.wellness)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(d => {
      const { day, date, fullDate } = formatDate(d.date);
      return {
        ...d,
        day,
        date,
        fullDate,
        steps: d.totalSteps || 0,
        stepGoal: d.dailyStepGoal || 10000,
        sleepStatus: d.sleepStatus || 'Poor'
      };
    });

  const sortedActivities = Object.values(db.activities)
    .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const outputContent = `
import { WellnessData, ActivityLog } from '../shared/types';

export const mockWellnessData: WellnessData[] = ${JSON.stringify(sortedWellness, null, 2)};

export const mockActivityLogs: ActivityLog[] = ${JSON.stringify(sortedActivities, null, 2)};

// Derived Data for Charts
export const mockActivityStacked = mockWellnessData.slice(-7).map(d => ({
  name: d.day,
  Running: d.steps > 8000 ? d.steps * 0.6 : 0,
  Swimming: d.steps > 12000 ? d.steps * 0.2 : 0,
  Cycling: d.steps > 10000 ? d.steps * 0.3 : 0,
  Walking: d.steps * 0.1
}));

export const mockSleepComparison = [
  { metric: 'Deep', base: 1.2, current: (mockWellnessData.slice(-1)[0]?.sleepDuration || 6) * 0.2 },
  { metric: 'REM', base: 1.8, current: mockWellnessData.slice(-1)[0]?.remDuration || 1.9 },
  { metric: 'Light', base: 4.5, current: (mockWellnessData.slice(-1)[0]?.sleepDuration || 6) * 0.6 },
  { metric: 'Awake', base: 0.5, current: 0.4 },
];
`;

  fs.writeFileSync(OUTPUT_FILE, outputContent);
  console.log(`✅ Dashboard updated! Exported to: ${OUTPUT_FILE}`);
}

main();
