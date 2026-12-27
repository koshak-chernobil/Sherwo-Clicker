/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ===
        function changeTab(tab, element) {
            activeTab = tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            if (element) element.classList.add('active');
            renderQuests();
            updateQuestTimer();
        }


        // === ОТРИСОВКА КВЕСТОВ ===
        function renderQuests() {
            if (!questsContainer) return;
            questsContainer.innerHTML = '';
            let quests;
            if (activeTab === 'favorite') {
                quests = getAllFavoriteQuests();
            } else {
                quests = activeTab === 'normal' ? normalQuests : activeTab === 'daily' ? dailyQuests : weeklyQuests;
                if (!quests || quests.length === 0) {
                    if (activeTab === 'normal') normalQuests = generateQuestSet('normal', 50);
                    if (activeTab === 'daily')  dailyQuests  = generateQuestSet('daily', 50);
                    if (activeTab === 'weekly') weeklyQuests = generateQuestSet('weekly', 50);
                    quests = activeTab === 'normal' ? normalQuests : activeTab === 'daily' ? dailyQuests : weeklyQuests;
                }
            }
            quests.forEach((q) => {
                let progress = getQuestProgress(q);
                let isDone = progress >= q.target;
                let descText;
                if (q.template) {
                    let word = q.template.word ? pluralize(q.target, q.template.word[0], q.template.word[1], q.template.word[2]) : '';
                    descText = q.template.desc.replace('{n}', q.target).replace('{word}', word);
                } else {
                    descText = `Прогресс: ${progress}/${q.target}`;
                }
                let nameText = q.template ? q.template.name : 'Задание';
                let item = document.createElement('div');
                let isFav = favoriteQuests.includes(q.uid);
                item.innerHTML = `
                    <div class="quest-info">
                        <span class="q-name">${nameText} ${q.claimed ? '[✔ ПОЛУЧЕНО]' : (isDone ? '[ГОТОВО]' : '')}</span>
                        <span class="q-progress">${descText} (${Math.min(progress, q.target)}/${q.target})</span>
                        <span class="q-reward">Награда: +${q.rewardScore} Чачи, +${q.rewardXp} XP</span>
                    </div>
                    <div style="display:flex; align-items:center;">
                        <button class="q-btn-star ${isFav ? 'active' : ''}" data-star-uid="${q.uid}">⭐</button>
                        <button class="q-btn ${isDone && !q.claimed ? '' : 'disabled'}" data-uid="${q.uid}">Взять</button>
                    </div>
                `;
                questsContainer.appendChild(item);
            });
            // Делегирование кликов (надёжнее чем onclick по индексу)
            questsContainer.querySelectorAll('.q-btn').forEach(btn => {
                btn.addEventListener('click', () => claimRewardByUid(btn.dataset.uid));
            });
            questsContainer.querySelectorAll('.q-btn-star').forEach(btn => {
                btn.addEventListener('click', () => toggleFavorite(btn.dataset.starUid));
            });
        }
