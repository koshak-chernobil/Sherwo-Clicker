/* Sherwo Clicker — Firebase adminApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

// Админ-функции доступны только uid из window.SHERWO_ADMIN_UIDS.
// Это лишь клиентский барьер; реальная защита — правила Realtime Database.
function adminDenied() {
    const user = auth.currentUser;
    let list = Array.isArray(window.SHERWO_ADMIN_UIDS) ? window.SHERWO_ADMIN_UIDS : [];
    if (!user) return { success: false, error: 'Не авторизован' };
    if (!list.includes(user.uid)) return { success: false, error: 'Доступ запрещён' };
    return null;
}

window.fbAdminListUsers = async function() {
    const denied = adminDenied();
    if (denied) return denied;
    try {
        const snapshot = await get(ref(db, 'users'));
        if (!snapshot.exists()) return { success: true, users: [] };
        let users = [];
        snapshot.forEach(child => {
            let data = child.val();
            users.push({
                uid: child.key,
                nickname: data.nickname || '—',
                email: data.email || '—',
                active_mode: data.active_mode || 'normal'
            });
        });
        return { success: true, users };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbAdminLoadUser = async function(uid) {
    const denied = adminDenied();
    if (denied) return denied;
    try {
        const snapshot = await get(ref(db, 'users/' + uid));
        if (!snapshot.exists()) return { success: false, error: 'Пользователь не найден' };
        return { success: true, data: snapshot.val() };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbAdminSaveUser = async function(uid, updates) {
    const denied = adminDenied();
    if (denied) return denied;
    try {
        if (updates && typeof updates === 'object') {
            for (let key in updates) {
                if (key.startsWith('save_') && updates[key] && typeof updates[key] === 'object') {
                    updates[key]._adminEditStamp = Date.now();
                }
            }
        }
        let stampApplied = false;
        for (let key in updates) {
            if (key.startsWith('save_') && updates[key] && updates[key]._adminEditStamp) {
                stampApplied = true;
                break;
            }
        }
        if (!stampApplied) {
            updates._adminEditStamp = Date.now();
        }
        updates._freezeUntil = Date.now() + 3 * 1000;
        await update(ref(db, 'users/' + uid), updates);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbAdminResetSave = async function(uid, mode) {
    const denied = adminDenied();
    if (denied) return denied;
    try {
        await update(ref(db, 'users/' + uid), {
            ['save_' + mode]: { _adminEditStamp: Date.now() }
        });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};
