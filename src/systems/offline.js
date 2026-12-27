/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Том 20: оффлайн заработок
        function calculateOfflineEarnings(lastOnline) {
            if (!lastOnline) return 0;
            let now = Date.now();
            let diffSec = Math.floor((now - lastOnline) / 1000);
            if (diffSec <= 0) return 0;
            
            // Финальный баланс: оффлайн ограничен 24 часами и приносит 50% дохода
            let maxSec = 24 * 60 * 60;
            if (diffSec > maxSec) diffSec = maxSec;

            // Оффлайн работает только в обычном режиме
            if (activeMode !== 'normal') return 0;
            
            // Считаем силу авто-клика (с учетом всех бафов и апгрейдов)
            let autoPower = getAutoPower();
            if (autoPower <= 0) return 0;
            
            // Возвращаем накопленное (50% эффективности)
            return Math.floor(autoPower * diffSec * 0.5);
        }


        // Показать модалку оффлайна
        function showOfflineModal(earned, seconds) {
            let hours = Math.floor(seconds / 3600);
            let minutes = Math.floor((seconds % 3600) / 60);
            let timeStr = '';
            if (hours > 0) timeStr += hours + ' ч. ';
            if (minutes > 0) timeStr += minutes + ' мин.';
            if (!timeStr) timeStr = seconds + ' сек.';
            showAlert('💰 ОФФЛАЙН ЗАРАБОТОК', `Пока вас не было (${timeStr}),\nнакоплено ${Math.floor(earned).toLocaleString()} Чачи!`);
        }
