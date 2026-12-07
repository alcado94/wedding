import { expect, test, type Locator } from '@playwright/test';

const paperBounds = (paper: Locator) => paper.evaluate((element) => {
  const sheet = element.getBoundingClientRect();
  const opening = element.parentElement!.getBoundingClientRect();
  return {
    visibleFraction: Math.max(0, sheet.bottom - Math.max(sheet.top, opening.top)) / sheet.height,
    inside: sheet.top >= opening.top && sheet.bottom <= opening.bottom
      && sheet.left >= opening.left && sheet.right <= opening.right,
  };
});

test('the plaque sits above the photobooth tray as it prints and collects the sheet', async ({ page }) => {
  let releaseImage!: () => void;
  const pendingImage = new Promise<void>((resolve) => { releaseImage = resolve; });
  await page.route('**/_astro/*.webp', async (route) => {
    await pendingImage;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const printer = page.getByRole('region', { name: 'Recogida de fotos' });
  const plaque = printer.getByText('Welcome to our wedding', { exact: true });
  const tray = printer.getByRole('img', { name: /Cajetín metálico/ });
  const paper = tray.locator('[data-paper-feed]');
  await expect(printer).toHaveAttribute('data-print-state', 'waiting');
  await expect(plaque).toBeInViewport({ ratio: 1 });
  const label = (await plaque.boundingBox())!;
  const opening = (await tray.boundingBox())!;
  expect(label.y + label.height).toBeLessThan(opening.y);
  expect(label.x + label.width / 2).toBeCloseTo(opening.x + opening.width / 2, 1);
  expect((await paperBounds(paper)).visibleFraction).toBe(0);

  releaseImage();
  await expect.poll(async () => {
    const { visibleFraction } = await paperBounds(paper);
    return visibleFraction > .25 && visibleFraction < .8;
  }).toBe(true);
  await expect(printer).toHaveAttribute('data-print-state', 'settled');
  expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });
  await expect(paper.locator('[data-photo-panel]')).toHaveCount(3);
  await expect(paper.locator('[data-draw-heart]')).toBeVisible();
});

test('switching to reduced motion during the print reveals the final composition immediately', async ({ page }) => {
  await page.goto('/');
  const printer = page.getByRole('region', { name: 'Recogida de fotos' });
  const paper = printer.locator('[data-paper-feed]');
  await expect(printer).toHaveAttribute('data-print-state', 'printing');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(printer).toHaveAttribute('data-print-state', 'settled');
  expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });
});

test('the illustrated tray prints the same photos independently when scrolled into view', async ({ page }) => {
  await page.goto('/');

  const original = page.getByRole('region', { name: 'Recogida de fotos' });
  const illustrated = page.getByRole('region', { name: 'Fotomatón ilustrado' });
  const tray = illustrated.getByRole('img', { name: /Cajetín dibujado a tinta/ });
  const paper = tray.locator('[data-paper-feed]');

  await expect(original).toHaveAttribute('data-print-state', 'printing');
  await expect(illustrated).toHaveAttribute('data-print-state', 'waiting');
  expect((await paperBounds(paper)).visibleFraction).toBe(0);

  await tray.scrollIntoViewIfNeeded();
  await expect.poll(async () => {
    const { visibleFraction } = await paperBounds(paper);
    return visibleFraction > .25 && visibleFraction < .8;
  }).toBe(true);
  await expect(illustrated).toHaveAttribute('data-print-state', 'settled');
  expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });

  const photoPaths = (scene: Locator) => scene.locator('[data-paper-feed] image').evaluateAll((photos) =>
    photos.map((photo) => photo.getAttribute('href')),
  );
  const originals = await photoPaths(original);
  expect(originals).toHaveLength(3);
  expect(await photoPaths(illustrated)).toEqual(originals);
});

test('the illustrated tray is complete on entry with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#fotomaton-ilustrado');

  const illustrated = page.getByRole('region', { name: 'Fotomatón ilustrado' });
  await expect(illustrated).toBeInViewport();
  expect(await paperBounds(illustrated.locator('[data-paper-feed]'))).toEqual({ visibleFraction: 1, inside: true });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the complete print is already in both trays', async ({ page }) => {
    await page.goto('/');
    for (const name of ['Recogida de fotos', 'Fotomatón ilustrado']) {
      const printer = page.getByRole('region', { name });
      const paper = printer.locator('[data-paper-feed]');
      await expect(printer.getByText('Welcome to our wedding')).toBeVisible();
      await expect(paper).toBeVisible();
      expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });
    }
  });
});
