/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 11: КАЗИНО
        // ============================================

        const CASINO_MIN_BET = 50;

        let _rouletteCurrentRotation = 0;


        function casinoGetWinChance() {
            let chance = 0.30 + _casinoLossStreak * 0.05 + (skills.casinoLuck.level * 0.02);
            return Math.min(chance, 0.80);
        }


        function casinoGetBalance() {
            return _casinoCurrency === 'cha' ? Math.floor(_s) : Math.floor(_ms);
        }

        function casinoSpend(amount) {
            if (_casinoCurrency === 'cha') _s -= amount;
            else _ms -= amount;
        }

        function casinoEarn(amount) {
            if (_casinoCurrency === 'cha') _s += amount;
            else _ms += amount;
        }

        function casinoUpdateBalance() {
            let el = document.getElementById('casinoBalance');
            if (!el) return;
            let cur = _casinoCurrency === 'cha' ? '💰 Чача' : '🍄 Грибочки';
            el.textContent = `${cur}: ${casinoGetBalance().toLocaleString()}`;
        }

        function casinoFormat(amount) {
            return `${amount.toLocaleString()} ${_casinoCurrency === 'cha' ? '💰' : '🍄'}`;
        }


        function casinoSetLocked(locked) {
            _casinoLocked = locked;
            let modal = document.getElementById('casinoModal');
            if (modal) modal.classList.toggle('casino-locked', locked);
            let btn = document.getElementById('casinoSpinBtn');
            if (btn) {
                if (locked) {
                    btn.classList.add('disabled');
                    btn.textContent = 'КРУТИМ...';
                } else {
                    btn.classList.remove('disabled');
                    btn.textContent = 'КРУТИТЬ';
                }
            }
        }


        function casinoSetGame(game) {
            _casinoGame = game;
            _casinoChoice = null;
            casinoSetLocked(false);
            document.querySelectorAll('.casino-tab').forEach(t => {
                t.classList.toggle('active', t.dataset.casino === game);
            });
            let display = document.getElementById('casinoDisplay');
            let choices = document.getElementById('casinoChoices');
            let result = document.getElementById('casinoResult');
            result.style.color = '#ffff55';
            result.textContent = 'Выбери и крути!';
            display.innerHTML = '';

            if (game === 'coin') {
                display.innerHTML = `<div class="coin heads" id="coinVisual" style="animation: none; transform: rotateY(0deg);">🦅</div>`;
                choices.innerHTML = `<button class="casino-choice-btn gold" data-choice="heads">ОРЁЛ</button><button class="casino-choice-btn gold" data-choice="tails">РЕШКА</button>`;
            } else if (game === 'dice') {
                display.innerHTML = `<div class="dice" id="diceVisual" style="animation: none; transform: rotate(0deg); background:#fff; border-color:#fff;"></div>`;
                choices.innerHTML = '';
                for (let i = 1; i <= 6; i++) {
                    choices.innerHTML += `<button class="casino-choice-btn" data-choice="${i}">${i}</button>`;
                }
            } else if (game === 'roulette') {
                // СТРЕЛКА СВЕРХУ (СМОТРИТ ВНИЗ НА 180 ГРАДУСОВ)
                display.innerHTML = `
                    <div style="position:relative; width:200px; height:200px; margin:0 auto;">
                        <div id="rouletteArrow" style="position:absolute; top:-25px; left:50%; transform:translateX(-50%); font-size:2rem; color:#fff; text-shadow:0 0 5px #000; z-index:10;">▼</div>
                      <div id="rouletteWheel" style="width:100%; height:100%; border-radius:50%; border:5px solid #000; transition: none; background: conic-gradient(#ff0000 0deg 120deg, #808080 120deg 180deg, #000000 180deg 300deg, #00ff00 300deg 360deg); transform: rotate(${_rouletteCurrentRotation}deg);"></div>
                    </div>
                `;
                choices.innerHTML = `
                    <button class="casino-choice-btn red" data-choice="red">🔴 КРАСНОЕ ×2</button>
                    <button class="casino-choice-btn black" data-choice="black">⚫ ЧЁРНОЕ ×2</button>
                    <button class="casino-choice-btn green" data-choice="green">🟢 ЗЕРО ×14</button>
                `;
            } else if (game === 'slots') {
                let reelHTML = '';
                for (let i = 0; i < 3; i++) {
                    let strip = '';
                    // 50 случайных символов
                    for (let j = 0; j < 50; j++) {
                        strip += `<div class="reel-item" style="height:100px; display:flex; align-items:center; justify-content:center; font-size:3rem; flex-shrink:0;">${['🍒','🍋','🍇','⭐','💎','7️⃣'][Math.floor(Math.random() * 6)]}</div>`;
                    }
                    reelHTML += `
                        <div class="slot-reel" style="width:80px; height:100px; background:#fff; border:3px solid #000; border-radius:5px; overflow:hidden; position:relative;">
                            <div class="reel-strip" id="reel${i+1}" style="position:absolute; top:0; left:0; width:100%; display:flex; flex-direction:column; transition: none;">${strip}</div>
                        </div>
                    `;
                }
                display.innerHTML = `<div class="slot-machine" style="display:flex; gap:10px; background:#1a1c1e; padding:15px; border:4px solid #ffaa00; border-radius:10px;">${reelHTML}</div>`;
                choices.innerHTML = '';
                result.textContent = 'Совпадение ×10, три семёрки ×100!';
            }
            
            choices.querySelectorAll('.casino-choice-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    _casinoChoice = btn.dataset.choice;
                    choices.querySelectorAll('.casino-choice-btn').forEach(b => b.style.outline = 'none');
                    btn.style.outline = '3px solid #ffff55';
                });
            });
            casinoUpdateBalance();
        }


        async function casinoSpin() {
            if (_casinoLocked) return;
            let betInput = document.getElementById('casinoBet');
            let bet = parseInt(betInput.value) || 0;
            if (bet < CASINO_MIN_BET) { showAlert('⚠️ МИН. СТАВКА', `Минимальная ставка — ${CASINO_MIN_BET}.`); return; }
            if (bet > casinoGetBalance()) { showAlert('❌ НЕ ХВАТАЕТ', `У тебя только ${casinoFormat(casinoGetBalance())}.`); return; }
            if (_casinoGame !== 'slots' && !_casinoChoice) { showAlert('⚠️ ВЫБЕРИ', 'Сначала выбери вариант.'); return; }
            
            casinoSetLocked(true);
            let result = document.getElementById('casinoResult');
            result.style.color = '#ffff55';
            result.textContent = 'Крутим...';

            casinoSpend(bet);
            casinoUpdateBalance();
            _casinoSpins++;

            if (_casinoGame === 'coin') {
                let coin = document.getElementById('coinVisual');
                coin.style.animation = 'coinFlip 0.6s linear infinite';
                setTimeout(() => casinoResolve(bet), 2000);
            } 
            else if (_casinoGame === 'dice') {
                let dice = document.getElementById('diceVisual');
                dice.style.animation = 'diceRoll 0.3s ease-in-out infinite';
                let interval = setInterval(() => {
                    renderDiceVisual(dice, Math.floor(Math.random() * 6) + 1);
                }, 100);
                setTimeout(() => { clearInterval(interval); casinoResolve(bet); }, 2000);
            } 
            else if (_casinoGame === 'roulette') {
                // 1. Определяем, на что ставил игрок (red, black, green)
                // Но у нас появилось "серое" (пустое) поле. 
                // Алгоритм: если выигрыш — ставим на цвет игрока. Если проигрыш — ставим на серое или другой цвет.
                let playerWins = Math.random() < casinoGetWinChance();
                let outcome = '';

                if (playerWins) {
                    outcome = _casinoChoice; // Выигрыш — показываем цвет игрока
                } else {
                    // Проигрыш — выбираем случайно из того, на что НЕ ставил игрок
                    let pool = ['red', 'black', 'green', 'grey'].filter(c => c !== _casinoChoice);
                    outcome = pool[Math.floor(Math.random() * pool.length)];
                }
                
                // 2. Выбираем случайный угол внутри нужного сектора
                let randomAngle = 0;
                if (outcome === 'red') randomAngle = Math.random() * 120;           // 0 - 120
                if (outcome === 'grey') randomAngle = 120 + Math.random() * 60;     // 120 - 180
                if (outcome === 'black') randomAngle = 180 + Math.random() * 120;   // 180 - 300
                if (outcome === 'green') randomAngle = 300 + Math.random() * 60;    // 300 - 360

                // 3. Стрелка сверху (0 градусов). 
                // Чтобы нужный угол оказался под стрелкой, поворачиваем на 360 - randomAngle
                let targetAngle = 360 - randomAngle;

                // 4. Крутим на 5 полных оборотов + доворот
                let currentNormalized = _rouletteCurrentRotation % 360;
                if (currentNormalized < 0) currentNormalized += 360;
                
                let diff = targetAngle - currentNormalized;
                if (diff < 0) diff += 360;

                _rouletteCurrentRotation += 1800 + diff;

                let wheel = document.getElementById('rouletteWheel');
                wheel.style.transition = 'transform 5s cubic-bezier(0.1, 0.8, 0.2, 1)';
                wheel.style.transform = `rotate(${_rouletteCurrentRotation}deg)`;
                
                setTimeout(() => casinoResolve(bet), 5000);
            } 
            else if (_casinoGame === 'slots') {
                // Останавливаем барабаны по очереди (2, 4, 6 секунд)
                let reels = [document.getElementById('reel1'), document.getElementById('reel2'), document.getElementById('reel3')];
                
                reels.forEach((el, index) => {
                    el.style.transition = 'none';
                    el.style.transform = 'translateY(0)';
                    
                    setTimeout(() => {
                        let duration = (index + 1) * 2000; // 2с, 4с, 6с
                        el.style.transition = `transform ${duration}ms cubic-bezier(0.1, 0.8, 0.2, 1)`;
                        el.style.transform = `translateY(-${(index + 1) * 1000}px)`; 
                    }, 50);
                });

                // Результат показываем через 6.5 секунд
                setTimeout(() => casinoResolve(bet), 6500);
            }
        }


        function renderDiceVisual(diceEl, value) {
            let dots = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
            let html = '';
            for (let i = 0; i < 9; i++) {
                if (dots[value].includes(i)) html += `<div class="dice-dot"></div>`;
                else html += `<div class="dice-dot hidden"></div>`;
            }
            diceEl.innerHTML = html;
            diceEl.style.background = '#fff';
            diceEl.style.borderColor = '#000';
        }


        function casinoResolve(bet) {
            let result = document.getElementById('casinoResult');
            let win = 0;
            let winText = '';

            if (_casinoGame === 'coin') {
                let playerWins = Math.random() < casinoGetWinChance();
                let outcome = playerWins ? _casinoChoice : (_casinoChoice === 'heads' ? 'tails' : 'heads');
                let got = outcome === 'heads' ? 'ОРЁЛ' : 'РЕШКА';
                let coin = document.getElementById('coinVisual');
                coin.style.animation = 'none';
                coin.style.transition = 'transform 1s ease-out';
                coin.style.transform = `rotateY(${outcome === 'heads' ? 0 : 180}deg)`;
                coin.textContent = outcome === 'heads' ? '🦅' : '🪙';
                if (playerWins) { win = bet * 2; winText = `✅ ${got}! Выигрыш: +${casinoFormat(win)}`; result.style.color = '#55ff55'; }
                else { winText = `❌ ${got}. Потеряно: ${casinoFormat(bet)}`; result.style.color = '#ff5555'; }
            } 
            else if (_casinoGame === 'dice') {
                let playerWins = Math.random() < casinoGetWinChance();
                let roll = playerWins ? parseInt(_casinoChoice) : Math.floor(Math.random() * 6) + 1;
                if (!playerWins && roll === parseInt(_casinoChoice)) roll = (roll % 6) + 1;
                let dice = document.getElementById('diceVisual');
                dice.style.animation = 'none';
                dice.style.transition = 'transform 0.5s';
                dice.style.transform = 'rotate(0deg)';
                renderDiceVisual(dice, roll);
                if (playerWins) { win = bet * 5; winText = `✅ Выпало ${roll}! Выигрыш: +${casinoFormat(win)}`; result.style.color = '#55ff55'; }
                else { winText = `❌ Выпало ${roll}. Потеряно: ${casinoFormat(bet)}`; result.style.color = '#ff5555'; }
            } 
            else if (_casinoGame === 'roulette') {
                // СЧИТЫВАЕМ УГОЛ ПОД СТРЕЛКОЙ (стрелка сверху, 0 градусов)
                let normalized = _rouletteCurrentRotation % 360;
                if (normalized < 0) normalized += 360;
                
                let angleUnderArrow = (360 - normalized) % 360;

                // Определяем цвет по новым секторам
                let outcome = 'red';
                if (angleUnderArrow >= 0 && angleUnderArrow < 120) outcome = 'red';
                else if (angleUnderArrow >= 120 && angleUnderArrow < 180) outcome = 'grey';
                else if (angleUnderArrow >= 180 && angleUnderArrow < 300) outcome = 'black';
                else outcome = 'green';

                let got = outcome === 'red' ? 'КРАСНОЕ' : outcome === 'black' ? 'ЧЁРНОЕ' : outcome === 'green' ? 'ЗЕРО' : 'СЕРОЕ (ПУСТО)';
                let playerWins = (outcome === _casinoChoice);

                if (playerWins) { 
                    win = outcome === 'green' ? bet * 14 : bet * 2; 
                    winText = `✅ ${got}! Выигрыш: +${casinoFormat(win)}`; 
                    result.style.color = '#55ff55'; 
                }
                else { 
                    winText = `❌ ${got}. Потеряно: ${casinoFormat(bet)}`; 
                    result.style.color = '#ff5555'; 
                }
            } 
            else if (_casinoGame === 'slots') {
                // ТУТ НИЧЕГО НЕ МЕНЯЕМ, СЛОТЫ ТЕБЯ УСТРАИВАЮТ
                let r = [];
                for (let i = 1; i <= 3; i++) {
                    let el = document.getElementById('reel' + i);
                    let symbol = el.children[10] ? el.children[10].textContent : '🍒';
                    r.push(symbol);
                }

                if (r[0] === r[1] && r[1] === r[2]) {
                    win = r[0] === '7️⃣' ? bet * 100 : bet * 10;
                    winText = `🎉 ТРИ В РЯД! Выигрыш: +${casinoFormat(win)}`; result.style.color = '#55ff55';
                } else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) {
                    win = bet * 3;
                    winText = `✨ Два совпали! Выигрыш: +${casinoFormat(win)}`; result.style.color = '#55ff55';
                } else {
                    winText = `❌ Не повезло. Потеряно: ${casinoFormat(bet)}`; result.style.color = '#ff5555';
                }
            }

            if (win > 0) { casinoEarn(win); _casinoWins++; _casinoWinStreak++; _casinoLossStreak = 0; playSound('buy'); } 
            else { _casinoLosses++; _casinoLossStreak++; _casinoWinStreak = 0; playSound('error'); }

            result.textContent = winText;
            casinoUpdateBalance();
            updateUI();
            saveGame();
            casinoSetLocked(false);
        }
