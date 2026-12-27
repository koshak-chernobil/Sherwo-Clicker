/* Sherwo Clicker — Firebase app, auth and Realtime Database singletons. */
import { initializeApp, getAuth, setPersistence, browserLocalPersistence, getDatabase } from './sdk.js';
import { firebaseConfig } from './config.js';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
setPersistence(auth, browserLocalPersistence);
