/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

		function getPrestigeCost() {
		// Формула: 400к + (p * 200к)
		// 1-е перерождение: 400к (когда p = 0, следующее — 1-е)
		// 2-е перерождение: 600к (когда p = 1, следующее — 2-е)
		// 3-е перерождение: 800к (когда p = 2, следующее — 3-е)
		return Math.floor(PRESTIGE_BASE * PRESTIGE_MULT + _p * PRESTIGE_BASE);
		}


        function getPrestigeText(n) {
            let mod10 = n % 10, mod100 = n % 100;
            if (mod10 === 1 && mod100 !== 11) return n + ' перерождение';
            if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' перерождения';
            return n + ' перерождений';
        }
