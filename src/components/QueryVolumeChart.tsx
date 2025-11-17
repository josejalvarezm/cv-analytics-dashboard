import { Card, CardContent, CardHeader, CircularProgress } from '@mui/material'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { AnalyticsRecord } from '../types'

interface QueryVolumeChartProps {
  records: AnalyticsRecord[]
  loading?: boolean
}

/**
 * Line chart showing query volume over time (hourly)
 */
export function QueryVolumeChart({ records, loading = false }: QueryVolumeChartProps) {
  // Group records by hour
  const volumeByHour: Record<string, { count: number; avgScore: number }> = {}

  records.forEach((record) => {
    const timestamp = record.timestamp || Date.now()
    const date = new Date(timestamp)
    const hour = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

    if (!volumeByHour[hour]) {
      volumeByHour[hour] = { count: 0, avgScore: 0 }
    }
    volumeByHour[hour].count += 1
    volumeByHour[hour].avgScore =
      (volumeByHour[hour].avgScore * (volumeByHour[hour].count - 1) +
        record.matchScore) /
      volumeByHour[hour].count
  })

  const data = Object.entries(volumeByHour)
    .map(([hour, { count, avgScore }]) => ({
      time: hour,
      queries: count,
      avgScore: Math.round(avgScore * 10) / 10,
    }))
    .reverse() // Show oldest first

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title="Query Volume Over Time" subheader="Last 100 queries grouped by hour" />
      <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {loading ? (
          <CircularProgress />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="queries"
                stroke="#8884d8"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="avgScore"
                stroke="#82ca9d"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}

export default QueryVolumeChart
