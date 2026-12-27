/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        let skills = {
            // Том 6: базовые (max поднят)
            clickMaster:    { level: 0, max: 25, cost: 1, name: 'Мастер Клика',      icon: '👆', desc: '+10% к клику' },
            autoMaster:     { level: 0, max: 25, cost: 1, name: 'Автоматизация',     icon: '⚙️', desc: '+10% к авто' },
            discount:       { level: 0, max: 10, cost: 2, name: 'Скидка',            icon: '🏷️', desc: '-5% к ценам' },
            boostMaster:    { level: 0, max: 10, cost: 2, name: 'Алхимик',           icon: '🧪', desc: '+10 сек к бусту' },
            // Том 6: новые навыки
            mineMaster:     { level: 0, max: 20, cost: 1, name: 'Мастер Шахты',      icon: '⛏️', desc: '+1 сек к шахте' },
            catchMaster:    { level: 0, max: 20, cost: 1, name: 'Мастер Ловли',      icon: '🎣', desc: '+1 сек к ловле' },
            goldMaster:     { level: 0, max: 10, cost: 2, name: 'Золотая Жила',      icon: '✨', desc: '+1% шанс золотого' },
            questMaster:    { level: 0, max: 20, cost: 2, name: 'Мастер Заданий',    icon: '📋', desc: '+5% к награде за квесты' },
            casinoLuck:     { level: 0, max: 10, cost: 3, name: 'Удача в Казино',    icon: '🎰', desc: '+2% к шансу выигрыша' },
            dim2Master:     { level: 0, max: 15, cost: 3, name: 'Мастер 2-го Изм.',  icon: '🌌', desc: '+10% к бриллиантам/сек' }
        };
