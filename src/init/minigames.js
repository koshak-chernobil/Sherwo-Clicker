/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

        startMineBtn.addEventListener('click', startMine);

        startCatchBtn.addEventListener('click', startCatch);


        // Привязка событий
        document.getElementById('hubAbyssBtn').addEventListener('click', () => {
            if (_evo < 4) { showAlert('🔒 ЗАКРЫТО', 'Нужна 4-я эволюция.'); return; }
            closeAllModals();
            document.getElementById('abyssModal').classList.add('active');
            initAbyss();
        });

        if (pcAbyssBtn) {
            pcAbyssBtn.addEventListener('click', () => {
                if (_evo < 4) { showAlert('🔒 ЗАКРЫТО', 'Нужна 4-я эволюция.'); return; }
                closeAllModals();
                document.getElementById('abyssModal').classList.add('active');
                initAbyss();
            });
        }


        document.getElementById('closeAbyssBtn').addEventListener('click', () => {
            document.getElementById('abyssModal').classList.remove('active');
            _abyssActive = false; 
            if (_abyssInterval) clearInterval(_abyssInterval);
            if (_abyssSpawnTimeout) clearTimeout(_abyssSpawnTimeout);
        });


        document.getElementById('startAbyssBtn').addEventListener('click', startAbyss);


        // Слушатели
        document.getElementById('upgraderGiveType').addEventListener('change', upgraderUpdateWheel);

        document.getElementById('upgraderGiveAmount').addEventListener('input', upgraderUpdateWheel);

        document.getElementById('upgraderWantType').addEventListener('change', upgraderUpdateWheel);

        document.getElementById('upgraderWantAmount').addEventListener('input', upgraderUpdateWheel);


        document.getElementById('openUpgraderBtn').addEventListener('click', openUpgraderModal);

        document.getElementById('hubUpgraderBtn').addEventListener('click', openUpgraderModal);

        document.getElementById('closeUpgraderBtn').addEventListener('click', () => {
            if (_upgraderSpinning) return;
            document.getElementById('upgraderModal').classList.remove('active');
        });


        // Логика крутки
        document.getElementById('upgraderSpinBtn').addEventListener('click', () => {
            if (_upgraderSpinning) return;

            let giveType = document.getElementById('upgraderGiveType').value;
            let giveAmount = parseInt(document.getElementById('upgraderGiveAmount').value) || 0;
            let wantType = document.getElementById('upgraderWantType').value;
            let wantAmount = parseInt(document.getElementById('upgraderWantAmount').value) || 0;

            if (giveAmount <= 0 || wantAmount <= 0) {
                showAlert('⚠️ ОШИБКА', 'Введите положительные числа.');
                return;
            }

            if (upgraderGetBalance(giveType) < giveAmount) {
                showAlert('❌ НЕ ХВАТАЕТ', 'У вас нет столько валюты для обмена.');
                return;
            }

            _upgraderSpinning = true;
            _upgraderPlays++;
            let btn = document.getElementById('upgraderSpinBtn');
            btn.textContent = 'КРУТИМ...';
            btn.classList.add('disabled');
            document.getElementById('upgraderResult').textContent = '';

            upgraderSpend(giveType, giveAmount);

            let giveValue = giveAmount * UPGRADER_RATES[giveType];
            let wantValue = wantAmount * UPGRADER_RATES[wantType];
            let chance = Math.min(100, Math.max(0, (giveValue / wantValue) * 100));

            let isWin = Math.random() * 100 < chance;

            let arrow = document.getElementById('upgraderArrow');
            
            let winAngle = (chance / 100) * 360;
            let loseAngle = 360 - winAngle;
            
            let targetAngle = 0;
            if (isWin) {
                // Выигрыш: от loseAngle до 360
                targetAngle = loseAngle + Math.random() * winAngle;
            } else {
                // Проигрыш: от 0 до loseAngle
                targetAngle = Math.random() * loseAngle;
            }

            // Прибавляем к накопленному углу, чтобы стрелка всегда крутилась по часовой стрелке
            // 1800 градусов = 5 полных оборотов
            _upgraderTotalRotation += 1800 + targetAngle;

            arrow.style.transform = `rotate(${_upgraderTotalRotation}deg)`;

            setTimeout(() => {
                _upgraderSpinning = false;
                btn.textContent = 'КРУТИТЬ';
                btn.classList.remove('disabled');

                let resEl = document.getElementById('upgraderResult');
                if (isWin) {
                    upgraderEarn(wantType, wantAmount);
                    resEl.textContent = `🎉 УСПЕХ! Вы получили ${wantAmount} ${wantType === 'cha' ? '💰' : wantType === 'mush' ? '🍄' : '💎'}`;
                    resEl.style.color = '#55ff55';
                    playSound('achievement');
                } else {
                    resEl.textContent = `❌ ПРОИГРЫШ... Вы потеряли ${giveAmount} ${giveType === 'cha' ? '💰' : giveType === 'mush' ? '🍄' : '💎'}`;
                    resEl.style.color = '#ff5555';
                    playSound('error');
                }
                updateUI();
                saveGame();
            }, 3050);
        });
