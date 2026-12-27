/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


		// === МОДИФИКАТОРЫ РЕЖИМА ===
		function isHardcore() { return activeMode === 'hardcore'; }

		function getPriceMultiplier() { return isHardcore() ? 2 : 1; }

		function getIncomeMultiplier() { return isHardcore() ? 0.5 : 1; }

		function getPrestigeMultiplier() { return isHardcore() ? 3 : 1; }


        // --- ПЕРЕКЛЮЧЕНИЕ РЕЖИМА ---
		async function switchMode(newMode) {
            if (newMode === activeMode) return;
            await saveGame();
            activeMode = newMode;
            await window.fbSetActiveMode(newMode);
            
            // ПУНКТ 5: Жесткая выдача ресурсов в дев-режиме
            // Сбрасываем флаг автоклика при смене режима, чтобы он не переносился
            autoClickUnlocked = false; 
            if (settings.autoClick) {
                settings.autoClick = false;
                saveSettings();
                stopAutoClick();
            }

            if (newMode === 'developer') {
                let devSave = {
                    _s: 999999999,
                    _ms: 999999999,
                    _dia: 999999,
                    _cp: 1000,
                    _ac: 1000,
                    _p: 50,
                    _pp: 9999,
                    _evo: 6,
                    _l: 100,
                    _dim2Count: 6,
                    _dim2Up1: 25,
                    _dim2Up2: 20,
                    _dim2Up3: 25
                };
                applySave(devSave); // Применяем фейковые данные
                isDeveloper = true;
                showAlert('🛠️ РЕЖИМ РАЗРАБОТЧИКА', 'Баланс выкручен на максимум!');
            } else {
                await loadGame();
            }
        }

			
        // --- ПЕРЕКЛЮЧАТЕЛЬ РЕЖИМОВ ---
        function updateModeButtons() {
            let normBtn = document.getElementById('modeNormalBtn');
            let hardBtn = document.getElementById('modeHardcoreBtn');
            let devBtn = document.getElementById('modeDevBtn');
            let hint = document.getElementById('modeHint');

            normBtn.classList.remove('active', 'hardcore', 'dev');
            hardBtn.classList.remove('active', 'hardcore', 'dev');
            devBtn.classList.remove('active', 'hardcore', 'dev');

            if (activeMode === 'normal') {
                normBtn.classList.add('active');
                hint.textContent = 'Обычный режим: стандартные цены и доход';
            } else if (activeMode === 'hardcore') {
                hardBtn.classList.add('active', 'hardcore');
                hint.textContent = '🎮 Хардкор: цены ×2, доход ÷2, престиж ×3, уникальные ачивки';
            } else if (activeMode === 'developer') {
                devBtn.classList.add('active', 'dev');
                hint.textContent = '🛠️ Разработчик: всё разблокировано, бесплатные покупки';
            }
        }
