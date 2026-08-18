'use strict';

const preloader = document.getElementById('preloader');
if (preloader) {
    const hidePreloader = () => {
        if (preloader.classList.contains('loaded')) return;
        preloader.classList.add('loaded');
        document.body.classList.remove('preloading');
    };

    if (document.readyState === 'complete') {
        hidePreloader();
    } else {
        window.addEventListener('load', hidePreloader);
        setTimeout(hidePreloader, 6000);
    }
}

document.querySelectorAll('#footer-year').forEach(el => {
    el.textContent = new Date().getFullYear();
});


const header = document.getElementById('site-header');
if (header) {
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
}


const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');

function closeMobileNav() {
    if (!mobileNav || !hamburger) return;
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
}

if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
        const isOpen = mobileNav.classList.toggle('open');
        mobileNav.setAttribute('aria-hidden', String(!isOpen));
        hamburger.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', e => {
        if (header && !header.contains(e.target)) closeMobileNav();
    });
}


(function highlightActiveNav() {
    // Normalises '/games', '/games.html' and 'games.html' to the same key so the
    // active link is found whether or not the host serves extensionless URLs.
    const norm = value => (value || '')
        .split('?')[0]
        .split('#')[0]
        .replace(/\.html$/, '')
        .replace(/\/+$/, '')
        .replace(/^\//, '') || 'index';

    const page = norm(window.location.pathname);
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', norm(link.getAttribute('href')) === page);
    });
})();


const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (!target || target === 0) return;

    const suffix = el.dataset.suffix || '';

    if (el.dataset.instant === 'true') {
        el.textContent = target.toLocaleString() + suffix;
        return;
    }

    const duration = 1800;
    const step     = target / (duration / 16);
    let current    = 0;

    const tick = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString();
        if (current >= target) {
            el.textContent = target.toLocaleString() + suffix;
            clearInterval(tick);
        }
    }, 16);
}

const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            statObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(el => statObserver.observe(el));


const filterBtns  = document.querySelectorAll('.filter-btn');
const gamesGrid   = document.getElementById('games-grid');

if (filterBtns.length && gamesGrid) {
    const allCards = Array.from(gamesGrid.querySelectorAll('.game-card'));

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            allCards.forEach(card => {
                const match = filter === 'all' || card.dataset.genre === filter;

                if (match) {
                    card.style.display = '';
                    card.classList.remove('visible');
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => card.classList.add('visible'));
                    });
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}


const contactForm  = document.getElementById('contact-form');
const formSuccess  = document.getElementById('form-success');

if (contactForm) {
    contactForm.addEventListener('submit', e => {
        e.preventDefault();

        contactForm.querySelectorAll('input, textarea').forEach(f => f.classList.remove('error'));

        let valid = true;
        contactForm.querySelectorAll('[required]').forEach(field => {
            if (!field.value.trim()) {
                field.classList.add('error');
                valid = false;
            }
        });

        if (!valid) return;

        const submitBtn  = contactForm.querySelector('button[type="submit"]');
        const origText   = submitBtn.textContent;

        submitBtn.textContent = 'Sending…';
        submitBtn.disabled    = true;

        setTimeout(() => {
            submitBtn.textContent = origText;
            submitBtn.disabled    = false;
            contactForm.reset();
            if (formSuccess) {
                formSuccess.classList.add('visible');
                setTimeout(() => formSuccess.classList.remove('visible'), 6000);
            }
        }, 1200);
    });

    contactForm.querySelectorAll('input, textarea').forEach(field => {
        field.addEventListener('input', () => field.classList.remove('error'));
    });
}
