/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Обработчик выбора в селекторе
        document.getElementById('accountSelector').addEventListener('change', async (e) => {
            let targetUid = e.target.value;
            let me = window.fbGetUser();
            if (!me || targetUid === me.uid) return;

            let selectedOption = e.target.options[e.target.selectedIndex];
            let targetEmail = selectedOption.dataset.email;
            if (!targetEmail) return;

            // Открываем кастомную модалку
            openSwitchAccountModal(targetEmail, targetUid);
            
            // Возвращаем селектор обратно на текущий аккаунт (визуально)
            e.target.value = me.uid;
        });


        // Отправка формы (вход)
        document.getElementById('switchAccountForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            let pwd = document.getElementById('switchAccountPasswordInput').value;
            let msg = document.getElementById('switchAccountMessage');
            
            if (!pwd) {
                msg.textContent = 'Введите пароль';
                return;
            }

            let btn = document.getElementById('switchAccountSubmitBtn');
            btn.textContent = '...';
            btn.disabled = true;
            msg.textContent = 'Вход...';
            msg.style.color = '#ffff55';

            try {
                // Сохраняем текущий прогресс СТРОГО до выхода
                window._switchingAccount = true;
                await saveGame(true);
                window._switchingAccount = false;

                // Входим
                let res = await window.fbLogin(_switchTargetEmail, pwd);
                if (res.success) {
                    msg.textContent = '✅ Успешно!';
                    msg.style.color = '#55ff55';
                    setTimeout(() => {
                        document.getElementById('switchAccountPasswordModal').classList.remove('active');
                    }, 500);
                } else {
                    msg.textContent = '❌ ' + res.error;
                    msg.style.color = '#ff5555';
                }
            } catch (err) {
                msg.textContent = '❌ Ошибка сети или сбой входа';
                msg.style.color = '#ff5555';
                console.error(err);
            } finally {
                // ВСЕГДА возвращаем кнопку в рабочее состояние
                btn.textContent = 'ВОЙТИ';
                btn.disabled = false;
            }
        });


        // Кнопка отмены
        document.getElementById('switchAccountCancelBtn').addEventListener('click', () => {
            document.getElementById('switchAccountPasswordModal').classList.remove('active');
            renderSavedAccounts(); // Возвращаем селектор в исходное состояние
        });


        // Кнопка «+ Добавить аккаунт»
        document.getElementById('addAccountBtn').addEventListener('click', async () => {
            showConfirm('➕ ДОБАВИТЬ АККАУНТ', 'Сохранить текущий прогресс и выйти для входа в другой аккаунт?', async () => {
                await saveGame();
                await window.fbLogoutCurrent();
                // После выхода сработает onAuthChange и покажет окно входа
            });
        });


        // Кнопка «Выйти из аккаунта» (полный выход)
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            await saveGame();
            await window.fbLogout();
        });


        window.openBadgeModal = async function() {
            document.getElementById('badgeModal').classList.add('active');
            renderBadgeGrid();
            // Обновляем выданные баджи из Firebase при каждом открытии
            if (window.fbLoadBadges) {
                let res = await window.fbLoadBadges();
                if (res && res.success) {
                    badgesUnlocked = res.badges || [];
                    userSelectedBadge = res.selectedBadge || 0;
                    renderBadgeGrid();
                }
            }
        };

        document.getElementById('closeBadgeBtn').addEventListener('click', () => {
            document.getElementById('badgeModal').classList.remove('active');
        });

        let clearBadgeBtn = document.getElementById('clearBadgeBtn');
        if (clearBadgeBtn) {
            clearBadgeBtn.addEventListener('click', clearSelectedBadge);
        }


        // --- Открытие профиля ---
        document.getElementById('openProfileBtn').addEventListener('click', () => {
            closeAllModals();
            renderProfile();
            profileModal.classList.add('active');
        });

        document.getElementById('closeProfileBtn').addEventListener('click', () => {
            profileModal.classList.remove('active');
        });


        // --- Загрузка аватара ---
        document.getElementById('profileAvatarBtn').addEventListener('click', () => {
            profileAvatarInput.click();
        });

        document.getElementById('profileAvatarInput').addEventListener('change', (e) => {
            let file = e.target.files[0];
            if (!file) return;
            let reader = new FileReader();
            reader.onload = (ev) => {
                let img = new Image();
                img.onload = () => {
                    // Сжимаем до 128x128 через canvas
                    let canvas = document.createElement('canvas');
                    canvas.width = 128; canvas.height = 128;
                    let ctx = canvas.getContext('2d');
                    // Обрезаем в квадрат по центру
                    let size = Math.min(img.width, img.height);
                    let sx = (img.width - size) / 2;
                    let sy = (img.height - size) / 2;
                    ctx.drawImage(img, sx, sy, size, size, 0, 0, 128, 128);
                    let dataUrl = canvas.toDataURL('image/png');
                    userAvatar = dataUrl;
                    // Сохраняем в Firebase
                    if (window.fbSaveAvatar) window.fbSaveAvatar(dataUrl);
                    // Том 8: обновляем кнопку профиля
                    profileBtnAvatar.src = userAvatar;
                    profileBtn.classList.add('has-avatar');
                    // Том 10: обновляем аватар в мобильной панели
                    updateMobileNavAvatar();
                    renderProfile();
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });


        // --- Удаление аватара ---
        document.getElementById('profileAvatarRemoveBtn').addEventListener('click', () => {
            if (!userAvatar) return;
            showConfirm('⚠️ УДАЛЕНИЕ АВАТАРА', 'Точно удалить аватар?', () => {
                userAvatar = '';
                profileAvatarBox.classList.remove('has-avatar');
                profileBtn.classList.remove('has-avatar');
                // Том 10: убираем аватар из мобильной панели
                updateMobileNavAvatar();
                if (window.fbSaveAvatar) window.fbSaveAvatar('');
            });
        });

        if (_openRegBtn) {
            _openRegBtn.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('authRegisterModal').classList.add('active');
            });
        } else {
            console.warn('Кнопка openRegisterBtn не найдена!');
        }

        if (_closeRegBtn) {
            _closeRegBtn.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('authRegisterModal').classList.remove('active');
            });
        } else {
            console.warn('Кнопка closeRegisterBtn не найдена!');
        }


        // Вход
        document.getElementById('doLoginBtn').addEventListener('click', async () => {
            let email = document.getElementById('loginEmail').value.trim();
            let password = document.getElementById('loginPassword').value;
            let msg = document.getElementById('loginMessage');
            if (!email || !password) { msg.textContent = 'Заполни все поля'; return; }
            msg.textContent = 'Вход...';
            msg.style.color = '#ffff55';
            let res = await window.fbLogin(email, password);
            if (res.success) {
                msg.textContent = '✅ Вход выполнен!';
                msg.style.color = '#55ff55';
            } else {
                msg.textContent = '❌ ' + res.error;
                msg.style.color = '#ff5555';
            }
        });


        // Регистрация
        document.getElementById('doRegisterBtn').addEventListener('click', async () => {
            let email = document.getElementById('registerEmail').value.trim();
            let password = document.getElementById('registerPassword').value;
            let nickname = document.getElementById('registerNickname').value.trim();
            let msg = document.getElementById('registerMessage');
            if (!email || !password || !nickname) { msg.textContent = 'Заполни все поля'; return; }
            if (password.length < 6) { msg.textContent = 'Пароль минимум 6 символов'; return; }
            msg.textContent = 'Регистрация...';
            msg.style.color = '#ffff55';
            let res = await window.fbRegister(email, password, nickname);
            if (res.success) {
                msg.textContent = '✅ Аккаунт создан!';
                msg.style.color = '#55ff55';
                // Закрываем модалку регистрации
                setTimeout(() => {
                    document.getElementById('authRegisterModal').classList.remove('active');
                }, 1000);
            } else {
                msg.textContent = '❌ ' + res.error;
                msg.style.color = '#ff5555';
            }
        });

        updateUI();

        updateModeButtons();

        // Строка с devBadge удалена, так как элемента нет в HTML и он вызывал ошибку
            
            // Том 11 fix: перезапускаем подписку на новый режим
            
            // Том 11 fix: перезапускаем подписку на новый режим
            _saveWatchStarted = false;

            if (window.fbUnwatchSave) window.fbUnwatchSave();

            startSaveWatch();


        document.getElementById('modeNormalBtn').addEventListener('click', async () => {
            if (activeMode === 'normal') return;
            await switchMode('normal');
            updateModeButtons();
            updateAccountUI(window.fbGetUser());
        });


        document.getElementById('modeHardcoreBtn').addEventListener('click', async () => {
            if (activeMode === 'hardcore') return;
            await switchMode('hardcore');
            showAlert('🎮 ХАРДКОР-МОД', 'Цены ×2, доход ÷2, престиж ×3.\nПрогресс сохраняется отдельно.');
            updateModeButtons();
            updateAccountUI(window.fbGetUser());
        });

		
        document.getElementById('modeDevBtn').addEventListener('click', async () => {
            if (activeMode === 'developer') return;
            await switchMode('developer');
            showAlert('🛠️ РЕЖИМ РАЗРАБОТЧИКА', 'Все покупки бесплатны, всё разблокировано.');
            updateModeButtons();
            updateAccountUI(window.fbGetUser());
        });
