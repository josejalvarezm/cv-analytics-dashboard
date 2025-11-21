import {
  Box,
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Typography,
  useTheme,
} from '@mui/material'
import { AnalyticsRecord } from '../types'

interface LiveFeedProps {
  records: AnalyticsRecord[]
  loading?: boolean
  error?: string | null
}

/**
 * Displays real-time query activity as a scrollable list
 */
export function LiveFeed({ records, loading = false, error = null }: LiveFeedProps) {
  const theme = useTheme()

  const getMatchTypeColor = (matchType: string) => {
    switch (matchType) {
      case 'full':
        return 'success'
      case 'partial':
        return 'warning'
      case 'none':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader title="Live Query Feed" subheader={`${records.length} recent queries`} />
      <CardContent sx={{ flex: 1, overflow: 'auto', p: 0 }}>
        {error && <Alert severity="error">{error}</Alert>}

        {loading && !records.length && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && !records.length && !error && (
          <Alert severity="info">No queries yet. Waiting for data...</Alert>
        )}

        <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
          {records.map((record, index) => (
            <ListItem
              key={record.requestId || index}
              sx={{
                borderBottom: `1px solid ${theme.palette.divider}`,
                py: 2,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ flex: 1 }}>
                      {record.query}
                    </Typography>
                    {record.matchType && (
                      <Chip
                        label={record.matchType.toUpperCase()}
                        size="small"
                        color={getMatchTypeColor(record.matchType)}
                        variant="filled"
                      />
                    )}
                  </Box>
                }
                secondary={
                  <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                    <Chip
                      label={`Score: ${record.matchScore}%`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={`Matches: ${record.vectorMatches}`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={`Session: ${record.sessionId.substring(0, 8)}`}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  )
}

export default LiveFeed
