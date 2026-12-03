import { expect, test } from '@playwright/test';

test('the watercolor paints on arrival, then can be replayed and skipped', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'El castillo junto al mar' });
  const image = section.getByRole('img', { name: /castillo de piedra/ });
  const canvas = section.locator('canvas');

  await expect(canvas).toBeHidden();
  await section.locator('figure').scrollIntoViewIfNeeded();
  const skip = section.getByRole('button', { name: 'Ver ilustración completa' });
  await expect(skip).toBeVisible();
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate((layer) => {
    // Sample the sunlit part of the tower: it starts as unpainted paper.
    return layer.getContext('2d')?.getImageData(240, 318, 1, 1).data[3] ?? 0;
  })).toBeGreaterThan(180);

  const replay = section.getByRole('button', { name: 'Volver a pintar' });
  await expect(replay).toBeVisible({ timeout: 10_000 });
  await expect(canvas).toBeHidden();
  await expect(image).toHaveCSS('opacity', '1');
  await replay.focus();
  await page.keyboard.press('Enter');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(replay).toBeFocused();
  await expect(canvas).toBeHidden();
});

test('reduced motion shows the complete, uncropped original', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#acuarela');
  const section = page.getByRole('region', { name: 'El castillo junto al mar' });
  const image = section.getByRole('img', { name: /castillo de piedra/ });

  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveJSProperty('naturalWidth', 1586);
  await expect(image).toHaveJSProperty('naturalHeight', 992);
  const size = await image.boundingBox();
  expect(size!.width / size!.height).toBeCloseTo(1586 / 992, 2);
  await expect(image).toHaveCSS('opacity', '1');
  await expect(section.locator('canvas')).toBeHidden();
  await expect(section.getByRole('button')).toHaveCount(0);
});

test('pencil and washes reveal the original pixels throughout the animation', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/#acuarela');
  const stage = page.locator('#acuarela figure');
  await stage.evaluate((figure) => figure.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(page.getByRole('button', { name: 'Ver ilustración completa' })).toBeVisible();
  await expect(stage.locator('svg')).toHaveCount(0);

  let previousTime = 0;
  let previousCoverage = 0;
  for (const time of [210, 335, 1015, 1470, 2480]) {
    await page.clock.fastForward(time - previousTime);
    previousTime = time;
    const { visiblePixels, mismatches } = await stage.evaluate((figure) => {
      const layer = figure.querySelector('canvas')!;
      const image = figure.querySelector('img')!;
      const { width, height } = layer;
      const reference = document.createElement('canvas');
      reference.width = width;
      reference.height = height;
      const ctx = reference.getContext('2d')!;
      ctx.drawImage(image, 0, 0);
      const source = ctx.getImageData(0, 0, width, height).data;
      const frame = layer.getContext('2d')!.getImageData(0, 0, width, height).data;
      let visiblePixels = 0;
      let mismatches = 0;
      for (let i = 0; i < frame.length; i += 4) {
        const opacity = frame[i + 3];
        if (opacity < 32) continue;
        visiblePixels++;
        // Canvas rounds color channels when writing and reading transparent pixels.
        const tolerance = opacity === 255 ? 0 : Math.ceil(255 / opacity) + 1;
        if (Math.abs(frame[i] - source[i]) > tolerance ||
            Math.abs(frame[i + 1] - source[i + 1]) > tolerance ||
            Math.abs(frame[i + 2] - source[i + 2]) > tolerance) mismatches++;
      }
      return { visiblePixels, mismatches };
    });
    expect(mismatches, `displaced pixels at ${time} ms`).toBe(0);
    expect(visiblePixels, `revealed pixels at ${time} ms`).toBeGreaterThan(previousCoverage);
    if (time === 210) expect(visiblePixels).toBeLessThan(12_000);
    if (time === 2480) expect(visiblePixels).toBe(1586 * 992);
    previousCoverage = visiblePixels;
  }
});
