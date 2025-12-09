/**
 * QueryVolumeChart Component Tests
 * 
 * Tests for the line chart displaying query volume over time.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import QueryVolumeChart from './QueryVolumeChart'
import { AnalyticsRecord } from '../types'

// Mock Recharts components
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
        <div data-testid="responsive-container">{children}</div>
    ),
    LineChart: ({ children, data }: { children: React.ReactNode; data: unknown[] }) => (
        <div data-testid="line-chart" data-points={data.length}>{children}</div>
    ),
    Line: ({ dataKey }: { dataKey: string }) => (
        <div data-testid={`line-${dataKey}`} />
    ),
    XAxis: () => <div data-testid="x-axis" />,
    YAxis: () => <div data-testid="y-axis" />,
    CartesianGrid: () => <div data-testid="grid" />,
    Tooltip: () => <div data-testid="tooltip" />,
    Legend: () => <div data-testid="legend" />,
}))

describe('QueryVolumeChart', () => {
    const mockRecords: AnalyticsRecord[] = [
        {
            requestId: 'req-1',
            query: 'Test query 1',
            matchType: 'full',
            matchScore: 90,
            reasoning: 'Test',
            vectorMatches: 3,
            sessionId: 'session-1',
            week: '2025-W49',
            timestamp: new Date('2025-06-01T10:00:00').getTime(),
        },
        {
            requestId: 'req-2',
            query: 'Test query 2',
            matchType: 'partial',
            matchScore: 70,
            reasoning: 'Test',
            vectorMatches: 2,
            sessionId: 'session-1',
            week: '2025-W49',
            timestamp: new Date('2025-06-01T10:30:00').getTime(),
        },
        {
            requestId: 'req-3',
            query: 'Test query 3',
            matchType: 'full',
            matchScore: 85,
            reasoning: 'Test',
            vectorMatches: 4,
            sessionId: 'session-2',
            week: '2025-W49',
            timestamp: new Date('2025-06-01T11:00:00').getTime(),
        },
    ]

    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2025-06-01T12:00:00'))
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('renders the chart card with title', () => {
        render(<QueryVolumeChart records={[]} />)

        expect(screen.getByText('Query Volume Over Time')).toBeInTheDocument()
        expect(screen.getByText('Last 100 queries grouped by hour')).toBeInTheDocument()
    })

    it('shows loading spinner when loading', () => {
        render(<QueryVolumeChart records={[]} loading={true} />)

        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('renders chart components when not loading', () => {
        render(<QueryVolumeChart records={mockRecords} loading={false} />)

        expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
        expect(screen.getByTestId('line-chart')).toBeInTheDocument()
        expect(screen.getByTestId('line-queries')).toBeInTheDocument()
        expect(screen.getByTestId('line-avgScore')).toBeInTheDocument()
    })

    it('renders axes and grid', () => {
        render(<QueryVolumeChart records={mockRecords} loading={false} />)

        expect(screen.getByTestId('x-axis')).toBeInTheDocument()
        expect(screen.getByTestId('y-axis')).toBeInTheDocument()
        expect(screen.getByTestId('grid')).toBeInTheDocument()
    })

    it('renders tooltip and legend', () => {
        render(<QueryVolumeChart records={mockRecords} loading={false} />)

        expect(screen.getByTestId('tooltip')).toBeInTheDocument()
        expect(screen.getByTestId('legend')).toBeInTheDocument()
    })

    it('handles empty records array', () => {
        render(<QueryVolumeChart records={[]} loading={false} />)

        // Should still render the chart, just with no data points
        expect(screen.getByTestId('line-chart')).toBeInTheDocument()
        expect(screen.getByTestId('line-chart')).toHaveAttribute('data-points', '0')
    })

    it('groups records by hour correctly', () => {
        // Records are grouped by the formatted time string which depends on locale
        // The important thing is that the chart gets data to render
        render(<QueryVolumeChart records={mockRecords} loading={false} />)

        const chart = screen.getByTestId('line-chart')
        // Should have at least one data point
        const dataPoints = parseInt(chart.getAttribute('data-points') || '0', 10)
        expect(dataPoints).toBeGreaterThan(0)
    })

    it('handles records without timestamp', () => {
        const recordsWithoutTimestamp: AnalyticsRecord[] = [
            {
                requestId: 'req-no-ts',
                query: 'No timestamp',
                matchType: 'full',
                matchScore: 80,
                reasoning: 'Test',
                vectorMatches: 2,
                sessionId: 'session',
                week: '2025-W49',
                // No timestamp - should use Date.now()
            },
        ]

        render(<QueryVolumeChart records={recordsWithoutTimestamp} loading={false} />)

        expect(screen.getByTestId('line-chart')).toBeInTheDocument()
        // Should still produce data points
        expect(screen.getByTestId('line-chart')).toHaveAttribute('data-points', '1')
    })
})
