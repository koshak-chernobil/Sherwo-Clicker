/* Sherwo Clicker — single place that re-exports the Firebase CDN SDK. */
export { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
export {
    getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
    signOut, onAuthStateChanged, updateProfile, setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
export {
    getDatabase, ref, set, get, update, onValue, remove, push
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
