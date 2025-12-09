/**
 * Analytics Record from AWS
 * Matches the webhook payload structure from cv-analytics-webhook-receiver
 */
export interface AnalyticsRecord {
  id?: string  // Firestore document ID (optional, added when reading from Firestore)
  requestId: string
  query: string
  matchType: 'full' | 'partial' | 'none'
  matchScore: number
  reasoning: string
  vectorMatches: number
  sessionId: string
  week: string
  timestamp?: number
}

/**
 * Aggregated analytics data for charts
 */
export interface AnalyticsSummary {
  totalQueries: number
  fullMatches: number
  partialMatches: number
  noMatches: number
  averageScore: number
  uniqueSessions: number
}

/**
 * Time-series data point
 */
export interface TimeSeriesPoint {
  timestamp: number
  date: string
  count: number
  averageScore?: number
}

/**
 * Match type distribution
 */
export interface MatchTypeDistribution {
  name: string
  value: number
  percentage: number
}
