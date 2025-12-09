/**
 * LiveFeed Component Tests
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LiveFeed } from './LiveFeed'
import type { AnalyticsRecord } from '../types'

const mockRecords: AnalyticsRecord[] = [
    {
        requestId: 'req-1',
        query: 'What is Jose\'s TypeScript experience?',
        matchType: 'full',
        matchScore: 95,
        reasoning: 'Found strong TypeScript skills',
        vectorMatches: 3,
        sessionId: 'session-1',
        week: '2025-W49',
        timestamp: Date.now() - 1000 * 60 * 5, // 5 minutes ago
    },
    {
        requestId: 'req-2',
        query: 'Does Jose have AWS experience?',
        matchType: 'partial',
        matchScore: 75,
        reasoning: 'Some AWS experience found',
        vectorMatches: 2,
        sessionId: 'session-2',
        week: '2025-W49',
        timestamp: Date.now() - 1000 * 60 * 30, // 30 minutes ago
    },
    {
        requestId: 'req-3',
        query: 'Python machine learning skills',
        matchType: 'none',
        matchScore: 20,
        reasoning: 'Limited Python ML experience',
        vectorMatches: 0,
        sessionId: 'session-3',
        week: '2025-W49',
        timestamp: Date.now() - 1000 * 60 * 60, // 1 hour ago
    },
]

describe('LiveFeed', () => {
    it('should render loading state', () => {
        render(<LiveFeed records={[]} loading={true} />)
        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('should render error state', () => {
        render(<LiveFeed records={[]} error="Connection failed" />)
        expect(screen.getByText(/Connection failed/i)).toBeInTheDocument()
    })

    it('should render empty state', () => {
        render(<LiveFeed records={[]} />)
        expect(screen.getByText(/No queries/i)).toBeInTheDocument()
    })

    it('should render records list', () => {
        render(<LiveFeed records={mockRecords} />)
        expect(screen.getByText(/TypeScript experience/i)).toBeInTheDocument()
        expect(screen.getByText(/AWS experience/i)).toBeInTheDocument()
    })

    it('should display match type chips', () => {
        render(<LiveFeed records={mockRecords} />)
        // The component displays match types in uppercase
        expect(screen.getByText('FULL')).toBeInTheDocument()
        expect(screen.getByText('PARTIAL')).toBeInTheDocument()
    })

    it('should display match scores', () => {
        render(<LiveFeed records={mockRecords} />)
        expect(screen.getByText(/95%/i)).toBeInTheDocument()
        expect(screen.getByText(/75%/i)).toBeInTheDocument()
    })

    it('should render the component title', () => {
        render(<LiveFeed records={mockRecords} />)
        expect(screen.getByText(/Live Query Feed/i)).toBeInTheDocument()
    })
})
