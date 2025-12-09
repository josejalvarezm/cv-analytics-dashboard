/**
 * SessionViewer Component Tests
 * 
 * Tests for the session grouping and accordion display component.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { SessionViewer } from './SessionViewer'
import { AnalyticsRecord } from '../types'

// Mock ExpandMoreIcon to avoid import issues
vi.mock('@mui/icons-material/ExpandMore', () => ({
    default: () => <span data-testid="expand-icon">▼</span>,
}))

describe('SessionViewer', () => {
    const mockRecords: AnalyticsRecord[] = [
        {
            requestId: 'req-1',
            query: 'What are your TypeScript skills?',
            matchType: 'full',
            matchScore: 95,
            reasoning: 'Strong TypeScript experience',
            vectorMatches: 4,
            sessionId: 'session-abc123',
            week: '2025-W49',
            timestamp: Date.now() - 10000,
        },
        {
            requestId: 'req-2',
            query: 'Tell me about your Angular projects',
            matchType: 'full',
            matchScore: 90,
            reasoning: 'Multiple Angular projects',
            vectorMatches: 3,
            sessionId: 'session-abc123',
            week: '2025-W49',
            timestamp: Date.now() - 5000,
        },
        {
            requestId: 'req-3',
            query: 'Do you have AWS experience?',
            matchType: 'partial',
            matchScore: 70,
            reasoning: 'Some AWS experience',
            vectorMatches: 2,
            sessionId: 'session-def456',
            week: '2025-W49',
            timestamp: Date.now(),
        },
    ]

    it('renders the session tracker card with title', () => {
        render(<SessionViewer records={[]} />)

        expect(screen.getByText('Session Tracker')).toBeInTheDocument()
    })

    it('shows loading state when loading with no records', () => {
        render(<SessionViewer records={[]} loading={true} />)

        expect(screen.getByText('Grouping queries by session...')).toBeInTheDocument()
        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('shows empty state message when no sessions', () => {
        render(<SessionViewer records={[]} loading={false} />)

        expect(screen.getByText('No sessions yet. Sessions will appear as queries arrive.')).toBeInTheDocument()
    })

    it('displays correct session count in subheader', () => {
        render(<SessionViewer records={mockRecords} />)

        // 3 records in 2 sessions
        expect(screen.getByText('2 active sessions')).toBeInTheDocument()
    })

    it('groups records by session ID correctly', () => {
        render(<SessionViewer records={mockRecords} />)

        // Should show truncated session IDs
        expect(screen.getByText('session-abc1...')).toBeInTheDocument()
        expect(screen.getByText('session-def4...')).toBeInTheDocument()
    })

    it('shows correct query count per session', () => {
        render(<SessionViewer records={mockRecords} />)

        // First session has 2 queries, second has 1
        expect(screen.getByText('2 queries')).toBeInTheDocument()
        expect(screen.getByText('1 queries')).toBeInTheDocument()
    })

    it('displays full match count as chips', () => {
        render(<SessionViewer records={mockRecords} />)

        // session-abc123 has 2 full matches, session-def456 has 0
        // The component displays "X full matches" format
        expect(screen.getByText('2 full matches')).toBeInTheDocument()
        expect(screen.getByText('0 full matches')).toBeInTheDocument()
    })

    it('can expand accordion to see query details', async () => {
        const user = userEvent.setup()
        render(<SessionViewer records={mockRecords} />)

        // Find and click an accordion
        const expandIcons = screen.getAllByTestId('expand-icon')
        await user.click(expandIcons[0])

        // After expanding, should see query text (may appear multiple times in different contexts)
        const queryTexts = screen.getAllByText(/What are your TypeScript skills/)
        expect(queryTexts.length).toBeGreaterThan(0)
    })

    it('sorts sessions by most recent activity', () => {
        render(<SessionViewer records={mockRecords} />)

        // session-def456 is more recent (timestamp: Date.now())
        // so it should appear first
        const sessionIds = screen.getAllByText(/session-/)
        expect(sessionIds[0]).toHaveTextContent('session-def4')
    })

    it('displays match score with appropriate styling', () => {
        render(<SessionViewer records={mockRecords} />)

        // Both sessions should show average scores
        // session-abc123: (95 + 90) / 2 = 92.5
        // session-def456: 70
        // The component displays as "XX.X% avg" format
        expect(screen.getByText('92.5% avg')).toBeInTheDocument()
        expect(screen.getByText('70.0% avg')).toBeInTheDocument()
    })

    it('handles records without timestamp gracefully', () => {
        const recordsNoTs: AnalyticsRecord[] = [
            {
                requestId: 'req-no-ts',
                query: 'No timestamp query',
                matchType: 'full',
                matchScore: 80,
                reasoning: 'Test',
                vectorMatches: 2,
                sessionId: 'session-notimestamp',
                week: '2025-W49',
                // No timestamp
            },
        ]

        render(<SessionViewer records={recordsNoTs} />)

        expect(screen.getByText('1 active sessions')).toBeInTheDocument()
        expect(screen.getByText('session-noti...')).toBeInTheDocument()
    })
})
