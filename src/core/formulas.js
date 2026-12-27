/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

		
		// Том 7: расчёт макс. покупки для магазина
        function getMaxBuyCount(baseCost, growthRate) {
            let count = 0;
            let balance = _s;
            let cost = Math.round(baseCost * getDiscount() * getPriceMultiplier());
            while (balance >= cost && count < 10000) { // лимит 10000, чтобы не зависнуть
                balance -= cost;
                count++;
                cost = getNextCost(cost, count, growthRate);
                cost = Math.round(cost * getDiscount() * getPriceMultiplier());
            }
            return count;
        }


        // === РАСЧЕТЫ ===
		function getClickPower() {
            let base = _cp * _acm;
            let skillBonus = 1 + (skills.clickMaster.level * 0.1);
            let up1 = 1 + (upgrades.clickBoost.level * 0.05);
            let up2 = 1 + (upgrades.clickBoost2.level * 0.10);
            let up3 = 1 + (upgrades.clickBoost3.level * 0.15);
            let global = 1 + (upgrades.globalBoost.level * 0.25);
            let god = 1 + (upgrades.godMode.level * 0.50);
            let prestigeBonus = 1 + (_p * 0.05 * (1 + upgrades.prestigeBoost.level * 0.05));
            let evoBonus = 1 + getEvoBonus();
            // Добавляем бонус от особого товара, если таймер активен
            let specialBoost = _specialBoostTimer > 0 ? 1.10 : 1;
            
            // Если заводов нет (base === 0), возвращаем 0, иначе считаем
            if (base === 0) return 0;
            return Math.floor(base * skillBonus * up1 * up2 * up3 * global * god * prestigeBonus * evoBonus * (_ba ? 2 : 1) * getIncomeMultiplier() * specialBoost);
        }

        function getAutoPower() {
            let base = _ac * _aam;
            let skillBonus = 1 + (skills.autoMaster.level * 0.1);
            let up1 = 1 + (upgrades.autoBoost.level * 0.05);
            let up2 = 1 + (upgrades.autoBoost2.level * 0.10);
            let up3 = 1 + (upgrades.autoBoost3.level * 0.15);
            let global = 1 + (upgrades.globalBoost.level * 0.25);
            let god = 1 + (upgrades.godMode.level * 0.50);
            let prestigeBonus = 1 + (_p * 0.05 * (1 + upgrades.prestigeBoost.level * 0.05));
            let evoBonus = 1 + getEvoBonus();
            // Добавляем бонус от особого товара, если таймер активен
            let specialBoost = _specialBoostTimer > 0 ? 1.10 : 1;

            return Math.floor(base * skillBonus * up1 * up2 * up3 * global * god * prestigeBonus * evoBonus * (_ba ? 2 : 1) * getIncomeMultiplier() * specialBoost);
        }

        function getDiscount() {
            let skillDiscount = skills.discount.level * 0.05;
            let up1 = upgrades.discountBoost.level * 0.03;
            let up2 = upgrades.discountBoost2.level * 0.05;
            return Math.max(0.1, 1 - (skillDiscount + up1 + up2));
        }

		function getNextCost(baseCost, currentLevel, growthRate) {
		// Если уровень меньше 20 — стандартный рост
		if (currentLevel < 20) {
		return Math.round(baseCost * growthRate);
		}
		// После 20 уровня — мягкий рост
        return Math.round(baseCost * 1.12);
        }

        function getBoostDuration() { return 120 + (skills.boostMaster.level * 10); }

        function getMineDuration() { return 30 + (upgrades.mineSpeed.level * 2) + (skills.mineMaster.level * 1); }

        function getMineReward() { return 1 + upgrades.mineReward.level; }

        function getCatchDuration() { return 20 + (upgrades.catchSpeed.level * 2) + (skills.catchMaster.level * 1); }

        function getCatchReward() { return 1 + upgrades.catchReward.level; }

        function getGoldChance() {
            let chance = 0.2 + (upgrades.goldChance.level * 0.02) + (skills.goldMaster.level * 0.01);
            // Добавляем бонус от магнита, если таймер активен
            if (_specialMagnetTimer > 0) chance += 0.10;
            return chance;
        }
