/**
 * MatchTypeChart Component Tests
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MatchTypeChart } from './MatchTypeChart'
import type { AnalyticsRecord } from '../types'

const createMockRecords = (fullCount: number, partialCount: number, noneCount: number): AnalyticsRecord[] => {
    const records: AnalyticsRecord[] = []

    for (let i = 0; i < fullCount; i++) {
        records.push({
            requestId: `full-${i}`,
            query: 'Full match query',
            matchType: 'full',
            matchScore: 95,
            reasoning: 'Full match',
            vectorMatches: 3,
            sessionId: 'session-1',
            week: '2025-W49',
            timestamp: Date.now(),
        })
    }

    for (let i = 0; i < partialCount; i++) {
        records.push({
            requestId: `partial-${i}`,
            query: 'Partial match query',
            matchType: 'partial',
            matchScore: 65,
            reasoning: 'Partial match',
            vectorMatches: 1,
            sessionId: 'session-2',
            week: '2025-W49',
            timestamp: Date.now(),
        })
    }

    for (let i = 0; i < noneCount; i++) {
        records.push({
            requestId: `none-${i}`,
            query: 'No match query',
            matchType: 'none',
            matchScore: 10,
            reasoning: 'No match',
            vectorMatches: 0,
            sessionId: 'session-3',
            week: '2025-W49',
            timestamp: Date.now(),
        })
    }

    return records
}

describe('MatchTypeChart', () => {
    it('should render loading state', () => {
        render(<MatchTypeChart records={[]} loading={true} />)
        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('should render with empty records', () => {
        render(<MatchTypeChart records={[]} />)
        expect(screen.getByText(/Match Type Distribution/i)).toBeInTheDocument()
    })

    it('should render chart with data', () => {
        const records = createMockRecords(10, 5, 3)
        render(<MatchTypeChart records={records} />)
        expect(screen.getByText(/Match Type Distribution/i)).toBeInTheDocument()
    })

    it('should render chart type toggle buttons', () => {
        const records = createMockRecords(5, 3, 2)
        render(<MatchTypeChart records={records} />)
        // Should have chart type toggle buttons
        expect(screen.getByRole('group')).toBeInTheDocument()
    })

    it('should handle all records being one type', () => {
        const records = createMockRecords(10, 0, 0)
        render(<MatchTypeChart records={records} />)
        expect(screen.getByText(/Match Type Distribution/i)).toBeInTheDocument()
    })
})
