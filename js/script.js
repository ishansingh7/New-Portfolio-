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
