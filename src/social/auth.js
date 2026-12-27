/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // --- Подключаем Firebase-модуль (ждём загрузки) ---
        let fbReady = false;

        function waitForFirebase(callback, attempts = 0) {
            if (window.fbRegister && window.fbLogin && window.fbSave) {
                fbReady = true;
                callback();
            } else if (attempts < 40) {
                setTimeout(() => waitForFirebase(callback, attempts + 1), 250);
			} else {
                console.warn('Firebase-модуль не загрузился');
                let msg = document.getElementById('loginMessage');
                if (msg) { msg.textContent = 'Firebase не подключён'; msg.style.color = '#ff5555'; }
            }
        }


        // --- UI аккаунта ---
        function updateAccountUI(user) {
            let loggedIn = document.getElementById('accountLoggedIn');
            if (user) {
                loggedIn.style.display = 'block';
                // Том 2 fix: берём ник из Firebase, если displayName нет
                let nick = user.displayName;
                if (!nick) {
                    // Пробуем вытащить из базы (асинхронно, но не блокируем)
                    if (window.fbLoadAvatar) {
                        window.fbLoadAvatar().then(res => {
                            // fbLoadAvatar не возвращает ник, поэтому fallback
                        });
                    }
                    nick = user.email.split('@')[0];
                }
                document.getElementById('userNickname').textContent = nick;
                document.getElementById('userEmail').textContent = user.email;
                let btnNick = document.getElementById('profileBtnNickname');
                if (btnNick) {
                    let activeBadge = (typeof getActiveBadgeNumber === 'function') ? getActiveBadgeNumber() : 0;
                    let bHtml = activeBadge > 0 ? `<img src="assets/images/badge${activeBadge}.png" class="user-badge-icon" onerror="this.style.display='none'">` : '';
                    btnNick.innerHTML = bHtml + escapeHtml(nick);
                }
                updateModeButtons();
            } else {
                loggedIn.style.display = 'none';
            }
        }


        // --- ТОМ 2.5: Мультиаккаунт (Безопасное переключение) ---

        // Функция отрисовки селектора
        function renderSavedAccounts() {
            let select = document.getElementById('accountSelector');
            if (!select) return;

            // ФИКС ДУБЛЕЙ: чистим localStorage прямо здесь, удаляя повторы по uid и email
            try {
                let raw = localStorage.getItem('sherwo_accounts');
                if (raw) {
                    let accs = JSON.parse(raw);
                    let unique = [];
                    let seenUid = new Set();
                    let seenEmail = new Set();
                    accs.forEach(a => {
                        let uidStr = a.uid ? String(a.uid).trim() : '';
                        let emailStr = a.email ? String(a.email).trim().toLowerCase() : '';
                        if (!uidStr || seenUid.has(uidStr) || (emailStr && seenEmail.has(emailStr))) return;
                        seenUid.add(uidStr);
                        if (emailStr) seenEmail.add(emailStr);
                        unique.push(a);
                    });
                    if (unique.length !== accs.length) {
                        localStorage.setItem('sherwo_accounts', JSON.stringify(unique));
                        console.log('🧹 Удалены дубли аккаунтов');
                    }
                }
            } catch(e) { console.error('Ошибка очистки дублей:', e); }

            let accounts = window.fbGetSavedAccounts ? window.fbGetSavedAccounts() : [];
            let me = window.fbGetUser();
            if (!me) return;

            select.innerHTML = '';

            // Текущий аккаунт
            let currentOpt = document.createElement('option');
            currentOpt.value = me.uid;
            currentOpt.textContent = `👤 ${me.displayName || me.email.split('@')[0]} (Текущий)`;
            currentOpt.selected = true;
            select.appendChild(currentOpt);

            // Другие аккаунты (исключаем текущий)
            let others = accounts.filter(a => a.uid !== me.uid);
            others.forEach(acc => {
                let opt = document.createElement('option');
                opt.value = acc.uid;
                opt.textContent = `👤 ${acc.nickname || acc.email}`;
                opt.dataset.email = acc.email;
                select.appendChild(opt);
            });
        }


        // --- Том 2.5: Переменные для модалки смены аккаунта ---
        let _switchTargetEmail = null;

        let _switchTargetUid = null;


        // Открытие модалки пароля
        function openSwitchAccountModal(email, uid) {
            _switchTargetEmail = email;
            _switchTargetUid = uid;
            document.getElementById('switchAccountEmailLabel').textContent = email;
            document.getElementById('switchAccountHiddenEmail').value = email;
            document.getElementById('switchAccountPasswordInput').value = '';
            document.getElementById('switchAccountMessage').textContent = '';
            document.getElementById('switchAccountPasswordModal').classList.add('active');
            // Фокус на поле ввода (чтобы менеджер паролей сработал)
            setTimeout(() => {
                document.getElementById('switchAccountPasswordInput').focus();
            }, 100);
        }


		// ============================================
        // АВТОРИЗАЦИЯ + ПЕРЕКЛЮЧЕНИЕ РЕЖИМОВ
        // ============================================

        function showAuthError(msg, color) {
            let el = document.getElementById('startAuthMessage');
            if (el) { el.textContent = msg; el.style.color = color || '#ff5555'; }
        }


        function hideAuthModal() {
            let m1 = document.getElementById('authLoginModal');
            let m2 = document.getElementById('authRegisterModal');
            if (m1) { m1.classList.remove('active'); m1.style.display = 'none'; m1.style.pointerEvents = 'none'; }
            if (m2) { m2.classList.remove('active'); m2.style.display = 'none'; m2.style.pointerEvents = 'none'; }
        }


        function showAuthModal() {
            let m1 = document.getElementById('authLoginModal');
            let m2 = document.getElementById('authRegisterModal');
            if (m1) { m1.style.display = 'flex'; m1.classList.add('active'); m1.style.pointerEvents = 'auto'; }
            if (m2) { m2.style.display = 'flex'; m2.classList.remove('active'); m2.style.pointerEvents = 'none'; }
        }


        // --- Логика переключения модалок Вход/Регистрация ---
        
        // Открыть регистрацию (поверх входа)
        const _openRegBtn = document.getElementById('openRegisterBtn');


        // Закрыть регистрацию (вернуться ко входу)
        const _closeRegBtn = document.getElementById('closeRegisterBtn');
