import { expect, test } from '@playwright/test';

test('the photobooth strip draws on entry and the invitation still links to the RSVP', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const section = page.getByRole('region', { name: 'Tira de fotomatón' });
  const artwork = section.getByRole('img', { name: 'A&A · Tira de fotomatón' });
  const heart = artwork.locator('[data-draw-heart]');
  await expect(heart).toHaveCSS('opacity', '0');
  await artwork.scrollIntoViewIfNeeded();
  await expect(heart).toHaveCSS('opacity', '1');

  const bounds = await artwork.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(bounds!.height / bounds!.width).toBeCloseTo(1308 / 736, 2);

  await page.getByRole('link', { name: 'Confirma tu asistencia' }).click();
  await expect(page).toHaveURL(/#rsvp$/);
  await expect(page.locator('#rsvp')).toBeInViewport();
});

test('the photobooth strip is complete immediately with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const artwork = page.getByRole('img', { name: 'A&A · Tira de fotomatón' });
  await expect(artwork.locator('[data-draw-heart]')).toHaveCSS('opacity', '1');
  const heights = await artwork.locator('[data-draw-reveal]').evaluateAll((windows) =>
    windows.map((window) => Number(window.getAttribute('height'))),
  );
  expect(heights).toHaveLength(3);
  expect(heights.every((height) => height > 0)).toBe(true);
});
