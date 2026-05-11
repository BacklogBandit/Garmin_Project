# Ultra-High Performance Wellness Dashboard

A high-fidelity, biometric-driven wellness dashboard built for athletes and performance enthusiasts. This application provides deep insights into sleep, activity, and overall recovery using a distinctive, bold design language optimized for clarity and impact.

## Features

### 1. Unified Intelligence Hub (Home)
- **Pinned Biometrics**: Instantly monitor critical metrics like Sleep Score, HRV, and Active Calories.
- **Dynamic Charting**: Segmented analysis of performance data with customizable time filters (7D, 30D, 3M, 1Y).
- **Metric Benchmarking**: Real-time analysis of physiological trends compared against your historical 30-day and 90-day baselines.

### 2. Advanced Sleep Analytics
- **Sleep Stage Correlation**: High-definition breakdown of REM, Deep, and Light sleep stages.
- **Heart Rate Variability (HRV)**: Detailed monitoring across different sleep segments to assess autonomic nervous system recovery.
- **Efficiency Mapping**: Visualize sleep quality trends over time to identify physiological stressors.

### 3. Personal Performance Calendar
- **High-Resolution Activity Logging**: A structured grid view of daily health markers including Sleep Score, Resting Heart Rate (RHR), and activity indicators.
- **Weekly Aggregates**: Automated calculation of total distance, average sleep quality, and caloric burn for every seven-day period.
- **Contextual Indicators**: Visual markers for high-performance sleep streaks or physiological stressors (e.g., alcohol consumption tracking).
- **Interactive Selection**: Deep-dive into specific daily biometrics by selecting calendar cells.

### 4. Performance & Activity Feed
- **Detailed Activity Logs**: Comprehensive summaries of physical workload with duration, distance, and effort metrics.
- **Advanced Multi-Metric Charts**: 
    - **Heart Rate vs. Distance**: Analyze cardiovascular efficiency relative to output.
    - **Mechanical Efficiency**: Track Pace and Cadence distributions.
- **GPS Route Visualization**: Realistic, high-fidelity mapping of workout trails with directional markers and terrain overlays.
- **Recovery Analysis**: AI-generated insights predicting necessary downtime based on workout relative effort.
- **Training Zone Hub**: Granular breakdown of time spent in heart rate zones for targeted intensity management.

### 5. Unified Infographic Creator
- **Modular Data Projection**: Build custom visualizations by selecting from 20+ biometric markers.
- **Interactive Tooling**: Toggle between Bar, Line, Area, Pie, and Donut charts with customizable overlays.
- **Dynamic Board Pinning**: Create and pin bespoke infographics directly to the Home or Segment dashboards for persistent monitoring.

---

## Data Structures & Schema

The application uses a strictly typed TypeScript architecture to ensure data integrity across biometrics and activity tracking.

### Core Interface: `WellnessData`
Represents a single day's biometric baseline.
```typescript
export interface WellnessData {
  day: string;
  date: string;
  fullDate?: string;
  steps: number;
  stepGoal: number;
  rhr: number;
  maxHr: number;
  minHr: number;
  avgHr: number;
  hrv: number;
  sleepScore: number;
  sleepStatus: 'Poor' | 'Fair' | 'Good' | 'Excellent';
  sleepDuration: number;
  remDuration: number;
  caffeineCups: number;
  hasAlcohol: boolean;
  caloriesBurned: number;
  intensityMinutes: number;
  intensityGoal: number;
  respirationHigh: number;
  respirationLow: number;
  respirationAvg: number;
  distance?: number;
  activityType?: 'Running' | 'Swimming' | 'Gym' | 'Cycling' | 'Walking' | 'Cardio';
  bedtimeHour: number;
  wakeTimeHour: number;
}
```

### Core Interface: `ActivityLog`
Represents a specific physical workout or performance session.
```typescript
export interface ActivityLog {
  id: string;
  type: 'Running' | 'Swimming' | 'Gym' | 'Walking' | 'Cardio' | 'Strength';
  title: string;
  date: string;
  duration: string;
  durationMinutes: number;
  distance?: number;
  avgHr: number;
  maxHr: number;
  minHr: number;
  kcal: number;
  activeKcal: number;
  restingKcal: number;
  relativeEffort: number;
  pace?: string;
  avgCadence?: number;
  maxCadence?: number;
  avgPower?: number;
  maxPower?: number;
  elevationGain?: number;
  timeSeries: ActivityTimeSeries[];
}
```

### Supporting Schemas
- **`ActivityTimeSeries`**: Time-series data points for granular charting (Heart Rate, Pace, Cadence).
- **`Segment`**: Defined navigation states: `Home`, `Sleep`, `Activity`, `Calendar`, and `Infographic` (Designer).
- **`InfographicConfig`**: User-defined configuration for custom chart generation and dashboard pinning.

---

## File Structure

```text
/
├── index.html            # Entry point for the browser
├── package.json          # Dependency and build script management
├── vite.config.ts        # Vite build configuration
├── README.md             # Project documentation
├── src/
│   ├── App.tsx           # Main application entry point & segment routing
│   ├── main.tsx          # React application bootstrapping
│   ├── types.ts          # Global TypeScript interfaces and enums
│   ├── mockData.ts       # Performance and biometric data generators
│   ├── constants.ts      # Configuration for charts, metrics, and categories
│   ├── index.css         # Global Tailwind CSS and theme definitions
│   └── components/       # Atomic UI building blocks
│       ├── UIComponents.tsx   # Integrated set of reusable UI components
│       └── ...
└── public/               # Static assets and icons
```

---

## Design Language
The dashboard follows a "Swiss Modern" aesthetic combined with "Athletic technicality":
- **Typography**: Inter (Sans-serif) for high legibility with heavy weights for impact.
- **Color Palette**: High-contrast Slate (Gray-900) backgrounds for highlight cards, combined with semantic accents (Rose for HR, Sky for Pace, Emerald for Recovery).
- **Motion**: Framer Motion powered transitions for smooth segment switching and staggering element entry.
