/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        let upgrades = {
			// 1 перерождение — базовые 6 узлов
			clickBoost:      { level: 0, max: 20, cost: 10,   name: 'Сила гриба',       icon: '🍄', desc: '+5% к клику',           x: 100,  y: 100, reqPrestige: 0 },
			autoBoost:       { level: 0, max: 20, cost: 10,   name: 'Грибной конвейер', icon: '⚙️', desc: '+5% к авто',            x: 300,  y: 100, reqPrestige: 0 },
			discountBoost:   { level: 0, max: 10, cost: 25,   name: 'Грибная скидка',   icon: '🏷️', desc: '-3% к ценам',           x: 500,  y: 100, reqPrestige: 0 },
			mineSpeed:       { level: 0, max: 10, cost: 50,   name: 'Скорость шахты',   icon: '⛏️', desc: '+2 сек к шахте',        x: 100,  y: 300, reqPrestige: 0 },
			mineReward:      { level: 0, max: 10, cost: 100,  name: 'Щедрость шахты',   icon: '💎', desc: '+1 грибочек за клик',   x: 300,  y: 300, reqPrestige: 0 },
			globalBoost:     { level: 0, max: 5,  cost: 500,  name: 'Грибной бог',      icon: '👑', desc: '+25% ко всему',         x: 400,  y: 500, reqPrestige: 0 },
    
			// 3 перерождения
			clickBoost2:     { level: 0, max: 15, cost: 200,  name: 'Мега гриб',        icon: '🌟', desc: '+10% к клику',          x: 500,  y: 300, reqPrestige: 3 },
			autoBoost2:      { level: 0, max: 15, cost: 200,  name: 'Мега конвейер',    icon: '🏭', desc: '+10% к авто',           x: 700,  y: 300, reqPrestige: 3 },
			catchSpeed:      { level: 0, max: 10, cost: 150,  name: 'Скорость ловли',   icon: '🏃', desc: '+2 сек к ловле',        x: 900,  y: 100, reqPrestige: 3 },
			catchReward:     { level: 0, max: 10, cost: 200,  name: 'Щедрость ловли',   icon: '🎣', desc: '+1 грибочек за ловлю',  x: 900,  y: 300, reqPrestige: 3 },
    
			// 5 перерождений
			goldChance:      { level: 0, max: 10, cost: 300,  name: 'Золотой шанс',     icon: '✨', desc: '+2% шанс золотого гриба', x: 1100, y: 100, reqPrestige: 5 },
			prestigeBoost:   { level: 0, max: 10, cost: 400,  name: 'Сила престижа',    icon: '🔄', desc: '+5% к бонусу престижа', x: 1100, y: 300, reqPrestige: 5 },
			clickBoost3:     { level: 0, max: 10, cost: 600,  name: 'Грибной титан',    icon: '💥', desc: '+15% к клику',          x: 700,  y: 500, reqPrestige: 5 },
			autoBoost3:      { level: 0, max: 10, cost: 600,  name: 'Грибной гигант',   icon: '🦾', desc: '+15% к авто',           x: 900,  y: 500, reqPrestige: 5 },
    
			// 10 перерождений
			discountBoost2:  { level: 0, max: 5,  cost: 800,  name: 'Мега скидка',      icon: '💰', desc: '-5% к ценам',           x: 1100, y: 500, reqPrestige: 10 },
			godMode:         { level: 0, max: 3,  cost: 1500, name: 'Грибной бог+',     icon: '🌌', desc: '+50% ко всему',         x: 1300, y: 300, reqPrestige: 10 }
		};
