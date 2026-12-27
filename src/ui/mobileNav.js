/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // ============================================
        // ТОМ 10: МОБИЛЬНАЯ НАВИГАЦИЯ
        // ============================================

        function isMobile() {
            return window.matchMedia('(max-width: 955px)').matches;
        }


        // Переключение активной кнопки панели
        function setMobileNavActive(btnId) {
            document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.remove('active'));
            let el = document.getElementById(btnId);
            if (el) el.classList.add('active');
        }


        // Закрыть все модалки (кроме кастомной)
        function closeAllModals() {
            document.querySelectorAll('.modal-overlay.active').forEach(m => {
                if (m.id !== 'customModal') m.classList.remove('active');
            });
        }


        // Том 4: умное закрытие модалки — на телефоне возвращает в хаб
        function closeModalSmart(modalId, hubId) {
            let modal = document.getElementById(modalId);
            if (modal) modal.classList.remove('active');
            if (isMobile() && hubId) {
                let hub = document.getElementById(hubId);
                if (hub) hub.classList.add('active');
            }
        }


        // Открытие модалок из хабов
        function hubOpen(hubId, targetModal) {
            closeAllModals();
            if (targetModal === 'shopModal') shopModal.classList.add('active');
            else if (targetModal === 'upgradeTreeModal') { upgradeTreeModal.classList.add('active'); renderUpgradeTree(); }
            else if (targetModal === 'skillTreeModal') { skillTreeModal.classList.add('active'); renderSkillTree(); }
            else if (targetModal === 'prestigeModal') { prestigeModal.classList.add('active'); updateUI(); }
            else if (targetModal === 'questsModal') { questsModal.classList.add('active'); renderQuests(); startQuestTimer(); }
            else if (targetModal === 'mineModal') { mineModal.classList.add('active'); initMine(); }
            else if (targetModal === 'catchModal') { catchModal.classList.add('active'); initCatch(); }
            else if (targetModal === 'focusModal') { focusModal.classList.add('active'); initFocus(); }
            else if (targetModal === 'casinoModal') { casinoModal.classList.add('active'); casinoSetGame('coin'); casinoUpdateBalance(); }
            else if (targetModal === 'achievementsModal') { achievementsModal.classList.add('active'); renderAchievements(); }
            else if (targetModal === 'creditsModal') { creditsModal.classList.add('active'); }
            else if (targetModal === 'settingsModal') { settingsModal.classList.add('active'); renderBgPreviews(); }
        }


        // Том 2: показ мобильной кнопки эволюции
        function updateMobileEvoBtn() {
            let btn = document.getElementById('openEvolutionMobileBtn');
            if (!btn) return;
            btn.style.display = isMobile() ? 'block' : 'none';
        }


        // Том 3: показ кнопки 2-го измерения
        function updateDim2Btns() {
            let pcBtn = document.getElementById('openDim2Btn');
            let mobBtn = document.getElementById('openDim2MobileBtn');
            let unlocked = _evo >= 4;
            if (pcBtn) pcBtn.style.display = unlocked ? 'block' : 'none';
            if (mobBtn) mobBtn.style.display = (unlocked && isMobile()) ? 'block' : 'none';
        }


        // Обновление аватарки в нижней панели
        function updateMobileNavAvatar() {
            let btn = document.getElementById('mobileProfileBtn');
            let img = document.getElementById('mobileNavAvatar');
            let icon = document.getElementById('mobileNavProfileIcon');
            if (!btn || !img) return;
            if (userAvatar) {
                img.src = userAvatar;
                btn.classList.add('has-avatar');
            } else {
                btn.classList.remove('has-avatar');
            }
        }
