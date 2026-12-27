/* Sherwo Clicker — инициализация ежедневной награды. */

        let _dailyRewardBtn = document.getElementById('openDailyRewardBtn');
        if (_dailyRewardBtn) {
            _dailyRewardBtn.addEventListener('click', openDailyRewardModal);
        }

        let _dailyRewardHubBtn = document.getElementById('hubDailyBtn');
        if (_dailyRewardHubBtn) {
            _dailyRewardHubBtn.addEventListener('click', openDailyRewardModal);
        }

        let _closeDailyRewardBtn = document.getElementById('closeDailyRewardBtn');
        if (_closeDailyRewardBtn) {
            _closeDailyRewardBtn.addEventListener('click', () => {
                closeModalSmart('dailyRewardModal', 'shopHubModal');
            });
        }

        let _claimDailyRewardBtn = document.getElementById('claimDailyRewardBtn');
        if (_claimDailyRewardBtn) {
            _claimDailyRewardBtn.addEventListener('click', claimDailyReward);
        }

        // Обновляем индикатор доступности и подпись таймера раз в 30 секунд
        updateDailyRewardBadge();
        setInterval(updateDailyRewardBadge, 30000);
