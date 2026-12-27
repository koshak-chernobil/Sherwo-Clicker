/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === ЛОВЛЯ ГРИБОВ ===
        function initCatch() {
			if (_catchInterval) { clearInterval(_catchInterval); _catchInterval = null; }
			if (_catchSpawnTimeout) { clearTimeout(_catchSpawnTimeout); _catchSpawnTimeout = null; }
			_ca = false;
			catchArea.innerHTML = '';
			catchScoreEl.textContent = '0';
			catchTimerEl.textContent = '0';
			startCatchBtn.textContent = 'НАЧАТЬ';
			startCatchBtn.classList.remove('disabled');
			// Если на кулдауне — показываем таймер
			if (_catchCooldown > Date.now()) {
				let left = Math.ceil((_catchCooldown - Date.now()) / 1000);
				startCatchBtn.textContent = `ПЕРЕЗАРЯДКА (${left}с)`;
				startCatchBtn.classList.add('disabled');
				let cdInterval = setInterval(() => {
					let now = Date.now();
					if (now >= _catchCooldown) {
						clearInterval(cdInterval);
						startCatchBtn.textContent = 'НАЧАТЬ';
						startCatchBtn.classList.remove('disabled');
					} else {
						let l = Math.ceil((_catchCooldown - now) / 1000);
						startCatchBtn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
					}
				}, 500);
			}
		}

		function startCatch() {
			if (_ca || _catchCooldown > Date.now()) return;
			_ca = true;
            catchPlays++;
            _ct = getCatchDuration();
            _cc = 0;
            catchScoreEl.textContent = '0';
            catchTimerEl.textContent = _ct;
            startCatchBtn.textContent = 'ИДЁТ...';
            startCatchBtn.classList.add('disabled');
            spawnCatchMushroom();
            _catchInterval = setInterval(() => {
                if (!_ca) { clearInterval(_catchInterval); _catchInterval = null; return; }
                _ct--;
                catchTimerEl.textContent = _ct;
                if (_ct <= 0) { clearInterval(_catchInterval); _catchInterval = null; endCatch(); }
            }, 1000);
        }

        function stopCatch() {
            _ca = false;
            if (_catchInterval) { clearInterval(_catchInterval); _catchInterval = null; }
            if (_catchSpawnTimeout) { clearTimeout(_catchSpawnTimeout); _catchSpawnTimeout = null; }
            startCatchBtn.textContent = 'НАЧАТЬ';
            startCatchBtn.classList.remove('disabled');
        }

		function endCatch() {
			_ca = false;
			_ms += _cc;
			_catchCooldown = Date.now() + 60000; // 60 секунд
			startCatchBtn.textContent = 'ПЕРЕЗАРЯДКА (60с)';
			startCatchBtn.classList.add('disabled');
			updateUI(); saveGame();
			let cdInterval = setInterval(() => {
				let now = Date.now();
				if (now >= _catchCooldown) {
					clearInterval(cdInterval);
					startCatchBtn.textContent = 'НАЧАТЬ';
					startCatchBtn.classList.remove('disabled');
					updateUI();
				} else {
					let l = Math.ceil((_catchCooldown - now) / 1000);
					startCatchBtn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
				}
			}, 500);
		}

        function spawnCatchMushroom() {
            if (!_ca) return;
            let m = document.createElement('div');
            m.className = 'catch-mushroom';
            m.textContent = Math.random() < getGoldChance() ? '🌟' : '🍄';
            let x = Math.random() * (catchArea.clientWidth - 40);
            let y = Math.random() * (catchArea.clientHeight - 40);
            m.style.left = x + 'px';
            m.style.top = y + 'px';
            m.addEventListener('click', () => {
                if (!_ca) return;
                _cc += getCatchReward();
                catchScoreEl.textContent = _cc;
                playSound('mine');
                // Анимация взрыва
                let pop = document.createElement('div');
                pop.className = 'mine-pop';
                pop.textContent = m.textContent;
                let rect = m.getBoundingClientRect();
                pop.style.left = (rect.left + rect.width/2 - 15) + 'px';
                pop.style.top = (rect.top + rect.height/2 - 15) + 'px';
                pop.style.position = 'fixed';
                document.body.appendChild(pop);
                setTimeout(() => pop.remove(), 400);
                
                m.remove();
            });
            catchArea.appendChild(m);
            setTimeout(() => { if (m.parentNode) m.remove(); }, 1500);
            _catchSpawnTimeout = setTimeout(spawnCatchMushroom, 500);
        }
