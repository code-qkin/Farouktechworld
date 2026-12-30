import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore, connectFirestoreEmulator, Firestore } from 'firebase/firestore'

let cachedDb: Firestore | null = null
let emulatorConnected = false

export function isLiveFirebaseEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_USE_LIVE_FIREBASE === 'true' &&
    Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY)
  )
}

export function getClientDb(): Firestore | null {
  if (!isLiveFirebaseEnabled()) return null
  if (cachedDb) return cachedDb

  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
          authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
          appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
        })

  cachedDb = getFirestore(app)
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' && !emulatorConnected) {
    connectFirestoreEmulator(cachedDb, '127.0.0.1', 8080)
    emulatorConnected = true
  }
  return cachedDb
}
