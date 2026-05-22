import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../../data/garmin.db');
export const db = new Database(dbPath);

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS wellness (
      date TEXT PRIMARY KEY,
      dayOfWeek TEXT,
      totalSteps INTEGER,
      dailyStepGoal INTEGER,
      restingHeartRate INTEGER,
      maxHeartRate INTEGER,
      minHeartRate INTEGER,
      maxAvgHeartRate INTEGER,
      minAvgHeartRate INTEGER,
      totalKilocalories INTEGER,
      userIntensityMinutesGoal INTEGER,
      moderateIntensityMinutes INTEGER,
      vigorousIntensityMinutes INTEGER,
      overallScore INTEGER,
      durationScore INTEGER,
      remScore INTEGER,
      remDurationMinutes INTEGER,
      deepDurationMinutes INTEGER,
      lightDurationMinutes INTEGER,
      hrv INTEGER,
      alcoholConsumed BOOLEAN,
      caffeineConsumed BOOLEAN,
      exerciseLogged BOOLEAN,
      sleepStartTimestampGMT TEXT,
      sleepEndTimestampGMT TEXT,
      sleepDuration REAL
    );

    CREATE TABLE IF NOT EXISTS activities (
      activityId TEXT PRIMARY KEY,
      Date TEXT,
      timestamp TEXT,
      activityType TEXT,
      activityName TEXT,
      duration TEXT,
      distance REAL,
      avgHr INTEGER,
      maxHr INTEGER,
      totalKilocalories INTEGER,
      aerobicTrainingEffect REAL,
      anerobicTrainingEffect REAL,
      vO2MaxValue REAL
    );

    CREATE TABLE IF NOT EXISTS race_predictions (
      date TEXT PRIMARY KEY,
      time5K INTEGER,
      time10K INTEGER,
      timeHalf INTEGER,
      timeMarathon INTEGER
    );
  `);
  console.log("Database initialized at", dbPath);
}
