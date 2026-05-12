import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db, initDB } from '../db/index.js';
import { config } from '../config/index.js';
import { adaptGarminToWellness, adaptGarminActivity, adaptGarminRacePredictions } from '../adapters/garminAdapter.js';
import { GarminUDSData, GarminSleepData, GarminActivityData, GarminRacePrediction } from '../../shared/garminTypes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, config.system.data_directory);

function readJsonFile(filePath: string): any {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf-8');
  try {
    return JSON.parse(content);
  } catch (e) {
    console.error(`Failed to parse ${filePath}`);
    return null;
  }
}

function sanitizeForDb(obj: any): any {
  const sanitized: any = {};
  for (const key in obj) {
    if (typeof obj[key] === 'boolean') {
      sanitized[key] = obj[key] ? 1 : 0;
    } else if (obj[key] === undefined) {
      sanitized[key] = null;
    } else {
      sanitized[key] = obj[key];
    }
  }
  return sanitized;
}

function processRacePredictions() {
  const fileDir = path.join(DATA_DIR, 'DI_CONNECT', 'DI-Connect-Metrics');
  if (!fs.existsSync(fileDir)) return;
  
  const files = fs.readdirSync(fileDir).filter(f => f.startsWith('RunRacePredictions_') && f.endsWith('.json'));
  if (files.length === 0) return;

  const data = readJsonFile(path.join(fileDir, files[0]));
  if (!data || !Array.isArray(data)) return;

  const insert = db.prepare(`
    INSERT OR REPLACE INTO race_predictions (date, time5K, time10K, timeHalf, timeMarathon)
    VALUES (@date, @time5K, @time10K, @timeHalf, @timeMarathon)
  `);

  const insertMany = db.transaction((records: any[]) => {
    for (const record of records) {
      if (!record.raceTime5K) continue; // Skip invalid records
      const prediction = adaptGarminRacePredictions(record as GarminRacePrediction);
      insert.run(sanitizeForDb({
        date: record.calendarDate,
        time5K: prediction.time5K,
        time10K: prediction.time10K,
        timeHalf: prediction.timeHalf,
        timeMarathon: prediction.timeMarathon
      }));
    }
  });

  insertMany(data);
  console.log(`Processed Race Predictions from ${files[0]}`);
}

function processActivities() {
  const fileDir = path.join(DATA_DIR, 'DI_CONNECT', 'DI-Connect-Fitness');
  if (!fs.existsSync(fileDir)) return;

  const files = fs.readdirSync(fileDir).filter(f => f.includes('summarizedActivities.json'));
  if (files.length === 0) return;

  const data = readJsonFile(path.join(fileDir, files[0]));
  if (!data || !Array.isArray(data)) return;

  const insert = db.prepare(`
    INSERT OR REPLACE INTO activities (
      id, type, title, date, duration, durationMinutes, distance,
      avgHr, maxHr, minHr, kcal, activeKcal, restingKcal, relativeEffort,
      pace, avgCadence, maxCadence, avgPower, maxPower, elevationGain
    ) VALUES (
      @id, @type, @title, @date, @duration, @durationMinutes, @distance,
      @avgHr, @maxHr, @minHr, @kcal, @activeKcal, @restingKcal, @relativeEffort,
      @pace, @avgCadence, @maxCadence, @avgPower, @maxPower, @elevationGain
    )
  `);

  const insertMany = db.transaction((records: any[]) => {
    for (const record of records) {
      if (!record.summarizedActivitiesExport) continue;
      for (const act of record.summarizedActivitiesExport) {
        const adapted = adaptGarminActivity(act as GarminActivityData);
        insert.run(sanitizeForDb(adapted));
      }
    }
  });

  insertMany(data);
  console.log(`Processed Activities from ${files[0]}`);
}

function processWellness() {
  const wellnessDir = path.join(DATA_DIR, 'DI_CONNECT', 'DI-Connect-Wellness');
  const aggDir = path.join(DATA_DIR, 'DI_CONNECT', 'DI-Connect-Aggregator');
  
  if (!fs.existsSync(wellnessDir) || !fs.existsSync(aggDir)) return;

  // Find UDS
  const udsFiles = fs.readdirSync(aggDir).filter(f => f.startsWith('UDSFile_') && f.endsWith('.json'));
  const udsData = udsFiles.length ? readJsonFile(path.join(aggDir, udsFiles[0])) : [];

  // Find Sleep
  const sleepFiles = fs.readdirSync(wellnessDir).filter(f => f.endsWith('_sleepData.json'));
  const sleepData = sleepFiles.length ? readJsonFile(path.join(wellnessDir, sleepFiles[0])) : [];

  // Find Health Status (HRV)
  const healthFiles = fs.readdirSync(wellnessDir).filter(f => f.endsWith('_healthStatusData.json'));
  const healthData = healthFiles.length ? readJsonFile(path.join(wellnessDir, healthFiles[0])) : [];

  // Create Maps for fast lookup by date
  const sleepMap = new Map();
  if (Array.isArray(sleepData)) {
    for (const s of sleepData) {
      if (s.dailySleepDTO) {
        sleepMap.set(s.dailySleepDTO.calendarDate, s.dailySleepDTO);
      }
    }
  }

  const hrvMap = new Map();
  if (Array.isArray(healthData)) {
    for (const h of healthData) {
      if (h.metrics) {
        const hrvMetric = h.metrics.find((m: any) => m.type === 'HRV');
        if (hrvMetric) {
          hrvMap.set(h.calendarDate, hrvMetric.value);
        }
      }
    }
  }

  const insert = db.prepare(`
    INSERT OR REPLACE INTO wellness (
      date, day, steps, stepGoal, rhr, maxHr, minHr, avgHr, hrv,
      sleepScore, sleepStatus, recoveryScore, sleepDuration, remDuration,
      caffeineCups, hasAlcohol, caloriesBurned, intensityMinutes, intensityGoal,
      respirationHigh, respirationLow, respirationAvg, bedtimeHour, wakeTimeHour
    ) VALUES (
      @date, @day, @steps, @stepGoal, @rhr, @maxHr, @minHr, @avgHr, @hrv,
      @sleepScore, @sleepStatus, @recoveryScore, @sleepDuration, @remDuration,
      @caffeineCups, @hasAlcohol, @caloriesBurned, @intensityMinutes, @intensityGoal,
      @respirationHigh, @respirationLow, @respirationAvg, @bedtimeHour, @wakeTimeHour
    )
  `);

  const insertMany = db.transaction((records: any[]) => {
    for (const uds of records) {
      if (!uds || !uds.calendarDate) continue;
      const sleep = sleepMap.get(uds.calendarDate) || {
        deepSleepSeconds: 0, lightSleepSeconds: 0, remSleepSeconds: 0, awakeSleepSeconds: 0,
        sleepScores: { overallScore: 0, qualityScore: 0, recoveryScore: 0, feedback: '' },
        highestRespiration: 0, lowestRespiration: 0, averageRespiration: 0
      };
      const hrv = hrvMap.get(uds.calendarDate) || 0;
      
      const adapted = adaptGarminToWellness(uds as GarminUDSData, sleep as GarminSleepData, hrv);
      insert.run(sanitizeForDb(adapted));
    }
  });

  if (Array.isArray(udsData)) {
    insertMany(udsData);
    console.log(`Processed Wellness Data from UDS, Sleep, and HRV`);
  }
}

async function run() {
  console.log("Starting Garmin Data Ingestion...");
  initDB();
  processRacePredictions();
  processActivities();
  processWellness();
  console.log("Ingestion Complete!");
}

run();
