/* Sherwo Clicker — ежедневная награда (финальное обновление).
   Логика полностью локальная: серия и дата последнего получения хранятся в
   сохранении, награда выдаётся один раз в календарный день.

   Серия бесконечная: день 8, 9, 100... не сбрасываются на первый, а награда
   растёт каждый день. Каждый 5-й день серии — бонусный сундук (×5 Чачи,
   ×3 грибочков и XP, дополнительные бриллианты). */

        const DAILY_REWARD_DAY_MS = 86400000;
        const DAILY_REWARD_MILESTONE_EVERY = 5;
        const DAILY_REWARD_CHA_BASE = 5000;
        const DAILY_REWARD_CHA_GROWTH = 1.15;
        const DAILY_REWARD_MS_BASE = 20;
        const DAILY_REWARD_MS_GROWTH = 1.12;
        const DAILY_REWARD_XP_BASE = 1000;
        const DAILY_REWARD_XP_GROWTH = 1.14;
        const DAILY_REWARD_CHA_MAX = 1e15;
        const DAILY_REWARD_MS_MAX = 1e9;
        const DAILY_REWARD_XP_MAX = 1e12;

        function dailyRewardKey(ts) {
            // 0 и отсутствие метки означают «награду ещё не получали»
            if (!ts || ts <= 0) return '';
            let d = new Date(ts);
            let pad = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        }

        function dailyRewardIsYesterday(ts) {
            if (!ts) return false;
            let today = new Date();
            today.setHours(0, 0, 0, 0);
            let prev = new Date(ts);
            prev.setHours(0, 0, 0, 0);
            return Math.round((today.getTime() - prev.getTime()) / DAILY_REWARD_DAY_MS) === 1;
        }

        function dailyRewardCanClaim() {
            return dailyRewardKey(Date.now()) !== dailyRewardKey(_dailyLastClaim);
        }

        // Награда за конкретный день серии (1, 2, 3, ... — без потолка).
        // Числа мягко ограничены, чтобы не уйти в Infinity при правке сохранения.
        function getDailyReward(dayNumber) {
            let day = Math.max(1, Math.floor(Number(dayNumber) || 1));
            let steps = Math.min(day - 1, 5000);
            let pow = (growth) => Math.pow(growth, steps);

            let cha = Math.min(DAILY_REWARD_CHA_MAX,
                Math.floor((DAILY_REWARD_CHA_BASE + getAutoPower() * 60) * pow(DAILY_REWARD_CHA_GROWTH)));
            let ms = Math.min(DAILY_REWARD_MS_MAX,
                Math.floor(DAILY_REWARD_MS_BASE * pow(DAILY_REWARD_MS_GROWTH)));
            let dia = 1 + Math.floor(steps / 2);
            let xp = Math.min(DAILY_REWARD_XP_MAX,
                Math.floor(DAILY_REWARD_XP_BASE * pow(DAILY_REWARD_XP_GROWTH)));
            let milestone = day % DAILY_REWARD_MILESTONE_EVERY === 0;

            if (milestone) {
                cha = Math.min(DAILY_REWARD_CHA_MAX, cha * 5);
                ms = Math.min(DAILY_REWARD_MS_MAX, ms * 3);
                dia += 10 + Math.floor(day / DAILY_REWARD_MILESTONE_EVERY) * 2;
                xp = Math.min(DAILY_REWARD_XP_MAX, xp * 3);
            }

            return { day: day, cha: cha, ms: ms, dia: dia, xp: xp, milestone: milestone };
        }

        // День, который будет получен следующим (или последний полученный,
        // если сегодня награда уже забрана).
        function dailyRewardNextDay() {
            if (!dailyRewardCanClaim()) return Math.max(1, _dailyStreak);
            // Пропуск дня обнуляет серию — начинаем с первого
            if (_dailyStreak > 0 && !dailyRewardIsYesterday(_dailyLastClaim)) return 1;
            return Math.max(1, _dailyStreak + 1);
        }

        function formatDailyRewardNumber(n) {
            n = Math.max(0, Math.floor(Number(n) || 0));
            const units = [
                [1e33, 'Dc'], [1e30, 'No'], [1e27, 'Oc'], [1e24, 'Sp'],
                [1e21, 'Sx'], [1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'],
                [1e9, 'B'], [1e6, 'M'], [1e3, 'K']
            ];
            for (let i = 0; i < units.length; i++) {
                let [value, suffix] = units[i];
                if (n >= value) {
                    return (n / value).toFixed(1).replace('.0', '') + suffix;
                }
            }
            return String(n);
        }

        function updateDailyRewardBadge() {
            let badge = document.getElementById('dailyRewardBadge');
            let btn = document.getElementById('openDailyRewardBtn');
            let can = dailyRewardCanClaim();
            if (badge) badge.style.display = can ? 'inline-block' : 'none';
            if (btn) btn.classList.toggle('daily-ready', can);
        }

        function renderDailyReward() {
            let grid = document.getElementById('dailyRewardGrid');
            if (!grid) return;
            let can = dailyRewardCanClaim();
            let nextDay = dailyRewardNextDay();
            // Окно из 7 дней: сегодняшний/следующий день и шесть после него
            let startDay = nextDay;

            let streakEl = document.getElementById('dailyRewardStreak');
            if (streakEl) {
                let upcoming = can ? nextDay : nextDay + 1;
                let bonusToday = can && nextDay % DAILY_REWARD_MILESTONE_EVERY === 0;
                let left = bonusToday ? 0 : (can ? DAILY_REWARD_MILESTONE_EVERY - (nextDay % DAILY_REWARD_MILESTONE_EVERY)
                                                 : DAILY_REWARD_MILESTONE_EVERY - (_dailyStreak % DAILY_REWARD_MILESTONE_EVERY));
                if (!bonusToday && left === 0) left = DAILY_REWARD_MILESTONE_EVERY;
                let bonusText = bonusToday
                    ? '🎖 сегодня бонус за 5 дней!'
                    : `🎖 до бонуса: ${left} дн.`;
                streakEl.textContent = `🔥 Серия: ${_dailyStreak} ${_dailyStreak === 1 ? 'день' : (_dailyStreak >= 2 && _dailyStreak <= 4 ? 'дня' : 'дней')} • ${bonusText} • Дальше: день ${upcoming}`;
            }

            grid.innerHTML = '';
            for (let i = 0; i < 7; i++) {
                let day = startDay + i;
                let reward = getDailyReward(day);
                let stateClass = '';
                if (!can && day <= _dailyStreak) {
                    stateClass = 'claimed';
                } else if (can && i === 0) {
                    stateClass = 'current';
                }
                if (reward.milestone) stateClass += ' milestone';

                let card = document.createElement('div');
                card.className = 'daily-reward-card ' + stateClass;
                card.innerHTML = `
                    <div class="daily-reward-day">ДЕНЬ ${day}</div>
                    <div class="daily-reward-icon">${reward.milestone ? '🎖️' : '🎁'}</div>
                    <div class="daily-reward-list">
                        <div>💰 ${formatDailyRewardNumber(reward.cha)}</div>
                        <div>🍄 ${formatDailyRewardNumber(reward.ms)}</div>
                        <div>💎 ${formatDailyRewardNumber(reward.dia)}</div>
                        <div>⭐ ${formatDailyRewardNumber(reward.xp)} XP</div>
                    </div>
                    <div class="daily-reward-status">${stateClass.includes('claimed') ? '✔' : (stateClass.includes('current') ? 'СЕГОДНЯ' : (reward.milestone ? 'БОНУС' : ''))}</div>
                `;
                if (reward.milestone) card.title = 'Бонус за каждые 5 дней серии: награда умножена';
                grid.appendChild(card);
            }

            let btn = document.getElementById('claimDailyRewardBtn');
            if (btn) {
                btn.disabled = !can;
                btn.classList.toggle('disabled', !can);
                btn.textContent = can ? 'ЗАБРАТЬ НАГРАДУ' : 'СЕГОДНЯ УЖЕ ПОЛУЧЕНО';
            }
            let hint = document.getElementById('dailyRewardHint');
            if (hint) {
                hint.textContent = can
                    ? `Серия не ограничена: чем дольше заходите, тем больше награда. Каждый 5-й день — бонусный сундук.`
                    : `Серия: ${_dailyStreak} дн. Возвращайтесь завтра — награда дня ${nextDay + 1} будет ещё больше.`;
            }
            updateDailyRewardBadge();
        }

        function claimDailyReward() {
            if (typeof window.fbGetUser === 'function' && !window.fbGetUser()) return;
            if (!dailyRewardCanClaim()) return;
            let continued = dailyRewardIsYesterday(_dailyLastClaim);
            _dailyStreak = continued ? _dailyStreak + 1 : 1;
            let reward = getDailyReward(_dailyStreak);

            _s += reward.cha;
            _ms += reward.ms;
            _dia += reward.dia;
            addXp(reward.xp);
            _dailyLastClaim = Date.now();

            playSound('achievement');
            updateUI();
            renderDailyReward();
            saveGameNow();

            let lines = [
                `День ${reward.day} получен!`,
                '',
                `💰 +${reward.cha.toLocaleString()} Чачи`,
                `🍄 +${reward.ms.toLocaleString()} грибочков`,
                `💎 +${reward.dia.toLocaleString()} бриллиантов`,
                `⭐ +${reward.xp.toLocaleString()} XP`,
                '',
                `🔥 Серия: ${_dailyStreak} дн.`
            ];
            if (reward.milestone) {
                lines.push('', '🎖 БОНУС ЗА КАЖДЫЕ 5 ДНЕЙ СЕРИИ!');
            }
            showAlert(reward.milestone ? '🎖 БОНУСНАЯ НАГРАДА' : '🎁 ЕЖЕДНЕВНАЯ НАГРАДА', lines.join('\n'));
        }

        function openDailyRewardModal() {
            if (typeof window.fbGetUser === 'function' && !window.fbGetUser()) return;
            closeAllModals();
            renderDailyReward();
            let modal = document.getElementById('dailyRewardModal');
            if (modal) modal.classList.add('active');
        }
