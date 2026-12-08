/* RDS Koi and Bonsai Center — Site Interactions, GSAP & Form Handling */

document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    // 1. Hydrate Lucide Icons if loaded
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }

    // 2. Navigation Bar Scroll Transition (Transparent over Hero -> Solid Forest Green)
    const siteNav = document.querySelector('.site-nav');
    const isTransparentHeroNav = siteNav && siteNav.classList.contains('site-nav--transparent');

    function updateNavOnScroll() {
        if (!siteNav) return;
        if (window.scrollY > 48) {
            siteNav.classList.add('is-scrolled');
        } else {
            siteNav.classList.remove('is-scrolled');
        }
    }

    if (siteNav && isTransparentHeroNav) {
        updateNavOnScroll();
        window.addEventListener('scroll', updateNavOnScroll, { passive: true });
    }

    // 3. Mobile Drawer Menu
    const navToggle = document.querySelector('.nav-toggle');
    const mobileNav = document.getElementById('mobile-nav');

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

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
                closeMobileNav();
            }
        });
    }

    // 4. Hero Background Carousel (Place Photography + Live 3D Koi Pond)
    const heroCarousel = document.getElementById('hero-carousel');
    if (heroCarousel) {
        const slides = Array.from(heroCarousel.querySelectorAll('.hero-slide'));
        const pills = Array.from(document.querySelectorAll('[data-hero-slide]'));
        const prevBtn = document.getElementById('hero-prev-slide');
        const nextBtn = document.getElementById('hero-next-slide');
        const captionEl = document.getElementById('hero-slide-caption');
        const hintEl = document.getElementById('hero-pond-hint');
        const prefersReducedMotionHero = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let activeIdx = slides.findIndex((s) => s.classList.contains('is-active'));
        if (activeIdx < 0) activeIdx = 0;
        let autoTimer = null;

        function applySlideBg(slide) {
            if (!slide) return;
            const bgUrl = slide.dataset.bg;
            if (bgUrl && !slide.style.backgroundImage) {
                slide.style.backgroundImage = `url('${bgUrl}')`;
            }
        }

        function goToSlide(idx, userInitiated = false) {
            if (!slides.length) return;
            activeIdx = (idx + slides.length) % slides.length;

            // Load current slide and gently preload the next slide
            applySlideBg(slides[activeIdx]);
            applySlideBg(slides[(activeIdx + 1) % slides.length]);

            slides.forEach((slide, i) => {
                const isActive = i === activeIdx;
                slide.classList.toggle('is-active', isActive);
                slide.setAttribute('aria-hidden', String(!isActive));
            });

            pills.forEach((pill, i) => {
                const isActive = i === activeIdx;
                pill.classList.toggle('is-active', isActive);
                pill.setAttribute('aria-pressed', String(isActive));
            });

            const activeSlide = slides[activeIdx];
            if (captionEl && activeSlide.dataset.caption) {
                captionEl.textContent = activeSlide.dataset.caption;
            }
            if (hintEl) {
                const isPondSlide = activeSlide.dataset.slideType === '3d';
                hintEl.classList.toggle('opacity-100', isPondSlide);
                hintEl.classList.toggle('opacity-0', !isPondSlide);
            }

            if (userInitiated) {
                restartAutoRotate();
            }
        }

        function restartAutoRotate() {
            if (autoTimer) clearInterval(autoTimer);
            if (prefersReducedMotionHero) return;
            autoTimer = setInterval(() => {
                if (!document.hidden) {
                    goToSlide(activeIdx + 1, false);
                }
            }, 7000);
        }

        pills.forEach((pill) => {
            pill.addEventListener('click', () => {
                const target = Number(pill.getAttribute('data-hero-slide'));
                if (!Number.isNaN(target)) goToSlide(target, true);
            });
        });

        if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(activeIdx - 1, true));
        if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(activeIdx + 1, true));

        // Pause auto-rotate when user interacts directly with the 3D pond canvas
        const heroPondCanvas = document.getElementById('hero-pond-canvas');
        if (heroPondCanvas) {
            heroPondCanvas.addEventListener('pointerdown', () => {
                if (autoTimer) {
                    clearInterval(autoTimer);
                    autoTimer = null;
                }
            });
        }

        goToSlide(activeIdx, false);
        restartAutoRotate();
    }

    // 5. Copy Page Link Button (Contact Page)
    const shareBtn = document.getElementById('share-btn');
    const shareFeedback = document.getElementById('share-feedback');
    if (shareBtn && shareFeedback) {
        shareBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(window.location.href);
                shareFeedback.textContent = 'Page link copied to clipboard.';
                shareFeedback.classList.remove('hidden');
            } catch {
                shareFeedback.textContent = 'Copy this URL from your browser address bar to share.';
                shareFeedback.classList.remove('hidden');
            }
        });
    }

    // 5. Portfolio Category Filtering
    const filterButtons = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('[data-category]');

    if (filterButtons.length && projectCards.length) {
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-filter');
                filterButtons.forEach((b) => {
                    b.classList.remove('is-active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('is-active');
                btn.setAttribute('aria-pressed', 'true');

                projectCards.forEach((card) => {
                    const cardCategories = (card.getAttribute('data-category') || '').split(/\s+/);
                    const matches = category === 'all' || cardCategories.includes(category);
                    card.classList.toggle('is-hidden-filter', !matches);
                });

                if (window.ScrollTrigger) {
                    window.ScrollTrigger.refresh();
                }
            });
        });
    }

    // 6. Contact Form Validation & Static-Site Mailto/Copy Handoff
    const inquiryForm = document.getElementById('rds-inquiry-form');
    if (inquiryForm) {
        const statusBox = document.getElementById('form-status');
        const fullNameInput = document.getElementById('inquiry-name');
        const emailInput = document.getElementById('inquiry-email');
        const phoneInput = document.getElementById('inquiry-phone');
        const serviceInput = document.getElementById('inquiry-service');
        const messageInput = document.getElementById('inquiry-message');
        const mailtoTrigger = document.getElementById('form-mailto-link');
        const copyInquiryBtn = document.getElementById('form-copy-btn');

        let lastFormattedInquiry = '';

        function setFieldError(input, message) {
            if (!input) return;
            const errEl = document.getElementById(`${input.id}-error`);
            if (message) {
                input.setAttribute('aria-invalid', 'true');
                input.classList.add('border-red-500');
                if (errEl) {
                    errEl.textContent = message;
                    errEl.classList.remove('hidden');
                }
            } else {
                input.removeAttribute('aria-invalid');
                input.classList.remove('border-red-500');
                if (errEl) {
                    errEl.textContent = '';
                    errEl.classList.add('hidden');
                }
            }
        }

        function validateForm() {
            let valid = true;
            const nameVal = fullNameInput.value.trim();
            const emailVal = emailInput.value.trim();
            const phoneVal = phoneInput.value.trim();
            const serviceVal = serviceInput.value.trim();
            const msgVal = messageInput.value.trim();

            if (nameVal.length < 2) {
                setFieldError(fullNameInput, 'Please enter your full name.');
                valid = false;
            } else {
                setFieldError(fullNameInput, '');
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(emailVal)) {
                setFieldError(emailInput, 'Please enter a valid email address.');
                valid = false;
            } else {
                setFieldError(emailInput, '');
            }

            if (phoneVal && !/^[+\d\s()-]{7,20}$/.test(phoneVal)) {
                setFieldError(phoneInput, 'Please enter a valid phone number or leave blank.');
                valid = false;
            } else {
                setFieldError(phoneInput, '');
            }

            if (!serviceVal) {
                setFieldError(serviceInput, 'Please select a service.');
                valid = false;
            } else {
                setFieldError(serviceInput, '');
            }

            if (msgVal.length < 10) {
                setFieldError(messageInput, 'Please share a few details about your project or inquiry (at least 10 characters).');
                valid = false;
            } else {
                setFieldError(messageInput, '');
            }

            return valid;
        }

        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validateForm()) {
                if (statusBox) {
                    statusBox.classList.remove('hidden');
                    statusBox.dataset.state = 'error';
                    const titleEl = document.getElementById('form-status-title');
                    const descEl = document.getElementById('form-status-desc');
                    const actionsEl = document.getElementById('form-status-actions');
                    if (titleEl) titleEl.textContent = 'Please review the highlighted fields.';
                    if (descEl) descEl.textContent = 'Complete the required inquiry details above before preparing your message.';
                    if (actionsEl) actionsEl.classList.add('hidden');
                }
                return;
            }

            const name = fullNameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim() || 'Not provided';
            const service = serviceInput.value.trim();
            const message = messageInput.value.trim();

            const subject = `RDS Inquiry: ${service} — ${name}`;
            const bodyText = [
                `Full Name: ${name}`,
                `Email: ${email}`,
                `Phone: ${phone}`,
                `Service Interested In: ${service}`,
                '',
                'Project / Inquiry Details:',
                message
            ].join('\n');

            lastFormattedInquiry = bodyText;
            const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('rdskoiandbonsaicenter@gmail.com')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

            if (mailtoTrigger) mailtoTrigger.href = gmailHref;

            if (statusBox) {
                statusBox.classList.remove('hidden');
                statusBox.dataset.state = 'ready';
                const titleEl = document.getElementById('form-status-title');
                const descEl = document.getElementById('form-status-desc');
                const actionsEl = document.getElementById('form-status-actions');
                if (titleEl) titleEl.textContent = 'Inquiry validated and ready to send';
                if (descEl) {
                    descEl.textContent = 'This static website does not connect to an automated mail server, so your message has not been transmitted yet. Use your email app below to send it directly to rdskoiandbonsaicenter@gmail.com, or copy the inquiry text to message us on Facebook.';
                }
                if (actionsEl) actionsEl.classList.remove('hidden');
            }
        });

        if (copyInquiryBtn) {
            copyInquiryBtn.addEventListener('click', async () => {
                if (!lastFormattedInquiry) return;
                try {
                    await navigator.clipboard.writeText(lastFormattedInquiry);
                    copyInquiryBtn.textContent = 'Copied Inquiry Text';
                    setTimeout(() => {
                        copyInquiryBtn.textContent = 'Copy Inquiry Text';
                    }, 2500);
                } catch {
                    copyInquiryBtn.textContent = 'Copy Failed — Use Email Button';
                }
            });
        }
    }

    // 7. GSAP Scroll-Triggered Animations & Animated Counters (respecting prefers-reduced-motion)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && window.gsap) {
        if (window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
        }

        // Hero entrance stagger
        const heroStagger = document.querySelectorAll('.hero-animate');
        if (heroStagger.length) {
            window.gsap.from(heroStagger, {
                y: 28,
                opacity: 0,
                duration: 0.95,
                stagger: 0.12,
                ease: 'power3.out',
                clearProps: 'transform,opacity'
            });
        }

        // Section reveal blocks
        document.querySelectorAll('.reveal-up').forEach((el) => {
            window.gsap.from(el, {
                y: 32,
                opacity: 0,
                duration: 0.85,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 86%',
                    once: true
                }
            });
        });

        // Staggered cards inside .reveal-group
        document.querySelectorAll('.reveal-group').forEach((group) => {
            const items = group.querySelectorAll('.reveal-item');
            if (!items.length) return;
            window.gsap.from(items, {
                y: 26,
                opacity: 0,
                duration: 0.75,
                stagger: 0.1,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: group,
                    start: 'top 84%',
                    once: true
                }
            });
        });

        // Animated numeric counters
        document.querySelectorAll('[data-counter-target]').forEach((counterEl) => {
            const target = Number(counterEl.getAttribute('data-counter-target'));
            const start = Number(counterEl.getAttribute('data-counter-start') || 0);
            const suffix = counterEl.getAttribute('data-counter-suffix') || '';
            if (Number.isNaN(target)) return;

            const state = { val: start };
            window.gsap.to(state, {
                val: target,
                duration: 1.4,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: counterEl,
                    start: 'top 88%',
                    once: true
                },
                onUpdate: () => {
                    counterEl.textContent = `${Math.round(state.val)}${suffix}`;
                }
            });
        });
    }
});
