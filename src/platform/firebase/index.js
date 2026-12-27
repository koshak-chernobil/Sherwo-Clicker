/* Sherwo Clicker — Firebase entry point.
   Each domain module attaches its public API to window.fb* and is imported for
   its side effects, matching the old monolithic firebase.js contract. */
import './app.js';
import './authApi.js';
import './saveApi.js';
import './profileApi.js';
import './adminApi.js';
import './friendsApi.js';
import './giftsApi.js';

console.log('🔥 Firebase-модуль v4.0 (финальное обновление) загружен');
