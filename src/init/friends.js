/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // --- Открытие модалки ---
        document.getElementById('openFriendsBtn').addEventListener('click', () => {
            closeAllModals();
            friendsModal.classList.add('active');
            switchFriendsTab('list');
        });

        document.getElementById('closeFriendsBtn').addEventListener('click', () => {
            closeModalSmart('friendsModal', 'minigamesHubModal');
        });

        document.getElementById('closeFriendProfileBtn').addEventListener('click', () => {
            closeModalSmart('friendProfileModal', 'friendsModal');
        });


        // --- Мобильная кнопка ---
        document.getElementById('hubFriendsBtn').addEventListener('click', () => {
            closeAllModals();
            friendsModal.classList.add('active');
            switchFriendsTab('list');
        });


        // --- Переключение вкладок ---
        document.querySelectorAll('.friends-tab').forEach(tab => {
            tab.addEventListener('click', () => switchFriendsTab(tab.dataset.ftab));
        });


        // === ГЛОБАЛЬНОЕ ДЕЛЕГИРОВАНИЕ КЛИКОВ В МОДАЛКЕ ДРУЗЕЙ ===
        friendsContent.addEventListener('click', async (e) => {
            let btn = e.target.closest('button');
            if (!btn) return;

            // === Кнопки из списка ДРУЗЕЙ ===
            if (btn.dataset.action === 'view') {
                openFriendProfile(btn.dataset.uid);
                return;
            }
            if (btn.dataset.action === 'gift') {
                openGiftDialog(btn.dataset.uid);
                return;
            }
            if (btn.dataset.action === 'remove') {
                confirmRemoveFriend(btn.dataset.uid);
                return;
            }

            // === Кнопки из списка ЗАЯВОК ===
            if (btn.classList.contains('accept-request') || btn.dataset.act === 'accept') {
                let uid = btn.dataset.uid;
                if (!uid) return;
                btn.disabled = true;
                let oldText = btn.textContent;
                btn.textContent = '...';
                let r = await window.fbAcceptFriendRequest(uid);
                if (r.success) {
                    showAlert('✅', 'Заявка принята');
                    renderRequests();
                    refreshFriendsBadges();
                } else {
                    showAlert('❌ ОШИБКА', r.error);
                    btn.disabled = false;
                    btn.textContent = oldText;
                }
                return;
            }
            if (btn.classList.contains('decline-request') || btn.dataset.act === 'decline') {
                let uid = btn.dataset.uid;
                if (!uid) return;
                btn.disabled = true;
                let oldText = btn.textContent;
                btn.textContent = '...';
                let r = await window.fbDeclineFriendRequest(uid);
                if (r.success) {
                    renderRequests();
                    refreshFriendsBadges();
                } else {
                    showAlert('❌ ОШИБКА', r.error);
                    btn.disabled = false;
                    btn.textContent = oldText;
                }
                return;
            }
            if (btn.dataset.act === 'cancel') {
                let uid = btn.dataset.uid;
                if (!uid) return;
                let r = await window.fbDeclineFriendRequest(uid);
                if (r.success) renderRequests();
                return;
            }

            // === Кнопка ЗАБРАТЬ подарок ===
            if (btn.dataset.gift) {
                let giftId = btn.dataset.gift;
                let type = btn.dataset.type === 'cha' ? 'cha' : (btn.dataset.type === 'mush' ? 'mush' : '');
                let amount = Math.floor(Number(btn.dataset.amount) || 0);
                if (!type || amount < 100 || amount > 1000000) {
                    showAlert('❌ ОШИБКА', 'Некорректный подарок');
                    return;
                }
                let r = await window.fbClaimGift(giftId);
                if (r.success) {
                    let got = r.gift || {};
                    let gotType = got.type === 'cha' ? 'cha' : 'mush';
                    let gotAmount = Math.floor(Number(got.amount) || 0);
                    if (!gotAmount) { showAlert('❌ ОШИБКА', 'Некорректный подарок'); return; }
                    if (gotType === 'cha') { _s += gotAmount; }
                    else { _ms += gotAmount; }
                    updateUI();
                    saveGame();
                    showAlert('🎁 ПОЛУЧЕНО', `+${gotAmount.toLocaleString()} ${gotType === 'cha' ? '💰' : '🍄'}`);
                    renderGifts();
                    refreshFriendsBadges();
                } else {
                    showAlert('❌ ОШИБКА', r.error);
                }
                return;
            }

            // === Кнопки в форме подарка ===
            if (btn.id === 'giftCancelBtn') {
                switchFriendsTab('list');
                return;
            }

            // === Кнопка поиска ===
            if (btn.id === 'friendSearchBtn') {
                doFriendSearch();
                return;
            }
        });


        // --- Обновление бейджей раз в 10 сек ---
        setInterval(() => {
            if (!window.fbGetUser || !window.fbGetUser()) return;
            refreshFriendsBadges();
        }, 10000);


        // Том 5: проверка каждые 8 секунд
        setInterval(() => {
            if (window.fbGetUser && window.fbGetUser()) checkFriendsNotifs();
        }, 8000);


        // Обновление публичного профиля встроено в saveGame (см. функцию saveGame выше)
