/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        function getEvoBonus() {
            let bonus = 0;
            for (let i = 0; i < _evo; i++) bonus += EVOLUTIONS[i].bonus;
            return bonus;
        }


        function canEvolve(evo) {
            return _p >= evo.reqP && _s >= evo.reqS && _ms >= evo.reqMs && _dia >= evo.reqDia;
        }
