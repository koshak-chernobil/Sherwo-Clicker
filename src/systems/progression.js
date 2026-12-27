/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


		function addXp(amount) {
            _xp += amount;
            xpTotal += amount;
            let levelsGained = 0;
            while (_xp >= _nx) {
                _xp -= _nx; _l++;
                // Том 6: 10 000 XP × 1.15 за уровень
                _nx = Math.floor(10000 * Math.pow(1.15, _l - 1));
                levelsGained++;
            }
            if (levelsGained > 0) {
                playSound('levelup');
                // Показываем ОДНУ модалку вместо N
                showAlert('⭐ УРОВЕНЬ ПОВЫШЕН!', `Новый уровень: ${_l}`);
            }
            updateUI();
        }
