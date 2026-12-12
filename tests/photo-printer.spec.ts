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
  const plaque = printer.getByRole('img', { name: /A&A/ });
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

test('a failed portrait does not leave the sheet stuck in the slot', async ({ page }) => {
  await page.route('**/fotomaton/02-abrazo.webp', route => route.abort());
  await page.goto('/');
  const printer = page.getByRole('region', { name: 'Recogida de fotos' });
  await expect(printer).toHaveAttribute('data-print-state', 'settled');
  expect(await paperBounds(printer.locator('[data-paper-feed]'))).toEqual({ visibleFraction: 1, inside: true });
});

test('the tray is complete on entry with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#fotos');

  const paper = page.locator('#fotos [data-paper-feed]');
  await expect(paper).toBeInViewport();
  expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the monogram and complete print are visible on entry', async ({ page }) => {
    await page.goto('/');
    const printer = page.getByRole('region', { name: 'Recogida de fotos' });
    const paper = printer.locator('[data-paper-feed]');
    await expect(printer.getByRole('img', { name: /A&A/ })).toBeVisible();
    await expect(paper).toBeVisible();
    expect(await paperBounds(paper)).toEqual({ visibleFraction: 1, inside: true });
  });
});
