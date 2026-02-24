/* ============================================
   INTERACTIVE DRAGON — Toggle On/Off
   Neon cyan dragon that follows cursor
   ============================================ */

(function () {
    const toggleBtn = document.getElementById('dragonToggle');
    const dragonSvg = document.getElementById('dragonSvg');
    const dragonScreen = document.getElementById('dragonScreen');
    if (!toggleBtn || !dragonSvg || !dragonScreen) return;

    const xmlns = 'http://www.w3.org/2000/svg';
    const xlinkns = 'http://www.w3.org/1999/xlink';

    let dragonActive = false;
    let animFrameId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const N = 40;
    const elems = [];
    const pointer = { x: width / 2, y: height / 2 };
    let frm = Math.random();
    let rad = 0;

    // Initialize element positions
    for (let i = 0; i < N; i++) {
        elems[i] = { use: null, x: width / 2, y: height / 2 };
    }

    function prepend(use, i) {
        const elem = document.createElementNS(xmlns, 'use');
        elems[i].use = elem;
        elem.setAttributeNS(xlinkns, 'xlink:href', '#' + use);
        dragonScreen.prepend(elem);
    }

    function buildDragon() {
        dragonScreen.innerHTML = '';
        for (let i = 1; i < N; i++) {
            if (i === 1) prepend('Cabeza', i);
            else if (i === 8 || i === 14) prepend('Aletas', i);
            else prepend('Espina', i);
        }
    }

    function runDragon() {
        animFrameId = requestAnimationFrame(runDragon);
        const radm = Math.min(width, height) / 2 - 20;
        let e = elems[0];
        const ax = (Math.cos(3 * frm) * rad * width) / height;
        const ay = (Math.sin(4 * frm) * rad * height) / width;
        e.x += (ax + pointer.x - e.x) / 10;
        e.y += (ay + pointer.y - e.y) / 10;

        for (let i = 1; i < N; i++) {
            let e = elems[i];
            let ep = elems[i - 1];
            const a = Math.atan2(e.y - ep.y, e.x - ep.x);
            e.x += (ep.x - e.x + (Math.cos(a) * (100 - i)) / 5) / 4;
            e.y += (ep.y - e.y + (Math.sin(a) * (100 - i)) / 5) / 4;
            const s = (162 + 4 * (1 - i)) / 70;
            if (e.use) {
                e.use.setAttributeNS(
                    null,
                    'transform',
                    `translate(${(ep.x + e.x) / 2},${(ep.y + e.y) / 2}) rotate(${(180 / Math.PI) * a
                    }) scale(${s},${s})`
                );
            }
        }
        if (rad < radm) rad++;
        frm += 0.003;
        if (rad > 60) {
            pointer.x += (width / 2 - pointer.x) * 0.05;
            pointer.y += (height / 2 - pointer.y) * 0.05;
        }
    }

    // Mouse tracking for dragon
    function onPointerMove(e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        rad = 0;
    }

    function onResize() {
        width = window.innerWidth;
        height = window.innerHeight;
    }

    // Toggle ON
    function activateDragon() {
        dragonActive = true;
        toggleBtn.classList.add('active');
        dragonSvg.classList.remove('hidden');

        // Reset positions to center
        for (let i = 0; i < N; i++) {
            elems[i].x = width / 2;
            elems[i].y = height / 2;
        }
        pointer.x = width / 2;
        pointer.y = height / 2;
        rad = 0;
        frm = Math.random();

        buildDragon();
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('resize', onResize);
        runDragon();
    }

    // Toggle OFF
    function deactivateDragon() {
        dragonActive = false;
        toggleBtn.classList.remove('active');
        dragonSvg.classList.add('hidden');

        if (animFrameId) {
            cancelAnimationFrame(animFrameId);
            animFrameId = null;
        }
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        dragonScreen.innerHTML = '';
    }

    // Toggle button click
    toggleBtn.addEventListener('click', () => {
        if (dragonActive) {
            deactivateDragon();
        } else {
            activateDragon();
        }
    });
})();
