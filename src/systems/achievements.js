/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Том 11 fix: флаг, что ачивки уже загружены из Firebase
        let _achievementsLoaded = false;


        function checkAchievements() {
            // Том 11 fix: до полной загрузки сохранения не триггерим тосты
            if (!_achievementsLoaded) return;
            achievements.forEach(ach => {
                if (!ach.unlocked && ach.check()) {
                    ach.unlocked = true;
                    showAchievementToast(ach);
                    playSound('achievement');
                    saveGame();
                }
            });
        }

        function showAchievementToast(ach) {
            // Том 5: через новую систему уведомлений
            if (typeof showNotif === 'function') {
                showNotif({
                    type: 'system',
                    icon: '🏆',
                    title: 'Достижение: ' + ach.name,
                    text: ach.desc
                });
            }
        }

        function renderAchievements() {
            achievementsContainer.innerHTML = '';
            achievements.forEach(ach => {
                let item = document.createElement('div');
                item.className = `achievement-item ${ach.unlocked ? '' : 'locked'}`;
                item.innerHTML = `
                    <div class="ach-icon">${ach.unlocked ? ach.icon : '❓'}</div>
                    <div class="ach-info">
                        <div class="ach-name">${ach.name}</div>
                        <div class="ach-desc">${ach.desc}</div>
                    </div>
                `;
                achievementsContainer.appendChild(item);
            });
        }
