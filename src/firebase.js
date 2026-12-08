
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

// Keep your existing Firebase Console config values here
const firebaseConfig = {
  apiKey: "AIzaSyAxccPubFFGIDMRzopZkAG_PCx8Pbm8Ke0",
  authDomain: "tanker-managegment.firebaseapp.com",
  projectId: "tanker-managegment",
  storageBucket: "tanker-managegment.firebasestorage.app",
  messagingSenderId: "467128858740",
  appId: "1:467128858740:web:c6df64ff249622d6fe7921",
  measurementId: "G-5L1LERX61D"
};
const app = initializeApp(firebaseConfig);

// Export authentication instance
export const auth = getAuth(app);

// Export offline-enabled Firestore database instance
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});