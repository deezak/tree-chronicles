import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
const EXCLUDED_ROOTS = 'nav, footer, form, .cobe-globe-page, .polaroid-focus, .home-page';

export const setupScrollMotion = () => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  const lenis = new Lenis({
    autoRaf: true,
    anchors: true,
    smoothWheel: true,
    // Absolutely positioned pages load content without resizing <html>,
    // so a cached scroll limit would go stale.
    naiveDimensions: true,
    duration: 1.1,
    easing: value => 1 - Math.pow(1 - value, 4)
  });
  window.__treeChroniclesLenis = lenis;

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('scroll-reveal-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );

  const enhance = () => {
    document
      .querySelectorAll('section, article, [class*="card"], [class*="post"], h1, h2, h3')
      .forEach(element => {
        if (
          element.closest(EXCLUDED_ROOTS) ||
          element.closest('[aria-hidden="true"]') ||
          element.classList.contains('scroll-reveal-ready')
        ) return;

        element.classList.add('scroll-reveal-ready');
        revealObserver.observe(element);
      });
  };

  enhance();
  const mutationObserver = new MutationObserver(enhance);
  mutationObserver.observe(document.querySelector('.App') || document.body, {
    childList: true,
    subtree: true
  });

  return () => {
    revealObserver.disconnect();
    mutationObserver.disconnect();
    // Un-hide anything not yet revealed, or the next setup (StrictMode runs
    // effects twice) would skip it and leave it invisible.
    document
      .querySelectorAll('.scroll-reveal-ready:not(.scroll-reveal-visible)')
      .forEach(element => element.classList.remove('scroll-reveal-ready'));
    lenis.destroy();
    delete window.__treeChroniclesLenis;
  };
};
