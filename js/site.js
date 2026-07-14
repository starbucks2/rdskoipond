const navToggle = document.querySelector('.nav-toggle');
const mobileNav = document.getElementById('mobile-nav');
const body = document.body;

function closeMobileNav() {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    body.classList.remove('nav-open');
}

if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', String(!isOpen));
        mobileNav.classList.toggle('is-open', !isOpen);
        mobileNav.setAttribute('aria-hidden', String(isOpen));
        body.classList.toggle('nav-open', !isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMobileNav);
    });
}

const shareBtn = document.getElementById('share-btn');
const shareFeedback = document.getElementById('share-feedback');

if (shareBtn && shareFeedback) {
    shareBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            shareFeedback.classList.remove('hidden');
        } catch {
            shareFeedback.textContent = 'Copy this URL from your browser to share the page.';
            shareFeedback.classList.remove('hidden');
        }
    });
}
