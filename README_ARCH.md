# 🛡️ PulseSync: Architecture & Data Guide

This document explains the technical foundation of the Garmin Wellness Dashboard, detailing how raw data is transformed into premium visualizations.

---

## 1. Project Philosophy
**PulseSync** follows a "Swiss Modern" aesthetic combined with a decoupled data architecture. The core goal is to maintain a high-performance UI that remains independent of the raw data source format.

## 2. Data Flow Architecture
The application uses a three-tier data pipeline:

### Tier 1: Raw Ingestion (`/scripts`)
- **File**: `ingest_garmin_data.ts`
- **Function**: Scans the `JSON Data Available` folder (Garmin Exports).
- **Process**: 
  1. Merges disparate files (Sleep, UDS, Activities) using `calendarDate` as the primary key.
  2. Normalizes units: Converts meters to KM, seconds to Hours, and UTC timestamps to local hours.
  3. **Output**: Generates `src/features/dashboard/processedData.ts`.

### Tier 2: The Abstraction Bridge
- **File**: `src/mockData.ts`
- **Function**: Acts as a "Single Source of Truth."
- **Benefit**: The UI components import data from here. By switching the imports in this file from "generators" to "processedData," we updated the entire app to use real data without changing any UI code.

### Tier 3: The Projection Layer
- **Component**: `UniversalChart.tsx`
- **Function**: A generic wrapper around Recharts that handles Line, Bar, Area, and Circular charts.
- **Resilience**: Includes logic for dynamic Y-axis scaling and empty-state fallbacks.

---

## 3. How to Update Data
To refresh the dashboard with new Garmin exports:
1. Place your new JSON files into the `JSON Data Available` directory.
2. Run the ingestion command:
   ```bash
   npx tsx scripts/ingest_garmin_data.ts
   ```
3. The dashboard will automatically reflect the new metrics upon the next build/refresh.

## 4. UI System
- **Styling**: Vanilla CSS with a focus on Glassmorphism and CSS Variables (`index.css`).
- **Icons**: Lucide-React.
- **Animations**: Framer Motion (`motion/react`) for smooth segment transitions.

---

## 5. Deployment Guide
Since this is a **Static Web App**:
- **GitHub Pages**: Go to Repository Settings > Pages > Select `main` branch / `root`.
- **Environment**: No backend server is required. The processed data is bundled into the JavaScript at build time.

---

*This project was developed with a modular first-approach to ensure scalability for future live API integrations.*
