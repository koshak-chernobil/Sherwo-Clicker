/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // --- Том 11 fix: мгновенный подхват через Firebase onValue ---
        // Никаких setInterval — подписка на изменения в базе.
        // Любое изменение прилетает за ~0.1 сек на все устройства аккаунта.
        let _lastSyncedStamp = 0;

        let _isApplyingRemote = false;


        function startSaveWatch() {
            if (!window.fbWatchSave) {
                setTimeout(startSaveWatch, 500);
                return;
            }
            if (_saveWatchStarted) return;
            _saveWatchStarted = true;
            window.fbWatchSave(activeMode, (d) => {
                if (!d) return;
                
                let serverScore = d._s || 0;
                let serverMs = d._ms || 0;
                let serverDia = d._dia || 0;
                
                let serverValue = serverScore + (serverMs * 10000) + (serverDia * 1000000);
                let localValue = _s + (_ms * 10000) + (_dia * 1000000);
                
                // Если серверные данные ОТЛИЧАЮТСЯ от локальных (и это не наше сохранение) — подтягиваем
                let isCurrencyDifferent = (serverScore !== Math.floor(_s)) || (serverMs !== Math.floor(_ms)) || (serverDia !== Math.floor(_dia));
                
                if (isCurrencyDifferent || serverValue > localValue) {
                    _isApplyingRemote = true;
                    clearTimeout(window._remoteLockTimer);
                    window._remoteLockTimer = setTimeout(() => { _isApplyingRemote = false; }, 2000);
                    
                    let changed = false;
                    if (typeof d._s === 'number' && Math.floor(d._s) !== Math.floor(_s)) { _s = d._s; changed = true; }
                    if (typeof d._ms === 'number' && Math.floor(d._ms) !== Math.floor(_ms)) { _ms = d._ms; changed = true; }
                    if (typeof d._dia === 'number' && Math.floor(d._dia) !== Math.floor(_dia)) { _dia = d._dia; changed = true; }
                    if (typeof d._p === 'number' && d._p !== _p) { _p = d._p; changed = true; }
                    if (typeof d._l === 'number' && d._l !== _l) {
                        _l = d._l;
                        _nx = Math.floor(10000 * Math.pow(1.15, _l - 1));
                        changed = true;
                    }
                    if (typeof d._xp === 'number' && d._xp !== _xp) { _xp = d._xp; changed = true; }
                    if (typeof d._tc === 'number' && d._tc !== _tc) { _tc = d._tc; changed = true; }
                    if (typeof d._cp === 'number' && d._cp !== _cp) { _cp = d._cp; changed = true; }
                    if (typeof d._ac === 'number' && d._ac !== _ac) { _ac = d._ac; changed = true; }
                    if (typeof d._ucc === 'number' && d._ucc !== _ucc) { _ucc = d._ucc; changed = true; }
                    if (typeof d._uac === 'number' && d._uac !== _uac) { _uac = d._uac; changed = true; }
                    if (typeof d._pp === 'number' && d._pp !== _pp) { _pp = d._pp; changed = true; }
                    if (typeof d._acm === 'number' && d._acm !== _acm) { _acm = d._acm; changed = true; }
                    if (typeof d._aam === 'number' && d._aam !== _aam) { _aam = d._aam; changed = true; }
                    if (typeof d._evo === 'number' && d._evo !== _evo) { _evo = d._evo; changed = true; }
                    
                    // Синхронизация скиллов
                    if (d.skills) {
                        for (let k in skills) {
                            if (d.skills[k] && typeof d.skills[k].level === 'number' && d.skills[k].level !== skills[k].level) {
                                skills[k].level = d.skills[k].level;
                                changed = true;
                            }
                        }
                    }
                    // Синхронизация апгрейдов
                    if (d.upgrades) {
                        for (let k in upgrades) {
                            if (d.upgrades[k] && typeof d.upgrades[k].level === 'number' && d.upgrades[k].level !== upgrades[k].level) {
                                upgrades[k].level = d.upgrades[k].level;
                                changed = true;
                            }
                        }
                    }
                    // Синхронизация буста
                    if (typeof d._ba === 'boolean' && d._ba !== _ba) {
                        _ba = d._ba;
                        _btl = d._btl || 0;
                        if (boostBox) boostBox.style.display = _ba ? 'block' : 'none';
                        if (boostTimer) boostTimer.textContent = _btl;
                        changed = true;
                    } else if (_ba && typeof d._btl === 'number' && d._btl !== _btl) {
                        _btl = d._btl;
                        if (boostTimer) boostTimer.textContent = _btl;
                        changed = true;
                    }
                    // Синхронизация авто-буста
                    if (typeof d.autoBuyBoost === 'boolean' && d.autoBuyBoost !== settings.autoBuyBoost) { 
                        settings.autoBuyBoost = d.autoBuyBoost; 
                        updateAutoBuyBoostUI(); 
                        saveSettings(); 
                        changed = true; 
                    }

                    if (changed) {
                        updateUI();
                        console.log('🔄 Подтянуты данные с другого устройства!');
                        _setSyncDotState('sync'); // Зажигаем НОВЫЙ индикатор
                        
                        // Том 4: Проверяем ачивки после синхронизации
                        // Задержка 500 мс, чтобы уведомление пришло после обновления UI
                        setTimeout(() => {
                            checkAchievements();
                        }, 500);
                    }
                }
            });
        }
