/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // === DOM ===
        const scoreElement = document.getElementById('score');

        const mushroomScoreElement = document.getElementById('mushroomScore');

        const cpsElement = document.getElementById('cpsBox');

        const cpcElement = document.getElementById('cpcBox');

        const clickButton = document.getElementById('clickButton');

        const gameContainer = document.getElementById('gameContainer');

        const boostBox = document.getElementById('boostBox');

		// Том 6: тумблер автокликера
        const autoclickToggleBox = document.getElementById('autoclickToggleBox');

        const autoclickSwitch = document.getElementById('autoclickSwitch');

        const autoclickKnob = document.getElementById('autoclickKnob');

		// Том 20: тумблер автопокупки буста
        const autoBuyBoostToggleBox = document.getElementById('autoBuyBoostToggleBox');

        const autoBuyBoostSwitch = document.getElementById('autoBuyBoostSwitch');

        const autoBuyBoostKnob = document.getElementById('autoBuyBoostKnob');

        const boostTimer = document.getElementById('boostTimer');

        const boostDisplay = document.getElementById('boostDisplay');

        const xpDisplay = document.getElementById('xpDisplay');

        const nextXpDisplay = document.getElementById('nextXpDisplay');

        const levelRewardBtn = document.getElementById('levelRewardBtn');

        const prestigePointsDisplay = document.getElementById('prestigePointsDisplay');

        const mushroomPointsDisplay = document.getElementById('mushroomPointsDisplay');

        
        const shopModal = document.getElementById('shopModal');

        const questsModal = document.getElementById('questsModal');

        const skillTreeModal = document.getElementById('skillTreeModal');

        const upgradeTreeModal = document.getElementById('upgradeTreeModal');

        const achievementsModal = document.getElementById('achievementsModal');

        const prestigeModal = document.getElementById('prestigeModal');

        const mineModal = document.getElementById('mineModal');

        const catchModal = document.getElementById('catchModal');

        const settingsModal = document.getElementById('settingsModal');

		
		// Том 8: элементы профиля
        const profileModal = document.getElementById('profileModal');

        const profileAvatarBox = document.getElementById('profileAvatarBox');

        const profileAvatarImg = document.getElementById('profileAvatarImg');

        const profileAvatarEmpty = document.getElementById('profileAvatarEmpty');

        const profileAvatarInput = document.getElementById('profileAvatarInput');

        const profileBtn = document.getElementById('openProfileBtn');

        const profileBtnAvatar = document.getElementById('profileBtnAvatar');

        const profileBtnIcon = document.getElementById('profileBtnIcon');

        
        const buyClickBtn = document.getElementById('buyClickBtn');

        const clickCostText = document.getElementById('clickCostText');

        const clickPowerDisplay = document.getElementById('clickPowerDisplay');

        const buyAutoBtn = document.getElementById('buyAutoBtn');

        const autoCostText = document.getElementById('autoCostText');

        const autoPowerDisplay = document.getElementById('autoPowerDisplay');

		// Том 7: кнопки «МАКС»
        const buyClickMaxBtn = document.getElementById('buyClickMaxBtn');

        const clickMaxText = document.getElementById('clickMaxText');

        const buyAutoMaxBtn = document.getElementById('buyAutoMaxBtn');

        const autoMaxText = document.getElementById('autoMaxText');

        const buyBoostBtn = document.getElementById('buyBoostBtn');

        const buyArtifactClickBtn = document.getElementById('buyArtifactClickBtn');

        const artifactClickCostText = document.getElementById('artifactClickCostText');

        const artifactClickDisplay = document.getElementById('artifactClickDisplay');

        const buyArtifactAutoBtn = document.getElementById('buyArtifactAutoBtn');

        const artifactAutoCostText = document.getElementById('artifactAutoCostText');

        const artifactAutoDisplay = document.getElementById('artifactAutoDisplay');

        const buyArtifactClick2Btn = document.getElementById('buyArtifactClick2Btn');

        const artifactClick2CostText = document.getElementById('artifactClick2CostText');

        const artifactClick2Display = document.getElementById('artifactClick2Display');

        const buyArtifactAuto2Btn = document.getElementById('buyArtifactAuto2Btn');

        const artifactAuto2CostText = document.getElementById('artifactAuto2CostText');

        const artifactAuto2Display = document.getElementById('artifactAuto2Display');

        const buyArtifactAuto3Btn = document.getElementById('buyArtifactAuto3Btn');

        const artifactAuto3CostText = document.getElementById('artifactAuto3CostText');

        const artifactAuto3Display = document.getElementById('artifactAuto3Display');

        
        const lvlDisplay = document.getElementById('lvlDisplay');

        const prestigeDisplay = document.getElementById('prestigeDisplay');

        const prestigeBtn = document.getElementById('prestigeBtn');

        const questsContainer = document.getElementById('questsContainer');

        const skillTreeContainer = document.getElementById('skillTreeContainer');

        const treeContainer = document.getElementById('treeContainer');

        const treeInner = document.getElementById('treeInner');

        const achievementsContainer = document.getElementById('achievementsContainer');

        // Том 5: старые toast-элементы удалены, используем .notif-stack
        const prestigeCurrentScore = document.getElementById('prestigeCurrentScore');

        const prestigeCostDisplay = document.getElementById('prestigeCostDisplay');

        const prestigeNextDisplay = document.getElementById('prestigeNextDisplay');

        const doPrestigeBtn = document.getElementById('doPrestigeBtn');

        
        const mineGrid = document.getElementById('mineGrid');

        const mineScoreEl = document.getElementById('mineScore');

        const mineTimerEl = document.getElementById('mineTimer');

        const startMineBtn = document.getElementById('startMineBtn');


        const catchArea = document.getElementById('catchArea');

        const catchScoreEl = document.getElementById('catchScore');

        const catchTimerEl = document.getElementById('catchTimer');

        const startCatchBtn = document.getElementById('startCatchBtn');
