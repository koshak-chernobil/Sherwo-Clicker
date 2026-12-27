/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 21: ФОКУСЫ ТИПИЧНОГО
        // ============================================

        // Награды
        const FOCUS_REWARDS = [
            { id: 'boost',  name: '🧪 Буст 2 минуты',    cost: 1000, action: () => { _ba = true; _btl = 120; boostBox.style.display = 'block'; } },
            { id: 'cha1',   name: '💰 10 000 Чачи',      cost: 1000, action: () => { _s += 10000; } },
            { id: 'mush1',  name: '🍄 100 Грибочков',    cost: 2000, action: () => { _ms += 100; } },
            { id: 'cha2',   name: '💰 50 000 Чачи',      cost: 5000, action: () => { _s += 50000; } },
            { id: 'mush2',  name: '🍄 500 Грибочков',    cost: 8000, action: () => { _ms += 500; } }
        ];


        // Подготовка окна
        function initFocus() {
            _focusActive = false;
            _focusTimer = 30;
            _focusScore = 0;
            _focusPlayerX = 50;
            // Том 8: сбрасываем движение
            stopFocusPhysics();
            _focusTargetDir = 0;
            // Очищаем поле от объектов
            document.querySelectorAll('.focus-cart, .focus-mushroom').forEach(el => el.remove());
            _focusObjects = [];
            const player = document.getElementById('focusPlayer');
            if (player) player.style.left = _focusPlayerX + '%';
            document.getElementById('focusScore').textContent = '0';
            document.getElementById('focusBest').textContent = _focusBest;
            document.getElementById('focusTimer').textContent = '30';
            document.getElementById('focusTotalDisplay').textContent = _focusTotal;
            document.getElementById('focusTotal').textContent = _focusTotal;
            // Кнопка старта
            const btn = document.getElementById('startFocusBtn');
            // Если на кулдауне
            if (_focusCooldown > Date.now()) {
                let left = Math.ceil((_focusCooldown - Date.now()) / 1000);
                btn.textContent = `ПЕРЕЗАРЯДКА (${left}с)`;
                btn.classList.add('disabled');
                let cdInt = setInterval(() => {
                    if (_focusCooldown <= Date.now()) {
                        clearInterval(cdInt);
                        btn.textContent = 'НАЧАТЬ';
                        btn.classList.remove('disabled');
                    } else {
                        let l = Math.ceil((_focusCooldown - Date.now()) / 1000);
                        btn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                    }
                }, 500);
            } else {
                btn.textContent = 'НАЧАТЬ';
                btn.classList.remove('disabled');
            }
            renderFocusRewards();
        }


        // === ТОМ 8: ПЛАВНОЕ ДВИЖЕНИЕ ===
        const FOCUS_SPEED = 1.2;


        // Запуск движения (один раз при старте игры)
        function startFocusPhysics() {
            if (_focusPhysicsTick) clearInterval(_focusPhysicsTick);
            _focusPhysicsTick = setInterval(() => {
                if (!_focusActive) return;
                // Нет ввода — стоим
                if (_focusTargetDir === 0) return;

                // Двигаем игрока с постоянной скоростью
                _focusPlayerX += _focusTargetDir * FOCUS_SPEED;

                // Упор в стены (без отскока, просто стоп)
                if (_focusPlayerX < 0) _focusPlayerX = 0;
                if (_focusPlayerX > 94) _focusPlayerX = 94;

                // Обновляем позицию
                let player = document.getElementById('focusPlayer');
                if (player) {
                    player.style.left = _focusPlayerX + '%';
                }
            }, 16); // ~60 fps
        }


        function stopFocusPhysics() {
            if (_focusPhysicsTick) { clearInterval(_focusPhysicsTick); _focusPhysicsTick = null; }
            _focusTargetDir = 0;
        }


        // Кнопки: нажал — задал направление, отпустил — сбросил
        function startFocusMove(direction) {
            if (!_focusActive) return;
            _focusTargetDir = direction;
        }


        function stopFocusMove() {
            _focusTargetDir = 0;
        }


        // Спавн объекта (вагонетка или гриб)
        function spawnFocusObject() {
            if (!_focusActive) return;
            const area = document.getElementById('focusArea');
            if (!area) return;
            // Том 8 fix: ограничиваем количество объектов на экране
            if (_focusObjects.length >= 8) {
                // Уже 8 объектов — ждём следующего тика
                _focusSpawnTimeout = setTimeout(spawnFocusObject, 400);
                return;
            }
            // Шанс гриба — 25%
            const isMushroom = Math.random() < 0.25;
            const el = document.createElement('div');
            el.className = isMushroom ? 'focus-mushroom' : 'focus-cart';
            el.textContent = isMushroom ? '🍄' : '🛒';
            // Позиция по X
            const x = Math.random() * 92;
            el.style.left = x + '%';
            el.style.top = '-50px';
            area.appendChild(el);
            _focusObjects.push({
                el: el,
                x: x,
                y: -50,
                speed: 4 + Math.random() * 2,
                type: isMushroom ? 'mushroom' : 'cart'
            });
            // Том 8 fix: задержка спавна — минимум 700мс, максимум 2000мс
            _focusSpawnDelay = Math.max(700, 1200 - _focusScore / 30);
            _focusSpawnTimeout = setTimeout(spawnFocusObject, _focusSpawnDelay);
        }


        // Старт игры
        function startFocus() {
            if (_focusActive) return;
            if (_focusCooldown > Date.now()) return;
            _focusActive = true;
            _focusTimer = 30;
            _focusScore = 0;
            _focusPlayerX = 50;
            _focusObjects = [];
            // Том 8: сбрасываем движение
            _focusTargetDir = 0;
            document.querySelectorAll('.focus-cart, .focus-mushroom').forEach(el => el.remove());
            document.getElementById('focusScore').textContent = '0';
            document.getElementById('focusTimer').textContent = '30';
            document.getElementById('focusPlayer').style.left = _focusPlayerX + '%';
            const btn = document.getElementById('startFocusBtn');
            btn.textContent = 'ИДЁТ...';
            btn.classList.add('disabled');
            // Том 8: запускаем физику
            startFocusPhysics();
            // Спавн
            _focusSpawnDelay = 900;
            spawnFocusObject();
            // Тик движения (каждые 30 мс)
            _focusMoveInterval = setInterval(() => {
                if (!_focusActive) return;
                const area = document.getElementById('focusArea');
                const areaHeight = area.clientHeight;
                const playerX = _focusPlayerX;
                for (let i = _focusObjects.length - 1; i >= 0; i--) {
                    let obj = _focusObjects[i];
                    obj.y += obj.speed;
                    obj.el.style.top = obj.y + 'px';
                    // Проверка столкновения с игроком (когда объект на высоте игрока)
                    let playerBottom = areaHeight - 70;
                    if (obj.y >= playerBottom && obj.y <= playerBottom + 60) {
                        // По X: игрок занимает 60px из 100%, объект — 40px
                        let px = (playerX / 100) * area.clientWidth;
                        let ox = (obj.x / 100) * area.clientWidth;
                        if (Math.abs(px - ox) < 50) {
                            // Столкновение
                            if (obj.type === 'cart') {
                                // Конец игры — тряска
                                let area = document.getElementById('focusArea');
                                area.classList.add('focus-shake');
                                setTimeout(() => area.classList.remove('focus-shake'), 400);
                                
                                obj.el.remove();
                                _focusObjects.splice(i, 1);
                                endFocus('crash');
                                return;
                            } else if (obj.type === 'mushroom') {
                                // Бонус — искры
                                let area = document.getElementById('focusArea');
                                let spark = document.createElement('div');
                                spark.className = 'focus-spark';
                                spark.textContent = '✨';
                                spark.style.left = obj.el.style.left;
                                spark.style.top = obj.el.style.top;
                                area.appendChild(spark);
                                setTimeout(() => spark.remove(), 600);
                                
                                _focusScore += 100;
                                document.getElementById('focusScore').textContent = _focusScore;
                                obj.el.remove();
                                _focusObjects.splice(i, 1);
                            }
                        }
                    }
                    // Если объект упал за пределы поля — +50 очков (для вагонетки)
                    if (obj.y > areaHeight + 60) {
                        if (obj.type === 'cart') {
                            _focusScore += 50;
                            document.getElementById('focusScore').textContent = _focusScore;
                        }
                        obj.el.remove();
                        _focusObjects.splice(i, 1);
                    }
                }
            }, 30);
            // Тик таймера (раз в секунду)
            _focusInterval = setInterval(() => {
                if (!_focusActive) return;
                _focusTimer--;
                document.getElementById('focusTimer').textContent = _focusTimer;
                if (_focusTimer <= 0) {
                    endFocus('time');
                }
            }, 1000);
            // Том 8: свайпы на поле
            setupFocusSwipe();
        }


        // === ТОМ 8: СВАЙПЫ ===
        function setupFocusSwipe() {
            let area = document.getElementById('focusArea');
            if (!area) return;
            // Убираем старые обработчики (защита от дублей)
            if (area._swipeBound) return;
            area._swipeBound = true;

            let startX = 0;
            let startTime = 0;
            let moved = false;

            area.addEventListener('touchstart', (e) => {
                if (!_focusActive) return;
                if (e.touches.length !== 1) return;
                startX = e.touches[0].clientX;
                startTime = Date.now();
                moved = false;
            }, { passive: true });

            area.addEventListener('touchmove', (e) => {
                if (!_focusActive) return;
                if (e.touches.length !== 1) return;
                let dx = e.touches[0].clientX - startX;
                // Порог срабатывания — 10px
                if (Math.abs(dx) > 10) {
                    moved = true;
                    // Чем дальше свайп, тем больше направление
                    if (dx > 0) _focusTargetDir = 1;
                    else _focusTargetDir = -1;
                    e.preventDefault();
                }
            }, { passive: false });

            area.addEventListener('touchend', (e) => {
                if (!_focusActive) return;
                // После отпускания — сброс направления (инерция сама доедет)
                _focusTargetDir = 0;
            });

            // Свайп мышью (для ПК / планшета)
            area.addEventListener('mousedown', (e) => {
                if (!_focusActive) return;
                startX = e.clientX;
                startTime = Date.now();
                moved = false;
                area._mouseDown = true;
            });
            window.addEventListener('mousemove', (e) => {
                if (!_focusActive || !area._mouseDown) return;
                let dx = e.clientX - startX;
                if (Math.abs(dx) > 10) {
                    moved = true;
                    _focusTargetDir = dx > 0 ? 1 : -1;
                }
            });
            window.addEventListener('mouseup', () => {
                if (!area._mouseDown) return;
                area._mouseDown = false;
                _focusTargetDir = 0;
            });
        }


        // Конец игры
        function endFocus(reason) {
            if (!_focusActive) return;
            _focusActive = false;
            // Чистим таймеры
            if (_focusInterval) { clearInterval(_focusInterval); _focusInterval = null; }
            if (_focusMoveInterval) { clearInterval(_focusMoveInterval); _focusMoveInterval = null; }
            if (_focusSpawnTimeout) { clearTimeout(_focusSpawnTimeout); _focusSpawnTimeout = null; }
            // Том 8: остановить физику
            stopFocusPhysics();
            stopFocusMove();
            // Убираем объекты
            document.querySelectorAll('.focus-cart, .focus-mushroom').forEach(el => el.remove());
            _focusObjects = [];
            // Начисляем очки
            _focusTotal += _focusScore;
            _focusGames++;
            if (_focusScore > _focusBest) _focusBest = _focusScore;
            document.getElementById('focusBest').textContent = _focusBest;
            document.getElementById('focusTotal').textContent = _focusTotal;
            document.getElementById('focusTotalDisplay').textContent = _focusTotal;
            // Кулдаун 60 секунд
            _focusCooldown = Date.now() + 60000;
            // Кнопка старта
            const btn = document.getElementById('startFocusBtn');
            btn.textContent = 'ПЕРЕЗАРЯДКА (60с)';
            btn.classList.add('disabled');
            let cdInt = setInterval(() => {
                if (_focusCooldown <= Date.now()) {
                    clearInterval(cdInt);
                    btn.textContent = 'НАЧАТЬ';
                    btn.classList.remove('disabled');
                } else {
                    let l = Math.ceil((_focusCooldown - Date.now()) / 1000);
                    btn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                }
            }, 500);
            // Модалка результата
            let title = reason === 'crash' ? '💥 ВАГОНЕТКА ПОПАЛА!' : '⏰ ВРЕМЯ ВЫШЛО!';
            showAlert(title, `Очки за игру: ${_focusScore}\nВсего очков: ${_focusTotal}\nРекорд: ${_focusBest}`);
            playSound(reason === 'crash' ? 'error' : 'quest');
            // Обновляем награды
            renderFocusRewards();
            updateUI();
            saveGame();
        }


        // Отрисовка наград
        function renderFocusRewards() {
            const container = document.getElementById('focusRewardsContainer');
            if (!container) return;
            container.innerHTML = '';
            FOCUS_REWARDS.forEach(r => {
                const div = document.createElement('div');
                div.className = 'focus-reward-item';
                const canBuy = _focusTotal >= r.cost;
                div.innerHTML = `
                    <span class="reward-name">${r.name}</span>
                    <span class="reward-cost">${r.cost} очк.</span>
                    <button class="reward-btn ${canBuy ? '' : 'disabled'}" data-reward-id="${r.id}">ВЗЯТЬ</button>
                `;
                container.appendChild(div);
            });
            container.querySelectorAll('.reward-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const r = FOCUS_REWARDS.find(x => x.id === btn.dataset.rewardId);
                    if (!r) return;
                    if (_focusTotal < r.cost) return;
                    _focusTotal -= r.cost;
                    r.action();
                    document.getElementById('focusTotalDisplay').textContent = _focusTotal;
                    document.getElementById('focusTotal').textContent = _focusTotal;
                    playSound('buy');
                    renderFocusRewards();
                    updateUI();
                    saveGame();
                });
            });
        }
