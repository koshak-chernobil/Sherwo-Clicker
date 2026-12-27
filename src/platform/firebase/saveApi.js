/* Sherwo Clicker — Firebase saveApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

window.fbSave = async function(mode, saveData) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        if (saveData && typeof saveData === 'object') {
            if (!saveData._adminEditStamp) saveData._adminEditStamp = 0;
        }
        await update(ref(db, 'users/' + user.uid), {
            nickname: String(user.displayName || user.email.split('@')[0] || 'Игрок').slice(0, 40),
            email: user.email,
            ['save_' + mode]: saveData,
            lastSave: Date.now()
        });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbLoad = async function(mode) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const snapshot = await get(ref(db, 'users/' + user.uid));
        if (snapshot.exists()) {
            const data = snapshot.val();
            return { success: true, data: data['save_' + mode] || null, mode: data.active_mode || 'normal' };
        } else {
            return { success: false, error: 'Данные не найдены' };
        }
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbSetActiveMode = async function(mode) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        await update(ref(db, 'users/' + user.uid), { active_mode: mode });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

let _saveUnsubscribe = null;

window.fbWatchSave = function(mode, callback) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    if (_saveUnsubscribe) {
        _saveUnsubscribe();
        _saveUnsubscribe = null;
    }
    try {
        const userRef = ref(db, 'users/' + user.uid);
        _saveUnsubscribe = onValue(userRef, (snapshot) => {
            const data = snapshot.val();
            if (!data) return;
            const save = data['save_' + mode];
            if (!save) return;
            const topStamp = data._adminEditStamp || 0;
            if (topStamp > (save._adminEditStamp || 0)) {
                save._adminEditStamp = topStamp;
            }
            callback(save);
        });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbUnwatchSave = function() {
    if (_saveUnsubscribe) {
        _saveUnsubscribe();
        _saveUnsubscribe = null;
    }
};

window.fbIsFrozen = async function() {
    const user = auth.currentUser;
    if (!user) return false;
    try {
        const snapshot = await get(ref(db, 'users/' + user.uid));
        if (!snapshot.exists()) return false;
        const data = snapshot.val();
        const freeze = data._freezeUntil || 0;
        return freeze > Date.now();
    } catch (err) {
        return false;
    }
};
