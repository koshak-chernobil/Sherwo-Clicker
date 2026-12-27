/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

        // === ЗАЩИТА ===
        (function() { console.log = function() {}; window._x = null; })();

        achTypes.forEach(t => {
            t.targets.forEach((target, i) => {
                achievements.push({
                    id: 'ach_' + (achId++),
                    name: t.name + ' ' + (i + 1),
                    desc: t.desc.replace('{n}', target),
                    icon: t.icon,
                    unlocked: false,
                    check: () => t.check(target)
                });
            });
        });

        newAch.forEach((a, i) => {
            achievements.push({ id: 'new_' + i, name: a.name, desc: a.desc, icon: a.icon, unlocked: false, check: a.check || (() => false) });
        });

        achievements = achievements.slice(0, 240);


        // === ПЕРЕКЛЮЧИТЬ ИЗБРАННОЕ ===
        window.toggleFavorite = function(uid) {
            if (!uid) return;
            let idx = favoriteQuests.indexOf(uid);
            if (idx === -1) {
                favoriteQuests.push(uid);
            } else {
                favoriteQuests.splice(idx, 1);
            }
            saveGame();
            renderQuests();
        };

        window.claimRewardByUid = function(uid) {
            if (!uid) return;
            if (_claimingQuest) return; // Если уже забираем — выходим
            
            // Ищем квест во всех массивах
            let quests = null;
            let idx = -1;
            let questType = 'normal';
            let allRefs = [normalQuests, dailyQuests, weeklyQuests];
            let allTypes = ['normal', 'daily', 'weekly'];
            for (let r = 0; r < allRefs.length; r++) {
                let i = allRefs[r].findIndex(q => q.uid === uid);
                if (i !== -1) { quests = allRefs[r]; idx = i; questType = allTypes[r]; break; }
            }
            if (idx === -1) return;
            let q = quests[idx];
            if (q.claimed || getQuestProgress(q) < q.target) return;
            
            _claimingQuest = true; // Блокируем
            
            // ... (дальнейший код награды)
            // Том 6: бонус questMaster — +5% за уровень
            let questBonus = 1 + skills.questMaster.level * 0.05;
            let scoreGain = Math.floor(q.rewardScore * questBonus);
            _s += scoreGain; // Прибавка
            addXp(q.rewardXp);
            playSound('buy');
            q.claimed = true;
            notifiedQuestUids.delete(q.uid);
            quests.splice(idx, 1);
            quests.push(generateQuestFromPool(questType));
            let fIdx = favoriteQuests.indexOf(uid);
            if (fIdx !== -1) favoriteQuests.splice(fIdx, 1);
            saveGameNow(); // Мгновенно сохраняем новое значение
            renderQuests();
            updateUI();
            
            _claimingQuest = false; // Разблокируем
        };

        window.claimAllQuests = function() {
            if (_claimingAll) return;
            _claimingAll = true;
            
            let allQuests = [
                ...normalQuests,
                ...dailyQuests,
                ...weeklyQuests
            ];
            let claimed = 0;
            let totalScore = 0;
            let totalXp = 0;
            // Проходим по копии, чтобы не менять массив во время итерации
            for (let q of [...allQuests]) {
                if (q.claimed) continue;
                if (getQuestProgress(q) < q.target) continue;
                // Награда
                totalScore += q.rewardScore;
                totalXp += q.rewardXp;
                claimed++;
                // Удаляем из массивов
                let idx1 = normalQuests.indexOf(q);
                if (idx1 !== -1) { normalQuests.splice(idx1, 1); normalQuests.push(generateQuestFromPool('normal')); }
                let idx2 = dailyQuests.indexOf(q);
                if (idx2 !== -1) { dailyQuests.splice(idx2, 1); dailyQuests.push(generateQuestFromPool('daily')); }
                let idx3 = weeklyQuests.indexOf(q);
                if (idx3 !== -1) { weeklyQuests.splice(idx3, 1); weeklyQuests.push(generateQuestFromPool('weekly')); }
                // Убираем из избранного
                let fIdx = favoriteQuests.indexOf(q.uid);
                if (fIdx !== -1) favoriteQuests.splice(fIdx, 1);
                // Убираем из notified
                notifiedQuestUids.delete(q.uid);
            }
            if (claimed === 0) {
                showAlert('📭 НЕЧЕГО СОБИРАТЬ', 'Нет выполненных заданий.');
                return;
            }
            // Том 6: бонус questMaster
            let questBonus = 1 + skills.questMaster.level * 0.05;
            let finalScore = Math.floor(totalScore * questBonus);
            _s += finalScore;
            // addXp уже вызывает updateUI
            addXp(totalXp);
            playSound('buy');
            saveGame();
            renderQuests();
            updateUI();
            showAlert('🎁 СОБРАНО ВСЁ', `Забрано заданий: ${claimed}\nПолучено: +${finalScore} Чачи, +${totalXp} XP`);
            
            _claimingAll = false;
        };


        // --- Подсказка при наведении (постоянная легенда) ---
        (function() {
            let dot = document.getElementById('saveStatusDot');
            let tooltip = document.getElementById('saveStatusTooltip');
            if (dot && tooltip) {
                dot.addEventListener('mouseenter', () => {
                    tooltip.style.opacity = '1';
                });
                dot.addEventListener('mouseleave', () => {
                    tooltip.style.opacity = '0';
                });
                dot.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    tooltip.style.opacity = '1';
                    clearTimeout(window._tooltipTouchTimer);
                    window._tooltipTouchTimer = setTimeout(() => {
                        tooltip.style.opacity = '0';
                    }, 3000);
                }, { passive: false });
            }

            // НОВЫЙ ИНДИКАТОР СИНХРОНИЗАЦИИ
            let syncDot = document.getElementById('syncStatusDot');
            let syncTooltip = document.getElementById('syncStatusTooltip');
            if (syncDot && syncTooltip) {
                syncDot.addEventListener('mouseenter', () => {
                    syncTooltip.style.opacity = '1';
                });
                syncDot.addEventListener('mouseleave', () => {
                    syncTooltip.style.opacity = '0';
                });
                syncDot.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    syncTooltip.style.opacity = '1';
                    clearTimeout(window._syncTooltipTouchTimer);
                    window._syncTooltipTouchTimer = setTimeout(() => {
                        syncTooltip.style.opacity = '0';
                    }, 3000);
                }, { passive: false });
            }
        })();
