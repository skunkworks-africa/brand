import {expect, test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);

test('all logo combinations load locally and fit narrow and wide screens in both themes', async ({page}) => {
  await page.goto('/logos/');
  await page.getByRole('button', {name:'Required only', exact:true}).first().click();
  const images = page.locator('.logo-lockup');
  await expect(images).toHaveCount(16);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  for (const theme of ['light','dark']) {
    await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
    for (const width of [320,768,1440]) {
      await page.setViewportSize({width,height:1000});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations = await page.evaluate(async () => (await axe.run('#main')).violations);
    expect(violations).toEqual([]);
  }
  await page.evaluate(() => document.documentElement.dataset.theme = 'light');
  await page.locator('#africa').screenshot({path:'test-results/logo-africa-preview.png'});
});

test('SVG downloads are standalone and PNG downloads have the promised dimensions', async ({page}) => {
  await page.goto('/logos/');
  await page.getByRole('button', {name:'Required only', exact:true}).first().click();
  for (const family of ['AFRICA','ACADEMY','DIGITAL']) {
    for (const layout of ['horizontal','stacked']) {
      for (const colour of ['black','white']) {
        const label = `SKUNKWORKS ${family} — ${layout}, ${colour}`;
        const svgLink = page.getByRole('link', {name:`Download SVG: ${label}`, exact:true});
        const svg = await (await page.request.get(await svgLink.getAttribute('href'))).text();
        expect(svg).toContain(`>${family}</text>`);
        expect(svg).toContain('data:image/png;base64,');
        expect(svg).not.toMatch(/(?:xlink:)?href="https?:/);
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', {name:`Download PNG: ${label}`, exact:true}).click();
        const download = await downloadPromise;
        const png = await readFile(await download.path());
        expect(png.subarray(1,4).toString()).toBe('PNG');
        expect(png.readUInt32BE(16)).toBe(layout === 'horizontal' ? 2000 : 1520);
        expect(png.readUInt32BE(20)).toBe(layout === 'horizontal' ? 560 : 1280);
      }
    }
  }
});

test('PNG failures offer recovery and SVG links remain available without JavaScript', async ({page,browser}) => {
  await page.goto('/logos/');
  await page.getByRole('button', {name:'Required only', exact:true}).first().click();
  await page.route('**/assets/logos/*.svg', route => route.abort());
  await page.getByRole('button', {name:'Download PNG: SKUNKWORKS DIGITAL — stacked, white', exact:true}).click();
  await expect(page.locator('#logo-download-status')).toContainText('Download the SVG instead');
  const context = await browser.newContext({javaScriptEnabled:false});
  const noJsPage = await context.newPage();
  await noJsPage.goto('/logos/');
  await expect(noJsPage.locator('.lockup-grid a[download]')).toHaveCount(16);
  await context.close();
});

test('all logo tiles use matching monochrome surfaces and transparent local artwork in both themes', async ({page}) => {
  test.setTimeout(60_000);
  await page.goto('/logos/');
  await page.getByRole('button', {name:'Required only', exact:true}).first().click();
  const cards = page.locator('.logo-grid .logo-card');
  await expect(cards).toHaveCount(18);
  await expect(page.locator('.master-primary img')).toHaveAttribute('src', '/assets/logos/mark-black.svg');
  await expect(page.locator('.master-inverse img')).toHaveAttribute('src', '/assets/logos/mark-white.svg');
  for (const theme of ['light','dark']) {
    await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
    for (const width of [320,1440]) {
      await page.setViewportSize({width,height:1000});
      for (const card of await cards.all()) {
        const img = card.locator('img');
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
        const dark = await card.evaluate(el => el.classList.contains('dark'));
        await expect(card).toHaveCSS('background-color', dark ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)');
        await expect(img).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        const corners = await img.evaluate(image => {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 64;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, 64, 64);
          return [[0,0],[63,0],[0,63],[63,63]].map(([x,y]) => ctx.getImageData(x,y,1,1).data[3]);
        });
        expect(corners).toEqual([0,0,0,0]);
      }
    }
  }
});
