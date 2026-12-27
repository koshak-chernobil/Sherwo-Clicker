/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Отрисовка
        function renderDim2() {
            let area = document.getElementById('dim2Area');
            if (!area) return;

            // Фон из настроек
            let fs = document.getElementById('dim2Fullscreen');
            let bgUrl = safeImageUrl(normalizeAssetPath(settings.background));
            if (fs && bgUrl) {
                fs.style.backgroundImage = `url('${bgUrl}')`;
            }

            // Слоты
            document.querySelectorAll('.dim2-slot').forEach(slot => {
                let idx = parseInt(slot.dataset.slot);
                if (idx <= _dim2Count) {
                    slot.classList.remove('empty');
                } else {
                    slot.classList.add('empty');
                }
            });

            // Инфо
            document.getElementById('dim2Diamonds').textContent = _dia.toLocaleString();
            document.getElementById('dim2PerSec').textContent = dim2GetPerSec().toFixed(2);
            document.getElementById('dim2Count').textContent = _dim2Count;

            // Кнопка покупки
            let buyBtn = document.getElementById('dim2BuyBtn');
            if (_dim2Count >= 6) {
                buyBtn.textContent = '★ ВСЕ ГРИБЫ КУПЛЕНЫ ★';
                buyBtn.classList.add('disabled');
            } else {
                let cost = dim2GetCost();
                buyBtn.textContent = `КУПИТЬ ГРИБ (${cost.cha.toLocaleString()} 💰 + ${cost.ms.toLocaleString()} 🍄)`;
                let canBuy = _s >= cost.cha && _ms >= cost.ms;
                buyBtn.classList.toggle('disabled', !canBuy);
            }

            // Улучшение 1
            document.getElementById('dim2Up1Level').textContent = _dim2Up1;
            document.getElementById('dim2Up1Bonus').textContent = _dim2Up1 * 5;
            let c1 = dim2GetUp1Cost();
            let btn1 = document.getElementById('dim2Up1Btn');
            btn1.textContent = `КУПИТЬ (${c1.cha.toLocaleString()} 💰 + ${c1.ms.toLocaleString()} 🍄)`;
            btn1.classList.toggle('disabled', !(_s >= c1.cha && _ms >= c1.ms));

            // Улучшение 2
            document.getElementById('dim2Up2Level').textContent = _dim2Up2;
            document.getElementById('dim2Up2Mult').textContent = dim2GetMult().toFixed(2);
            let btn2 = document.getElementById('dim2Up2Btn');
            if (dim2IsUp2Maxed()) {
                btn2.textContent = '★ МАКС (×5.00) ★';
                btn2.classList.add('maxed');
                btn2.classList.remove('disabled');
            } else {
                let c2 = dim2GetUp2Cost();
                btn2.textContent = `КУПИТЬ (${c2.cha.toLocaleString()} 💰 + ${c2.ms.toLocaleString()} 🍄)`;
                btn2.classList.remove('maxed');
                btn2.classList.toggle('disabled', !(_s >= c2.cha && _ms >= c2.ms));
            }

            // Улучшение 3
            document.getElementById('dim2Up3Level').textContent = _dim2Up3;
            let c3 = dim2GetUp3Cost();
            let btn3 = document.getElementById('dim2Up3Btn');
            btn3.textContent = `КУПИТЬ (${c3.cha.toLocaleString()} 💰 + ${c3.ms.toLocaleString()} 🍄)`;
            btn3.classList.toggle('disabled', !(_s >= c3.cha && _ms >= c3.ms));
        }
