const WIDTH = 1586;
const HEIGHT = 992;
const PLAYBACK_DURATION_MS = 2500;
const WASH_DELAY = .72;
const FINAL_ARRIVAL = 5.78 + WASH_DELAY;
const DURATION = FINAL_ARRIVAL + 1.4;

// Position, onset (seconds), and horizontal/vertical spread. The washes overlap
// instead of being clipped to outlines, so pigment can bleed between neighboring areas.
const washes = [
  // Pale sky and distant headlands
  [180, 203, .40, 270, 178], [480, 167, .65, 280, 165], [765, 140, .87, 270, 182],
  [1040, 205, 1.14, 280, 199], [1320, 188, 1.33, 255, 200], [1490, 312, 1.62, 210, 170],
  [1300, 463, 2.45, 205, 122], [1530, 496, 2.59, 140, 103],
  // Warm stone, working from the tower out to the far wing
  [216, 318, 1.18, 137, 117], [352, 338, 1.51, 146, 119], [481, 344, 1.81, 110, 108],
  [63, 425, 1.93, 88, 123], [193, 474, 2.07, 114, 110], [365, 479, 2.33, 137, 103],
  [506, 477, 2.53, 105, 107], [642, 472, 2.76, 134, 83], [794, 500, 2.98, 134, 75],
  // Thin sea washes, following the shore in long strokes
  [1058, 553, 2.88, 211, 78], [1255, 571, 3.08, 243, 88], [1473, 565, 3.20, 230, 82],
  [1166, 646, 3.61, 230, 89], [1375, 682, 3.82, 244, 83], [1509, 731, 4.12, 176, 97],
  // Grasses, paving, sea wall and foreground plantings
  [879, 525, 3.06, 135, 71], [666, 574, 3.34, 196, 70], [447, 620, 3.57, 193, 82],
  [210, 645, 3.99, 174, 81], [106, 748, 4.28, 155, 110], [365, 763, 4.33, 176, 136],
  [507, 874, 4.59, 179, 144], [921, 622, 3.72, 112, 137], [771, 686, 4.02, 142, 128],
  [884, 772, 4.44, 131, 133], [711, 855, 4.67, 135, 147], [1043, 757, 4.42, 116, 121],
  [1114, 838, 4.71, 151, 129], [1274, 866, 4.91, 156, 129], [1437, 889, 5.03, 176, 132],
];

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = smooth(x - ix), fy = smooth(y - iy);
  const cell = (cx: number, cy: number) => {
    const seed = Math.imul(cx, 374761393) + Math.imul(cy, 668265263);
    return (Math.imul(seed ^ (seed >>> 13), 1274126177) >>> 0) / 4294967296;
  };
  const a = cell(ix, iy) * (1 - fx) + cell(ix + 1, iy) * fx;
  const b = cell(ix, iy + 1) * (1 - fx) + cell(ix + 1, iy + 1) * fx;
  return a * (1 - fy) + b * fy;
}

function prepareMasks(ctx: CanvasRenderingContext2D, pencilCtx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const pixels = ctx.createImageData(width, height);
  const pencilPixels = pencilCtx.createImageData(width, height);
  const arrival = new Float32Array(width * height);
  const pencilArrival = new Float32Array(width * height);
  const grain = new Float32Array(width * height);

  for (let row = 0; row < height; row++) {
    const y = (row + .5) * HEIGHT / height;
    for (let col = 0; col < width; col++) {
      const x = (col + .5) * WIDTH / width;
      const i = row * width + col;
      const driftX = (noise(x / 138, y / 98) - .5) * 124;
      const driftY = (noise(y / 110 + 40, x / 120) - .5) * 77;
      let first = Infinity;
      for (const [cx, cy, at, rx, ry] of washes) {
        const dx = (x + driftX - cx) / rx;
        const dy = (y + driftY - cy) / ry;
        first = Math.min(first, at + (dx * dx + dy * dy) * .78);
      }
      const texture = noise(x / 24, y / 24);
      arrival[i] = Math.min(FINAL_ARRIVAL, first + texture * .27 + WASH_DELAY);
      // Start on the near tower, then lead the color along the same composition.
      pencilArrival[i] = Math.max(.10 + x * .00095 + Math.max(0, y - 215) * .00165, arrival[i] - 1.34);
      grain[i] = .42 + noise(x / 7, y / 7) * .15;
    }
  }

  return (time: number) => {
    for (let i = 0; i < arrival.length; i++) {
      const wet = time - arrival[i];
      const stain = smooth(wet / .54);
      const glaze = smooth((wet - .16) / 1.24);
      pixels.data[i * 4 + 3] = 255 * (grain[i] * stain + (1 - grain[i]) * glaze);
      pencilPixels.data[i * 4 + 3] = 255 * smooth((time - pencilArrival[i]) / .50);
    }
    ctx.putImageData(pixels, 0, 0);
    pencilCtx.putImageData(pencilPixels, 0, 0);
  };
}

function canvasAt(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function extractPencilMask(image: HTMLImageElement) {
  const ctx = canvasAt(WIDTH, HEIGHT).getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, WIDTH, HEIGHT);
  const mask = ctx.createImageData(WIDTH, HEIGHT);
  const luma = new Uint8Array(WIDTH * HEIGHT);
  const stride = WIDTH + 1;
  const total = new Uint32Array(stride * (HEIGHT + 1));

  // An integral image gives us the local paper tone at two scales without
  // blurring or moving the ink pixels themselves.
  for (let y = 0, i = 0; y < HEIGHT; y++) {
    let rowSum = 0;
    for (let x = 0; x < WIDTH; x++, i++) {
      const p = i * 4;
      luma[i] = (54 * data[p] + 183 * data[p + 1] + 19 * data[p + 2]) >> 8;
      rowSum += luma[i];
      total[(y + 1) * stride + x + 1] = total[y * stride + x + 1] + rowSum;
    }
  }

  const contrast = (x: number, y: number, radius: number, value: number) => {
    const left = Math.max(0, x - radius), right = Math.min(WIDTH, x + radius + 1);
    const top = Math.max(0, y - radius) * stride, bottom = Math.min(HEIGHT, y + radius + 1) * stride;
    const sum = total[bottom + right] - total[bottom + left] - total[top + right] + total[top + left];
    return sum / ((right - left) * ((bottom - top) / stride)) - value;
  };

  for (let y = 0, i = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++, i++) {
      const value = luma[i];
      if (value >= 232) continue;
      const fine = smooth((contrast(x, y, 2, value) - 5) / 25);
      const texture = smooth((contrast(x, y, 5, value) - 9) / 33);
      mask.data[i * 4 + 3] = 255 * (.68 * fine + .24 * texture) * smooth((232 - value) / 47);
    }
  }
  ctx.putImageData(mask, 0, 0);
  return ctx.canvas;
}

export function initWatercolor(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-watercolor-stage]');
  const image = stage?.querySelector('img');
  const canvas = stage?.querySelector('canvas');
  const button = root.querySelector<HTMLButtonElement>('[data-watercolor-control]');
  const label = button?.querySelector('span');
  if (!stage || !image || !canvas || !button || !label) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  const wash = canvasAt(396, 248);
  const pencilProgress = canvasAt(wash.width, wash.height);
  const washCtx = wash.getContext('2d');
  const pencilCtx = pencilProgress.getContext('2d');
  if (!ctx || !washCtx || !pencilCtx) return;

  let paintMasks: ReturnType<typeof prepareMasks> | undefined;
  let pencilMask: HTMLCanvasElement | undefined;
  let observer: IntersectionObserver | undefined;
  let frame = 0;
  let loaded = false;

  const finish = () => {
    cancelAnimationFrame(frame);
    root.dataset.state = 'complete';
    label.textContent = 'Volver a pintar';
  };

  const render = (time: number, updateMasks: ReturnType<typeof prepareMasks>, pencil: HTMLCanvasElement) => {
    updateMasks(time);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(pencil, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(pencilProgress, 0, 0, WIDTH, HEIGHT);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(wash, 0, 0, WIDTH, HEIGHT);
    // Both layers only control opacity. Every visible color comes from the
    // same original coordinate; the advancing wash cannot displace a stroke.
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(image, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  };

  const play = () => {
    observer?.disconnect();
    let updateMasks: ReturnType<typeof prepareMasks>;
    let pencil: HTMLCanvasElement;
    try {
      pencil = pencilMask ??= extractPencilMask(image);
      updateMasks = paintMasks ??= prepareMasks(washCtx, pencilCtx);
      render(0, updateMasks, pencil);
    } catch {
      finish();
      button.hidden = true;
      return;
    }

    root.dataset.state = 'painting';
    label.textContent = 'Ver ilustración completa';
    const start = performance.now();
    const tick = (now: number) => {
      const progress = (now - start) / PLAYBACK_DURATION_MS;
      if (progress >= 1) finish();
      else {
        render(progress * DURATION, updateMasks, pencil);
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
  };

  button.addEventListener('click', () => {
    if (motion.matches) return;
    if (root.dataset.state === 'painting') finish();
    else play();
  });

  motion.addEventListener('change', () => {
    if (motion.matches) {
      observer?.disconnect();
      finish();
    }
    button.hidden = !loaded || motion.matches;
  });

  const ready = () => {
    if (!image.naturalWidth || !root.isConnected) return;
    loaded = true;
    if (motion.matches) return;
    button.hidden = false;
    if ('IntersectionObserver' in window) {
      root.dataset.state = 'waiting';
      observer = new IntersectionObserver(([entry]) => {
        if (root.dataset.state === 'waiting' && entry.isIntersecting && entry.intersectionRatio >= .24 && !motion.matches) play();
      }, { threshold: .24 });
      observer.observe(stage);
    }
  };

  if (image.complete) ready();
  else image.addEventListener('load', ready, { once: true });
}
