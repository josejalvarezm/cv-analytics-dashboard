/**
 * useRealtimeAnalytics Hook Tests
 * 
 * Tests for the real-time analytics data hook.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useRealtimeAnalytics } from './useRealtimeAnalytics'
import * as firebase from '../services/firebase'
import { AnalyticsRecord } from '../types'

// Mock the firebase service
vi.mock('../services/firebase', () => ({
    subscribeToAnalytics: vi.fn(),
}))

describe('useRealtimeAnalytics', () => {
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
            timestamp: Date.now(),
        },
        {
            requestId: 'req-2',
            query: 'Test query 2',
            matchType: 'partial',
            matchScore: 60,
            reasoning: 'Test',
            vectorMatches: 1,
            sessionId: 'session-2',
            week: '2025-W49',
            timestamp: Date.now(),
        },
    ]

    let mockUnsubscribe: () => void
    let capturedCallback: ((records: AnalyticsRecord[]) => void) | null = null

    beforeEach(() => {
        mockUnsubscribe = vi.fn()
        capturedCallback = null

        vi.mocked(firebase.subscribeToAnalytics).mockImplementation((callback): (() => void) => {
            capturedCallback = callback
            return mockUnsubscribe
        })
    })

    afterEach(() => {
        vi.clearAllMocks()
    })

    it('returns initial loading state', () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        expect(result.current.loading).toBe(true)
        expect(result.current.records).toEqual([])
        expect(result.current.error).toBeNull()
    })

    it('subscribes to analytics on mount', () => {
        renderHook(() => useRealtimeAnalytics())

        expect(firebase.subscribeToAnalytics).toHaveBeenCalledTimes(1)
        expect(firebase.subscribeToAnalytics).toHaveBeenCalledWith(expect.any(Function))
    })

    it('unsubscribes on unmount', () => {
        const { unmount } = renderHook(() => useRealtimeAnalytics())

        expect(mockUnsubscribe).not.toHaveBeenCalled()

        unmount()

        expect(mockUnsubscribe).toHaveBeenCalledTimes(1)
    })

    it('updates records when callback is invoked', async () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        // Simulate Firebase pushing new data
        act(() => {
            capturedCallback?.(mockRecords)
        })

        await waitFor(() => {
            expect(result.current.loading).toBe(false)
        })

        expect(result.current.records).toEqual(mockRecords)
        expect(result.current.records).toHaveLength(2)
    })

    it('sets loading to false after receiving data', async () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        expect(result.current.loading).toBe(true)

        act(() => {
            capturedCallback?.([])
        })

        await waitFor(() => {
            expect(result.current.loading).toBe(false)
        })
    })

    it('handles subscription error', () => {
        vi.mocked(firebase.subscribeToAnalytics).mockImplementation(() => {
            throw new Error('Firebase connection failed')
        })

        const { result } = renderHook(() => useRealtimeAnalytics())

        expect(result.current.loading).toBe(false)
        expect(result.current.error).toBe('Firebase connection failed')
        expect(result.current.records).toEqual([])
    })

    it('handles non-Error exceptions', () => {
        vi.mocked(firebase.subscribeToAnalytics).mockImplementation(() => {
            throw 'String error' // Non-Error type
        })

        const { result } = renderHook(() => useRealtimeAnalytics())

        expect(result.current.error).toBe('Failed to load analytics')
    })

    it('provides refresh function', () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        expect(typeof result.current.refresh).toBe('function')
    })

    it('refresh resets loading state', async () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        // Receive initial data
        act(() => {
            capturedCallback?.(mockRecords)
        })

        await waitFor(() => {
            expect(result.current.loading).toBe(false)
        })

        // Call refresh
        act(() => {
            result.current.refresh()
        })

        expect(result.current.loading).toBe(true)
        expect(result.current.error).toBeNull()
    })

    it('handles multiple data updates', async () => {
        const { result } = renderHook(() => useRealtimeAnalytics())

        // First update
        act(() => {
            capturedCallback?.([mockRecords[0]])
        })

        await waitFor(() => {
            expect(result.current.records).toHaveLength(1)
        })

        // Second update with more records
        act(() => {
            capturedCallback?.(mockRecords)
        })

        await waitFor(() => {
            expect(result.current.records).toHaveLength(2)
        })
    })
})
