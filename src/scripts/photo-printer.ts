import { gsap } from 'gsap';

function animatePrinter(printer: HTMLElement) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (printer.dataset.printState !== 'boot') return;

    const tray = printer.querySelector<HTMLElement>('[data-print-tray]')!;
    const trayImage = tray.querySelector('img');
    const paper = tray.querySelector<HTMLElement>('[data-paper-feed]')!;
    const curl = paper.querySelector<SVGPathElement>('[data-paper-curl]')!;
    const edges = paper.querySelectorAll<SVGPathElement>('[data-paper-edge]');
    const stock = paper.querySelector<SVGPathElement>('[data-curled-edge]')!;
    const restingEdge = stock.getAttribute('d')!;
    const contact = tray.querySelector<HTMLElement>('[data-paper-contact]')!;
    const finish = () => { printer.dataset.printState = 'settled'; };

    // The full sheet travels through a fixed opening; the artwork always stays in register.
    gsap.set(paper, { '--paper-travel': -112, '--paper-roll': 0 });
    gsap.set(curl, { opacity: .46 });
    gsap.set(contact, { opacity: 0, scaleX: .86 });
    const print = gsap.timeline({ paused: true, onComplete: finish });
    print
      .to(paper, { '--paper-travel': -103, duration: .22, ease: 'power2.out' }, .3)
      .addLabel('feed', .62)
      .to(paper, { '--paper-travel': -74, '--paper-roll': .28, duration: .46, ease: 'power1.inOut' }, 'feed')
      .to(curl, { opacity: .69, duration: .38 }, 'feed')
      .to(edges, { attr: { d: stock.dataset.curledEdge }, duration: .76, ease: 'sine.inOut' }, 'feed')
      .to(paper, { '--paper-travel': -44, '--paper-roll': -.24, duration: .48, ease: 'power1.inOut' }, 'feed+=.57')
      .to(paper, { '--paper-travel': -9.5, '--paper-roll': .12, duration: .51, ease: 'power1.inOut' }, 'feed+=1.17')
      .to(paper, { '--paper-pitch': 3.2, duration: 1.08, ease: 'sine.inOut' }, 'feed+=.42')
      .to(paper, { '--paper-pitch': 2.25, duration: .29, ease: 'sine.inOut' }, 'feed+=1.50')
      .to(contact, { opacity: .12, duration: .38 }, 'feed+=1.30')
      .addLabel('release', 2.41)
      .to(paper, { '--paper-travel': .6, '--paper-roll': -1.95, duration: .22, ease: 'power2.in' }, 'release')
      .to(curl, { opacity: .92, duration: .2, ease: 'power2.in' }, 'release')
      .to(edges, { attr: { d: restingEdge }, duration: .35, ease: 'power2.out' }, 'release+=.17')
      .to(paper, { '--paper-travel': -.85, '--paper-roll': -1.23, duration: .14, ease: 'power2.out' }, 'release+=.22')
      .to(curl, { opacity: .41, duration: .18 }, 'release+=.22')
      .to(paper, { '--paper-travel': 0, '--paper-roll': -1.6, duration: .29, ease: 'power2.out' }, 'release+=.36')
      .to(curl, { opacity: .24, duration: .28 }, 'release+=.40')
      // Positive pitch lifts the tip towards the viewer. Shadow and satin follow the same pitch.
      .to(paper, { '--paper-pitch': 5.5, duration: .24, ease: 'sine.inOut' }, 'release')
      .to(paper, { '--paper-pitch': -2.5, duration: .30, ease: 'sine.inOut' }, 'release+=.24')
      .to(paper, { '--paper-pitch': 1.15, duration: .26, ease: 'sine.inOut' }, 'release+=.54')
      .to(paper, { '--paper-pitch': 0, duration: .25, ease: 'sine.inOut' }, 'release+=.80')
      .to(contact, { opacity: .65, scaleX: 1.03, duration: .30, ease: 'sine.inOut' }, 'release+=.24')
      .to(contact, { opacity: .48, scaleX: 1, duration: .51, ease: 'sine.out' }, 'release+=.54');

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
    if (trayImage) portraits.push(trayImage.decode());
    Promise.all(portraits).then(() => {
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

document.querySelectorAll<HTMLElement>('[data-photo-printer][data-print-state="boot"]').forEach(animatePrinter);
