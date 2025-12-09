import { initializeApp } from 'firebase/app'
import {
  getDatabase,
  ref,
  onValue,
  Unsubscribe,
  DataSnapshot,
} from 'firebase/database'
import {
  getFirestore,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
  QueryDocumentSnapshot,
} from 'firebase/firestore'
import { AnalyticsRecord } from '../types'

/**
 * Validates required environment variables
 * @throws Error if any required variable is missing
 */
function validateEnvironment(): void {
  const requiredVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
  ]

  const missing = requiredVars.filter(
    (varName) => !import.meta.env[varName]
  )

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please create a .env.local file with your Firebase configuration.'
    )
  }
}

// Validate environment before initialization
validateEnvironment()

/**
 * Firebase configuration
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Support both Realtime Database and Firestore
const useFirestore = import.meta.env.VITE_USE_FIRESTORE === 'true'
const database = useFirestore ? null : getDatabase(app)
const firestore = useFirestore ? getFirestore(app) : null

export { app, database, firestore, useFirestore }

/**
 * Subscribe to real-time analytics updates
 * @param callback Called with updated analytics records
 * @returns Unsubscribe function
 */
export function subscribeToAnalytics(
  callback: (records: AnalyticsRecord[]) => void
): Unsubscribe {
  if (useFirestore && firestore) {
    // Firestore implementation
    const analyticsQuery = query(
      collection(firestore, 'analytics'),
      orderBy('timestamp', 'desc'),
      limit(100)
    )

    return onSnapshot(analyticsQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      try {
        const records: AnalyticsRecord[] = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
          const data = doc.data()
          console.log('📄 Firestore doc:', doc.id, data)
          return {
            id: doc.id,
            ...data
          } as AnalyticsRecord
        })
        console.log('✅ Total records:', records.length)
        callback(records)
      } catch (error) {
        console.error('Error parsing Firestore analytics data:', error)
        callback([])
      }
    })
  } else if (database) {
    // Realtime Database implementation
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
  } else {
    throw new Error('No database configured')
  }
}

/**
 * Subscribe to analytics count for real-time statistics
 * @param callback Called with updated count
 * @returns Unsubscribe function
 */
export function subscribeToAnalyticsCount(
  callback: (count: number) => void
): Unsubscribe {
  if (!database) {
    throw new Error('Database not initialized (using Firestore mode)')
  }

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
    if (!database) {
      reject(new Error('Database not initialized (using Firestore mode)'))
      return
    }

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
