/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

		
        // ============================================
        // ТОМ 3: ОСКОЛКИ БЕЗДНЫ
        // ============================================
        let _abyssScore = 0;

        let _abyssTimer = 15;

        let _abyssActive = false;

        let _abyssCooldown = 0;

        let _abyssInterval = null;

        let _abyssSpawnTimeout = null;

        let _abyssObjects = [];


        // Проверка разблокировки (4-я эволюция)
        function updateAbyssBtn() {
            let isUnlocked = _evo >= 4;
            
            let hubBtn = document.getElementById('hubAbyssBtn');
            let pcBtn = document.getElementById('openAbyssBtn');
            
            if (hubBtn) {
                if (isUnlocked) {
                    hubBtn.classList.remove('locked');
                    hubBtn.innerHTML = '<span class="hub-icon">🌌</span> ОСКОЛКИ БЕЗДНЫ';
                } else {
                    hubBtn.classList.add('locked');
                    hubBtn.innerHTML = '<span class="hub-icon">🌌</span> ОСКОЛКИ БЕЗДНЫ 🔒';
                }
            }
            if (pcBtn) {
                if (isUnlocked) {
                    pcBtn.classList.remove('locked');
                    pcBtn.textContent = '🌌 ОСКОЛКИ БЕЗДНЫ';
                } else {
                    pcBtn.classList.add('locked');
                    pcBtn.textContent = '🌌 ОСКОЛКИ БЕЗДНЫ 🔒';
                }
            }
        }


        // Инициализация окна
        function initAbyss() {
            _abyssActive = false;
            _abyssTimer = 15;
            _abyssScore = 0;
            document.getElementById('abyssScore').textContent = '0';
            document.getElementById('abyssTimer').textContent = '15';
            document.getElementById('abyssArea').innerHTML = '';
            
            let btn = document.getElementById('startAbyssBtn');
            
            if (_abyssCooldown > Date.now()) {
                let left = Math.ceil((_abyssCooldown - Date.now()) / 1000);
                btn.textContent = `ПЕРЕЗАРЯДКА (${left}с)`;
                btn.classList.add('disabled');
                let cdInt = setInterval(() => {
                    if (_abyssCooldown <= Date.now()) {
                        clearInterval(cdInt);
                        btn.textContent = 'НАЧАТЬ';
                        btn.classList.remove('disabled');
                    } else {
                        let l = Math.ceil((_abyssCooldown - Date.now()) / 1000);
                        btn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                    }
                }, 500);
            } else {
                btn.textContent = 'НАЧАТЬ';
                btn.classList.remove('disabled');
            }
        }


        // Спавн объектов
        function spawnAbyssObject() {
            if (!_abyssActive) return;
            let area = document.getElementById('abyssArea');
            
            // Ограничиваем количество объектов
            if (_abyssObjects.length > 10) {
                _abyssSpawnTimeout = setTimeout(spawnAbyssObject, 200);
                return;
            }

            let isMine = Math.random() < 0.4; // 40% шанс мины
            let el = document.createElement('div');
            el.style.position = 'absolute';
            el.style.fontSize = isMine ? '2.2rem' : '2rem';
            el.style.userSelect = 'none';
            el.style.cursor = 'pointer';
            el.style.zIndex = '10';
            el.textContent = isMine ? '💣' : '💎';
            
            let x = Math.random() * 90;
            el.style.left = x + '%';
            el.style.top = '-50px';
            
            area.appendChild(el);

            let obj = {
                el: el,
                x: x,
                y: -50,
                speed: 3 + Math.random() * 3,
                isMine: isMine
            };
            _abyssObjects.push(obj);

            // Обработчик клика
            el.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                if (!_abyssActive) return;
                
                let rect = el.getBoundingClientRect();
                let pop = document.createElement('div');
                pop.className = 'abyss-boom';
                pop.textContent = isMine ? '💥' : '💎';
                pop.style.left = (rect.left + rect.width/2 - 15) + 'px';
                pop.style.top = (rect.top + rect.height/2 - 15) + 'px';
                pop.style.position = 'fixed';
                document.body.appendChild(pop);
                setTimeout(() => pop.remove(), 400);
                
                if (isMine) {
                    _abyssScore = Math.max(0, _abyssScore - 20);
                    playSound('error');
                    area.style.transform = 'translate(5px, 5px)';
                    setTimeout(() => area.style.transform = 'none', 100);
                } else {
                    _abyssScore += 10;
                    playSound('mine');
                }
                document.getElementById('abyssScore').textContent = _abyssScore;
                
                obj.el.remove();
                _abyssObjects = _abyssObjects.filter(o => o !== obj);
            });

            _abyssSpawnTimeout = setTimeout(spawnAbyssObject, Math.max(200, 600 - _abyssScore / 10));
        }


        // Старт игры
        function startAbyss() {
            if (_abyssActive) return;
            if (_abyssCooldown > Date.now()) return;

            _abyssActive = true;
            _abyssTimer = 15;
            _abyssScore = 0;
            _abyssObjects = [];
            document.getElementById('abyssScore').textContent = '0';
            document.getElementById('abyssTimer').textContent = '15';
            document.getElementById('abyssArea').innerHTML = '';

            let btn = document.getElementById('startAbyssBtn');
            btn.textContent = 'ИДЁТ...';
            btn.classList.add('disabled');

            spawnAbyssObject();

            // Тик движения
            let moveTick = setInterval(() => {
                if (!_abyssActive) { clearInterval(moveTick); return; }
                let area = document.getElementById('abyssArea');
                let h = area.clientHeight;
                for (let i = _abyssObjects.length - 1; i >= 0; i--) {
                    let obj = _abyssObjects[i];
                    obj.y += obj.speed;
                    obj.el.style.top = obj.y + 'px';
                    if (obj.y > h + 50) {
                        obj.el.remove();
                        _abyssObjects.splice(i, 1);
                    }
                }
            }, 30);

            // Тик таймера
            _abyssInterval = setInterval(() => {
                if (!_abyssActive) return;
                _abyssTimer--;
                document.getElementById('abyssTimer').textContent = _abyssTimer;
                if (_abyssTimer <= 0) {
                    endAbyss();
                }
            }, 1000);
        }


        // Конец игры
        function endAbyss() {
            _abyssActive = false;
            if (_abyssInterval) { clearInterval(_abyssInterval); _abyssInterval = null; }
            if (_abyssSpawnTimeout) { clearTimeout(_abyssSpawnTimeout); _abyssSpawnTimeout = null; }
            document.getElementById('abyssArea').innerHTML = '';
            _abyssObjects = [];

            let diaGained = Math.floor(_abyssScore);
            _dia += diaGained;
            _abyssDiamonds += diaGained;
            _abyssRuns++;

            _abyssCooldown = Date.now() + 60000; // 60 сек
            let btn = document.getElementById('startAbyssBtn');
            btn.textContent = 'ПЕРЕЗАРЯДКА (60с)';
            btn.classList.add('disabled');

            let cdInt = setInterval(() => {
                if (_abyssCooldown <= Date.now()) {
                    clearInterval(cdInt);
                    btn.textContent = 'НАЧАТЬ';
                    btn.classList.remove('disabled');
                } else {
                    let l = Math.ceil((_abyssCooldown - Date.now()) / 1000);
                    btn.textContent = `ПЕРЕЗАРЯДКА (${l}с)`;
                }
            }, 500);

            showAlert('🌌 ИГРА ОКОНЧЕНА', `Вы набрали ${_abyssScore} очков.\nПолучено бриллиантов: ${diaGained} 💎`);
            playSound('quest');
            updateUI();
            saveGameNow();
        }

        
        // Если добавил ПК-кнопку:
        const pcAbyssBtn = document.getElementById('openAbyssBtn');
