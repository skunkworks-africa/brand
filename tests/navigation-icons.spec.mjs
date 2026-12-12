import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

const added = ['folder', 'folder-add', 'terminal', 'help', 'settings', 'refresh', 'agent-add', 'panel-collapse', 'panel-expand'];

test('navigation pictogram library exposes reusable ClAi concepts', async ({page}) => {
  await page.goto('/iconography/#navigation-icons');
  if (await page.getByRole('button', {name:'Required only', exact:true}).isVisible()) await page.getByRole('button', {name:'Required only', exact:true}).click();
  const section = page.locator('#navigation-icons');
  await expect(section).toContainText('interface pictograms');
  for (const name of added) {
    const response = await page.request.get(`/assets/icons/navigation/${name}.svg`);
    expect(response.ok(), name).toBe(true);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    const source = await readFile(new URL(`../assets/icons/navigation/${name}.svg`, import.meta.url), 'utf8');
    expect(source, name).toContain('viewBox="0 0 24 24"');
    expect(source, name).toContain('stroke="currentColor"');
    expect(source, name).toContain('stroke-width="1.6"');
  }
});

for (const theme of ['light', 'dark']) test(`navigation pictograms render in ${theme} theme`, async ({page}) => {
  await page.emulateMedia({colorScheme:theme});
  await page.goto('/iconography/#navigation-icons');
  if (await page.getByRole('button', {name:'Required only', exact:true}).isVisible()) await page.getByRole('button', {name:'Required only', exact:true}).click();
  const section = page.locator('#navigation-icons');
  await expect(section.locator('.asset-card')).toHaveCount(15);
  for (const name of added) await expect(section.locator(`img[src$="/${name}.svg"]`)).toBeVisible();
  await section.screenshot({path:`test-results/navigation-pictograms-${theme}.png`, animations:'disabled'});
});
