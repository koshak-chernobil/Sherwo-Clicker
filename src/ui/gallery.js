/* Sherwo Clicker — extracted tail script. */

// === ГЛОБАЛЬНЫЙ ПРОСМОТР АВАТАРОК ===
        document.addEventListener('click', (e) => {
            // Ищем ближайшую картинку с атрибутом data-view-image
            let target = e.target.closest('[data-view-image="true"]');
            if (target) {
                if (target.src) {
                    // ЖЕСТКО ОСТАНАВЛИВАЕМ КЛИК, чтобы он не дошел до карточки чата
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation(); 
                    
                    showImageViewer(target.src);
                }
            }
        }, true); // Перехват на фазе захвата — раньше карточки чата
