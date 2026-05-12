import { GarminUDSData, GarminSleepData, GarminActivityData, GarminRacePrediction } from '../../shared/garminTypes';
import { WellnessData, ActivityLog, RacePredictions } from '../../shared/types';
import { config } from '../config/index.js';

export function adaptGarminToWellness(uds: GarminUDSData, sleep: GarminSleepData, hrvValue: number): WellnessData {
  const totalSleepSeconds = sleep.deepSleepSeconds + sleep.lightSleepSeconds + sleep.remSleepSeconds;
  
  return {
    day: new Date(uds.calendarDate).toLocaleDateString('en-US', { weekday: 'short' }),
    date: uds.calendarDate,
    fullDate: uds.calendarDate,
    steps: uds.totalSteps,
    stepGoal: uds.dailyStepGoal,
    rhr: uds.restingHeartRate,
    maxHr: uds.maxHeartRate,
    minHr: uds.minHeartRate,
    avgHr: Math.round((uds.maxHeartRate + uds.minHeartRate) / 2),
    hrv: hrvValue, 
    sleepScore: sleep.sleepScores.overallScore,
    sleepStatus: mapGarminFeedbackToStatus(sleep.sleepScores.feedback),
    recoveryScore: sleep.sleepScores.recoveryScore,
    sleepDuration: Number((totalSleepSeconds / 3600).toFixed(1)), // Convert to hours
    remDuration: Number((sleep.remSleepSeconds / 3600).toFixed(1)),
    caffeineCups: config.adapter_defaults.default_caffeine_cups, 
    hasAlcohol: config.adapter_defaults.default_alcohol_status,
    caloriesBurned: uds.totalKilocalories,
    intensityMinutes: uds.moderateIntensityMinutes + (uds.vigorousIntensityMinutes * 2),
    intensityGoal: uds.userIntensityMinutesGoal,
    respirationHigh: sleep.highestRespiration,
    respirationLow: sleep.lowestRespiration,
    respirationAvg: sleep.averageRespiration,
    bedtimeHour: config.adapter_defaults.fallback_bedtime_hour,
    wakeTimeHour: config.adapter_defaults.fallback_wake_hour,
  };
}

function mapGarminFeedbackToStatus(feedback: string): 'Poor' | 'Fair' | 'Good' | 'Excellent' {
  if (!feedback) return 'Fair';
  if (feedback.includes('EXCELLENT')) return 'Excellent';
  if (feedback.includes('GOOD')) return 'Good';
  if (feedback.includes('FAIR')) return 'Fair';
  return 'Poor';
}

export function adaptGarminActivity(garminActivity: GarminActivityData): ActivityLog {
  const typeMap: Record<string, any> = {
    running: 'Running',
    swimming: 'Swimming',
    walking: 'Walking',
    strength_training: 'Gym',
    cycling: 'Cardio'
  };

  const durationSec = garminActivity.duration / 1000;
  const minutes = Math.floor(durationSec / 60);
  const seconds = Math.floor(durationSec % 60);
  
  // Calculate pace in mm:ss /km from m/s
  let paceStr = '';
  if (garminActivity.avgSpeed > 0) {
    const secondsPerKm = 1000 / garminActivity.avgSpeed;
    const paceMins = Math.floor(secondsPerKm / 60);
    const paceSecs = Math.floor(secondsPerKm % 60);
    paceStr = `${paceMins}:${paceSecs.toString().padStart(2, '0')} /km`;
  }
  
  return {
    id: garminActivity.activityId.toString(),
    type: typeMap[garminActivity.activityType] || 'Cardio',
    title: garminActivity.name,
    date: new Date(garminActivity.startTimeLocal).toISOString().split('T')[0],
    duration: `${minutes}:${seconds.toString().padStart(2, '0')}`,
    durationMinutes: Math.round(durationSec / 60),
    distance: Number((garminActivity.distance / 100000).toFixed(2)), // cm to km
    avgHr: garminActivity.avgHr,
    maxHr: garminActivity.maxHr,
    minHr: garminActivity.minHr,
    kcal: Math.round(garminActivity.calories),
    activeKcal: Math.round(garminActivity.calories - (garminActivity.bmrCalories || 0)),
    restingKcal: Math.round(garminActivity.bmrCalories || 0),
    relativeEffort: Math.round(garminActivity.avgHr / 10), // Mock relative effort
    pace: paceStr,
    avgCadence: garminActivity.avgRunCadence,
    maxCadence: garminActivity.maxRunCadence,
    avgPower: garminActivity.avgPower,
    maxPower: garminActivity.maxPower,
    elevationGain: garminActivity.elevationGain,
    timeSeries: [] // Requires separate timeseries JSON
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
