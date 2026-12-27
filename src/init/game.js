/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


                // === ТАЙМЕРЫ ===
        setInterval(() => {
            if (_ac > 0 || isDeveloper) { let currentAuto = getAutoPower(); _s += currentAuto; updateUI(); }
        }, 900);


        // --- Умное автосохранение ---
        // Каждые 5 секунд — если есть изменения и вкладка активна
        setInterval(() => {
            if (!window.fbGetUser || !window.fbGetUser()) return;
            // Не сохраняем, если вкладка в фоне (сэкономим запросы)
            if (document.hidden) return;
            saveGame();
        }, 5000);


        // Сохранение при уходе со вкладки (сворачивание, переключение)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && window.fbGetUser && window.fbGetUser()) {
                saveGameNow();
            }
        });


        // Сохранение при закрытии (страховка для ПК)
        window.addEventListener('beforeunload', () => {
            if (window.fbGetUser && window.fbGetUser()) {
                saveGameNow();
            }
        });


        // При восстановлении сети — сразу отправляем отложенное
        window.addEventListener('online', () => {
            if (_saveQueue && !_saveInFlight) {
                saveGameNow();
            }
        });


        // --- Том 2 perf: тяжёлые проверки в отдельных таймерах ---
        // Ачивки — раз в 2 сек (не требуют мгновенной реакции)
        setInterval(() => {
            if (window.fbGetUser && window.fbGetUser()) checkAchievements();
        }, 2000);

        // Квесты — раз в 2 сек (150 итераций на вызов)
        setInterval(() => {
            if (window.fbGetUser && window.fbGetUser()) checkQuestsCompletion();
        }, 2000);

        // Дерево навыков — только если модалка реально открыта
        setInterval(() => {
            if (document.getElementById('skillTreeModal').classList.contains('active')) renderSkillTree();
        }, 1000);


        setInterval(() => {
            _playTime++;
            // Тик особых товаров (каждую секунду уменьшаем на 1)
            if (_specialBoostTimer > 0) {
                _specialBoostTimer -= 1000;
                if (_specialBoostTimer < 0) _specialBoostTimer = 0;
                let el = document.getElementById('specialBoostCostText');
                if (el) {
                    let mins = Math.ceil(_specialBoostTimer / 60000);
                    el.textContent = `Активен: ${mins} мин.`;
                    el.style.color = '#55ff55';
                }
            } else {
                let el = document.getElementById('specialBoostCostText');
                if (el && el.textContent.includes('Активен')) {
                    el.textContent = `Цена: 1 000 000`;
                    el.style.color = '';
                }
            }

            if (_specialMagnetTimer > 0) {
                _specialMagnetTimer -= 1000;
                if (_specialMagnetTimer < 0) _specialMagnetTimer = 0;
                let el = document.getElementById('specialMagnetCostText');
                if (el) {
                    let mins = Math.ceil(_specialMagnetTimer / 60000);
                    el.textContent = `Активен: ${mins} мин.`;
                    el.style.color = '#55ff55';
                }
            } else {
                let el = document.getElementById('specialMagnetCostText');
                if (el && el.textContent.includes('Активен')) {
                    el.textContent = `Цена: 5 000 000`;
                    el.style.color = '';
                }
            }

            // Тик буста (локально)
            if (_ba) {
                _btl--;
                // Обновляем плашку на главном экране
                if (boostTimer) boostTimer.textContent = _btl;
                if (boostBox) boostBox.style.display = 'block';
                // Обновляем кнопку в магазине
                if (buyBoostBtn && buyBoostBtn.querySelector('.card-price')) {
                    buyBoostBtn.querySelector('.card-price').textContent = `${_btl}с`;
                }
                if (_btl <= 0) {
                    _ba = false;
                    if (boostBox) boostBox.style.display = 'none';
                    playSound('error');
                    updateUI();
                }
            }
            // Том 20: автопокупка буста
            if (settings.autoBuyBoost && !_ba && _btl <= 0) {
                let cost = Math.round(1000 * getPriceMultiplier());
                if (_s >= cost) {
                    _s -= cost;
                    _ba = true;
                    _btl = getBoostDuration();
                    boostUses++;
                    boostBox.style.display = 'block';
                    playSound('buy');
                    updateUI();
                    saveGame();
                }
            }
            let now = Date.now();
            if (!dailyResetTime || dailyResetTime < now) { dailyQuests = generateQuestSet('daily', 50); dailyResetTime = now + 86400000; }
            if (!weeklyResetTime || weeklyResetTime < now) { weeklyQuests = generateQuestSet('weekly', 50); weeklyResetTime = now + 604800000; }
            if (!normalQuests || normalQuests.length === 0) normalQuests = generateQuestSet('normal', 50);
        }, 1000);


        // === НАСТРОЙКИ ===
        document.getElementById('volumeSfx').addEventListener('input', (e) => {
            settings.volumeSfx = e.target.value / 100;
            saveSettings();
        });

        document.getElementById('volumeMusic').addEventListener('input', (e) => {
            settings.volumeMusic = e.target.value / 100;
            saveSettings();
        });

        document.getElementById('particlesToggle').addEventListener('change', (e) => {
            settings.particles = e.target.checked;
            saveSettings();
        });


        // Том 6: клик по тумблеру на главном экране
        autoclickToggleBox.addEventListener('click', () => {
            if (!autoClickUnlocked && _p < 7 && !isDeveloper) return;
            settings.autoClick = !settings.autoClick;
            saveSettings();
            if (settings.autoClick) startAutoClick();
            else stopAutoClick();
            // ПУНКТ 9: Чекбокс удален, синхронизация не нужна
            updateAutoclickUI();
        });

		
		// Том 20: клик по тумблеру автопокупки буста
        autoBuyBoostToggleBox.addEventListener('click', () => {
            settings.autoBuyBoost = !settings.autoBuyBoost;
            saveSettings();
            updateAutoBuyBoostUI();
        });


        // === КАСТОМНЫЙ ФОН ===
        document.getElementById('customBgBtn').addEventListener('click', () => {
            document.getElementById('customBgInput').click();
        });

        document.getElementById('customBgInput').addEventListener('change', (e) => {
            let file = e.target.files[0];
            if (!file) return;
            let reader = new FileReader();
            reader.onload = (ev) => {
                let dataUrl = ev.target.result;
                try {
                    localStorage.setItem('customBg', dataUrl);
                    settings.background = dataUrl;
                    saveSettings();
                    applyBackground();
                    renderBgPreviews();
                    showAlert('✅ ФОН ЗАГРУЖЕН', 'Свой фон успешно применён!');
                } catch(err) {
                    showAlert('❌ ОШИБКА', 'Файл слишком большой для сохранения.\nПопробуйте изображение поменьше.');
                }
            };
            reader.readAsDataURL(file);
        });


        // === ESC + Том 21: клавиши Фокусов ===
        document.addEventListener('keydown', (e) => {
            // Том 21: A / D / ← / → для Фокусов
            // Том 8: направление задаётся через _focusTargetDir (физика сама разгонит)
            if (_focusActive) {
                if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft' || e.key === 'ф' || e.key === 'Ф') {
                    _focusTargetDir = -1;
                    e.preventDefault();
                    return;
                }
                if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight' || e.key === 'в' || e.key === 'В') {
                    _focusTargetDir = 1;
                    e.preventDefault();
                    return;
                }
            }
            if (e.key === 'Escape') {
                // Том 12 fix: если открыта модалка уведомления — закрываем только её
                if (customModal.classList.contains('active')) {
                    forceCloseModal();
                    return;
                }

                // НОВОЕ: Если мы в чате Шерво — Esc должен вернуть к списку чатов, а не закрыть всё
                // Иначе закрываем все остальные модалки
                document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
                stopMine();
                stopCatch();
            }
        });


        // Том 21: отпускание клавиш
        document.addEventListener('keyup', (e) => {
            if (!_focusActive) return;
            if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft' || e.key === 'ф' || e.key === 'Ф') {
                _focusTargetDir = 0;
            }
            if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight' || e.key === 'в' || e.key === 'В') {
                _focusTargetDir = 0;
            }
        });
