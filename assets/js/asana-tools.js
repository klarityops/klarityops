/* Tools for Asana page: plays each scene and each path once when it comes into view, and a scene again
   when its card is hovered or reached with the keyboard. Without this file the finished pictures show. */
(function () {
    if (REDUCED || !('IntersectionObserver' in window)) return;   // REDUCED: see site.js
    const parts = document.querySelectorAll('.at-scene, .at-path');
    const io = new IntersectionObserver((entries) => {
        // Cards that arrive together start one after the other, so the eye can follow.
        entries.filter((e) => e.isIntersecting).forEach((e, i) => {
            io.unobserve(e.target);
            setTimeout(() => e.target.classList.add('at-run'), i * 500);
        });
    }, { threshold: 0.4 });
    parts.forEach((el) => { el.classList.add('at-anim'); io.observe(el); });

    document.querySelectorAll('.at-card').forEach((card) => {
        const scene = card.querySelector('.at-scene');
        const again = () => {
            // Not before the first play, and never cut a play short.
            if (!scene.classList.contains('at-run') || scene.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return;
            scene.classList.remove('at-anim');
            void scene.offsetWidth;
            scene.classList.add('at-anim');
        };
        card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') again(); });
        card.addEventListener('focusin', (e) => { if (!card.contains(e.relatedTarget) && e.target.matches(':focus-visible')) again(); });
    });
})();
