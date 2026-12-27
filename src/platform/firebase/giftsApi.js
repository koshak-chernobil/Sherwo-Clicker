/* Sherwo Clicker — Firebase giftsApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

window.fbSendGift = async function(toUid, type, amount) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    if (!toUid || typeof toUid !== 'string' || toUid === user.uid) {
        return { success: false, error: 'Нельзя подарить себе' };
    }
    if (type !== 'cha' && type !== 'mush') return { success: false, error: 'Неизвестный тип подарка' };
    amount = Math.floor(Number(amount));
    if (!Number.isFinite(amount) || amount < 100 || amount > 1000000) {
        return { success: false, error: 'Сумма: 100 – 1 000 000' };
    }
    try {
        // Подарки — только друзьям. Без этой проверки любой мог начислить
        // валюту себе или постороннему, просто вызвав fbSendGift из консоли.
        const friendSnap = await get(ref(db, 'social/friends/' + user.uid + '/list/' + toUid));
        if (!friendSnap.exists()) return { success: false, error: 'Подарки можно дарить только друзьям' };

        const today = new Date().toISOString().slice(0, 10);
        const dailySnap = await get(ref(db, 'social/friends/' + user.uid + '/dailyGift'));
        let daily = dailySnap.exists() ? dailySnap.val() : { date: today, cha: 0, mush: 0 };
        if (!daily || daily.date !== today) daily = { date: today, cha: 0, mush: 0 };
        daily.cha = Math.max(0, Math.floor(Number(daily.cha) || 0));
        daily.mush = Math.max(0, Math.floor(Number(daily.mush) || 0));
        if (type === 'cha' && daily.cha + amount > 10000000) return { success: false, error: 'Лимит чачи: 10 000 000 в день' };
        if (type === 'mush' && daily.mush + amount > 10000000) return { success: false, error: 'Лимит грибочков: 10 000 000 в день' };
        const giftRef = push(ref(db, 'social/friends/' + toUid + '/giftsIn'));
        await set(giftRef, {
            from: user.uid,
            fromNickname: user.displayName || user.email.split('@')[0],
            type: type,
            amount: amount,
            timestamp: Date.now(),
            claimed: false
        });
        if (type === 'cha') daily.cha += amount;
        else daily.mush += amount;
        await set(ref(db, 'social/friends/' + user.uid + '/dailyGift'), daily);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbClaimGift = async function(giftId) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const snap = await get(ref(db, 'social/friends/' + user.uid + '/giftsIn/' + giftId));
        if (!snap.exists()) return { success: false, error: 'Подарок не найден' };
        const gift = snap.val();
        if (gift.claimed) return { success: false, error: 'Уже забран' };
        const amount = Math.floor(Number(gift.amount) || 0);
        if ((gift.type !== 'cha' && gift.type !== 'mush') || amount < 100 || amount > 1000000) {
            await update(ref(db, 'social/friends/' + user.uid + '/giftsIn/' + giftId), { claimed: true });
            return { success: false, error: 'Некорректный подарок' };
        }
        await update(ref(db, 'social/friends/' + user.uid + '/giftsIn/' + giftId), { claimed: true });
        return { success: true, gift: { ...gift, amount: amount } };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGetGifts = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const snap = await get(ref(db, 'social/friends/' + user.uid + '/giftsIn'));
        if (!snap.exists()) return { success: true, gifts: [] };
        let gifts = [];
        snap.forEach(child => {
            const d = child.val();
            if (!d.claimed) gifts.push({ id: child.key, ...d });
        });
        gifts.sort((a, b) => b.timestamp - a.timestamp);
        return { success: true, gifts };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbWatchGifts = function(callback) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    const r = ref(db, 'social/friends/' + user.uid + '/giftsIn');
    return onValue(r, (snap) => {
        if (!snap.exists()) { callback([]); return; }
        let gifts = [];
        snap.forEach(child => {
            const d = child.val();
            if (!d.claimed) gifts.push({ id: child.key, ...d });
        });
        callback(gifts);
    });
};
