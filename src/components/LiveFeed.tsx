import { useState, useMemo } from 'react'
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
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stack,
  useTheme,
} from '@mui/material'
import { AnalyticsRecord } from '../types'

interface LiveFeedProps {
  records: AnalyticsRecord[]
  loading?: boolean
  error?: string | null
}

const ITEMS_PER_PAGE = 7

type TimeRange = '1h' | '12h' | '24h' | '3d' | '7d' | '30d' | 'custom'

interface TimeRangeOption {
  value: TimeRange
  label: string
  hours?: number
}

const TIME_RANGE_OPTIONS: TimeRangeOption[] = [
  { value: '1h', label: 'Last hour', hours: 1 },
  { value: '12h', label: 'Last 12 hours', hours: 12 },
  { value: '24h', label: 'Last 24 hours', hours: 24 },
  { value: '3d', label: 'Last 3 days', hours: 72 },
  { value: '7d', label: 'Last week', hours: 168 },
  { value: '30d', label: 'Last 30 days', hours: 720 },
  { value: 'custom', label: 'Custom range' },
]

/**
 * Displays real-time query activity as a paginated list with time filtering
 */
export function LiveFeed({ records, loading = false, error = null }: LiveFeedProps) {
  const theme = useTheme()
  const [page, setPage] = useState(1)
  const [timeRange, setTimeRange] = useState<TimeRange>('24h')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  // Date validation
  const dateValidation = useMemo(() => {
    if (timeRange !== 'custom') {
      return { isValid: true, startError: '', endError: '' }
    }

    const now = new Date()
    const startDate = customStart ? new Date(customStart) : null
    const endDate = customEnd ? new Date(customEnd) : null

    let startError = ''
    let endError = ''

    // Check if start date is in the future
    if (startDate && startDate > now) {
      startError = 'Start date cannot be in the future'
    }

    // Check if end date is in the future
    if (endDate && endDate > now) {
      endError = 'End date cannot be in the future'
    }

    // Check if end date is before start date
    if (startDate && endDate && endDate < startDate) {
      endError = 'End date must be after start date'
    }

    // Check if dates are valid
    if (customStart && isNaN(startDate?.getTime() || NaN)) {
      startError = 'Invalid date format'
    }
    if (customEnd && isNaN(endDate?.getTime() || NaN)) {
      endError = 'Invalid date format'
    }

    return {
      isValid: !startError && !endError,
      startError,
      endError,
    }
  }, [timeRange, customStart, customEnd])

  // Filter records by time range
  const filteredRecords = useMemo(() => {
    const now = Date.now()
    const option = TIME_RANGE_OPTIONS.find(o => o.value === timeRange)
    
    if (timeRange === 'custom') {
      // Don't filter if validation fails
      if (!dateValidation.isValid) {
        return []
      }
      const startTs = customStart ? new Date(customStart).getTime() : 0
      const endTs = customEnd ? new Date(customEnd).getTime() : now
      return records.filter(r => {
        const ts = r.timestamp || 0
        return ts >= startTs && ts <= endTs
      })
    }
    
    if (option?.hours) {
      const cutoff = now - (option.hours * 60 * 60 * 1000)
      return records.filter(r => (r.timestamp || 0) >= cutoff)
    }
    
    return records
  }, [records, timeRange, customStart, customEnd, dateValidation.isValid])

  const totalPages = Math.ceil(filteredRecords.length / ITEMS_PER_PAGE)
  const startIndex = (page - 1) * ITEMS_PER_PAGE
  const displayedRecords = filteredRecords.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
  }

  const handleTimeRangeChange = (value: TimeRange) => {
    setTimeRange(value)
    setPage(1) // Reset to first page when filter changes
  }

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
      <CardHeader 
        title="Live Query Feed" 
        subheader={`${filteredRecords.length} queries${totalPages > 1 ? ` • Page ${page} of ${totalPages}` : ''}`} 
      />
      <CardContent sx={{ flex: 1, overflow: 'auto', p: 0 }}>
        {/* Time Range Filter */}
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Stack spacing={2}>
            <FormControl size="small" sx={{ minWidth: 150, maxWidth: 200 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => handleTimeRangeChange(e.target.value as TimeRange)}
              >
                {TIME_RANGE_OPTIONS.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {timeRange === 'custom' && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexWrap: 'wrap' }}>
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Start Date"
                  value={customStart}
                  onChange={(e) => { setCustomStart(e.target.value); setPage(1); }}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ max: new Date().toISOString().slice(0, 16) }}
                  error={!!dateValidation.startError}
                  helperText={dateValidation.startError}
                  fullWidth
                  sx={{ minWidth: 200, flex: 1 }}
                />
                <TextField
                  size="small"
                  type="datetime-local"
                  label="End Date"
                  value={customEnd}
                  onChange={(e) => { setCustomEnd(e.target.value); setPage(1); }}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ 
                    min: customStart || undefined,
                    max: new Date().toISOString().slice(0, 16) 
                  }}
                  error={!!dateValidation.endError}
                  helperText={dateValidation.endError}
                  fullWidth
                  sx={{ minWidth: 200, flex: 1 }}
                />
              </Stack>
            )}
          </Stack>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        
        {timeRange === 'custom' && !dateValidation.isValid && (
          <Alert severity="warning" sx={{ m: 2 }}>
            Please fix the date errors above to see results.
          </Alert>
        )}

        {loading && !records.length && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && !records.length && !error && (
          <Alert severity="info">No queries yet. Waiting for data...</Alert>
        )}

        <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
          {displayedRecords.map((record, index) => (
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

        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color="primary"
              showFirstButton
              showLastButton
              siblingCount={1}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default LiveFeed
