/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === СОБЫТИЯ ===
		clickButton.addEventListener('click', (event) => {
			let now = Date.now();
			if (now - _lct < 50) return; 
			_lct = now;
			let currentPower = getClickPower();
			_s += currentPower; _tc++;
			// Том 6: опыт за клик 0.5, умножается на силу кирки
			let clickXp = 0.5 * _cp;
			addXp(clickXp);
			playSound('click'); updateUI(); saveGame();
			createFloatingText(event, `+${currentPower}`, '#55ff55');
			if (settings.particles) spawnParticles(event);
		});


		levelRewardBtn.addEventListener('click', () => {
            _clr++;
            let reward = _clr * 5 * 100 * 100;
            _s += reward; // Прибавляем к текущему значению
            playSound('buy');
            showAlert('🎁 НАГРАДА ЗА УРОВЕНЬ', `Получено: +${reward.toLocaleString()} Чачи`);
            updateUI(); 
            saveGameNow(); // Мгновенное сохранение, чтобы не потерять данные
        });


        document.getElementById('openShopBtn').addEventListener('click', () => { closeAllModals(); shopModal.classList.add('active'); });

        document.getElementById('closeShopBtn').addEventListener('click', () => closeModalSmart('shopModal', 'shopHubModal'));

		// Том 3: прокрутка магазина колёсиком мыши
		// Том 3: прокрутка магазина колёсиком мыши (без задержки)
		// Том 3: мягкая прокрутка магазина колёсиком
        (function() {
            let cardsList = document.querySelector('.cards-list');
            if (!cardsList) return;
            let targetScroll = 0;
            let animating = false;

            function animateScroll() {
                let current = cardsList.scrollLeft;
                let diff = targetScroll - current;
                if (Math.abs(diff) < 1) {
                    cardsList.scrollLeft = targetScroll;
                    animating = false;
                    return;
                }
                // Коэффициент мягкости: чем меньше — тем плавнее
                cardsList.scrollLeft = current + diff * 0.15;
                requestAnimationFrame(animateScroll);
            }

            cardsList.addEventListener('wheel', (e) => {
                if (e.deltaY === 0) return;
                e.preventDefault();
                targetScroll = cardsList.scrollLeft + e.deltaY * 1.5;
                // Ограничиваем в пределах
                let max = cardsList.scrollWidth - cardsList.clientWidth;
                targetScroll = Math.max(0, Math.min(max, targetScroll));
                if (!animating) {
                    animating = true;
                    requestAnimationFrame(animateScroll);
                }
            }, { passive: false });
        })();

		// Том 3: перетаскивание списка мышью + инерция после отпускания
        (function() {
            let cardsList = document.querySelector('.cards-list');
            if (!cardsList) return;
            let isDown = false;
            let startX = 0;
            let scrollStart = 0;
            let lastX = 0;         // последняя позиция мыши
            let lastTime = 0;      // время последнего движения
            let velocity = 0;      // скорость (px / мс)
            let momentumId = null; // id requestAnimationFrame для инерции

            function stopMomentum() {
                if (momentumId) {
                    cancelAnimationFrame(momentumId);
                    momentumId = null;
                }
            }

            function applyMomentum() {
                // Затухание: 0.95 за кадр (плавное скольжение)
                velocity *= 0.95;
                if (Math.abs(velocity) < 0.05) {
                    momentumId = null;
                    return;
                }
                let max = cardsList.scrollWidth - cardsList.clientWidth;
                let next = cardsList.scrollLeft - velocity * 16; // 16мс ≈ 1 кадр
                if (next <= 0) { cardsList.scrollLeft = 0; momentumId = null; return; }
                if (next >= max) { cardsList.scrollLeft = max; momentumId = null; return; }
                cardsList.scrollLeft = next;
                momentumId = requestAnimationFrame(applyMomentum);
            }

            cardsList.addEventListener('mousedown', (e) => {
                if (e.target.closest('.card-bottom')) return; // не мешаем кликам по кнопкам
                stopMomentum(); // если была инерция — останавливаем
                isDown = true;
                startX = e.pageX;
                lastX = e.pageX;
                lastTime = performance.now();
                velocity = 0;
                scrollStart = cardsList.scrollLeft;
                cardsList.style.cursor = 'grabbing';
            });

            window.addEventListener('mouseup', () => {
                if (!isDown) return;
                isDown = false;
                cardsList.style.cursor = 'grab';
                // Запускаем инерцию, если скорость достаточная
                if (Math.abs(velocity) > 0.1) {
                    momentumId = requestAnimationFrame(applyMomentum);
                }
            });

            window.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                let now = performance.now();
                let dt = now - lastTime;
                if (dt > 0) {
                    velocity = (e.pageX - lastX) / dt;
                    lastX = e.pageX;
                    lastTime = now;
                }
                let walk = (e.pageX - startX); // Убрали 1.5, теперь 1 к 1
                el.scrollLeft = scrollLeft - walk;
            });

            // Том 3 fix: если курсор ушёл за пределы окна — отпускаем
            window.addEventListener('blur', () => {
                if (isDown) {
                    isDown = false;
                    cardsList.style.cursor = 'grab';
                }
            });
        })();

        document.getElementById('openQuestsBtn').addEventListener('click', () => { closeAllModals(); questsModal.classList.add('active'); renderQuests(); startQuestTimer(); });

        document.getElementById('closeQuestsBtn').addEventListener('click', () => { closeModalSmart('questsModal', 'shopHubModal'); stopQuestTimer(); });

        document.getElementById('openSkillTreeBtn').addEventListener('click', () => { closeAllModals(); skillTreeModal.classList.add('active'); renderSkillTree(); });

        document.getElementById('closeSkillTreeBtn').addEventListener('click', () => skillTreeModal.classList.remove('active'));

        document.getElementById('openUpgradeTreeBtn').addEventListener('click', () => { if (_p < 1 && !isDeveloper) return; closeAllModals(); upgradeTreeModal.classList.add('active'); renderUpgradeTree(); });

        document.getElementById('closeUpgradeTreeBtn').addEventListener('click', () => closeModalSmart('upgradeTreeModal', 'shopHubModal'));

        document.getElementById('openAchievementsBtn').addEventListener('click', () => { closeAllModals(); achievementsModal.classList.add('active'); renderAchievements(); });

        document.getElementById('closeAchievementsBtn').addEventListener('click', () => closeModalSmart('achievementsModal', 'minigamesHubModal'));

        document.getElementById('openEvolutionBtn').addEventListener('click', () => { closeAllModals(); evolutionModal.classList.add('active'); renderEvolution(); });

        // Том 3: 2-е измерение
        document.getElementById('openDim2Btn').addEventListener('click', () => {
            if (_evo < 4) { showAlert('🔒 ЗАКРЫТО', 'Нужна 4-я эволюция.'); return; }
            closeAllModals();
            document.getElementById('dim2Modal').classList.add('active');
            renderDim2();
        });

        document.getElementById('openDim2MobileBtn').addEventListener('click', () => {
            if (_evo < 4) { showAlert('🔒 ЗАКРЫТО', 'Нужна 4-я эволюция.'); return; }
            closeAllModals();
            document.getElementById('dim2Modal').classList.add('active');
            renderDim2();
        });

        document.getElementById('closeDim2Btn').addEventListener('click', () => {
            document.getElementById('dim2Modal').classList.remove('active');
        });

        document.getElementById('dim2BuyBtn').addEventListener('click', dim2BuyMushroom);

        document.getElementById('dim2Up1Btn').addEventListener('click', dim2BuyUp1);

        document.getElementById('dim2Up2Btn').addEventListener('click', dim2BuyUp2);

        document.getElementById('dim2Up3Btn').addEventListener('click', dim2BuyUp3);

        document.getElementById('closeEvolutionBtn').addEventListener('click', () => evolutionModal.classList.remove('active'));

        document.getElementById('openEvolutionMobileBtn').addEventListener('click', () => { closeAllModals(); evolutionModal.classList.add('active'); renderEvolution(); });

        document.getElementById('openPrestigeBtn').addEventListener('click', () => { closeAllModals(); prestigeModal.classList.add('active'); updateUI(); });

        document.getElementById('closePrestigeBtn').addEventListener('click', () => closeModalSmart('prestigeModal', 'shopHubModal'));

        document.getElementById('openMineBtn').addEventListener('click', () => { if (_p < 1 && !isDeveloper) return; closeAllModals(); mineModal.classList.add('active'); initMine(); });

        document.getElementById('closeMineBtn').addEventListener('click', () => { closeModalSmart('mineModal', 'minigamesHubModal'); stopMine(); });

        document.getElementById('openCatchBtn').addEventListener('click', () => { if (_p < 1 && !isDeveloper) return; closeAllModals(); catchModal.classList.add('active'); initCatch(); });

        document.getElementById('closeCatchBtn').addEventListener('click', () => { closeModalSmart('catchModal', 'minigamesHubModal'); stopCatch(); });

		// Том 21: Фокусы Типичного
        document.getElementById('openFocusBtn').addEventListener('click', () => { if (_p < 1 && !isDeveloper) return; closeAllModals(); focusModal.classList.add('active'); initFocus(); });

        document.getElementById('closeFocusBtn').addEventListener('click', () => { closeModalSmart('focusModal', 'minigamesHubModal'); stopFocus(); stopFocusMove(); });

        // Том 8: кнопки ◀ / ▶ — удержание (mousedown/mouseup) + тач
        (function bindFocusButtons() {
            let leftBtn = document.getElementById('focusLeftBtn');
            let rightBtn = document.getElementById('focusRightBtn');
            if (!leftBtn || !rightBtn) return;

            function bindHold(btn, dir) {
                // Мышь
                btn.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    if (!_focusActive) return;
                    _focusTargetDir = dir;
                });
                btn.addEventListener('mouseup', () => { _focusTargetDir = 0; });
                btn.addEventListener('mouseleave', () => { _focusTargetDir = 0; });
                // Тач
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    if (!_focusActive) return;
                    _focusTargetDir = dir;
                }, { passive: false });
                btn.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    _focusTargetDir = 0;
                }, { passive: false });
                btn.addEventListener('touchcancel', () => { _focusTargetDir = 0; });
            }

            bindHold(leftBtn, -1);
            bindHold(rightBtn, 1);
        })();

        document.getElementById('startFocusBtn').addEventListener('click', startFocus);

        document.getElementById('openSettingsBtn').addEventListener('click', () => {
            closeAllModals();
            settingsModal.classList.add('active');
            renderBgPreviews();
            renderSavedAccounts(); // Том 2.5: обновляем список аккаунтов
        });

		document.getElementById('closeSettingsBtn').addEventListener('click', () => closeModalSmart('settingsModal', 'settingsHubModal'));

        document.getElementById('closeSkillTreeBtn').addEventListener('click', () => closeModalSmart('skillTreeModal', 'shopHubModal'));

        document.getElementById('openCreditsBtn').addEventListener('click', () => { closeAllModals(); document.getElementById('creditsModal').classList.add('active'); });

        document.getElementById('closeCreditsBtn').addEventListener('click', () => closeModalSmart('creditsModal', 'settingsHubModal'));


        // Том 11: Казино
        document.getElementById('openCasinoBtn').addEventListener('click', () => {
            closeAllModals();
            document.getElementById('casinoModal').classList.add('active');
            casinoSetGame('coin');
            casinoUpdateBalance();
        });

        document.getElementById('closeCasinoBtn').addEventListener('click', () => {
            closeModalSmart('casinoModal', 'minigamesHubModal');
        });

        document.querySelectorAll('.casino-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                if (_casinoLocked) return; // Том 16: заблокировано
                casinoSetGame(tab.dataset.casino);
            });
        });

        document.querySelectorAll('.casino-cur-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (_casinoLocked) return; // Том 16: заблокировано
                _casinoCurrency = btn.dataset.cur;
                document.querySelectorAll('.casino-cur-btn').forEach(b => b.classList.toggle('active', b.dataset.cur === _casinoCurrency));
                casinoUpdateBalance();
            });
        });

        document.getElementById('casinoBetDouble').addEventListener('click', () => {
            if (_casinoLocked) return; // Том 16: заблокировано
            let inp = document.getElementById('casinoBet');
            inp.value = Math.max(CASINO_MIN_BET, (parseInt(inp.value) || CASINO_MIN_BET) * 2);
        });

        document.getElementById('casinoBetMax').addEventListener('click', () => {
            if (_casinoLocked) return; // Том 16: заблокировано
            let inp = document.getElementById('casinoBet');
            inp.value = Math.max(CASINO_MIN_BET, casinoGetBalance());
        });

        document.getElementById('casinoSpinBtn').addEventListener('click', casinoSpin);


        doPrestigeBtn.addEventListener('click', () => {
		let cost = getPrestigeCost();
		if (_s >= cost || isDeveloper) {
        _p += 1;
        // Даём очков престижа по номеру перерождения: 1-е → 1, 2-е → 2, 3-е → 3 и т.д.
		let pointsGained = _p * getPrestigeMultiplier();
        _pp += pointsGained;
        _s = 0; _cp = 1; _ac = 0; _l = 1; _xp = 0; _clr = 0;
        _ucc = 10; _uac = 50;
        _acm = 1; _aam = 1;
        _hac = false; _haa = false; _hac2 = false; _haa2 = false; _haa3 = false;
        // Том 2: эволюция НЕ сбрасывается при перерождении
        playSound('prestige'); updateUI(); saveGameNow();
        prestigeModal.classList.remove('active');
	   // Пересчитываем автоклик (сила изменилась из-за сброса)
        // ПУНКТ 13: проверяем флаг, а не количество перерождений
        if (settings.autoClick && autoClickUnlocked) { stopAutoClick(); startAutoClick(); }
        else if (settings.autoClick && !autoClickUnlocked) {
            settings.autoClick = false;
            saveSettings();
            stopAutoClick();
        }
        updateAutoclickUI();
        showAlert('🔄 ПЕРЕРОЖДЕНИЕ!', `Вы получили ${pointsGained} очк. престижа.\nСледующий порог: ${getPrestigeCost().toLocaleString()}`);
		}
		});


        document.getElementById('tab-normal').addEventListener('click', (e) => changeTab('normal', e.target));

        document.getElementById('tab-daily').addEventListener('click', (e) => changeTab('daily', e.target));

        document.getElementById('tab-weekly').addEventListener('click', (e) => changeTab('weekly', e.target));

        document.getElementById('tab-favorite').addEventListener('click', (e) => changeTab('favorite', e.target));

		// Том 22: кнопка «Собрать всё»
        document.getElementById('claimAllQuestsBtn').addEventListener('click', () => {
            claimAllQuests();
        });


		buyClickBtn.addEventListener('click', () => {
            let cost = Math.round(_ucc * getDiscount() * getPriceMultiplier());
            if (_s >= cost || isDeveloper) { 
                _s -= cost; 
                _cp += 1; 
                _ucc = getNextCost(_ucc, _cp, 1.32); 
                playSound('buy'); 
                updateUI(); 
                saveGameNow(); // Мгновенно
            }
        });

        buyAutoBtn.addEventListener('click', () => {
            let cost = Math.round(_uac * getDiscount() * getPriceMultiplier());
            if (_s >= cost || isDeveloper) { _s -= cost; _ac += 1; _uac = getNextCost(_uac, _ac, 1.45); playSound('buy'); updateUI(); saveGame(); }
        });

        // Том 7: покупка макс. для кирки
        buyClickMaxBtn.addEventListener('click', () => {
            let count = getMaxBuyCount(_ucc, 1.32);
            if (count === 0) return;
            for (let i = 0; i < count; i++) {
                let cost = Math.round(_ucc * getDiscount() * getPriceMultiplier());
                if (_s < cost && !isDeveloper) break;
                if (!isDeveloper) _s -= cost;
                _cp += 1;
                _ucc = getNextCost(_ucc, _cp, 1.32);
            }
            updateUI();
            saveGame();
        });

        // Том 7: покупка макс. для завода
        buyAutoMaxBtn.addEventListener('click', () => {
            let count = getMaxBuyCount(_uac, 1.45);
            if (count === 0) return;
            for (let i = 0; i < count; i++) {
                let cost = Math.round(_uac * getDiscount() * getPriceMultiplier());
                if (_s < cost && !isDeveloper) break;
                if (!isDeveloper) _s -= cost;
                _ac += 1;
                _uac = getNextCost(_uac, _ac, 1.45);
            }
            updateUI();
            saveGame();
        });

		buyBoostBtn.addEventListener('click', () => {
            let cost = Math.round(1000 * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_ba) {
                _s -= cost;
                _ba = true;
                _btl = getBoostDuration();
                boostUses++;
                playSound('buy');
                updateUI();
                saveGame();
            }
        });

		buyArtifactClickBtn.addEventListener('click', () => {
            let cost = Math.round(_acc * getDiscount() * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_hac) { _s -= cost; _acm = 1.5; _hac = true; playSound('buy'); updateUI(); saveGame(); }
        });

		buyArtifactAutoBtn.addEventListener('click', () => {
            let cost = Math.round(_aac * getDiscount() * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_haa) { _s -= cost; _aam = 1.5; _haa = true; playSound('buy'); updateUI(); saveGame(); }
        });

		buyArtifactClick2Btn.addEventListener('click', () => {
            let cost = Math.round(_acc2 * getDiscount() * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_hac2) { _s -= cost; _acm = 2; _hac2 = true; playSound('buy'); updateUI(); saveGame(); }
        });

		buyArtifactAuto2Btn.addEventListener('click', () => {
            let cost = Math.round(_aac2 * getDiscount() * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_haa2) { _s -= cost; _aam = 2; _haa2 = true; playSound('buy'); updateUI(); saveGame(); }
        });

		buyArtifactAuto3Btn.addEventListener('click', () => {
            let cost = Math.round(_aac3 * getDiscount() * getPriceMultiplier());
            if ((_s >= cost || isDeveloper) && !_haa3) { _s -= cost; _aam = 3; _haa3 = true; playSound('buy'); updateUI(); saveGame(); }
        });
