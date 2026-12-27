/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        function createFloatingText(event, value, color) {
            const textElement = document.createElement('div');
            textElement.classList.add('floating-text');
            textElement.textContent = value; textElement.style.color = color;
            // Том 2 fix: координаты строго от курсора (position:fixed = экранные координаты)
            textElement.style.position = 'fixed';
            textElement.style.left = `${event.clientX}px`;
            textElement.style.top  = `${event.clientY}px`;
            textElement.style.zIndex = '100';
            document.body.appendChild(textElement);
            setTimeout(() => textElement.remove(), 500);
        }


        // Том 1: ограничение партиклов
        let _lastParticleTime = 0;

        function spawnParticles(event) {
            if (!settings.particles) return;
            // Не спавним чаще, чем раз в 80 мс (защита от лагов при быстрых кликах)
            let now = Date.now();
            if (now - _lastParticleTime < 80) return;
            _lastParticleTime = now;

            // Уменьшили количество с 12 до 5
            for (let i = 0; i < 5; i++) {
                const p = document.createElement('div');
                p.classList.add('mc-particle');
                p.style.left = `${event.clientX}px`; p.style.top = `${event.clientY}px`;
                document.body.appendChild(p);
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 4 + 1.5;
                let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed - 2;
                let px = event.clientX, py = event.clientY;
                const interval = setInterval(() => {
                    vy += 0.35; px += vx; py += vy;
                    p.style.left = `${px}px`; p.style.top = `${py}px`;
                    const s = parseFloat(p.style.width) || 8;
                    if (s > 1.5) { p.style.width = `${s - 0.4}px`; p.style.height = `${s - 0.4}px`; }
                    else { clearInterval(interval); p.remove(); }
                }, 30);
                setTimeout(() => { clearInterval(interval); p.remove(); }, 500);
            }
        }
