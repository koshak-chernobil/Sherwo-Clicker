/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ПУНКТ 3: ПОКУПКА ОСОБЫХ ТОВАРОВ
        // ============================================
        document.getElementById('buySpecialBoostBtn').addEventListener('click', () => {
            let cost = 1000000;
            if (_s >= cost || isDeveloper) {
                if (!isDeveloper) _s -= cost;
                // Добавляем 1 час (3600000 мс) к таймеру
                _specialBoostTimer += 3600000; 
                playSound('buy');
                updateUI();
                saveGame();
                showAlert('⚡ БУСТЕР КУПЛЕН', 'Доход увеличен на 10% на 1 час!');
            }
        });


        document.getElementById('buySpecialMagnetBtn').addEventListener('click', () => {
            let cost = 5000000;
            if (_s >= cost || isDeveloper) {
                if (!isDeveloper) _s -= cost;
                // Добавляем 1 час (3600000 мс) к таймеру
                _specialMagnetTimer += 3600000; 
                playSound('buy');
                updateUI();
                saveGame();
                showAlert('🧲 МАГНИТ КУПЛЕН', 'Шанс золотого гриба увеличен на 1 час!');
            }
        });


        treeContainer.addEventListener('mousedown', (e) => {
            if (e.target.closest('.tree-node')) return;
            isDragging = true;
            dragStartX = e.clientX - treeX;
            dragStartY = e.clientY - treeY;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            treeX = e.clientX - dragStartX;
            treeY = e.clientY - dragStartY;
            applyTreeTransform();
        });

        window.addEventListener('mouseup', () => { isDragging = false; });

        treeContainer.addEventListener('wheel', (e) => {
            e.preventDefault();
            let delta = e.deltaY > 0 ? -0.1 : 0.1;
            let newScale = Math.min(2, Math.max(0.3, treeScale + delta));

            // Зум ПОД КУРСОРОМ (как в редакторах)
            let rect = treeContainer.getBoundingClientRect();
            let mouseX = e.clientX - rect.left;   // координата курсора внутри контейнера
            let mouseY = e.clientY - rect.top;
            let containerCenterX = rect.width / 2;
            let containerCenterY = rect.height / 2;

            // Смещение курсора относительно центра (в пикселях экрана)
            let dx = mouseX - containerCenterX;
            let dy = mouseY - containerCenterY;

            // Пересчитываем смещение так, чтобы точка под курсором осталась на месте
            treeX = (treeX - dx) * (newScale / treeScale) + dx;
            treeY = (treeY - dy) * (newScale / treeScale) + dy;

            treeScale = newScale;
            applyTreeTransform();
        }, { passive: false });


        treeContainer.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                // Один палец — drag
                touchMode = 'drag';
                touchStartX = e.touches[0].clientX - treeX;
                touchStartY = e.touches[0].clientY - treeY;
            } else if (e.touches.length === 2) {
                // Два пальца — pinch
                touchMode = 'pinch';
                touchStartDist = getTouchDist(e.touches[0], e.touches[1]);
                touchStartScale = treeScale;
            }
        }, { passive: false });


        treeContainer.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (touchMode === 'drag' && e.touches.length === 1) {
                treeX = e.touches[0].clientX - touchStartX;
                treeY = e.touches[0].clientY - touchStartY;
                scheduleTreeTransform(); // ← оптимизация
            } else if (touchMode === 'pinch' && e.touches.length === 2) {
                let dist = getTouchDist(e.touches[0], e.touches[1]);
                let ratio = dist / touchStartDist;
                let newScale = Math.min(2, Math.max(0.3, touchStartScale * ratio));

                // Зум всегда относительно ЦЕНТРА видимой области модалки
                let dx = 0, dy = 0;
                treeX = (treeX - dx) * (newScale / treeScale) + dx;
                treeY = (treeY - dy) * (newScale / treeScale) + dy;

                treeScale = newScale;
                scheduleTreeTransform(); // ← оптимизация
            }
        }, { passive: false });


        treeContainer.addEventListener('touchend', (e) => {
            if (e.touches.length === 0) touchMode = null;
        });


        document.getElementById('treeZoomInBtn').addEventListener('click', () => zoomTree(0.1));

        document.getElementById('treeZoomOutBtn').addEventListener('click', () => zoomTree(-0.1));

        document.getElementById('treeZoomResetBtn').addEventListener('click', () => {
            treeX = 0; 
            treeY = 0; 
            treeScale = 1;
            applyTreeTransform();
        });
