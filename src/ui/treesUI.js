/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Том 6: цена навыка растёт с уровнем
        function getSkillCost(skill) {
            // baseCost + floor(level / 2)
            // Например, baseCost 1: 1,1,2,2,3,3,4,4,...
            return skill.cost + Math.floor(skill.level / 2);
        }


        function renderSkillTree() {
            if (!skillTreeContainer) return;
            skillTreeContainer.innerHTML = '';
            for (let key in skills) {
                let s = skills[key];
                let isMaxed = s.level >= s.max;
                let cost = getSkillCost(s);
                let canAfford = _pp >= cost || isDeveloper;
                let node = document.createElement('div');
                node.className = `skill-node ${isMaxed ? 'maxed' : ''}`;
                node.innerHTML = `
                    <div class="skill-icon">${s.icon}</div>
                    <div class="skill-name">${s.name}</div>
                    <div class="skill-desc">${s.desc}</div>
                    <div class="skill-level">Ур. ${s.level}/${s.max}</div>
                    <div class="skill-cost">${isMaxed ? '★ МАКСИМУМ ★' : 'Цена: ' + cost + ' очк.'}</div>
                `;
                if (!isMaxed && canAfford) {
                    node.onclick = () => {
                        let c = getSkillCost(s);
                        if (_pp >= c || isDeveloper) {
                            if (!isDeveloper) _pp -= c;
                            s.level++;
                            playSound('buy');
                            updateUI();
                            saveGame();
                            renderSkillTree();
                        }
                    };
                }
                skillTreeContainer.appendChild(node);
            }
        }


        let treeX = 0, treeY = 0, treeScale = 1;

        let isDragging = false, dragStartX = 0, dragStartY = 0;


		function renderUpgradeTree() {
			if (!treeInner) return;
			treeInner.innerHTML = '';
			for (let key in upgrades) {
				let u = upgrades[key];
				let isMaxed = u.level >= u.max;
				let canAfford = _ms >= u.cost || isDeveloper;
				let isUnlocked = _p >= u.reqPrestige || isDeveloper;
		
				let node = document.createElement('div');
				node.className = `tree-node ${isMaxed ? 'maxed' : ''} ${!isUnlocked ? 'locked' : ''}`;
				node.style.left = u.x + 'px';
				node.style.top = u.y + 'px';
		
				if (isUnlocked) {
					node.innerHTML = `
						<div class="tree-icon">${u.icon}</div>
						<div class="tree-name">${u.name}</div>
						<div class="tree-desc">${u.desc}</div>
						<div class="tree-level">Ур. ${u.level}/${u.max}</div>
						<div class="tree-cost">${isMaxed ? '★ МАКСИМУМ ★' : Math.round(u.cost * getPriceMultiplier()) + ' 🍄'}</div>
						${!isMaxed ? `
							<div class="tree-buy-btn">КУПИТЬ</div>
							<div class="tree-max-btn">КУПИТЬ ПОЛНОСТЬЮ</div>
						` : ''}
					`;
					// Том 7: обычная покупка (1 уровень)
					let buyBtn = node.querySelector('.tree-buy-btn');
					if (buyBtn && !isMaxed) {
						buyBtn.addEventListener('click', (e) => {
							e.stopPropagation();
							let realCost = Math.round(u.cost * getPriceMultiplier());
							if (_ms >= realCost || isDeveloper) {
								if (!isDeveloper) _ms -= realCost;
								u.level++;
								playSound('buy');
								updateUI();
								saveGame();
								renderUpgradeTree();
							}
						});
					}
					// Том 7: кнопка «КУПИТЬ ПОЛНОСТЬЮ»
					let maxBtn = node.querySelector('.tree-max-btn');
					if (maxBtn && !isMaxed) {
						maxBtn.addEventListener('click', (e) => {
							e.stopPropagation();
							// Считаем, сколько можно купить
							let count = 0;
							let balance = _ms;
							let cost = u.cost;
							while (balance >= Math.round(cost * getPriceMultiplier()) && u.level + count < u.max) {
								balance -= Math.round(cost * getPriceMultiplier());
								count++;
								cost = cost;
							}
							if (count === 0 && !isDeveloper) return;
							let toBuy = isDeveloper ? (u.max - u.level) : count;
							for (let i = 0; i < toBuy; i++) {
								let realCost = Math.round(u.cost * getPriceMultiplier());
								if (_ms < realCost && !isDeveloper) break;
								if (!isDeveloper) _ms -= realCost;
								u.level++;
							}
							updateUI();
							saveGame();
							renderUpgradeTree();
						});
					}
				} else {
					node.innerHTML = `
						<div class="tree-icon">🔒</div>
						<div class="tree-name" style="color:#ffaa00;">${u.name}</div>
						<div class="tree-desc" style="color:#ff5555;">Нужно ${u.reqPrestige} перерождений</div>
						<div class="tree-level" style="color:#666;">Ур. 0/${u.max}</div>
						<div class="tree-cost" style="color:#666;">${u.cost} 🍄</div>
					`;
				}
				treeInner.appendChild(node);
			}
			// ... остальная часть функции (links, applyTreeTransform) без изменений
			const links = [
				['clickBoost', 'autoBoost'], ['autoBoost', 'discountBoost'],
				['clickBoost', 'mineSpeed'], ['autoBoost', 'mineReward'],
				['mineSpeed', 'clickBoost2'], ['mineReward', 'autoBoost2'],
				['clickBoost2', 'globalBoost'], ['autoBoost2', 'globalBoost'],
				['discountBoost', 'catchSpeed'], ['catchSpeed', 'catchReward'],
				['catchReward', 'goldChance'], ['goldChance', 'prestigeBoost'],
				['globalBoost', 'clickBoost3'], ['globalBoost', 'autoBoost3'],
				['clickBoost3', 'discountBoost2'], ['autoBoost3', 'discountBoost2'],
				['prestigeBoost', 'godMode'], ['discountBoost2', 'godMode']
			];
			links.forEach(([a, b]) => {
				let na = upgrades[a], nb = upgrades[b];
				if (!na || !nb) return;
				let x1 = na.x + 65, y1 = na.y + 50;
				let x2 = nb.x + 65, y2 = nb.y + 50;
				let dx = x2 - x1, dy = y2 - y1;
				let length = Math.sqrt(dx * dx + dy * dy);
				let angle = Math.atan2(dy, dx) * 180 / Math.PI;
				let line = document.createElement('div');
				line.className = 'tree-line';
				line.style.left = x1 + 'px';
				line.style.top = y1 + 'px';
				line.style.width = length + 'px';
				line.style.transform = `rotate(${angle}deg)`;
				treeInner.appendChild(line);
			});
            // Если это первый запуск или мы хотим сбросить вид — центрируем
            if (treeScale === 1) {
                treeX = 0;
                treeY = 0;
            }
            applyTreeTransform();
		}


        function applyTreeTransform() {
            // Вычисляем центр контейнера (видимой области)
            let containerCenterX = treeContainer.clientWidth / 2;
            let containerCenterY = treeContainer.clientHeight / 2;
            
            // Центр нашей большой сетки (3000x3000)
            let gridCenter = 1500;

            // Чтобы центр сетки оказался в центре контейнера, нужно сдвинуть её на разницу
            // И учесть текущее смещение (treeX, treeY), которое задает пользователь
            let offsetX = containerCenterX - gridCenter;
            let offsetY = containerCenterY - gridCenter;

            treeInner.style.transform = `translate(${treeX + offsetX}px, ${treeY + offsetY}px) scale(${treeScale})`;
        }


        // === Том 5: Touch-управление деревом (зум в центре, оптимизировано) ===
        let touchStartX = 0, touchStartY = 0;

        let touchStartDist = 0, touchStartScale = 1;

        let touchMode = null;

        let _pendingTransform = false;


        function getTouchDist(t1, t2) {
            let dx = t1.clientX - t2.clientX;
            let dy = t1.clientY - t2.clientY;
            return Math.sqrt(dx * dx + dy * dy);
        }


        // Оптимизация: применяем трансформацию через requestAnimationFrame
        function scheduleTreeTransform() {
            if (_pendingTransform) return;
            _pendingTransform = true;
            requestAnimationFrame(() => {
                _pendingTransform = false;
                applyTreeTransform();
            });
        }


        // Том 5: кнопки зума (зум в центре — это удобнее для тапа)
        function zoomTree(delta) {
            let newScale = Math.min(2, Math.max(0.3, treeScale + delta));
            let dx = 0, dy = 0;
            treeX = (treeX - dx) * (newScale / treeScale) + dx;
            treeY = (treeY - dy) * (newScale / treeScale) + dy;
            treeScale = newScale;
            applyTreeTransform();
        }
