/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === ФОНЫ ===
        const BACKGROUNDS = [
            { file: 'assets/images/bg.png', name: 'Храм' },
            { file: 'assets/images/bg1.png', name: 'Спавн' },
            { file: 'assets/images/bg2.png', name: 'Техас' },
            { file: 'assets/images/bg3.png', name: 'Калькит' }
        ];

        function applyBackground() {
            const bg = safeImageUrl(normalizeAssetPath(settings.background)) || 'assets/images/bg.png';
            document.body.style.backgroundImage = `url('${bg}')`;
        }

        function renderBgPreviews() {
            let grid = document.getElementById('bgPreviewGrid');
            grid.innerHTML = '';
            BACKGROUNDS.forEach(bg => {
                let div = document.createElement('div');
                div.className = `bg-preview ${settings.background === bg.file ? 'selected' : ''}`;
                div.innerHTML = `
                    <img src="${bg.file}" alt="${bg.name}" style="cursor:zoom-in;" onclick="event.stopPropagation(); showImageViewer(this.src)" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23333%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2255%22 fill=%22%23666%22 font-size=%2212%22 text-anchor=%22middle%22%3E${bg.name}%3C/text%3E%3C/svg%3E'">
                    <div class="bg-name">${bg.name}</div>
                `;
                div.onclick = () => {
                    settings.background = bg.file;
                    saveSettings();
                    applyBackground();
                    renderBgPreviews();
                };
                grid.appendChild(div);
            });
            let customBg = safeImageUrl(settings.background);
            if (customBg && customBg.startsWith('data:')) {
                let div = document.createElement('div');
                div.className = 'bg-preview selected';
                div.innerHTML = `
                    <img src="${escapeHtml(customBg)}" alt="Свой фон" style="cursor:zoom-in;" onclick="event.stopPropagation(); showImageViewer(this.src)">
                    <div class="bg-name">Свой фон</div>
                `;
                grid.appendChild(div);
            }
        }
