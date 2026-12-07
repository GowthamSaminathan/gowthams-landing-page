// gowthams.com — shared behaviour for every page
(function () {
    const body = document.body;

    // ── Theme ──────────────────────────────────────
    const themeBtn  = document.getElementById('theme-btn');
    const themeIcon = document.getElementById('theme-icon');
    let theme = 'light';
    try {
        theme = localStorage.getItem('theme')
            || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) {}
    const applyTheme = t => {
        body.dataset.theme = t;
        if (themeIcon) themeIcon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    };
    applyTheme(theme);
    if (themeBtn) themeBtn.addEventListener('click', () => {
        const next = body.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // ── Mobile nav ────────────────────────────────
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');
    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => mobileNav.classList.toggle('open'));
        mobileNav.querySelectorAll('a').forEach(l =>
            l.addEventListener('click', () => mobileNav.classList.remove('open'))
        );
    }

    // ── Footer year ───────────────────────────────
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

    // ── Active nav on scroll (single-page sections) ─
    const navAnchors = document.querySelectorAll('.nav-links a[data-section]');
    if (navAnchors.length && 'IntersectionObserver' in window) {
        const ioNav = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                navAnchors.forEach(a => a.classList.remove('active'));
                const a = document.querySelector(`.nav-links a[data-section="${e.target.id}"]`);
                if (a) a.classList.add('active');
            });
        }, { rootMargin: '-35% 0px -60% 0px' });
        document.querySelectorAll('section[id]').forEach(s => ioNav.observe(s));
    }

    // ── Scroll reveal ────────────────────────────
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const ioReveal = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('in'); ioReveal.unobserve(e.target); }
            });
        }, { threshold: 0.07 });
        reveals.forEach(el => ioReveal.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }
})();
