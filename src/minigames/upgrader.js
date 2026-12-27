/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 3: АПГРЕЙДЕР (КОЛЬЦО И СТРЕЛКА)
        // ============================================
        let _upgraderSpinning = false;

        let _upgraderTotalRotation = 0;


        const UPGRADER_RATES = {
            'cha': 10,
            'mush': 100000,
            'dia': 10000000
        };


        function upgraderGetBalance(type) {
            if (type === 'cha') return Math.floor(_s);
            if (type === 'mush') return Math.floor(_ms);
            if (type === 'dia') return Math.floor(_dia);
            return 0;
        }


        function upgraderSpend(type, amount) {
            if (type === 'cha') _s -= amount;
            if (type === 'mush') _ms -= amount;
            if (type === 'dia') _dia -= amount;
        }


        function upgraderEarn(type, amount) {
            if (type === 'cha') _s += amount;
            if (type === 'mush') _ms += amount;
            if (type === 'dia') _dia += amount;
        }


        function upgraderDrawWheel(chancePercent) {
            const canvas = document.getElementById('upgraderCanvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;
            const outerRadius = 120;
            const innerRadius = 80;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Углы в радианах
            let winAngle = (chancePercent / 100) * Math.PI * 2;
            let loseAngle = Math.PI * 2 - winAngle;

            // В Canvas 0 радиан = 3 часа (вправо). Сдвигаем на -90 градусов (вверх)
            let startOffset = -Math.PI / 2;

            // Функция для рисования сектора по часовой стрелке
            function drawSector(start, end, color) {
                if (end - start <= 0) return;
                ctx.beginPath();
                // Внешняя дуга — по часовой (false)
                ctx.arc(cx, cy, outerRadius, start, end, false);
                // Внутренняя дуга — против часовой (true), чтобы замкнуть фигуру
                ctx.arc(cx, cy, innerRadius, end, start, true);
                ctx.closePath();
                ctx.fillStyle = color;
                ctx.fill();
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            // Желтый (выигрыш) — начинается с 0 (3 часа) и идет по часовой
            drawSector(startOffset, startOffset + winAngle, '#ffaa00');

            // Серый (проигрыш) — остаток
            drawSector(startOffset + winAngle, startOffset + Math.PI * 2, '#333');

            // Внутренний круг
            ctx.beginPath();
            ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#1a1c1e';
            ctx.fill();
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.stroke();
        }


        function upgraderUpdateWheel() {
            if (_upgraderSpinning) return;
            
            let giveType = document.getElementById('upgraderGiveType').value;
            let giveAmount = parseInt(document.getElementById('upgraderGiveAmount').value) || 0;
            let wantType = document.getElementById('upgraderWantType').value;
            let wantAmount = parseInt(document.getElementById('upgraderWantAmount').value) || 0;
            
            // Выводим ценность
            let giveValue = giveAmount * UPGRADER_RATES[giveType];
            let wantValue = wantAmount * UPGRADER_RATES[wantType];
            
            document.getElementById('upgraderGiveValue').textContent = `Ценность: ${giveValue.toLocaleString()}`;
            document.getElementById('upgraderWantValue').textContent = `Ценность: ${wantValue.toLocaleString()}`;

            if (giveAmount <= 0 || wantAmount <= 0) {
                upgraderDrawWheel(0);
                return;
            }

            // Шанс: если giveValue == wantValue, шанс будет 100% (полностью желтый)
            let chance = Math.min(100, Math.max(0, (giveValue / wantValue) * 100));
            upgraderDrawWheel(chance);
        }


        function openUpgraderModal() {
            closeAllModals();
            document.getElementById('upgraderModal').classList.add('active');
            _upgraderSpinning = false;
            document.getElementById('upgraderSpinBtn').textContent = 'КРУТИТЬ';
            document.getElementById('upgraderSpinBtn').classList.remove('disabled');
            document.getElementById('upgraderResult').textContent = '';
            
            // Полный сброс стрелки (мгновенно)
            let arrow = document.getElementById('upgraderArrow');
            arrow.style.transition = 'none';
            arrow.style.transform = 'rotate(0deg)';
            _upgraderTotalRotation = 0; // Обнуляем накопленный угол
            
            setTimeout(() => { arrow.style.transition = 'transform 3s cubic-bezier(0.2, 0.8, 0.2, 1)'; }, 50);

            upgraderUpdateWheel();
        }
