# CV Analytics Dashboard

Real-time analytics dashboard for the CV chatbot built with **React 18**, **Material-UI**, **Firebase**, and **Recharts**.

## Features

**✓ Real-time Updates** - WebSocket-powered live data streaming from Firebase  
**✓ Interactive Charts** - Pie chart for match distribution, line chart for query volume trends  
**✓ Live Query Feed** - Stream of recent queries with match scores and details  
**✓ Analytics Aggregation** - Total queries, match rates, average scores, unique sessions  
**✓ Material Design** - Modern, responsive UI with Material-UI components  
**✓ Fast Development** - Powered by Vite for lightning-fast builds  

## Architecture

The dashboard receives real-time analytics from AWS via webhook:

```
AWS Lambda (cv-analytics-processor)
    ↓ (webhook POST)
GCP Cloud Functions (cv-analytics-webhook-receiver)
    ↓ (store data)
Firebase Realtime Database
    ↓ (WebSocket subscription)
React Dashboard
    ↓ (render)
Browser UI
```

### Data Flow

1. **AWS Lambda** processes CV queries and generates analytics events
2. **Webhook** sends events to GCP Cloud Function
3. **Firebase Database** stores analytics records at `analytics/live`
4. **React Hook** (`useRealtimeAnalytics`) subscribes to updates
5. **Components** re-render with new data

## Project Structure

```
cv-analytics-dashboard/
├── src/
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   ├── services/
│   │   └── firebase.ts           # Firebase integration
│   ├── hooks/
│   │   └── useRealtimeAnalytics.ts  # Custom React hook
│   ├── components/
│   │   ├── Dashboard.tsx         # Main layout
│   │   ├── LiveFeed.tsx          # Query list
│   │   ├── MatchTypeChart.tsx    # Pie chart
│   │   └── QueryVolumeChart.tsx  # Line chart
│   ├── App.tsx                   # MUI Theme provider
│   ├── main.tsx                  # React entry point
│   └── index.css                 # Global styles
├── index.html                    # HTML entry point
├── vite.config.ts               # Build config
├── tsconfig.json                # TypeScript config
└── package.json                 # Dependencies
```

## Setup

### Prerequisites

- Node.js 18+ (for npm/node)
- Firebase project with Realtime Database enabled
- Google Cloud project (for webhook receiver)

### Installation

1. **Clone and navigate to the project:**
   ```bash
   cd cv-analytics-dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Firebase:**
   - Copy `.env.example` to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Get your Firebase config from [Firebase Console](https://console.firebase.google.com):
     1. Go to Project Settings
     2. Copy the config object values
     3. Paste into `.env.local`

   **Example `.env.local`:**
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyDxxxxxxxxx
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123456789:web:xxxxx
   ```

### Development

**Start development server:**
```bash
npm run dev
```

The app will open at `http://localhost:3000` with hot module replacement (HMR).

**Type checking:**
```bash
npm run type-check
```

**Linting:**
```bash
npm run lint
```

### Testing

**Run tests:**
```bash
npm run test
```

**Run tests in watch mode:**
```bash
npm run test:watch
```

**Run tests with coverage:**
```bash
npm run test:coverage
```

**Test Stack:**
- **Vitest** - Fast unit test runner with Vite integration
- **@testing-library/react** - React component testing utilities
- **@testing-library/jest-dom** - Custom DOM matchers
- **jsdom** - DOM environment for Node.js

**Test Files:**
```
src/
├── components/
│   ├── LiveFeed.test.tsx          # Feed component tests
│   ├── MatchTypeChart.test.tsx    # Pie chart tests
│   ├── QueryVolumeChart.test.tsx  # Line chart tests
│   └── SessionViewer.test.tsx     # Session accordion tests
├── hooks/
│   └── useRealtimeAnalytics.test.ts  # Hook tests
└── types/
    └── index.test.ts              # Type definition tests
```

### Production Build

**Build for production:**
```bash
npm run build
```

Output files are in the `dist/` directory, ready for Firebase Hosting deployment.

**Preview production build locally:**
```bash
npm run preview
```

## Components

### `<Dashboard />`
Main layout component with:
- **AppBar** showing query count
- **Stats Cards** with aggregated metrics
- **Grid Layout** for responsive charts and feed

### `<LiveFeed />`
Displays last 100 queries in real-time:
- Query text (truncated)
- Match type badge (full/partial/none)
- Match score and vector matches
- Session ID

### `<MatchTypeChart />`
Pie chart showing:
- Full matches (green)
- Partial matches (orange)
- No matches (red)
- Percentages for each type

### `<QueryVolumeChart />`
Line chart showing:
- Query volume per hour
- Average match score per hour
- Time range of last 100 queries

## Hooks

### `useRealtimeAnalytics()`
Custom React hook that manages Firebase subscriptions:

```typescript
const { records, loading, error, refresh } = useRealtimeAnalytics()
```

**Returns:**
- `records` - Array of AnalyticsRecord (sorted by timestamp, max 100)
- `loading` - Boolean indicating data load state
- `error` - Error message or null
- `refresh` - Function to manually trigger reload

**Cleanup:** Automatically unsubscribes from Firebase on unmount

## Data Interfaces

### `AnalyticsRecord`
```typescript
interface AnalyticsRecord {
  requestId: string        // Unique webhook event ID
  query: string           // User's question
  matchType: 'full' | 'partial' | 'none'
  matchScore: number      // 0-100 percentage
  reasoning: string       // Match explanation
  vectorMatches: number   // Count of vector DB matches
  sessionId: string       // Chat session ID
  week: string           // ISO week string (e.g., "2024-W43")
  timestamp?: number      // Unix timestamp
}
```

## Firebase Realtime Database Structure

**Expected data structure:**
```
analytics/
├── live/
│   ├── {requestId_1}
│   │   ├── query: "Do you have Python experience?"
│   │   ├── matchType: "full"
│   │   ├── matchScore: 95
│   │   ├── ...
│   └── {requestId_2}
│       └── ...
└── count: 1234
```

The webhook receiver writes to `analytics/live/{requestId}` with each event.

## Firebase Security Rules

**Recommended read-only rules for the dashboard:**
```json
{
  "rules": {
    "analytics": {
      "live": {
        ".read": true,
        ".write": false
      },
      "count": {
        ".read": true,
        ".write": false
      }
    }
  }
}
```

## Deployment

### Firebase Hosting

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login and initialize:**
   ```bash
   firebase login
   firebase init hosting
   ```

3. **Build and deploy:**
   ```bash
   npm run build
   firebase deploy
   ```

**Live dashboard:** `https://your-project.web.app`

## Performance Optimizations

**✓ Code Splitting** - Vite automatically code-splits dependencies  
**✓ Tree Shaking** - Unused code removed from production build  
**✓ CSS-in-JS** - Emotion handles CSS efficiently  
**✓ Chart Memoization** - Recharts components prevent unnecessary re-renders  
**✓ Lazy Subscriptions** - Firebase subscriptions only active when component mounted  

## Troubleshooting

### Firebase Connection Issues

**Problem:** Dashboard shows "Failed to connect" error

**Solutions:**
1. Verify Firebase credentials in `.env.local`
2. Check Firebase Realtime Database is enabled
3. Verify security rules allow `.read: true` for `analytics/live`
4. Check browser console for CORS errors

### No Data Appearing

**Problem:** Dashboard loads but shows empty feed

**Solutions:**
1. Verify webhook receiver is running and receiving events
2. Check Firebase Database Rules panel for write errors
3. Manually verify data exists: `firebase > Realtime Database > analytics/live`
4. Check browser Network tab for WebSocket connections

### Build Size Warning

The production bundle is ~238KB gzipped (React + MUI is large). This is normal and acceptable for a dashboard.

## Development Tips

- **Hot Module Replacement:** Changes automatically reflect in the browser
- **React DevTools:** Use [React DevTools Extension](https://react-devtools-tutorial.vercel.app/) for debugging
- **Material-UI Theme:** Customize colors in `App.tsx` using `createTheme()`
- **Recharts Debugging:** Add `onClick` handlers to chart components to debug data

## License

Part of the CV Analytics Suite - private project.

## Related Projects

- [cv-analytics-webhook-receiver](../cv-analytics-webhook-receiver) - Go webhook handler
- [cv-analytics-processor](../cv-analytics-processor) - AWS Lambda event processor
- [MyAIAgentPrivate](../MyAIAgentPrivate) - Main agent application

## Next Steps

- [ ] Add session grouping view (SessionViewer.tsx)
- [ ] Implement date range filtering (FilterBar.tsx)
- [ ] Add export to CSV feature
- [ ] Enable real-time notifications for high match scores
- [ ] Create admin dashboard for webhook health monitoring
- [ ] Add dark mode toggle using MUI theme switching
# Dashboard
