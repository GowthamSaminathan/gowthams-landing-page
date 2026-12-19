// gowthams.com — shared behaviour for every page
(function () {
    const root = document.documentElement;
    const body = document.body;

    // ── Theme ──────────────────────────────────────
    // An inline script in <head> sets the theme before first paint; this keeps it in sync.
    const themeBtn  = document.getElementById('theme-btn');
    const themeIcon = document.getElementById('theme-icon');
    let theme = root.dataset.theme || 'light';
    if (!root.dataset.theme) {
        try {
            theme = localStorage.getItem('theme')
                || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        } catch (e) {}
    }
    const applyTheme = t => {
        root.dataset.theme = t;
        body.dataset.theme = t;
        if (themeIcon) themeIcon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', t === 'dark' ? '#0c1018' : '#f8f9fb');
    };
    applyTheme(theme);
    if (themeBtn) themeBtn.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // ── Mobile nav ────────────────────────────────
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');
    if (hamburger && mobileNav) {
        const setOpen = open => {
            mobileNav.classList.toggle('open', open);
            hamburger.setAttribute('aria-expanded', String(open));
            const i = hamburger.querySelector('i');
            if (i) i.className = open ? 'fas fa-xmark' : 'fas fa-bars';
        };
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-controls', 'mobile-nav');
        hamburger.addEventListener('click', () => setOpen(!mobileNav.classList.contains('open')));
        mobileNav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => setOpen(false)));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
        window.addEventListener('resize', () => { if (window.innerWidth > 860) setOpen(false); });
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

    // ═══ Reading aids (study-note pages only) ═══════════════════
    if (!body.classList.contains('guide')) return;
    const main = document.querySelector('main');
    if (!main) return;

    // ── Reading progress bar ──
    const bar = document.createElement('div');
    bar.id = 'reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    body.appendChild(bar);

    // ── Heading anchors: copyable links to each section ──
    main.querySelectorAll('[id] > h2, h2[id], [id] > h3, h3[id]').forEach(h => {
        const id = h.id || (h.parentElement && h.parentElement.id);
        if (!id || h.closest('.toc, details')) return;
        const a = document.createElement('a');
        a.className = 'heading-anchor';
        a.href = '#' + id;
        a.textContent = '#';
        a.setAttribute('aria-label', 'Link to this section');
        h.appendChild(a);
    });

    // ── Copy buttons on code blocks ──
    main.querySelectorAll('pre').forEach(pre => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-btn';
        btn.textContent = 'Copy';
        btn.setAttribute('aria-label', 'Copy code to clipboard');
        btn.addEventListener('click', async () => {
            const text = (pre.querySelector('code') || pre).innerText;
            try {
                await navigator.clipboard.writeText(text);
                btn.textContent = 'Copied';
            } catch (e) {
                btn.textContent = 'Press Ctrl+C';
            }
            setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
        });
        pre.appendChild(btn);
    });

    // ── Contents: side rail on wide screens, floating button elsewhere ──
    const toc = main.querySelector('nav.toc');
    const links = toc ? Array.from(toc.querySelectorAll('a[href^="#"]')) : [];
    let side = null, fab = null;
    if (toc && links.length) {
        side = document.createElement('aside');
        side.className = 'side-toc';
        side.setAttribute('aria-label', 'On this page');
        side.innerHTML = '<h2>On this page</h2><ol></ol>';
        const ol = side.querySelector('ol');
        links.forEach(l => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = l.getAttribute('href');
            a.textContent = l.textContent;
            li.appendChild(a);
            ol.appendChild(li);
        });
        body.appendChild(side);

        fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'fab-contents';
        fab.innerHTML = '<i class="fas fa-list-ul" aria-hidden="true"></i> Contents';
        fab.addEventListener('click', () => toc.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        body.appendChild(fab);

        // Highlight the section being read
        const targets = links.map(l => document.getElementById(l.getAttribute('href').slice(1))).filter(Boolean);
        const sideLinks = Array.from(side.querySelectorAll('a'));
        const setCurrent = () => {
            const y = window.scrollY + window.innerHeight * 0.28;
            let cur = null;
            targets.forEach(t => { if (t.getBoundingClientRect().top + window.scrollY <= y) cur = t; });
            sideLinks.forEach(a => {
                const on = cur && a.getAttribute('href') === '#' + cur.id;
                a.classList.toggle('current', !!on);
                if (on && side.classList.contains('on')) {
                    const r = a.getBoundingClientRect(), s = side.getBoundingClientRect();
                    if (r.top < s.top || r.bottom > s.bottom) a.scrollIntoView({ block: 'nearest' });
                }
            });
        };
        window.__setCurrent = setCurrent;
    }

    // ── Layout on scroll / resize ──
    const place = () => {
        if (!side) return;
        const cs = getComputedStyle(main);
        const left = main.getBoundingClientRect().left + parseFloat(cs.paddingLeft) - 212 - 28;
        const wide = left >= 12;
        side.classList.toggle('on', wide);
        if (wide) side.style.left = left + 'px';
        if (fab) fab.classList.toggle('show', !wide && toc.getBoundingClientRect().bottom < 0);
    };
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const h = document.documentElement;
            const max = h.scrollHeight - h.clientHeight;
            bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
            place();
            if (window.__setCurrent) window.__setCurrent();
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
})();
