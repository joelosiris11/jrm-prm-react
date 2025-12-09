// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app"
import { getAnalytics } from "firebase/analytics"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC60thB1wPb-wOMnFBttUduQnhKNE-3E70",
  authDomain: "jrmredux.firebaseapp.com",
  projectId: "jrmredux",
  storageBucket: "jrmredux.firebasestorage.app",
  messagingSenderId: "822549475486",
  appId: "1:822549475486:web:bac67de7c19167fba7cb8f",
  measurementId: "G-HJ57V8ZSV1"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services (solo Firestore y Storage, no Auth)
export const db = getFirestore(app)
export const storage = getStorage(app)

// Initialize Analytics (solo en producción y si está disponible)
let analytics = null
if (typeof window !== 'undefined' && import.meta.env.PROD) {
  try {
    analytics = getAnalytics(app)
  } catch (error) {
    console.log('Analytics no disponible:', error)
  }
}

export { analytics }
export default app

