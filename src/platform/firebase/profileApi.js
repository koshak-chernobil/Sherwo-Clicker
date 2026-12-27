/* Sherwo Clicker — Firebase profileApi. */

import { auth, db } from './app.js';
import {
    ref, set, get, update, remove, push, onValue,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
    onAuthStateChanged, updateProfile
} from './sdk.js';

// Аватар приходит от клиента: разрешаем только небольшой data:image/png|jpeg|
// webp|gif или http(s)-ссылку. Иначе в src можно протащить javascript:/svg.
const AVATAR_RE = /^(?:https?:\/\/|data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$)/i;
function cleanAvatarInput(data) {
    if (data == null || data === '') return '';
    if (typeof data !== 'string') return null;
    let s = data.trim();
    if (!s) return '';
    if (s.length > 600000) return null;
    if (/[\s"'<>`]/.test(s)) return null;
    return AVATAR_RE.test(s) ? s : null;
}

function cleanProfileNickname(raw, fallback) {
    let nick = String(raw == null ? '' : raw)
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .replace(/[<>&"'`]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 20);
    return nick || fallback;
}

function isAdminUser(user) {
    let list = Array.isArray(window.SHERWO_ADMIN_UIDS) ? window.SHERWO_ADMIN_UIDS : [];
    return !!(user && list.includes(user.uid));
}

window.fbSaveAvatar = async function(avatarData) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    let avatar = cleanAvatarInput(avatarData);
    if (avatar === null) return { success: false, error: 'Недопустимый формат аватара' };
    try {
        await update(ref(db, 'users/' + user.uid), { avatar: avatar || null });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

// --- Баджи (финальное обновление) ---
// Источник истины — Firebase. Разработчик вручную выдаёт бадж, записывая
// users/<uid>/badges/<номер> = true. Клиент только читает список и сохраняет
// выбранный бадж в users/<uid>/selected_badge.
function parseBadgeList(raw) {
    let out = [];
    if (!raw) return out;
    if (Array.isArray(raw)) {
        raw.forEach((v, i) => {
            let n = parseInt(v, 10);
            if (!isNaN(n) && n > 0) out.push(n);
            else if (v === true && i > 0) out.push(i);
        });
    } else if (typeof raw === 'object') {
        for (let key in raw) {
            if (raw[key] === true || raw[key] === 1 || raw[key] === 'true') {
                let n = parseInt(key, 10);
                if (!isNaN(n) && n > 0) out.push(n);
            }
        }
    } else if (typeof raw === 'string') {
        raw.split(',').forEach(part => {
            let n = parseInt(part.trim(), 10);
            if (!isNaN(n) && n > 0) out.push(n);
        });
    }
    return Array.from(new Set(out.filter(n => n >= 1 && n <= 20))).sort((a, b) => a - b);
}

window.fbLoadBadges = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        // Читаем только нужные узлы, чтобы не тянуть всё сохранение целиком
        const [badgesSnap, selectedSnap] = await Promise.all([
            get(ref(db, 'users/' + user.uid + '/badges')),
            get(ref(db, 'users/' + user.uid + '/selected_badge'))
        ]);
        let badges = parseBadgeList(badgesSnap.exists() ? badgesSnap.val() : null);
        let selectedBadge = parseInt(selectedSnap.exists() ? selectedSnap.val() : 0, 10) || 0;
        if (!badges.includes(selectedBadge)) selectedBadge = 0;
        return {
            success: true,
            badges: badges,
            selectedBadge: selectedBadge
        };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbSaveBadge = async function(badgeNumber) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    const badge = parseInt(badgeNumber, 10) || 0;
    try {
        if (badge > 0) {
            const snapshot = await get(ref(db, 'users/' + user.uid + '/badges'));
            const granted = parseBadgeList(snapshot.exists() ? snapshot.val() : null);
            if (!granted.includes(badge)) {
                return { success: false, error: 'Этот бадж вам не выдан' };
            }
        }
        await update(ref(db, 'users/' + user.uid), { selected_badge: badge });
        return { success: true, badge };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

// Помощник для выдачи через консоль браузера (базу можно править и вручную):
// fbGrantBadge('<uid>', 5) — выдать, fbGrantBadge('<uid>', 5, false) — забрать.
window.fbGrantBadge = async function(uid, badgeNumber, grant = true) {
    const me = auth.currentUser;
    if (!me) return { success: false, error: 'Не авторизован' };
    if (!isAdminUser(me)) return { success: false, error: 'Недостаточно прав (добавьте uid в SHERWO_ADMIN_UIDS)' };
    if (!uid) return { success: false, error: 'Не указан uid' };
    const badge = parseInt(badgeNumber, 10);
    if (!badge || badge < 1 || badge > 20) return { success: false, error: 'Номер баджа: 1–20' };
    try {
        if (grant) {
            await set(ref(db, 'users/' + uid + '/badges/' + badge), true);
        } else {
            await remove(ref(db, 'users/' + uid + '/badges/' + badge));
        }
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbLoadAvatar = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const snapshot = await get(ref(db, 'users/' + user.uid));
        if (snapshot.exists()) {
            const data = snapshot.val();
            let badges = parseBadgeList(data.badges);
            let selectedBadge = parseInt(data.selected_badge || 0, 10) || 0;
            if (!badges.includes(selectedBadge)) selectedBadge = 0;
            return { success: true, avatar: cleanAvatarInput(data.avatar) || '', createdAt: data.createdAt || 0, selectedBadge: selectedBadge, badges: badges };
        }
        return { success: true, avatar: '', createdAt: 0, selectedBadge: 0, badges: [] };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGenerateGameId = async function() {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        const userSnap = await get(ref(db, 'users/' + user.uid + '/gameId'));
        if (userSnap.exists() && userSnap.val()) {
            return { success: true, gameId: userSnap.val(), existed: true };
        }
        let attempts = 0;
        while (attempts < 20) {
            let id = String(Math.floor(100000000 + Math.random() * 900000000));
            let idSnap = await get(ref(db, 'social/gameIds/' + id));
            if (!idSnap.exists()) {
                await set(ref(db, 'social/gameIds/' + id), user.uid);
                await update(ref(db, 'users/' + user.uid), { gameId: id });
                return { success: true, gameId: id, existed: false };
            }
            attempts++;
        }
        return { success: false, error: 'Не удалось сгенерировать ID' };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbUpdatePublicProfile = async function(data) {
    const user = auth.currentUser;
    if (!user) return { success: false, error: 'Не авторизован' };
    try {
        let updates = {
            nickname: cleanProfileNickname(user.displayName || user.email.split('@')[0], 'Игрок'),
            lastOnline: Date.now(),
            status: 'online'
        };
        if (data) {
            if (data.level !== undefined) updates.level = Number(data.level) || 0;
            if (data.prestige !== undefined) updates.prestige = Number(data.prestige) || 0;
            if (data.evolution !== undefined) updates.evolution = Number(data.evolution) || 0;
            if (data.avatar !== undefined) {
                let avatar = cleanAvatarInput(data.avatar);
                updates.avatar = avatar === null ? '' : avatar;
            }
            if (data.gameId !== undefined) {
                let gid = String(data.gameId || '');
                if (/^\d{9}$/.test(gid)) updates.gameId = gid;
            }
        }
        await update(ref(db, 'social/profiles/' + user.uid), updates);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbGetPublicProfile = async function(uid) {
    try {
        const snapshot = await get(ref(db, 'social/profiles/' + uid));
        if (!snapshot.exists()) return { success: false, error: 'Профиль не найден' };
        return { success: true, data: snapshot.val() };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

window.fbFindUser = async function(queryStr) {
    try {
        queryStr = queryStr.trim();
        if (!queryStr) return { success: false, error: 'Пустой запрос' };
        if (/^\d{9}$/.test(queryStr)) {
            const idSnap = await get(ref(db, 'social/gameIds/' + queryStr));
            if (idSnap.exists()) {
                const uid = idSnap.val();
                const profSnap = await get(ref(db, 'social/profiles/' + uid));
                if (profSnap.exists()) {
                    return { success: true, user: { uid: uid, ...profSnap.val() } };
                }
            }
            return { success: false, error: 'Игрок с таким ID не найден' };
        }
        const snap = await get(ref(db, 'social/profiles'));
        if (!snap.exists()) return { success: false, error: 'Профили не найдены' };
        let found = null;
        snap.forEach(child => {
            const data = child.val();
            if (data.nickname && data.nickname.toLowerCase() === queryStr.toLowerCase()) {
                found = { uid: child.key, ...data };
                return true;
            }
        });
        if (found) return { success: true, user: found };
        return { success: false, error: 'Игрок не найден' };
    } catch (err) {
        return { success: false, error: err.message };
    }
};
