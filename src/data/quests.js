/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === ШАБЛОНЫ КВЕСТОВ ===
        // rewardMult снижает денежную награду там, где цель — просто накопить
        // ресурс (иначе квесты на чачу/грибы удваивали баланс игрока).
        const QUEST_TEMPLATES = [
            { name: 'Кликер',          desc: 'Сделайте {n} {word}',          stat: 'tc',            base: 50,   mults: { normal: 1, daily: 2, weekly: 4 }, word: ['клик', 'клика', 'кликов'] },
            { name: 'Чача',            desc: 'Накопите {n} Чачи',            stat: 'score',         base: 100,  mults: { normal: 1, daily: 2, weekly: 4 }, rewardMult: 0.2 },
            { name: 'Грибы',           desc: 'Соберите {n} {word}',          stat: 'mushroom',      base: 10,   mults: { normal: 1, daily: 2, weekly: 4 }, rewardMult: 0.5, word: ['грибочек', 'грибочка', 'грибочков'] },
            { name: 'Уровни',          desc: 'Достигните {n} {word}',        stat: 'level',         base: 2,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['уровня', 'уровней', 'уровней'] },
            { name: 'Перерождения',    desc: 'Совершите {n} {word}',         stat: 'prestige',      base: 1,    mults: { normal: 1, daily: 2, weekly: 2 }, word: ['перерождение', 'перерождения', 'перерождений'] },
            { name: 'Зельевар',        desc: 'Используйте {n} {word}',       stat: 'boosts',        base: 1,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['зелье', 'зелья', 'зелий'] },
            { name: 'Шахтёр',          desc: 'Сыграйте в шахту {n} {word}',  stat: 'mines',         base: 1,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'Ловец',           desc: 'Сыграйте в ловлю {n} {word}',  stat: 'catches',       base: 1,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'XP-мастер',       desc: 'Заработайте {n} XP',           stat: 'xpTotal',       base: 100,  mults: { normal: 1, daily: 2, weekly: 4 } },
            { name: 'Игрок',           desc: 'Сделайте {n} {word} в казино', stat: 'casinoSpins',   base: 3,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['спин', 'спина', 'спинов'] },
            { name: 'Счастливчик',     desc: 'Выиграйте {n} {word} в казино',stat: 'casinoWins',    base: 2,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'Фокусник',        desc: 'Сыграйте в фокусы {n} {word}', stat: 'focusGames',    base: 1,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'Ловкач',          desc: 'Наберите {n} очков в фокусах', stat: 'focusScore',    base: 100,  mults: { normal: 1, daily: 2, weekly: 3 }, rewardMult: 0.5 },
            { name: 'Бездна',          desc: 'Спуститесь в бездну {n} {word}', stat: 'abyssRuns',   base: 1,    mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'Осколки',         desc: 'Добудьте {n} осколков бездны', stat: 'abyssDiamonds', base: 10,   mults: { normal: 1, daily: 2, weekly: 3 }, rewardMult: 0.4 },
            { name: 'Меняла',          desc: 'Сыграйте в апгрейдер {n} {word}', stat: 'upgraderPlays', base: 2,  mults: { normal: 1, daily: 2, weekly: 3 }, word: ['раз', 'раза', 'раз'] },
            { name: 'Кристаллы',       desc: 'Добудьте {n} бриллиантов',     stat: 'dim2Diamonds',  base: 50,   mults: { normal: 1, daily: 2, weekly: 3 }, rewardMult: 0.3 }
        ];
