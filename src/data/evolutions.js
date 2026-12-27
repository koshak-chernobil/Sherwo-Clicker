/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 2: ЭВОЛЮЦИЯ
        // ============================================

        const EVOLUTIONS = [
            { id: 1, name: 'Маленький Гриб', icon: '🍄', reqP: 10, reqS: 1000000, reqMs: 0, reqDia: 0, bonus: 0.05 },
            { id: 2, name: 'Грибочек',        icon: '🍄', reqP: 20, reqS: 5000000, reqMs: 0, reqDia: 0, bonus: 0.10 },
            { id: 3, name: 'Гриб Стажёр',     icon: '🍄', reqP: 30, reqS: 10000000, reqMs: 0, reqDia: 0, bonus: 0.15 },
            { id: 4, name: 'Гриб',            icon: '🍄', reqP: 10, reqS: 25000000, reqMs: 10000, reqDia: 0, bonus: 0.20 },
            { id: 5, name: 'Гриб Начальник',  icon: '🍄', reqP: 0,  reqS: 50000000, reqMs: 0, reqDia: 10000, bonus: 0.50 },
            { id: 6, name: 'Шерволист',       icon: '🌟', reqP: 0,  reqS: 100000000, reqMs: 0, reqDia: 100000, bonus: 1.00 }
        ];
