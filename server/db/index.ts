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
      day TEXT,
      steps INTEGER,
      stepGoal INTEGER,
      rhr INTEGER,
      maxHr INTEGER,
      minHr INTEGER,
      avgHr INTEGER,
      hrv REAL,
      sleepScore INTEGER,
      sleepStatus TEXT,
      recoveryScore INTEGER,
      sleepDuration REAL,
      remDuration REAL,
      caffeineCups INTEGER,
      hasAlcohol BOOLEAN,
      caloriesBurned INTEGER,
      intensityMinutes INTEGER,
      intensityGoal INTEGER,
      respirationHigh REAL,
      respirationLow REAL,
      respirationAvg REAL,
      bedtimeHour INTEGER,
      wakeTimeHour INTEGER
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      type TEXT,
      title TEXT,
      date TEXT,
      duration TEXT,
      durationMinutes INTEGER,
      distance REAL,
      avgHr INTEGER,
      maxHr INTEGER,
      minHr INTEGER,
      kcal INTEGER,
      activeKcal INTEGER,
      restingKcal INTEGER,
      relativeEffort INTEGER,
      pace TEXT,
      avgCadence INTEGER,
      maxCadence INTEGER,
      avgPower INTEGER,
      maxPower INTEGER,
      elevationGain REAL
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
