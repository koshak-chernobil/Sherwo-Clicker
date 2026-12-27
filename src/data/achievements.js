/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        let achievements = [];

        const achTypes = [
            { type: 'clicks', name: 'Кликер', desc: 'Сделайте {n} кликов', icon: '👆', targets: [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000], check: (n) => _tc >= n },
            { type: 'score', name: 'Богач', desc: 'Накопите {n} Чачи', icon: '💰', targets: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000, 50000000, 100000000, 500000000, 1000000000], check: (n) => _s >= n },
            { type: 'level', name: 'Опытный', desc: 'Достигните {n} уровня', icon: '⭐', targets: [10, 20, 30, 40, 50, 75, 100, 150, 200, 300, 500], check: (n) => _l >= n },
            { type: 'prestige', name: 'Перерожденец', desc: 'Совершите {n} перерождений', icon: '🔄', targets: [5, 10, 20, 30, 40, 50, 75, 100, 150, 200], check: (n) => _p >= n },
            { type: 'auto', name: 'Автоматизатор', desc: 'Купите {n} заводов', icon: '🏭', targets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500], check: (n) => _ac >= n },
            { type: 'clickPower', name: 'Силач', desc: 'Прокачайте клик до {n}', icon: '💪', targets: [10, 25, 50, 100, 250, 500, 1000, 2500], check: (n) => _cp >= n },
            { type: 'boost', name: 'Алхимик', desc: 'Используйте {n} зелий', icon: '🧪', targets: [5, 10, 25, 50, 100, 250], check: (n) => boostUses >= n },
            { type: 'skill', name: 'Мастер', desc: 'Прокачайте {n} навыков', icon: '🧠', targets: [2, 4, 6, 8, 10, 15, 20, 25, 30], check: (n) => Object.values(skills).reduce((s, sk) => s + sk.level, 0) >= n },
            { type: 'mushroom', name: 'Грибник', desc: 'Соберите {n} грибочков', icon: '🍄', targets: [100, 500, 1000, 5000, 10000, 50000, 100000], check: (n) => _ms >= n },
            { type: 'upgrade', name: 'Улучшатель', desc: 'Купите {n} улучшений', icon: '🔧', targets: [10, 25, 50, 100, 200, 300], check: (n) => Object.values(upgrades).reduce((s, u) => s + u.level, 0) >= n },
            { type: 'diamond', name: 'Ювелир', desc: 'Накопите {n} бриллиантов', icon: '💎', targets: [100, 500, 1000, 5000, 10000, 50000], check: (n) => _dia >= n },
            { type: 'evo', name: 'Эволюционер', desc: 'Достигните {n} эволюции', icon: '🧬', targets: [1, 2, 3, 4, 5, 6], check: (n) => _evo >= n },

            // Финальное обновление: достижения мини-игр, серии входов и баджей
            { type: 'casinoSpins', name: 'Азартный', desc: 'Сыграйте в казино {n} раз', icon: '🎰', targets: [10, 50, 150, 500, 1500, 5000], check: (n) => _casinoSpins >= n },
            { type: 'casinoWins', name: 'Везунчик', desc: 'Выиграйте в казино {n} раз', icon: '🍀', targets: [5, 25, 100, 250, 750, 2500], check: (n) => _casinoWins >= n },
            { type: 'focusGames', name: 'Фокусник', desc: 'Сыграйте в фокусы {n} раз', icon: '🎩', targets: [5, 20, 50, 100, 250, 500], check: (n) => _focusGames >= n },
            { type: 'focusScore', name: 'Ловкач', desc: 'Наберите {n} очков в фокусах', icon: '🎯', targets: [500, 2000, 10000, 50000, 200000, 1000000], check: (n) => _focusTotal >= n },
            { type: 'abyssRuns', name: 'Бездонный', desc: 'Спуститесь в бездну {n} раз', icon: '🌌', targets: [1, 5, 15, 50, 100, 250], check: (n) => _abyssRuns >= n },
            { type: 'abyssDiamonds', name: 'Осколочник', desc: 'Добудьте {n} осколков бездны', icon: '🔮', targets: [100, 1000, 5000, 25000, 100000], check: (n) => _abyssDiamonds >= n },
            { type: 'upgraderPlays', name: 'Меняла', desc: 'Сыграйте в апгрейдер {n} раз', icon: '⚖️', targets: [5, 25, 100, 250, 500, 1000], check: (n) => _upgraderPlays >= n },
            { type: 'dailyStreak', name: 'Верный', desc: 'Заходите {n} дней подряд', icon: '📅', targets: [2, 3, 7, 14, 30, 60, 100], check: (n) => _dailyStreak >= n },
            { type: 'badges', name: 'Коллекционер баджей', desc: 'Получите {n} баджей', icon: '🏅', targets: [1, 3, 5, 10, 15, 20], check: (n) => badgesUnlocked.length >= n },
            { type: 'playTime', name: 'Ветеран', desc: 'Проведите в игре {n} часов', icon: '⏱️', targets: [1, 5, 25, 100, 500], check: (n) => _playTime >= n * 3600 },
            { type: 'dim2Diamonds', name: 'Кристальный', desc: 'Добудьте {n} бриллиантов во 2-м измерении', icon: '🌠', targets: [500, 5000, 50000, 500000], check: (n) => _dim2Diamonds >= n }
        ];

        let achId = 0;

        const newAch = [
            { name: 'Шахтёр', desc: 'Сыграйте в шахту 50 раз', icon: '⛏️', check: () => minePlays >= 50 },
            { name: 'Грибной магнат', desc: 'Накопите 50 000 грибочков', icon: '🍄', check: () => _ms >= 50000 },
            { name: 'Коллекционер', desc: 'Купите все артефакты', icon: '📦', check: () => _hac && _haa && _hac2 && _haa2 && _haa3 },
            { name: 'Дерево', desc: 'Прокачайте все улучшения до 10 ур.', icon: '🌳', check: () => Object.values(upgrades).every(u => u.level >= 10) },
            { name: 'Богатей', desc: 'Накопите 10 000 000 000 000 Чачи', icon: '💸', check: () => _s >= 10000000000000 },
            { name: 'Пятисотый', desc: 'Достигните 500 уровня', icon: '🎖️', check: () => _l >= 500 },
            { name: 'Перерожденец+', desc: 'Совершите 500 перерождений', icon: '🔮', check: () => _p >= 500 },
            { name: 'Алмазный', desc: 'Прокачайте клик до 10 000', icon: '💎', check: () => _cp >= 10000 },
            { name: 'Автоматизатор+', desc: 'Купите 10 000 заводов', icon: '🤖', check: () => _ac >= 10000 },
            { name: 'Безумец', desc: 'Сделайте 50 000 000 кликов', icon: '🤯', check: () => _tc >= 50000000 },
            { name: 'Грибочек-бог', desc: 'Соберите 10 000 000 грибочков', icon: '👑', check: () => _ms >= 10000000 },
            { name: 'Скорость', desc: 'Используйте 5000 зелий', icon: '⚡', check: () => boostUses >= 5000 },
            { name: 'Мастер дерева', desc: 'Прокачайте все улучшения до макс.', icon: '🌲', check: () => Object.values(upgrades).every(u => u.level >= u.max) },
            { name: 'Легенда кликера', desc: 'Достигните 1000 уровня', icon: '🏆', check: () => _l >= 1000 },
            { name: 'Бесконечность+', desc: 'Совершите 1000 перерождений', icon: '♾️', check: () => _p >= 1000 },
            { name: 'Чача-император', desc: 'Накопите 1 000 000 000 000 000 Чачи', icon: '👑', check: () => _s >= 1000000000000000 },
            { name: 'Клик-титан', desc: 'Сделайте 500 000 000 кликов', icon: '💥', check: () => _tc >= 500000000 },
            { name: 'Грибной олигарх', desc: 'Соберите 50 000 000 грибочков', icon: '💰', check: () => _ms >= 50000000 },
            { name: 'Мега-фермер', desc: 'Купите 100 000 заводов', icon: '🏗️', check: () => _ac >= 100000 },
            { name: 'Абсолют', desc: 'Прокачайте всё до максимума', icon: '🌟', check: () => Object.values(upgrades).every(u => u.level >= u.max) && Object.values(skills).every(s => s.level >= s.max) },
            { name: 'Долгожитель', desc: 'Заходите 100 дней подряд', icon: '📅', check: () => _dailyStreak >= 100 },
            { name: 'Неудачник', desc: 'Проиграйте в казино 100 раз подряд', icon: '💀', check: () => _casinoLossStreak >= 100 },
            { name: 'Счастливчик', desc: 'Выиграйте в казино 100 раз подряд', icon: '🍀', check: () => _casinoWinStreak >= 100 }
        ];
