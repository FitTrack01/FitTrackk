
'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore, enableIndexedDbPersistence, memoryLocalCache } from 'firebase/firestore';
import { firebaseConfig } from './config';

// Initialize Firebase
let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

if (firebaseConfig && Object.keys(firebaseConfig).length > 0) {
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }
  auth = getAuth(firebaseApp);
  firestore = getFirestore(firebaseApp);

  if (typeof window !== 'undefined') {
    try {
      // Note: enableIndexedDbPersistence can fail if multiple tabs are open.
      // We are using memoryLocalCache as a fallback.
      enableIndexedDbPersistence(firestore, {
        cache: memoryLocalCache({ cacheSizeBytes: 10 * 1024 * 1024 }) // 10 MB
      }).catch((err) => {
          if (err.code === 'failed-precondition') {
            console.warn(
              'Firestore persistence failed: Multiple tabs open, persistence can only be enabled in one tab at a a time.'
            );
          } else if (err.code === 'unimplemented') {
            console.warn(
              'Firestore persistence failed: The current browser does not support all of the features required to enable persistence.'
            );
          }
      });
    } catch (e) {
      console.error("Error enabling firestore persistence", e);
    }
  }

} else {
    // This is a dummy initialization for environments where firebaseConfig is not yet available.
    // It allows components to load without crashing.
    if (!getApps().length) {
        firebaseApp = initializeApp({
            apiKey: "dummy",
            authDomain: "dummy.firebaseapp.com",
            projectId: "dummy",
            storageBucket: "dummy.appspot.com",
            messagingSenderId: "dummy",
            appId: "dummy"
        });
    } else {
        firebaseApp = getApp();
    }
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
}

export const getFirebaseApp = () => firebaseApp;
export { auth, firestore, firebaseApp };

export { FirebaseProvider, useFirebase, useFirebaseApp, useAuth, useFirestore } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
