/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // --- waitForFirebase ---
        updateUI();


        waitForFirebase(() => {
            window.fbOnAuthChange(async (user) => {
				if (user) {
                    // ... дальше идёт твой код (сохранение сессии и т.д.)
                    window._switchingAccount = false;
                    await new Promise(r => setTimeout(r, 1000));
                    
				// Том 2.5: сохраняем сессию для мультиаккаунта
                    if (window.fbSaveSession) window.fbSaveSession();
				// Том 11 fix: запускаем мгновенную подписку на изменения
                    startSaveWatch();
                    
                    // Жесткое скрытие модалок входа/регистрации
                    let m1 = document.getElementById('authLoginModal');
                    let m2 = document.getElementById('authRegisterModal');
                    if (m1) { m1.classList.remove('active'); m1.style.display = 'none'; m1.style.pointerEvents = 'none'; }
                    if (m2) { m2.classList.remove('active'); m2.style.display = 'none'; m2.style.pointerEvents = 'none'; }
                    // Том 2 fix: обновляем данные аккаунта в настройках
                    updateAccountUI(user);
                    hideAuthModal();
                    // Том 8: загружаем аватар и дату регистрации
                    if (window.fbLoadAvatar) {
                        let avatarRes = await window.fbLoadAvatar();
                        if (avatarRes.success) {
                            userAvatar = safeImageUrl(avatarRes.avatar) || '';
                            userCreatedAt = avatarRes.createdAt || 0;
                            userSelectedBadge = avatarRes.selectedBadge || 0;
                            badgesUnlocked = avatarRes.badges || [];
                            // Том 8: аватар на кнопке профиля
                            if (userAvatar) {
                                profileBtnAvatar.src = userAvatar;
                                profileBtn.classList.add('has-avatar');
                            } else {
                                profileBtn.classList.remove('has-avatar');
                            }
                            // Том 10: аватар в мобильной панели
                            updateMobileNavAvatar();
                        }
                    }

                    // Узнаём активный режим
                    let res = await window.fbLoad('normal');
                    if (res.success && res.mode) {
                        activeMode = res.mode;
                    }
                    // Загружаем сохранение выбранного режима
                    let saveRes = await window.fbLoad(activeMode);
                    
                    if (saveRes.success && saveRes.data && Object.keys(saveRes.data).length > 0) {
                        let serverData = saveRes.data;
                        
                        // ПРИНУДИТЕЛЬНО ЗАГРУЖАЕМ СЕРВЕР (без сравнений)
                        applySave(serverData);
                        
                        // Оффлайн-доход (упрощенный вызов)
                        if (serverData.settings && serverData.settings.lastOnline) {
                            let earned = calculateOfflineEarnings(serverData.settings.lastOnline);
                            if (earned > 0) {
                                _s += earned;
                                let sec = Math.floor((Date.now() - serverData.settings.lastOnline) / 1000);
                                // Ограничиваем для сообщения
                                if (sec > 86400) sec = 86400;
                                setTimeout(() => showOfflineModal(earned, sec), 500);
                            }
                        }
                        
                        _achievementsLoaded = true;
                        _isLoadedFromServer = true; // Данные загружены, можно сохранять
                    } else {
                        // Если сервер пустой — значит новый аккаунт или сброс
                        console.log('Сервер пуст, начинаем с нуля');
                        _isLoadedFromServer = true; // Разрешаем сохранение
                    }
                    
                    if (!_achievementsLoaded) _achievementsLoaded = true;
                    _isLoadedFromServer = true;

                    isDeveloper = (activeMode === 'developer');
                    // Обновляем UI и переключатель
                    updateUI();
                    updateModeButtons();

                    // Автоклик
                    if (settings.autoClick && (_p >= 5 || isDeveloper)) {
                        startAutoClick();
                        document.getElementById('autoClickToggle').checked = true;
                    }
					
					// ТОМ 1.5: онлайн-статус через .info/connected
                    if (window.fbStartPresence) {
                        window.fbStartPresence();
                    }


                    // Том 4: автоподписка на канал новостей удалена вместе с мессенджером

                    // Том 5: приветственный тост
                    setTimeout(() => {
                        showNotif({
                            type: 'system',
                            icon: '🍄',
                            title: 'Добро пожаловать!',
                            text: 'Приятной игры, ' + (user.displayName || user.email.split('@')[0]),
                            onClick: () => {}
                        });
                    }, 1000);

                    // Том 5: инициализируем счётчики, чтобы не было ложных срабатываний
                    setTimeout(() => {
                        checkFriendsNotifs();
                    }, 2500);

                    // ТОМ 1: генерируем gameId и запускаем синхронизацию публичного профиля
                    if (window.fbGenerateGameId) {
                        let idRes = await window.fbGenerateGameId();
                        if (idRes.success) {
                            if (window.fbUpdatePublicProfile) {
                                await window.fbUpdatePublicProfile({
                                    level: _l,
                                    prestige: _p,
                                    evolution: _evo,
                                    avatar: userAvatar || '',
                                    gameId: idRes.gameId
                                });
                            }
                            startPublicProfileSync();
                            refreshFriendsBadges();
                        } else {
                            console.warn('Не удалось сгенерировать gameId:', idRes.error);
                        }
                    }
                } else {
                    // Показываем окно входа, прячем регистрацию
                    let m1 = document.getElementById('authLoginModal');
                    let m2 = document.getElementById('authRegisterModal');
                    if (m1) { m1.style.display = 'flex'; m1.classList.add('active'); }
                    if (m2) { m2.style.display = 'flex'; m2.classList.remove('active'); }
                    if (_profileUpdateInterval) {
                        clearInterval(_profileUpdateInterval);
                        _profileUpdateInterval = null;
                    }
                }
            });
        });
