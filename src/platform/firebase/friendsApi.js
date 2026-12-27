/* Sherwo Clicker — Firebase friendsApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

window.fbSendFriendRequest = async function(toUid) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    if (toUid === user.uid) return { success: false, error: 'Нельзя добавить себя' };
    try {
        const friendSnap = await get(ref(db, 'social/friends/' + user.uid + '/list/' + toUid));
        if (friendSnap.exists()) return { success: false, error: 'Уже в друзьях' };
        const outSnap = await get(ref(db, 'social/friends/' + user.uid + '/requests/outgoing/' + toUid));
        if (outSnap.exists()) return { success: false, error: 'Заявка уже отправлена' };
        const inSnap = await get(ref(db, 'social/friends/' + user.uid + '/requests/incoming/' + toUid));
        if (inSnap.exists()) {
            return await window.fbAcceptFriendRequest(toUid);
        }
        const now = Date.now();
        await set(ref(db, 'social/friends/' + user.uid + '/requests/outgoing/' + toUid), now);
        await set(ref(db, 'social/friends/' + toUid + '/requests/incoming/' + user.uid), now);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbAcceptFriendRequest = async function(fromUid) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const listSnap = await get(ref(db, 'social/friends/' + user.uid + '/list'));
        if (listSnap.exists() && Object.keys(listSnap.val()).length >= 200) {
            return { success: false, error: 'Лимит друзей (200)' };
        }
        const otherSnap = await get(ref(db, 'social/friends/' + fromUid + '/list'));
        if (otherSnap.exists() && Object.keys(otherSnap.val()).length >= 200) {
            return { success: false, error: 'У друга лимит друзей' };
        }
        const now = Date.now();
        await set(ref(db, 'social/friends/' + user.uid + '/list/' + fromUid), now);
        await set(ref(db, 'social/friends/' + fromUid + '/list/' + user.uid), now);
        await remove(ref(db, 'social/friends/' + user.uid + '/requests/incoming/' + fromUid));
        await remove(ref(db, 'social/friends/' + fromUid + '/requests/outgoing/' + user.uid));
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbDeclineFriendRequest = async function(fromUid) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        await remove(ref(db, 'social/friends/' + user.uid + '/requests/incoming/' + fromUid));
        await remove(ref(db, 'social/friends/' + fromUid + '/requests/outgoing/' + user.uid));
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbRemoveFriend = async function(friendUid) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        await remove(ref(db, 'social/friends/' + user.uid + '/list/' + friendUid));
        await remove(ref(db, 'social/friends/' + friendUid + '/list/' + user.uid));
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGetFriends = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const snap = await get(ref(db, 'social/friends/' + user.uid + '/list'));
        if (!snap.exists()) return { success: true, friends: [] };
        let friends = [];
        for (let uid of Object.keys(snap.val())) {
            const profSnap = await get(ref(db, 'social/profiles/' + uid));
            if (profSnap.exists()) friends.push({ uid: uid, ...profSnap.val() });
            else friends.push({ uid: uid, nickname: '—', lastOnline: 0 });
        }
        friends.sort((a, b) => (b.lastOnline || 0) - (a.lastOnline || 0));
        return { success: true, friends };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGetFriendRequests = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const inSnap = await get(ref(db, 'social/friends/' + user.uid + '/requests/incoming'));
        const outSnap = await get(ref(db, 'social/friends/' + user.uid + '/requests/outgoing'));
        let incoming = [], outgoing = [];
        if (inSnap.exists()) {
            for (let uid of Object.keys(inSnap.val())) {
                const p = await get(ref(db, 'social/profiles/' + uid));
                incoming.push({ uid: uid, ...(p.exists() ? p.val() : { nickname: '—' }), timestamp: inSnap.val()[uid] });
            }
        }
        if (outSnap.exists()) {
            for (let uid of Object.keys(outSnap.val())) {
                const p = await get(ref(db, 'social/profiles/' + uid));
                outgoing.push({ uid: uid, ...(p.exists() ? p.val() : { nickname: '—' }), timestamp: outSnap.val()[uid] });
            }
        }
        return { success: true, incoming, outgoing };
    } catch (err) {
        return { success: false, error: err.message };
    }
};
