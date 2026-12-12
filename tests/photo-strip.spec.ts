import { expect, test } from '@playwright/test';

test('the printed strip shows the three portraits in order and a heart', async ({ page }) => {
  await page.goto('/');
  const printer = page.locator('[data-photo-printer]');
  await expect(printer).toHaveAttribute('data-print-state', 'settled');
  const strip = printer.locator('[data-paper-feed]');
  expect(await strip.locator('image').evaluateAll(images => images.map(image => image.getAttribute('href'))))
    .toEqual(['/fotomaton/01-confeti.webp', '/fotomaton/02-abrazo.webp', '/fotomaton/03-beso.webp']);
  await expect(strip.locator('[data-draw-heart]')).toBeVisible();
});

test('the three photos fit in the viewport with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const photos = page.locator('[data-paper-feed] image');
  await expect(photos).toHaveCount(3);
  for (let i = 0; i < 3; i++) await expect(photos.nth(i)).toBeInViewport({ ratio: 1 });
});
