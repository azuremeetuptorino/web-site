/**
 * NATALE: un Babbo Natale che passeggia nella hero della home e scappa dal
 * puntatore appena lo si muove. Se lo si raggiunge, sparisce in una nuvola e
 * ricompare lontano.
 *
 * Per toglierlo: `git revert` del commit che lo ha aggiunto, oppure si
 * cancellano questo file, santa.css e il blocco "NATALE" in index.html.
 * Nessun altro file lo conosce.
 */

const FLEE_WINDOW = 900;   // ms: scappa finche il puntatore si e mosso da meno di cosi
const STROLL_SPEED = 70;   // px/s
const RUN_MIN = 240;       // px/s, col puntatore appena entrato nel raggio
const RUN_MAX = 680;       // px/s, col puntatore addosso
const CAUGHT = 60;         // px dal centro: preso, sparisce
const HIDE_AFTER = 460;    // scroll oltre cui la hero e coperta (come in main.js)

const SPEECH = ['Ho ho ho!', 'Non mi prendi!', 'Aiuto, i regali!', 'Buon Natale!', 'Che fretta!'];

const FIGURE = `
<svg class="santa-svg" viewBox="0 0 80 124" focusable="false">
    <g class="santa-sack">
        <ellipse cx="14" cy="66" rx="13" ry="18" fill="#A9743F" transform="rotate(-14 14 66)"/>
        <path d="M9 50q5-7 10 0q-5 3-10 0z" fill="#7D5229"/>
        <path d="M6 62q4-5 9-3" stroke="#7D5229" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </g>
    <g class="santa-leg santa-leg-a">
        <rect x="26" y="88" width="11" height="20" rx="4" fill="#C8102E"/>
        <path d="M25 105h13v8h4.5q2.5 0 2.5 3q0 3-2.5 3H25z" fill="#1C1C22"/>
        <rect x="24.5" y="101" width="14" height="5" rx="2.5" fill="#FFFFFF"/>
    </g>
    <g class="santa-leg santa-leg-b">
        <rect x="43" y="88" width="11" height="20" rx="4" fill="#C8102E"/>
        <path d="M42 105h13v8h4.5q2.5 0 2.5 3q0 3-2.5 3H42z" fill="#1C1C22"/>
        <rect x="41.5" y="101" width="14" height="5" rx="2.5" fill="#FFFFFF"/>
    </g>
    <path d="M21 54Q21 46 31 46L49 46Q59 46 59 54L63 94Q40 101 17 94Z" fill="#E0152F"/>
    <path d="M17 92Q40 99 63 92L63.5 98Q40 106 16.5 98Z" fill="#FFFFFF"/>
    <rect x="37" y="46" width="6" height="50" fill="#FFFFFF"/>
    <rect x="17" y="71" width="46" height="9" rx="1" fill="#1C1C22"/>
    <rect x="33.5" y="68.5" width="13" height="14" rx="2.5" fill="#F5C518"/>
    <rect x="36.5" y="72" width="7" height="7" rx="1" fill="#1C1C22"/>
    <g class="santa-arm santa-arm-a">
        <rect x="10" y="50" width="12" height="26" rx="6" fill="#C8102E" transform="rotate(8 16 52)"/>
        <rect x="10.5" y="68" width="12" height="5" rx="2.5" fill="#FFFFFF" transform="rotate(8 16 70)"/>
        <circle cx="18" cy="80" r="5.5" fill="#1C1C22"/>
    </g>
    <g class="santa-arm santa-arm-b">
        <rect x="58" y="50" width="12" height="26" rx="6" fill="#C8102E" transform="rotate(-8 64 52)"/>
        <rect x="57.5" y="68" width="12" height="5" rx="2.5" fill="#FFFFFF" transform="rotate(-8 64 70)"/>
        <circle cx="62" cy="80" r="5.5" fill="#1C1C22"/>
    </g>
    <circle cx="40" cy="33" r="14" fill="#FFD3AE"/>
    <path d="M25.5 32Q22 60 40 66Q58 60 54.5 32Q48 43 40 41Q32 43 25.5 32Z" fill="#FFFFFF" stroke="#DCE6F0" stroke-width="1"/>
    <ellipse cx="34.5" cy="40" rx="6.5" ry="3.6" fill="#FFFFFF" stroke="#DCE6F0" stroke-width=".8"/>
    <ellipse cx="45.5" cy="40" rx="6.5" ry="3.6" fill="#FFFFFF" stroke="#DCE6F0" stroke-width=".8"/>
    <circle cx="40" cy="36.5" r="3.3" fill="#F2998F"/>
    <circle cx="33.5" cy="31.5" r="1.9" fill="#1C1C22"/>
    <circle cx="46.5" cy="31.5" r="1.9" fill="#1C1C22"/>
    <circle cx="30" cy="36" r="2.6" fill="#F58E86" opacity=".55"/>
    <circle cx="50" cy="36" r="2.6" fill="#F58E86" opacity=".55"/>
    <path d="M25 22C24 7 33 0 45 0C54 0 60 4 64 14C57 10 52 11 55 22Z" fill="#E0152F"/>
    <rect x="22" y="18" width="36" height="8.5" rx="4.25" fill="#FFFFFF" stroke="#DCE6F0" stroke-width=".8"/>
    <circle cx="64" cy="14" r="5" fill="#FFFFFF" stroke="#DCE6F0" stroke-width=".8"/>
</svg>`;

const random = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function createSanta(hero) {
    const root = document.createElement('div');
    root.className = 'santa';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<span class="santa-bubble"></span><span class="santa-puff"></span><div class="santa-figure">${FIGURE}</div>`;
    hero.append(root);

    const bubble = root.querySelector('.santa-bubble');
    const pointer = { x: 0, y: 0, movedAt: -Infinity, inside: false };
    const timers = new Set();

    let bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0 };
    let width = 0;
    let height = 0;
    let x = 0;
    let y = 0;
    let state = '';
    let flipped = false;
    let gone = false;
    let entered = false;
    let target = null;
    let nextStroll = 0;
    let lastSpoke = 0;
    let last = 0;
    let frame = 0;

    const later = (callback, delay) => {
        const id = setTimeout(() => { timers.delete(id); callback(); }, delay);
        timers.add(id);
    };

    /**
     * Dove puo stare: dentro la parte di hero che si vede davvero, cioe sotto
     * la testata e sopra il box "Chi siamo", che su desktop sale sulla foto.
     */
    function measure() {
        width = root.offsetWidth;
        height = root.offsetHeight;
        const heroWidth = hero.clientWidth;
        const heroHeight = hero.clientHeight;
        const about = document.querySelector('.about-manifesto-wrapper');
        const aboutTop = about ? about.getBoundingClientRect().top + window.scrollY : heroHeight - 190;
        const floor = Math.min(heroHeight, aboutTop) - 8;
        const minY = Math.min(112, floor * 0.25);
        bounds = {
            minX: 16,
            maxX: Math.max(16, heroWidth - width - 16),
            minY,
            maxY: Math.max(minY, floor - height),
            width: heroWidth
        };
        // Finche non e entrato sta fuori dallo schermo, e li deve restare.
        if (!entered) return;
        x = clamp(x, bounds.minX, bounds.maxX);
        y = clamp(y, bounds.minY, bounds.maxY);
    }

    function place() {
        root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }

    function setState(next) {
        if (state === next) return;
        state = next;
        root.classList.toggle('is-walking', next === 'walk');
        root.classList.toggle('is-running', next === 'run');
    }

    function face(vx) {
        if (Math.abs(vx) < 8) return;
        const left = vx < 0;
        if (left === flipped) return;
        flipped = left;
        root.classList.toggle('is-flipped', flipped);
    }

    function say(text, now = performance.now()) {
        if (now - lastSpoke < 4000) return;
        lastSpoke = now;
        bubble.textContent = text ?? SPEECH[Math.floor(Math.random() * SPEECH.length)];
        root.classList.add('is-talking');
        later(() => root.classList.remove('is-talking'), 1400);
    }

    function puff() {
        root.classList.remove('is-puff');
        // Rileggere una misura fa ripartire l'animazione dall'inizio.
        void root.offsetWidth;
        root.classList.add('is-puff');
    }

    /** Preso: sparisce e riappare nel punto piu lontano dal puntatore. */
    function vanish() {
        if (gone) return;
        gone = true;
        setState('idle');
        target = null;
        root.classList.add('is-gone');
        puff();

        later(() => {
            let best = { x, y, distance: -1 };
            for (let i = 0; i < 8; i++) {
                const spot = { x: random(bounds.minX, bounds.maxX), y: random(bounds.minY, bounds.maxY) };
                const distance = Math.hypot(spot.x - pointer.x, spot.y - pointer.y);
                if (distance > best.distance) best = { ...spot, distance };
            }
            x = best.x;
            y = best.y;
            place();
            puff();
            root.classList.remove('is-gone');
            gone = false;
            nextStroll = performance.now() + 1200;
            say('Ho ho ho!');
        }, 220);
    }

    function step(now) {
        frame = requestAnimationFrame(step);
        const dt = Math.min(0.05, (now - last) / 1000) || 0;
        last = now;
        if (gone) return;

        const fleeing = pointer.inside && now - pointer.movedAt < FLEE_WINDOW;
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        const awayX = centerX - pointer.x;
        const awayY = centerY - pointer.y;
        const distance = Math.hypot(awayX, awayY) || 1;
        const reach = clamp(bounds.width * 0.25, 180, 320);

        let vx = 0;
        let vy = 0;

        if (fleeing && distance < reach) {
            if (distance < CAUGHT) return vanish();

            const urgency = 1 - distance / reach;
            const speed = RUN_MIN + (RUN_MAX - RUN_MIN) * urgency;
            // Corre di lato piu che in verticale: la hero e larga e bassa.
            vx = (awayX / distance) * speed;
            vy = (awayY / distance) * speed * 0.6;
            target = null;

            const nextX = clamp(x + vx * dt, bounds.minX, bounds.maxX);
            const nextY = clamp(y + vy * dt, bounds.minY, bounds.maxY);
            const wanted = Math.hypot(vx, vy) * dt;
            const moved = Math.hypot(nextX - x, nextY - y);

            // Con le spalle al muro non c'e piu dove andare.
            if (wanted > 0 && moved / wanted < 0.3 && distance < reach * 0.5) return vanish();

            x = nextX;
            y = nextY;
            entered = true;
            setState('run');
            nextStroll = now + 1500;
            say(undefined, now);
        } else if (target) {
            const toX = target.x - x;
            const toY = target.y - y;
            const away = Math.hypot(toX, toY);
            if (away < 4) {
                entered = true;
                target = null;
                setState('idle');
                nextStroll = now + random(2200, 5500);
            } else {
                vx = (toX / away) * STROLL_SPEED;
                vy = (toY / away) * STROLL_SPEED;
                x += vx * dt;
                y += vy * dt;
                setState('walk');
            }
        } else {
            setState('idle');
            if (now >= nextStroll) {
                target = {
                    x: random(bounds.minX, bounds.maxX),
                    y: random(bounds.minY + (bounds.maxY - bounds.minY) * 0.45, bounds.maxY)
                };
            }
        }

        face(vx);
        place();
    }

    function onPointerMove(event) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.inside = window.scrollY < HIDE_AFTER && event.clientY < hero.clientHeight - window.scrollY;
        if (pointer.inside) pointer.movedAt = performance.now();
    }

    function onPointerLeave() {
        pointer.inside = false;
    }

    // La hero scorre via sfumando: Babbo Natale con lei, e a hero coperta si
    // ferma anche il disegno.
    function onScroll() {
        const hidden = window.scrollY > HIDE_AFTER;
        root.style.setProperty('--santa-fade', String(Math.max(0, 1 - window.scrollY / 420)));
        root.style.visibility = hidden ? 'hidden' : '';
        updateLoop();
    }

    function updateLoop() {
        const should = !document.hidden && window.scrollY <= HIDE_AFTER;
        if (should && !frame) {
            last = performance.now();
            frame = requestAnimationFrame(step);
        } else if (!should && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    }

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(hero);
    const about = document.querySelector('.about-manifesto-wrapper');
    if (about) resizeObserver.observe(about);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', updateLoop);

    // Entra da destra a pagina avviata, quando la hero ha finito di comporsi.
    measure();
    x = bounds.width + 20;
    y = bounds.maxY;
    place();
    root.classList.add('is-ready');
    nextStroll = performance.now() + 2200;
    onScroll();

    return () => {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const id of timers) clearTimeout(id);
        resizeObserver.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('scroll', onScroll);
        document.removeEventListener('visibilitychange', updateLoop);
        root.remove();
    };
}

const hero = document.getElementById('hero-background');

if (hero) {
    // Con meno movimento niente Babbo Natale che corre: non c'e nulla da
    // mostrare fermo.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let destroy = null;

    const sync = () => {
        if (reducedMotion.matches) {
            destroy?.();
            destroy = null;
        } else if (!destroy) {
            destroy = createSanta(hero);
        }
    };

    reducedMotion.addEventListener('change', sync);
    sync();
}
