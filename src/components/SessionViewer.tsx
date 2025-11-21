import {
  Card,
  CardContent,
  CardHeader,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Chip,
  Box,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { AnalyticsRecord } from '../types'

interface SessionViewerProps {
  records: AnalyticsRecord[]
  loading?: boolean
}

interface SessionGroup {
  sessionId: string
  queries: AnalyticsRecord[]
  totalQueries: number
  avgScore: number
  fullMatches: number
  firstQuery: string
  lastTimestamp: number
}

/**
 * SessionViewer Component
 * Groups analytics records by session ID for session-based analysis
 * Follows Single Responsibility Principle - only handles session visualization
 */
export function SessionViewer({ records, loading = false }: SessionViewerProps) {
  // Group records by session ID
  const sessionGroups = groupBySession(records)

  // Sort sessions by most recent activity
  const sortedSessions = Array.from(sessionGroups.values()).sort(
    (a, b) => b.lastTimestamp - a.lastTimestamp
  )

  if (loading && !records.length) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardHeader title="Session Tracker" subheader="Grouping queries by session..." />
        <CardContent sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title="Session Tracker"
        subheader={`${sortedSessions.length} active sessions`}
      />
      <CardContent sx={{ maxHeight: 600, overflow: 'auto' }}>
        {sortedSessions.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No sessions yet. Sessions will appear as queries arrive.
          </Typography>
        ) : (
          sortedSessions.map((session) => (
            <SessionAccordion key={session.sessionId} session={session} />
          ))
        )}
      </CardContent>
    </Card>
  )
}

/**
 * SessionAccordion Component
 * Displays individual session details in an expandable accordion
 * Follows Open/Closed Principle - can extend without modifying
 */
function SessionAccordion({ session }: { session: SessionGroup }) {
  const getScoreColor = (score: number): string => {
    if (score >= 80) return '#4caf50'
    if (score >= 50) return '#ff9800'
    return '#f44336'
  }

  return (
    <Accordion sx={{ mb: 1 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
          <Typography variant="body2" sx={{ fontFamily: 'monospace', minWidth: 100 }}>
            {session.sessionId.substring(0, 12)}...
          </Typography>
          <Chip
            label={`${session.totalQueries} queries`}
            size="small"
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`${(session.avgScore || 0).toFixed(1)}% avg`}
            size="small"
            sx={{ backgroundColor: getScoreColor(session.avgScore || 0), color: 'white' }}
          />
          <Chip
            label={`${session.fullMatches} full matches`}
            size="small"
            color="success"
            variant="outlined"
          />
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            First query: {session.firstQuery}
          </Typography>
          <List dense>
            {session.queries.map((query, idx) => (
              <ListItem key={query.requestId || idx} sx={{ pl: 0 }}>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">{query.query}</Typography>
                      <Chip
                        label={query.matchType.toUpperCase()}
                        size="small"
                        color={
                          query.matchType === 'full'
                            ? 'success'
                            : query.matchType === 'partial'
                            ? 'warning'
                            : 'error'
                        }
                      />
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                      <Chip label={`Score: ${query.matchScore}%`} size="small" variant="outlined" />
                      <Chip
                        label={`${query.vectorMatches} vectors`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </AccordionDetails>
    </Accordion>
  )
}

/**
 * Group analytics records by session ID
 * Pure function following Functional Programming principles
 * @param records Array of analytics records
 * @returns Map of session ID to session group data
 */
function groupBySession(records: AnalyticsRecord[]): Map<string, SessionGroup> {
  const sessions = new Map<string, SessionGroup>()

  records.forEach((record) => {
    const existing = sessions.get(record.sessionId)

    if (!existing) {
      // Create new session group
      sessions.set(record.sessionId, {
        sessionId: record.sessionId,
        queries: [record],
        totalQueries: 1,
        avgScore: record.matchScore,
        fullMatches: record.matchType === 'full' ? 1 : 0,
        firstQuery: record.query,
        lastTimestamp: record.timestamp || 0,
      })
    } else {
      // Update existing session group
      existing.queries.push(record)
      existing.totalQueries += 1
      existing.avgScore =
        (existing.avgScore * (existing.totalQueries - 1) + record.matchScore) /
        existing.totalQueries
      existing.fullMatches += record.matchType === 'full' ? 1 : 0
      existing.lastTimestamp = Math.max(existing.lastTimestamp, record.timestamp || 0)
    }
  })

  return sessions
}

export default SessionViewer
