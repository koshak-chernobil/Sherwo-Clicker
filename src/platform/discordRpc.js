/* Sherwo Clicker — extracted tail script. */

(function() {
            setTimeout(() => {
                setInterval(() => {
                    if (typeof _l !== 'undefined') {
                        fetch('http://127.0.0.1:8080/update', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                details: "Играет в Шерво Кликер",
                                state: "Уровень: " + _l
                            })
                        }).catch(() => {});
                    }
                }, 3000); // <--- ТЕПЕРЬ 3 СЕКУНДЫ ВМЕСТО 15000
            }, 3000);
        })();
