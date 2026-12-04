import { gsap } from 'gsap';

const printer = document.querySelector<HTMLElement>('[data-photo-printer]');

if (printer?.dataset.printState === 'boot') {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (printer.dataset.printState !== 'boot') return;

    const tray = printer.querySelector<HTMLElement>('[data-print-tray]')!;
    const metal = tray.querySelector('img')!;
    const paper = tray.querySelector<HTMLElement>('[data-paper-feed]')!;
    const curl = paper.querySelector<SVGPathElement>('[data-paper-curl]')!;
    const edges = paper.querySelectorAll<SVGPathElement>('[data-paper-edge]');
    const stock = paper.querySelector<SVGPathElement>('[data-curled-edge]')!;
    const restingEdge = stock.getAttribute('d')!;
    const contact = tray.querySelector<HTMLElement>('[data-paper-contact]')!;
    const finish = () => { printer.dataset.printState = 'settled'; };

    // The full sheet travels through a fixed opening; the artwork always stays in register.
    gsap.set(paper, { yPercent: -112, rotation: 0, rotationX: 0 });
    gsap.set(curl, { opacity: .46 });
    gsap.set(contact, { opacity: 0, scaleX: .86 });
    const print = gsap.timeline({ paused: true, onComplete: finish });
    print
      .to(paper, { yPercent: -103, duration: .22, ease: 'power2.out' }, .3)
      .addLabel('feed', .62)
      .to(paper, { yPercent: -74, rotation: .28, rotationX: 2, duration: .46, ease: 'power1.inOut' }, 'feed')
      .to(curl, { opacity: .69, duration: .38 }, 'feed')
      .to(edges, { attr: { d: stock.dataset.curledEdge }, duration: .76, ease: 'sine.inOut' }, 'feed')
      .to(paper, { yPercent: -44, rotation: -.24, rotationX: 3.8, duration: .48, ease: 'power1.inOut' }, 'feed+=.57')
      .to(paper, { yPercent: -9.5, rotation: .12, rotationX: 2.8, duration: .51, ease: 'power1.inOut' }, 'feed+=1.17')
      .to(contact, { opacity: .12, duration: .38 }, 'feed+=1.30')
      .addLabel('release', 2.41)
      .to(paper, { yPercent: .6, rotation: -1.95, rotationX: -2.2, duration: .22, ease: 'power2.in' }, 'release')
      .to(curl, { opacity: .92, duration: .2, ease: 'power2.in' }, 'release')
      .to(edges, { attr: { d: restingEdge }, duration: .35, ease: 'power2.out' }, 'release+=.17')
      .to(contact, { opacity: .72, scaleX: 1.03, duration: .22, ease: 'power2.in' }, 'release')
      .to(paper, { yPercent: -.85, rotation: -1.23, rotationX: 1.2, duration: .14, ease: 'power2.out' }, 'release+=.22')
      .to(curl, { opacity: .41, duration: .18 }, 'release+=.22')
      .to(paper, { yPercent: 0, rotation: -1.6, rotationX: 0, duration: .29, ease: 'power2.out' }, 'release+=.36')
      .to(curl, { opacity: .24, duration: .28 }, 'release+=.40')
      .to(contact, { opacity: .48, scaleX: 1, duration: .43, ease: 'power2.out' }, 'release+=.22');

    const threshold = .62;
    let inView = false;
    let artworkReady = false;
    const start = () => {
      if (!inView || !artworkReady || printer.dataset.printState !== 'waiting') return;
      observer.disconnect();
      printer.dataset.printState = 'printing';
      print.play();
    };

    const observer = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].intersectionRatio >= threshold;
      start();
    }, { threshold });

    printer.dataset.printState = 'waiting';
    observer.observe(tray);
    // Decode the photos before any part of the sheet leaves the slot.
    const portraits = Array.from(paper.querySelectorAll('image'), (portrait) => {
      const bitmap = new Image();
      bitmap.src = portrait.href.baseVal;
      return bitmap.decode();
    });
    Promise.all([metal.decode(), ...portraits]).then(() => {
      artworkReady = true;
      start();
    }, () => {
      if (printer.dataset.printState !== 'waiting') return;
      observer.disconnect();
      print.progress(1).pause();
    });

    return () => {
      observer.disconnect();
      finish();
    };
  });
}
