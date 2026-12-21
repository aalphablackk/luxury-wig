// Animate an element only the first time it enters the viewport.
// Without an observer or with reduced motion, the original content stays visible.
let revealObserver;
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });
}

function watchReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.reveal:not(.watching)').forEach(element => {
        element.classList.add('watching');
        revealObserver.observe(element);
    });
}

watchReveals();
