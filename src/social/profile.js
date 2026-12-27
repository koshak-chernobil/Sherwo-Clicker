/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */

		
		// ============================================
        // ТОМ 8: ПРОФИЛЬ
        // ============================================

        function formatDate(ts) {
            if (!ts) return '—';
            let d = new Date(ts);
            let pad = (n) => String(n).padStart(2, '0');
            return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
        }


        // Бадж, который реально выдан. selected_badge можно записать в базу
        // вручную, поэтому показываем только выданный.
        function getActiveBadgeNumber() {
            let n = parseInt(userSelectedBadge, 10) || 0;
            if (n < 1 || !Array.isArray(badgesUnlocked) || !badgesUnlocked.includes(n)) return 0;
            return n;
        }


        function renderProfile() {
            let user = window.fbGetUser ? window.fbGetUser() : null;
            if (!user) return;

            let nick = user.displayName || user.email.split('@')[0];
            let activeBadge = typeof getActiveBadgeNumber === 'function' ? getActiveBadgeNumber() : 0;
            let badgeHtml = '';
            if (activeBadge > 0) {
                badgeHtml = `<img src="assets/images/badge${activeBadge}.png" class="user-badge-icon" onerror="this.style.display='none'">`;
            }
            document.getElementById('profileNickname').innerHTML = badgeHtml + escapeHtml(nick);
            document.getElementById('profileEmail').textContent = user.email;
            document.getElementById('profileCreatedAt').textContent = formatDate(userCreatedAt);

            // Аватар
            let safeAvatar = safeImageUrl(userAvatar);
            if (safeAvatar) {
                profileAvatarImg.src = safeAvatar;
                profileAvatarBox.classList.add('has-avatar');
                // Том 8: аватар на кнопке профиля
                profileBtnAvatar.src = safeAvatar;
                profileBtn.classList.add('has-avatar');
            } else {
                profileAvatarBox.classList.remove('has-avatar');
                profileBtn.classList.remove('has-avatar');
            }

            // Статистика
            document.getElementById('statClicks').textContent = _tc.toLocaleString();
            document.getElementById('statScore').textContent = Math.floor(_s).toLocaleString();
            document.getElementById('statMushrooms').textContent = _ms.toLocaleString();
            document.getElementById('statPrestige').textContent = _p;
            document.getElementById('statLevel').textContent = _l;
            document.getElementById('statEvolution').textContent = _evo === 0 ? 'Нет' : EVOLUTIONS[_evo - 1].name;
            document.getElementById('statDiamonds').textContent = _dia.toLocaleString();
            let achCount = achievements.filter(a => a.unlocked).length;
            document.getElementById('statAchievements').textContent = `${achCount}/${achievements.length}`;
            document.getElementById('statChaPerHour').textContent = (getAutoPower() * 3600).toLocaleString();
            let set = (id, value) => { let el = document.getElementById(id); if (el) el.textContent = value; };
            set('statClickPower', getClickPower().toLocaleString());
            set('statFactories', _ac.toLocaleString());
            set('statCasinoSpins', _casinoSpins.toLocaleString());
            set('statCasinoWins', _casinoWins.toLocaleString());
            set('statFocusBest', _focusBest.toLocaleString());
            set('statAbyssRuns', _abyssRuns.toLocaleString());
            set('statUpgraderPlays', _upgraderPlays.toLocaleString());
            set('statBadges', `${badgesUnlocked.length}/${BADGE_COUNT}`);
            set('statDailyStreak', `${_dailyStreak} дн.`);
            set('statPlayTime', formatPlayTime(_playTime));
        }

        function formatPlayTime(seconds) {
            seconds = Math.max(0, Math.floor(seconds || 0));
            let h = Math.floor(seconds / 3600);
            let m = Math.floor((seconds % 3600) / 60);
            if (h > 0) return `${h} ч ${m} мин`;
            if (m > 0) return `${m} мин`;
            return `${seconds} сек`;
        }


        // === ТОМ 8: БАДЖИ ===
        const BADGE_COUNT = 20;

        let badgesUnlocked = [];

        
        function renderBadgeGrid() {
            let grid = document.getElementById('badgeGrid');
            if (!grid) return;
            grid.innerHTML = '';
            let countEl = document.getElementById('badgeCount');
            if (countEl) countEl.textContent = `Выдано: ${badgesUnlocked.length} из ${BADGE_COUNT}`;
            for (let i = 1; i <= BADGE_COUNT; i++) {
                let div = document.createElement('div');
                div.style.cssText = 'width: 64px; height: 64px; border: 3px solid #000; background: #1a1c1e; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative;';
                let isUnlocked = badgesUnlocked.includes(i);
                let isSelected = getActiveBadgeNumber() === i;
                if (isSelected) div.style.borderColor = '#55ff55';
                if (!isUnlocked) div.style.opacity = '0.3';
                div.title = isUnlocked ? `Бадж №${i}` : `Бадж №${i} — не выдан`;
                div.innerHTML = `<img src="assets/images/badge${i}.png" style="width: 48px; height: 48px; object-fit: contain; image-rendering: pixelated;" onerror="this.style.display='none'">`;
                if (!isUnlocked) {
                    let lock = document.createElement('div');
                    lock.textContent = '🔒';
                    lock.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 1.5rem;';
                    div.appendChild(lock);
                }
                div.onclick = () => {
                    if (!isUnlocked) return;
                    userSelectedBadge = i;
                    if (window.fbSaveBadge) window.fbSaveBadge(i);
                    renderBadgeGrid();
                    let user = window.fbGetUser();
                    if (user) updateAccountUI(user);
                    renderProfile();
                };
                grid.appendChild(div);
            }
        }

        // Снять выбранный бадж
        function clearSelectedBadge() {
            userSelectedBadge = 0;
            if (window.fbSaveBadge) window.fbSaveBadge(0);
            renderBadgeGrid();
            let user = window.fbGetUser ? window.fbGetUser() : null;
            if (user) updateAccountUI(user);
            renderProfile();
        }
