import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface GarminConfig {
  system: {
    data_directory: string;
    database_path: string;
    api_port: number;
  };
  adapter_defaults: {
    fallback_bedtime_hour: number;
    fallback_wake_hour: number;
    default_caffeine_cups: number;
    default_alcohol_status: boolean;
  };
  dashboard_preferences: {
    default_comparison_baseline: string;
    default_comparison_current: string;
    default_time_filter: string;
    pinned_charts: string[];
  };
}

const configPath = path.resolve(__dirname, '../../garmin.config.yaml');

function loadConfig(): GarminConfig {
  try {
    const fileContents = fs.readFileSync(configPath, 'utf8');
    const data = yaml.load(fileContents) as GarminConfig;
    return data;
  } catch (e) {
    console.error("Error loading garmin.config.yaml:", e);
    // Return safe fallback
    return {
      system: { data_directory: '', database_path: '', api_port: 3001 },
      adapter_defaults: { fallback_bedtime_hour: 22, fallback_wake_hour: 6, default_caffeine_cups: 0, default_alcohol_status: false },
      dashboard_preferences: { default_comparison_baseline: 'March 2026', default_comparison_current: 'April 2026', default_time_filter: '7D', pinned_charts: [] }
    };
  }
}

export const config = loadConfig();
