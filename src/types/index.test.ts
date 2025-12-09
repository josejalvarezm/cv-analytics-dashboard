/**
 * Analytics Types Tests
 * 
 * Tests for type definitions and type guards.
 */

import { describe, it, expect } from 'vitest'
import type { AnalyticsRecord, AnalyticsSummary } from './index'

describe('AnalyticsRecord Type', () => {
    it('should accept valid full match record', () => {
        const record: AnalyticsRecord = {
            requestId: 'req-123',
            query: 'What is Jose\'s experience with TypeScript?',
            matchType: 'full',
            matchScore: 95,
            reasoning: 'Strong TypeScript skills found',
            vectorMatches: 3,
            sessionId: 'session-abc',
            week: '2025-W49',
            timestamp: 1733760000000,
        }

        expect(record.requestId).toBe('req-123')
        expect(record.matchType).toBe('full')
        expect(record.matchScore).toBe(95)
    })

    it('should accept valid partial match record', () => {
        const record: AnalyticsRecord = {
            requestId: 'req-456',
            query: 'Python skills?',
            matchType: 'partial',
            matchScore: 60,
            reasoning: 'Some Python experience',
            vectorMatches: 1,
            sessionId: 'session-def',
            week: '2025-W49',
        }

        expect(record.matchType).toBe('partial')
    })

    it('should accept valid no match record', () => {
        const record: AnalyticsRecord = {
            requestId: 'req-789',
            query: 'Rust experience?',
            matchType: 'none',
            matchScore: 0,
            reasoning: 'No Rust experience found',
            vectorMatches: 0,
            sessionId: 'session-ghi',
            week: '2025-W49',
        }

        expect(record.matchType).toBe('none')
        expect(record.matchScore).toBe(0)
    })

    it('should allow optional id and timestamp', () => {
        const record: AnalyticsRecord = {
            id: 'firestore-doc-id',
            requestId: 'req-optional',
            query: 'Test query',
            matchType: 'full',
            matchScore: 100,
            reasoning: 'Test',
            vectorMatches: 1,
            sessionId: 'session',
            week: '2025-W49',
            timestamp: 1733760000000,
        }

        expect(record.id).toBe('firestore-doc-id')
        expect(record.timestamp).toBe(1733760000000)
    })
})

describe('AnalyticsSummary Type', () => {
    it('should accept valid summary', () => {
        const summary: AnalyticsSummary = {
            totalQueries: 100,
            fullMatches: 70,
            partialMatches: 20,
            noMatches: 10,
            averageScore: 75.5,
            uniqueSessions: 25,
        }

        expect(summary.totalQueries).toBe(100)
        expect(summary.fullMatches + summary.partialMatches + summary.noMatches).toBe(100)
    })

    it('should handle edge case with zero queries', () => {
        const summary: AnalyticsSummary = {
            totalQueries: 0,
            fullMatches: 0,
            partialMatches: 0,
            noMatches: 0,
            averageScore: 0,
            uniqueSessions: 0,
        }

        expect(summary.totalQueries).toBe(0)
        expect(summary.averageScore).toBe(0)
    })
})

describe('Type Utilities', () => {
    it('should correctly validate matchType literals', () => {
        const validTypes = ['full', 'partial', 'none'] as const

        validTypes.forEach(type => {
            const record: AnalyticsRecord = {
                requestId: 'test',
                query: 'test',
                matchType: type,
                matchScore: 50,
                reasoning: 'test',
                vectorMatches: 0,
                sessionId: 'test',
                week: '2025-W49',
            }
            expect(record.matchType).toBe(type)
        })
    })

    it('should handle score boundaries', () => {
        const minScoreRecord: AnalyticsRecord = {
            requestId: 'min',
            query: 'test',
            matchType: 'none',
            matchScore: 0,
            reasoning: 'test',
            vectorMatches: 0,
            sessionId: 'test',
            week: '2025-W49',
        }

        const maxScoreRecord: AnalyticsRecord = {
            requestId: 'max',
            query: 'test',
            matchType: 'full',
            matchScore: 100,
            reasoning: 'test',
            vectorMatches: 5,
            sessionId: 'test',
            week: '2025-W49',
        }

        expect(minScoreRecord.matchScore).toBe(0)
        expect(maxScoreRecord.matchScore).toBe(100)
    })
})
