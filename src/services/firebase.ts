import { initializeApp } from 'firebase/app'
import {
  getDatabase,
  ref,
  onValue,
  Unsubscribe,
  DataSnapshot,
} from 'firebase/database'
import { AnalyticsRecord } from '../types'

/**
 * Firebase configuration
 * TODO: Replace with your Firebase project config
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const database = getDatabase(app)

/**
 * Subscribe to real-time analytics updates
 * @param callback Called with updated analytics records
 * @returns Unsubscribe function
 */
export function subscribeToAnalytics(
  callback: (records: AnalyticsRecord[]) => void
): Unsubscribe {
  const analyticsRef = ref(database, 'analytics/live')

  return onValue(analyticsRef, (snapshot: DataSnapshot) => {
    try {
      const data = snapshot.val()
      if (!data) {
        callback([])
        return
      }

      // Convert Firebase object to array
      const records: AnalyticsRecord[] = Object.values(data)
      // Sort by timestamp descending (newest first)
      records.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      // Limit to last 100 records
      callback(records.slice(0, 100))
    } catch (error) {
      console.error('Error parsing analytics data:', error)
      callback([])
    }
  })
}

/**
 * Subscribe to analytics count for real-time statistics
 * @param callback Called with updated count
 * @returns Unsubscribe function
 */
export function subscribeToAnalyticsCount(
  callback: (count: number) => void
): Unsubscribe {
  const countRef = ref(database, 'analytics/count')

  return onValue(countRef, (snapshot: DataSnapshot) => {
    const count = snapshot.val() || 0
    callback(count)
  })
}

/**
 * Test Firebase connection
 * @returns Promise that resolves when connection is verified
 */
export async function testFirebaseConnection(): Promise<void> {
  return new Promise((resolve, reject) => {
    const testRef = ref(database, '.info/connected')
    const unsubscribe = onValue(
      testRef,
      (snapshot) => {
        unsubscribe()
        if (snapshot.val() === true) {
          resolve()
        } else {
          reject(new Error('Firebase disconnected'))
        }
      },
      (error) => {
        unsubscribe()
        reject(error)
      }
    )
  })
}

export default {
  subscribeToAnalytics,
  subscribeToAnalyticsCount,
  testFirebaseConnection,
}
