import { expect, test } from '@playwright/test';

const title = 'Lámina de ilustraciones de la boda';

test('the sheet keeps all 14 motifs in one responsive composition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ilustraciones');

  const sheet = page.getByRole('img', { name: title });
  const motifs = sheet.locator('[data-illustration]');
  await expect(sheet).toBeInViewport();
  await expect(motifs).toHaveCount(14);
  const bounds = await sheet.boundingBox();
  expect(bounds!.width).toBe(Math.min(736, page.viewportSize()!.width));
  expect(bounds!.height / bounds!.width).toBeCloseTo(981 / 736, 3);

  const hiddenStrokes = await motifs.locator('path').evaluateAll((paths) => paths.filter((path) => {
    const style = getComputedStyle(path);
    return style.opacity !== '1' || style.strokeDasharray !== 'none';
  }).length);
  expect(hiddenStrokes).toBe(0);
});

test('motifs draw once as they enter the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const sheet = page.getByRole('img', { name: title });
  const pears = sheet.locator('[data-illustration="pears"]');
  const cutlery = sheet.locator('[data-illustration="cutlery"]');
  await expect(pears.locator('path').first()).not.toHaveCSS('stroke-dashoffset', '0px');

  // Reveal the upper motifs while keeping the bottom of the sheet below the fold.
  await pears.evaluate((motif) => motif.scrollIntoView({ block: 'end' }));
  await expect(pears.locator('.ink-accent')).toHaveCSS('opacity', '1');
  await expect(cutlery.locator('.ink-accent')).toHaveCSS('opacity', '0');

  await cutlery.scrollIntoViewIfNeeded();
  await expect(cutlery.locator('.ink-accent')).toHaveCSS('opacity', '1');
  await pears.scrollIntoViewIfNeeded();
  await expect(pears.locator('path').first()).toHaveCSS('stroke-dashoffset', '0px');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the complete artwork is visible on direct entry', async ({ page }) => {
    await page.goto('/#ilustraciones');
    const sheet = page.getByRole('img', { name: title });
    await expect(sheet).toBeInViewport();
    await expect(sheet.locator('[data-illustration]')).toHaveCount(14);
    await expect(sheet.locator('[data-illustration="wedding-car"] path').first()).toHaveCSS('stroke-dasharray', 'none');
  });
});
