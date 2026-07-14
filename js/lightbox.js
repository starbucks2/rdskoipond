const lightbox = document.getElementById('lightbox');
if (!lightbox) {
    // Not on portfolio page
} else {
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxLocation = document.getElementById('lightbox-location');
    const galleryItems = document.querySelectorAll('.gallery-item');

    let currentImages = [];
    let currentIndex = 0;

    function showLightboxImage(index) {
        currentIndex = index;
        lightboxImage.src = currentImages[index];
        lightboxImage.alt = lightboxTitle.textContent;
    }

    function openLightbox(item) {
        currentImages = JSON.parse(item.dataset.projectImages);
        lightboxTitle.textContent = item.dataset.projectTitle;
        lightboxLocation.textContent = item.dataset.projectLocation;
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

    document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    document.querySelector('.lightbox-prev').addEventListener('click', () => {
        showLightboxImage((currentIndex - 1 + currentImages.length) % currentImages.length);
    });
    document.querySelector('.lightbox-next').addEventListener('click', () => {
        showLightboxImage((currentIndex + 1) % currentImages.length);
    });

    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') {
            showLightboxImage((currentIndex - 1 + currentImages.length) % currentImages.length);
        }
        if (event.key === 'ArrowRight') {
            showLightboxImage((currentIndex + 1) % currentImages.length);
        }
    });
}
