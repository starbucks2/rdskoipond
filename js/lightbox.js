/* RDS Koi and Bonsai Center — Project Gallery Lightbox */

const lightbox = document.getElementById('lightbox');
if (lightbox) {
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxLocation = document.getElementById('lightbox-location');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const galleryItems = document.querySelectorAll('.gallery-item');

    let currentImages = [];
    let currentIndex = 0;
    let touchStartX = 0;

    function showLightboxImage(index) {
        if (!currentImages.length) return;
        currentIndex = (index + currentImages.length) % currentImages.length;
        lightboxImage.src = currentImages[currentIndex];
        lightboxImage.alt = `${lightboxTitle.textContent} — photo ${currentIndex + 1} of ${currentImages.length}`;
        if (lightboxCounter) {
            lightboxCounter.textContent = `${currentIndex + 1} / ${currentImages.length}`;
        }
    }

    function openLightbox(item) {
        try {
            currentImages = JSON.parse(item.dataset.projectImages || '[]');
        } catch {
            currentImages = [];
        }
        if (!currentImages.length) return;
        lightboxTitle.textContent = item.dataset.projectTitle || 'Project Gallery';
        lightboxLocation.textContent = item.dataset.projectLocation || '';
        showLightboxImage(0);
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('nav-open');
    }

    function closeLightbox() {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('nav-open');
        lightboxImage.src = '';
    }

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => openLightbox(item));
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openLightbox(item);
            }
        });
    });

    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => showLightboxImage(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showLightboxImage(currentIndex + 1));

    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener('touchstart', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
            touchStartX = e.changedTouches[0].clientX;
        }
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 48) {
            showLightboxImage(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
        }
    }, { passive: true });

    document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') showLightboxImage(currentIndex - 1);
        if (event.key === 'ArrowRight') showLightboxImage(currentIndex + 1);
    });
}
