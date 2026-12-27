/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        function renderEvolution() {
            let container = document.getElementById('evolutionContainer');
            if (!container) return;
            container.innerHTML = '';
            let cur = document.getElementById('evoCurrentDisplay');
            if (cur) cur.textContent = _evo === 0 ? 'Нет' : EVOLUTIONS[_evo - 1].name;
            EVOLUTIONS.forEach((evo, i) => {
                let isDone = _evo > i;
                let isNext = _evo === i;
                let can = canEvolve(evo);
                let card = document.createElement('div');
                card.className = `evo-card ${isDone ? 'done' : ''} ${!isNext && !isDone ? 'locked' : ''}`;
                let reqText = [];
                if (evo.reqP > 0) reqText.push(`${evo.reqP} перерождений`);
                if (evo.reqS > 0) reqText.push(`${evo.reqS.toLocaleString()} чачи`);
                if (evo.reqMs > 0) reqText.push(`${evo.reqMs.toLocaleString()} грибов`);
                if (evo.reqDia > 0) reqText.push(`${evo.reqDia.toLocaleString()} бриллиантов`);
                card.innerHTML = `
                    <div class="evo-icon">${evo.icon}</div>
                    <div class="evo-info">
                        <div class="evo-name">${evo.name}</div>
                        <div class="evo-req">Требуется: ${reqText.join(', ')}</div>
                        <div class="evo-reward">Награда: +${Math.round(evo.bonus * 100)}% к клику и авто</div>
                    </div>
                    <button class="evo-btn-buy ${isDone ? 'done' : (isNext && can ? '' : 'disabled')}">
                        ${isDone ? '✔ ПОЛУЧЕНО' : (isNext ? (can ? 'ЭВОЛЮЦИЯ' : 'НЕ ХВАТАЕТ') : '🔒')}
                    </button>
                `;
                let btn = card.querySelector('.evo-btn-buy');
                if (!isDone && isNext && can) {
                    btn.addEventListener('click', () => doEvolution(evo));
                }
                container.appendChild(card);
            });
        }


        function doEvolution(evo) {
            showConfirm('🧬 ЭВОЛЮЦИЯ', `Ты уверен?\n\nЭволюция «${evo.name}» сбросит:\n— Перерождения\n— Чачу\n— Клик\n— Авто\n— Уровень\n— XP\n— Артефакты\n\nНаграда: +${Math.round(evo.bonus * 100)}% к клику и авто.`, () => {
                _evo = evo.id;
                _p = 0;  // сброс перерождений
                _s = 0; _cp = 1; _ac = 0; _l = 1; _xp = 0; _clr = 0;
                _ucc = 10; _uac = 50;
                _acm = 1; _aam = 1;
                _hac = false; _haa = false; _hac2 = false; _haa2 = false; _haa3 = false;
                playSound('prestige');
                updateUI();
                saveGame();
                renderEvolution();
                showAlert('🧬 ЭВОЛЮЦИЯ!', `Ты стал «${evo.name}»!\nБонус: +${Math.round(evo.bonus * 100)}% к клику и авто.`);
            });
        }
