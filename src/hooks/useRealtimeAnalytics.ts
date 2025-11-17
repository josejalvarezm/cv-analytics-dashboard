import { useEffect, useState, useCallback } from 'react'
import { AnalyticsRecord } from '../types'
import { subscribeToAnalytics } from '../services/firebase'

/**
 * Hook to manage real-time analytics data from Firebase
 * Automatically subscribes/unsubscribes on mount/unmount
 */
export function useRealtimeAnalytics() {
  const [records, setRecords] = useState<AnalyticsRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    setLoading(true)
    setError(null)
  }, [])

  useEffect(() => {
    try {
      // Subscribe to analytics updates
      const unsubscribe = subscribeToAnalytics((newRecords) => {
        setRecords(newRecords)
        setLoading(false)
      })

      // Cleanup subscription on unmount
      return unsubscribe
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load analytics'
      setError(message)
      setLoading(false)
    }
  }, [])

  return {
    records,
    loading,
    error,
    refresh,
  }
}

export default useRealtimeAnalytics
