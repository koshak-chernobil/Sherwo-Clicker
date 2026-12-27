/* Sherwo Clicker — extracted tail script. */

window.switchShopTab = function(tab) {
            document.querySelectorAll('.active-shop-tab, #shopCardsZavody, #shopCardsArtifacts, #shopCardsSpecial, #shopCardsKirki').forEach(el => el.style.display = 'none');
            document.querySelectorAll('.tabs-header .tab-btn').forEach(btn => btn.classList.remove('active'));

            let targetList = null;
            if (tab === 'kirki') { targetList = document.getElementById('shopCardsKirki'); document.getElementById('shopTabKirki').classList.add('active'); }
            if (tab === 'zavody') { targetList = document.getElementById('shopCardsZavody'); document.getElementById('shopTabZavody').classList.add('active'); }
            if (tab === 'artifacts') { targetList = document.getElementById('shopCardsArtifacts'); document.getElementById('shopTabArtifacts').classList.add('active'); }
            if (tab === 'special') { targetList = document.getElementById('shopCardsSpecial'); document.getElementById('shopTabSpecial').classList.add('active'); }

            if (targetList) {
                targetList.style.display = 'flex';
                targetList.classList.add('active-shop-tab');
            }
        };
