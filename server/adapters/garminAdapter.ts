import { GarminUDSData, GarminSleepData, GarminActivityData, GarminRacePrediction } from '../../shared/garminTypes';
import { WellnessData, ActivityLog, RacePredictions } from '../../shared/types';
import { config } from '../config/index.js';

export function adaptGarminToWellness(
  uds: GarminUDSData,
  sleep: GarminSleepData,
  hrvValue: number | null,
  alcoholConsumed: boolean,
  caffeineConsumed: boolean,
  exerciseLogged: boolean
): WellnessData {
  const dayOfWeek = new Date(uds.calendarDate).toLocaleDateString('en-US', { weekday: 'short' });
  const totalSleepSeconds = sleep ? (sleep.deepSleepSeconds + sleep.lightSleepSeconds + sleep.remSleepSeconds) : 0;
  
  const sleepStartTimestampGMT = sleep?.sleepStartTimestampGMT || null;
  const sleepEndTimestampGMT = sleep?.sleepEndTimestampGMT || null;
  let sleepDuration = null;
  if (sleepStartTimestampGMT && sleepEndTimestampGMT) {
    const start = new Date(sleepStartTimestampGMT).getTime();
    const end = new Date(sleepEndTimestampGMT).getTime();
    sleepDuration = (end - start) / 3600000;
  }
  
  return {
    // New Schema Alignment
    date: uds.calendarDate,
    dayOfWeek,
    totalSteps: uds.totalSteps || 0,
    dailyStepGoal: uds.dailyStepGoal || 10000,
    restingHeartRate: uds.restingHeartRate || 0,
    maxHeartRate: uds.maxHeartRate || 0,
    minHeartRate: uds.minHeartRate || 0,
    maxAvgHeartRate: uds.maxAvgHeartRate || uds.maxHeartRate || 0,
    minAvgHeartRate: uds.minAvgHeartRate || uds.minHeartRate || 0,
    totalKilocalories: uds.totalKilocalories || 0,
    userIntensityMinutesGoal: uds.userIntensityMinutesGoal || 150,
    moderateIntensityMinutes: uds.moderateIntensityMinutes || 0,
    vigorousIntensityMinutes: uds.vigorousIntensityMinutes || 0,
    overallScore: sleep?.sleepScores?.overallScore ?? null,
    durationScore: sleep?.sleepScores?.durationScore ?? null,
    remScore: sleep?.sleepScores?.remScore ?? null,
    remDurationMinutes: sleep ? Math.round(sleep.remSleepSeconds / 60) : 0,
    deepDurationMinutes: sleep ? Math.round(sleep.deepSleepSeconds / 60) : 0,
    lightDurationMinutes: sleep ? Math.round(sleep.lightSleepSeconds / 60) : 0,
    hrv: hrvValue,
    alcoholConsumed,
    caffeineConsumed,
    exerciseLogged,
    sleepStartTimestampGMT,
    sleepEndTimestampGMT,
    sleepDuration,

    // Compatibility fields for current React UI components
    day: dayOfWeek,
    fullDate: uds.calendarDate,
    steps: uds.totalSteps || 0,
    stepGoal: uds.dailyStepGoal || 10000,
    rhr: uds.restingHeartRate || 0,
    avgHr: Math.round(((uds.maxHeartRate || 0) + (uds.minHeartRate || 0)) / 2),
    sleepScore: sleep?.sleepScores?.overallScore ?? null,
    sleepStatus: mapGarminFeedbackToStatus(sleep?.sleepScores?.feedback || ''),
    sleepDuration: Number((totalSleepSeconds / 3600).toFixed(1)),
    remDuration: sleep ? Number((sleep.remSleepSeconds / 3600).toFixed(1)) : 0,
    caffeineCups: caffeineConsumed ? 1 : 0,
    hasAlcohol: alcoholConsumed,
    caloriesBurned: uds.totalKilocalories || 0,
    intensityMinutes: (uds.moderateIntensityMinutes || 0) + (uds.vigorousIntensityMinutes || 0),
    intensityGoal: uds.userIntensityMinutesGoal || 150,
    respirationHigh: sleep?.highestRespiration || 0,
    respirationLow: sleep?.lowestRespiration || 0,
    respirationAvg: sleep?.averageRespiration || 0,
    bedtimeHour: sleep?.sleepStartTimestampGMT ? new Date(sleep.sleepStartTimestampGMT).getUTCHours() : 0,
    wakeTimeHour: sleep?.sleepEndTimestampGMT ? new Date(sleep.sleepEndTimestampGMT).getUTCHours() : 0,
    recoveryScore: sleep?.sleepScores?.recoveryScore || 0,
  };
}

function mapGarminFeedbackToStatus(feedback: string): 'Poor' | 'Fair' | 'Good' | 'Excellent' {
  if (!feedback) return 'Fair';
  if (feedback.includes('EXCELLENT') || feedback.includes('POSITIVE_RECOVERING')) return 'Excellent';
  if (feedback.includes('GOOD') || feedback.includes('POSITIVE')) return 'Good';
  if (feedback.includes('FAIR')) return 'Fair';
  return 'Poor';
}

export function adaptGarminActivity(act: GarminActivityData): ActivityLog {
  const typeMap: Record<string, any> = {
    running: 'Running',
    swimming: 'Swimming',
    walking: 'Walking',
    strength_training: 'Gym',
    cycling: 'Cycling',
    cardio: 'Cardio'
  };

  const durationSec = act.duration / 1000;
  const h = Math.floor(durationSec / 3600);
  const m = Math.floor((durationSec % 3600) / 60);
  const s = Math.floor(durationSec % 60);
  const durationStr = h > 0 
    ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    : `${m}:${s.toString().padStart(2, '0')}`;

  const distanceKm = Number((act.distance / 100000).toFixed(3)); // cm to km
  const dateStr = new Date(act.startTimeLocal).toISOString().split('T')[0];
  
  // Calculate pace in mm:ss /km from m/s
  let paceStr = '';
  if (act.avgSpeed > 0) {
    const secondsPerKm = 1000 / act.avgSpeed;
    const paceMins = Math.floor(secondsPerKm / 60);
    const paceSecs = Math.floor(secondsPerKm % 60);
    paceStr = `${paceMins}:${paceSecs.toString().padStart(2, '0')} /km`;
  }
  
  return {
    id: act.activityId.toString(),
    activityId: act.activityId.toString(),
    type: typeMap[act.activityType] || 'Cardio',
    activityType: act.activityType,
    title: act.name,
    activityName: act.name,
    date: dateStr,
    Date: dateStr,
    timestamp: new Date(act.startTimeLocal).toISOString(),
    duration: durationStr,
    durationMinutes: Math.round(durationSec / 60),
    distance: distanceKm,
    avgHr: act.avgHr || 0,
    maxHr: act.maxHr || 0,
    minHr: act.minHr || 0,
    kcal: Math.round(act.calories || 0),
    totalKilocalories: Math.round(act.calories || 0),
    activeKcal: Math.round((act.calories || 0) - (act.bmrCalories || 0)),
    restingKcal: Math.round(act.bmrCalories || 0),
    relativeEffort: Math.round(act.avgHr / 10),
    aerobicTrainingEffect: act.aerobicTrainingEffect || 0,
    anerobicTrainingEffect: act.anaerobicTrainingEffect || 0,
    vO2MaxValue: act.vO2MaxValue || null,
    pace: paceStr,
    avgCadence: act.avgRunCadence,
    maxCadence: act.maxRunCadence,
    avgPower: act.avgPower,
    maxPower: act.maxPower,
    elevationGain: act.elevationGain,
    timeSeries: []
  };
}

export function adaptGarminRacePredictions(predictions: GarminRacePrediction): RacePredictions {
  return {
    time5K: predictions.raceTime5K,
    time10K: predictions.raceTime10K,
    timeHalf: predictions.raceTimeHalf,
    timeMarathon: predictions.raceTimeMarathon
  };
}
