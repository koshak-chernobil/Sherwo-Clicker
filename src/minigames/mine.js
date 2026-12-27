/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === ШАХТА ===
        function initMine() {
            if (_mineInterval) { clearInterval(_mineInterval); _mineInterval = null; }
            if (_mineSpawnTimeout) { clearTimeout(_mineSpawnTimeout); _mineSpawnTimeout = null; }
            _ma = false;
            mineGrid.innerHTML = '';
            for (let i = 0; i < 25; i++) {
                let cell = document.createElement('div');
                cell.className = 'mine-cell';
                cell.addEventListener('click', () => mineClick(cell));
                mineGrid.appendChild(cell);
            }
            startMineBtn.textContent = 'НАЧАТЬ';
            startMineBtn.classList.remove('disabled');
            mineScoreEl.textContent = '0';
            mineTimerEl.textContent = '0';
            if (_mc > Date.now()) {
                let left = Math.ceil((_mc - Date.now()) / 1000);
                startMineBtn.textContent = `ПЕРЕЗАРЯДКА (${left}с)`;
                startMineBtn.classList.add('disabled');
                let cdInterval = setInterval(() => {
                    let now = Date.now();
                    if (now >= _mc) {
                        clearInterval(cdInterval);
                        startMineBtn.textContent = 'НАЧАТЬ';
                        startMineBtn.classList.remove('disabled');
                    } else {
                        let l = Math.ceil((_mc - now) / 1000);
                        startMineBtn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                    }
                }, 500);
            }
        }

        function startMine() {
            if (_ma || _mc > Date.now()) return;
            _ma = true;
            _mtl = getMineDuration();
            _msc = 0;
            minePlays++;
            mineScoreEl.textContent = '0';
            mineTimerEl.textContent = _mtl;
            startMineBtn.textContent = 'ИДЁТ...';
            startMineBtn.classList.add('disabled');
            spawnMushroomInMine();
            _mineInterval = setInterval(() => {
                if (!_ma) { clearInterval(_mineInterval); _mineInterval = null; return; }
                _mtl--;
                mineTimerEl.textContent = _mtl;
                if (_mtl <= 0) { clearInterval(_mineInterval); _mineInterval = null; endMine(); }
            }, 1000);
        }

        function stopMine() {
            _ma = false;
            if (_mineInterval) { clearInterval(_mineInterval); _mineInterval = null; }
            if (_mineSpawnTimeout) { clearTimeout(_mineSpawnTimeout); _mineSpawnTimeout = null; }
            startMineBtn.textContent = 'НАЧАТЬ';
            startMineBtn.classList.remove('disabled');
        }

        function endMine() {
            _ma = false;
            _ms += _msc;
            _mc = Date.now() + 60000;
            startMineBtn.textContent = 'ПЕРЕЗАРЯДКА (60с)';
            startMineBtn.classList.add('disabled');
            updateUI(); saveGame();
            let cdInterval = setInterval(() => {
                let now = Date.now();
                if (now >= _mc) {
                    clearInterval(cdInterval);
                    startMineBtn.textContent = 'НАЧАТЬ';
                    startMineBtn.classList.remove('disabled');
                } else {
                    let l = Math.ceil((_mc - now) / 1000);
                    startMineBtn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                }
            }, 500);
        }

        function spawnMushroomInMine() {
            if (!_ma) return;
            let cells = document.querySelectorAll('.mine-cell');
            cells.forEach(c => { c.classList.remove('mushroom'); c.classList.remove('gold'); c.textContent = ''; });
            let count = Math.floor(Math.random() * 3) + 2;
            for (let i = 0; i < count; i++) {
                let idx = Math.floor(Math.random() * 25);
                let cell = cells[idx];
                if (Math.random() < getGoldChance()) {
                    cell.classList.add('gold'); cell.textContent = '🌟';
                } else {
                    cell.classList.add('mushroom'); cell.textContent = '🍄';
                }
            }
            _mineSpawnTimeout = setTimeout(spawnMushroomInMine, 800);
        }

        function mineClick(cell) {
            if (!_ma) return;
            if (cell.classList.contains('mushroom')) {
                _msc += getMineReward();
                mineScoreEl.textContent = _msc;
                // Анимация взрыва
                let pop = document.createElement('div');
                pop.className = 'mine-pop';
                pop.textContent = '🍄';
                let rect = cell.getBoundingClientRect();
                pop.style.left = (rect.left + rect.width/2 - 15) + 'px';
                pop.style.top = (rect.top + rect.height/2 - 15) + 'px';
                pop.style.position = 'fixed';
                document.body.appendChild(pop);
                setTimeout(() => pop.remove(), 400);
                
                cell.classList.remove('mushroom'); cell.textContent = '';
                playSound('mine');
            } else if (cell.classList.contains('gold')) {
                _msc += getMineReward() * 3;
                mineScoreEl.textContent = _msc;
                // Анимация взрыва
                let pop = document.createElement('div');
                pop.className = 'mine-pop';
                pop.textContent = '🌟';
                let rect = cell.getBoundingClientRect();
                pop.style.left = (rect.left + rect.width/2 - 15) + 'px';
                pop.style.top = (rect.top + rect.height/2 - 15) + 'px';
                pop.style.position = 'fixed';
                document.body.appendChild(pop);
                setTimeout(() => pop.remove(), 400);
                
                cell.classList.remove('gold'); cell.textContent = '';
                playSound('buy');
            }
        }
