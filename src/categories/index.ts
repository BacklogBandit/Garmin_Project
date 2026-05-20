import { InfographicConfig } from '../../shared/types';

export const CATEGORIES = ['Activity Mix', 'Sleep Stages', 'Intensity Distribution'] as const;

export type CategoryType = typeof CATEGORIES[number];

export interface CategoryMetric {
  label: string;
  key: string;
  color: string;
}

export const CATEGORY_METRICS: Record<CategoryType, CategoryMetric[]> = {
  'Activity Mix': [
    { label: 'Running', key: 'Running', color: 'bg-rose-400' },
    { label: 'Cycling', key: 'Cycling', color: 'bg-sky-400' },
    { label: 'Gym', key: 'Gym', color: 'bg-indigo-400' },
    { label: 'Swimming', key: 'Swimming', color: 'bg-orange-400' },
    { label: 'Walking', key: 'Walking', color: 'bg-lime-400' },
    { label: 'Cardio', key: 'Cardio', color: 'bg-purple-400' }
  ],
  'Sleep Stages': [
    { label: 'Deep', key: 'deep', color: 'bg-indigo-600' },
    { label: 'REM', key: 'rem', color: 'bg-purple-500' },
    { label: 'Light', key: 'light', color: 'bg-blue-400' },
    { label: 'Awake', key: 'awake', color: 'bg-slate-300' }
  ],
  'Intensity Distribution': [
    { label: 'Zone 5', key: 'z5', color: 'bg-rose-600' },
    { label: 'Zone 4', key: 'z4', color: 'bg-orange-500' },
    { label: 'Zone 3', key: 'z3', color: 'bg-amber-400' },
    { label: 'Zone 2', key: 'z2', color: 'bg-emerald-400' },
    { label: 'Zone 1', key: 'z1', color: 'bg-sky-400' }
  ]
};
