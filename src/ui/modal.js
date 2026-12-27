/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

		
		// Том 12: своя модалка
        const customModal = document.getElementById('customModal');

        const customModalTitle = document.getElementById('customModalTitle');

        const customModalText = document.getElementById('customModalText');

        const customModalButtons = document.getElementById('customModalButtons');


        let modalQueue = [];

        let modalActive = false;


        function showModal(title, text, buttons) {
            // Том 4 fix: не даём очереди разрастаться
            if (modalQueue.length >= 5) {
                modalQueue = modalQueue.slice(-3); // оставляем последние 3
            }
            modalQueue.push({ title, text, buttons });
            if (!modalActive) processModalQueue();
        }


		function processModalQueue() {
            if (modalQueue.length === 0) {
                modalActive = false;
                customModal.classList.remove('active');
                return;
            }
            modalActive = true;
            let item = modalQueue.shift();
            customModalTitle.textContent = item.title;
            customModalText.textContent = item.text;
            customModalButtons.innerHTML = '';
            item.buttons.forEach(btn => {
                let b = document.createElement('button');
                b.className = `custom-modal-btn ${btn.color || ''}`;
                b.textContent = btn.text;
                b.onclick = () => {
                    customModal.classList.remove('active');
                    setTimeout(() => {
                        if (btn.action) btn.action();
                        processModalQueue();
                    }, 150);
                };
                customModalButtons.appendChild(b);
            });
            customModal.classList.add('active');
        }


        // Том 12 fix: принудительное закрытие модалки (для Esc)
        function forceCloseModal() {
            modalQueue = [];
            modalActive = false;
            customModal.classList.remove('active');
        }


        // Alert (одна кнопка ОК)
        function showAlert(title, text) {
            // Том 4 fix: не дублировать одинаковые алерты
            let last = modalQueue[modalQueue.length - 1];
            if (last && last.title === title && last.text === text) return;
            showModal(title, text, [
                { text: 'ОК', color: 'green', action: null }
            ]);
        }


        // Confirm (две кнопки)
        function showConfirm(title, text, onYes, onNo) {
            showModal(title, text, [
                { text: 'ОТМЕНА', color: 'red', action: onNo || null },
                { text: 'ОК', color: 'green', action: onYes || null }
            ]);
        }
