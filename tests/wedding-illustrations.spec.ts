import { expect, test } from '@playwright/test';

test('the preboda and transport motifs draw when their sections enter view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const glasses = page.getByRole('article', { name: 'Faro Pequeno' }).locator('[data-illustration="coupe-glasses"]');
  const car = page.getByRole('region', { name: 'Antes de venir' }).locator('[data-illustration="wedding-car"]');
  await expect(glasses.locator('.ink-accent')).toHaveCSS('opacity', '0');
  await glasses.scrollIntoViewIfNeeded();
  await expect(glasses.locator('.ink-accent')).toHaveCSS('opacity', '1');
  await expect(car.locator('.ink-accent')).toHaveCSS('opacity', '0');

  await car.scrollIntoViewIfNeeded();
  await expect(car.locator('.ink-accent')).toHaveCSS('opacity', '1');
  await glasses.scrollIntoViewIfNeeded();
  await expect(glasses.locator('path').first()).toHaveCSS('stroke-dashoffset', '0px');
});

test('reduced motion shows the drawings without a reveal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#celebracion');

  const motifs = page.locator('svg.wedding-motif');
  await expect(motifs).toHaveCount(4);
  for (const motif of await motifs.all()) {
    await expect(motif.locator('path').first()).toHaveCSS('stroke-dasharray', 'none');
    await expect(motif.locator('.ink-accent')).toHaveCSS('opacity', '1');
  }
});
