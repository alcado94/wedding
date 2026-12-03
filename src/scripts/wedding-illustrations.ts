import { gsap } from 'gsap';

function prepareDrawing(motif: SVGGElement) {
  const strokes = Array.from(motif.querySelectorAll<SVGPathElement>('path:not(.ink-accent)'));
  const lengths = strokes.map((stroke) => Math.ceil(stroke.getTotalLength()) + 2);
  const stagger = Math.min(0.085, 0.8 / Math.max(1, strokes.length));
  const drawing = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });

  strokes.forEach((stroke, index) => {
    const length = lengths[index];
    drawing.fromTo(
      stroke,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: Math.min(0.72, 0.24 + length / 370) },
      index * stagger,
    );
  });

  const accents = motif.querySelectorAll<SVGPathElement>('.ink-accent');
  if (accents.length) {
    drawing.fromTo(accents, { opacity: 0 }, { opacity: 1, duration: 0.32 }, Math.max(0, drawing.duration() - 0.24));
  }

  return drawing;
}

export function animateWeddingIllustrations(artwork: SVGSVGElement) {
  if (!('IntersectionObserver' in window)) return;

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const motifs = Array.from(artwork.querySelectorAll<SVGGElement>('[data-illustration]'));
    // On direct entry or scroll restoration, keep motifs already on screen visible.
    const pending = motifs.filter((motif) => motif.getBoundingClientRect().top >= window.innerHeight);
    const drawings = new Map<Element, gsap.core.Timeline>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        drawings.get(target)?.play();
        drawings.delete(target);
      }
    });

    for (const motif of pending) {
      drawings.set(motif, prepareDrawing(motif));
      observer.observe(motif);
    }

    return () => observer.disconnect();
  });
}
