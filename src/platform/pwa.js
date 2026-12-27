/* Sherwo Clicker — extracted tail script. */

if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js')
                    .then(registration => {
                        console.log('SW зарегистрирован:', registration.scope);
                    })
                    .catch(error => {
                        console.log('SW ошибка:', error);
                    });
            });
        }
