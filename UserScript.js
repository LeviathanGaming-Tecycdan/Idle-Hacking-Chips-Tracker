// ==UserScript==
// @name         Idle Hacking Chips Tracker
// @namespace    http://tampermonkey.net/
// @version      1.21
// @description  Tracker for Chips farming and hourly rate estimation
// @author       Tecycdan (Leviathan)
// @match        *://www.idlehacking.com/*
// @match        *://idlehacking.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const CHIPS_SELECTOR = '#p-chips';

    let lastChips = null;
    let totalGained = 0;
    let startTime = null;

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.bottom = '10px';
    container.style.right = '10px';
    container.style.padding = '12px';
    container.style.backgroundColor = 'rgba(10, 10, 10, 0.90)';
    container.style.color = '#ff8c00'; // Phosphor orange
    container.style.fontFamily = 'monospace';
    container.style.fontSize = '13px';
    container.style.zIndex = '9999';
    container.style.borderRadius = '4px';
    container.style.border = '1px solid #ff8c00';
    container.style.boxShadow = '0 0 10px rgba(255, 140, 0, 0.2)';

    const statsDisplay = document.createElement('div');
    statsDisplay.innerHTML = 'Initializing intercept...';

    const resetBtn = document.createElement('button');
    resetBtn.innerText = 'RESET';
    resetBtn.style.marginTop = '8px';
    resetBtn.style.width = '100%';
    resetBtn.style.cursor = 'pointer';
    resetBtn.style.background = '#222';
    resetBtn.style.color = '#ff8c00';
    resetBtn.style.border = '1px solid #ff8c00';
    resetBtn.style.borderRadius = '2px';
    resetBtn.style.fontSize = '10px';
    resetBtn.style.padding = '4px 0';
    resetBtn.style.fontFamily = 'monospace';

    resetBtn.onmouseover = () => resetBtn.style.background = '#ff8c00';
    resetBtn.onmouseout = () => resetBtn.style.background = '#222';
    resetBtn.onmouseover = () => { resetBtn.style.background = '#ff8c00'; resetBtn.style.color = '#111'; };
    resetBtn.onmouseout = () => { resetBtn.style.background = '#222'; resetBtn.style.color = '#ff8c00'; };

    resetBtn.onclick = () => {
        lastChips = null;
        totalGained = 0;
        startTime = null;
        statsDisplay.innerHTML = 'Tracker Reset...';

        const el = document.querySelector(CHIPS_SELECTOR);
        if (el) updateStats(el.innerText);
    };

    container.appendChild(statsDisplay);
    container.appendChild(resetBtn);
    document.body.appendChild(container);

    function parseChips(text) {
        if (!text) return 0;
        const cleanedText = text.replace(/[^0-9.-]+/g, "");
        return parseFloat(cleanedText) || 0;
    }

    function updateStats(currentChipsText) {
        const currentChips = parseChips(currentChipsText);

        if (lastChips === null) {
            lastChips = currentChips;
            startTime = Date.now();
            return;
        }

        const diff = currentChips - lastChips;

        if (diff > 0) {
            totalGained += diff;
        }

        lastChips = currentChips;

        const elapsedMs = Date.now() - startTime;
        const elapsedHours = elapsedMs / (1000 * 60 * 60);

        let chipsPerHour = 0;
        if (elapsedHours > 0.0002) { 
            chipsPerHour = (totalGained / elapsedHours).toFixed(0);
        }

        statsDisplay.innerHTML = `
            <b style="color:#b36200; font-size: 10px;">SYS.CHIPS.TRK</b><br>
            Current: ${currentChips.toLocaleString()}<br>
            Gained: <span style="color:#ffb84d">+${totalGained.toLocaleString()}</span><br>
            Rate: ${parseInt(chipsPerHour).toLocaleString()} /hr
        `;
    }

    const initObserver = setInterval(() => {
        const targetElement = document.querySelector(CHIPS_SELECTOR);

        if (targetElement) {
            clearInterval(initObserver);
            updateStats(targetElement.innerText);

            const observer = new MutationObserver(() => {
                updateStats(targetElement.innerText);
            });

            observer.observe(targetElement, {
                characterData: true,
                childList: true,
                subtree: true
            });
        }
    }, 1000);

})();
