/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


		function updateUI() {
			// Принудительно управляем плашкой разработчика (показываем/скрываем)
			let devBadge = document.getElementById('devBadge');
			if (devBadge) {
				if (activeMode === 'developer') {
					devBadge.classList.add('active');
				} else {
					devBadge.classList.remove('active');
				}
			}
		
			let activePower = getClickPower();
			let activeCps = getAutoPower();
		
			scoreElement.textContent = Math.floor(_s);
			mushroomScoreElement.textContent = _ms;
			cpsElement.textContent = `в сек: ${activeCps}`;
			cpcElement.textContent = `за клик: ${activePower}`;
			lvlDisplay.textContent = _l;
			xpDisplay.textContent = _xp;
			nextXpDisplay.textContent = _nx;
			// Том 2: полоска прогресса уровня
			let xpBar = document.getElementById('xpProgressBar');
			if (xpBar) {
				let percent = Math.min(100, (_xp / _nx) * 100);
				xpBar.style.width = percent + '%';
			}
			prestigeDisplay.textContent = getPrestigeText(_p);
			prestigePointsDisplay.textContent = _pp;
			// Том 2: полоска прогресса перерождения
			let prestigeBar = document.getElementById('prestigeProgressBar');
			let prestigeText = document.getElementById('prestigeProgressText');
			if (prestigeBar && prestigeText) {
				let pCost = getPrestigeCost();
				let pPercent = Math.min(100, (_s / pCost) * 100);
				prestigeBar.style.width = pPercent + '%';
				let shortCost = pCost >= 1000000 ? (pCost/1000000).toFixed(1)+'M' : pCost >= 1000 ? (pCost/1000).toFixed(0)+'K' : pCost;
				let shortCur = _s >= 1000000 ? (_s/1000000).toFixed(1)+'M' : _s >= 1000 ? (_s/1000).toFixed(0)+'K' : Math.floor(_s);
				prestigeText.textContent = `${shortCur} / ${shortCost}`;
			}
			let diaEl = document.getElementById('diamondDisplay');
			if (diaEl) diaEl.textContent = _dia.toLocaleString();
			mushroomPointsDisplay.textContent = _ms;
		
			clickPowerDisplay.textContent = `(клик: +${_cp})`;
			let realUcc = Math.round(_ucc * getDiscount() * getPriceMultiplier());
			clickCostText.textContent = `Цена: ${realUcc}`;
			buyClickBtn.className = `card-bottom ${_s >= realUcc ? 'affordable' : 'disabled'}`;
			// Том 7: кнопка МАКС для кирки
			let maxClickCount = getMaxBuyCount(_ucc, 1.32);
			clickMaxText.textContent = `МАКС (x${maxClickCount})`;
			buyClickMaxBtn.className = `card-max-bottom ${maxClickCount > 0 ? 'affordable' : 'disabled'}`;
		
			autoPowerDisplay.textContent = `(в сек: +${_ac})`;
			let realUac = Math.round(_uac * getDiscount() * getPriceMultiplier());
			autoCostText.textContent = `Цена: ${realUac}`;
			buyAutoBtn.className = `card-bottom ${_s >= realUac ? 'affordable' : 'disabled'}`;
			// Том 7: кнопка МАКС для завода
			let maxAutoCount = getMaxBuyCount(_uac, 1.45);
			autoMaxText.textContent = `МАКС (x${maxAutoCount})`;
			buyAutoMaxBtn.className = `card-max-bottom ${maxAutoCount > 0 ? 'affordable' : 'disabled'}`;
		
			boostDisplay.textContent = _ba ? `(активен)` : `(буст: x1)`;
			let realBoost = Math.round(1000 * getPriceMultiplier());
			if (_ba) {
				// Том 2: буст активен — оранжевая плашка с таймером
				buyBoostBtn.querySelector('.card-price').textContent = `${_btl}с`;
				buyBoostBtn.className = 'card-bottom boost-active';
				// обновляем плашку на главном экране
				if (boostTimer) boostTimer.textContent = _btl;
				if (boostBox) boostBox.style.display = 'block';
			} else {
				if (boostBox) boostBox.style.display = 'none';
				buyBoostBtn.querySelector('.card-price').textContent = `Цена: ${realBoost}`;
				buyBoostBtn.className = `card-bottom ${_s >= realBoost ? 'affordable' : 'disabled'}`;
			}
			
			let realAcc = Math.round(_acc * getDiscount() * getPriceMultiplier());
			artifactClickDisplay.textContent = `(x${_acm.toFixed(1)} к клику)`;
			buyArtifactClickBtn.className = `card-bottom ${_s >= realAcc && !_hac ? 'affordable' : (_hac ? 'maxed' : 'disabled')}`;
			buyArtifactClickBtn.querySelector('.card-price').textContent = _hac ? 'МАКСИМУМ' : `Цена: ${realAcc}`;
		
			let realAac = Math.round(_aac * getDiscount() * getPriceMultiplier());
			artifactAutoDisplay.textContent = `(x${_aam.toFixed(1)} к авто)`;
			buyArtifactAutoBtn.className = `card-bottom ${_s >= realAac && !_haa ? 'affordable' : (_haa ? 'maxed' : 'disabled')}`;
			buyArtifactAutoBtn.querySelector('.card-price').textContent = _haa ? 'МАКСИМУМ' : `Цена: ${realAac}`;
		
			let realAcc2 = Math.round(_acc2 * getDiscount() * getPriceMultiplier());
			artifactClick2Display.textContent = `(x${_hac2 ? '2' : '0'} к клику)`;
			buyArtifactClick2Btn.className = `card-bottom ${_s >= realAcc2 && !_hac2 ? 'affordable' : (_hac2 ? 'maxed' : 'disabled')}`;
			buyArtifactClick2Btn.querySelector('.card-price').textContent = _hac2 ? 'МАКСИМУМ' : `Цена: ${realAcc2}`;
		
			let realAac2 = Math.round(_aac2 * getDiscount() * getPriceMultiplier());
			artifactAuto2Display.textContent = `(x${_haa2 ? '2' : '0'} к авто)`;
			buyArtifactAuto2Btn.className = `card-bottom ${_s >= realAac2 && !_haa2 ? 'affordable' : (_haa2 ? 'maxed' : 'disabled')}`;
			buyArtifactAuto2Btn.querySelector('.card-price').textContent = _haa2 ? 'МАКСИМУМ' : `Цена: ${realAac2}`;
		
			let realAac3 = Math.round(_aac3 * getDiscount() * getPriceMultiplier());
			artifactAuto3Display.textContent = `(x${_haa3 ? '3' : '0'} к авто)`;
			buyArtifactAuto3Btn.className = `card-bottom ${_s >= realAac3 && !_haa3 ? 'affordable' : (_haa3 ? 'maxed' : 'disabled')}`;
			buyArtifactAuto3Btn.querySelector('.card-price').textContent = _haa3 ? 'МАКСИМУМ' : `Цена: ${realAac3}`;
		
			// --- Новые особые товары ---
			let specBoostCost = 1000000;
			let specBoostAfford = _s >= specBoostCost;
			if (document.getElementById('specialBoostCostText')) {
				document.getElementById('specialBoostCostText').textContent = `Цена: ${specBoostCost.toLocaleString()}`;
				document.getElementById('buySpecialBoostBtn').className = `card-bottom ${specBoostAfford ? 'affordable' : 'disabled'}`;
			}
			
			let specMagnetCost = 5000000;
			let specMagnetAfford = _s >= specMagnetCost;
			if (document.getElementById('specialMagnetCostText')) {
				document.getElementById('specialMagnetCostText').textContent = `Цена: ${specMagnetCost.toLocaleString()}`;
				document.getElementById('buySpecialMagnetBtn').className = `card-bottom ${specMagnetAfford ? 'affordable' : 'disabled'}`;
			}
		
			let cost = getPrestigeCost();
			prestigeBtn.style.color = _s >= cost ? '#55ff55' : '#ff55ff';
			if (_l >= (_clr + 1) * 5) levelRewardBtn.style.display = 'block';
			else levelRewardBtn.style.display = 'none';
		
			// Том 1: уведомление о возможности перерождения / эволюции
			let canPrestige = _s >= cost;
			let canEvolveNow = false;
			if (_evo < EVOLUTIONS.length) {
				let nextEvo = EVOLUTIONS[_evo];
				canEvolveNow = canEvolve(nextEvo);
			}
			let prestigeBadge = document.getElementById('prestigeNotifyBadge');
			if (prestigeBadge) prestigeBadge.style.display = canPrestige ? 'inline-block' : 'none';
			let evoBadge = document.getElementById('evoNotifyBadge');
			if (evoBadge) evoBadge.style.display = canEvolveNow ? 'inline-block' : 'none';
			
			if (prestigeCurrentScore) prestigeCurrentScore.textContent = Math.floor(_s);
			if (prestigeCostDisplay) prestigeCostDisplay.textContent = cost.toLocaleString();
			if (prestigeNextDisplay) {
				let nextCost = PRESTIGE_BASE * PRESTIGE_MULT + (_p + 1) * PRESTIGE_BASE;
				prestigeNextDisplay.textContent = Math.floor(nextCost).toLocaleString();
			}
			if (doPrestigeBtn) doPrestigeBtn.className = _s >= cost ? 'prestige-btn-big' : 'prestige-btn-big disabled';
			
			// ПУНКТ 13: Новая разблокировка
			document.getElementById('openMineBtn').classList.toggle('locked', _p < 1 && !isDeveloper);
			document.getElementById('openUpgradeTreeBtn').classList.toggle('locked', _p < 1 && !isDeveloper);
			document.getElementById('openCatchBtn').classList.toggle('locked', _p < 3 && !isDeveloper);
			document.getElementById('openFocusBtn').classList.toggle('locked', _p < 5 && !isDeveloper);
			
			// Том 5: обновление текста кнопок мини-игр + отображение КД
			let mineBtn = document.getElementById('openMineBtn');
			let upgradeBtn = document.getElementById('openUpgradeTreeBtn');
			let catchBtn = document.getElementById('openCatchBtn');
		
			if (mineBtn) {
				if (_p < 1 && !isDeveloper) {
					mineBtn.textContent = 'ШАХТА 🔒';
				} else if (_mc > Date.now()) {
					let left = Math.ceil((_mc - Date.now()) / 1000);
					mineBtn.textContent = `ШАХТА (${left}с)`;
				} else {
					mineBtn.textContent = 'ШАХТА';
				}
			}
			if (upgradeBtn) {
				if (_p < 1 && !isDeveloper) {
					upgradeBtn.textContent = 'ГРИБНИЦА 🔒';
				} else {
					upgradeBtn.textContent = 'ГРИБНИЦА';
				}
			}
			if (catchBtn) {
				if (_p < 3 && !isDeveloper) {
					catchBtn.textContent = 'ЛОВЛЯ ГРИБОВ 🔒';
				} else if (_catchCooldown > Date.now()) {
					let left = Math.ceil((_catchCooldown - Date.now()) / 1000);
					catchBtn.textContent = `ЛОВЛЯ ГРИБОВ (${left}с)`;
				} else {
					catchBtn.textContent = 'ЛОВЛЯ ГРИБОВ';
				}
			}
			// Том 21: обновление кнопки Фокусов
			let focusBtn = document.getElementById('openFocusBtn');
			if (focusBtn) {
				if (_p < 1 && !isDeveloper) {
					focusBtn.textContent = 'ФОКУСЫ ТИПИЧНОГО 🔒';
				} else {
					focusBtn.textContent = 'ФОКУСЫ ТИПИЧНОГО';
				}
			}
			
			// Том 6: обновляем тумблер автокликера
			updateAutoclickUI();
			
            if (isDeveloper) {
                document.getElementById('openMineBtn').classList.remove('locked');
                document.getElementById('openUpgradeTreeBtn').classList.remove('locked');
                document.getElementById('openCatchBtn').classList.remove('locked');
            }
            // Флаг автоклика обновляем строго по количеству перерождений
            if (_p >= 7) {
                autoClickUnlocked = true;
            }
			
			// Том 2 perf: тяжёлые проверки вынесены в отдельные таймеры (см. ниже)
			// renderSkillTree(); checkAchievements(); checkQuestsCompletion();
			// Том 11: обновляем баланс казино, если открыто
			if (document.getElementById('casinoModal').classList.contains('active')) {
				casinoUpdateBalance();
			}
			// Том 2: мобильная кнопка эволюции
			updateMobileEvoBtn();
			// Том 3: кнопки 2-го измерения
			updateDim2Btns();
			
			// Том 3: Осколки Бездны
			updateAbyssBtn();
			// Том 3: обновляем экран 2-го измерения, если открыт
			if (document.getElementById('dim2Modal') && document.getElementById('dim2Modal').classList.contains('active')) {
				renderDim2();
			}
		}
