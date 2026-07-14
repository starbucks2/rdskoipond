document.querySelectorAll('.portfolio-card__img').forEach((img) => {
    const media = img.closest('.portfolio-card__media');

    function handleMissing() {
        img.classList.add('is-missing');
        if (media) media.classList.add('is-placeholder');
    }

    img.addEventListener('error', handleMissing);

    if (img.complete && img.naturalWidth === 0) {
        handleMissing();
    } else if (media) {
        media.classList.remove('is-placeholder');
    }
});
