/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

        // === АВТОКЛИКЕР ===
        function startAutoClick() {
            // Сначала чистим старый интервал (защита от дублей)
            if (_autoClickInterval) { clearInterval(_autoClickInterval); _autoClickInterval = null; }
            _autoClickInterval = setInterval(() => {
                if (!settings.autoClick) { clearInterval(_autoClickInterval); _autoClickInterval = null; return; }
                // Всегда считаем актуальную силу клика (учитывает все улучшения и буст)
                let power = getClickPower();
                _s += power;
                _tc++;
                // Том 6: опыт за автоклик 0.5 × сила кирки
                addXp(0.5 * _cp);
                updateUI();
            }, 200);
        }

        function stopAutoClick() {
            if (_autoClickInterval) { clearInterval(_autoClickInterval); _autoClickInterval = null; }
        }


        // Том 6: обновление вида тумблера
        function updateAutoclickUI() {
            if (!autoclickToggleBox) return;
            // ПУНКТ 13: автоклик открывается с 7 перерождений
            let locked = (!autoClickUnlocked && _p < 7 && !isDeveloper);
            autoclickToggleBox.classList.toggle('locked', locked);
            autoclickToggleBox.classList.toggle('active', settings.autoClick && !locked);
        }


        // Том 20: обновление вида тумблера автопокупки буста
        function updateAutoBuyBoostUI() {
            if (!autoBuyBoostToggleBox) return;
            autoBuyBoostToggleBox.classList.toggle('active', settings.autoBuyBoost);
        }
