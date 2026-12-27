/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Главная — закрывает все модалки
        document.getElementById('mobileHomeBtn').addEventListener('click', () => {
            closeAllModals();
            setMobileNavActive('mobileHomeBtn');
        });


        // Профиль
        document.getElementById('mobileProfileBtn').addEventListener('click', () => {
            closeAllModals();
            renderProfile();
            profileModal.classList.add('active');
            setMobileNavActive('mobileProfileBtn');
        });


        // Мини-игры — хаб
        document.getElementById('mobileMinigamesBtn').addEventListener('click', () => {
            closeAllModals();
            document.getElementById('minigamesHubModal').classList.add('active');
            setMobileNavActive('mobileMinigamesBtn');
        });

        document.getElementById('closeMinigamesHubBtn').addEventListener('click', () => {
            document.getElementById('minigamesHubModal').classList.remove('active');
            setMobileNavActive('mobileHomeBtn');
        });


        // Магазин — хаб
        document.getElementById('mobileShopBtn').addEventListener('click', () => {
            closeAllModals();
            document.getElementById('shopHubModal').classList.add('active');
            setMobileNavActive('mobileShopBtn');
        });

        document.getElementById('closeShopHubBtn').addEventListener('click', () => {
            document.getElementById('shopHubModal').classList.remove('active');
            setMobileNavActive('mobileHomeBtn');
        });


        // Настройки — хаб
        document.getElementById('mobileSettingsBtn').addEventListener('click', () => {
            closeAllModals();
            document.getElementById('settingsHubModal').classList.add('active');
            setMobileNavActive('mobileSettingsBtn');
        });

        document.getElementById('closeSettingsHubBtn').addEventListener('click', () => {
            document.getElementById('settingsHubModal').classList.remove('active');
            setMobileNavActive('mobileHomeBtn');
        });


        // Мини-игры
        document.getElementById('hubMineBtn').addEventListener('click', () => {
            if (_p < 1 && !isDeveloper) { showAlert('🔒 ЗАКРЫТО', 'Нужно 1 перерождение.'); return; }
            hubOpen('minigamesHubModal', 'mineModal');
        });

        document.getElementById('hubCatchBtn').addEventListener('click', () => {
            if (_p < 1 && !isDeveloper) { showAlert('🔒 ЗАКРЫТО', 'Нужно 1 перерождение.'); return; }
            hubOpen('minigamesHubModal', 'catchModal');
        });

        document.getElementById('hubFocusBtn').addEventListener('click', () => {
            if (_p < 1 && !isDeveloper) { showAlert('🔒 ЗАКРЫТО', 'Нужно 1 перерождение.'); return; }
            hubOpen('minigamesHubModal', 'focusModal');
        });

        document.getElementById('hubCasinoBtn').addEventListener('click', () => hubOpen('minigamesHubModal', 'casinoModal'));

        document.getElementById('hubAchievementsBtn').addEventListener('click', () => hubOpen('minigamesHubModal', 'achievementsModal'));

        // Том 4: кнопка "Разработчики" убрана из хаба мини-игр — обработчик удалён

        // Магазин-хаб
        document.getElementById('hubShopBtn').addEventListener('click', () => hubOpen('shopHubModal', 'shopModal'));

        document.getElementById('hubUpgradeTreeBtn').addEventListener('click', () => {
            if (_p < 1 && !isDeveloper) { showAlert('🔒 ЗАКРЫТО', 'Нужно 1 перерождение.'); return; }
            hubOpen('shopHubModal', 'upgradeTreeModal');
        });

        document.getElementById('hubSkillTreeBtn').addEventListener('click', () => hubOpen('shopHubModal', 'skillTreeModal'));

        document.getElementById('hubPrestigeBtn').addEventListener('click', () => hubOpen('shopHubModal', 'prestigeModal'));

        document.getElementById('hubQuestsBtn').addEventListener('click', () => hubOpen('shopHubModal', 'questsModal'));

        // Настройки-хаб
        // Настройки-хаб
        document.getElementById('hubSettingsBtn').addEventListener('click', () => {
            hubOpen('settingsHubModal', 'settingsModal');
            renderSavedAccounts(); // Том 2.5: обновляем список аккаунтов
        });

        document.getElementById('hubCreditsBtn2').addEventListener('click', () => hubOpen('settingsHubModal', 'creditsModal'));


        // --- Том 3: запуск интервалов 2-го измерения ---
        startDim2Income();

        startDim2Punch();


        // Том 5 fix: обновление мобильной панели при ресайзе
        window.addEventListener('resize', () => {
            if (isMobile()) {
                document.body.classList.add('force-mobile');
            } else {
                document.body.classList.remove('force-mobile');
            }
            updateMobileEvoBtn();
            updateDim2Btns();
        });
