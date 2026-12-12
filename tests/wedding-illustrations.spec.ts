import { expect, test } from '@playwright/test';

test('the illustrated weekend schedule links to both venues', async ({ page }) => {
  await page.goto('/#celebracion');
  const plan = page.locator('#celebracion');
  await expect(plan.locator('time')).toHaveAttribute('datetime', '2027-09-11');
  await expect(plan.getByText('Sábado 11 · 13:00 h')).toBeVisible();
  await expect(plan.getByRole('link', { name: /Parador/ })).toHaveAttribute('href', /maps.*Parador/);
  await expect(plan.getByText('Viernes 10 · 18:00 h')).toBeVisible();
  await expect(plan.getByRole('link', { name: /Faro/ })).toHaveAttribute('href', 'https://faropequeno.com/');
  await expect(plan.locator('article > svg')).toBeVisible();
});

test('the travel guide illustrations fit on screen', async ({ page }) => {
  await page.goto('/#guia');
  const artwork = page.locator('#guia article > :is(img, svg)');
  await expect(artwork).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await artwork.nth(i).scrollIntoViewIfNeeded();
    await expect(artwork.nth(i)).toBeInViewport({ ratio: 1 });
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the guide shows the castle and booking numbers on direct entry', async ({ page }) => {
    await page.goto('/#guia');
    const guide = page.locator('#guia');
    await expect.poll(() => guide.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(guide.locator('a[href^="tel:"]')).toHaveCount(4);
    await expect(guide.getByText('Autobús desde Vigo')).toBeVisible();
  });
});
