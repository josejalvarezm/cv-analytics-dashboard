import { Card, CardContent, CardHeader, Box, CircularProgress } from '@mui/material'
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'
import { AnalyticsRecord } from '../types'

interface MatchTypeChartProps {
  records: AnalyticsRecord[]
  loading?: boolean
}

/**
 * Pie chart showing distribution of match types
 */
export function MatchTypeChart({ records, loading = false }: MatchTypeChartProps) {
  // Calculate distribution
  const distribution = {
    full: records.filter((r) => r.matchType === 'full').length,
    partial: records.filter((r) => r.matchType === 'partial').length,
    none: records.filter((r) => r.matchType === 'none').length,
  }

  const total = records.length || 1
  const data = [
    {
      name: 'Full Matches',
      value: distribution.full,
      percentage: ((distribution.full / total) * 100).toFixed(1),
    },
    {
      name: 'Partial Matches',
      value: distribution.partial,
      percentage: ((distribution.partial / total) * 100).toFixed(1),
    },
    {
      name: 'No Matches',
      value: distribution.none,
      percentage: ((distribution.none / total) * 100).toFixed(1),
    },
  ]

  const COLORS = ['#4caf50', '#ff9800', '#f44336']

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title="Match Type Distribution" subheader={`${total} total queries`} />
      <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {loading ? (
          <CircularProgress />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ percentage }) => `${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value} queries`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}

export default MatchTypeChart
