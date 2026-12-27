/* Sherwo Clicker — legacy-compatible module.
   Loaded in order from index.html; shares the global lexical scope with the other
   modules. See docs/architecture.md for the migration plan. */


        // Изображения переехали в assets/images/. В cookie и Firebase могли
        // сохраниться старые «голые» имена файлов (bg.png, iconsc.png) — этот
        // помощник приводит их к новому пути. data:/http(s):/уже новые пути
        // возвращаются без изменений.
        const LEGACY_ASSET_RE = /^(bg\d*|iconsc|mushroom|particles|pixdiam|honeybottl|icon)\.(png|ico)$/i;
        function normalizeAssetPath(path) {
            if (!path || typeof path !== 'string') return path;
            if (path.startsWith('data:') || path.startsWith('blob:') ||
                path.startsWith('http') || path.startsWith('assets/') ||
                path.startsWith('./') || path.startsWith('/')) {
                return path;
            }
            return LEGACY_ASSET_RE.test(path) ? 'assets/images/' + path : path;
        }


        // Безопасный URL картинки. Пускаем только локальные пути, data:image
        // (без svg — в нём бывает скрипт) и http(s). Всё остальное (javascript:,
        // data:text/html и т.п.) отбрасываем — аватар приходит из Firebase,
        // то есть от пользователя.
        const SAFE_IMAGE_RE = /^(?:assets\/|\.\/|\/|https?:\/\/|data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$)/i;
        function safeImageUrl(path) {
            if (!path || typeof path !== 'string') return '';
            let url = path.trim();
            if (!url || url.length > 600000) return '';
            // Кавычки/пробелы/угловые скобки ломают HTML-атрибут и data-URL
            if (/[\s"'<>`]/.test(url)) return '';
            return SAFE_IMAGE_RE.test(url) ? url : '';
        }


        // Ник приходит от пользователя и попадает в Firebase + innerHTML.
        // Убираем управляющие символы и HTML-разметку, ограничиваем длину.
        function sanitizeNickname(raw) {
            return String(raw == null ? '' : raw)
                .replace(/[\u0000-\u001f\u007f]/g, '')
                .replace(/[<>&"'`]/g, '')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 20);
        }


        // UID-ы, которым разрешены админ-функции (выдача баджей, правка чужих
        // сохранений, режим разработчика). Впиши сюда свой uid. Клиентская
        // проверка — только ширма: настоящая защита — правила Realtime Database
        // (см. docs/firebase-rules.json).
        window.SHERWO_ADMIN_UIDS = window.SHERWO_ADMIN_UIDS || [];


        // Экранирование пользовательских строк для innerHTML (ники, тексты
        // уведомлений, названия подарков). Нужно и для toasts.
        function escapeHtml(value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }


        const PRESTIGE_BASE = 200000;

		const PRESTIGE_MULT = 2.0;
