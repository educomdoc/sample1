import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Web app's Firebase configuration provided by user
const firebaseConfig = {
  apiKey: 'AIzaSyAnYmEGQ_sQICQqpHitIKiaJCepxFFEYiA',
  authDomain: 'gyeongju-wine.firebaseapp.com',
  projectId: 'gyeongju-wine',
  storageBucket: 'gyeongju-wine.firebasestorage.app',
  messagingSenderId: '499847762881',
  appId: '1:499847762881:web:b42a1b8ce0331f6c16d540',
};

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
