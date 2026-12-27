/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 3: ВТОРОЕ ИЗМЕРЕНИЕ
        // ============================================

        function dim2GetBaseCost() {
            return { cha: 1000000, ms: 1000 };
        }

        function dim2GetCost() {
            let n = _dim2Count + 1;
            let base = dim2GetBaseCost();
            return { cha: base.cha * n, ms: base.ms * n };
        }

        function dim2GetUp1Cost() {
            return { cha: Math.round(500000 * Math.pow(1.3, _dim2Up1)), ms: Math.round(500 * Math.pow(1.3, _dim2Up1)) };
        }

        function dim2GetUp2Cost() {
            return { cha: Math.round(2000000 * Math.pow(1.3, _dim2Up2)), ms: Math.round(2000 * Math.pow(1.3, _dim2Up2)) };
        }

        function dim2GetUp3Cost() {
            return { cha: Math.round(1000000 * Math.pow(1.3, _dim2Up3)), ms: Math.round(1000 * Math.pow(1.3, _dim2Up3)) };
        }


        // Множитель заработка (×1.05 за уровень, максимум ×5)
        function dim2GetMult() {
            let m = 1 + _dim2Up2 * 0.05;
            return Math.min(m, 5);
        }

        function dim2IsUp2Maxed() {
            return _dim2Up2 >= 80; // 80 уровней × 0.05 = 4.0 + 1.0 = 5.0
        }


        // Бриллианты/сек
        function dim2GetPerSec() {
            if (_dim2Count === 0) return 0;
            let base = _dim2Count * (1 + _dim2Up3 * 1);
            let speedBonus = 1 + _dim2Up1 * 0.05;
            let mult = dim2GetMult();
            // Том 6: бонус dim2Master — +10% за уровень
            let skillBonus = 1 + (skills.dim2Master.level * 0.10);
            return base * speedBonus * mult * skillBonus;
        }


        // Покупка маленького гриба
        function dim2BuyMushroom() {
            if (_dim2Count >= 6) return;
            let cost = dim2GetCost();
            if (_s < cost.cha || _ms < cost.ms) return;
            _s -= cost.cha;
            _ms -= cost.ms;
            _dim2Count++;
            playSound('buy');
            updateUI();
            saveGame();
            renderDim2();
        }


        // Покупка улучшений
        function dim2BuyUp1() {
            let c = dim2GetUp1Cost();
            if (_s < c.cha || _ms < c.ms) return;
            _s -= c.cha; _ms -= c.ms;
            _dim2Up1++;
            startDim2Punch(); // пересчитать скорость ударов
            playSound('buy'); updateUI(); saveGame(); renderDim2();
        }

        function dim2BuyUp2() {
            if (dim2IsUp2Maxed()) return;
            let c = dim2GetUp2Cost();
            if (_s < c.cha || _ms < c.ms) return;
            _s -= c.cha; _ms -= c.ms;
            _dim2Up2++;
            playSound('buy'); updateUI(); saveGame(); renderDim2();
        }

        function dim2BuyUp3() {
            let c = dim2GetUp3Cost();
            if (_s < c.cha || _ms < c.ms) return;
            _s -= c.cha; _ms -= c.ms;
            _dim2Up3++;
            playSound('buy'); updateUI(); saveGame(); renderDim2();
        }


        // Тик добычи (раз в секунду)
        function startDim2Income() {
            if (_dim2Interval) clearInterval(_dim2Interval);
            _dim2Interval = setInterval(() => {
                if (_dim2Count === 0) return;
                let perSec = dim2GetPerSec();
                _dia += perSec;
                _dim2Diamonds += perSec;
                updateUI();
            }, 1000);
        }


        // Тик ударов (анимация)
        function startDim2Punch() {
            if (_dim2PunchInterval) clearInterval(_dim2PunchInterval);
            _dim2PunchIndex = 0;
            _dim2PunchInterval = setInterval(() => {
                if (_dim2Count === 0) return;
                let totalSlots = _dim2Count;
                if (totalSlots === 0) return;
                _dim2PunchIndex = (_dim2PunchIndex % totalSlots) + 1;
                let slot = document.querySelector(`.dim2-slot[data-slot="${_dim2PunchIndex}"]`);
                let big = document.getElementById('dim2BigMushroom');
                if (slot) {
                    slot.classList.add('punch');
                    setTimeout(() => slot.classList.remove('punch'), 80);
                }
                if (big) {
                    big.classList.add('pulse');
                    setTimeout(() => big.classList.remove('pulse'), 80);
                }
                // Частицы
                if (settings.particles) dim2SpawnParticles();
            }, Math.max(150, 600 - _dim2Up1 * 50));
        }


        // Частицы от большого гриба
        function dim2SpawnParticles() {
            let area = document.getElementById('dim2Area');
            if (!area) return;
            let rect = area.getBoundingClientRect();
            let cx = rect.width / 2;
            let cy = rect.height / 2;
            for (let i = 0; i < 4; i++) {
                let p = document.createElement('div');
                p.className = 'mc-particle';
                p.style.left = cx + 'px';
                p.style.top = cy + 'px';
                p.style.position = 'absolute';
                area.appendChild(p);
                let angle = Math.random() * Math.PI * 2;
                let speed = Math.random() * 3 + 1;
                let vx = Math.cos(angle) * speed;
                let vy = Math.sin(angle) * speed + 1;
                let px = cx, py = cy;
                let frame = 0;
                let int = setInterval(() => {
                    frame++;
                    vy += 0.1;
                    px += vx; py += vy;
                    p.style.left = px + 'px';
                    p.style.top = py + 'px';
                    p.style.opacity = (1 - frame / 30).toString();
                    if (frame > 30) { clearInterval(int); p.remove(); }
                }, 70);
            }
        }
