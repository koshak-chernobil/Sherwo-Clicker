/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        function setCookie(name, value) {
            document.cookie = name + "=" + encodeURIComponent(value) + ";path=/;max-age=31536000;SameSite=Lax";
        }

        function getCookie(name) {
            let matches = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"));
            return matches ? decodeURIComponent(matches[1]) : undefined;
        }

		        // === СОБРАТЬ СОХРАНЕНИЕ ===
        function collectSave() {
            // Том 20: обновляем время последнего онлайна
            settings.lastOnline = Date.now();
            return {
                _s, _cp, _ac, _l, _xp, _p, _pp, _tc, _clr,
                _lastSavedAt: Date.now(), // <-- НОВОЕ: метка времени сохранения
                _adminEditStamp: _adminEditStamp,
                _ucc, _uac, _acc, _aac, _acc2, _aac2, _aac3,
                _acm, _aam, _hac, _haa, _hac2, _haa2, _haa3,
                _ms, minePlays, boostUses, catchPlays, xpTotal, skills, upgrades,
                _focusBest, _focusTotal, _focusGames,
                _evo, _dia, _dim2Count, _dim2Up1, _dim2Up2, _dim2Up3,
                _dim2Diamonds,
                _abyssRuns, _abyssDiamonds, _upgraderPlays,
                _casinoSpins, _casinoWins, _casinoLosses, _casinoLossStreak,
                _casinoWinStreak,
                _playTime, _dailyStreak, _dailyLastClaim,
				autoClickUnlocked,
                favoriteQuests,
                achievements: achievements.map(a => a.unlocked),
                dailyResetTime, weeklyResetTime,
                dailyQuests, weeklyQuests, normalQuests,
                settings: { ...settings },
                autoBuyBoost: settings.autoBuyBoost,
                _ba: _ba,
                _btl: _btl,
                _specialBoostTimer: _specialBoostTimer,
                _specialMagnetTimer: _specialMagnetTimer
            };
        }


        // === ПРИМЕНИТЬ СОХРАНЕНИЕ ===
        function applySave(data) {
            if (!data) return;
            // Том 11 fix: подхватываем штамп админской правки
            _adminEditStamp = data._adminEditStamp || 0;
            // Том 3: подхватываем время последнего сохранения
            window._lastLocalSavedAt = data._lastSavedAt || 0;
            _s = data._s || 0; _cp = data._cp || 1; _ac = data._ac || 0;
            _l = data._l || 1; _xp = data._xp || 0; _p = data._p || 0;
            _pp = data._pp || 0; _tc = data._tc || 0; _clr = data._clr || 0;
            _ucc = data._ucc || 10; _uac = data._uac || 50;
            _acc = data._acc || 25000; _aac = data._aac || 50000;
            _acc2 = data._acc2 || 500000; _aac2 = data._aac2 || 1000000;
            _aac3 = data._aac3 || 5000000;
            _acm = data._acm || 1; _aam = data._aam || 1;
            _hac = data._hac || false; _haa = data._haa || false;
            _hac2 = data._hac2 || false; _haa2 = data._haa2 || false;
            _haa3 = data._haa3 || false;
            _ms = data._ms || 0; minePlays = data.minePlays || 0;
            boostUses = data.boostUses || 0;
            catchPlays = data.catchPlays || 0;
            xpTotal = data.xpTotal || 0;
            _focusBest = data._focusBest || 0;
            _focusTotal = data._focusTotal || 0;
            _focusGames = data._focusGames || 0;
            _abyssRuns = data._abyssRuns || 0;
            _abyssDiamonds = data._abyssDiamonds || 0;
            _upgraderPlays = data._upgraderPlays || 0;
            _dim2Diamonds = data._dim2Diamonds || 0;
            _playTime = data._playTime || 0;
            _dailyStreak = data._dailyStreak || 0;
            _dailyLastClaim = data._dailyLastClaim || 0;
            _casinoSpins = data._casinoSpins || 0;
            _casinoWins = data._casinoWins || 0;
            _casinoLosses = data._casinoLosses || 0;
            _casinoLossStreak = data._casinoLossStreak || 0;
            _casinoWinStreak = data._casinoWinStreak || 0;
            _evo = data._evo || 0;
            _dia = data._dia || 0;
            _dim2Count = data._dim2Count || 0;
            _dim2Up1 = data._dim2Up1 || 0;
            _dim2Up2 = data._dim2Up2 || 0;
            _dim2Up3 = data._dim2Up3 || 0;
            favoriteQuests = data.favoriteQuests || [];
            if (data.skills) for (let k in skills) if (data.skills[k]) skills[k].level = data.skills[k].level;
			if (data.autoClickUnlocked) autoClickUnlocked = true;
            if (data.upgrades) for (let k in upgrades) if (data.upgrades[k]) upgrades[k].level = data.upgrades[k].level;
            // Том 11 fix: надёжная загрузка ачивок — работаем и с массивом, и с объектом
            if (data.achievements) {
                let achArr = data.achievements;
                // Если пришёл объект с числовыми ключами (Firebase), преобразуем в массив
                if (!Array.isArray(achArr) && typeof achArr === 'object') {
                    let maxIdx = -1;
                    for (let k in achArr) {
                        let n = parseInt(k);
                        if (!isNaN(n) && n > maxIdx) maxIdx = n;
                    }
                    let tmp = [];
                    for (let i = 0; i <= maxIdx; i++) tmp[i] = !!achArr[i];
                    achArr = tmp;
                }
                achievements.forEach((a, i) => a.unlocked = !!achArr[i]);
            }
            dailyResetTime = data.dailyResetTime || 0;
            weeklyResetTime = data.weeklyResetTime || 0;
            if (data.dailyQuests) dailyQuests = data.dailyQuests;
            if (data.weeklyQuests) weeklyQuests = data.weeklyQuests;
            if (data.normalQuests) normalQuests = data.normalQuests;
            // Дополняем до 50, если меньше
            while (normalQuests.length < 50) normalQuests.push(generateQuestFromPool('normal'));
            while (dailyQuests.length < 50) dailyQuests.push(generateQuestFromPool('daily'));
            while (weeklyQuests.length < 50) weeklyQuests.push(generateQuestFromPool('weekly'));
            // Восстанавливаем флаг только если это не дев-режим и перерождений >= 7 (или если явно сохранено)
            if (data.autoClickUnlocked && _p >= 7) {
                autoClickUnlocked = true;
            } else {
                autoClickUnlocked = false;
            }
            if (data.autoBuyBoost !== undefined) settings.autoBuyBoost = data.autoBuyBoost;
            if (data.settings && typeof data.settings === 'object') {
                settings = { ...settings, ...data.settings };
                settings.background = normalizeAssetPath(settings.background);
                applyBackground();
            }
            
            // Подхватываем буст
            if (data._ba !== undefined) {
                _ba = data._ba;
                _btl = data._btl || 0;
                if (boostBox) boostBox.style.display = _ba ? 'block' : 'none';
                if (boostTimer) boostTimer.textContent = _btl;
            }
            // Загрузка таймеров особых товаров
            _specialBoostTimer = data._specialBoostTimer || 0;
            _specialMagnetTimer = data._specialMagnetTimer || 0;
			// Том 6: новая формула порога XP
			_nx = Math.floor(10000 * Math.pow(1.15, _l - 1));
            applyBackground();
            // Том 6: обновляем тумблер автокликера
            updateAutoclickUI();
            // Том 20: обновляем тумблер автопокупки буста
            updateAutoBuyBoostUI();
            if (typeof updateDailyRewardBadge === 'function') updateDailyRewardBadge();
        }

		
		// ============================================
        // ЛУЧШАЯ СИСТЕМА СОХРАНЕНИЯ (v2)
        // ============================================
        
        // Флаги состояния
        let _saveInFlight = false;

        let _savePending = false;

        let _saveLastSuccess = 0;

        let _saveLastAttempt = 0;

        let _saveQueue = null;

        let _saveRetryTimer = null;

        let _dotResetTimer = null;


        // Функция для индикатора СИНХРОНИЗАЦИИ
        let _syncDotTimer = null;

        function _setSyncDotState(state) {
            let dot = document.getElementById('syncStatusDot');
            if (!dot) return;
            
            clearTimeout(_syncDotTimer);
            
            if (state === 'sync') {
                // Оранжевый — идёт синхронизация
                dot.style.background = '#ffaa00';
                dot.style.boxShadow = '0 0 10px #ffaa00';
                // Через 1.5 сек тухнем
                _syncDotTimer = setTimeout(() => {
                    dot.style.background = '#555';
                    dot.style.boxShadow = 'none';
                }, 1500);
            } else if (state === 'error') {
                // Красный — ошибка синхронизации (например, нет сети)
                dot.style.background = '#ff5555';
                dot.style.boxShadow = '0 0 10px #ff5555';
            } else {
                // Серый — покой
                dot.style.background = '#555';
                dot.style.boxShadow = 'none';
            }
        }


        // Том 2: Функция для основного индикатора сохранения
        function _setDotState(state) {
            let dot = document.getElementById('saveStatusDot');
            if (!dot) return;
            
            clearTimeout(_dotResetTimer);
            
            let color = '#555';
            
            if (state === 'saving') {
                color = '#55aaff';
            } else if (state === 'success') {
                color = '#55ff55';
                _dotResetTimer = setTimeout(() => _setDotState('idle'), 1500);
            } else if (state === 'error') {
                color = '#ff5555';
            } else if (state === 'pending') {
                color = '#ffaa00';
            }
            
            dot.style.background = color;
            dot.style.boxShadow = color !== '#555' ? `0 0 8px ${color}` : 'none';
        }


        // Основная функция сохранения (с очередью и повтором)
        async function saveGame(force = false) {
            let user = window.fbGetUser();
            if (!user) return;
            if (!_isLoadedFromServer && !force) return; // Ждём загрузки
            if (typeof _isApplyingRemote !== 'undefined' && _isApplyingRemote) return;

            // --- ФИКС ПЕРЕНОСА ПРОГРЕССА ПРИ СМЕНЕ АККАУНТА ---
            // Если мы сохраняем для email, который не совпадает с текущим юзером (например, при выходе)
            // или если это процесс смены аккаунта, НЕ сохраняем данные в БД, чтобы не перезаписать чужой прогресс.
            if (window._switchingAccount) return;
            
            // Если уже идет сохранение — ставим флаг "надо повторить"
            if (_saveInFlight) {
                _savePending = true;
                return;
            }
            
            // Кэшируем текущие данные (для сравнения при синхронизации)
            window._localSaveCache = collectSave();
            
            // Если нет сети и не force — откладываем
            if (!navigator.onLine && !force) {
                _setDotState('pending');
                return;
            }
            
            _saveInFlight = true;
            _saveLastAttempt = Date.now();
            _setDotState('saving');
            
            let save = collectSave();
            
            try {
                let res = await window.fbSave(activeMode, save);
                
                if (res && res.success) {
                    _saveLastSuccess = Date.now();
                    _saveQueue = null; // Очередь пуста
                    _setDotState('success');
                    
                    // Если во время сохранения пришел новый запрос — сохраняем еще раз
                    if (_savePending) {
                        _savePending = false;
                        _saveInFlight = false;
                        setTimeout(() => saveGame(), 100);
                        return;
                    }
                } else {
                    // Firebase вернул ошибку
                    _setDotState('error');
                    _saveQueue = save;
                    // Повтор через 10 секунд
                    clearTimeout(_saveRetryTimer);
                    _saveRetryTimer = setTimeout(() => {
                        if (_saveQueue && !_saveInFlight) saveGame(true);
                    }, 10000);
                }
            } catch (err) {
                console.warn('Ошибка сохранения:', err);
                _setDotState('error');
                _saveQueue = save;
                // Повтор через 10 секунд
                clearTimeout(_saveRetryTimer);
                _saveRetryTimer = setTimeout(() => {
                    if (_saveQueue && !_saveInFlight) saveGame(true);
                }, 10000);
            } finally {
                _saveInFlight = false;
            }
        }


        // Мгновенное сохранение (для критичных событий)
        function saveGameNow() {
            return saveGame(true);
        }


        // === ЗАГРУЗИТЬ ИЗ FIREBASE ===
        async function loadGame() {
            if (!window.fbGetUser || !window.fbGetUser()) return;
            let res = await window.fbLoad(activeMode);
            if (res.success && res.data) {
                applySave(res.data);
			} else {
                // Новое сохранение для этого режима — дефолт
                if (activeMode === 'developer') {
                    _s = 999999999;
                    _cp = 100;
                    _ac = 100;
                    _pp = 9999;
                    _ms = 999999999;
                    _evo = 6;
                    _dia = 999999;
                    _dim2Count = 6;
                    _dim2Up1 = 25;
                    _dim2Up2 = 18;
                    _dim2Up3 = 28;
                    _l = 1;
                    // Том 6: корректный порог XP
                    _nx = Math.floor(10000 * Math.pow(1.15, _l - 1));
                }
            }
            updateUI();
        }
