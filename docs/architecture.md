# Архитектура Sherwo Clicker

Документ описывает структуру проекта после разбиения монолитного `index.html`
на модули. Код игры остаётся **классическими скриптами** (не ES-модулями),
поэтому контракт «общая глобальная область» сохранён: любая функция или
переменная, объявленная на верхнем уровне, видна всем остальным файлам и
inline-обработчикам (`onclick="..."`).

## Дерево проекта

```
.
├── index.html                  # HTML-разметка + списки <link>/<script>
├── manifest.json               # PWA-манифест
├── sw.js                       # Service worker (кэш всех файлов игры)
├── CNAME                       # домен GitHub Pages
├── assets/
│   └── images/                 # все картинки игры (bg, иконки, гриб, частицы)
├── release/                    # собранные APK/MSI (не участвуют в вебе)
├── docs/
│   ├── architecture.md         # этот файл
│   └── legacy/                 # исходные монолиты для сверки
│       ├── firebase.original.js
│       └── discord-rpc.original.js
└── src/
    ├── core/                   # состояние, конфиг, формулы, сохранения
    ├── data/                   # статические данные (деревья, квесты, эволюции)
    ├── systems/                # игровая логика без привязки к DOM
    ├── minigames/              # шахта, ловля, бездна, фокус, апгрейдер, казино
    ├── social/                 # аккаунты, профиль, друзья
    ├── ui/                     # DOM-ссылки, модалки, HUD, экраны
    ├── platform/               # звук, фоны, PWA, Discord, Firebase
    │   └── firebase/           # ES-модули Firebase по доменам
    ├── init/                   # побочные эффекты: обработчики, таймеры, старт
    ├── styles/                 # CSS, разбитый по экранам
    └── main.js                 # точка входа: updateUI() + waitForFirebase()
```

## Порядок загрузки

`index.html` подключает файлы строго в этом порядке:

1. `src/data/*` — статические данные;
2. `src/core/*` — конфиг, состояние, формулы, сохранения;
3. `src/platform/backgrounds.js`, `src/platform/sound.js`;
4. `src/systems/*`, `src/social/*`, `src/minigames/*`, `src/ui/*` — объявления;
5. `src/init/*` — код, который **выполняется сразу** (навешивает обработчики,
   запускает таймеры, читает сохранение);
6. `src/main.js` — первичный `updateUI()` и ожидание Firebase;
7. хвостовые скрипты: `platform/pwa.js`, `ui/gallery.js`,
   `platform/discordRpc.js`, `systems/shopTabs.js`;
8. `<script type="module" src="src/platform/firebase/index.js">`.

Почему так: `let`/`const` в классических скриптах попадают в общую лексическую
область, но **не поднимаются между файлами**. Поэтому все объявления вынесены
в шаги 1–4, а любой исполняемый код — в шаги 5–7. Внутри одного файла
объявления идут раньше использования.

### Правило для нового кода

- Объявление (`const`, `let`, `function`) → в доменный файл (`core`, `systems`,
  `ui`, ...).
- Вызов на старте, `addEventListener`, `setInterval`, `DOMContentLoaded` → в
  соответствующий `src/init/*.js`.
- Если функция нужна inline-атрибуту (`onclick`), она обязана быть объявлена на
  верхнем уровне классического скрипта.

## Карта модулей

| Файл | Ответственность |
| --- | --- |
| `core/config.js` | константы престижа, `normalizeAssetPath`, `escapeHtml` |
| `core/state.js` | всё игровое состояние (`_s`, `_cp`, `_l`, `_p`, `settings`, ...) |
| `core/formulas.js` | расчёт силы клика, цен, длительности и наград |
| `core/storage.js` | cookie/localStorage, `collectSave`/`applySave`, `saveGame` |
| `data/*` | `skills`, `upgrades`, `achievements`, `EVOLUTIONS`, шаблоны квестов |
| `systems/quests.js` | генерация, прогресс и награды квестов |
| `systems/achievements.js` | проверка и рендер достижений |
| `systems/shop.js` | домен магазина (точка расширения) |
| `systems/modes.js` | обычный/хардкор/дев-режим и множители |
| `systems/prestige.js` | стоимость и текст перерождения |
| `systems/progression.js` | опыт и уровни |
| `systems/offline.js` | оффлайн-заработок (24 ч, 50%) и модалка |
| `systems/dailyReward.js` | ежедневная награда: бесконечная серия, бонус каждые 5 дней |
| `systems/sync.js` | локальное сохранение и синхронизация с Firebase |
| `systems/clicker.js`, `autoclicker.js` | клик и автоклик |
| `systems/evolutions.js`, `dimension2.js` | эволюции и второе измерение |
| `systems/shopTabs.js` | переключение вкладок магазина |
| `minigames/*` | шахта, ловля, бездна, фокус, апгрейдер, казино |
| `social/auth.js` | регистрация, вход, сессии, смена аккаунта |
| `social/profile.js` | профиль, аватар, статистика, просмотр/выбор выданных баджей |
| `social/friends.js` | друзья, заявки, подарки |
| `ui/dom.js` | ссылки на все DOM-элементы |
| `ui/modal.js` | очередь модалок, alert/confirm |
| `ui/hud.js` | `updateUI()` и весь HUD |
| `ui/*UI.js` | экраны: квесты, достижения, деревья, эволюции, измерения |
| `ui/toast.js` | стек уведомлений |
| `ui/mobileNav.js`, `imageViewer.js`, `gallery.js` | мобильная навигация, зум картинок |
| `platform/sound.js` | WebAudio-эффекты |
| `platform/backgrounds.js` | фоны и превью |
| `platform/pwa.js` | регистрация service worker |
| `platform/discordRpc.js` | мост Discord RPC (`127.0.0.1:8080`) |
| `init/*` | навешивание обработчиков, таймеры, восстановление сессии |
| `main.js` | финальный старт |

## Firebase

`src/platform/firebase/` — единственная часть проекта на ES-модулях. Каждый
домен импортирует `auth`/`db` из `app.js` и SDK-функции из `sdk.js`, а наружу
публикует привычный контракт `window.fb*`.

| Модуль | Публичный API |
| --- | --- |
| `authApi.js` | `fbRegister`, `fbLogin`, `fbLogout`, `fbGetUser`, `fbOnAuthChange`, `fbSaveSession`, ... |
| `saveApi.js` | `fbSave`, `fbLoad`, `fbWatchSave`, `fbSetActiveMode`, `fbIsFrozen` |
| `profileApi.js` | `fbSaveAvatar`, `fbLoadAvatar`, `fbLoadBadges`, `fbSaveBadge`, `fbGrantBadge`, `fbGenerateGameId`, `fbUpdatePublicProfile`, `fbFindUser` |
| `adminApi.js` | `fbAdmin*` |
| `friendsApi.js` | `fb*Friend*` |
| `giftsApi.js` | `fbSendGift`, `fbClaimGift`, `fbGetGifts`, `fbWatchGifts` |

`index.js` импортирует домены ради побочных эффектов. Конфиг Firebase публичный
(клиентские ключи), права доступа обеспечиваются правилами Realtime Database.
Готовый набор правил лежит в `docs/firebase-rules.json`, инструкция —
в `docs/security.md`.

Клиентская сторона тоже проверяет данные: ники и аватары чистятся на входе,
все пользовательские строки экранируются при вставке в `innerHTML`, подарки
принимаются только от друзей и в пределах лимитов, админ-функции и выдача
баджей закрыты списком `window.SHERWO_ADMIN_UIDS` (`core/config.js`).

## Стили и ассеты

- CSS разбит по областям: `base`, `layout`, `components`, `animations` и
  `screens/*`. Порядок подключения в `index.html` повторяет исходный, поэтому
  каскад не изменился.
- Все изображения лежат в `assets/images/`. В CSS пути относительные
  (`../../assets/images/...`), в JS и HTML — от корня (`assets/images/...`).
- `normalizeAssetPath()` в `core/config.js` подставляет новый путь к старым
  «голым» именам (`bg2.png`, `iconsc.png`), которые могли остаться в cookie и
  Firebase у существующих игроков.
- При добавлении картинки обновите `sw.js` (список кэша) и, если нужно,
  `manifest.json`.

## PWA и кэш

`sw.js` кэширует `index.html`, манифест, все CSS/JS и картинки, включая
`badge1.png`…`badge20.png`. Запросы к Firebase, gstatic и `127.0.0.1` не
перехватываются. При изменении файлов поднимайте `CACHE_NAME`
(`sherwo-cache-v4-end`), иначе клиенты останутся на старой версии.

## Деплой

GitHub Pages отдаёт корень репозитория по адресу
`https://koshak-chernobil.github.io/Sherwo-Clicker/`. Файла `CNAME` больше нет:
свой домен отключён, приложения-обёртки (APK/MSI) устарели вместе с ним.
Сборка не требуется: `index.html` и `src/` — готовые статические файлы, все
пути относительные, поэтому подпапка на github.io работает без правок.

## Legacy

`docs/legacy/` хранит исходные `firebase.js` и `discord-rpc.js` для сверки
поведения. Они не подключены и не кэшируются. Основной монолитный
`index.html` доступен в резервной копии, снятой перед рефакторингом.

## Экономика (финальный баланс)

- Базовые цены: клик 10 (рост ×1.32), завод 50 (рост ×1.45), артефакты
  25 000 / 50 000 / 500 000 / 1 000 000 / 5 000 000.
- Первое перерождение — 400 000 Чачи (200 000 × 2.0), далее +200 000.
- Квесты на накопление Чачи/грибов дают меньше денег (`rewardMult`), чтобы не
  удваивать баланс.
- Оффлайн ограничен 24 часами и приносит 50% дохода.
- Ежедневная награда: серия бесконечная (день 8, 9, 100...), награда растёт
  каждый день и слегка масштабируется от авто-дохода. Каждый 5-й день серии —
  бонусный сундук (×5 Чачи, ×3 грибочков и XP, дополнительные бриллианты).

## Известные особенности

- Состояние живёт в глобальных переменных, а не в классовых сторах — это
  осознанный компромисс ради сохранения поведения и совместимости с
  `onclick`-атрибутами.
- Финальное обновление исправило сохранение `_evo`, `_dia`, `_dim2*`,
  `_casino*`, счётчиков мини-игр и времени в игре.
- Баджи не выдаются автоматически: список хранится в Firebase
  (`users/<uid>/badges/<1…20> = true`), клиент только читает его и сохраняет
  выбранный бадж в `users/<uid>/selected_badge`. Для выдачи из консоли есть
  `fbGrantBadge(uid, номер, true/false)` — он доступен только uid из
  `window.SHERWO_ADMIN_UIDS` (`core/config.js`). Вручную через Firebase Console
  можно выдавать без этого списка.
- Firebase инициализируется асинхронно, поэтому стартовый код вызывается через
  `waitForFirebase()`.
