/* Sherwo Clicker — Firebase authApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

// Ник попадает в displayName, в базу и в innerHTML у других игроков.
// Ограничиваем набор символов прямо на входе (вторая линия защиты —
// escapeHtml при отрисовке).
function cleanNickname(raw, fallback) {
    let nick = String(raw == null ? '' : raw)
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .replace(/[<>&"'`]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 20);
    return nick || fallback;
}

window.fbRegister = async function(email, password, nickname) {
    try {
        email = String(email || '').trim();
        password = String(password || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: 'Некорректный e-mail' };
        if (password.length < 6) return { success: false, error: 'Пароль: минимум 6 символов' };
        let nick = cleanNickname(nickname, cleanNickname(email.split('@')[0], 'Игрок'));
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: nick });
        await set(ref(db, 'users/' + user.uid), {
            nickname: nick,
            email: email,
            active_mode: 'normal',
            createdAt: Date.now(),
            lastSave: null,
            save_normal: null,
            save_hardcore: null,
            save_developer: null
        });
        return { success: true, user };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbLogin = async function(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbLogout = async function() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGetUser = function() { return auth.currentUser; };

window.fbUpdateProfile = async function(nickname) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        let nick = cleanNickname(nickname, '');
        if (!nick) return { success: false, error: 'Ник: 1–20 символов' };
        await updateProfile(user, { displayName: nick });
        await update(ref(db, 'users/' + user.uid), { nickname: nick });
        return { success: true, nickname: nick };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbOnAuthChange = function(callback) { onAuthStateChanged(auth, callback); };

window.fbSaveSession = function() {
    const user = auth.currentUser;
    if (!user) return;
    try {
        let accounts = JSON.parse(localStorage.getItem('sherwo_accounts') || '[]');
        let existingIdx = accounts.findIndex(a => a.uid === user.uid || (a.email && a.email === user.email));
        let accountData = {
            uid: user.uid,
            email: user.email,
            nickname: user.displayName || user.email.split('@')[0]
        };
        if (existingIdx !== -1) {
            accounts[existingIdx] = accountData;
        } else {
            accounts.push(accountData);
        }
        if (accounts.length > 5) accounts = accounts.slice(-5);
        localStorage.setItem('sherwo_accounts', JSON.stringify(accounts));
    } catch (e) {
        console.error('Ошибка сохранения сессии:', e);
    }
};

window.fbGetSavedAccounts = function() {
    try {
        return JSON.parse(localStorage.getItem('sherwo_accounts') || '[]');
    } catch (e) {
        return [];
    }
};

window.fbRemoveSavedAccount = function(uid) {
    try {
        let accounts = JSON.parse(localStorage.getItem('sherwo_accounts') || '[]');
        accounts = accounts.filter(a => a.uid !== uid);
        localStorage.setItem('sherwo_accounts', JSON.stringify(accounts));
    } catch (e) {}
};

window.fbLogoutCurrent = async function() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};
