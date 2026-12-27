const CACHE_NAME = 'sherwo-cache-v4-end';
const urlsToCache = [
    './assets/images/iconsc.png',
    './manifest.json',
    './src/styles/base.css',
    './src/styles/layout.css',
    './src/styles/components.css',
    './src/styles/screens/custom-modal.css',
    './src/styles/screens/casino.css',
    './src/styles/screens/evolution.css',
    './src/styles/screens/dimension2.css',
    './src/styles/screens/mobile.css',
    './src/styles/screens/social.css',
    './src/styles/screens/dailyReward.css',
    './src/styles/animations.css',
    './assets/images/mushroom.png',
    './assets/images/pixdiam.png',
    './assets/images/honeybottl.png',
    './src/data/skills.js',
    './src/data/upgradeTree.js',
    './src/data/achievements.js',
    './src/data/quests.js',
    './src/data/evolutions.js',
    './src/core/config.js',
    './src/core/state.js',
    './src/core/formulas.js',
    './src/core/storage.js',
    './src/platform/backgrounds.js',
    './src/platform/sound.js',
    './src/systems/modes.js',
    './src/systems/prestige.js',
    './src/systems/quests.js',
    './src/systems/offline.js',
    './src/systems/progression.js',
    './src/systems/dailyReward.js',
    './src/systems/achievements.js',
    './src/systems/shop.js',
    './src/systems/sync.js',
    './src/systems/clicker.js',
    './src/systems/autoclicker.js',
    './src/systems/evolutions.js',
    './src/systems/dimension2.js',
    './src/ui/dom.js',
    './src/ui/modal.js',
    './src/ui/hud.js',
    './src/ui/questsUI.js',
    './src/ui/toast.js',
    './src/ui/treesUI.js',
    './src/ui/settingsUI.js',
    './src/ui/mobileNav.js',
    './src/ui/imageViewer.js',
    './src/ui/evolutionUI.js',
    './src/ui/dimension2UI.js',
    './src/social/auth.js',
    './src/social/profile.js',
    './src/social/friends.js',
    './src/minigames/mine.js',
    './src/minigames/catch.js',
    './src/minigames/abyss.js',
    './src/minigames/focus.js',
    './src/minigames/upgrader.js',
    './src/minigames/casino.js',
    './src/init/core.js',
    './src/init/ui.js',
    './src/init/shop-trees.js',
    './src/init/minigames.js',
    './src/init/game.js',
    './src/init/dailyReward.js',
    './src/init/auth-modes.js',
    './src/init/mobile.js',
    './src/init/friends.js',
    './src/main.js',
    './src/platform/pwa.js',
    './src/ui/gallery.js',
    './src/platform/discordRpc.js',
    './src/systems/shopTabs.js',
    './src/platform/firebase/index.js',
    './assets/images/Icon.png',
    './assets/images/badge1.png',
    './assets/images/badge10.png',
    './assets/images/badge11.png',
    './assets/images/badge12.png',
    './assets/images/badge13.png',
    './assets/images/badge14.png',
    './assets/images/badge15.png',
    './assets/images/badge16.png',
    './assets/images/badge17.png',
    './assets/images/badge18.png',
    './assets/images/badge19.png',
    './assets/images/badge2.png',
    './assets/images/badge20.png',
    './assets/images/badge3.png',
    './assets/images/badge4.png',
    './assets/images/badge5.png',
    './assets/images/badge6.png',
    './assets/images/badge7.png',
    './assets/images/badge8.png',
    './assets/images/badge9.png',
    './assets/images/bg.png',
    './assets/images/bg1.png',
    './assets/images/bg2.png',
    './assets/images/bg3.png',
    './assets/images/iconsc.ico',
    './assets/images/particles.png',
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => Promise.all(
            urlsToCache.map(url => cache.add(url).catch(err => console.log('Файл не найден:', url)))
        ))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => Promise.all(
            cacheNames.map(cache => {
                if (cache !== CACHE_NAME) return caches.delete(cache);
            })
        ))
    );
});

self.addEventListener('fetch', event => {
    if (event.request.url.includes('firebase') ||
        event.request.url.includes('googleapis') ||
        event.request.url.includes('gstatic') ||
        event.request.url.includes('imgbb') ||
        event.request.url.includes('127.0.0.1') ||
        event.request.url.includes('localhost')) {
        return;
    }
    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (response && response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
