/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === КВЕСТЫ (ТОМ 6: ИСПРАВЛЕНО) ===
        let activeTab = 'normal';

        let dailyResetTime = 0, weeklyResetTime = 0;

        let dailyQuests = [], weeklyQuests = [], normalQuests = [];

        let minePlays = 0;

        let boostUses = 0;

        let catchPlays = 0;

        let xpTotal = 0;

        let _questTimerInterval = null;

        let favoriteQuests = [];


        // Уникальный ID для квестов (чтобы не путались уведомления)
        let questUidCounter = 0;

        function nextQuestUid() { return 'q_' + (++questUidCounter) + '_' + Date.now(); }


        // === СКЛОНЕНИЕ СЛОВ ===
        function pluralize(n, one, few, many) {
            let mod10 = n % 10, mod100 = n % 100;
            if (mod10 === 1 && mod100 !== 11) return one;
            if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
            return many;
        }


                // === ГЕНЕРАЦИЯ КВЕСТА ===
        // Обычные — влезают в любое время, daily — за 24 часа, weekly — за 7 дней
        // Часть квестов ссылается на мини-игры, которые открываются позже —
        // такие шаблоны не попадают в пул до разблокировки.
        function isQuestTemplateAvailable(template) {
            if (!template) return false;
            switch (template.stat) {
                case 'mines':         return _p >= 1 || isDeveloper;
                case 'catches':       return _p >= 3 || isDeveloper;
                case 'focusGames':
                case 'focusScore':    return _p >= 5 || isDeveloper;
                case 'abyssRuns':
                case 'abyssDiamonds':
                case 'dim2Diamonds':  return _evo >= 4 || isDeveloper;
                default:              return true;
            }
        }

        function pickQuestTemplate() {
            let pool = QUEST_TEMPLATES.filter(isQuestTemplateAvailable);
            if (!pool.length) pool = QUEST_TEMPLATES;
            return pool[Math.floor(Math.random() * pool.length)];
        }

        function generateQuestFromPool(type) {
            let template = pickQuestTemplate();
            let target;
            let roll = Math.random(); // 0..1 — для рандома в диапазоне

            switch (template.stat) {
                case 'tc':
                    // Том 23: Клики — обычные 500–50000 / ежедневные 120000 / еженедельные 500000
                    if (type === 'normal')       target = 500 + Math.floor(roll * 49500);
                    else if (type === 'daily')   target = 120000;
                    else                         target = 500000;
                    break;

                case 'score':
                    // Том 23: Чача — обычные 1000–1000000 / ежедневные 100кк / еженедельные 1ккк
                    if (type === 'normal')       target = 1000 + Math.floor(roll * 999000);
                    else if (type === 'daily')   target = 100000000;
                    else                         target = 1000000000;
                    break;

                case 'mushroom':
                    // Том 23: Грибы — обычные 50–5000 / ежедневные 20000 / еженедельные 100000
                    if (type === 'normal')       target = 50 + Math.floor(roll * 4950);
                    else if (type === 'daily')   target = 20000;
                    else                         target = 100000;
                    break;

                case 'level':
                    // Том 23: Уровни — обычные +3..8 / +10 / +25
                    if (type === 'normal')       target = _l + 3 + Math.floor(roll * 5);
                    else if (type === 'daily')   target = _l + 10;
                    else                         target = _l + 25;
                    break;

                case 'prestige':
                    // Том 23: Перерождения — обычные +1..3 / +2 / +5
                    if (type === 'normal')       target = _p + 1 + Math.floor(roll * 2);
                    else if (type === 'daily')   target = _p + 2;
                    else                         target = _p + 5;
                    break;

                case 'boosts':
                    // Том 23: Зелья — обычные 5–25 / ежедневные 50 / еженедельные 150
                    if (type === 'normal')       target = 5 + Math.floor(roll * 20);
                    else if (type === 'daily')   target = 50;
                    else                         target = 150;
                    break;

                case 'mines':
                    // Том 23: Шахта — обычные 5–25 / ежедневные 50 / еженедельные 150
                    if (type === 'normal')       target = 5 + Math.floor(roll * 20);
                    else if (type === 'daily')   target = 50;
                    else                         target = 150;
                    break;

                case 'catches':
                    // Том 23: Ловля — обычные 5–25 / ежедневные 50 / еженедельные 150
                    if (type === 'normal')       target = 5 + Math.floor(roll * 20);
                    else if (type === 'daily')   target = 50;
                    else                         target = 150;
                    break;

                case 'xpTotal':
                    // Том 23: XP — обычные 1000–50000 / ежедневные 500000 / еженедельные 5000000
                    if (type === 'normal')       target = 1000 + Math.floor(roll * 49000);
                    else if (type === 'daily')   target = 500000;
                    else                         target = 5000000;
                    break;

                case 'casinoSpins':
                    if (type === 'normal')       target = 3 + Math.floor(roll * 12);
                    else if (type === 'daily')   target = 30;
                    else                         target = 80;
                    break;

                case 'casinoWins':
                    if (type === 'normal')       target = 2 + Math.floor(roll * 8);
                    else if (type === 'daily')   target = 18;
                    else                         target = 50;
                    break;

                case 'focusGames':
                    if (type === 'normal')       target = 1 + Math.floor(roll * 4);
                    else if (type === 'daily')   target = 8;
                    else                         target = 20;
                    break;

                case 'focusScore':
                    if (type === 'normal')       target = 100 + Math.floor(roll * 900);
                    else if (type === 'daily')   target = 4000;
                    else                         target = 12000;
                    break;

                case 'abyssRuns':
                    if (type === 'normal')       target = 1 + Math.floor(roll * 2);
                    else if (type === 'daily')   target = 5;
                    else                         target = 12;
                    break;

                case 'abyssDiamonds':
                    if (type === 'normal')       target = 10 + Math.floor(roll * 90);
                    else if (type === 'daily')   target = 300;
                    else                         target = 900;
                    break;

                case 'upgraderPlays':
                    if (type === 'normal')       target = 2 + Math.floor(roll * 8);
                    else if (type === 'daily')   target = 15;
                    else                         target = 40;
                    break;

                case 'dim2Diamonds':
                    if (type === 'normal')       target = 50 + Math.floor(roll * 450);
                    else if (type === 'daily')   target = 2000;
                    else                         target = 8000;
                    break;

                default:
                    target = template.base;
            }

            target = Math.max(1, Math.floor(target));
            // Том 6: обычные ×0.25, ежедневные ×1.25, еженедельные ×3.75
            let baseScore = Math.floor(target * (type === 'normal' ? 0.25 : type === 'daily' ? 1.25 : 3.75));
            let baseXp = Math.floor(target * (type === 'normal' ? 0.175 : type === 'daily' ? 0.75 : 2.25));
            
            // Защита от 0: минимум 1 чача и 1 XP за задание
            let rewardScore = Math.max(1, Math.floor(baseScore * (template.rewardMult || 1)));
            let rewardXp = Math.max(1, baseXp);
            
            return { uid: nextQuestUid(), template, target, rewardScore, rewardXp, claimed: false, favorite: false };
        }


        function generateQuestSet(type, count) {
            let arr = [];
            for (let i = 0; i < count; i++) arr.push(generateQuestFromPool(type));
            return arr;
        }


		// === ПРОГРЕСС ПО КВЕСТУ ===
        function getQuestProgress(q) {
            if (!q || !q.template) return 0;
            switch (q.template.stat) {
                case 'tc':       return _tc;
                case 'score':    return _s;
                case 'mushroom': return _ms;
                case 'level':    return _l;
                case 'prestige': return _p;
                case 'boosts':   return boostUses;
                case 'mines':    return minePlays;
                case 'catches':  return catchPlays;
                case 'xpTotal':  return xpTotal;
                case 'casinoSpins': return _casinoSpins;
                case 'casinoWins':  return _casinoWins;
                case 'focusGames':  return _focusGames;
                case 'focusScore':  return _focusTotal;
                case 'abyssRuns':   return _abyssRuns;
                case 'abyssDiamonds': return _abyssDiamonds;
                case 'upgraderPlays': return _upgraderPlays;
                case 'dim2Diamonds':  return _dim2Diamonds;
                default:         return 0;
            }
        }


        // === ПРОВЕРКА ВЫПОЛНЕНИЯ ===
        let notifiedQuestUids = new Set();

        function checkQuestsCompletion() {
		if (isDeveloper) return; // В дев-режиме не проверяем квесты
            let allQuests = [
                ...normalQuests.map(q => ({...q, type: 'Обычное'})),
                ...dailyQuests.map(q => ({...q, type: 'Ежедневное'})),
                ...weeklyQuests.map(q => ({...q, type: 'Еженедельное'}))
            ];
            allQuests.forEach(q => {
                if (q.claimed) return;
                if (!q.uid) q.uid = nextQuestUid();
                if (notifiedQuestUids.has(q.uid)) return;
                if (getQuestProgress(q) >= q.target) {
                    notifiedQuestUids.add(q.uid);
                    showQuestToast(q);
                    playSound('quest');
                }
            });
        }

		
        // === ТАЙМЕР ОБНОВЛЕНИЯ КВЕСТОВ ===
        function formatTimeLeft(ms) {
            if (ms <= 0) return '00:00:00';
            let totalSec = Math.floor(ms / 1000);
            let days = Math.floor(totalSec / 86400);
            let hours = Math.floor((totalSec % 86400) / 3600);
            let minutes = Math.floor((totalSec % 3600) / 60);
            let seconds = totalSec % 60;
            let pad = (n) => String(n).padStart(2, '0');
            if (days > 0) return `${days}д ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
            return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        }


        function updateQuestTimer() {
            let box = document.getElementById('questTimerBox');
            if (!box) return;
            let now = Date.now();
            if (activeTab === 'favorite') {
                box.textContent = `⭐ Избранных заданий: ${favoriteQuests.length}`;
                box.style.color = '#ffaa00';
            } else if (activeTab === 'normal') {
                box.textContent = '♾️ Обычные задания';
                box.style.color = '#55ff55';
            } else if (activeTab === 'daily') {
                let left = dailyResetTime - now;
                box.textContent = `⏳ До обновления: ${formatTimeLeft(left)}`;
                box.style.color = left < 3600000 ? '#ff5555' : '#ffaa00';
            } else if (activeTab === 'weekly') {
                let left = weeklyResetTime - now;
                box.textContent = `⏳ До обновления: ${formatTimeLeft(left)}`;
                box.style.color = left < 86400000 ? '#ff5555' : '#ffaa00';
            }
        }


        function startQuestTimer() {
            stopQuestTimer();
            updateQuestTimer();
            _questTimerInterval = setInterval(updateQuestTimer, 1000);
        }


        function stopQuestTimer() {
            if (_questTimerInterval) { clearInterval(_questTimerInterval); _questTimerInterval = null; }
        }


        // === ПОЛУЧИТЬ ВСЕ ИЗБРАННЫЕ КВЕСТЫ ===
        function getAllFavoriteQuests() {
            let all = [...normalQuests, ...dailyQuests, ...weeklyQuests];
            return all.filter(q => favoriteQuests.includes(q.uid));
        }


        // === ПОЛУЧЕНИЕ НАГРАДЫ ПО UID ===
        let _claimingQuest = false;

		
        // === ТОМ 22: СОБРАТЬ ВСЁ ===
        let _claimingAll = false;
