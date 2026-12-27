/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === НАСТРОЙКИ ===
        let autoClickUnlocked = false;

        let settings = {
            volumeSfx: 0.5,
            volumeMusic: 0.5,
            particles: true,
            autoClick: false,
            autoBuyBoost: false,
            background: 'assets/images/bg.png',
            musicTrack: 0,
			youtubeUrl: '',
            lastOnline: 0
        };

        let isDeveloper = false;

				let activeMode = 'normal';

		
		// Том 8: аватар игрока (base64)
        let userAvatar = '';

        let userCreatedAt = 0;

        let userSelectedBadge = 0;


        function loadSettings() {
            let s = getCookie('settings');
            if (s) { try { settings = { ...settings, ...JSON.parse(s) }; } catch(e) {} }
            settings.background = normalizeAssetPath(settings.background);
            let d = getCookie('isDeveloper');
            if (d === 'true') { isDeveloper = true; document.getElementById('devBadge').classList.add('active'); }
            document.getElementById('volumeSfx').value = settings.volumeSfx * 100;
            document.getElementById('volumeMusic').value = settings.volumeMusic * 100;
            document.getElementById('particlesToggle').checked = settings.particles;
            // ПУНКТ 9: Чекбокс удален, проверка не нужна
            applyBackground();
            // Том 20: обновляем тумблер автопокупки буста
            setTimeout(updateAutoBuyBoostUI, 100);
        }

        function saveSettings() { setCookie('settings', JSON.stringify(settings)); setCookie('isDeveloper', isDeveloper); }


        // === ПЕРЕМЕННЫЕ ===
        let _s = 0, _cp = 1, _ac = 0, _l = 1, _xp = 0, _nx = 10000;

        // Том 11 fix: штамп админской правки (объявлен здесь, чтобы не было TDZ)
        let _adminEditStamp = 0;

        // Том 11+12 fix: флаг подписки на реальное время
        let _saveWatchStarted = false;

        // Флаг: данные с сервера загружены
        let _isLoadedFromServer = false;

        let _p = 0, _pp = 0, _tc = 0, _clr = 0;

        let _ucc = 10, _uac = 50, _acc = 25000, _aac = 50000;

        let _acc2 = 500000, _aac2 = 1000000, _aac3 = 5000000;

        let _ba = false, _btl = 0, _lct = 0;

        let _acm = 1, _aam = 1;

        let _hac = false, _haa = false, _hac2 = false, _haa2 = false, _haa3 = false;

        let _ms = 0, _mc = 0, _ma = false, _mtl = 0, _msc = 0;

        let _cc = 0, _ct = 0, _ca = false, _catchCooldown = 0;

        let _autoClickInterval = null;

        let _mineInterval = null;

        let _mineSpawnTimeout = null;

        let _catchInterval = null;

        let _catchSpawnTimeout = null;

        // Том 21: переменные Фокусов Типичного
        let _focusScore = 0;

        let _focusBest = 0;

        let _focusTotal = 0;

        
        // Таймеры для особых товаров (в миллисекундах)
        let _specialBoostTimer = 0;

        let _specialMagnetTimer = 0;

        let _focusActive = false;

        let _focusTimer = 0;

        let _focusPlayerX = 50;

        let _focusCooldown = 0;

        let _focusInterval = null;

        let _focusMoveInterval = null;

        let _focusSpawnTimeout = null;

        let _focusObjects = [];

        let _focusSpawnDelay = 900;

        let _focusMoveDir = 0;

        let _focusMoveTick = null;

        // Том 8: плавное движение игрока
        let _focusTargetDir = 0;

        let _focusPhysicsTick = null;


        // Том 2: Эволюция
        let _evo = 0;

        let _dia = 0;


        // Том 3: Второе измерение
        let _dim2Count = 0;

        let _dim2Up1 = 0;

        let _dim2Up2 = 0;

        let _dim2Up3 = 0;

        let _dim2Interval = null;

        let _dim2PunchInterval = null;

        let _dim2PunchIndex = 0;


        // Финальное обновление: счётчики для квестов, достижений и статистики
        let _focusGames = 0;

        let _abyssRuns = 0;

        let _abyssDiamonds = 0;

        let _upgraderPlays = 0;

        let _dim2Diamonds = 0;

        // Время в игре (секунды)
        let _playTime = 0;

        // Ежедневная награда: серия и время последнего получения
        let _dailyStreak = 0;

        let _dailyLastClaim = 0;


        // Том 11: Казино
        let _casinoGame = 'coin';

        let _casinoCurrency = 'cha';

        let _casinoChoice = null;

        let _casinoLocked = false;

        let _casinoSpins = 0;

        let _casinoWins = 0;

        let _casinoLosses = 0;

        // Том 17: динамический шанс (30–60%)
        let _casinoLossStreak = 0;

        let _casinoWinStreak = 0;
