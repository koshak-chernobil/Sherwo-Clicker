/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


		
		// ============================================
        // ТОМ 1: ДРУЗЬЯ
        // ============================================

        // --- DOM ---
        const friendsModal = document.getElementById('friendsModal');

        const friendProfileModal = document.getElementById('friendProfileModal');

        const friendsContent = document.getElementById('friendsContent');

        const friendProfileContent = document.getElementById('friendProfileContent');

        const friendsBadge = document.getElementById('friendsBadge');

        const requestsBadge = document.getElementById('requestsBadge');

        const giftsBadge = document.getElementById('giftsBadge');

        let activeFriendsTab = 'list';

        let _cachedFriends = [];

        let _cachedRequests = { incoming: [], outgoing: [] };

        let _cachedGifts = [];

        let _profileUpdateInterval = null;


        function switchFriendsTab(tab) {
            activeFriendsTab = tab;
            document.querySelectorAll('.friends-tab').forEach(t => {
                t.classList.toggle('active', t.dataset.ftab === tab);
            });
            renderFriendsContent();
        }


        // --- Отрисовка контента ---
        function renderFriendsContent() {
            friendsContent.innerHTML = '';
            if (activeFriendsTab === 'list') renderFriendsList();
            else if (activeFriendsTab === 'requests') renderRequests();
            else if (activeFriendsTab === 'gifts') renderGifts();
            else if (activeFriendsTab === 'search') renderSearch();
        }


        // --- Формат времени ---
        function formatLastOnline(ts) {
            if (!ts) return 'давно';
            let diff = Date.now() - ts;
            let sec = Math.floor(diff / 1000);
            if (sec < 10) return 'онлайн';
            if (sec < 60) return `${sec} сек назад`;
            let min = Math.floor(sec / 60);
            if (min < 60) return `${min} мин назад`;
            let h = Math.floor(min / 60);
            if (h < 24) return `${h} ч назад`;
            let d = Math.floor(h / 24);
            return `${d} дн назад`;
        }


        function isOnline(ts) {
            return ts && (Date.now() - ts) < 10000;
        }


        // --- Просмотр профиля друга ---
        async function openFriendProfile(uid) {
            friendProfileContent.innerHTML = '<div class="friends-empty">Загрузка...</div>';
            friendProfileModal.classList.add('active');
            let res = await window.fbGetPublicProfile(uid);
            if (!res.success) {
                friendProfileContent.innerHTML = `<div class="friends-empty">Ошибка: ${escapeHtml(res.error)}</div>`;
                return;
            }
            let p = res.data;
            let online = isOnline(p.lastOnline);
            let fpAvatar = escapeHtml(safeImageUrl(normalizeAssetPath(p.avatar))) || 'assets/images/iconsc.png';
            friendProfileContent.innerHTML = `
                <div class="friend-profile-header">
                    <img class="friend-avatar" style="width:96px;height:96px; cursor:pointer;" src="${fpAvatar}" onerror="this.src='assets/images/iconsc.png'" onclick="if(this.src && !this.src.includes('assets/images/iconsc.png')) showImageViewer(this.src)">
                    <div style="flex-grow:1; display:flex; flex-direction:column; gap:6px;">
                        <div style="color:#fff; font-size:1.1rem; display:flex; align-items:center; gap:8px;">
                            <span class="friend-status ${online ? 'online' : 'offline'}"></span>
                            ${escapeHtml(p.nickname || '—')}
                        </div>
                        <div style="color:#aaa; font-size:0.75rem;">ID: ${escapeHtml(p.gameId || '—')}</div>
                        <div style="color:#ffff55; font-size:0.75rem;">Уровень: ${Number(p.level) || 1}</div>
                        <div style="color:#ff55ff; font-size:0.75rem;">Перерождений: ${Number(p.prestige) || 0}</div>
                        <div style="color:#ffaa00; font-size:0.75rem;">Эволюция: ${Number(p.evolution) || 0}</div>
                        <div style="color:#888; font-size:0.7rem;">${formatLastOnline(p.lastOnline)}</div>
                    </div>
                </div>
                <div style="display:flex; gap:10px; margin-top:15px; flex-wrap:wrap;">
                    <button class="friend-btn-sm green" id="fpGiftBtn" style="flex:1; padding:10px; min-width:120px;">🎁 ПОДАРИТЬ</button>
                    <button class="friend-btn-sm red" id="fpRemoveBtn" style="flex:1; padding:10px; min-width:120px;">✕ УДАЛИТЬ</button>
                </div>
            `;
            document.getElementById('fpGiftBtn').addEventListener('click', () => openGiftDialog(uid));
            document.getElementById('fpRemoveBtn').addEventListener('click', () => confirmRemoveFriend(uid));
        }


        // --- Удаление друга ---
        function confirmRemoveFriend(uid) {
            showConfirm('⚠️ УДАЛЕНИЕ', 'Точно удалить из друзей?', async () => {
                let res = await window.fbRemoveFriend(uid);
                if (res.success) {
                    showAlert('✅ ГОТОВО', 'Друг удалён');
                    renderFriendsList();
                } else {
                    showAlert('❌ ОШИБКА', res.error);
                }
            });
        }


        // --- Подарок ---
        function openGiftDialog(uid) {
            // Сначала закрываем профиль друга, если он открыт
            friendProfileModal.classList.remove('active');
            // Переключаемся на вкладку «Друзья», чтобы юзер видел контекст
            switchFriendsTab('list');
            // Рисуем форму подарка поверх списка
            friendsContent.innerHTML = `
                <div class="shop-title" style="color:#ffff55; font-size:1rem;">🎁 ПОДАРОК</div>
                <div class="gift-row">
                    <select id="giftType">
                        <option value="cha">💰 Чача</option>
                        <option value="mush">🍄 Грибочки</option>
                    </select>
                    <input type="number" id="giftAmount" value="1000" min="100" max="1000000" placeholder="Сумма (100–1 000 000)">
                </div>
                <div style="color:#aaa; font-size:0.7rem; margin-top:8px; text-align:center;">
                    Лимит: 10 000 000 в день на каждый тип
                </div>
                <div style="display:flex; gap:10px; margin-top:15px;">
                    <button class="friend-btn-sm" id="giftCancelBtn" style="flex:1; padding:10px;">ОТМЕНА</button>
                    <button class="friend-btn-sm green" id="giftSendBtn" style="flex:1; padding:10px;">ОТПРАВИТЬ</button>
                </div>
                <div style="text-align:center; color:#888; font-size:0.7rem; margin-top:10px;">
                    Игрок ID: ${uid}
                </div>
            `;
            document.getElementById('giftCancelBtn').addEventListener('click', () => switchFriendsTab('list'));
            document.getElementById('giftSendBtn').addEventListener('click', async () => {
                let type = document.getElementById('giftType').value;
                let amount = parseInt(document.getElementById('giftAmount').value) || 0;
                if (type === 'cha' && amount > _s) {
                    showAlert('❌ НЕ ХВАТАЕТ', 'У тебя столько нет чачи.');
                    return;
                }
                if (type === 'mush' && amount > _ms) {
                    showAlert('❌ НЕ ХВАТАЕТ', 'У тебя столько нет грибочков.');
                    return;
                }
                let res = await window.fbSendGift(uid, type, amount);
                if (res.success) {
                    if (type === 'cha') { _s -= amount; }
                    else { _ms -= amount; }
                    updateUI();
                    saveGame();
                    showAlert('✅ ПОДАРОК ОТПРАВЛЕН', `Ты подарил ${amount} ${type === 'cha' ? '💰' : '🍄'}`);
                    switchFriendsTab('list');
                } else {
                    showAlert('❌ ОШИБКА', res.error);
                }
            });
        }

		
		// --- Вкладка "Друзья" ---
        async function renderFriendsList() {
            try {
                friendsContent.innerHTML = '<div class="friends-empty">Загрузка...</div>';
                if (!window.fbGetFriends) {
                    friendsContent.innerHTML = '<div class="friends-empty">Firebase не подключён</div>';
                    return;
                }
                let res = await window.fbGetFriends();
                if (!res.success) {
                    friendsContent.innerHTML = `<div class="friends-empty">Ошибка: ${escapeHtml(res.error)}</div>`;
                    return;
                }
                _cachedFriends = res.friends || [];

                // Убираем себя из списка
                let _myUid = (window.fbGetUser && window.fbGetUser()) ? window.fbGetUser().uid : '';
                _cachedFriends = _cachedFriends.filter(f => f.uid !== _myUid);

                // Подгружаем presence (онлайн-статус) для всех друзей
                let presenceMap = {};
                if (window.fbGetPresence) {
                    await Promise.all(_cachedFriends.map(async (f) => {
                        let p = await window.fbGetPresence(f.uid);
                        presenceMap[f.uid] = p.success ? p : { online: false, lastOnline: 0 };
                    }));
                }

                friendsContent.innerHTML = '';

                if (_cachedFriends.length === 0) {
                    friendsContent.innerHTML = '<div class="friends-empty">У тебя пока нет друзей.<br>Перейди во вкладку «Поиск», чтобы найти кого-нибудь!</div>';
                    return;
                }

                let header = document.createElement('div');
                header.style.cssText = 'display:flex; justify-content:space-between; align-items:center; color:#aaa; font-size:0.75rem; margin-bottom:10px;';
                header.innerHTML = `<span>Всего: ${_cachedFriends.length} / 200</span>`;
                friendsContent.appendChild(header);

                let list = document.createElement('div');
                list.className = 'friends-list';
                _cachedFriends.forEach(f => {
                    let card = document.createElement('div');
                    card.className = 'friend-card';
                    let avatarSrc = escapeHtml(safeImageUrl(normalizeAssetPath(f && f.avatar))) || 'assets/images/iconsc.png';
                    let pr = presenceMap[f.uid] || { online: false, lastOnline: 0 };
                    let online = pr.online || isOnline(pr.lastOnline || (f ? f.lastOnline : 0));
                    let displayLastOnline = pr.lastOnline || (f ? f.lastOnline : 0);
                    card.innerHTML = `
                        <img class="friend-avatar" src="${avatarSrc}" onerror="this.src='assets/images/iconsc.png'" style="cursor:pointer;" onclick="if(this.src && !this.src.includes('assets/images/iconsc.png')) showImageViewer(this.src)">
                        <div class="friend-info">
                            <div class="friend-name">
                                <span class="friend-status ${online ? 'online' : 'offline'}"></span>
                                ${escapeHtml((f && f.nickname) || '—')}
                            </div>
                            <div class="friend-meta">ID: ${escapeHtml((f && f.gameId) || '—')} • Ур. ${Number(f && f.level) || 1} • ${formatLastOnline(displayLastOnline)}</div>
                        </div>
                        <div class="friend-actions">
                            <button class="friend-btn-sm blue" data-action="view" data-uid="${escapeHtml(f.uid)}">👁 Профиль</button>
                            <button class="friend-btn-sm green" data-action="gift" data-uid="${escapeHtml(f.uid)}">🎁 Подарок</button>
                            <button class="friend-btn-sm red" data-action="remove" data-uid="${escapeHtml(f.uid)}">✕ Удалить</button>
                        </div>
                    `;
                    list.appendChild(card);
                });
                friendsContent.appendChild(list);
            } catch (err) {
                console.error('Ошибка renderFriendsList:', err);
                friendsContent.innerHTML = '<div class="friends-empty" style="color:#ff5555;">Ошибка: ' + err.message + '</div>';
            }
        }



        // --- Вкладка "Заявки" ---
        async function renderRequests() {
            friendsContent.innerHTML = '<div class="friends-empty">Загрузка...</div>';
            if (!window.fbGetFriendRequests) return;
            let res = await window.fbGetFriendRequests();
            if (!res.success) {
                friendsContent.innerHTML = `<div class="friends-empty">Ошибка: ${escapeHtml(res.error)}</div>`;
                return;
            }
            _cachedRequests = res;
            friendsContent.innerHTML = '';

            let inTitle = document.createElement('div');
            inTitle.style.cssText = 'color:#55ff55; font-size:0.85rem; margin:10px 0 5px 0;';
            inTitle.textContent = `📥 Входящие (${res.incoming.length})`;
            friendsContent.appendChild(inTitle);

            if (res.incoming.length === 0) {
                friendsContent.innerHTML += '<div class="friends-empty">Нет входящих заявок</div>';
            } else {
                let list = document.createElement('div');
                list.className = 'friends-list';
                res.incoming.forEach(r => {
                    let card = document.createElement('div');
                    card.className = 'friend-card';
                    card.innerHTML = `
                        <img class="friend-avatar" src="${escapeHtml(safeImageUrl(normalizeAssetPath(r.avatar))) || 'assets/images/iconsc.png'}" onerror="this.src='assets/images/iconsc.png'">
                        <div class="friend-info">
                            <div class="friend-name">${escapeHtml(r.nickname || '—')}</div>
                            <div class="friend-meta">ID: ${escapeHtml(r.gameId || '—')}</div>
                        </div>
                        <div class="friend-actions">
                            <button class="friend-btn-sm green" data-act="accept" data-uid="${escapeHtml(r.uid)}">✔</button>
                            <button class="friend-btn-sm red" data-act="decline" data-uid="${escapeHtml(r.uid)}">✕</button>
                        </div>
                    `;
                    list.appendChild(card);
                });
                friendsContent.appendChild(list);
            }

            let outTitle = document.createElement('div');
            outTitle.style.cssText = 'color:#ffaa00; font-size:0.85rem; margin:20px 0 5px 0;';
            outTitle.textContent = `📤 Исходящие (${res.outgoing.length})`;
            friendsContent.appendChild(outTitle);

            if (res.outgoing.length === 0) {
                friendsContent.innerHTML += '<div class="friends-empty">Нет исходящих заявок</div>';
            } else {
                let list2 = document.createElement('div');
                list2.className = 'friends-list';
                res.outgoing.forEach(r => {
                    let card = document.createElement('div');
                    card.className = 'friend-card';
                    card.innerHTML = `
                        <img class="friend-avatar" src="${escapeHtml(safeImageUrl(normalizeAssetPath(r.avatar))) || 'assets/images/iconsc.png'}" onerror="this.src='assets/images/iconsc.png'">
                        <div class="friend-info">
                            <div class="friend-name">${escapeHtml(r.nickname || '—')}</div>
                            <div class="friend-meta">ID: ${escapeHtml(r.gameId || '—')}</div>
                        </div>
                        <div class="friend-actions">
                            <button class="friend-btn-sm red" data-act="cancel" data-uid="${escapeHtml(r.uid)}">ОТМЕНИТЬ</button>
                        </div>
                    `;
                    list2.appendChild(card);
                });
                friendsContent.appendChild(list2);
            }
        }


        // --- Вкладка "Подарки" ---
        async function renderGifts() {
            friendsContent.innerHTML = '<div class="friends-empty">Загрузка...</div>';
            if (!window.fbGetGifts) return;
            let res = await window.fbGetGifts();
            if (!res.success) {
                friendsContent.innerHTML = `<div class="friends-empty">Ошибка: ${escapeHtml(res.error)}</div>`;
                return;
            }
            _cachedGifts = res.gifts || [];
            friendsContent.innerHTML = '';
            if (_cachedGifts.length === 0) {
                friendsContent.innerHTML = '<div class="friends-empty">Нет новых подарков</div>';
                return;
            }
            let list = document.createElement('div');
            list.className = 'friends-list';
            _cachedGifts.forEach(g => {
                let card = document.createElement('div');
                card.className = 'friend-card';
                let amount = Math.min(1000000, Math.max(0, Math.floor(Number(g.amount) || 0)));
                let type = g.type === 'cha' ? 'cha' : (g.type === 'mush' ? 'mush' : '');
                let typeLabel = type === 'cha' ? '💰 Чача' : (type === 'mush' ? '🍄 Грибочки' : '❓ Неизвестно');
                card.innerHTML = `
                    <div class="friend-info">
                        <div class="friend-name">🎁 От ${escapeHtml(g.fromNickname || '—')}</div>
                        <div class="friend-meta">${typeLabel} ${amount.toLocaleString()}</div>
                    </div>
                    <div class="friend-actions">
                        <button class="friend-btn-sm green" data-gift="${escapeHtml(g.id)}" data-type="${type}" data-amount="${amount}"${type ? '' : ' disabled'}>✔ Забрать</button>
                    </div>
                `;
                list.appendChild(card);
            });
            friendsContent.appendChild(list);
        }


        // --- Вкладка "Поиск" ---
        function renderSearch() {
            friendsContent.innerHTML = `
                <div class="friends-search">
                    <input type="text" id="friendSearchInput" placeholder="Ник или ID (9 цифр)">
                    <button class="friend-btn-sm blue" id="friendSearchBtn" style="padding:10px 20px;">🔍</button>
                </div>
                <div id="searchResults" style="margin-top:15px;"></div>
            `;
            document.getElementById('friendSearchBtn').addEventListener('click', doFriendSearch);
            document.getElementById('friendSearchInput').addEventListener('keydown', (e) => {
                if (e.key === 'Enter') doFriendSearch();
            });
        }


        async function doFriendSearch() {
            let query = document.getElementById('friendSearchInput').value.trim();
            let results = document.getElementById('searchResults');
            if (!query) { results.innerHTML = ''; return; }
            results.innerHTML = '<div class="friends-empty">Поиск...</div>';
            let res = await window.fbFindUser(query);
            if (!res.success) {
                results.innerHTML = `<div class="friends-empty">${escapeHtml(res.error)}</div>`;
                return;
            }
            let u = res.user;
            let me = window.fbGetUser();
            if (me && u.uid === me.uid) {
                results.innerHTML = '<div class="friends-empty">Это ты 🙂</div>';
                return;
            }
            results.innerHTML = `
                <div class="friend-card">
                    <img class="friend-avatar" src="${escapeHtml(safeImageUrl(normalizeAssetPath(u.avatar))) || 'assets/images/iconsc.png'}" onerror="this.src='assets/images/iconsc.png'">
                    <div class="friend-info">
                        <div class="friend-name">${escapeHtml(u.nickname || '—')}</div>
                        <div class="friend-meta">ID: ${escapeHtml(u.gameId || '—')} • Ур. ${Number(u.level) || 1}</div>
                    </div>
                    <div class="friend-actions">
                        <button class="friend-btn-sm green" id="searchAddBtn">+ ДОБАВИТЬ</button>
                    </div>
                </div>
            `;
            document.getElementById('searchAddBtn').addEventListener('click', async () => {
                let r = await window.fbSendFriendRequest(u.uid);
                if (r.success) {
                    showAlert('✅', 'Заявка отправлена!');
                    refreshFriendsBadges();
                } else {
                    showAlert('❌ ОШИБКА', r.error);
                }
            });
        }


        // --- Бейджи ---
        async function refreshFriendsBadges() {
            if (!window.fbGetFriendRequests) return;
            let reqRes = await window.fbGetFriendRequests();
            let giftRes = await window.fbGetGifts();
            let reqCount = reqRes.success ? reqRes.incoming.length : 0;
            let giftCount = giftRes.success ? giftRes.gifts.length : 0;
            let total = reqCount + giftCount;

            if (requestsBadge) {
                requestsBadge.textContent = reqCount;
                requestsBadge.style.display = reqCount > 0 ? 'inline-block' : 'none';
            }
            if (giftsBadge) {
                giftsBadge.textContent = giftCount;
                giftsBadge.style.display = giftCount > 0 ? 'inline-block' : 'none';
            }
            if (friendsBadge) {
                friendsBadge.textContent = total;
                let btn = document.getElementById('openFriendsBtn');
                if (btn) btn.classList.toggle('has-badge', total > 0);
            }
        }


        // --- Периодическое обновление публичного профиля ---
        function startPublicProfileSync() {
            if (_profileUpdateInterval) clearInterval(_profileUpdateInterval);
            _profileUpdateInterval = setInterval(async () => {
                if (!window.fbGetUser || !window.fbGetUser()) return;
                if (!window.fbUpdatePublicProfile) return;
                await window.fbUpdatePublicProfile({
                    level: _l,
                    prestige: _p,
                    evolution: _evo,
                    avatar: userAvatar || ''
                });
            }, 3000);
        }


        // ============================================
        // ТОМ 5: отслеживание новых заявок и подарков
        // ============================================
        let _lastFriendReqCount = -1;

        let _lastGiftCount = -1;


        async function checkFriendsNotifs() {
            if (!window.fbGetFriendRequests) return;
            let reqRes = await window.fbGetFriendRequests();
            let giftRes = await window.fbGetGifts();
            if (!reqRes.success || !giftRes.success) return;

            let inCount = reqRes.incoming.length;
            let giftCount = giftRes.gifts.length;

            // Новая заявка
            if (_lastFriendReqCount >= 0 && inCount > _lastFriendReqCount) {
                let diff = inCount - _lastFriendReqCount;
                let last = reqRes.incoming[reqRes.incoming.length - 1];
                showNotif({
                    type: 'friend',
                    icon: '👥',
                    title: 'Новая заявка в друзья',
                    text: last ? (last.nickname || 'Игрок') : `+${diff}`,
                    badge: '+' + diff,
                    onClick: () => {
                        closeAllModals();
                        friendsModal.classList.add('active');
                        switchFriendsTab('requests');
                    }
                });
                playSound('quest');
            }
            // Новый подарок
            if (_lastGiftCount >= 0 && giftCount > _lastGiftCount) {
                let diff = giftCount - _lastGiftCount;
                let last = giftRes.gifts[giftRes.gifts.length - 1];
                showNotif({
                    type: 'gift',
                    icon: '🎁',
                    title: 'Новый подарок!',
                    text: last ? `От ${last.fromNickname || 'друга'}` : `+${diff}`,
                    badge: '+' + diff,
                    onClick: () => {
                        closeAllModals();
                        friendsModal.classList.add('active');
                        switchFriendsTab('gifts');
                    }
                });
                playSound('achievement');
            }

            _lastFriendReqCount = inCount;
            _lastGiftCount = giftCount;
        }
