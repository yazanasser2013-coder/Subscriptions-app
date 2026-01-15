import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  initializeAuth,
  getReactNativePersistence
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDB-tQVffBZ_-unHLGo_6d_Qbn39iM3vdE",
  authDomain: "subscriptions-ca5ff.firebaseapp.com",
  projectId: "subscriptions-ca5ff",
  storageBucket: "subscriptions-ca5ff.firebasestorage.app",
  messagingSenderId: "952553233245",
  appId: "1:952553233245:web:e29d63d928267f5cc826b4"
};

// Initialize Firebase - prevent duplicate initialization
let app;
let auth;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} else {
  app = getApp();
  auth = getAuth(app);
}

const db = getFirestore(app);

// Auth helper functions
const loginWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

const signUpWithEmail = async (email, password) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  return result.user;
};

export {
  app,
  auth,
  db,
  loginWithEmail,
  signUpWithEmail
};