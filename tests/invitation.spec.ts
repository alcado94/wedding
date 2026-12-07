import { expect, test } from '@playwright/test';

test('the opening screen links directly to the RSVP', async ({ page }) => {
  await page.goto('/');
  const invitation = page.getByRole('region', { name: 'Alba & Alex' });
  const rsvp = invitation.getByRole('link', { name: 'Confirma tu asistencia' });
  await expect(rsvp).toBeInViewport({ ratio: 1 });
  await rsvp.click();
  await expect(page).toHaveURL(/#rsvp$/);
  await expect(page.getByRole('heading', { name: 'Confirma tu asistencia' })).toBeInViewport();
  await expect(page.getByLabel(/Nombre completo/)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the venue and practical details remain available', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Celebración', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Faro Pequeno' })).toContainText('18:00');
    const venue = page.getByRole('article', { name: 'Parador de Baiona' });
    await expect(venue).toContainText('13:00');
    await expect(venue.getByRole('img', { name: /Acuarela/ })).toHaveCSS('opacity', '1');

    await page.getByRole('link', { name: 'Guía', exact: true }).click();
    await expect(page.getByRole('link', { name: /Llama al/ })).toHaveAttribute('href', 'tel:+34986355000');
    const salons = page.locator('summary').filter({ hasText: 'Peluquerías en Baiona' });
    await salons.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: /Llamar a Estefanía/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Llamar a Corto y Cambio/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Llamar a Tutto Estilismo/ })).toBeVisible();
  });
});
