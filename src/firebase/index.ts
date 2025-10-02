import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getDatabase, type Database, off } from 'firebase/database';
import { firebaseConfig } from './config';

// This function is now simplified and no longer exported,
// as initialization is handled within the providers.
function getFirebaseServices() {
  const apps = getApps();
  const firebaseApp =
    apps.length > 0 ? apps[0] : initializeApp(firebaseConfig);
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);
  const database = getDatabase(firebaseApp);
  return { firebaseApp, auth, firestore, database };
}

// Re-exporting everything needed for the rest of the app
export {
  FirebaseProvider,
  FirebaseClientProvider,
  useFirebase,
  useFirebaseApp,
  useFirestore,
  useAuth,
  useDatabase
} from './provider';

export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';

// The main export for initialization in the client provider
export const initializeFirebase = getFirebaseServices;
