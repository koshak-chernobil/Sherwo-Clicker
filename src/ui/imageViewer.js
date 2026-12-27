/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // --- Просмотр картинки ---
        let _currentZoom = 1;

        let _posX = 0;

        let _posY = 0;

        let _isDragging = false;

        let _dragStartX = 0;

        let _dragStartY = 0;

        let _dragStartPosX = 0;

        let _dragStartPosY = 0;

        let _hasDragged = false;


        const MIN_ZOOM = 0.5;

        const MAX_ZOOM = 5;


        function applyTransform() {
            let img = document.getElementById('imageViewerImg');
            if (!img) return;
            img.style.transform = `translate(${_posX}px, ${_posY}px) scale(${_currentZoom})`;
            
            // Курсор
            if (_currentZoom > 1) {
                img.style.cursor = _isDragging ? 'grabbing' : 'grab';
            } else {
                img.style.cursor = 'zoom-in';
            }
        }


        function resetZoom() {
            _currentZoom = 1;
            _posX = 0;
            _posY = 0;
            _isDragging = false;
            _hasDragged = false;
            applyTransform();
        }


        // --- ПЕРЕТАСКИВАНИЕ (МЫШЬ) ---
        let viewerImg = document.getElementById('imageViewerImg');
