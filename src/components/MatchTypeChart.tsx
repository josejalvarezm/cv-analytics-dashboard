import { useState } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
  alpha,
} from '@mui/material'
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import PieChartIcon from '@mui/icons-material/PieChart'
import DonutLargeIcon from '@mui/icons-material/DonutLarge'
import BarChartIcon from '@mui/icons-material/BarChart'
import ViewInArIcon from '@mui/icons-material/ViewInAr'
import { AnalyticsRecord } from '../types'

type ChartType = 'donut' | 'pie' | 'bar' | '3d'

interface MatchTypeChartProps {
  records: AnalyticsRecord[]
  loading?: boolean
}

/**
 * Chart showing distribution of match types with multiple visualization options
 */
export function MatchTypeChart({ records, loading = false }: MatchTypeChartProps) {
  const [chartType, setChartType] = useState<ChartType>('donut')

  // Calculate distribution
  const distribution = {
    full: records.filter((r) => r.matchType === 'full').length,
    partial: records.filter((r) => r.matchType === 'partial').length,
    none: records.filter((r) => r.matchType === 'none').length,
  }

  const total = records.length || 1
  const data = [
    {
      name: 'Full',
      fullName: 'Full Matches',
      value: distribution.full,
      percentage: ((distribution.full / total) * 100).toFixed(1),
    },
    {
      name: 'Partial',
      fullName: 'Partial Matches',
      value: distribution.partial,
      percentage: ((distribution.partial / total) * 100).toFixed(1),
    },
    {
      name: 'None',
      fullName: 'No Matches',
      value: distribution.none,
      percentage: ((distribution.none / total) * 100).toFixed(1),
    },
  ]

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'] // Modern emerald, amber, red

  const renderDonutChart = () => (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <defs>
          {COLORS.map((color, i) => (
            <linearGradient key={`gradient-${i}`} id={`gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.7} />
            </linearGradient>
          ))}
        </defs>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={({ percentage }) => `${percentage}%`}
          labelLine={false}
        >
          {data.map((_, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={`url(#gradient-${index})`}
              stroke={COLORS[index]}
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value, name) => [`${value} queries`, name]}
          contentStyle={{ 
            borderRadius: 8, 
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            border: 'none'
          }}
        />
        <Legend 
          formatter={(value) => <span style={{ color: '#666', fontSize: 12 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )

  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={100}
          dataKey="value"
          label={({ percentage }) => `${percentage}%`}
          labelLine={false}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value, name) => [`${value} queries`, name]}
          contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 20, right: 30 }}>
        <defs>
          {COLORS.map((color, i) => (
            <linearGradient key={`bar-gradient-${i}`} id={`bar-gradient-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity={0.8} />
              <stop offset="100%" stopColor={color} stopOpacity={1} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
        <XAxis type="number" />
        <YAxis 
          dataKey="name" 
          type="category" 
          width={60}
          tick={{ fontSize: 12 }}
        />
        <Tooltip 
          formatter={(value) => [`${value} queries`]}
          contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
        />
        <Bar 
          dataKey="value" 
          radius={[0, 4, 4, 0]}
          barSize={30}
        >
          {data.map((_, index) => (
            <Cell key={`bar-${index}`} fill={`url(#bar-gradient-${index})`} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )

  const render3DChart = () => (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <defs>
          {COLORS.map((color, i) => (
            <linearGradient key={`3d-gradient-${i}`} id={`3d-gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="50%" stopColor={color} stopOpacity={0.9} />
              <stop offset="100%" stopColor={alpha(color, 0.5)} stopOpacity={0.6} />
            </linearGradient>
          ))}
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="3" dy="6" stdDeviation="4" floodOpacity="0.3"/>
          </filter>
        </defs>
        {/* Shadow layer */}
        <Pie
          data={data}
          cx="50%"
          cy="55%"
          innerRadius={50}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell key={`shadow-${index}`} fill="rgba(0,0,0,0.15)" />
          ))}
        </Pie>
        {/* Main chart */}
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
          label={({ percentage }) => `${percentage}%`}
          labelLine={false}
          filter="url(#shadow)"
        >
          {data.map((_, index) => (
            <Cell 
              key={`3d-${index}`} 
              fill={`url(#3d-gradient-${index})`}
              stroke={COLORS[index]}
              strokeWidth={1}
            />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value, name) => [`${value} queries`, name]}
          contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )

  const renderChart = () => {
    switch (chartType) {
      case 'pie': return renderPieChart()
      case 'bar': return renderBarChart()
      case '3d': return render3DChart()
      case 'donut':
      default: return renderDonutChart()
    }
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader 
        title="Match Type Distribution" 
        subheader={`${records.length} total queries`}
        action={
          <ToggleButtonGroup
            value={chartType}
            exclusive
            onChange={(_, value) => value && setChartType(value)}
            size="small"
            sx={{ mr: 1 }}
          >
            <ToggleButton value="donut" title="Donut Chart">
              <DonutLargeIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="pie" title="Pie Chart">
              <PieChartIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="bar" title="Bar Chart">
              <BarChartIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="3d" title="3D Effect">
              <ViewInArIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
        }
      />
      <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', pt: 0 }}>
        {loading ? <CircularProgress /> : renderChart()}
      </CardContent>
    </Card>
  )
}

export default MatchTypeChart
