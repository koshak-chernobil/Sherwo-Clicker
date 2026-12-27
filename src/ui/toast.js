/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === УВЕДОМЛЕНИЕ О КВЕСТЕ ===
        function showQuestToast(q) {
            // Том 5: через новую систему уведомлений
            if (typeof showNotif === 'function') {
                let title = '✅ Задание выполнено!';
                let text = `${q.type || ''}: +${q.rewardScore} Чачи, +${q.rewardXp} XP`;
                
                // Проверка: если такое же уведомление уже висит — не показываем
                let stack = document.getElementById('notifStack');
                if (stack) {
                    let existing = Array.from(stack.children).find(el => {
                        let titleEl = el.querySelector('.notif-title');
                        let textEl = el.querySelector('.notif-text');
                        return titleEl && titleEl.textContent === title && textEl && textEl.textContent === text;
                    });
                    if (existing) return; // Уже висит — выходим
                }
                
                showNotif({
                    type: 'quest',
                    icon: '✅',
                    title: title,
                    text: text
                });
            }
        }


        // ============================================
        // ТОМ 5: УВЕДОМЛЕНИЯ (SWIPE TOASTS)
        // ============================================
        const notifStack = document.getElementById('notifStack');

        const NOTIF_MAX = 4;

        const NOTIF_LIFETIME = 6000;

        let _notifQueue = [];

        let _notifActiveCount = 0;


        // Типы: 'friend' | 'gift' | 'system'
        function showNotif(opts) {
            if (!notifStack) return;
            let { type, icon, title, text, badge, onClick } = opts;
            if (!icon) icon = '🔔';
            if (!type) type = 'system';

            // Очередь — не более NOTIF_MAX на экране
            if (_notifActiveCount >= NOTIF_MAX) {
                _notifQueue.push(opts);
                return;
            }

            let el = document.createElement('div');
            el.className = 'notif-toast notif-' + type;
            el.innerHTML = `
                <div class="notif-icon">${icon}</div>
                <div class="notif-body">
                    <div class="notif-title">${escapeHtml(title || '')}</div>
                    <div class="notif-text">${escapeHtml(text || '')}</div>
                </div>
                ${badge ? `<div class="notif-badge">${badge}</div>` : ''}
            `;
            notifStack.appendChild(el);
            _notifActiveCount++;

            // --- Свайп-скрытие (мышь + тач) ---
            let startX = 0, startY = 0, curX = 0, curY = 0;
            let dragging = false;
            let startTime = 0;

            function onDown(clientX, clientY) {
                startX = clientX; startY = clientY;
                curX = clientX; curY = clientY;
                dragging = true;
                startTime = Date.now();
                el.style.transition = 'none';
            }
            function onMove(clientX, clientY) {
                if (!dragging) return;
                curX = clientX; curY = clientY;
                let dx = curX - startX;
                let dy = curY - startY;
                // Если движение больше по горизонтали — свайп в сторону
                if (Math.abs(dx) > Math.abs(dy)) {
                    el.style.transform = `translateX(${dx}px)`;
                    el.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / 250));
                } else {
                    el.style.transform = `translateY(${dy}px)`;
                    el.style.opacity = String(Math.max(0, 1 - Math.abs(dy) / 200));
                }
            }
            function onUp() {
                if (!dragging) return;
                dragging = false;
                let dx = curX - startX;
                let dy = curY - startY;
                let dt = Date.now() - startTime;
                let velocityX = Math.abs(dx) / Math.max(1, dt);
                let velocityY = Math.abs(dy) / Math.max(1, dt);

                // Свайп вправо
                if (dx > 80 || (velocityX > 0.5 && dx > 30)) {
                    hideNotif(el, 'right');
                }
                // Свайп влево
                else if (dx < -80 || (velocityX > 0.5 && dx < -30)) {
                    hideNotif(el, 'left');
                }
                // Свайп вверх
                else if (dy < -60 || (velocityY > 0.5 && dy < -20)) {
                    hideNotif(el, 'up');
                }
                // Возврат на место
                else {
                    el.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
                    el.style.transform = '';
                    el.style.opacity = '1';
                }
            }

            el.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
            el.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });

            window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
            window.addEventListener('touchmove', (e) => {
                if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });

            window.addEventListener('mouseup', onUp);
            window.addEventListener('touchend', onUp);
            window.addEventListener('touchcancel', onUp);

            // Клик (если не свайпали) — открываем
            el.addEventListener('click', (e) => {
                let dx = curX - startX;
                let dy = curY - startY;
                if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return; // был свайп
                if (onClick) onClick();
                hideNotif(el, 'right');
            });

            // Автоскрытие
            el._notifTimer = setTimeout(() => hideNotif(el, 'up'), NOTIF_LIFETIME);
        }


        function hideNotif(el, dir) {
            if (!el || el._hidden) return;
            el._hidden = true;
            if (el._notifTimer) clearTimeout(el._notifTimer);
            el.classList.add('notif-hide-' + dir);
            setTimeout(() => {
                if (el.parentNode) el.parentNode.removeChild(el);
                _notifActiveCount--;
                // Достаём из очереди
                if (_notifQueue.length > 0) {
                    let next = _notifQueue.shift();
                    showNotif(next);
                }
            }, 300);
        }
