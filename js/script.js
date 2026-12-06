const themeToggle = document.querySelector('.theme-toggle');
let savedTheme;

try {
    savedTheme = localStorage.getItem('darkMode');
} catch {
    savedTheme = null;
}

function setTheme(isLight) {
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
    themeToggle.setAttribute('aria-pressed', String(isLight));
}

setTheme(savedTheme === 'disabled');

themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.dataset.theme !== 'light';
    setTheme(isLight);

    try {
        localStorage.setItem('darkMode', isLight ? 'disabled' : 'enabled');
    } catch {
        // The selected theme still applies to this page when storage is unavailable.
    }
});

const menuToggle = document.querySelector('.menu-toggle');

if (menuToggle) {
    const navigation = document.getElementById(menuToggle.getAttribute('aria-controls'));
    menuToggle.hidden = false;

    menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    navigation.addEventListener('click', event => {
        if (event.target.closest('a')) {
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

const motionToggle = document.querySelector('.hero-motion-toggle');

if (motionToggle) {
    const hero = motionToggle.closest('.hero-section');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isPaused = false;

    function updateBackgroundMotion() {
        hero.dataset.motion = isPaused ? 'paused' : 'playing';
        motionToggle.hidden = reducedMotion.matches;
        motionToggle.textContent = isPaused ? 'Resume animation' : 'Pause animation';
    }

    motionToggle.addEventListener('click', () => {
        isPaused = !isPaused;
        updateBackgroundMotion();
    });
    reducedMotion.addEventListener('change', updateBackgroundMotion);
    updateBackgroundMotion();
}
